"""Exercise every Phase 3 result page on both local builds."""
import json
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
sequences = {line.split('|')[0]: line.split('|')[1] for line in
             (here/'cases.txt').read_text(encoding='utf8').splitlines()
             if line.startswith(('P0-03|', 'P0-04|'))}
expected = {'P0-03': ['-1/100', '1/100', '0'], 'P0-04': ['-1e-8', '1e-8']}
errors, results = [], []
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='msedge')
    for file in ['index.html', 'fx991_fresh_standalone.html']:
        ctx = browser.new_context()
        ctx.route('http**://**/*', lambda route: route.abort())
        p = ctx.new_page()
        p.on('pageerror', lambda e: errors.append(str(e)))
        for case, values in expected.items():
            p.goto((here.parents[1]/file).as_uri())
            for key in sequences[case].split():
                p.locator(f'[data-key="{key}"]').click()
            for i, value in enumerate(values, 1):
                if i > 1:
                    p.locator('[data-key="DOWN"]').click()
                actual = p.locator('#lcd').get_attribute('aria-label')
                target = f'EQN result {i} of {len(values)}, X{i} = {value}'
                p.locator('#lcd').screenshot(path=out/f'{file}-{case}-{i}.png')
                results.append(dict(file=file, case=case, actual=actual, expected=target, ok=actual==target))
        ctx.close()
    browser.close()
(out/'results.json').write_text(json.dumps(dict(results=results, errors=errors), indent=2))
print(sum(r['ok'] for r in results), 'of', len(results), 'passed', errors)
assert not errors and all(r['ok'] for r in results)
