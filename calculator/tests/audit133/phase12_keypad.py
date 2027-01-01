"""Check TABLE, MATRIX and scientific LCD results on loopback."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, re, sys, threading

here = Path(__file__).resolve().parent
out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
cases = {}
for line in (here/'cases.txt').read_text(encoding='utf8').splitlines():
    if 'P0-53' <= line.split('|')[0] <= 'P0-57':
        name, seq, _ = line.split('|',2)
        cases[name] = seq
assert len(cases)==5
expected = {'P0-53':r'value -0\.333333333333$', 'P0-54':'value -2$', 'P0-55':'value 1$',
            'P0-56':r'result 1×10\^-99$', 'P0-57':r'result 1\.672621898×10\^-27$'}
cases['table-next'] = cases['P0-53']+' DOWN'
expected['table-next'] = r'value -0\.666666666667$'
cases['exact-ans'] = cases['P0-56']+' MUL 1 0 POWER 9 9 EQUAL'
expected['exact-ans'] = 'result 1$'
cases['short-fraction'] = '1 DIV 3 EQUAL'
expected['short-fraction'] = 'result 1/3$'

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
    ok = bool(re.search(pattern,actual))
    if name in ('P0-54','P0-55'):
        data = page.evaluate('FreshCalculator.getState().matrixView.matrix.data')
        ok &= data == ([[-2,1],[1.5,-.5]] if name=='P0-54' else [[1,0],[0,1]])
    if file=='index.html' and name in ('P0-53','P0-54','P0-55'):
        rows = page.evaluate("""() => {
            const rows = {};
            for (const {x,y,c} of FreshLCD.getTextRuns(FreshCalculator.getState())) {
                if (c) rows[y] = (rows[y]||'') + c;
            }
            return rows;
        }""")
        if name=='P0-53':
            ok &= rows.get('8','').endswith('-0.33333333') and rows.get('16','').endswith('-0.66666667')
        else:
            ok &= [rows.get('9'),rows.get('16')] == (['1-21','21.5-0.5'] if name=='P0-54' else ['110','201'])
    results.append(dict(file=file, name=name, actual=actual, ok=ok))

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
