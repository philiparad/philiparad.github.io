"""Offline audit. python run.py OUTPUT [--strict] [--compare OLD_RUN]"""
import argparse,subprocess,json,re,hashlib,threading,http.server,sys,base64,datetime
from pathlib import Path
from playwright.sync_api import sync_playwright
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here))
import review57
review57.reviewed_cases()
ap=argparse.ArgumentParser()
ap.add_argument('output',type=Path)
ap.add_argument('--strict',action='store_true')
ap.add_argument('--compare',type=Path)
args=ap.parse_args()
out=args.output.resolve()
if (out/'results.json').exists():sys.exit('Use a fresh output directory to preserve evidence.')
(out/'lcd').mkdir(parents=True,exist_ok=True)
r=subprocess.run(['node',here/'engine.cjs'],capture_output=True,text=True)
if r.returncode not in (0,1) or not r.stdout:sys.exit(r.stderr)
engine=json.loads(r.stdout)
class Server(http.server.SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(here.parents[1]),**kw)
 def log_message(self,*a):pass
 def do_GET(self):
  if self.path=='/fonts/Roboto-Medium-webfont.woff':
   data=(here.parents[2]/self.path[1:]).read_bytes()
   self.send_response(200);self.send_header('Content-Type','font/woff');self.end_headers();self.wfile.write(data);return
  if self.path=='/host':
   self.send_response(200);self.send_header('Content-Type','text/html');self.end_headers()
   self.wfile.write(b'<iframe src="/" width="600" height="900"></iframe>');return
  super().do_GET()
# A cold Edge reload requests over 40 scripts in parallel.
class AuditServer(http.server.ThreadingHTTPServer):
 request_queue_size=128
server=AuditServer(('127.0.0.1',0),Server)
threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%d/'%server.server_port
cases=[]
for line in (here/'cases.txt').read_text(encoding='utf8').splitlines():
 if line and not line.startswith('#'):cases.append(line.split('|',2))
for id,vs in [('P0-34',[10**8,99999999,100000001,10**8]),('P0-35',[10**8,99999999,0,100000001,10**8,0,0,0,1])]:
 cases.append((id,'MODE 6 1 '+('5 ' if len(vs)==4 else '1 ')+''.join(' '.join(str(x))+' EQUAL ' for x in vs)+'SHIFT 4 7 SHIFT 4 3 RP EQUAL','result 1'))
cases.append(('P0-36','MODE 6 1 DOWN 7 '+('1 0 0 0 0 0 0 0 0 0 EQUAL 1 EQUAL NEG 1 0 0 0 0 0 0 0 0 0 EQUAL AC SHIFT 4 1 2 3 1 0 0 0 0 0 0 0 0 0 EQUAL 1 EQUAL 1 0 0 0 0 0 0 0 0 0 EQUAL AC SHIFT 4 3 MUL SHIFT 4 4 EQUAL'),'value 1'))
assert len({c[0] for c in cases})==len(cases)
results={};errors=[]
with sync_playwright() as w:
 browser=w.chromium.launch(channel='msedge')
 version=browser.version
 ctx=browser.new_context(service_workers='block')
 ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(url) else route.abort())
 p=ctx.new_page()
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.set_default_timeout(5000)
 p.goto(url)
 for id,seq,pattern in cases:
  p.evaluate('()=>{localStorage.clear(); sessionStorage.clear()}')
  p.reload()
  p.locator('[data-key="SHIFT"]').wait_for(state="attached")
  p.evaluate("""ks=>{for(const k of ks){
    const el=document.querySelector('[data-key="'+k+'"]');
    if(!el)throw Error('Missing '+k);el.click()}}""",seq.split())
  if id=='P1-18':p.wait_for_function("FreshCalculator.getState().screen !== 'calculating'")
  if id in ('P0-01','P0-02','P0-07','P0-08','P0-09','P0-10','P0-11','P1-02','P1-32','P1-33','P2-09','P2-10','control-sum'):
   p.wait_for_function("""()=>{let s=document.querySelector('#lcd').getAttribute('aria-label');
   return /LCD (error|result)|result .+/.test(s)}""")
  p.evaluate('()=>document.fonts.ready.then(()=>true)')
  p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))')
  label=p.locator('#lcd').get_attribute('aria-label')
  png=base64.b64decode(p.locator('#lcd').evaluate("c=>c.toDataURL().split(',')[1]"))
  (out/'lcd'/(id+'.png')).write_bytes(png)
  if pattern=='@':
   status='pass' if review57.matches(id,review57.observations(p)) else 'fail'
  else:
   status='pass' if re.search('(?:'+pattern+')$',label) else 'fail'
  results[id]=dict(keys=seq,expected=pattern,actual=label,status=status,notice=p.locator('#notice').text_content(),lcd=hashlib.sha256(png).hexdigest())
 p.goto(url+'host')
 frame=p.frame_locator('iframe')
 for key in ('2','ADD','3','EQUAL'):frame.locator('[data-key="'+key+'"]').click()
 resp=p.evaluate("""()=>new Promise(resolve=>{
 let protocol='teaching-board/calculator-ans-v1',child=document.querySelector('iframe').contentWindow;
 window.addEventListener('message',e=>{if(e.origin===location.origin&&e.source===child&&e.data.protocol===protocol&&e.data.id==='phase0')resolve(e.data)});
 child.postMessage({id:'phase0',protocol,type:'request'},location.origin);setTimeout(()=>resolve({error:'timeout'}),2000)})""")
 browser.close()
server.shutdown()
suite=dict(utc=datetime.datetime.now(datetime.timezone.utc).isoformat(),browser=version,engine=engine,ui=results,board=resp,pageErrors=errors)
(out/'results.json').write_text(json.dumps(suite,indent=2,ensure_ascii=False),encoding='utf8')
bad=[i for i,t in results.items() if t['status']=='fail']
red=[t['id'] for t in engine if not t['passed']]
review=[i for i,t in results.items() if t['status']=='review']
print('Engine:',len(engine),'failed',len(red),'UI:',len(results),'failed',len(bad),'review',len(review),'Board',resp,'page errors',errors)
controls=[i for i in red+bad if not i.startswith('P')]
print('Failed controls',controls)
changes=[]
if args.compare:
 old=json.loads((args.compare/'results.json').read_text(encoding='utf8'))
 for i in sorted(set(results)|set(old['ui'])):
  if old['ui'].get(i)!=results.get(i):changes.append(i)
 if old['engine']!=engine:changes.append('engine')
 if old['board']!=resp:changes.append('board')
 print('Changed baseline records:',changes)
sys.exit(int(bool(controls or errors or changes or resp.get('display')!='5' or args.strict and (red or bad or review))))


