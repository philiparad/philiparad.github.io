"""Check CMPLX answer and register transitions on loopback."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, re, sys, threading

here = Path(__file__).resolve().parent
out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
cases, expected = {}, {}
def check_result(name, seq, value):
    cases[name] = seq
    expected[name] = 'result '+re.escape(value)+'$'

for line in (here/'cases.txt').read_text(encoding='utf8').splitlines():
    if 'P0-44' <= line.split('|')[0] <= 'P0-47':
        name, seq, _ = line.split('|',2)
        check_result(name,seq,{'P0-44':'9','P0-45':'43','P0-46':'3','P0-47':'2'}[name])
assert len(cases)==4
z='MODE 2 3 ADD 4 ENG '
a=z+'SHIFT RCL NEG AC MODE 1 '
m=cases['P0-47'].removesuffix('RCL MPLUS')
check_result('exit-ans',z+'EQUAL MODE 1 ANS EQUAL','3')
check_result('return-ans',z+'EQUAL MODE 1 MODE 2 ANS EQUAL','3')
check_result('reselect',z+'EQUAL MODE 2 ANS EQUAL','3+4i')
check_result('negative','NEG 8 EQUAL MODE 2 ANS ADD ENG EQUAL','-8+i')
check_result('zero',z+'EQUAL MODE 1 0 EQUAL MODE 2 ANS EQUAL','0')
check_result('real-a-expression',a+'ALPHA NEG ADD 2 EQUAL','5')
check_result('return-a',a+'RCL NEG AC MODE 2 RCL NEG','3+4i')
check_result('return-m',m+'RCL MPLUS AC MODE 2 RCL MPLUS','2+2i')
check_result('replace-a',a+'6 SHIFT RCL NEG AC MODE 2 RCL NEG','6')
check_result('replace-m',m+'5 MPLUS AC MODE 2 RCL MPLUS','7')
check_result('pure-imaginary','7 SHIFT RCL NEG AC MODE 2 ENG SHIFT RCL NEG AC MODE 1 RCL NEG','0')
check_result('calc-default',a+'ALPHA NEG CALC EQUAL','3')
check_result('calc-store','MODE 2 ALPHA NEG CALC 3 ADD 4 ENG EQUAL AC MODE 1 RCL NEG','3')
check_result('clear-setup',z+'SHIFT RCL NEG AC SHIFT 9 1 EQUAL RCL NEG','3')
check_result('clear-memory',a+'SHIFT 9 2 EQUAL MODE 2 RCL NEG','0')
check_result('ans-after-error','9 EQUAL 1 DIV 0 EQUAL AC MODE 2 ANS EQUAL','9')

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
