"""Local Phase 18 LCD captures and result checks."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64, json, sys, threading

here = Path(__file__).resolve().parent
out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
cases = {line.split('|')[0]:line.split('|')[1] for line in (here/'cases.txt').read_text(encoding='utf8').splitlines() if 'P2-01'<=line.split('|')[0]<='P2-12'}
assert len(cases)==12
expected=dict(zip(sorted(cases),[
    '1×10^40','1e-14i','π/2','√2/2','√2+√3','π/2','1/2',
    '3141592.654','0.3333333333','6','299792458','127/50'
]))
for name,key,value in [('radicals','P2-05','3.14626437'),('acos','P2-06','1.570796327'),('sin','P2-07','0.5')]:
    cases[name]=cases[key]+' SD'
    expected[name]=value
cases['reverse']='1 SHIFT 8 0 2 EQUAL'
expected['reverse']='50/127'
cases['constant-add']='SHIFT 7 2 8 ADD 1 EQUAL'
expected['constant-add']='299792459'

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

# Ink regions in LCD coordinates cover raised exponents, fraction bars,
# independent bounds, the evaluation point and the two unit labels.
regions={
    'P2-01':[(86,18,96,23),(70,25,83,30)],
    'P2-02':[(81,18,92,23),(92,25,96,31)],
    'P2-03':[(0,8,4,14),(85,22,95,23)],
    'P2-04':[(88,15,94,16),(83,22,94,23),(86,24,93,30)],
    'P2-05':[(65,19,79,25),(82,19,95,25)],
    'P2-06':[(85,22,95,23)],
    'P2-07':[(79,21,95,25),(79,25,95,30)],
    'P2-09':[(6,1,10,7),(6,8,10,14),(24,1,28,7),(31,6,39,12)],
    'P2-10':[(2,1,6,7),(0,8,8,14),(16,1,20,7),(32,8,36,14)],
    'P2-11':[(0,8,4,14),(4,8,8,14)],
    'P2-12':[(8,8,16,14),(16,8,20,14),(20,8,28,14)]
}

def check(name, pattern):
    actual = lcd.get_attribute('aria-label')
    ok = actual.endswith('result '+pattern)
    boxes=regions.get(name,[])
    if name=='P2-05' and file!='index.html':
        # Standalone uses two bitmap radical glyphs on its bottom row.
        boxes=[(76,25,80,31),(88,25,92,31)]
    ink = lcd.evaluate('''(canvas, boxes) => {
        const ctx=canvas.getContext('2d'), sx=canvas.width/96, sy=canvas.height/31;
        return boxes.map(([x,y,u,v])=>{
            const data=ctx.getImageData(x*sx,y*sy,(u-x)*sx,(v-y)*sy).data;
            return data.some((value,i)=>i%4===0 && value<120);
        });
    }''',boxes)
    ok &= all(ink)
    results.append(dict(file=file,name=name,actual=actual,ink=ink,ok=ok))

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
            png=base64.b64decode(lcd.evaluate("c=>c.toDataURL().split(',')[1]"))
            (out/f'{file}-{case}.png').write_bytes(png)
            check(case,expected[case])
        ctx.close()
    browser.close()
    server.shutdown()
(out/'results.json').write_text(json.dumps(dict(results=results,errors=errors),indent=2))
print(len(results),'checks, failures', [r for r in results if not r['ok']], errors)
assert len(results)==2*len(cases) and not errors and all(r['ok'] for r in results)
