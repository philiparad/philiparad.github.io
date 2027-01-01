"""Check CMPLX denominators and polar input on loopback."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, re, sys, threading

here = Path(__file__).resolve().parent
out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
cases, expected = {}, {}
for line in (here/'cases.txt').read_text(encoding='utf8').splitlines():
    if line.startswith(('P0-13|','P0-14|')):
        name, seq, pattern = line.split('|',2)
        cases[name],expected[name] = seq, pattern+'$'
assert len(cases)==2

def extra(name, seq, result):
    cases[name] = 'MODE 2 '+seq+' EQUAL'
    expected[name] = 'result '+re.escape(result)+'$'

for name, denominator in [
    ('product','0 DOT 1 MUL 0 DOT 2 SUB 0 DOT 0 2'),
    ('quotient','0 DOT 3 DIV 0 DOT 1 SUB 3'),
    ('imaginary','0 DOT 1 ENG ADD 0 DOT 2 ENG SUB 0 DOT 3 ENG'),
    ('axis-zero','1 SHIFT NEG 9 0 SUB ENG')]:
    cases[name]='MODE 2 1 DIV LP '+denominator+' RP EQUAL'
    expected[name]=expected['P0-13']

extra('nonzero','1 DIV LP 0 DOT 1 ADD 0 DOT 2 SUB 0 DOT 3 ADD 1 EXP NEG 1 4 RIGHT RP','100000000000000')
extra('negative','1 EXP NEG 1 4 SHIFT NEG NEG 9 0','-1e-14i')
extra('reuse','1 EXP NEG 1 4 SHIFT NEG 9 0 EQUAL MUL 1 EXP 1 4','i')
extra('recover','7 EQUAL 1 DIV 0 EQUAL AC ANS','7')
extra('grades','SHIFT MODE 5 1 EXP NEG 1 4 SHIFT NEG 1 0 0','1e-14i')
extra('real-axis','1 EXP NEG 1 4 SHIFT NEG 1 8 0','-1e-14')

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
    if name=='P0-14' and file=='index.html':
        root = page.evaluate('FreshCalculator.getState().editor.root')
        ok &= any(n.get('value')=='∠' for n in root)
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
