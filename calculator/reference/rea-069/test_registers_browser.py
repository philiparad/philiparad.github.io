from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "tests"))
from plus_browser import both_builds, keys


def memory(page):
    assert page.locator("#model-selector").count() == 0
    assert page.evaluate("typeof FreshCalculator.setModel") == "undefined"
    for key, name in [("COS", "E"), ("TAN", "F")]:
        assert keys(page, f"AC ALPHA {key}")["input"] == name
        stored = keys(page, f"AC 5 SHIFT RCL {key}")
        assert stored["pendingMemory"] is None and stored["memory"][name] == 5
        result = keys(page, f"AC ALPHA {key} ADD 1 EQUAL")
        assert result["screen"] == "result" and result["ans"] == 6
        calc = keys(page, f"AC ALPHA {key} ADD 1 CALC 8 EQUAL")
        assert calc["screen"] == "result" and calc["ans"] == 9 and calc["memory"][name] == 8


if __name__ == "__main__":
    both_builds(memory)
