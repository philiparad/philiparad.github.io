# Local-only QA continuation — 2026-12-12

**DRAFT — NOT VERIFIED FOR RELEASE / BLOCKED**

No GitHub Actions workflow was invoked or used. No live email sent, no quiz merged or deployed, no quiz HTML modified in this QA continuation.

## Exact candidate evidence

- Baseline main: 4ba028c448a188d8ed0dbdb8a188710fc8990df8.
- Re-executed existing mock regression for all 18 exact candidate HTML files: 26 editions, 628 question instances, 10,640 scoring subset assertions, 1,242 workflow assertions; all passed. Computed Git blob hashes matched both baseline and candidate file bytes. Embedded banks, scoring functions, and EmailJS configuration compared exactly against baseline and remained unchanged.
- SHA-256 fingerprints and blob identities are in [exact-candidate-manifest.json](exact-candidate-manifest.json). Hash implementation verified against known SHA-256 vectors and Git blob hashes.
- Structural inspection: 2,539 answer options, 237 displayed code panels, 67 tree diagrams, 228 heuristic code-like options. All 26 editions total 100; checked question IDs, option/key validity, source location subsets, positive points, metadata, tree topology and dual-edition key/point/difficulty agreement. Zero structural findings. This is not independent semantic correctness.
- Full occurrence inventories: [arrays](inventory-arrays.json), [trees 001–005](inventory-trees-001-005.json), [trees 006–010](inventory-trees-006-010.json), [complexity and recursion](inventory-complexity-recursion.json). Every option is inventoried; heuristic code-like classification must be independently reviewed for executable alternatives. The inventory is not a reviewed runtime manifest.
- All 13 referenced icon files exist at their exact repository paths. External font availability and browser asset load remain unverified.
- Canonical 16 guideline files plus runtime archive were available locally; 16 Markdown file hashes recorded in downloadable local package. Existing v1.8 runtime control tests: 20/20 pass; generic validation controls: 20/20 pass. These test the control infrastructure, not the 18 quiz snippets.

## Actual environmental blockers

| Gate | Result | Evidence |
|---|---|---|
| Native browser navigation | BLOCKED | Chromium 144.0.7559.96 installed. Normal localhost, data URL and local file navigation return ERR_BLOCKED_BY_ADMINISTRATOR. |
| Exact branch transfer to local browser | BLOCKED | Direct git ls-remote fails Could not resolve host: github.com. Connector byte verification works, but the exact branch files are not available in the browser container. |
| Local separate matrices diagnostic | DIAGNOSTIC_ONLY | Existing local matrices reliability file SHA-256 63a725fedf5869842ec62f09670fc7f6829e38469cdb44064ac0fb5469524dee rendered via set_content in actual Chromium. Both editions reached 0/100 after cancel/Escape tests. 200 question captures, 40 nonempty A4 pages; no document horizontal overflow detected. Opaque origin; not evidence for GitHub files. Individual review incomplete. |
| Source evidence | BLOCKED | Original filenames not present in the repository tree. Library search found a same-named binary-tree PDF, but raw materialization returned no authorized path. Exact source hash not confirmed; other source documents not verified. |
| Native compiler execution | BLOCKED | .NET 8.0.427 SDK provisioning fails DNS resolution; Docker absent. OpenJDK 21.0.12.1 present, but no explicitly authorized isolated execution host or independently approved manifests for this batch. No quiz snippets executed. |
| Generic Educational-HTML-QA | BLOCKED | Current main c9e80c8d127f9495ec6394ce8167b8da29d82379 README inspected; local bootstrap/capture requires unavailable network/normal browser origin. No CI used. |
| EmailJS/Gmail | BLOCKED | No explicitly authorized synthetic live-send session or verified inbox receipt. Existing mock evidence remains separate. |

A standalone Python/Playwright runner and compact candidate manifest are delivered separately for a normal local checkout (Windows PowerShell instructions). It never transmits live email. Its native-origin paths are implemented but unexecuted here. Final approval requires actual native-origin browser tests, every visual/A4 inspection, dependency provenance, independently reviewed source/content and executable code evidence, controlled live email verification, generic QA, and final evidence reconciliation. No gate waived.
