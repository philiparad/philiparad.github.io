"""Check Phase 14 LCD results on loopback."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, sys, threading

here = Path(__file__).resolve().parent
out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
cases = {line.split('|')[0]:line.split('|')[1] for line in (here/'cases.txt').read_text(encoding='utf8').splitlines() if 'P1-01'<=line.split('|')[0]<='P1-12'}
assert len(cases)==12
expected = dict(zip(sorted(cases),[
    'result 5/6','result 20','value 1','value 0.42857142857142855',
    'result 0.333333333333+0.333333333333i','result r=2.236067977  θ=63.43494882',
    'result X=0.7071067812  Y=0.7071067812','result xHat1 = -2; xHat2 = 2',
    'result 6.62607004×10^-34','result 10','value -2','result A = 0'
]))

# Expected glyph rows for the main build.
row_checks = {
    'P1-01': {1:'11',5:'+',8:'23',15:'5',24:'6'},
    'P1-02': {1:'5',5:'X+1',8:'1',25:'20'},
    'P1-03': {9:'1-21',16:'21.5-0.5',25:'1'},
    'P1-04': {8:'>X =0.428571428571',16:' Y =0.571428571429'},
    'P1-05': {17:'0.333333333333',25:'+0.333333333333i'},
    'P1-06': {17:'r=2.236067977',25:'θ=63.43494882'},
    'P1-07': {17:'X=0.7071067812',25:'Y=0.7071067812'},
    'P1-08': {7:'xHat1 = -2',15:'xHat2 = 2'},
    'P1-09': {8:'h',18:'-34',25:'6.62607004×10'},
    'P1-10': {25:'10'},
    'P1-11': {9:'1-21',16:'21.5-0.5',25:'-2'},
    'P1-12': {7:'A = 0'}
}
# Look for ink in the actual canvas, including the bitmap-only standalone.
# Coordinates are in 96 by 31 LCD units.
regions = {
    'P1-01': [(2,1,6,6),(2,8,6,14),(16,1,20,6),(16,8,20,14)],
    'P1-02': [(6,1,10,6),(6,8,10,14)],
    'P1-03': [(60,15,63,16),(0,25,4,31)],
    'P1-04': [(25,8,29,14),(25,16,29,22)],
    'P1-05': [(40,17,44,23),(32,25,36,31),(92,25,96,31)],
    'P1-06': [(44,17,48,23),(44,25,48,31)],
    'P1-07': [(40,17,44,23),(40,25,44,31)],
    'P1-08': [(0,7,4,13),(0,15,4,21)],
    'P1-09': [(83,18,96,31)],
    'P1-10': [(86,22,96,31)],
    'P1-11': [(18,15,25,16),(0,25,8,31)],
    'P1-12': [(16,7,20,13)]
}
cases['reverse']='1 0 SHIFT 8 2 0 EQUAL'
expected['reverse']='result 36'
cases['reuse']=cases['P1-10']+' MUL 3 EQUAL'
expected['reuse']='result 30'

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
    ok = actual.endswith(pattern)
    rows = page.evaluate('''() => {
        const rows = {};
        if (window.FreshLCD?.getTextRuns) {
            for (const {c,x,y} of FreshLCD.getTextRuns(FreshCalculator.getState())) {
                if (c) rows[y]=(rows[y]||'')+c;
            }
        }
        return rows;
    }''')
    if file=='index.html':
        ok &= all(rows.get(str(y))==text for y,text in row_checks.get(name,{}).items())
    ink = lcd.evaluate('''(canvas, boxes) => {
        const ctx=canvas.getContext('2d'), sx=canvas.width/96, sy=canvas.height/31;
        return boxes.map(([x,y,u,v])=>{
            const data=ctx.getImageData(x*sx,y*sy,(u-x)*sx,(v-y)*sy).data;
            return data.some((value,i)=>i%4===0 && value<120);
        });
    }''',regions.get(name,[]))
    ok &= all(ink)
    results.append(dict(file=file,name=name,actual=actual,rows=rows,ink=ink,ok=ok))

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
