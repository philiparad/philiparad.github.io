"""Local Phase 19 STAT and conversion captures and result checks."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64, json, sys, threading

here = Path(__file__).resolve().parent
out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
cases = {line.split('|')[0]:line.split('|')[1] for line in (here/'cases.txt').read_text(encoding='utf8').splitlines() if 'P2-13'<=line.split('|')[0]<='P2-22'}
assert len(cases)==10
expected=dict(zip(sorted(cases),[
    'Mean X = 2','Mean Y = 3','Sigma X = 1','s X = 1.41421356237','Sum X2 = 10',
    'Sum XY = 14','yHat = 3','xHat = 2; Repeated root','row 40 of 40','result 453.59232'
]))
def extra(name,seq,pattern):
    cases[name]=seq
    expected[name]=pattern
prefix=cases['P2-13'].rsplit(' ',1)[0]
extra('var-menu',prefix,'LCD menu STAT Var')
extra('sum-menu',prefix[:-1]+'4','LCD menu STAT Sum')
extra('estimate-menu',prefix[:-1]+'8','LCD menu STAT estimate')
extra('sigma-y',prefix+' 6','Sigma Y = 1')
extra('sample-y',prefix+' 7','s Y = 1.41421356237')
extra('two-roots',cases['P2-20'].removesuffix('0 EQUAL')+'1 EQUAL','xHat1 = 1; xHat2 = 3')
extra('casio','SHIFT MODE 2 1 0 0 SHIFT 8 2 2 EQUAL','result 3.527396584')
extra('pound','1 SHIFT 8 2 3 EQUAL SD','result 0.45359237')
extra('paired-last','SHIFT MODE DOWN 4 1 MODE 3 2 '+'1 EQUAL 2 EQUAL 1 EQUAL '*25+'4 EQUAL 7 EQUAL 3 EQUAL','row 26 of 26')

extra('plain-last','MODE 3 1 '+'2 EQUAL '*80,'row 80 of 80')
extra('xy-last','MODE 3 2 '+'1 EQUAL 2 EQUAL '*40,'row 40 of 40')
capacity={'P2-21':(40,1),'paired-last':(26,3),'plain-last':(80,1),'xy-last':(40,1)}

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
    actual=lcd.get_attribute('aria-label')
    notice=page.locator('#notice').text_content()
    ok=pattern in actual if name in capacity or name.endswith('-menu') else actual.endswith(pattern)
    # Verify accents, the second line, and the approximation mark on the canvas.
    regions={'P2-13':(0,7,3,1),'P2-14':(0,7,3,1),
             'P2-19':(0,6,3,2),'P2-20':(0,15,20,6),'P2-22':(32,8,4,6)}
    if name in regions:
        ok &= lcd.evaluate('''(canvas,box)=>{
            const s=canvas.width/96,ctx=canvas.getContext('2d');
            const pixels=ctx.getImageData(...box.map(v=>v*s)).data;
            return pixels.some((v,i)=>i%4===0 && v<120);
        }''',regions[name])
    if file=='index.html' and 'P2-13'<=name<='P2-20':
        glyphs=page.evaluate('''()=>FreshLCD.getTextRuns(FreshCalculator.getState())
            .map(run=>run.c).join('')''')
        ok &= glyphs.startswith(['x','y','σx','sx','Σx²','Σxy','y','x'][int(name[-2:])-13]+' = ')
    if name in capacity:
        count,weight=capacity[name]
        table=page.evaluate('FreshCalculator.getState().statTable')
        ok &= len(table['rows'])==count and table['rows'][-1]['FREQ']==weight
        ok &= not table['editing'] and not table['error'] and 'saved' in notice
        keys('AC SHIFT 1 5 1')
        ok &= lcd.get_attribute('aria-label').endswith('n = '+str(count+weight-1))
        keys('AC SHIFT 1 3 1')
        ok &= page.evaluate("FreshCalculator.getState().statTable.error==='Data Full'")
    if name in ('P2-22','casio'):
        ok &= '28.34952 g' in notice and '453.59237 g' in notice
    if name=='P2-20':
        ok &= page.evaluate('FreshCalculator.getState().ans===2')
    results.append(dict(file=file,name=name,actual=actual,notice=notice,ok=ok))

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
            if case in capacity:
                page.evaluate('''ks=>ks.forEach(k=>document.querySelector('[data-key="'+k+'"]').click())''',seq.split())
            else:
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
