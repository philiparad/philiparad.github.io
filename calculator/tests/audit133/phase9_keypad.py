"""Check BASE-N result handling and mixed-radix input on loopback."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, re, sys, threading

here = Path(__file__).resolve().parent
out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
cases, expected = {}, {}
for line in (here/'cases.txt').read_text(encoding='utf8').splitlines():
    if 'P0-37' <= line.split('|')[0] <= 'P0-43':
        name, seq, pattern = line.split('|',2)
        cases[name], expected[name] = seq, pattern+'$'
assert len(cases)==7

def extra(name, seq, result):
    cases[name] = 'MODE 4 '+seq
    expected[name] = 'result '+result+'$'

extra('octal','6 4 EQUAL LN EQUAL EQUAL','00000000100')
extra('roundtrip','2 5 5 EQUAL RECIP EQUAL LOG EQUAL LN EQUAL SQUARE EQUAL','255')
extra('chain','8 EQUAL ADD 2 EQUAL MUL 3 EQUAL SUB 4 EQUAL DIV 2 EQUAL','13')
extra('hex-add','2 5 5 EQUAL RECIP ADD 1 EQUAL','00000100')
extra('bin-sub','1 0 EQUAL LOG SUB 1 EQUAL','0000000000001001')
extra('oct-mul','8 EQUAL LN MUL 2 EQUAL','00000000020')
extra('negative','NEG 8 EQUAL DIV 3 EQUAL','-2')
extra('negative-hex','NEG 1 EQUAL RECIP EQUAL ADD 1 EQUAL','00000000')
extra('fresh-digit','8 EQUAL 2 EQUAL','2')
extra('fresh-sign','8 EQUAL NEG 2 EQUAL','-2')
extra('fresh-hex','8 EQUAL RECIP TAN EQUAL','0000000F')
extra('logic','1 5 EQUAL SHIFT 3 1 SHIFT 3 DOWN 3 1 1 EQUAL','3')
extra('mixed-hex','SHIFT 3 DOWN 2 TAN TAN ADD SHIFT 3 DOWN 1 1 EQUAL','256')
extra('mixed-after-result','8 EQUAL ADD SHIFT 3 DOWN 2 1 0 EQUAL','24')
extra('clear','8 EQUAL AC 2 EQUAL','2')
cases['zero-divisor']='MODE 4 8 EQUAL DIV 0 EQUAL'
cases['overflow']='MODE 4 3 2 7 6 7 EQUAL LOG ADD 1 EQUAL'
for name in ['zero-divisor','overflow']:
    expected[name]='^LCD error Math ERROR'

class Server(ThreadingHTTPServer):
    request_queue_size = 128

class Local(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(here.parents[1]), **kwargs)
    def log_message(self, *args):
        pass

def keys(seq):
    for key in seq.split():
        page.locator(f'[data-key="{key}"]').click()

def check(name, pattern):
    actual = lcd.get_attribute('aria-label')
    results.append(dict(file=file, name=name, actual=actual, ok=bool(re.search(pattern, actual))))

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
            keys(seq)
            lcd.screenshot(path=out/f'{file}-{case}.png')
            check(case,expected[case])
        ctx.close()
    browser.close()
    server.shutdown()
(out/'results.json').write_text(json.dumps(dict(results=results,errors=errors),indent=2))
print(len(results),'checks, failures', [r for r in results if not r['ok']], errors)
assert len(results)==2*len(cases) and not errors and all(r['ok'] for r in results)
