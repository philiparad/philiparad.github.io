from pathlib import Path
from playwright.sync_api import sync_playwright
import re,json
import sys
calc=Path(__file__).resolve().parents[2]
checks=[]
for line in (calc/'tests/audit133/cases.txt').read_text(encoding='utf8').splitlines():
 if 'P0-15'<=line.split('|')[0]<='P0-29':
  checks.append(line.split('|',2))
assert len(checks)==15
quad='MODE 5 3 1 EQUAL 0 EQUAL NEG 1 EXP NEG 4 EQUAL'
weight='SHIFT MODE DOWN 4 1 MODE 3 1 5 EQUAL '
checks.extend([
 ('table-asin','MODE 7 SHIFT SIN ALPHA LP RP EQUAL 0 EQUAL 1 EQUAL 1 EQUAL RIGHT DOWN','value 90'),
 ('table-cancel','MODE 7 3 SHIFT 7 2 AC ADD 4','equals 3\\+4'),
 ('table-retry','MODE 7 SHIFT 7 9 9 2 8 EQUAL 1 EQUAL 2 EQUAL 1 EQUAL RIGHT','value 299792458'),
 ('calc-constant','ALPHA LP CALC SHIFT 7 2 8 EQUAL','result 299792458'),
 ('stat-group','MODE 3 1 LP 1 ADD 2 RP MUL 4 EQUAL AC SHIFT 1 5 2','Mean X = 12'),
 ('weight-expression',weight+'6 DIV 2 EQUAL AC SHIFT 1 5 1','n = 3'),
 ('weight-retry',weight+'1 DIV 2 EQUAL DEL 1 EQUAL AC SHIFT 1 5 1','n = 1'),
 ('weight-preserve',weight+'3 EQUAL UP RIGHT 1 DIV 2 EQUAL AC SHIFT 1 5 1','n = 3'),
 ('matrix-navigation','MODE 6 1 5 1 FRAC 4 RIGHT LEFT','value 0\\.25'),
 ('vector-navigation','MODE 8 1 1 3 DIV 4 RIGHT LEFT','value 0\\.75'),
 ('second-root',quad+' DOWN',r'X2 = (1/100|0\.01)'),
 ('base-recovery','MODE 4 1 DOT 2 EQUAL AC 2 ADD 3 EQUAL','result 5')])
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
