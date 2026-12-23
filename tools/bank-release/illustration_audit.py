"""Question-bank illustration evidence collector. Automated diagnostics are not visual approval."""
import argparse, hashlib, json, re, traceback
from pathlib import Path
from contextlib import contextmanager
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from urllib.parse import urlsplit, unquote
from playwright.sync_api import sync_playwright
import fitz
from urllib.request import build_opener
from check import AllowlistedRedirect, ASSET_PREFIXES
CDN_CACHE={}

HERE=Path(__file__).resolve().parent
EXTRA={
 'arrays':{'file':'computers/Arrays/Arrays_Questions_Bank.html','count':307,'static':'article.question','diagram':'figure.array','buttons':{'q':'questions','s':'answers','both':'combined'}},
 'classes':{'file':'computers/Classes_and_Objects/Classes_And_Objects_Questions_Bank.html','count':369,'host':'#host','diagram':'figure.solution-diagram, figure.vqr-question-visual','buttons':{'q':'printQ','s':'printS','both':'printBoth'}},
}
EXPECTED={'complexity':18,'recursion':123,'queue':91,'linked-list':324,'binary-tree':131,'classes':318,'arrays':71,'matrices':232}
EXISTING_PINS={'complexity':5,'recursion':97,'queue':59,'linked-list':258,'binary-tree':114,'classes':272,'arrays':71,'matrices':222}
WIDTHS=(360,390,768,1366)
GEOMETRY=r'''n => {
 const visible = e => !!e && e.getClientRects().length>0 && getComputedStyle(e).visibility==='visible' && getComputedStyle(e).display!=='none';
 const b=n.getBoundingClientRect();
 const svg=n.matches('svg')?n:n.querySelector('svg');
 const fallback=n.querySelector('.array-mobile,.ll-chain-readable,.edd-queue-readable,.vqr-responsive-table,.bt-mobile-tree,.rec-mobile-figure,.qmr,.vqr-classes-readable');
 const labels=svg && visible(svg)?[...svg.querySelectorAll('text')].filter(visible).map(e=>{
   const r=e.getBoundingClientRect(),m=e.getScreenCTM();
   return {text:e.textContent, size:Math.round(parseFloat(getComputedStyle(e).fontSize)*(m?Math.hypot(m.a,m.b):1)*100)/100, outside:r.left<b.left-1||r.right>b.right+1||r.top<b.top-1||r.bottom>b.bottom+1};
 }):[];
 return {width:b.width,height:b.height,left:b.left,right:b.right,viewport:document.documentElement.clientWidth,
   gallery: n.matches('[data-edd-style="gallery"]')||!!n.querySelector('svg[data-edd-style="gallery"]'),
   svgVisible:visible(svg),fallbackVisible:visible(fallback), labels,
   overflow:n.scrollWidth>n.clientWidth+1||b.left < -1||b.right>document.documentElement.clientWidth+1,
   empty:!visible(n)||b.width<=0||b.height<=0,
   fallbackCells:fallback&&visible(fallback)?[...fallback.querySelectorAll('li,td,th,.rec-mobile-token,.qmr-value,.qmr-index,.qmr-task')].map(li=>({text:li.innerText,overflow:li.scrollWidth>li.clientWidth+1})):[]};
}'''

class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

@contextmanager
def local_server(root):
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(root))) as server:
        thread=Thread(target=server.serve_forever,daemon=True);thread.start()
        try:yield f'http://127.0.0.1:{server.server_port}'
        finally:server.shutdown();thread.join()

def config(root,bank):
    if bank in EXTRA:return EXTRA[bank]
    cfg = json.loads((root/'tools/bank-release/banks.json').read_text())[bank]
    if bank=='complexity':
        cfg['diagram']+=', figure.vqr-question-visual'
    return cfg

def setup(browser,origin,root,cfg,width,issues):
    page=browser.new_page(viewport={'width':width,'height':900},device_scale_factor=1,service_workers='block')
    def route(r):
        u=r.request.url
        if u.startswith(origin+'/'):r.continue_();return
        if u.startswith('https://philiparad.github.io/'):
            p=(root/unquote(urlsplit(u).path).lstrip('/')).resolve()
            if p.is_relative_to(root) and p.is_file():r.fulfill(path=p)
            else:issues.append('Missing same-site asset: '+u);r.abort()
            return
        # The existing bank QA permits these pinned dependencies. Real CI must load them.
        if u.startswith(ASSET_PREFIXES):
            try:
                if u not in CDN_CACHE:
                    with build_opener(AllowlistedRedirect()).open(u,timeout=15) as response:
                        CDN_CACHE[u]=(response.read(),response.headers.get_content_type())
                blob,mime=CDN_CACHE[u]
                r.fulfill(body=blob,content_type=mime)
            except Exception as exc:
                issues.append('Unable to load pinned dependency '+u+': '+str(exc));r.abort()
            return
        issues.append('Unverified external resource: '+u);r.abort()
    page.route('**/*',route)
    page.on('pageerror',lambda e:issues.append('Browser error: '+str(e)))
    page.on('requestfailed',lambda r:issues.append('Request failed: '+r.url))
    page.on('response',lambda r:issues.append(f'HTTP {r.status}: {r.url}') if r.status>=400 else None)
    page.add_init_script('window.__illustrationPrints=0;window.print=()=>window.__illustrationPrints++')
    page.add_init_script("document.addEventListener('readystatechange',()=>{if(document.readyState==='interactive')window.__bankShellAtInteractive=!!document.querySelector('.upb-toolbar')&&!!document.querySelector('.upb-hero .upb-heading-icon')&&!document.documentElement.classList.contains('upb-pending');});")
    page.goto(origin+'/'+cfg['file'],wait_until='load',timeout=90000)
    if page.locator('link[data-practice-bank][href*="banks.css?v=3"]').count() and not page.evaluate('window.__bankShellAtInteractive === true'):
        issues.append('The bank toolbar was not ready when the document finished parsing')
    page.evaluate('document.fonts.ready')
    return page

def open_details(page):
    page.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)")
    page.evaluate('async()=>{if(window.MathJax?.typesetPromise) await window.MathJax.typesetPromise();await document.fonts.ready;}')

def capture(page,node,id,ordinal,width,out,rows,issues):
    facts=node.evaluate(GEOMETRY)
    stem=f'{width}/{re.sub(r"[^A-Za-z0-9_.-]","_",id)}-{ordinal:03d}'
    path=out/(stem+'.png');path.parent.mkdir(parents=True,exist_ok=True)
    if facts['empty'] or not facts['gallery'] or facts['overflow'] or any(x['overflow'] for x in facts['fallbackCells']):
        issues.append(f'{id}/{ordinal}@{width}: invisible, unstyled or overflowing illustration: {facts}')
    if not facts['empty']:
        node.screenshot(path=str(path),animations='disabled',timeout=20000)
    rows.append({'id':id,'ordinal':ordinal,'viewport':width,'evidence':str(path.relative_to(out)) if path.exists() else None,
                 'evidence_sha256':hashlib.sha256(path.read_bytes()).hexdigest() if path.exists() else None,
                 'diagnostics':facts,'review_flags':(['small SVG label'] if any(x['size']<10 for x in facts['labels']) else [])+(['label outside figure'] if any(x['outside'] for x in facts['labels']) else []),
                 'semantic_status':'NEEDS_REVIEW','visual_status':'NEEDS_REVIEW'})

def screen_evidence(page,bank,cfg,width,out,rows,issues):
    if cfg.get('static'):
        open_details(page)
        cards=page.locator(cfg['static']); count=cards.count();ids=[];total=0
        for i in range(count):
            card=cards.nth(i);id=card.evaluate('n=>n.dataset.questionId||n.dataset.id||n.id');ids.append(id)
            for j in range(card.locator(cfg['diagram']).count()):
                capture(page,card.locator(cfg['diagram']).nth(j),id,j+1,width,out,rows,issues);total+=1
    else:
        ids=page.evaluate('()=>Q.map(q=>q.id)');count=len(ids);total=0
        for i,id in enumerate(ids):
            n=page.evaluate('([i,host,selector])=>{const q=Q[i],c=card(q);return c.querySelectorAll(selector).length}',[i,cfg['host'],cfg['diagram']])
            if not n:continue
            page.evaluate('([i,host])=>document.querySelector(host).replaceChildren(card(Q[i]))',[i,cfg['host']]);open_details(page)
            figures=page.locator(cfg['host']).locator(cfg['diagram'])
            if figures.count()!=n:issues.append(f'{id}: rendered diagram count differs from card inventory')
            for j in range(figures.count()):
                capture(page,figures.nth(j),id,j+1,width,out,rows,issues);total+=1
    if count!=cfg['count'] or len(set(ids))!=count:issues.append(f'{bank}: expected {cfg["count"]} unique questions; observed {count}/{len(set(ids))}')
    if total!=EXPECTED[bank]:issues.append(f'{bank}@{width}: expected {EXPECTED[bank]} diagram occurrences, observed {total}')
    if total<EXISTING_PINS[bank]:issues.append(f'{bank}@{width}: older illustration coverage has regressed')
    wanted=cfg.get('staged_added_ids',[])
    at_width={x['id'] for x in rows if x['viewport']==width and x['evidence']}
    missing=set(wanted)-at_width
    if missing:issues.append(f'{bank}@{width}: missing captured illustration ID(s): {sorted(missing)}')
    if bank=='complexity':
        overview=page.locator('.bank-gallery-overview')
        if overview.count()!=1:issues.append('Complexity overview missing')
        else:capture(page,overview,'overview',1,width,out,rows,issues)
    return count,total

def raster_pdf(pdf,out,issues):
    pages=[];out.mkdir(parents=True,exist_ok=True)
    with fitz.open(pdf) as d:
        for i,p in enumerate(d,1):
            pix=p.get_pixmap(matrix=fitz.Matrix(1.6,1.6),alpha=False);path=out/f'{i:04d}.png';pix.save(path)
            a4=abs(p.rect.width-595.28)<2 and abs(p.rect.height-841.89)<2
            if not a4:issues.append(f'{pdf.name}: page {i} not A4')
            if not p.get_text().strip():issues.append(f'{pdf.name}: page {i} has no extractable text')
            pages.append({'page':i,'image':str(path.relative_to(out.parent)),'sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'a4':a4,'visual_status':'NEEDS_REVIEW'})
    if not pages:issues.append('Empty PDF: '+str(pdf))
    return pages

def native_print(page,bank,cfg,mode,button,out,issues):
    before=page.evaluate('window.__illustrationPrints')
    shared=page.locator('button[aria-controls="upb-print"]')
    if shared.count() and shared.get_attribute('aria-expanded')=='false':
        shared.click()
    if bank=='arrays' or cfg.get('print_select'):
        page.locator('#print-mode').select_option(button);page.locator('#print').click()
    else:
        page.locator('#'+button).click()
        if bank=='classes':page.locator('#printReviewConfirm').click()
    page.wait_for_function('n=>window.__illustrationPrints===n+1',arg=before,timeout=90000)
    page.emulate_media(media='print');page.evaluate('document.fonts.ready')
    if bank=='arrays' or cfg.get('print_select'):
        info=page.evaluate("()=>({rows:document.querySelectorAll('article.question:not(.print-exclude)').length,solutions:[...document.querySelectorAll('article.question .solution')].filter(n=>n.checkVisibility()).length})")
        if info['rows']!=cfg['count'] or info['solutions']!=(0 if mode=='q' else cfg['count']):issues.append(f'{mode}: unexpected {bank} print content {info}')
    if bank=='classes':
        info=page.evaluate("()=>({rows:document.querySelectorAll('#printHost .printPage').length,solutions:document.querySelectorAll('#printHost .solution').length})")
        if info['rows']!=cfg['count'] or info['solutions']!=(0 if mode=='q' else cfg['count']):issues.append(f'{mode}: unexpected Classes print content {info}')
    pdf=out/(mode+'.pdf');page.pdf(path=str(pdf),format='A4',prefer_css_page_size=True,print_background=True)
    page.emulate_media(media='screen');page.evaluate("dispatchEvent(new Event('afterprint'))")
    return raster_pdf(pdf,out/(mode+'-pages'),issues)

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('bank',choices=EXPECTED);p.add_argument('--root',type=Path,required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--chromium');a=p.parse_args();root=a.root.resolve();out=a.out.resolve();out.mkdir(parents=True,exist_ok=True)
    cfg=config(root,a.bank);issues=[];rows=[];prints={};counts={};source=root/cfg['file']
    change_inventory=json.loads((root/'qa/visual-review/question-inventory.json').read_text())['banks']
    matches=[b for b in change_inventory if b['path']==cfg['file']]
    if matches:
        assert len(matches)==1
        cfg['staged_added_ids']=[x['id'] for x in matches[0]['rows'] if x['added']]
        assert len(cfg['staged_added_ids'])==matches[0]['added']
    try:
        with local_server(root) as origin,sync_playwright() as w:
            browser=w.chromium.launch(executable_path=a.chromium)
            for width in WIDTHS:
                page=setup(browser,origin,root,cfg,width,issues)
                try:counts[str(width)]=screen_evidence(page,a.bank,cfg,width,out,rows,issues)
                finally:page.close()
            for mode,button in cfg['buttons'].items():
                page=setup(browser,origin,root,cfg,1366,issues)
                try:prints[mode]=native_print(page,a.bank,cfg,mode,button,out,issues)
                finally:page.close()
            browser.close()
    except Exception:issues.append(traceback.format_exc())
    result={'bank':a.bank,'source_sha256':hashlib.sha256(source.read_bytes()).hexdigest(),'counts':counts,'illustrations':rows,'print':prints,'issues':issues,'technical_status':'FAIL' if issues else 'PASS','release_status':'BLOCKED','release_reason':'Independent semantic, visual and page-level review not inferred from capture.'}
    (out/'report.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print(f'{a.bank}: {len(rows)} occurrences across viewports, {sum(map(len,prints.values()))} A4 pages, {len(issues)} technical issues; release BLOCKED pending actual reviews.')
    return int(bool(issues))
if __name__=='__main__':raise SystemExit(main())
