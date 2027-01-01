"""REA-040. Answer history, chaining, worker results and failed CALC transactions."""
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "tests"))
from plus_browser import both_builds, keys


def answers(page):
    keys(page, "1 EQUAL 1 EQUAL")
    # PreAns is internal on PLUS. Its old ALPHA binding is unavailable.
    assert keys(page, "AC ALPHA ANS")["input"] == ""
    for sequence, expected in [("ANS ADD 1 EQUAL", (2, 1)), ("EQUAL", (3, 2)), ("ANS ADD 2 EQUAL", (5, 3))]:
        s = keys(page, sequence)
        assert (s["ans"], s["preAns"]) == expected, s["input"]
    keys(page, "AC 3 MUL 4 EQUAL")
    assert keys(page, "DIV")["input"] == "Ans/"
    ratio = keys(page, "3 0 EQUAL")
    assert abs(ratio["ans"] - 0.4) < 1e-12 and ratio["preAns"] == 12
    error = keys(page, "AC 5 EQUAL 1 DIV 0 EQUAL")
    assert error["screen"] == "error" and error["ans"] == 5
    summ = keys(page, "AC SHIFT LOGBASE ALPHA LP ADD 1 RIGHT 1 RIGHT 5 RIGHT EQUAL")
    assert (summ["ans"], summ["preAns"]) == (20, 5)
    calc = keys(page, "AC ALPHA LP SQUARE ADD 1 CALC 3 EQUAL")
    assert (calc["ans"], calc["preAns"], calc["memory"]["X"]) == (10, 20, 3)
    bad = keys(page, "AC 1 DIV LP ALPHA LP SUB 2 RP CALC 2 EQUAL")
    assert bad["screen"] == "prompt" and bad["ans"] == 10 and bad["memory"]["X"] == 3


if __name__ == "__main__":
    both_builds(answers)
