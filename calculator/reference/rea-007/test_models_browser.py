#!/usr/bin/env python3
"""REA-007 model-profile acceptance checks in Chromium.

Tests web menu filtering and model selection only, NOT CASIO hardware parity.
Python Playwright is a development dependency, not an application dependency.
"""
import asyncio
from pathlib import Path
import os
from playwright.async_api import async_playwright

ROOT=Path(__file__).resolve().parents[2]
PLUS_MODES=["COMP","CMPLX","STAT","BASE-N","EQN","MATRIX","TABLE","VECTOR"]
async def run():
    async with async_playwright() as playwright:
        executable=os.environ.get("REA007_CHROMIUM")
        browser=await playwright.chromium.launch(
            **({"executable_path":executable, "args":["--no-sandbox"]} if executable else {})
        )
        try:
            for file in ("index.html","fx991_fresh_standalone.html"):
                page=await browser.new_page(viewport={"width":1000,"height":1100})
                errors=[]
                page.on("pageerror",lambda e:errors.append(str(e)))
                await page.goto((ROOT/file).resolve().as_uri(),wait_until="load")
                await page.wait_for_function("typeof FreshCalculator !== 'undefined'")
                profiles=await page.evaluate("Object.keys(FreshCalculator.modelProfiles)")
                assert profiles==["fx-991es-plus"]
                assert await page.locator("#model-selector").count()==0
                for query in ("fx-991es","fx-991es-plus-c","unknown"):
                    await page.goto((ROOT/file).resolve().as_uri()+"?model="+query)
                    assert await page.evaluate("FreshCalculator.getState().model")=="fx-991es-plus"
                async def press(key):
                    await page.locator(f'[data-key="{key}"]').click()
                for number,mode in enumerate(PLUS_MODES,1):
                    await page.reload()
                    await press("MODE")
                    entries=await page.evaluate("FreshCalculator.getState().menuEntries")
                    assert entries==[f"{i}. {m}" for i,m in enumerate(PLUS_MODES,1)]
                    await press(number)
                    assert await page.evaluate("FreshCalculator.getState().mode")==mode
                await page.reload()
                for key in ("2","ADD","3","EQUAL"):
                    await press(key)
                assert await page.evaluate("FreshCalculator.getState().ans")==5
                assert not errors,(file,errors)
                print(file+": PLUS, 8 modes, retired query isolation and arithmetic PASS")
                await page.close()
        finally:
            await browser.close()

if __name__=="__main__":
    asyncio.run(run())
