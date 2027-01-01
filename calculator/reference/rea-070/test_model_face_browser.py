from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "tests"))
from plus_browser import both_builds, keys


def legends(page,key):
    return page.evaluate("""key => {
      const button=[...document.querySelectorAll('#keys button[data-key]')]
        .find(node=>node.dataset.key===key);
      if (!button) return null;
      const unit=button.closest('.key-unit');
      return {shift:unit.querySelector('.shift-label')?.textContent||'',
        alpha:unit.querySelector('.alpha-label')?.textContent||'',
        aria:button.getAttribute('aria-label'),
        title:button.title};
    }""",key)


def face(page):
    base = page.url
    for retired in ("fx-991es", "fx-991es-plus-c"):
        page.goto(base + "?model=" + retired)
        page.wait_for_function("!!window.FreshCalculator")
        for selector in ("#keys", "#face"):
            assert page.locator(selector).get_attribute("data-model") == "fx-991es-plus"
        assert page.locator("#keys button").count() == 50
        assert page.locator(".case-model-series").inner_text() == "NATURAL-V.P.A.M."
        assert page.locator(".edition-mark").is_hidden()
        assert page.locator("#face").evaluate("el => getComputedStyle(el).backgroundColor") == "rgb(75, 75, 75)"
        assert legends(page, "6")["shift"] == ""
        for key, name in [("COS", "E"), ("TAN", "F")]:
            legend = legends(page, key)
            assert legend["alpha"] == name and legend["shift"] == key.lower() + "⁻¹"
            assert all("Alpha: " + name in legend[k] for k in ("aria", "title"))
        assert keys(page, "7")["input"] == "7"


if __name__ == "__main__":
    both_builds(face)
