"""Check completed-result conversions and coordinate precision on loopback."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, re, sys, threading

here = Path(__file__).resolve().parent
out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
cases, expected = {}, {}
for line in (here/'cases.txt').read_text(encoding='utf8').splitlines():
    if 'P0-48' <= line.split('|')[0] <= 'P0-52':
        name, seq, pattern = line.split('|',2)
        cases[name],expected[name] = seq, pattern+'$'
assert len(cases)==5

def extra(name, seq, result):
    cases[name] = seq
    expected[name] = 'result '+result+'$'

extra('postfix','2 ADD 3 SHIFT 8 0 1 EQUAL',r'(481/50|9\.62)')
extra('cancel','2 ADD 3 EQUAL SHIFT 8 0 AC','5')
extra('retry','2 ADD 3 EQUAL SHIFT 8 9 9 0 1 EQUAL',r'(127/10|12\.7)')
extra('temperature','3 0 ADD 2 EQUAL SHIFT 8 3 7 EQUAL','0')
extra('round-trip','2 ADD 3 EQUAL SHIFT 8 0 1 EQUAL SHIFT 8 0 2 EQUAL','5')
extra('fraction-template','FRAC 1 DOWN 2 EQUAL SHIFT 8 0 1 EQUAL',r'(127/100|1\.27)')
extra('negative','2 SUB 7 EQUAL SHIFT 8 0 1 EQUAL',r'(-127/10|-12\.7)')
extra('axis','SHIFT SUB 1 EXP 1 5 SHIFT RP 9 0 RP EQUAL AC ALPHA LP EQUAL','0')
extra('negative-y','SHIFT ADD 1 EXP 1 5 SHIFT RP NEG 1 RP EQUAL AC SHIFT SUB ALPHA LP SHIFT RP ALPHA RP RP EQUAL',r'X=.+Y=-1')
extra('radians','SHIFT MODE 4 SHIFT ADD 1 EXP 1 5 SHIFT RP 1 RP EQUAL AC SHIFT SUB ALPHA LP SHIFT RP ALPHA RP RP EQUAL',r'X=.+Y=1')
extra('grads','SHIFT MODE 5 SHIFT ADD 1 EXP 1 5 SHIFT RP 1 RP EQUAL AC SHIFT SUB ALPHA LP SHIFT RP ALPHA RP RP EQUAL',r'X=.+Y=1')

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
