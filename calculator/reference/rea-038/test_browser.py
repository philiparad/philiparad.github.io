"""REA-038. Exercise the inline calculus templates and asynchronous SOLVE."""
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "tests"))
from plus_browser import both_builds, keys


def calculus(page):
    deriv = keys(page, "SHIFT INTEGRAL 3 MUL ALPHA LP SQUARE SUB 5 MUL ALPHA LP ADD 2 RIGHT 2 RIGHT EQUAL")
    assert deriv["screen"] == "result" and abs(deriv["raw"] - 7) < 1e-7
    integ = keys(page, "AC INTEGRAL LN ALPHA LP RP RIGHT 1 RIGHT ALPHA EXP RIGHT EQUAL")
    assert integ["screen"] == "result" and abs(integ["raw"] - 1) < 1e-7
    summ = keys(page, "AC SHIFT LOGBASE ALPHA LP ADD 1 RIGHT 1 RIGHT 5 RIGHT EQUAL")
    assert summ["screen"] == "result" and summ["raw"] == 20
    solve = keys(page, "AC ALPHA LP SQUARE SUB 2 SHIFT CALC 1 EQUAL")
    assert solve["screen"] == "flow-result" and abs(solve["raw"] - 2**0.5) < 1e-7
    assert abs(solve["solveSession"]["residual"]) < 1e-7
    assert solve["ans"] == 20
    # AC returns to the SOLVE expression. A second AC clears the editor.
    assert keys(page, "AC")["input"] == "X^2-2"
    assert keys(page, "AC")["input"] == ""
    invalid = keys(page, "SHIFT LOGBASE ALPHA LP ADD 1 RIGHT 5 RIGHT 1 RIGHT EQUAL")
    assert invalid["input"] == "Sum(X+1,5,1)"
    assert invalid["screen"] == "error" and invalid["error"] == "Argument ERROR"
    assert invalid["ans"] == solve["ans"]


if __name__ == "__main__":
    both_builds(calculus)
