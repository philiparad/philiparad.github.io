#!/usr/bin/env python3
"""REA-013 key-by-key MODE, SETUP and function-prompt transition regression.

Compares reproducible *web* sequences. Not evidence of native CASIO firmware:
REA-001 remains without real emulator screenshots.
"""
import asyncio
import json
from pathlib import Path
from playwright.async_api import async_playwright

ROOT=Path(__file__).resolve().parents[2]
REPORT=Path("/tmp/rea013-transition-report.json")
MODEL_MODES={
    "fx-991es":8,
    "fx-991es-plus":8,
    "fx-991es-plus-c":11,
}

async def main():
    traces=[]
    async with async_playwright() as pw:
        browser=await pw.chromium.launch()
        try:
            for build in ("index.html","fx991_fresh_standalone.html"):
                page=await browser.new_page(viewport={"width":1020,"height":1180})
                exceptions=[]
                page.on("pageerror",lambda e:exceptions.append(str(e)))
                await page.goto((ROOT/build).resolve().as_uri(),wait_until="load")
                await page.wait_for_function("typeof FreshCalculator === 'object'")
                async def press(*keys):
                    for key in keys:
                        button=page.locator('#keys button[data-key="'+key+'"]')
                        assert await button.count()==1,(build,key,"ambiguous physical key")
                        await button.click()
                async def state(label):
                    s=await page.evaluate("FreshCalculator.getState()")
                    relevant={k:s.get(k) for k in ("mode","screen","menuTitle","menuPage","menuPageSize",
                        "menuKind","menu","angle","format","result","outputPage")}
                    if s.get("flow"):
                        relevant["field"]={k:s["flow"].get(k) for k in ("title","index","buffer","cursor","editing","values")}
                    traces.append({"build":build,"checkpoint":label,"state":relevant})
                    return s
                await press("MODE")
                s=await state("all eight modes")
                assert [int(x["number"]) for x in s["menu"]]==list(range(1,9))
                await press("AC","SHIFT","MODE","DOWN")
                s=await state("setup second page")
                assert s["menuPage"]==1 and len(s["menu"])==6
                await press("UP","4")
                assert (await state("angle"))["angle"]=="RAD"
                await press("MODE","3","1","2","EQUAL","3","EQUAL","UP")
                s=await state("STAT editor")
                assert s["screen"]=="stat-table" and s["statTable"]["rows"][1]["X"]==3
                await press("DOWN","AC","MODE","7","1","3","LEFT","2")
                s=await state("TABLE prompt insertion")
                assert s["screen"]=="prompt" and s["flow"]["buffer"]=="123"
                await press("DEL")
                assert (await state("delete"))["flow"]["buffer"]=="13"
                await press("AC","MODE","1")
                assert (await state("return"))["screen"]=="edit"
                assert not exceptions,(build,exceptions)
                print(build+": MODE/SETUP numbering, prompt cursor, UP/DOWN, DEL and AC passed")
                await page.close()
        finally:
            await browser.close()
    report={"schema":"fx991-rea013-web-transitions-v1",
            "hardware_verified":False,
            "reference_source":"independent web app only; no genuine CASIO LCD captures",
            "checkpoints":traces}
    REPORT.write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf8")
    print("REA-013: recorded",len(traces),"reproducible web-only transitions")

if __name__=="__main__":
    asyncio.run(main())
