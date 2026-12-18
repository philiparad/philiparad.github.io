"""Check or regenerate per-line C# visibility plans from the nine banks. No student C# is run."""
from pathlib import Path
import argparse, json, os, subprocess, tempfile
from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
site = here.parents[1]
root = site / "computers"
assets = root / "code-layers"
data_file = assets / "content.js"
names = json.loads((here / "banks.json").read_text("utf-8"))
prefix = "window.CodeLayersData="

def read_data():
    return json.loads(data_file.read_text("utf-8").strip().removeprefix(prefix).removesuffix(";"))

def collect():
    catalog = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome",headless=True)
        for n,name in enumerate(names):
            page = browser.new_page(offline=True)
            page.goto((root/name).as_uri(), wait_until="load")
            data = page.evaluate("""n=>{
                const result=[];
                function take(id,solution,given=[]){
                    const norm=a=>a.filter(Boolean).map(x=>x.trim()).filter(Boolean);
                    const code=norm(solution), input=norm(given);
                    result.push({id,lines:code.length?code:input,given:!code.length&&input.length>0});
                }
                if([0,3,7].includes(n)){
                    for(const d of document.querySelectorAll('details.solution,details.solution-detail')){
                        const c=d.parentElement;
                        const blocks=[...c.querySelectorAll('pre')];
                        take(n===7?c.dataset.id:c.id,blocks.filter(e=>d.contains(e)).map(e=>e.textContent),
                              blocks.filter(e=>!d.contains(e)).map(e=>e.textContent));
                    }
                }else{
                    const src=JSON.parse(document.querySelector('script#questionData,script#bankData').textContent);
                    for(const q of Array.isArray(src)?src:src.questions){
                        if(n===2)take(q.id,[q.solutionCode],[q.code]);
                        else if(n===4)take(q.id,[q.solution]);
                        else take(q.id,[q.solution?.code],[q.given_code]);
                    }
                }
                return result;
            }""",n)
            if not data or any(not x.get("id") for x in data) or len(set(x["id"] for x in data))!=len(data):
                raise ValueError("Missing or duplicate identifiers in "+name)
            catalog.append(data)
            page.close()
        browser.close()
    return catalog

def generate(catalog, data):
    with tempfile.TemporaryDirectory() as temp:
        td=Path(temp)
        src, dest = td / "catalog.json", td / "plan.json"
        src.write_text(json.dumps(catalog,ensure_ascii=False),encoding="utf-8")
        for name in ("LayerPlan.csproj","Program.cs"):
            (td/name).write_bytes((here/name).read_bytes())
        env = dict(os.environ, DOTNET_CLI_TELEMETRY_OPTOUT="1",DOTNET_NOLOGO="1")
        subprocess.run(["dotnet","run","--project",str(td/"LayerPlan.csproj"),"--",str(src),str(dest)],cwd=td,env=env,check=True)
        plans = json.loads(dest.read_text("utf-8"))
    # Preserve the authored sequence only when the exact reviewed source matches.
    indexed = {f"{n}/{q['id']}":q for n,bank in enumerate(catalog) for q in bank}
    for key,g in data["guides"].items():
        if key not in plans or indexed[key]["lines"] != [g["code"]] or plans[key]["hash"] != g["plan"]["hash"]:
            raise ValueError("The example, diagram and trace need review for "+key)
        plans[key]["mask"] = g["plan"]["mask"]
    return plans

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write",action="store_true",help="Update only the plans inside content.js")
    arg=parser.parse_args()
    data = read_data()
    catalog = collect()
    plans = generate(catalog,data)
    changed = sorted(k for k in set(plans)|set(data["plans"]) if plans.get(k)!=data["plans"].get(k))
    print(sum(map(len,catalog)),"questions,",len(plans),"code plans,",len(changed),"changes")
    if changed:
        print("Changed IDs",", ".join(changed[:20]))
        if not arg.write:
            raise SystemExit(1)
        data["plans"]=plans
        body=json.dumps(data,ensure_ascii=False,separators=(",",":")).replace("</","<\\/")
        temporary=data_file.with_suffix(".js.tmp")
        temporary.write_bytes((prefix+body+";\n").encode("utf-8"))
        temporary.replace(data_file)

if __name__=="__main__":
    main()
