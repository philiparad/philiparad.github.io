# Question bank release checks

Open **Actions → Question bank release checks** to see the six bank results and a single **Question bank technical QA** check. The workflow runs on pull requests to `main`, on pushes to `main` that touch a bank, the shared asset directories or the checker, and on demand. It does not deploy, merge, or grant approval.

## Release order

1. **Publication permission (owner).** Confirm that every changed or added exercise, image, and attachment may be shared publicly. Record the scope and exact revision privately. Do not push uncleared material to this public repository, even to a branch or draft pull request. Work in the private QA repository until cleared; link only to a sanitized receipt or provide a scope/commit reference in the public PR. Prior permission for a bank does not automatically cover new material.
2. **Solution correctness (teacher or content reviewer).** Independently review changed statements, C# and short-answer keys, diagrams' meaning, and explanations; compile and run changed code where applicable. Record a separate review and revision. Spot-check any visually sensitive Hebrew, diagrams, and print changes. Technical CI does not certify these.
3. **Technical QA (GitHub).** Open or update the PR after publication clearance, wait for **Question bank technical QA**, and investigate warnings. Reconfirm the applicable human reviews if the release revision changes. Merge only when both reviews and the technical check are complete. Direct pushes to `main` can deploy before the check finishes. To enforce the automated check before merge, add it as a required status check in a rule for `main` and require pull requests. This setup does not change branch or Pages settings.

Use [the question bank PR template](../../.github/PULL_REQUEST_TEMPLATE/question-bank-release.md) for the two independent review records. Open a PR with the `template=question-bank-release.md` query parameter to prefill it, or copy it into the PR description.

## What CI checks

* Resolves repository links, assets and HTML fragments, including references in rendered cards. It checks allowlisted external links: 404/410 fail; access blocks, throttling and transient failures are warnings for human follow-up. Required script/font failures in the actual browser fail.
* Checks the exercise inventory and expected diagram counts per exercise, plus nonempty grids or SVGs with valid drawing geometry. This catches a missing diagram even if another exercise gains one.
* Uses the public print buttons to generate all supported full-bank exports. It checks exercise coverage in the print DOM, solution visibility by mode, A4 size, blank pages, page numbering, and extractable text outside page bounds. It does not perform a pixel-by-pixel or mathematical review.
* Saves a small JSON report for each bank with the source SHA-256 and results. PDFs are not uploaded by default.

For local diagnosis from the repo root (replace `recursion` with `matrices` for the Matrices bank):

```sh
python -m pip install -r tools/bank-release/requirements.txt
python -m playwright install --with-deps chromium
python tools/bank-release/check.py recursion --out /tmp/recursion-qa --keep-pdfs
```

On Ubuntu, install `fonts-noto-core` if the runner lacks Hebrew fonts. For intentional question count changes, update `banks.json`. Update a diagram inventory only after reviewing the change; `--record-diagrams` rewrites the baseline and is never used in CI.
