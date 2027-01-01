"""REA-037 optional Playwright smoke test for modular and standalone calculators."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[2]

def press(page,*keys):
    for key in keys:
        page.evaluate("(key) => window.FreshCalculator.press(key)",key)
def state(page):
    return page.evaluate("window.FreshCalculator.getState()")
def run(page,source):
    page.evaluate("(expr) => window.FreshCalculator.loadExpression(expr)",source)
    press(page,'EQUAL')
    return state(page)
def validate(page):
    page.wait_for_function("Boolean(window.FreshCalculator)")
    # Keep the original product cases in the engine and test the PLUS UI gate separately.
    for source,a,b,step,want in [("X+1",1,5,1,720),("X",2,8,2,384),
                                 ("X",-3,-1,1,-6),("X",0,4,1,0)]:
        data=dict(expression=source,a=a,b=b,step=step)
        assert page.evaluate("data=>FreshMath.finiteProduct(data,{})",data)==want
    for expr in ("Prod(X+1,1,5)", "Prod(X,2,8,2)", "Prod(X,5,1)",
                 "Prod(X,1,5,0)", "Prod(Pol(1,2),1,3)"):
        before=state(page)["ans"]
        actual=run(page,expr)
        assert actual["screen"]=="error" and actual["error"]=="Syntax ERROR" and actual["ans"]==before,expr
        press(page,"AC")
    for key in ("INTEGRAL","LOGBASE"):
        press(page,"AC","ALPHA",key)
        assert state(page)["screen"]=="edit" and state(page)["input"]=="",key

with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    try:
        for file in ['index.html','fx991_fresh_standalone.html']:
            page=browser.new_page()
            page.goto((ROOT/file).as_uri())
            validate(page)
            print(file,'REA-037 PASS')
            page.close()
    finally:
        browser.close()
