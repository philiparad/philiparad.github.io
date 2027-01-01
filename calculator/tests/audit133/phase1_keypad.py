from pathlib import Path
from playwright.sync_api import sync_playwright
import re,json
import sys
calc=Path(__file__).resolve().parents[2]
checks=[]
for line in (calc/'tests/audit133/cases.txt').read_text(encoding='utf8').splitlines():
 if line.startswith(('P0-05|','P0-06|','P0-12|','P0-13|')):
  checks.append(line.split('|',2))
checks.extend([('two-thirds','LP NEG 8 RP POWER FRAC 2 DOWN 3 EQUAL','result 4'),
 ('negative-third','LP NEG 2 7 RP POWER FRAC NEG 1 DOWN 3 EQUAL','result -1/3'),
 ('even-root','LP NEG 8 RP POWER FRAC 1 DOWN 2 EQUAL','Math ERROR.*'),
 ('retain-tiny','MODE 2 1 EXP NEG 1 4 ADD ENG EQUAL','result 1e-14\\+i'),
 ('imaginary','MODE 2 0 DOT 1 ENG ADD 0 DOT 2 ENG SUB 0 DOT 3 ENG EQUAL','result 0')])
report=[];errors=[]
with sync_playwright() as w:
 b=w.chromium.launch(channel='msedge')
 for page in ['index.html','fx991_fresh_standalone.html']:
  ctx=b.new_context()
  ctx.route('https://**/*',lambda route:route.abort())
  p=ctx.new_page();p.set_default_timeout(3500)
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto((calc/page).as_uri())
  for id,seq,pattern in checks:
   p.reload()
   for k in seq.split():p.locator('[data-key="'+k+'"]').click()
   actual=p.locator('#lcd').get_attribute('aria-label')
   ok=bool(re.search(pattern+'$',actual))
   print(page,id,ok,actual)
   report.append(dict(page=page,id=id,actual=actual,ok=ok))
  ctx.close()
 b.close()
Path(sys.argv[1]).write_text(json.dumps(dict(results=report,errors=errors),indent=2))
print('page errors',errors)
assert not errors and all(x['ok'] for x in report)
