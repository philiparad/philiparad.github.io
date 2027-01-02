#!/usr/bin/env python3
"""REA-006: deterministic LCD pixel snapshots with immutable golden checksums.

Records independent WEB calculator screenshots only. No synthetic screenshot
may be presented as an observed CASIO emulator/hardware reference.
"""
import argparse
import base64
import asyncio
import hashlib
import json
from pathlib import Path
import sys

ROOT=Path(__file__).resolve().parents[2]
HERE=Path(__file__).resolve().parent
CASES=(
    ("edit_empty", ()),
    ("edit_with_cursor", ("1","ADD","2","LEFT")),
    ("result", ("1","ADD","2","EQUAL")),
    ("error", ("EQUAL",)),
    ("mode_menu", ("MODE",)),
    ("mode_menu_next", ("MODE","RIGHT")),
    ("stat_prompt", ("MODE","3")),
    ("stat_result", ("MODE","3","EQUAL")),
    ("fraction_result", ("1","DIV","3","EQUAL")),
    ("fraction_conversion", ("1","DIV","3","EQUAL","SD")),
    ("shift_annunciator", ("SHIFT",)),
    ("alpha_annunciator", ("ALPHA",)),
    ("history_recall", ("2","ADD","3","EQUAL","UP")),
)
CANVAS_SIZE=(960,310)
GOLDEN=HERE/"web-golden.json"

async def capture(out,chromium=None,root=ROOT):
    from playwright.async_api import async_playwright
    out.mkdir(parents=True,exist_ok=True)
    cases=[]
    async with async_playwright() as playwright:
        browser=await playwright.chromium.launch(headless=True,
            **({"executable_path":chromium} if chromium else {}),
            args=["--no-sandbox"] if chromium else [])
        page=await browser.new_page(viewport={"width":980,"height":1000},device_scale_factor=1)
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        try:
            for name,keys in CASES:
                await page.goto((root/"index.html").resolve().as_uri(),wait_until="load")
                await page.wait_for_function("typeof FreshCalculator !== 'undefined' && document.querySelector('#lcd')",timeout=10000)
                await page.evaluate('document.fonts.ready.then(()=>true)')
                for key in keys:
                    matches=page.locator('#keys button[data-key="'+key+'"]')
                    if await matches.count()!=1:
                        raise RuntimeError(f"{name}: absent/duplicate physical key {key}")
                    await matches.click(timeout=5000)
                frame=page.locator("#lcd")
                dimensions=await frame.evaluate("(el)=>[el.width,el.height]")
                if tuple(dimensions)!=CANVAS_SIZE:
                    raise RuntimeError(f"{name}: unexpected canvas size {dimensions}")
                target=out/(name+".png")
                actual=base64.b64decode(await frame.evaluate(
                    "(el)=>el.toDataURL('image/png').split(',')[1]"))
                target.write_bytes(actual)
                state=await page.evaluate("""() => {
                    const s=FreshCalculator.getState();
                    const el=document.getElementById('lcd');
                    return {screen:s.screen,mode:s.mode,angle:s.angle,
                        input:s.input,result:s.result,error:s.error,
                        modifier:{shift:s.shift,alpha:s.alpha},
                        menuPage:s.menuPage,outputPage:s.outputPage,
                        lcdLabel:el.getAttribute('aria-label'),
                        annunciators:['lcd-shift','lcd-alpha','lcd-angle','lcd-math'].map(id=>document.getElementById(id)?.textContent)};
                }""")
                cases.append({"id":name,"keys":list(keys),"png":target.name,
                              "png_sha256":hashlib.sha256(actual).hexdigest(),
                              "state":state})
        finally:
            await browser.close()
    if errors:
        raise RuntimeError("Javascript errors: "+repr(errors[:10]))
    document={"schema":"rea006-web-lcd-frames-v1","status":"WEB_CALCULATOR_ONLY_NOT_HARDWARE_GOLDEN",
              "canvas_px":list(CANVAS_SIZE),"cases":cases,
              "rendering":"Chromium, DPR=1, canvas-only PNG (HTML annunciators stored separately)"}
    (out/"captured.json").write_text(json.dumps(document,indent=2,ensure_ascii=False)+"\n",encoding="utf8")
    return document

def pinned_state(case, state):
    """Phase 26 printed the menu key twice in these four accessibility labels.

    Only migrate the known reference strings. Never rewrite an observed label,
    a separately supplied golden, image bytes or any other state field.
    """
    if case in ("mode_menu", "mode_menu_next"):
        title = "MODE"
        options = ("COMP", "CMPLX", "STAT", "BASE-N", "EQN", "MATRIX", "TABLE", "VECTOR")
    elif case in ("stat_prompt", "stat_result"):
        title = "STAT type"
        options = ("1-VAR", "A+BX", "_+CX2", "ln X", "e^X", "A*B^X", "A*X^B", "1/X")
    else:
        return state
    prefix = f"LCD menu {title}, page 1, "
    old = prefix + "; ".join(f"{i} {i}. {s}" for i, s in enumerate(options, 1))
    if state["lcdLabel"] != old:
        raise ValueError("Unexpected pinned menu label for " + case)
    label = prefix + "; ".join(f"{i}. {s}" for i, s in enumerate(options, 1))
    return dict(state, lcdLabel=label)


def compare(out,golden,threshold=0, *, pinned_release=False):
    try:
        from PIL import Image
    except ImportError as exc:
        raise RuntimeError("Pillow required for pixel comparison (pip install Pillow)") from exc
    observed=json.loads((out/"captured.json").read_text(encoding="utf8"))
    expected=json.loads(golden.read_text(encoding="utf8"))
    if observed["schema"]!="rea006-web-lcd-frames-v1" or expected["schema"]!="rea006-web-golden-v1":
        raise ValueError("unexpected schema")
    if observed["canvas_px"]!=expected["canvas_px"]:
        raise ValueError("canvas dimensions changed")
    base={x["id"]:x for x in expected["cases"]}
    current={x["id"]:x for x in observed["cases"]}
    if set(base)!=set(current):
        raise ValueError(f"scenario IDs differ: missing {sorted(set(base)-set(current))}; new {sorted(set(current)-set(base))}")
    reports=[]
    for name in base:
        exp=base[name]
        actual=current[name]
        issues=[]
        if exp["keys"]!=actual["keys"]:
            issues.append("key_sequence_changed")
        expected_state = pinned_state(name, exp["state"]) if pinned_release else exp["state"]
        if expected_state != actual["state"]:
            issues.append("semantic_state_changed")
        frame=out/actual["png"]
        if frame.read_bytes()[:8]!=b"\x89PNG\r\n\x1a\n":
            raise ValueError(name+": invalid PNG")
        with Image.open(frame) as image:
            image=image.convert("RGB")
            if image.size!=tuple(observed["canvas_px"]):
                raise ValueError(name+": screenshot dimensions differ")
            # Goldens store exact per-pixel RGB bytes as zlib compressed/hex
            # alongside SHA256. Pixel data are committed to the repo as
            # independently captured golden evidence, never regenerated at test time.
            import zlib
            gold=zlib.decompress(bytes.fromhex(exp["rgb_zlib_hex"]))
            candidate=image.tobytes()
            if len(gold)!=len(candidate):
                raise ValueError(name+": incompatible RGB golden length")
            n=0; error_sum=0; diff=bytearray(len(candidate))
            for offset in range(0,len(candidate),3):
                d=max(abs(candidate[offset+j]-gold[offset+j]) for j in range(3))
                if d>threshold:
                    n+=1
                error_sum+=d
                for j in range(3):
                    diff[offset+j]=255 if j==0 and d>threshold else min(255,abs(candidate[offset+j]-gold[offset+j])*6)
            if n:
                Image.frombytes("RGB",image.size,bytes(diff)).save(out/(name+".diff.png"))
                issues.append("pixel_mismatch")
            total=image.size[0]*image.size[1]
            reports.append({"id":name,"pass":not issues,"issues":issues,"pixels_changed":n,
                            "total_pixels":total,"mismatch_ratio":n/total,
                            "mean_max_channel_error":error_sum/total,
                            "golden_rgb_sha256":exp["rgb_sha256"],
                            "actual_rgb_sha256":hashlib.sha256(candidate).hexdigest()})
    summary={"schema":"rea006-visual-regression-report-v1",
             "golden_source":"independent web calculator; NOT CASIO hardware",
             "tolerance_max_channel":threshold,
             "passed":sum(x["pass"] for x in reports),
             "failed":sum(not x["pass"] for x in reports),
             "scenarios":reports}
    (out/"comparison.json").write_text(json.dumps(summary,indent=2)+"\n",encoding="utf8")
    lines=["# REA-006 LCD regression results","","Golden screenshots originate from this independent web implementation, not real CASIO firmware.","","| Scenario | Result | Changed pixels | Mismatch |","|---|---|---:|---:|"]
    for row in reports:
        lines.append(f"| {row['id']} | {'PASS' if row['pass'] else 'FAIL'} | {row['pixels_changed']} | {row['mismatch_ratio']:.4%} |")
    (out/"comparison.md").write_text("\n".join(lines)+"\n",encoding="utf8")
    return summary

def golden_from_capture(out):
    """Emit a baseline CANDIDATE for human approval; never silently overwrite."""
    from PIL import Image
    import zlib
    data=json.loads((out/"captured.json").read_text(encoding="utf8"))
    cases=[]
    for item in data["cases"]:
        with Image.open(out/item["png"]) as im:
            rgb=im.convert("RGB").tobytes()
        cases.append({"id":item["id"],"keys":item["keys"],"state":item["state"],
                      "rgb_sha256":hashlib.sha256(rgb).hexdigest(),
                      "rgb_zlib_hex":zlib.compress(rgb,9).hex()})
    result={"schema":"rea006-web-golden-v1",
            "status":"WEB_BASELINE_CANDIDATE_NOT_NATIVE_CASIO_EVIDENCE",
            "canvas_px":data["canvas_px"],"cases":cases}
    candidate=out/"web-golden.candidate.json"
    candidate.write_text(json.dumps(result,indent=2,ensure_ascii=False)+"\n",encoding="utf8")
    return candidate

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--out",type=Path,required=True)
    source=p.add_mutually_exclusive_group()
    source.add_argument("--golden",type=Path)
    source.add_argument("--reference-root",type=Path,help="Independent checkout of the pinned PLUS release")
    p.add_argument("--capture-only",action="store_true",help="Create candidate baselines for review; do not compare")
    p.add_argument("--chromium",help="Optional explicit Chromium executable path")
    p.add_argument("--threshold",type=int,default=0)
    args=p.parse_args()
    if not args.capture_only and not (args.reference_root or args.golden):
        p.error("Use --reference-root with a separate release checkout, or specify --golden")
    if not 0<=args.threshold<=255:p.error("threshold must be 0..255")
    try:
        asyncio.run(capture(args.out,args.chromium))
        if args.capture_only:
            print("Baseline candidate:",golden_from_capture(args.out))
            return 0
        golden=args.golden
        if args.reference_root:
            # Render both versions with the same browser and fonts. Never derive
            # expected pixels from the code under test.
            reference=args.reference_root.resolve()
            if reference==ROOT.parent.resolve():
                raise ValueError("Reference and candidate must use separate checkouts")
            pinned=json.loads((HERE/"plus-reference.json").read_text(encoding="utf8"))
            for path,digest in pinned["sha256"].items():
                if hashlib.sha256((reference/path).read_bytes()).hexdigest()!=digest:
                    raise ValueError("Incorrect reference file: "+path)
            baseline=args.out/"reference"
            asyncio.run(capture(baseline,args.chromium,reference/"calculator"))
            golden=golden_from_capture(baseline)
        result=compare(args.out,golden,args.threshold,pinned_release=bool(args.reference_root))
        print(f"REA-006 web pixel goldens: {result['passed']} PASS, {result['failed']} FAIL; not native CASIO evidence")
        return 1 if result["failed"] else 0
    except (RuntimeError,ValueError,FileNotFoundError) as exc:
        print("REA-006 failed:",exc,file=sys.stderr)
        return 2

if __name__=="__main__":
    raise SystemExit(main())
