"""Check inverse STAT estimates on loopback."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, re, sys, threading

here = Path(__file__).resolve().parent
out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
cases = {s.split('|')[0]: s.split('|')[1] for s in
         (here/'cases.txt').read_text(encoding='utf8').splitlines()
         if s.startswith(('P0-30|','P0-31|','P0-32|'))}

cases['distinct'] = cases['P0-31'].removesuffix('0 EQUAL')+'4 EQUAL'
cases['weighted-distinct'] = cases['P0-32'].removesuffix('0 EQUAL')+'4 EQUAL'
expected = {'P0-30':r'^LCD result xHat = 4$', 'P0-31':r'^LCD result xHat = 0; Repeated root$',
            'P0-32':r'^LCD result xHat = 0; Repeated root$',
            'distinct':r'^LCD result xHat1 = -2; xHat2 = 2$'}
expected['weighted-distinct'] = expected['distinct']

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
assert len(results)==10 and not errors and all(r['ok'] for r in results)
