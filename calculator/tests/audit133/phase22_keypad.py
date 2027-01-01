"""Exercise the keyboard, mobile layout and limits using both local calculator builds."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, sys, threading

here=Path(__file__).resolve().parent
out=Path(sys.argv[1])
out.mkdir(parents=True,exist_ok=True)
results,errors=[],[]

class Local(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(here.parents[1]),**kwargs)
    def do_GET(self):
        if self.path=='/fonts/Roboto-Medium-webfont.woff':
            data=(here.parents[2]/self.path[1:]).read_bytes()
            self.send_response(200)
            self.send_header('Content-Type','font/woff')
            self.send_header('Content-Length',str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return
        super().do_GET()
    def log_message(self,*args):
        pass

def check(name,ok):
    results.append(dict(file=file,name=name,ok=bool(ok)))
    if not ok:
        print('FAILED',file,name,flush=True)

def exercise():
    loc=lambda name:page.locator('#'+name)
    press=page.keyboard.press
    live=lambda:loc('calc-live').text_content()
    hint=lambda:loc('calc-hint').text_content()
    shot=lambda name:page.screenshot(path=out/(file+'-'+name+'.png'),full_page=True)
    def keys(seq):
        page.evaluate("""ks=>ks.forEach(k=>document.querySelector('[data-key="'+k+'"]').click())""",seq.split())
    def resize(w,h):
        page.set_viewport_size(dict(width=w,height=h))
    def fits():
        return page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    page.goto(url+file)
    loc('face').focus()
    page.keyboard.type('6*7')
    press('Enter')
    check('spoken result','result 42' in live() and loc('calc-live').get_attribute('aria-live')=='polite')
    press('?')
    check('guide shortcut',loc('calc-guide').is_visible() and loc('calc-return').evaluate('e=>e===document.activeElement'))
    press('9')
    press('Escape')
    check('modal isolation',loc('calc-guide').is_hidden() and 'result 42' in live())
    press('Escape')
    press('Home')
    check('spoken menu','MODE' in live() and '1. COMP' in live() and '1 1.' not in live())
    press('1')
    press('Tab')
    check('native focus',page.evaluate("!!document.activeElement.dataset.key"))
    press('Space')
    check('native activation','SHIFT' in live())
    press('?')
    loc('calc-return').click()
    check('return to face',loc('face').evaluate('e=>e===document.activeElement'))
    keys('ON 7 0 SHIFT RECIP EQUAL')
    check('factorial limit','0 to 69' in hint() and hint() in live())
    keys('AC')
    check('clear hint',loc('calc-hint').is_hidden())
    keys('MODE 7 ALPHA LP EQUAL 0 EQUAL 3 0 EQUAL 1 EQUAL')
    check('table capacity','30 rows' in hint() and 'Step' in live())
    keys('DEL 2 EQUAL')
    check('corrected table',loc('calc-hint').is_hidden() and page.evaluate("FreshCalculator.getState().screen==='table-grid'"))
    keys('ON MODE 1 SHIFT LOGBASE ALPHA LP RIGHT 1 RIGHT 1 0 0 0 0 1 EQUAL')
    page.wait_for_function("FreshCalculator.getState().screen!=='calculating'")
    check('summation limit','100,000' in hint())
    keys('ON MODE 3 1 '+'2 EQUAL '*80+'AC SHIFT 1 3 1')
    check('STAT capacity','80 rows' in hint() and hint() in live())
    keys('ON SHIFT MODE DOWN 4 1 MODE 3 2 '+'1 EQUAL 2 EQUAL 1 EQUAL '*26+'AC SHIFT 1 3 1')
    check('weighted paired capacity','26 rows' in hint())
    keys('ON MODE 1')
    for w,h in [(320,568),(390,844),(667,375),(768,480)]:
        resize(w,h)
        check('mobile '+str(w),fits() and loc('face').bounding_box()['width']>=min(300,w-20)
              and page.evaluate("""[...document.querySelectorAll('[data-key]')].every(k=>{
               const b=k.getBoundingClientRect();return b.left>=0&&b.right<=innerWidth&&b.top+scrollY>=0
               &&b.bottom+scrollY<=document.documentElement.scrollHeight})"""))
    resize(390,844)
    keys('ON 7 0 SHIFT RECIP EQUAL')
    shot('limit')
    keys('ON')
    for k in ['2','ADD','3','EQUAL']:
        page.locator('[data-key="'+k+'"]').tap()
    check('touch input','result 5' in live())
    shot('phone')
    loc('calc-help').tap()
    check('touch help',loc('calc-guide').is_visible() and fits())
    shot('guide')
    resize(667,375)
    check('landscape guide scroll',loc('calc-guide').evaluate('e=>e.scrollHeight>e.clientHeight && e.getBoundingClientRect().height<=innerHeight'))
    loc('calc-return').tap()
    check('rotation preserves result','result 5' in live())
    for view in ['full','teaching']:
        resize(320,568)
        page.goto(url+file+'?view='+view)
        check(view+' width',fits())
    page.goto(url+file+'?key=calculator')
    check('dedicated embed',loc('calc-help').is_hidden() and not page.evaluate("document.documentElement.classList.contains('study-page')"))
    page.set_content('<iframe src="'+url+file+'"></iframe>')
    check('ordinary iframe',page.frames[1].locator('#calc-help').is_hidden())

with ThreadingHTTPServer(('127.0.0.1',0),Local) as server, sync_playwright() as pw:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/'
    browser=pw.chromium.launch(channel='msedge')
    for file in ['index.html','fx991_fresh_standalone.html']:
        page=browser.new_page(has_touch=True,viewport=dict(width=1200,height=820))
        page.set_default_timeout(10000)
        page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url) else r.abort())
        page.on('pageerror',lambda e:errors.append(str(e)))
        exercise()
        page.close()
    browser.close()
    server.shutdown()
(out/'results.json').write_text(json.dumps(dict(results=results,errors=errors),indent=2))
print(len(results),'checks, errors',errors)
assert not errors and all(r['ok'] for r in results)
