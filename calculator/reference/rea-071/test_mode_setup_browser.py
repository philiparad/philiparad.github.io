from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "tests"))
from plus_browser import both_builds, keys


FIRST=["MthIO","LineIO","Deg","Rad","Gra","Fix","Sci","Norm"]
COMMON=["COMP","CMPLX","STAT","BASE-N","EQN","MATRIX","TABLE","VECTOR"]
SECOND=["ab/c","d/c","CMPLX","STAT","Disp","CONT"]

def press(page, *buttons):
    keys(page, " ".join(buttons))


def state(page):
    return page.evaluate("FreshCalculator.getState()")

def menus(page):
    return [(str(entry["number"]),entry["label"].split(". ", 1)[1]) for entry in state(page)["menu"]]

def routes(page):
    press(page,"MODE")
    assert state(page)["menuKind"]=="mode"
    assert menus(page)==[(str(i+1),v) for i,v in enumerate(COMMON)]
    press(page,"DOWN")
    assert state(page)["menuPage"]==0
    press(page,"2")
    assert state(page)["mode"]=="CMPLX"
    press(page,"MODE","1")
    assert state(page)["mode"]=="COMP"
    # AC cancels a menu without altering model or selected mode.
    press(page,"MODE","AC")
    assert state(page)["mode"]=="COMP" and state(page)["screen"]=="edit"
    press(page,"SHIFT","MODE")
    assert state(page)["menuKind"]=="setup"
    assert menus(page)==[(str(i+1),v) for i,v in enumerate(FIRST)]
    press(page,"DOWN")
    second=SECOND
    assert menus(page)==[(str(i+1),v) for i,v in enumerate(second)]
    press(page,"UP","AC")
    # Nested MathIO routes, angle settings, format menus.
    press(page,"SHIFT","MODE","1","2")
    assert state(page)["math"] and not state(page)["outputMath"]
    press(page,"SHIFT","MODE","1","1")
    assert state(page)["math"] and state(page)["outputMath"]
    press(page,"SHIFT","MODE","4")
    assert state(page)["angle"]=="RAD"
    press(page,"SHIFT","MODE","6","0")
    assert state(page)["format"]=="Fix" and state(page)["digits"]==0
    press(page,"SHIFT","MODE","7","9")
    assert state(page)["format"]=="Sci" and state(page)["digits"]==9
    press(page,"SHIFT","MODE","8","2")
    assert state(page)["format"]=="Norm2"
    # Each second-page numeric entry belongs to the visible model.
    press(page,"SHIFT","MODE","DOWN","5","2")
    assert state(page)["decimalSeparator"]=="comma"
    press(page,"SHIFT","MODE","DOWN","5","1")
    assert state(page)["decimalSeparator"]=="dot"


if __name__ == "__main__":
    both_builds(routes)
