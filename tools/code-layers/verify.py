"""Regression test of bank adapters, layer accumulation, source text, reverse and visibility."""
import sys, collections
sys.dont_write_bytecode=True
from playwright.sync_api import sync_playwright
from refresh import root, names, collect, read_data

catalog=collect()
plan=read_data()["plans"]

def chk(ids):
 with sync_playwright() as p:
  b=p.chromium.launch(channel='chrome',headless=True)
  for i in ids:
   try:
    pg=b.new_page(offline=True,viewport={'width':1366,'height':790},reduced_motion='reduce')
    pg.set_default_timeout(8000)
    err=[]
    pg.on('pageerror',lambda e:err.append(str(e)[:170]))
    pg.goto((root/names[i]).resolve().as_uri(),wait_until='load')
    pg.wait_for_timeout(120)
    print(i,'active',pg.locator('[data-code-layers]').count(),'first',pg.locator('[data-code-layers]').first.get_attribute('data-code-layers',timeout=4500),'errors',err[:3],flush=True)
    if i in [1,5,6,8]:
     print('dynamic',pg.evaluate("""()=>[typeof card,typeof Q,typeof examLocked,typeof summary,typeof mode,typeof results]"""))
    result=pg.evaluate("""async ({n,full})=>{
     const dynamic=[1,5,6,8].includes(n);

     const ui=document.getElementById('code-layers-surface').shadowRoot;
     const res=[], expected=full;
     const all=[...document.querySelectorAll('[data-code-layers]')];
     const pageDialog=ui.querySelector('dialog');
     if(dynamic&&typeof card==='undefined')return ['nocard'];
     if(dynamic){
      const t=document.createElement('section');t.id='check-host';document.body.append(t);
      for(const q of Q)t.append(card(q));
      await Promise.resolve();
      all.splice(0,all.length,...t.querySelectorAll('[data-code-layers]'));
     }
     const dup=new Set();
     for(const b of all){
      const key=b.dataset.codeLayers,id=key.slice(key.indexOf('/')+1);
      if(dup.has(id))throw Error('duplicate '+id);
      dup.add(id);
      const q=expected[id];const d=b.nextElementSibling;
      const tag=q?!!q.plan:'missing';
      const before=d.open;
      b.click();

      if(!pageDialog.open){res.push([id,'closed']);continue;}
      const asCode=!!ui.querySelector('.editor');
      if(ui.querySelector('[data-side=answer]'))throw Error('early answer '+id);
      const haspic=!!ui.querySelector('[data-side=question]');
      if(tag!==asCode||!q){res.push([id,'mismatch',tag,asCode,ui.querySelector('.pane').innerText.slice(0,100)]);}
      else if(tag){
       const layers=ui.querySelectorAll('.stage');
       let prior=[],ok=true,step=0;
       for(const btn of layers){
        btn.click();
        let visible=[...ui.querySelectorAll('.src')].map(x=>[+x.previousElementSibling.textContent,x.textContent.replace(/^\\u200b$/,'')]);
        if(prior.some(([num,row])=>!visible.some(([a,b])=>a===num&&row===b)))ok=false;
        prior=visible;step++;
       }
       const material=prior.map(x=>x[1]).join('\\n');
       if(!ok||material!==q.src)res.push([id,'content',ok,material.length,q.src.length]);
       else {
        const hasanswer=!!ui.querySelector('[data-side=answer]');
        ui.querySelector('[data-mode=reverse]').click();
        ui.querySelector('.toolbar .cta').click();
        if(!ui.querySelector('textarea')||!ui.querySelector('.hole'))res.push([id,'reverse']);
        else if(ui.querySelector('[data-side=answer]'))throw Error('answer in reverse '+id);
        else res.push([id,'code',step,haspic,hasanswer]);
       }
      }else{
       const steps=ui.querySelectorAll('.stage');
       steps[steps.length-1].click();
       if(!ui.querySelector('.chapters .active p')?.textContent.trim())res.push([id,'empty']);
       else {const hasanswer=!!ui.querySelector('[data-side=answer]');
        ui.querySelector('[data-mode=reverse]').click();ui.querySelector('.toolbar .cta').click();
        if(!ui.querySelector('textarea')||ui.querySelector('[data-side=answer]'))throw Error('reading reset '+id);
        res.push([id,'reading',steps.length,haspic,hasanswer]);}
      }
      ui.querySelector('.top button').click();
      if(d.open!==before)res.push([id,'changed']);
     }
     return res;
    }""",dict(n=i,full={x['id']:{'src':'\n\n'.join(v.strip() for v in x['lines'] if ';' in v or ('{' in v and '}' in v)),'plan':str(i)+'/'+x['id'] in plan} for x in catalog[i]}))
    print('checked',i,len(result),collections.Counter(z[1] for z in result),[x for x in result if x[1] not in ('reading','code')][:4],err[:3],flush=True)
    if err or len(result)!=len(catalog[i]) or any(x[1] not in ('reading','code') for x in result):
     raise RuntimeError("Mismatch in "+names[i])
    if {r[0] for r in result}!={x["id"] for x in catalog[i]}:
     raise RuntimeError("Missing item in "+names[i])
   finally:
    pg.close()
  b.close()

if __name__=="__main__":
 chk([int(x) for x in sys.argv[1:]] or range(len(names)))
