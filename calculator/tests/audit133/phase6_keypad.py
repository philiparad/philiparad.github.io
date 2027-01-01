"""Run differentiation and summation through the real numeric worker on loopback."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, re, sys, threading

here = Path(__file__).resolve().parent
out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
cases = {s.split('|')[0]: s.split('|')[1] for s in
         (here/'cases.txt').read_text(encoding='utf8').splitlines()
         if s.startswith(('P0-09|','P0-10|','P0-11|'))}

cases['negative-slope'] = cases['P0-10'].replace('ADD ALPHA', 'SUB ALPHA')
cases['negative-sum'] = cases['P0-11'].replace('RIGHT 2 RIGHT 3', 'RIGHT NEG 3 RIGHT NEG 2')
cases['square'] = 'SHIFT INTEGRAL ALPHA LP SQUARE RIGHT 3 EQUAL'
expected = {key: 'result '+str(value)+'$' for key,value in {
    'P0-09':1,'P0-10':1,'P0-11':5,'negative-slope':-1,'negative-sum':-5,'square':6
}.items()}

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
            keys('AC '+seq)
            page.wait_for_function("""()=>/LCD error|, result .+/.test(document.querySelector('#lcd').getAttribute('aria-label'))""")
            lcd.screenshot(path=out/f'{file}-{case}.png')
            check(case,expected[case])
        ctx.close()
    browser.close()
    server.shutdown()
(out/'results.json').write_text(json.dumps(dict(results=results,errors=errors),indent=2))
print(len(results),'checks, failures', [r for r in results if not r['ok']], errors)
assert len(results)==12 and not errors and all(r['ok'] for r in results)
