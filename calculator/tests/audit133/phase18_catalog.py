"""Exercise all constant and unit labels on both local builds."""
from pathlib import Path
import json, sys
from playwright.sync_api import sync_playwright
here=Path(__file__).resolve().parent
results=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge')
    for name in ['index.html','fx991_fresh_standalone.html']:
        page=browser.new_page()
        page.route('https://**/*',lambda r:r.abort())
        page.goto((here.parents[1]/name).as_uri())
        records=page.evaluate("""()=>{
            const checks=[];
            for(const key of ['7','8'])for(let n=1;n<=40;n++){
                const code=String(n).padStart(2,'0');
                const keys=key==='7'?['AC']:['AC','1'];
                for(const k of [...keys,'SHIFT',key,...code,'EQUAL'])
                    document.querySelector('[data-key="'+k+'"]').click();
                const s=FreshCalculator.getState();
                const catalog=key==='7'?FreshScientificConstants:FreshConversions;
                const item=catalog.select(s.model,code);
                const source=catalog.literal(item,'1');
                const label=key==='7'?item.symbol:'1 '+item.from+'→'+item.to;
                const token=s.editor.root[0]?.lcdToken;
                const ok=s.screen==='result'&&token?.source===source&&s.input===source&&
                    token.label===label&&Number.isFinite(s.raw);
                checks.push({key,code,source,label,result:s.result,ok});
            }
            return checks;
        }""")
        results.extend(dict(x,file=name) for x in records)
    browser.close()
Path(sys.argv[1]).write_text(json.dumps(results,indent=2,ensure_ascii=False),encoding='utf8')
print(len(results),'catalog entries. Failures', [x for x in results if not x['ok']][:3])
assert len(results)==160 and all(x['ok'] for x in results)
