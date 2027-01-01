"""Check every numbered mode on the shipped PLUS model."""
from plus_browser import both_builds, keys


def modes(page):
    names = ["COMP", "CMPLX", "STAT", "BASE-N", "EQN", "MATRIX", "TABLE", "VECTOR"]
    screens = ["edit", "edit", "menu", "edit", "menu", "menu", "prompt", "menu"]
    for i, (name, screen) in enumerate(zip(names, screens), 1):
        page.reload()
        menu = keys(page, "MODE DOWN")
        assert menu["menuPage"] == 0
        assert menu["menuEntries"] == [f"{n}. {v}" for n, v in enumerate(names, 1)]
        state = keys(page, str(i))
        assert (state["mode"], state["screen"]) == (name, screen), (name, state["screen"])
        assert not page.locator("dialog:visible").count()


if __name__ == "__main__":
    both_builds(modes)
