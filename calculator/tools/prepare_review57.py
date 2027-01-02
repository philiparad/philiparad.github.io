"""Package reviewed simulator observations separately from pending device measurements."""
import argparse
import csv
import hashlib
import json
from pathlib import Path
from PIL import Image

HERE = Path(__file__).resolve().parent
TESTS = HERE.parent / "tests/audit133"
MODEL = "fx-991ES PLUS (2nd edition)"


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def prepare(source, destination):
    expected = json.loads((TESTS / "review57.json").read_text(encoding="utf8"))
    keys = {s.split("|")[0]: s.split("|")[1].split()
            for s in (TESTS / "cases.txt").read_text(encoding="utf8").splitlines()
            if s.endswith("|@")}
    assert len(keys) == 57 and keys.keys() == expected.keys()
    paths = {}
    for case in keys:
        for build in ("index.html", "fx991_fresh_standalone.html"):
            png = source / f"{case}-{build}.png"
            with Image.open(png) as image:
                if image.format != "PNG" or image.size != (960, 310):
                    raise ValueError(f"Unexpected simulator image for {case}")
                pixels = image.convert("RGB").load()
                bits = bytes(49 if pixels[x, y][0] < 160 else 48
                             for y in range(0, 310, 5) for x in range(0, 960, 5))
                if hashlib.sha256(bits).hexdigest() != expected[case]["raster"]:
                    raise ValueError(f"Unreviewed bitmap for {case} in {build}")
            paths[case] = source / f"{case}-index.html.png"

    destination.mkdir(parents=True, exist_ok=False)
    (destination / "simulator").mkdir()
    (destination / "physical").mkdir()
    simulator = {}
    with (destination / "device-log.csv").open("w", encoding="utf-8-sig", newline="") as f:
        writer = csv.writer(f)
        writer.writerow(["Case", "Planned keys", "Web label", "Device revision", "Setup",
                         "Actual keys", "LCD observation", "Physical PNG", "Operator",
                         "Date", "Outcome", "Notes"])
        for case in sorted(keys):
            png = destination / "simulator" / (case + ".png")
            png.write_bytes(paths[case].read_bytes())
            simulator[case] = dict(keys=keys[case], png=png.relative_to(destination).as_posix(),
                                   sha256=digest(png))
            writer.writerow([case, " ".join(keys[case]), expected[case]["label"],
                             "", "", "", "", "", "", "", "Unmeasured", ""])
    plan = dict(model=MODEL, source="web simulator only", simulator=simulator)
    manifest = dict(schema="plus028-hardware-parity-v1", model=MODEL, cases=[])
    for name, data in [("plan", plan), ("hardware-evidence", manifest)]:
        (destination / (name + ".json")).write_text(
            json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf8")
    for name in ("physical-review.md", "plus028_compare_hardware.py"):
        (destination / name).write_bytes((HERE / name).read_bytes())


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("captures", type=Path)
    parser.add_argument("destination", type=Path)
    args = parser.parse_args()
    prepare(args.captures, args.destination)
