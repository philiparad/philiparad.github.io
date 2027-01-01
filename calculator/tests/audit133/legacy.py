"""Existing source-level suites. Browser galleries require desktop dependencies."""
from pathlib import Path
import subprocess as sp,sys,json
here=Path(__file__).resolve().parent
repo=here.parents[2]
out=Path(sys.argv[1]).resolve()
out.mkdir(exist_ok=True,parents=True)
jobs=[['node',str(f.relative_to(repo))] for f in sorted(here.parent.glob('*.cjs')) if f.name not in ('test_lcd_chromium_parity.cjs','test_lcd_visual.cjs')]
jobs.append([sys.executable,'-X','utf8','calculator/tools/build_standalone.py','--check'])
results={}
for cmd in jobs:
 key=Path(cmd[-2] if cmd[-1]=='--check' else cmd[-1]).name
 try:
  proc=sp.run(cmd,cwd=repo,capture_output=True,encoding='utf8',errors='replace',timeout=45)
  results[key]=dict(status=proc.returncode,log=(proc.stdout+proc.stderr)[-4000:])
 except sp.TimeoutExpired:results[key]=dict(status=-1,log='timeout')
(out/'legacy.json').write_text(json.dumps(results,indent=2))
bad=[k for k,v in results.items() if v['status']]
print(len(results),'checks;',len(bad),'nonzero:',bad)
sys.exit(bool(bad))
