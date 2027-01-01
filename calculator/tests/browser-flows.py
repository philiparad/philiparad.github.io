"""Exercise in-LCD routes with explicit inputs and numerical expectations."""
from plus_browser import both_builds, keys


def flows(page):
    def run(sequence, screen):
        page.reload()
        state = keys(page, sequence)
        assert state["screen"] == screen, (sequence, state["screen"], state["error"])
        assert not page.locator("dialog:visible").count()
        return state

    table = run("MODE 7 ALPHA LP EQUAL 1 EQUAL 5 EQUAL 1 EQUAL", "table-grid")
    assert table["tableData"]["rows"] == [{"x": i, "f": i} for i in range(1, 6)]
    assert keys(page, "DOWN")["tableData"]["row"] == 1
    assert keys(page, "AC")["screen"] == "prompt"
    assert run("MODE 3 1 1 EQUAL 2 EQUAL 3 EQUAL AC SHIFT 1 5 2", "flow-result")["raw"] == 2
    assert run("MODE 5 3 1 EQUAL NEG 3 EQUAL 2 EQUAL", "eqn-result")["raw"] == 1
    assert keys(page, "EQUAL")["raw"] == 2
    matrix = run("MODE 6 1 1 7 EQUAL", "matrix-table")
    assert matrix["matrixEditor"]["matrix"]["data"][0][0] == 7
    vector = run("MODE 8 1 1 7 EQUAL", "vector-table")
    assert vector["vectorEditor"]["vector"]["data"][0] == 7
    assert run("SHIFT MODE 4", "edit")["angle"] == "RAD"
    assert run("MODE 1 2 ADD 3 EQUAL", "result")["ans"] == 5
    integral = run("INTEGRAL ALPHA LP SQUARE SUB 2 RIGHT 0 RIGHT 1 RIGHT EQUAL", "result")
    assert abs(integral["raw"] + 5 / 3) < 1e-7


if __name__ == "__main__":
    both_builds(flows)
