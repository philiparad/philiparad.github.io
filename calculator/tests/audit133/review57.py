"""Regression contract for the 57 Phase 31 LCD reviews. No hardware claims."""
import argparse
import base64
import hashlib
import json
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
EXPECTED = json.loads((HERE / "review57.json").read_text(encoding="utf8"))


def observations(page):
    return dict(label=page.locator("#lcd").get_attribute("aria-label"),
                flag=page.locator("#lcd-format").text_content(),
                notice=page.locator("#notice").text_content())


def matches(case, actual):
    return all(EXPECTED[case][field] == value for field, value in actual.items())


def reviewed_cases():
    cases = {}
    for line in (HERE / "cases.txt").read_text(encoding="utf8").splitlines():
        if line.endswith("|@"):
            case, sequence, _ = line.split("|")
            assert case not in cases, case
            cases[case] = sequence
    assert len(cases) == 57 and cases.keys() == EXPECTED.keys()
    return cases


def check_both(output=None):
    sys.path.insert(0, str(HERE.parent))
    from plus_browser import both_builds, keys
    cases = reviewed_cases()
    if output:
        output.mkdir(parents=True, exist_ok=False)

    # Sample a single pixel in each 5 by 5 block of the actual 192 by 62
    # bitmap. This avoids host-font and PNG compression dependencies.
    sample = """c => {
        if (c.width !== 960 || c.height !== 310) throw Error("LCD size");
        const data = c.getContext("2d").getImageData(0,0,c.width,c.height).data;
        let bits = "";
        for (let y=0; y<c.height; y+=5)
            for (let x=0; x<c.width; x+=5)
                bits += data[(y*c.width+x)*4] < 160 ? "1" : "0";
        return btoa(bits);
    }"""
    follow = {
        "P0-46": ("AC MODE 2 RCL NEG", "result 3+4i"),
        "P0-47": ("AC MODE 2 RCL MPLUS", "result 2+2i"),
        "P0-53": ("DOWN DOWN", "value -1"),
        "P1-17": ("ADD 1 EQUAL", "result 7"),
        "P1-23": ("EQUAL", "result 10"),
        "P1-31": ("DOWN RIGHT", "value 10000000000000"),
        "P1-36": ("1", "n = 100001"),
        "P2-21": ("AC SHIFT 1 5 1", "n = 40"),
    }

    def verify(page):
        origin = page.url
        name = origin.split("/")[-1]
        page.goto(origin + "?lcd=authentic")
        errors = []
        for case, sequence in cases.items():
            page.evaluate("localStorage.clear(); sessionStorage.clear()")
            page.reload()
            keys(page, sequence)
            lcd = page.locator("#lcd")
            actual = observations(page)
            actual["raster"] = hashlib.sha256(base64.b64decode(lcd.evaluate(sample))).hexdigest()
            if not matches(case, actual):
                errors.append((case, {k: (EXPECTED[case][k], v) for k, v in actual.items()
                                      if v != EXPECTED[case][k]}))
            if output:
                png = lcd.evaluate("c=>c.toDataURL().split(',')[1]")
                (output / f"{case}-{name}.png").write_bytes(base64.b64decode(png))
            if case in follow:
                extra, suffix = follow[case]
                keys(page, extra)
                assert observations(page)["label"].endswith(suffix), (case, observations(page))
        assert not errors, (name, errors)

        # A limit failure must be distinguishable from invalid bounds. Keep Ans.
        page.reload()
        state = keys(page, "7 EQUAL AC SHIFT LOGBASE ALPHA LP RIGHT 1 RIGHT 1 0 0 0 0 1 EQUAL")
        assert state["error"] == "Argument ERROR" and state["ans"] == 7
        assert "100,000 terms" in observations(page)["notice"]
        assert "sum limit 100000 terms" in observations(page)["label"]
        keys(page, "AC SHIFT LOGBASE ALPHA LP RIGHT 5 RIGHT 1 EQUAL")
        assert observations(page)["notice"] == "Argument ERROR"
        assert "sum limit" not in observations(page)["label"]

        page.goto(origin + "?view=teaching")
        for sequence, equivalent in [("1 6 SHIFT 8 2 1 EQUAL", "453.59237 g"),
                                     ("AC 1 0 0 SHIFT 8 2 2 EQUAL", "3.52739619496 oz")]:
            keys(page, sequence)
            assert page.locator("#teach-decimal").inner_text() == equivalent
            assert equivalent in observations(page)["notice"]
            if equivalent.endswith(" g"):
                assert page.locator("#teach-exact").inner_text() == "453.59232 g"
                keys(page, "SD")
                assert page.locator("#teach-exact").inner_text() == "453.59232 g"
                assert page.locator("#teach-decimal").inner_text() == equivalent
        keys(page, "AC 1 SHIFT 8 0 1 EQUAL")
        assert page.locator("#teach-decimal").inner_text() == "2.54 cm"
        assert "Defined ounce" not in page.locator("#teach-compare").inner_text()
        print(name, len(cases), "LCD cases, follow-ups and boundary checks passed")

    both_builds(verify)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, help="new directory for web LCD PNGs")
    check_both(parser.parse_args().output)
