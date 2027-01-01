"""Check Phase 15 menus, CALC, statistics and recall on loopback."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, sys, threading

here = Path(__file__).resolve().parent
out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
cases = {line.split('|')[0]:line.split('|')[1] for line in (here/'cases.txt').read_text(encoding='utf8').splitlines() if 'P1-13'<=line.split('|')[0]<='P1-23'}
assert len(cases)==11
expected=dict(zip(sorted(cases),[
    '7. det(', '8. Trn(', '7. Dot', 'Abs(', 'result 5; 6', 'result 55',
    'Mean X = 2', 'result 3', 'expression A, result 7', 'expression A, result 5', 'expression Ans,'
]))
def extra(name, seq, expect):
    cases[name]=seq
    expected[name]=expect
vec='MODE 8 1 1 3 EQUAL 4 EQUAL '
extra('magnitude',cases['P1-16']+' SHIFT 5 3 RP EQUAL','scalar result 5,')
extra('dot',vec+'SHIFT 5 3 SHIFT 5 7 SHIFT 5 3 EQUAL','scalar result 25,')
extra('repeat',cases['P1-17']+' EQUAL 3 EQUAL 4 EQUAL','result 7; 12')
extra('calc-param','SHIFT LOGBASE ALPHA LP ADD ALPHA NEG RIGHT 1 RIGHT 3 CALC 2 EQUAL','result 12')
extra('mean-repeat',cases['P1-19']+' ADD 1 EQUAL','result 3')
extra('mean-precision','MODE 3 1 1 EQUAL 2 EQUAL 4 EQUAL AC SHIFT 1 5 2 MUL 3 EQUAL','result 7')
extra('recall-equals',cases['P1-22']+' EQUAL','expression A, result 5')
extra('base-equals',cases['P1-23']+' EQUAL','result 10')
extra('base-arithmetic',cases['P1-23']+' ADD 5 EQUAL','result 15')
extra('base-hex','1 0 EQUAL MODE 4 RECIP ANS EQUAL','0000000A')
extra('base-fraction','1 DIV 2 EQUAL MODE 4 ANS EQUAL','Math ERROR')

mat='MODE 6 1 5 1 EQUAL 2 EQUAL 3 EQUAL 4 EQUAL SHIFT 4 '
extra('det',mat+'7 SHIFT 4 3 RP EQUAL','-2')
extra('transpose',mat+'8 SHIFT 4 3 RP EQUAL RIGHT','value 3')
extra('mean-again',cases['P1-20']+' EQUAL','result 3')
extra('mean-square',cases['P1-19']+' SQUARE EQUAL','result 4')
extra('mean-power',cases['P1-19']+' POWER 3 EQUAL','result 8')
extra('calc-ans',cases['P1-17']+' ADD 1 EQUAL','result 7')
extra('calc-index','9 SHIFT RCL LP AC '+cases['P1-18'],'result 55')
extra('base-bin-overflow','4 0 0 0 0 EQUAL MODE 4 LOG ANS EQUAL','Math ERROR')
extra('base-negative','NEG 1 EQUAL MODE 4 RECIP ANS EQUAL','result FFFFFFFF')
extra('base-current','MODE 4 7 EQUAL ANS ADD 1 EQUAL','result 8')

row_checks={
    'P1-13':{25:'7:det8:Trn'}, 'P1-14':{25:'7:det8:Trn'}, 'P1-15':{25:'7:Dot'},
    'P1-16':{8:'Abs('}, 'P1-17':{7:'5',15:'6'}, 'P1-18':{25:'55'},
    'P1-19':{7:'Mean X = 2'}, 'P1-20':{8:'Ans+1',25:'3'},
    'P1-21':{8:'A',25:'7'}, 'P1-22':{8:'A',25:'5'}, 'P1-23':{10:'Ans'}
}
regions={'P1-13':[(10,25,22,31)],'P1-14':[(58,25,70,31)],'P1-15':[(10,25,22,31)],
         'P1-17':[(0,7,4,13),(0,15,4,21)]}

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
    ok = pattern in actual
    rows = page.evaluate('''() => {
        const rows = {};
        if (window.FreshLCD?.getTextRuns) {
            for (const {c,x,y} of FreshLCD.getTextRuns(FreshCalculator.getState())) {
                if (c) rows[y]=(rows[y]||'')+c;
            }
        }
        return rows;
    }''')
    if name=='calc-index':
        ok &= page.evaluate('FreshCalculator.getState().memory.X')==9
    if file=='index.html':
        ok &= all(rows.get(str(y))==text for y,text in row_checks.get(name,{}).items())
    ink = lcd.evaluate('''(canvas, boxes) => {
        const ctx=canvas.getContext('2d'), sx=canvas.width/96, sy=canvas.height/31;
        return boxes.map(([x,y,u,v])=>{
            const data=ctx.getImageData(x*sx,y*sy,(u-x)*sx,(v-y)*sy).data;
            return data.some((value,i)=>i%4===0 && value<120);
        });
    }''',regions.get(name,[]))
    ok &= all(ink)
    results.append(dict(file=file,name=name,actual=actual,rows=rows,ink=ink,ok=ok))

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
            if case in ('P1-18','calc-param','calc-index'):
                page.wait_for_function("FreshCalculator.getState().screen !== 'calculating'")
            lcd.screenshot(path=out/f'{file}-{case}.png')
            check(case,expected[case])
        ctx.close()
    browser.close()
    server.shutdown()
(out/'results.json').write_text(json.dumps(dict(results=results,errors=errors),indent=2))
print(len(results),'checks, failures', [r for r in results if not r['ok']], errors)
assert len(results)==2*len(cases) and not errors and all(r['ok'] for r in results)
