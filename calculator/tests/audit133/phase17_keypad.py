"""Check Phase 17 matrix scaling, sums, frequency cancellation and invalid digits on loopback."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, sys, threading

here = Path(__file__).resolve().parent
out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
cases = {line.split('|')[0]:line.split('|')[1] for line in (here/'cases.txt').read_text(encoding='utf8').splitlines() if 'P1-31'<=line.split('|')[0]<='P1-39'}
assert len(cases)==9
expected=dict(zip(sorted(cases),[
    'value 1','result 200030001','result 20','LCD menu STAT Var','LCD menu STAT Var',
    'LCD menu STAT Var','LCD error Syntax ERROR','result 0','Y=0'
]))
def extra(name,seq,expect):
    cases[name]=seq
    expected[name]=expect
extra('small-inverse',cases['P1-31']+' DOWN RIGHT','value 10000000000000')
small='0 DOT '+'0 '*12+'1 EQUAL '
extra('small-column','MODE 6 1 5 1 EQUAL '+small+'1 EQUAL NEG '+small+'SHIFT 4 3 RECIP EQUAL DOWN','value 5000000000000')
extra('singular','MODE 6 1 5 1 EQUAL 2 EQUAL 2 EQUAL 4 EQUAL SHIFT 4 3 RECIP EQUAL','LCD error Math ERROR')
extra('limit','SHIFT LOGBASE ALPHA LP RIGHT 1 RIGHT 1 0 0 0 0 0 EQUAL','result 5000050000')
extra('over-limit','SHIFT LOGBASE ALPHA LP RIGHT 1 RIGHT 1 0 0 0 0 1 EQUAL','LCD error Argument ERROR')
extra('line-square','SHIFT MODE 2 SHIFT LOGBASE ALPHA LP SQUARE SHIFT RP 1 SHIFT RP 5 RP EQUAL','result 55')
extra('line-nested','SHIFT MODE 2 SHIFT LOGBASE LP ALPHA LP ADD 1 RP SHIFT RP 1 SHIFT RP 3 RP EQUAL','result 9')
extra('fraction-count',cases['P1-34']+' 1','n = 0')
extra('negative-count',cases['P1-35']+' 1','n = 0')
extra('prior-row','SHIFT MODE DOWN 4 1 MODE 3 1 7 EQUAL 3 EQUAL 5 EQUAL NEG 2 EQUAL AC SHIFT 1 5 2','Mean X = 7')
extra('total',cases['P1-36']+' 1','n = 100001')
extra('binary-retry',cases['P1-37']+' AC 1 0 EQUAL','result 0000000000000010')
extra('octal','MODE 4 LN 1 8 1 EQUAL','LCD error Syntax ERROR')
extra('speed-return','1 0 SHIFT 8 2 0 EQUAL','result 36')
extra('negative-turn','SHIFT SUB 2 SHIFT RP NEG 3 6 0 RP EQUAL','Y=0')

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
    ok = actual.startswith(pattern) if pattern.startswith('LCD') else actual.endswith(pattern)
    if name in ('P1-31','small-inverse'):
        ok &= page.evaluate('FreshCalculator.getState().matrixView?.matrix.data')==[[1,0],[0,10**13]]
    if name=='small-column':
        ok &= page.evaluate('FreshCalculator.getState().matrixView?.matrix.data')==[[0.5,0.5],[5e12,-5e12]]
    if name in ('P1-34','P1-35'):
        ok &= page.evaluate('FreshCalculator.getState().statTable.rows.every(r=>r.X===null)')
    if name=='P1-37':
        ok &= page.evaluate('FreshCalculator.getState().input')=='10'
    results.append(dict(file=file,name=name,actual=actual,ok=ok))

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
            page.wait_for_function("FreshCalculator.getState().screen !== 'calculating'")
            lcd.screenshot(path=out/f'{file}-{case}.png')
            check(case,expected[case])
        ctx.close()
    browser.close()
    server.shutdown()
(out/'results.json').write_text(json.dumps(dict(results=results,errors=errors),indent=2))
print(len(results),'checks, failures', [r for r in results if not r['ok']], errors)
assert len(results)==2*len(cases) and not errors and all(r['ok'] for r in results)
