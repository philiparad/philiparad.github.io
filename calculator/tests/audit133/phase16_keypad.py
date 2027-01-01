"""Check Phase 16 mode formatting and LCD indicators on loopback."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, sys, threading

here = Path(__file__).resolve().parent
out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
cases = {line.split('|')[0]:line.split('|')[1] for line in (here/'cases.txt').read_text(encoding='utf8').splitlines() if 'P1-24'<=line.split('|')[0]<='P1-30'}
assert len(cases)==7
expected=dict(zip(sorted(cases),[
    'result 0.33+0.33i','Mean X = 2.33','X1 = -0.58','value 0.33',
    'result 3.00×10^0+4.00×10^0i','Mean X = 1,5','Mean X = 2.33'
]))
fix='SHIFT MODE 6 2 '
sci='SHIFT MODE 7 3 '
comma='SHIFT MODE DOWN 5 2 '
def extra(name, seq, expect):
    cases[name]=seq
    expected[name]=expect
extra('complex-ans',cases['P1-24']+' MUL 3 EQUAL','result 1.00+1.00i')
extra('mean-ans',cases['P1-25']+' MUL 3 EQUAL','result 7.00')
extra('second-root',cases['P1-26']+' DOWN','X2 = 0.58')
extra('next-row',cases['P1-27']+' DOWN','value 0.67')
extra('third-row',cases['P1-27']+' DOWN DOWN','value 1.00')
extra('comma-mean',comma+cases['P1-25'],'Mean X = 2,33')
extra('comma-zero',comma+fix+'MODE 3 1 0 EQUAL AC SHIFT 1 5 2','Mean X = 0,00')
extra('comma-complex',comma+cases['P1-24'],'result 0,33+0,33i')
extra('sci-mean',cases['P1-25'].replace(fix,sci),'Mean X = 2.33×10^0')
extra('sci-table',cases['P1-27'].replace(fix,sci),'value 3.33×10^-1')
extra('sci-root',cases['P1-26'].replace(fix,sci),'X1 = -5.77×10^-1')
extra('norm',fix+'SHIFT MODE 8 2 MODE 2 3 ADD 4 ENG EQUAL','result 3+4i')
extra('line',fix+'SHIFT MODE 2 MODE 2 LP 1 SUB ENG RP DIV 3 EQUAL','result 0.33-0.33i')
extra('complex-negative',fix+'MODE 2 3 SUB 4 ENG EQUAL','result 3.00-4.00i')
extra('fix-zero','SHIFT MODE 6 0 MODE 2 0 EQUAL','result 0')

row_checks={
    'P1-24':{25:'0.33+0.33i'},'P1-25':{7:'Mean X = 2.33'},
    'P1-26':{3:'1/2',10:'X1 =',25:'-0.58'},
    'P1-27':{8:'1.000.33',16:'2.000.67',25:'1/3 F=0.33'},
    'P1-28':{25:'3.00×10^0+4.00×10^0i'},'P1-29':{7:'Mean X = 1,5'},
    'P1-30':{7:'Mean X = 2.33'},'line':{17:'0.33',25:'-0.33i'},
    'second-root':{3:'2/2',10:'X2 =',25:'0.58'},
    'sci-table':{25:'1/3 F=3.33×10^-1'}
}
class Server(ThreadingHTTPServer):
    request_queue_size = 128

class Local(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(here.parents[1]), **kwargs)
    def do_GET(self):
        if self.path=='/fonts/Roboto-Medium-webfont.woff':
            data=(here.parents[2]/self.path[1:]).read_bytes()
            self.send_response(200)
            self.send_header('Content-Type','font/woff')
            self.end_headers()
            self.wfile.write(data)
            return
        super().do_GET()

    def log_message(self, *args):
        pass

def keys(seq):
    for key in seq.split():
        page.locator(f'[data-key="{key}"]').click()

def check(name, pattern):
    actual = lcd.get_attribute('aria-label')
    ok = actual.endswith(pattern)
    flag=page.locator('#lcd-format').text_content()
    label=page.locator('#format-label').text_content()
    desired='SCI' if sci in cases[name] else 'FIX' if 'SHIFT MODE 6 ' in cases[name] and name!='norm' else ''
    ok &= flag==desired
    if desired:
        ok &= page.locator('#lcd-format').is_visible()
        ok &= label==('Sci 3' if desired=='SCI' else 'Fix 0' if name=='fix-zero' else 'Fix 2')
    rows = page.evaluate('''() => {
        const rows = {};
        if (window.FreshLCD?.getTextRuns) {
            for (const {c,x,y} of FreshLCD.getTextRuns(FreshCalculator.getState())) {
                if (c) rows[y]=(rows[y]||'')+c;
            }
        }
        return rows;
    }''')
    if file=='index.html':
        ok &= all(rows.get(str(y))==text for y,text in row_checks.get(name,{}).items())
    if name=='P1-26':
        ok &= page.evaluate('Math.abs(FreshCalculator.getState().raw+Math.sqrt(1/3)) < 1e-14')
    if name=='P1-27':
        ok &= page.evaluate('FreshCalculator.getState().tableData.rows[0].f === 1/3')
    results.append(dict(file=file,name=name,actual=actual,rows=rows,flag=flag,label=label,ok=ok))

results, errors = [], []
with Server(('127.0.0.1',0),Local) as server, sync_playwright() as pw:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    url = f'http://127.0.0.1:{server.server_port}/'
    browser = pw.chromium.launch(channel='msedge')
    for file in ['index.html','fx991_fresh_standalone.html']:
        ctx = browser.new_context(service_workers='block')
        ctx.route('**/*',lambda r: r.continue_() if r.request.url.startswith(url) else r.abort())
        page = ctx.new_page()
        page.set_default_timeout(10000)
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto(url+file)
        lcd = page.locator('#lcd')
        for case, seq in cases.items():
            page.reload()
            if file=='index.html':
                page.evaluate("document.fonts.load(FreshEnhancedLCD.lcdFontRequest).then(()=>true)")
            keys(seq)
            lcd.screenshot(path=out/f'{file}-{case}.png')
            check(case,expected[case])
        ctx.close()
    browser.close()
    server.shutdown()
(out/'results.json').write_text(json.dumps(dict(results=results,errors=errors),indent=2))
print(len(results),'checks, failures', [r for r in results if not r['ok']], errors)
assert len(results)==2*len(cases) and not errors and all(r['ok'] for r in results)
