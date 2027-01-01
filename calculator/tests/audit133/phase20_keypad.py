"""Exercise the opt-in teaching view using both local calculator builds."""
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

def same():
    return page.evaluate("""()=>{
        const lcd=document.querySelector('#lcd'),mirror=document.querySelector('#teach-lcd');
        return lcd.toDataURL()===mirror.toDataURL() &&
            lcd.getAttribute('aria-label')===mirror.getAttribute('aria-label');
    }""")

def click(key):
    page.locator('[data-key="'+key+'"]').click()

def keys(seq):
    for key in seq.split():
        click(key)

def text(id):
    return page.locator('#teach-'+id).text_content()

def trace():
    return page.locator('#teach-trace li').all_text_contents()

def shot(name):
    page.screenshot(path=out/(file+'-'+name+'.png'),full_page=True)

def exercise():
    page.goto(url+file)
    panel=page.locator('#teach-panel')
    check('closed initially',panel.is_hidden())
    keys('2 ADD 3 EQUAL')
    page.locator('#teach-open').click()
    check('open with existing answer',panel.is_visible() and same() and text('angle')=='DEG')
    check('live enlargement',page.evaluate("document.querySelector('#teach-lcd').clientWidth>document.querySelector('#lcd').clientWidth*1.5"))
    check('no prior history',trace()==[])
    page.keyboard.press('7')
    check('keyboard highlight',page.locator('[data-key="7"].teach-pressed').count()==1 and text('last')=='7')
    keys('ADD 8 EQUAL')
    check('mixed sequence',trace()==['7','+','8','='] and same())
    check('one active key',page.locator('.teach-pressed').count()==1 and text('last')=='=')
    for i in range(6):
        page.locator('#teach-plus').click()
    check('zoom upper bound',text('scale')=='250%' and page.locator('#teach-plus').is_disabled())
    check('zoomed result in view',page.locator('#teach-scroll').evaluate('el=>el.scrollLeft>0 && el.scrollLeft+el.clientWidth>=el.scrollWidth-1'))
    check('zoom preserves LCD',same() and page.evaluate('FreshCalculator.getState().ans===15'))
    page.locator('#teach-start').click()
    check('jump to input',page.locator('#teach-scroll').evaluate('el=>el.scrollLeft===0&&el.scrollTop===0'))
    page.locator('#teach-end').click()
    check('jump to answer',page.locator('#teach-scroll').evaluate('el=>el.scrollLeft>0&&el.scrollTop>0'))
    shot('zoom')
    page.locator('#teach-minus').click()
    check('zoom down',text('scale')=='225%')
    page.locator('#teach-fit').click()
    check('fit resets',text('scale')=='100%' and page.locator('#teach-minus').is_disabled())
    page.locator('#teach-clear').click()
    check('clear only history',not trace() and text('last')=='—' and page.evaluate('FreshCalculator.getState().ans===15'))
    keys('AC SIN 3 0 RP EQUAL SHIFT')
    def color(selector):
        return page.locator(selector).evaluate('el=>getComputedStyle(el).backgroundColor')
    sin='.button-SIN .shift-label'
    check('SHIFT legend',text('modifier')=='SHIFT' and color(sin)=='rgb(255, 218, 104)')
    check('blocked legend stays dim',color('.button-4 .shift-label')=='rgba(0, 0, 0, 0)')
    shot('shift')
    keys('MODE 4')
    check('radians',text('angle')=='RAD' and same())
    check('modifier released',text('modifier')=='' and color(sin)=='rgba(0, 0, 0, 0)')
    keys('SHIFT MODE 5')
    check('gradians',text('angle')=='GRAD' and same())
    keys('AC ALPHA')
    check('ALPHA legend',text('modifier')=='ALPHA' and color('.button-LP .alpha-label')=='rgb(255, 192, 213)')
    shot('alpha')
    keys('LP')
    check('ALPHA history',trace()[-2:]==['ALPHA','('] and text('modifier')=='')
    keys('SHIFT AC')
    check('off clears indicators',text('mode')=='OFF' and text('angle')=='' and same())
    keys('ON MODE')
    check('mode menu',same())
    keys('1 AC 1 DIV 0 EQUAL')
    check('error mirror',same() and 'ERROR' in page.locator('#teach-lcd').get_attribute('aria-label'))
    keys('AC INTEGRAL ALPHA LP SQUARE RIGHT 0 RIGHT 1 EQUAL')
    page.wait_for_function("FreshCalculator.getState().screen==='result'")
    check('worker completion',same())
    shot('calculus')
    page.evaluate("""()=>{for(let i=0;i<105;i++)document.querySelector('[data-key="AC"]').click()}""")
    check('rolling history',trace()==['AC']*100)
    check('separate from recording',page.evaluate('!FreshCalculator.getState().keylog.length'))
    page.locator('#teach-close').click()
    check('close resets highlights',panel.is_hidden() and not trace() and page.locator('.teach-pressed').count()==0)
    page.goto(url+file+'?view=full')
    page.locator('#keylog-toggle').click()
    page.locator('#record-keylog').click()
    page.locator('#teach-open').click()
    keys('1 2')
    page.locator('#teach-clear').click()
    check('KeyLog remains intact',page.evaluate("FreshCalculator.getState().keylog.map(t=>t.key).join('')==='12'"))
    page.goto(url+file+'?view=teaching')
    check('direct teaching link',panel.is_visible())
    for width in [375,768,1280]:
        page.set_viewport_size(dict(width=width,height=820))
        if width==375:
            shot('narrow')
        check('layout '+str(width),page.evaluate("document.documentElement.scrollWidth<=innerWidth"))
    page.goto(url+file+'?key=calculator')
    check('compact URL',panel.is_hidden() and page.locator('#teach-open').is_hidden())
    page.set_content('<iframe src="'+url+file+'?view=teaching"></iframe>')
    child=page.frame_locator('iframe')
    child.locator('[data-key="1"]').click()
    check('embedded calculator unchanged',child.locator('#teach-open').is_hidden() and child.locator('#teach-panel').is_hidden())

with ThreadingHTTPServer(('127.0.0.1',0),Local) as server, sync_playwright() as pw:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/'
    browser=pw.chromium.launch(channel='msedge')
    for file in ['index.html','fx991_fresh_standalone.html']:
        page=browser.new_page(viewport=dict(width=1200,height=820))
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
