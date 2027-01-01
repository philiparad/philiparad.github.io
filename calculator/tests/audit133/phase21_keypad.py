"""Exercise the teaching details and answer transfer using both local calculator builds."""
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
    loc=lambda name:page.locator('#teach-'+name)
    val=lambda name:loc(name).text_content()
    shot=lambda name:page.screenshot(path=out/(file+'-'+name+'.png'),full_page=True)
    def keys(seq,target=page):
        target.evaluate("""ks=>ks.forEach(k=>document.querySelector('[data-key="'+k+'"]').click())""",seq.split())
    def fresh(seq):
        page.goto(url+file+'?view=teaching')
        keys(seq)
    def state():
        return page.evaluate('FreshCalculator.getState()')
    fresh('1 DIV 0 EQUAL')
    check('division cursor',loc('issue').is_visible() and val('mark')=='0')
    shot('error')
    loc('edit').click()
    check('return to edit',state()['screen']=='edit' and state()['editor']['offset']==2 and loc('issue').is_hidden())
    fresh('1 ADD EQUAL')
    check('end of expression',val('mark')=='▏')
    fresh('MODE 6 1 5 1 2 3 4 5 6 7 8 9 0 1 2')
    check('uncommitted cell',loc('cell').is_visible() and val('value')=='123456789012')
    shot('matrix')
    fresh('MODE 6 1 5 1 EQUAL 2 EQUAL 3 EQUAL 4 EQUAL SHIFT 4 3 RECIP EQUAL RIGHT')
    check('result column',loc('cell').is_visible() and 'Column 2' in val('position') and abs(float(val('value'))-1)<1e-10)
    fresh('MODE 7 NEG ALPHA LP DIV 3 EQUAL 1 EQUAL 3 EQUAL 1 EQUAL RIGHT')
    check('row one',loc('prev').is_disabled() and val('total')=='of 3')
    loc('next').click()
    check('next preserves column',loc('row').input_value()=='1' and state()['tableData']['col']==1)
    shot('table')
    loc('prev').click()
    check('previous row',state()['tableData']['row']==0)
    loc('row').select_option(label='3')
    check('jump to end',state()['tableData']['row']==2 and loc('next').is_disabled())
    loc('cells').locator('button').first.click()
    check('change column',state()['tableData']['col']==0)
    keys('UP')
    check('keypad sync',loc('row').input_value()=='1')
    fresh('MODE 7 1 DIV ALPHA LP EQUAL 0 EQUAL 2 EQUAL 1 EQUAL RIGHT')
    check('undefined row','ERROR' in val('cells').upper())
    fresh('1 DIV 3 EQUAL')
    check('fraction',loc('compare').is_visible() and val('exact')=='1/3' and '33333' in val('decimal'))
    keys('SD')
    check('comparison after toggle',loc('compare').is_visible() and val('exact')=='1/3')
    keys('AC')
    check('clear',loc('compare').is_hidden())
    fresh('SQRT 2 RIGHT DIV 2 EQUAL')
    check('surd','√' in val('exact') and '7071' in val('decimal'))
    shot('exact')
    fresh('SHIFT EXP DIV 2 EQUAL')
    check('pi','π' in val('exact') and '5707' in val('decimal'))
    fresh('SHIFT 7 2 8 EQUAL')
    check('speed of light',loc('compare').is_visible() and val('exact').endswith(' m/s'))
    fresh('1 SHIFT 8 0 1 EQUAL')
    check('inches',val('exact')=='127/50 cm' and val('decimal')=='2.54 cm')
    shot('conversion')
    page.set_viewport_size(dict(width=375,height=820))
    shot('narrow')
    check('phone width',page.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    page.set_viewport_size(dict(width=1200,height=820))
    fresh('1 SHIFT 8 0 1 ADD 3 EQUAL')
    check('compound expression','cm' not in val('compare'))
    fresh('1 6 SHIFT 8 2 1 EQUAL SD')
    check('rounded conversion','Rounded conversion' in val('compare') and '453.59232 g' in val('compare'))
    page.goto(url+file)
    page.set_content('<iframe src="'+url+file+'?key=calculator"></iframe>')
    frame=page.frames[1]
    def request(fmt=None):
        return page.evaluate("""format=>new Promise(resolve=>{
          const frame=document.querySelector('iframe'),id='test',protocol='teaching-board/calculator-ans-v1';
          function on(e){if(e.source===frame.contentWindow&&e.data.id===id){
            removeEventListener('message',on);resolve(e.data)}}
          addEventListener('message',on);
          frame.contentWindow.postMessage({protocol,type:'request',id,format},location.origin);
          setTimeout(()=>resolve(null),1200)})""",fmt)
    keys('1 DIV 3 EQUAL',frame)
    check('plain contract',request()==dict(protocol='teaching-board/calculator-ans-v1',type='response',id='test',display='1/3'))
    keys('SD',frame)
    answer=request('math') or {}
    math=answer.get('math',{})
    check('structured fraction',math.get('kind')=='decimal' and math.get('exact',{}).get('denominator')=='3' and math.get('decimal')==answer.get('display'))
    keys('AC',frame)
    check('no stale result',(request('math') or {}).get('error')=='no-answer')
    keys('1 SHIFT 8 0 1 EQUAL',frame)
    check('structured conversion',(request('math') or {}).get('math',{}).get('unit')=='cm')
    frame.goto(url+file+'?view=full')
    keys('5 EQUAL',frame)
    check('ignore ordinary frame',request('math') is None)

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
