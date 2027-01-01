# REA-006 LCD regression for the PLUS web calculator

The active web check compares 13 LCD frames and state records with release 15c2bc0 at 960 × 310. Pass --reference-root with a separate checkout of that release. The test verifies all 48 runtime hashes in plus-reference.json before rendering the reference in the same browser. The older 768 × 248 web-golden.json remains an archival reference. Neither file is physical device evidence.

The comparison fails on a pixel, key sequence or state difference. Capture-only mode produces review candidates outside the source tree. The workflow has read-only permissions and cannot approve or commit new frames.

## Compare locally

From the repository root, prepare an independent checkout of the pinned commit and install Playwright, Chromium and Pillow. The example uses a separate local worktree.

```sh
git worktree add --detach ../plus-reference 15c2bc0b1d1143eadd8e1302c9b954b1c61a0ec2
python3 calculator/reference/rea-006/lcd_golden.py --out ../lcd-check --reference-root ../plus-reference
```

The comparison writes captured.json, comparison.json, comparison.md and difference images. It checks the scenario list, keys, semantic state and RGB pixels. CI uses zero channel tolerance. The --golden option accepts an explicit matching frame set for separate comparisons. Use --capture-only to review a candidate without changing the reference.

### Unit tests

```sh
python3 -m unittest discover -v -s calculator/reference/rea-006 -p 'test_*.py'
```

Synthetic-only tests verify one changed pixel triggers failure, tolerances, semantic state divergence, changed key sequences, missing scenarios and coverage.

### Limitations / REA acceptance gate

This is a web-calculator regression baseline, useful for preventing unintended changes. It is not native CASIO parity:

- Real CASIO pixels remain **unverified**, with no certified reference LCD geometry.
- Hardware-derived screenshots must be independently captured per REA-001, the active LCD rectangle calibrated per REA-002, and native/web crops aligned before a device-versus-browser comparison per REA-004.
- Do not treat any all-green web golden test as a certificate of CASIO model equivalence.

No proprietary firmware, key bitmap, or executable is included.
