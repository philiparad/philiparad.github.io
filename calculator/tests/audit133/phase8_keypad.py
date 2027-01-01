"""Check MATRIX determinants and dot products on loopback."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, re, sys, threading

here = Path(__file__).resolve().parent
out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
def cells(values):
    return ' '.join(('NEG ' if x < 0 else '')+
                    ' '.join(str(abs(x))).replace('.','DOT')+' EQUAL' for x in values)

def determinant(values):
    dimension = '5' if len(values)==4 else '1'
    return f'MODE 6 1 {dimension} {cells(values)} SHIFT 4 7 SHIFT 4 3 RP EQUAL'

def dot(value):
    a = cells([10**9,value,-10**9])
    b = cells([10**9,1,10**9])
    return f'MODE 6 1 DOWN 7 {a} AC SHIFT 4 1 2 3 {b} AC SHIFT 4 3 MUL SHIFT 4 4 EQUAL'

cases = {
    'P0-33':determinant([.1,.3,.3,.9]),
    'P0-34':determinant([10**8,99999999,100000001,10**8]),
    'P0-35':determinant([10**8,99999999,0,100000001,10**8,0,0,0,1]),
    'P0-36':dot(1),
    'negative-det':determinant([100000001,10**8,10**8,99999999]),
    'negative-dot':dot(-1),
}
expected = {'P0-33':'result 0$', 'P0-34':'result 1$', 'P0-35':'result 1$',
            'P0-36':'value 1$', 'negative-det':'result -1$', 'negative-dot':'value -1$'}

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
assert len(results)==12 and not errors and all(r['ok'] for r in results)
