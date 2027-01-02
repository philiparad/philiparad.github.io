# Physical comparison · fx-991ES PLUS (2nd edition)

This kit covers the 57 Phase 31 reviews. Its images come from the web calculator. The empty evidence file is intentional. A web test, browser screenshot or PLUS C emulator cannot establish hardware parity.

## Prepare the kit from the calculator directory

Use Python with Playwright, Chromium and Pillow. Choose new, empty output paths.

```sh
python tests/audit133/review57.py --output ../captures
python tools/prepare_review57.py ../captures ../device-kit
```

## Record independent observations

1. Work on a test device with permission to change settings and memory. Preserve existing data. Record the exact model and revision, date, operator, angle, input format, display format and frequency setting. Use COMP, DEG, MathIO and Norm 1 with empty registers and frequency off as the web starting state. Restore this baseline between cases. Do not clear someone else's calculator.
2. Use device-log.csv as a checklist. The planned keys are web button IDs. Translate them to the printed physical keys. For example NEG is the dedicated negative sign, SUB is subtraction, RCL after SHIFT is STO, EQUAL is =, SD is S⇔D, LP and RP are parentheses. Record the actual presses independently, including each menu choice and any differences. Never copy a planned key log into physical evidence.
3. Photograph the full LCD, indicators and selection cursor under consistent lighting. Save original files privately. Record the outcome and any cropped or normalized image separately. Compare the value, digits, sign, rounding, input and layout independently. A PNG size mismatch or a different rendering is not by itself a mathematical failure.
4. Start with these discriminating observations.

| Cases | Additional observation |
|---|---|
| P0-46, P0-47 | Return to CMPLX and recall A and M. Check whether imaginary components survive. |
| P1-13 to 15, P1-36 | Record each printed option number. Check the web accessible label separately. Select n for the weighted count. |
| P1-23 | Press = after Ans. Check decimal 10 and record any different mode transition. |
| P1-28, P1-31 | Note superscript placement, digits, component wrapping and selected matrix cell. Move DOWN RIGHT to inspect 10¹³. |
| P1-32 | Record the 20,001-term result. Test 100,000 and 100,001 separately only if practical. The browser limit is a web safeguard. Record slow calculations as unmeasured if interrupted. |
| P2-08, P2-21 | Check symbolic versus decimal π output and confirm n = 40 after the final frequency row. |
| P2-22 | Record 16 oz → g, 1 lb → kg and 100 g → oz. Compare the displayed precision before rounding. The defined ounce is 28.349523125 g. The rounded calculator factor is 28.34952 g. |

## Compare genuine evidence

The plan contains simulator-only paths, keys and SHA-256 digests. Keep the kit private once it contains device data. Put each physical PNG in physical/. Add an entry to hardware-evidence.json under cases only after capture. Use a unique id matching plan.json, capture_type set to physical-device, device_serial_redacted, capture_date, operator, source_description, keys, hardware and simulator. The simulator object is the matching entry in plan.json. The hardware object requires png, sha256 and the independently recorded keys. Use relative paths. If you supply numeric data on either side, supply it on both sides with explicit absolute_tolerance and relative_tolerance appropriate to the quantity. For tiny constants use zero absolute tolerance. Do not submit unmatched paths or key sequences as equivalent. Log divergent routes separately.

Run from the kit folder with Pillow installed.

```sh
python plus028_compare_hardware.py --manifest hardware-evidence.json --report comparison.json --require-evidence
```

An empty set returns exit 2. A mismatch or invalid input returns 1. A match returns 0 for the supplied observations only. The tool compares exact pixels without resampling. It cannot verify the provenance of photographs. Keep the full set of 57 log rows, including missing and divergent cases, when reporting coverage.
