#!/usr/bin/env python3
"""REA-100: deterministic standalone source and release integrity tests."""
import base64
import importlib.util
import json
from pathlib import Path
import re
import unittest

ROOT=Path(__file__).resolve().parents[1]
BUILD=ROOT/"tools"/"build_standalone.py"
spec=importlib.util.spec_from_file_location("rea100_build",BUILD)
builder=importlib.util.module_from_spec(spec)
spec.loader.exec_module(builder)


class StandaloneReleaseTests(unittest.TestCase):
    def test_generated_bytes_exactly_match_committed_standalone(self):
        self.assertEqual(builder.build(),builder.OUTPUT.read_bytes(),
                         "Standalone is stale: run python3 calculator/tools/build_standalone.py --write")

    def test_every_canonical_script_in_same_load_order(self):
        index=builder.INDEX.read_text(encoding="utf-8")
        bundle=builder.OUTPUT.read_text(encoding="utf-8")
        external=builder.SCRIPT.findall(index)
        embedded=re.findall(r'<script data-source="(js/[^"]+\.js)">',bundle)
        self.assertEqual(external,embedded)
        self.assertEqual(len(external),len(set(external)))
        self.assertEqual(len(external),42)

    def test_all_embedded_sources_match_verbatim(self):
        bundle=builder.OUTPUT.read_text(encoding="utf-8")
        for source in builder.SCRIPT.findall(builder.INDEX.read_text(encoding="utf-8")):
            with self.subTest(source=source):
                anchor='<script data-source="'+source+'">\n'
                start=bundle.find(anchor)
                self.assertNotEqual(start,-1)
                end=bundle.find('\n</script>',start+len(anchor))
                self.assertNotEqual(end,-1)
                self.assertEqual(bundle[start+len(anchor):end],
                                 builder.source_file(source).rstrip("\n"))

    def test_release_versions(self):
        index=builder.source_file("index.html")
        self.assertEqual(index,builder.versioned_index())
        versions=re.findall(r'(?:\.js|styles\.css)\?v=([0-9a-f]{16})"',index)
        self.assertEqual(len(versions),43)
        self.assertEqual(len(set(versions)),1)

    def test_deferred_versioned_scripts(self):
        for tag in ['<script defer src="js/app.js?v=1"></script>',
                    '<script src="js/app.js?token=a&v=2" defer></script>']:
            self.assertEqual(builder.SCRIPT.findall(tag), ["js/app.js"])
        for src in ["https://example.org/a.js", "js/../escape.js", "js/main.css"]:
            self.assertFalse(builder.SCRIPT.findall(f'<script src="{src}"></script>'))

    def test_embedded_worker(self):
        html = builder.OUTPUT.read_text(encoding="utf-8")
        worker = html.split('id="numeric-worker-source">')[1].split('</script>')[0]
        self.assertNotIn('importScripts(', worker)
        self.assertIn('self.onmessage=', worker)
        for name in ['math-engine.js', 'solve-session.js']:
            self.assertIn(builder.source_file("js/"+name), worker)

    def test_css_matches_canonical(self):
        bundle=builder.OUTPUT.read_text(encoding="utf-8")
        start='<style data-source="styles.css">\n'
        self.assertEqual(bundle.count(start),1)
        font = (ROOT.parent/"fonts"/"Roboto-Medium-webfont.woff").read_bytes()
        css = builder.source_file("styles.css").replace("../fonts/Roboto-Medium-webfont.woff",
            "data:font/woff;base64,"+base64.b64encode(font).decode("ascii"))
        self.assertIn(start+css.rstrip("\n")+
                      "\n</style>",bundle)

    def test_embedded_public_capabilities_are_canonical(self):
        bundle=builder.OUTPUT.read_text(encoding="utf-8")
        match=re.search(r'<script type="application/json" id="capability-manifest">\s*'
                        r'([\s\S]*?)\s*</script>',bundle)
        self.assertIsNotNone(match)
        self.assertEqual(json.loads(match.group(1)),
                         json.loads(builder.MANIFEST.read_text(encoding="utf-8")))

    def test_generated_standalone_has_no_external_js_or_css(self):
        bundle=builder.OUTPUT.read_text(encoding="utf-8")
        self.assertIsNone(re.search(r'<script\s+src=',bundle))
        self.assertIsNone(re.search(r'<link\s+rel="stylesheet"',bundle))
        self.assertNotIn('REA100_PENDING:',bundle)


if __name__=="__main__":
    unittest.main()
