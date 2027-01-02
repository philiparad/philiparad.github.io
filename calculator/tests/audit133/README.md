# Calculator audit tests

Phase 0 uses Edge, Python 3.12, Python Playwright 1.57.0 and Node 22. Run from the repository root. A sparse checkout must include calculator, fonts and .github/workflows. Put output outside the site.

```powershell
python -X utf8 calculator/tests/audit133/run.py ../run-a
python -X utf8 calculator/tests/audit133/run.py ../run-b --compare ../run-a
python -X utf8 calculator/tests/audit133/run.py ../targets --strict
python -X utf8 calculator/tests/audit133/legacy.py ../old-tests
```

The default run checks the passing controls, page errors and local answer protocol. It records, but does not gate on, the known audit failures. Use --strict for unmet targets and unresolved review cases. Use --compare to flag *any* changed record, including fixes and LCD differences. Each run needs a fresh directory. Compare on the same rendering environment. A matching baseline includes existing errors and does not imply correctness.

- audit-133.json assigns all issues to phases. Starting files are leads, not verified root causes.
- cases.txt uses physical data-key names, each sequence starting from a fresh document. @ identifies the 57 Phase 31 cases. run.py compares the accessible label, format flag and notice with review57.json. Run python tests/audit133/review57.py for the matching bitmap, follow-up and boundary checks on both builds. To save simulator-only images, add --output followed by a new directory. The fixtures use the reviewed 192 × 62 bitmap in authentic mode. Only the P1-28 and P1-31 bitmap expectations changed from the Phase 31 release. Review any future changes visually before updating fixtures. Other patterns match the accessible LCD label suffix, not the canvas. Equivalent alternative notation may require review. The runner adds the three long matrix cases. P3 items are optional feature requests.
- engine.cjs uses independent mathematical targets and exits 1 on any missed target. It covers selected critical cases and the 81 dimension combinations. Some tests overlap the keypad suite.
- run.py presses the local DOM buttons programmatically, waits for asynchronous results, saves canvas PNGs and tests native clicks in a same-origin iframe. Only the local loopback site is used. The host implements the message contract without loading the Teaching Board.
- legacy.py records separate exit codes and log tails for 86 existing Node scripts plus the non-writing standalone check. It excludes the two desktop Playwright gallery generators. It is not the full CI suite.

## Compatibility decisions

Keep mathematical targets distinct from hardware behavior. Verify cross-mode complex registers, RCL and Ans transitions, repeated equals, menu pagination, supported cell expressions, frequency and summation limits and ounce factors against a physical unit before locking down their user interfaces. For unsupported input, rejection without committing a different number is acceptable. P0-10 also permits an explicit reliability error after review. P0-02 needs a confirmed no-solution verdict, not a generic runtime error. For P2-22 compare 16 oz converted to grams with 1 lb converted to kg times 1000. Review visual improvements in MathIO and LineIO. P3 needs separate design and integration acceptance. No hardware equivalence claimed.


## Phase 1 arithmetic checks

From the repository root run `node calculator/tests/audit133/phase1.cjs` and `python -X utf8 calculator/tests/audit133/phase1_keypad.py ../phase1-keypad.json` for the focused Node checks and native Edge clicks on both local HTML files. The latter requires Python Playwright and Edge.

Compared with Phase 0, the intended keypad changes are P0-05, P0-06 and P0-12. P0-13 also passes because the zero denominator is now exact. The Phase 0 comparison deliberately exits nonzero on improvements. Check the changed IDs and require each of these four to pass. P0-06 validates the answer only. The clipped fraction input remains a separate display issue.

## Phase 2 input checks

From the repository root run `node calculator/tests/audit133/phase2.cjs` and `python -X utf8 calculator/tests/audit133/phase2_keypad.py ../phase2-keypad.json`. The keypad suite uses Playwright and Edge on both local HTML files. It covers all 15 targets plus 12 additional cases per file.

The full comparison with Phase 1 exits nonzero on any difference. Expect P0-15 through P0-29 to change from fail to pass. P1-34 and P1-35 still fail with a different LCD. Cancelling a rejected weight drops the incomplete new observation. With no other observations, Var returns to the empty editor. An invalid replacement of an existing weight preserves its previous value.

## Phase 3 equation checks

From the repository root run `node calculator/tests/audit133/phase3.cjs` and `python -X utf8 calculator/tests/audit133/phase3_keypad.py ../phase3-keypad`. The latter uses Playwright with Edge and saves each LCD page from both builds. The cubic pages preserve the existing order of smallest, largest and middle root.

Against Phase 2, only P0-03 and P0-04 change status in both engine and keypad results. The passing cubic control also returns exactly -1 for its first root. The comparator exits nonzero for these improvements.

## Phase 4 SOLVE checks

From the repository root run `node calculator/tests/audit133/phase4.cjs` and `python -X utf8 calculator/tests/audit133/phase4_keypad.py ../phase4-keypad`. Edge and Playwright exercise both pages over loopback so they can load the numeric worker. The standalone HTML also needs its sibling js directory for this operation.

Only P0-01 and P0-02 should change against Phase 3. The comparison reports a nonzero exit for these changes. P0-02 requires the session's specific `Can't Solve` exception and the corresponding LCD message. This excludes a pending continuation and unrelated errors. Newton failure alone does not establish that an arbitrary equation has no root.

## Phase 5 integration checks

From the repository root run `node calculator/tests/audit133/phase5.cjs` and `python -X utf8 calculator/tests/audit133/phase5_keypad.py ../phase5-keypad`. Playwright and Edge use loopback for the numeric worker in both builds. The Node cases check analytic values, shifted peaks, reversed bounds, singular samples and the evaluation limit.

Only P0-07 and P0-08 should change status against Phase 4. The integral control also changes by one floating-point step. The comparator reports a nonzero exit for changes. P2-09 remains open for structured integral display.

## Phase 6 derivative and summation checks

From the repository root run `node calculator/tests/audit133/phase6.cjs` and `python -X utf8 calculator/tests/audit133/phase6_keypad.py ../phase6-keypad`. The latter uses Edge and Playwright on loopback so both pages load the updated numeric worker. Keep the sibling js folder with the standalone page.

Against Phase 5 expect P0-09 and P0-10 to pass in the engine and on the keypad. P0-11 has a keypad case in the full audit and a numerical case in phase6.cjs. The passing derivative control changes slightly within tolerance. The comparator exits nonzero on any differences. The numerical checks do not cover clipping of the input area.

## Phase 7 inverse quadratic regression

From the repository root run `node calculator/tests/audit133/phase7.cjs` and `python -X utf8 calculator/tests/audit133/phase7_keypad.py ../phase7-keypad`. The latter uses Edge and Playwright on loopback. Check that both local builds show one result for a line or repeated estimate, and separate lines for two distinct estimates. The regression API still returns both entries for a repeated quadratic root.

Against Phase 6 only P0-30, P0-31 and P0-32 should change status. Three review records change as well. P1-08 separates distinct roots onto two lines, P1-12 shows the zero intercept for Y = X² and P2-20 shows the repeated estimate once. The comparator exits nonzero for any changed records.

## Phase 8 matrix arithmetic

From the repository root run `node calculator/tests/audit133/phase8.cjs` and `python -X utf8 calculator/tests/audit133/phase8_keypad.py ../phase8-keypad`. The latter uses Edge and Playwright on loopback for both builds. Check the four targets and their negative-result controls. The Node suite also covers all 27 compatible dimension combinations with decimal entries, small nonzero results and overflow handling.

Against Phase 7 expect P0-33 through P0-36 to pass in both suites. The comparator exits nonzero for changed results. P0-55 remains under review because the inverse still contributes rounding error to the identity product.

## Phase 9 BASE-N keypad behavior

From the repository root run `node calculator/tests/plus019-base-n-contract.cjs` and `python -X utf8 calculator/tests/audit133/phase9_keypad.py ../phase9-keypad`. Edge and Playwright exercise 24 sequences on each local page. Repeated equals keeps a converted value. Arithmetic operators continue from the displayed value, while digits and unary NEG begin a fresh entry. The checks cover all four radices, explicit operand prefixes, signed results, overflow and division by zero.

Only P0-37 through P0-43 should change against Phase 8. The full comparator exits nonzero on any change, including these seven improvements. Engine records should be identical.

## Phase 10 CMPLX memory transitions

From the repository root run `python -X utf8 calculator/tests/audit133/phase10_keypad.py ../phase10-keypad`. Playwright and Edge run 20 sequences in each local build. The checks cover Ans entry and exit, CMPLX reselection, complex STO and CALC, M+ and M−, real overwrites, errors and resets.

Against Phase 9 expect P0-44 and P0-45 to pass. P0-46 and P0-47 retain the original review flags. The focused suite checks the emulator's chosen behavior. COMP uses the current real component and CMPLX retains the complete register until a new write or memory reset. Ans loses its imaginary component on leaving CMPLX. Casio's [memory guide](https://support.casio.com/global/en/calc/manual/fx-570ESPLUS_991ESPLUS_en/basic_calculations/memory_functions.html) documents retention across modes. The exact register presentation still needs physical confirmation. The comparator exits nonzero when records change.

## Phase 11 conversions and coordinates

Run `node calculator/tests/audit133/phase11.cjs`, `node calculator/tests/plus023-metric-conversions.cjs` and `python -X utf8 calculator/tests/audit133/phase11_keypad.py ../phase11-keypad` from the repository root. Playwright and Edge exercise 16 sequences per local build. After equals, CONV uses Ans. During entry it remains a postfix operation on the preceding operand. Coordinate tests cover exact axes, nearby angles, signed radii and small components in all three angle units.

Against Phase 10 expect P0-48 through P0-52 and the whole-turn case P1-39 to pass on the keypad and P0-50 through P0-52 in the engine. The comparator exits nonzero for changed records, including improvements.

## Phase 12 LCD readability

From the repository root run `node calculator/tests/audit133/phase12.cjs` and `python -X utf8 calculator/tests/audit133/phase12_keypad.py ../phase12-keypad`. The Edge suite saves eight LCD screenshots per build. Inspect the signs and decimal points in TABLE, both rows of each matrix, and both exponents in the scientific examples. The standalone build uses bitmap text with a caret for powers.

P0-53 through P0-57 retain their original manual review markers in the full audit. The focused tests check the displayed values, matrix data, main build text positions by row, Ans reuse and a short fraction. Compare changed screenshots and labels with Phase 11 even when statuses match. The comparator exits nonzero for changed records.

## Phase 13 CMPLX division and polar input

From the repository root run `node calculator/tests/audit133/phase13.cjs` and `python -X utf8 calculator/tests/audit133/phase13_keypad.py ../phase13-keypad`. Edge exercises 12 sequences per build. Inspect the P0-14 screenshots for a readable −14 exponent, a separate ∠90 and the result 1e-14i. Multiplying Ans by 10¹⁴ should give i.

P0-13 already passed in Phase 12. The focused suite also checks zero denominators formed by decimal products and quotients, tiny nonzero divisors and error recovery. P0-14 should change from fail to pass. The P2-02 screenshot also changes because the exponent is now visible. The full comparator exits nonzero for changed records.

## Phase 14 LCD layout and speed conversions

From the repository root run `node calculator/tests/audit133/phase14.cjs`, `node calculator/tests/plus023-metric-conversions.cjs` and `python -X utf8 calculator/tests/audit133/phase14_keypad.py ../phase14-keypad`. The Edge suite checks P1-01 through P1-12 on both builds, plus reverse speed conversion and Ans reuse. It reads the LCD labels, checks for ink in specific canvas regions and checks glyph rows on the main build. Inspect the saved screenshots for legibility.

All 12 cases retain their original manual review markers in the broad audit. Against Phase 13, P1-38 also passes because 36 km/h now converts to exactly 10 m/s. P1-24 still requires a separate FIX-mode formatting change. The comparator exits nonzero for changed records.

## Phase 15 menus, CALC, STAT and memory

Run `node calculator/tests/audit133/phase15.cjs` and `python -X utf8 calculator/tests/audit133/phase15_keypad.py ../phase15-keypad` from the repository root. The Edge suite exercises 32 sequences per build. It checks menu and result rows, command execution, repeated calculations, register retention and BASE-N answer limits.

P1-16 and P1-20 should change to pass against Phase 14. Nine other Phase 15 cases keep their visual review markers. P0-46 and P0-47 now identify the recalled register. P1-18 waits for the numerical worker before capture. The broad comparator exits nonzero for changed records.

BASE-N accepts an integer Ans that fits the signed width of the selected radix. Other Ans values produce Math ERROR on evaluation. This is a local emulator choice pending hardware comparison.

## Phase 16 mode formatting

From the repository root run `node calculator/tests/audit133/phase16.cjs`, `node calculator/tests/rea092-eqn-validation.cjs` and `python -X utf8 calculator/tests/audit133/phase16_keypad.py ../phase16-keypad`. The Edge suite checks 22 sequences per build including displayed digits, indicator visibility, both equation pages, table navigation and Ans precision.

Against Phase 15 expect P1-24, P1-25, P1-26 and P1-29 to pass. The broad audit retains visual review markers for P1-27, P1-28 and P1-30. The equation page count moved below the Math indicator, so earlier EQN screenshots also change. The comparator reports changed records with a nonzero exit.

## Phase 17 matrix scaling, summation, STAT and BASE-N

From the repository root run `node calculator/tests/audit133/phase17.cjs` and `python -X utf8 calculator/tests/audit133/phase17_keypad.py ../phase17-keypad`. The Edge suite checks 24 sequences on each local build. P1-38 and P1-39 already passed in Phase 16.

Expect changed records for P1-31 through P1-37 and a nonzero comparison exit. P1-33 through P1-35 move to pass. The other four retain review markers in the broad audit. The focused tests also check inverse entries, summation boundaries, canceled frequencies, weighted counts and error recovery.

Local emulator limits are 100,000 terms per sum and 100,000 observations per frequency row. The worker timeout and separate product limit remain unchanged. Hardware parity has not been tested.

## Phase 18 natural display and exact results

From the repository root run `node calculator/tests/audit133/phase18.cjs` and `python -X utf8 calculator/tests/audit133/phase18_keypad.py ../phase18-keypad`. The browser suite checks 17 sequences per build. It saves native LCD images and checks result labels and selected ink regions. Inspect the captures for clipping, exponent placement and unit symbols. Run `python -X utf8 calculator/tests/audit133/phase18_catalog.py ../phase18-catalog.json` to check the source, label and finite result for each of the 40 constant and 40 conversion codes on both builds. The Phase 14 test now waits for the worker and expects the Planck constant symbol with a raised exponent.

The broad audit retains its review markers for P2-01 through P2-12. Against Phase 17 expect result label changes for P2-05 through P2-08 and LCD image changes in related cases. The comparator exits nonzero when records differ. Raw expressions in history and diagnostics retain their calculator syntax. Labels for constants and units apply to intact top-level text spans. Editing inside the span exposes its literal.

Exact output is source-based and bounded. The two-radical extension covers sums and differences of directly entered square roots of integers with integer coefficients. RAD trigonometric output uses recognized multiples of π/12 and checks the evaluated value. Natural π display requires an absolute result below one million, following [Casio's calculation ranges](https://support.casio.com/global/en/calc/manual/fx-570ESPLUS_991ESPLUS_en/technical_informatoin/calculation_ranges.html). The Phase 18 tests include positive and negative multiples on both sides of that boundary.

## Phase 19 STAT notation, capacity and mass conversion

Run `node calculator/tests/audit133/phase19.cjs` and `python -X utf8 calculator/tests/audit133/phase19_keypad.py ../phase19-keypad` from the repository root. The browser suite checks 21 sequences per build. It captures the LCD and checks the marks on means, estimates and approximate conversions. The STAT menus and results use mathematical notation. Screen readers retain descriptive names. The bar and hat are strokes above the variable and occupy no extra character cells.

Check that the last observation is saved for each STAT layout. The capacities for X, X/FREQ, X/Y and X/Y/FREQ are 80, 40, 40 and 26 rows respectively. Inserting beyond those limits still produces Data Full. P0-31, P0-32 and P2-20 now identify the repeated root. P2-13 through P2-22 retain visual review markers in the broad audit. Expected LCD changes cause a nonzero comparator exit.

[Casio's conversion example](https://support.casio.com/global/en/calc/manual/fx-570ESPLUS_991ESPLUS_en/function_calculations/metric_conversion.html) displays 3.527396584 oz for 100 g. Codes 21 and 22 continue using the compatible rounded factor of 28.34952 g/oz. The LCD marks these conversions with ≈. The result notice gives the [exact mass relationship](https://www.nist.gov/system/files/documents/2025/12/23/2026_NIST_HB133_AppendixE-20251222.pdf#page=17) of 16 oz = 1 lb = 453.59237 g. The rounded conversion differs by 0.00005 g per pound.

## Phase 20 Teaching view

Open the calculator in its own tab and select **Teaching view**, or append `?view=teaching` to the local calculator URL. The launcher is hidden in frames and with `?key=calculator`. The original LCD remains the source for the enlarged canvas. The zoom controls cover 100% to 250% of the fitted mirror. At higher zoom, scroll or use **Top left** and **Bottom right**. **Fit** resets the magnification. The live status strip shows the active angle and modifier. SHIFT and ALPHA highlight available secondary legends. The last physical key has an outline.

The sequence shows up to 100 calculator key presses since opening the view or clearing the list. It is discarded on close. Clearing it leaves the expression, answer, calculation history and independent KeyLog recording intact.

From the repository root, run `python -X utf8 calculator/tests/audit133/phase20_keypad.py ../phase20-keypad` and `node calculator/tests/test_faceplate.cjs`. The Edge tests compare the two LCD canvases, exercise zoom and navigation, check the key and legend highlights, and verify that embedded calculators have no Teaching view controls. The Phase 19 engine and base LCD records should be unchanged.

## Phase 21 Teaching details and answer transfer

Open **Teaching view** in a separate calculator tab. An error marker follows the recovery cursor, which can point to the end of an incomplete expression. In MATRIX, the expanded cell shows the typed buffer or stored value. In TABLE, select a row or column or use Previous and Next. For results with both forms available, the exact and decimal displays stay together through S⇔D. Units are limited to a single intact constant or conversion. Further arithmetic can change the dimensions.

The calculator-only iframe accepts the existing same-origin parent request with protocol `teaching-board/calculator-ans-v1`, type `request` and a string ID. Adding `format: "math"` requests an additional `math` object. It includes the chosen kind and text and, where available, exact components, decimal text, a unit and an approximation flag for rounded mass conversions. The original display field remains plain text. A requester must explicitly support the additional fields to render structured math. Editing, clearing or leaving the result screen produces `no-answer`.

Run `node calculator/tests/audit133/phase21.cjs` and `python -X utf8 calculator/tests/audit133/phase21_keypad.py ../phase21-keypad` from the repository root. Edge runs against both local builds and a simulated same-origin parent. No deployed site is required.

## Phase 22 Keyboard accessibility, mobile layout and calculation limits

Open the calculator in its own tab. Focus the case or a key and press **?** to open **Keys & limits**. Escape dismisses the guide without clearing the calculation. **Back to keypad** focuses the case. Tab and Shift+Tab move among the buttons. Enter activates a focused button or calculates when the case has focus. A polite status region announces changes to the display, menus, prompts and error hints.

On narrow or short screens, scroll vertically to reach the lower controls. The embedded calculator and dedicated `?key=calculator` view retain their existing sizing and keyboard behavior. To check the explanations, calculate 70! or generate a TABLE from 0 to 30 with Step 1. Change Step to 2 to see the hint disappear. The notes explain existing limits and leave the LCD and arithmetic unchanged.

Run `node calculator/tests/audit133/phase22.cjs` and `python -X utf8 calculator/tests/audit133/phase22_keypad.py ../phase22-keypad` from the repository root. The Edge suite checks both builds with touch input, keyboard navigation, modal focus, live text, error recovery, responsive sizing and iframe isolation. Actual speech output and physical devices require separate hands-on verification.

## Phase 23 Standalone release and legacy coverage

The modular page is authoritative. From the repository root, run the following commands with Node, Python 3, Edge and Playwright installed. Use a new output directory for each audit.

```text
python -X utf8 calculator/tools/build_standalone.py --write
python -X utf8 calculator/tools/build_standalone.py --check
python -B -X utf8 calculator/tests/test_rea100_standalone.py
python -X utf8 calculator/tests/audit133/legacy.py ../phase23-legacy
python -X utf8 calculator/tests/audit133/run.py ../phase23-main
python -X utf8 calculator/tests/audit133/phase23_standalone.py ../phase23-main/results.json ../phase23-offline.json
```

The builder preserves ordered classic scripts, strips query strings only when resolving local filenames and embeds the CSS, WOFF, capabilities and numerical worker with its ordered imports. The modular calculator still uses its separate worker file. The standalone uses a Blob worker. Regenerate after any change to those sources. The offline test copies only the HTML to a temporary directory, blocks external requests and compares the 132 LCD hashes, accessible labels and notices against a fresh modular run in the same browser.

The legacy runner still executes the original 87 jobs. Model checks now target the single fx-991ES PLUS profile, including its eight modes, nine registers and 2014 catalog. The historical capture plan is preserved. Its PLUS records are checked against the public manifest. The worker harness checks request IDs, reuse, cancellation and late replies. Run `calculator/tests/plus050-power-numeric-browser.py` and `calculator/tests/rea100_browser_parity.py` with Python for the supplemental browser tests. Set `CALC_BROWSER_CHANNEL=msedge` to select Edge and `PLUS050_CAPTURE_DIR` to choose the capture folder.

The former ES and PLUS C commands are outside the active profile. REA-084 and REA-101 through REA-104 retain numerical reference data for normal probabilities and standardized values. They now exercise the calculator’s integration, arithmetic and STAT summary paths and check rejection of unsupported commands. The adapter in `normal-integrals.cjs` is test-only. These checks do not certify a Distr menu or P/Q/R command support. REA-085 and REA-086 exercise the active STAT menu results, weighted estimates and regression APIs. The previous fixtures remain available at Git revision `5a84f50`. Physical device verification remains separate.
