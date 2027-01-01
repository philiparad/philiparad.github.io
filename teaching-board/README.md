# Philip's Teaching Board

A personal teaching whiteboard built with HTML, CSS and JavaScript. Stage 2 adds the complete local teaching workflow to the Stage 1 foundation.

**Open:** https://philiparad.github.io/teaching-board/

## Features

- Lesson dashboard with names, folders, search, sorting, duplication, trash and restore.
- Infinite SVG workspace with pan, anchored zoom, fit-to-content and five paper styles.
- Pen, highlighter, object eraser, laser pointer, lines, arrows, rectangles, ellipses, triangles and polygons.
- Single/multiple selection, marquee, move, resize, rotation, color, fill, opacity, line width, lock, layers, copy/paste and keyboard nudge.
- Bounded undo/redo for document edits.
- Text and sticky notes, including Hebrew/RTL text.
- Editable tables with a 10 × 8 picker, custom dimensions, and Hebrew/English text. Double-click a cell to type. Tab saves and moves forward, Shift+Tab moves back, and Ctrl/⌘+Enter finishes. Table options provides row and column changes, header and cell formatting, and spreadsheet paste. Tables are included in backups, snippets and exports.
- Editable LaTeX equations using MathJax.
- Editable function graphs using JSXGraph and a restricted expression parser (no eval).
- PNG/JPEG/WebP/GIF image import; PDF page import with locked page backgrounds.
- Reusable teaching snippets: save selections, search, preview, insert into another lesson, rename, trash/restore and export/import.
- Lesson timer and presentation mode.
- SVG/PNG exports; A4 landscape printing / Save as PDF.
- Self-contained editable JSON backups, including images and imported PDF pages.
- Automatic browser storage, save error/retry status and stale-write protection across tabs.

## Calculator button in the lesson toolbar

The calculator icon is located directly **to the left of “⚙ Ink & style”**
in the lower toolbar. It uses the same SVG button style as the drawing
tools. Select it to open the CASIO calculator in a responsive modal,
embedded from:

`https://philiparad.github.io/fx991ES/?embed=1`

The modal keeps the whiteboard behind it unchanged. To close it,
press **Escape** or select **Close calculator** (×) in the modal
header. Closing unloads the calculator iframe; reopening loads a
fresh calculator. Keyboard focus returns to the toolbar button
after closing. Navigating to another lesson or returning to
the dashboard disposes of the modal without leaving an iframe
running. The calculator page requires a working network
connection unless the browser has already cached it.

## Send calculator Ans to the whiteboard

You can add the result of a scientific-calculator calculation without
manually copying, switching windows, or typing the number again.

1. Select the **calculator icon** beside **Ink & style**.
2. Complete a calculation and press **=** on the calculator.
3. Select **Send Ans to Board** in the modal header.

The calculator stays open for repeated sends. The board adds each answer as editable
text near the **center of the visible teaching canvas** and leaves room
around existing objects. The new object is selected and can be moved, resized,
formatted, deleted, undone (**Ctrl/⌘+Z**) or restored with Redo.

The transfer uses the calculator's **currently chosen displayed
representation**, so `1/3` stays `1/3` and a displayed rounded
decimal or scientific notation is not recomputed from its binary
numeric value. This inserts literal editable text, not a rendered
MathJax fraction or an image. To change the display format first,
use the calculator's existing `S⇔D` controls before sending.

If no calculation has been completed, the button displays a message
and leaves the modal open. The action is available only after the
calculator iframe loads. Its one-time `postMessage` exchange
checks the sender, page origin, request ID and received string.
It does not expose the board contents to the calculator or transfer
results without an explicit click.

## Quick start

Create a lesson, choose a tool, and draw on the canvas. Click the lesson title to change its name or folder. Select objects with the pointer tool; Shift-click adds/removes objects. Drag the corner handle to resize. Double-click text, notes, equations or graphs to edit them. PDF pages are locked on import so you can write on top; select a page and use Lock / Unlock to move it.

Polygon: click each vertex, then press Enter. Use `*` for multiplication in graphs: `2*x^2-3`, `sin(x)`, `sqrt(x)`. Trigonometric arguments are radians.

Use Export → Editable backup before clearing browser data, or to transfer a lesson. Import creates a new lesson without replacing the original. Print / Save as PDF fits the full board onto one A4 landscape page; very large boards may print small.

## Copy, cut and paste formatted text and equations

The text editor supports **rich copy, cut and paste** within Teaching Board,
including styling, text colors, Hebrew/English text and the editable LaTeX
source of inline mathematical equations.

Select text containing an equation and press **Ctrl/⌘+C**, **Ctrl/⌘+X**
or **Ctrl/⌘+V**. Equations remain atomic, and Undo/Redo restores cut or
pasted equations. The editor copies a versioned, validated rich-text
payload together with a structured HTML fallback when the clipboard
removes custom MIME types. Clipboard HTML is **never inserted as live HTML**:
the data is validated and rebuilt as safe text/editor objects.

For other applications, the clipboard contains **plain text** with
equation sources written in LaTeX delimiters, such as `\\(x^2\\)`.
If an application strips the structured metadata, pasting back uses
this readable plain-text fallback rather than an editable equation.

Inline equation images are announced as math with a descriptive LaTeX
source label, avoiding redundant image announcements. Native assistive
technology and cross-app clipboard interoperability still need manual QA.

## Numbered lists and multi-paragraph clipboard (TXT-055)

Copy a selection spanning several paragraphs, including parts of a numbered
list, and paste it into another Teaching Board text box. **The copied first
numbered item retains its visible ordinal** (for example, 8 even when the
original list began at 7), and any explicit numbering restarts remain intact.

Selected text keeps its bold/italic and color formatting, Hebrew/English
direction, list type and inline equation source. When pasted into existing
text, the original destination prefix retains its style; newly created rich
paragraphs use the copied styles. A surviving destination suffix retains its
original paragraph style when the selection spans several destination
paragraphs. When rich text splits a *single* paragraph, the new last
paragraph retains the copied style. **Multiline plain-text paste** inside
a numbered list continues that list instead of restarting each line.

Copying to other programs also supplies semantic HTML using real
`<ol start="…">`, `<ul>`, `<li dir="rtl|ltr">` and styled text elements,
in addition to safe LaTeX text for equations. Teaching Board validates
the structured clipboard payload before recreating its editable content;
external applications may discard clipboard metadata or display LaTeX
as text rather than math graphics.

## IME composition and accessible equation editing (TXT-063)

Teaching Board protects active text composition (for Hebrew, other
input methods, and multilingual typing) while preserving inline math.

- **During composition:** Keyboard editing commands, equation deletion,
  and undo-history recording do not interrupt the browser's preedit text.
  A screen-reader status identifies when composition is active.
- **After composition:** Pending formatting, including color, bold and
  italic, is applied only to committed text. Paragraph breaks and whole
  equation objects are not mistakenly included in styled text.
  The insertion caret returns immediately after the committed text.
- **Single-step Undo:** Some browsers deliver one last input event
  after `compositionend`. The editor combines it with the preceding
  composition snapshot, so **Ctrl/⌘+Z** undoes the composition once.
  A separate keyboard, pointer, or editing action starts a new step.
- **Unicode-safe text:** Comparison respects complete displayed
  characters, including Hebrew niqqud (combining marks) and emoji.
- **Caret recovery:** An IME caret accidentally placed inside the
  decorative image markup of an equation is restored to a valid
  boundary beside the entire mathematical object. Normal Hebrew
  and English caret positions remain native to the browser.
- **Keyboard editing for an existing equation:** Place the caret
  immediately before or after a formula and press **Alt+Enter**.
  The visual/LaTeX editor opens for that equation. **Cancel**
  closes it without changing the equation and restores text focus.

The textbox also exposes a screen-reader description through
`aria-describedby`, an accessible `role=status` composition
announcement, and an `aria-busy` flag during input composition.
Existing inline equations retain their `role=math` labels and
noneditable decorative images.

Actual IME, keyboard and screen-reader behavior varies by operating
system. The automated regression tests simulate composition and use
real browser keyboard shortcuts; physical-device checks remain valuable.

## Reliable selection across multiple equations and lists (TXT-062)

Teaching Board now treats a selection spanning **several editable inline
equations**, RTL Hebrew/English text, and different paragraph/list types
as one logical range. This improves editing of mathematics-rich lessons
and mixed-direction explanations.

- **Atomic math selections:** Each inline equation counts as exactly one
  `U+FFFC` character. Dragging or using **Shift+Arrow** beside formulas
  selects the *whole* equation, not part of the image or its descriptive
  accessibility text. Selections anchored on equation descendants are
  normalized to an equation boundary.
- **Between list items:** Browser selections may land on an
  `<ol>`/`<ul>` wrapper rather than inside a text span. The editor
  resolves these boundaries to the correct adjacent paragraph, including
  the document's first and last paragraphs.
- **Delete selected content:** **Backspace/Delete** now removes a
  non-collapsed selection through the validated rich-text document
  model. This works when several equations and paragraph breaks are
  selected, preserves unselected equations and their original LaTeX,
  and retains the surviving text's list numbering, direction and styles.
- **Backward selections and history:** Hebrew/English selection
  direction, clipboard copy/cut, keyboard range deletion, and
  **Undo/Redo** all retain the correct logical text and equation state.

**Keyboard example:** Put the caret before a formula in a numbered
paragraph. Use **Shift+Arrow** to select adjoining formulas. You can
also use **Alt+Shift+Down** to extend the selection into the next
paragraph. Press **Backspace** to delete the selected formulas and
text together, or **Ctrl/⌘+Z** to restore them.

This is precise *document-model* editing, not a general-purpose
bi-directional text layout engine. Ordinary visual cursor movement
between non-equation characters remains browser-native. Different
OS/browser/IME combinations and screen readers may display selection
handles differently and merit hands-on testing.

## Keyboard navigation across paragraphs and equations (TXT-061)

The Teaching Board text editor now handles paragraph boundaries consistently,
including mixed right-to-left Hebrew, English text, numbered/bulleted lists,
empty paragraphs, and inline mathematical equations.

- **Alt+Up / Alt+Down:** Move the caret to the previous or next paragraph,
  staying as close as possible to the same logical character offset. This
  includes empty list items and paragraphs containing equations.
  **Shift+Alt+Up/Down** extends a selection without changing its original
  anchor, even when selecting backwards.
- **Ctrl+Home / Ctrl+End** (or **⌘+Home / ⌘+End**): Move to the first or
  last character of the document. Add **Shift** to extend the selection.
  **Up/Down** from an empty paragraph also moves to the neighboring
  paragraph.
- **Backspace at the start of a nonempty paragraph:** Join it with the
  preceding paragraph by removing the line break. Surviving text retains
  the applicable paragraph format, while the caret stays at the join.
  **Delete at the end of a paragraph** joins with the next paragraph.
- **Backspace on an empty list item:** Remove its bullet or number
  formatting *without deleting the empty paragraph*. Undo restores the
  list item. When an immediately following numbered item is affected,
  its visible numbering is preserved.
- **Inline equations:** Navigation counts each equation as one atomic
  character, without entering or modifying the equation image markup.
  Backspace and Delete beside an equation continue to remove the
  complete equation, with undo/redo restoring it.

Only recognized paragraph-boundary operations are intercepted. Ordinary
typing, editing inside paragraphs, and normal character arrow movement
remain native to the browser. Changes are validated and recorded in the
existing text undo/redo history. Operating systems and browser settings
may reserve some keyboard shortcuts; test on the target device.

## Edit imported multi-paragraph text without moving the caret (TXT-060)

When you paste text containing lists or table-derived rows, you can select
part of several paragraphs and apply formatting without losing the
selection. Formatting is calculated from **logical character positions**
rather than DOM element boundaries, which matters when paragraphs are
reconstructed as ordered/unordered list items.

- **Paragraph alignment and RTL/LTR direction:** Apply to exactly the
  selected paragraphs, preserving their text, list type, custom numbering,
  colors and equations.
- **End-of-paragraph boundaries:** If a selection ends at character 0 of
  the following paragraph, that otherwise-unselected paragraph is not
  changed.
- **Backward and keyboard selections:** An anchor in a later paragraph
  and a focus in an earlier paragraph are retained through alignment,
  direction, list changes and cross-paragraph text-formatting commands.
  Use Shift with arrow keys to select text, or Ctrl/⌘+B to apply bold.
- **Undo/Redo:** Editing remains part of the isolated text history.
  Undo and redo restore formatting and the intended logical selection.

The imported nested lists remain *flat editable paragraphs* with visible
`↳` markers, and imported tables remain readable rows separated with
`|`. This task improves editing those rows, not native nested-list or
table-grid layout support.

## Pasting nested lists and tables from documents (TXT-059)

External HTML paste now preserves more document structure within the
existing **flat text paragraph model**:

- **Nested ordered and bulleted lists:** Each child item becomes its own
  editable list paragraph with the appropriate list type and displayed
  numbering. Since Teaching Board does not store true nested-list depth,
  deeper items receive a visible `↳ ` prefix to communicate hierarchy.
  Numbered sublists may restart at 1 or at another original `start`
  value, and parent list numbering resumes correctly after a sublist.
- **Tables:** Each external HTML table row becomes an editable text
  paragraph; cells are separated with ` | `. Header cells retain bold
  formatting, while supported inline font styles/colors and paragraph
  direction are carried into the flattened text.
- **Mixed RTL/LTR:** Text from Hebrew and English paragraphs and list
  items keeps its inherited paragraph direction and supported styles,
  where the source HTML provides those properties.
- **Both paste modes:** `Keep source formatting` retains imported
  styling and list metadata, while `Match destination formatting`
  applies the insertion paragraph's text and list styles.

These are **readable conversions, not native nested lists or editable
table grids**. Cell spanning, borders, widths, and column alignment do
not survive conversion. Do not use external HTML paste when exact table
geometry is required; import the underlying data separately instead.

External HTML remains inert and validated. Payloads with disallowed
embedded elements, invalid list ordinals, or excessive rows/characters
are rejected as rich content and use the available literal plain-text
fallback when possible.

## External clipboard compatibility and plain-text shortcut (TXT-058)

**Paste from another editor:** Teaching Board can now import a *restricted,
validated subset* of HTML copied from common document editors, even if that
clipboard offers **HTML only**, with no `text/plain` alternative. Supported
features include text, paragraphs, line breaks, bold/italic/underline/
strikethrough, six-digit or RGB text colors, Hebrew/English direction,
paragraph alignment, and numbered/bulleted lists with valid list starts.
The existing **Keep source formatting** / **Match destination formatting**
selector applies to this safely imported material too. Office-style HTML
head metadata and CSS are ignored; only safe inline formatting is read.

**Paste plain text with the keyboard:** While the text editor has focus,
press **Ctrl+Shift+V** on Windows/Linux or **⌘+Shift+V** on macOS. This
pastes readable *plain text regardless of the rich-paste mode* and never
recreates clipboard equation images. If a clipboard provides rich HTML or
Teaching Board metadata but omits its plain-text field, the shortcut
generates readable plain text, with LaTeX such as `\\(x^2\\)` for
equations. The plain-paste request is one use only; cancelling the
keyboard gesture does not affect a later ordinary paste.

**Safety and limitations:** External HTML is parsed in an inert document,
never inserted into the editor as live DOM. Scripts, embedded images,
SVG, frames, form controls and other unsupported markup cannot be
imported as rich content. If a safe rich import is unavailable, the
ordinary clipboard plain-text value is used when present, preserving
literal text rather than running HTML. Large or malformed clipboard
payloads are rejected. Class-based document styles, external images,
arbitrary embedded objects, and native Office equation formats are
**not** imported. Actual cross-application clipboard behavior varies
by browser, OS and clipboard manager.

## Choose paste formatting (TXT-057)

While editing a text box or sticky note, choose **Paste formatting** in
the text toolbar. This native, keyboard-accessible dropdown offers:

- **Keep source formatting** (default): Pasted rich text retains its
  copied bold/italic/underline/strikethrough, color and paragraph
  formatting where applicable. Inline equations remain fully editable.
- **Match destination formatting**: Pasted text adopts the formatting
  at the insertion point (or the selected destination text) and
  surrounding paragraph alignment, direction, and list behavior.
  Copied equations remain intact, with their original editable LaTeX,
  image and dimensions. Source text styles are *replaced*, not layered
  over the destination styling.

To use the dropdown with a keyboard, **Tab** to the **Paste formatting
mode** selector and use **Up/Down Arrow** to choose a mode. The editor
then restores focus and the exact insertion position, so **Ctrl/⌘+V**
pastes where you intended. The chosen mode lasts only for the current
text editing session; each new edit starts with **Keep source
formatting**. Both modes support Undo/Redo.

Plain-text paste already matches destination formatting in either
setting, because plain text carries no rich source formatting.
Clipboard content is always validated before use, and unsafe
external HTML is never inserted as executable content.

## Plain-text paste formatting (TXT-056)

Plain text pasted into an existing formatted text box now **inherits the
style at the caret**, including bold, italic, underline, strikethrough
and text color. At a collapsed caret, the nearest preceding text run in
the current paragraph usually supplies the style; at the beginning of
a paragraph, the following text supplies it. Replacing selected text
uses the first selected run's style instead. No formatting is borrowed
across a paragraph boundary or from an inline equation's image.

For plain text containing multiple lines, **all pasted lines share the
insertion style**, while the surrounding RTL/LTR direction, list
numbering and surviving paragraph metadata are preserved. Existing
toolbar formatting choices for an insertion point take precedence:
for example, disabling bold and choosing teal applies to all pasted
lines even inside an otherwise bold red paragraph.

Formatted source copied *within* Teaching Board still retains its
original rich formatting. The inheritance rules apply only to
ordinary plain-text paste, including the plain-text fallback used
when an external app removes the Teaching Board clipboard format.
Untrusted clipboard HTML is never executed or inserted as DOM.

## Inline equation cursor and keyboard controls

Inline equations behave as **one atomic character** in text boxes and sticky
notes. Place the caret by clicking the left/right side of an equation, or use
the Left/Right arrow keys to move across the entire equation. Keyboard movement
follows the paragraph's writing direction: in English/LTR, Right moves forward;
in Hebrew/RTL, Left moves forward. Use Shift+Arrow to select the entire
equation. Backspace and Delete remove an adjacent equation without changing
neighboring text. The normal text Undo/Redo commands restore or reapply the
removal. Double-click the equation to edit its mathematical source.

The editor also handles cancelable `beforeinput` delete events, including
input paths that do not emit a standard desktop keydown. The ordinary browser
editing behavior is preserved when the caret is not adjacent to an equation
or when deleting a wider text selection. Browser-specific operating system
IME and accessibility-device behavior still require manual testing.

## Text draft recovery

Changed drafts for text boxes and sticky notes are stored locally in the
browser, including **brand-new objects that have never been saved to the
lesson**. For existing objects, reopen the same object in the same lesson and
browser profile and choose **Recover saved draft** or **Discard saved draft**.
For brand-new objects, reopen the lesson and use the toolbar's
**Recover unsaved text (N)** button, then **Open draft for review**. Review the
formatting and click **Done** to save the restored object. You can also discard
an unwanted new-object draft. Recovery is always explicit: it never silently
inserts an unsaved object or overwrites an existing one.

If a malformed equation or other invalid formatting prevents a text save, the
editor stays open with the error and the controls **Restore last valid version**
and **Show raw text**. The second control exposes the unparsed text for manual
copying even if structured formatting is temporarily invalid. Save errors do not
automatically close the editor or discard the draft.

Recovery stores only validated text runs and paragraph metadata, plus a plain
raw-text fallback; it never stores editor HTML or uploads text to a server.
Records are scoped to lesson and object IDs and expire after 30 days.
**Cancel** intentionally discards the current draft. For a new text object,
its recovery record is retained until the asynchronous lesson save actually
succeeds, not merely until the save is queued. Navigating away from an
unfinished edit preserves its local recovery record. This is a local
best-effort safety net: it may be unavailable when browser storage is
disabled and does not transfer between devices. Keep regular lesson backups
for important work.

## Reusable snippets

Select objects, open Selection tools, and choose **Save selection as snippet**. Open **Saved snippets** in any lesson to insert a copy at the current view center. Each copy is independent, unlocked, and keeps groups and connections between included objects. Connections to objects outside the selection detach. Insertions support normal undo/redo and become part of lesson backups.

Snippets are stored separately on this device; lesson backups do not contain the saved snippet collection. Use each snippet’s **Export** action and **Import snippet** to move or back up saved snippets. Removing a snippet moves it to recoverable Trash and does not affect copies already inserted into lessons. A snippet supports up to 1,000 objects and 5 MB.

## Keyboard

V select; H pan; P pen; E eraser; L line; R rectangle; O ellipse; T text. Space + drag pans. Ctrl/⌘ + wheel zooms. Ctrl/⌘ Z undo; Shift Z or Y redo; A selects all; C/V copies/pastes objects; D duplicates; S downloads a backup. Delete removes unlocked objects. Arrow keys nudge by 1; Shift + arrow by 10. Escape cancels or exits presentation.

## Storage and limits

Boards stay in IndexedDB in the current browser profile. They are not uploaded to GitHub. Clearing site/browser data can delete them. Export backups regularly. As with any same-origin app, other scripts on this website share browser storage privileges.

This is a personal, device-local application. Google login, live multi-user collaboration, video calls and automatic cross-device cloud synchronization are not included. GitHub Pages provides static hosting, not a private database service. This is independently implemented software, not a pixel-identical or service-compatible copy of iDroo.

A board/backup is limited to 25 MB. Images: 15 MB input, resized to at most 2,200 pixels. PDFs: 30 MB input and up to 30 selected pages per import, subject to the board size limit. Equations and graphs keep their editable source plus raster previews; they remain visible when reopened without loading their libraries. MathJax, JSXGraph and PDF.js load from pinned jsDelivr URLs when needed, so creating/editing those objects requires internet access. No lesson content is sent to those libraries' servers.

## Development and tests

No application server, package installation or build step. Serve the repository root with any static server, such as `python3 -m http.server 8080`, and open `/teaching-board/`.

`tests/index.html` runs pure logic and isolated IndexedDB tests. See `docs/VALIDATION.md` for release validation and `docs/ARCHITECTURE.md` for module responsibilities.

The [Teaching Board regression workflow](https://github.com/philiparad/philiparad.github.io/actions/workflows/teaching-board-tests.yml) runs the Node test suite **and real Chromium, Firefox, and WebKit browser smoke tests** whenever `teaching-board/` changes. Browser tests use the actual static application, real text selection, toolbar formatting, undo/redo, SVG mixed-direction rendering, confirmed A4 numbered-list flow, an IndexedDB → reload → JSON backup → SVG export round-trip, and cursor preservation when switching lists or rebuilding rich-text spans. The suite also verifies pending formatting at a collapsed caret, including Firefox's non-cancelable composition-style input, and composition-history handling.

For local calculator integration, serve a checkout of [fx991ES](https://github.com/philiparad/fx991ES) at `/fx991ES/` on the same origin as the board. The browser workflow checks out the tested revision automatically. To reproduce it locally, serve the repository root over HTTP with that checkout mounted at `/fx991ES/`, then run:

```sh
npm install --no-save --no-package-lock playwright@1.56.1
npx playwright install chromium firefox webkit
TEACHING_BOARD_BROWSER=chromium node teaching-board/browser-tests/smoke.browser.mjs
TEACHING_BOARD_BROWSER=firefox node teaching-board/browser-tests/smoke.browser.mjs
TEACHING_BOARD_BROWSER=webkit node teaching-board/browser-tests/smoke.browser.mjs
TEACHING_BOARD_BROWSER=chromium node teaching-board/browser-tests/visual-parity.browser.mjs
TEACHING_BOARD_BROWSER=firefox node teaching-board/browser-tests/visual-parity.browser.mjs
TEACHING_BOARD_BROWSER=webkit node teaching-board/browser-tests/visual-parity.browser.mjs
node teaching-board/browser-tests/pdf-print.browser.mjs
```

By default, the smoke script expects `http://127.0.0.1:8765/teaching-board/`. Override `TEACHING_BOARD_URL` to use another local origin. The tests use a fresh, isolated browser profile; they do not access lessons in your normal browser. The three-engine smoke suite also checks that the HTML editing overlay can contain the measured SVG text height and preserves paragraph direction.

A separate **pixel-parity suite** compares the actual SVG pixels generated by the board's render cache against independently rendered SVG export across three fixtures: mixed Hebrew/English with an inline equation; a rotated note with numbered paragraphs; and narrow Unicode text with background shapes. Every fixture must render visible pixels and both routes must match exactly. A deliberately hidden-text negative control proves that the test detects a meaningful difference. When visual parity fails, CI uploads a screenshot as a failure artifact.

The visual suite also enforces **nine committed per-engine SHA-256 fingerprints of the actual RGBA pixels**. This independently detects changes shared by both the editor and SVG export, rather than only comparing them with each other. Reference hashes are versioned in `browser-tests/visual-goldens.json`; the documented review and opt-in regeneration procedure is in [Visual goldens](docs/VISUAL_GOLDENS.md). GitHub Actions additionally publishes **temporary inspectable PNG snapshots** for every browser/fixture. Download `teaching-board-visual-chromium`, `teaching-board-visual-firefox`, or `teaching-board-visual-webkit` from the run's Artifacts section (14-day retention), unzip, and open the included offline `<browser>-gallery.html`. Each gallery includes cached/editor, SVG-export, and magenta-highlighted difference images plus hash status. The permanent references are the committed hashes, not the temporary PNG files. These checks do not establish pixel-perfect HTML-to-SVG typography. The HTML height/direction test is a separate geometry check.

The **A4 PDF print regression** runs in Chromium and uses the actual Teaching Board print-document generator. It creates an A4 PDF, then rasterizes the result with independent Poppler tools (`pdfinfo`, `pdftoppm`). Assertions verify portrait A4 page size, the correct number of pages, visible text/objects, no cross-page color bleed, and a selected-page-only PDF that excludes other pages. To run this test locally, install `poppler-utils` and use the last command above. This does **not** yet establish pixel-identical SVG/PDF glyph rasterization or test browser-specific native print dialogs.

Native operating-system IME interaction and broader device/browser coverage remain manual QA tasks.


The folder uses relative URLs and hash routing. It is deployed through the existing repository's GitHub Pages workflow. Existing teaching materials and the homepage are preserved.

### Polar curves
Open **Function graph** and choose **Polar: r(t)**. Enter a radius formula using `t` as the angle in radians, and set the angle minimum and maximum. Negative radii are supported. For example, `2*(1+cos(t))` from 0 to 6.283185307179586 draws a cardioid. Mix polar, parametric and ordinary functions on shared axes (up to eight curves). Select a saved graph and choose **Edit content** to revise its formulas; editable backups and snippets preserve the curve settings.

### Adjustable graph parameters
In the graph editor, choose **+ Add parameter** to define `a`, `b` or `c` with a value and bounds. Use these shared values in any function, parametric or polar formula, for example `a*x^2`. Move the slider or type a value to update the preview. **Insert graph** saves a static graph at that value, with all parameter settings retained for later editing, backups and snippets. Cancel discards changes.

### Parameter animation
Each shared graph parameter has **Play / Pause** controls. Playback previews one parameter at a time, reversing at its bounds. Editing a formula, slider, value or range stops playback; **Insert graph** stops playback and saves the current values. Closing the editor cancels playback. Graphs on the canvas remain static until edited again.

### Text alignment
Select text or sticky notes, then open **Ink & style → Text alignment** to choose Auto, Left, Center or Right. Auto follows the text direction (including Hebrew). The setting also applies to new text and notes. Locked objects are preserved; alignment supports undo, editable backups and image/PDF export through the shared SVG renderer.

### Text emphasis
Select text or sticky notes and open **Ink & style → Text style** for Regular, Bold, Italic or Bold italic. Formatting applies to the whole text object and becomes the default for new text and notes. It is preserved in inline editing, undo/redo, copies, snippets, backups and exports. Locked objects remain unchanged.

### Individual graph curve styles
Each curve in the graph editor has **Line pattern** (Solid, Dotted, Dashed, Long dashed) and **Line thickness** (1–8 px presets). Styles work with ordinary, parametric and polar curves, including parameter playback. Styled curves have matching line samples in the graph legend. Inserted graphs keep these settings when edited, copied, saved as snippets or backed up. Existing graphs default to solid, 3 px lines.

### Selective PDF import
Choose **PDF pages**, select a file, then enter page numbers or ranges (for example **1, 3-5**). Up to 30 unique pages are imported in document order; repeated page numbers are ignored. PDFs with more than 30 pages are supported by selecting a subset. Cancel leaves the lesson unchanged. Imported pages remain locked for annotation, and the entire import is one undoable change.

### PDF page previews
The PDF import dialog shows six page thumbnails at a time. Use **Previous previews / Next previews**, tick the pages you need, or edit the page-range field; both selection methods stay synchronized. **Clear selection** starts an empty selection. Previews are generated only for the displayed group. Cancel leaves the lesson unchanged.

### PDF import layouts
In **Choose PDF pages**, use **Page layout** to choose a Vertical stack, Horizontal row or Two-column grid. Pages keep document order and their aspect ratios. Spacing accounts for mixed page sizes. The new pages start at the current view center; existing objects are preserved. The complete import remains a single undoable change.

### A4 page navigation
Switch **Canvas layout** to **A4 pages**, then use the **Go to A4 page** selector to jump directly to any page. The page indicator follows the page at the center of the view while panning and after reopening a lesson. Page options update after adding, deleting, undoing or redoing pages. Navigation changes the view without adding an undo step.

### Flow overflowing A4 text across pages
In **A4 pages** mode, select one editable text box or sticky note and choose **Flow selected text**. Review the confirmation before applying: the editor divides overflowing text into individually editable objects on consecutive pages and adds pages when necessary. Formatting, mixed Hebrew/English direction, bullet paragraphs and inline equations are retained, and the operation is a single Undo step. The original text object keeps its ID and the resulting pieces remain in JSON backups.

The action does not run silently during export. Use **Check text fit** first to find clipped objects. Flowing is blocked when a continuation would overlap another object, exceed 100 pages, or involve locked, background-locked, grouped, rotated or horizontally out-of-bounds text. **Numbered lists** now continue with the correct ordinal across split pages, including lists that begin at a custom number. Partial list entries do not repeat their numbers on continuation pages. Paragraph layout may change slightly at split boundaries; review printed A4 output before distributing lessons.

### PDF pages as an A4 document
Choose **PDF pages → Page layout → A4 document pages**. Each selected PDF page is proportionally fitted and centered inside a portrait A4 sheet with a 24-pixel margin, then locked for annotation. A new or single empty A4 lesson uses its first sheet; existing A4 documents append after their last page. The view jumps to the first imported sheet. A nonempty infinite canvas must first be explicitly switched to A4. Imports respect the 100-sheet limit and can be undone/redone as one change, including the layout and page count. **Export → Print / Save as PDF** uses the existing one-sheet-per-page A4 print layout.

### Export selected objects or a canvas region
Choose **Export → SVG image / PNG image / Print / Save as PDF**, then choose **Export area**: Entire lesson, Selected objects, Current canvas view, or Custom rectangle. Select objects before opening export; locked selections are included. View export follows the current pan and zoom. A custom rectangle uses canvas coordinates (left, top, width, height) initialized from the current view; it clips objects at its edges. Selection export includes only selected objects with a small margin. Cancel does not change the lesson. Editable backups always contain the complete lesson; whole A4 PDF export still prints one sheet per page.

### Transparent PNG export
Choose **Export → PNG image → PNG background → Transparent**. This removes the canvas paper (including grids, dots and ruling) for the entire lesson, selected objects, current view or custom rectangle. The downloaded PNG retains object opacity and transparent space around drawings. Object fills and backgrounds embedded in imported images/PDF pages remain. **Board paper** is the default; SVG, PDF and editable backups retain their existing behavior.

### Export padding and PNG resolution
The export dialog offers **Padding (canvas units)** from 0 to 1,000 for whole-lesson and selected-object images, and single-page PDF exports. Current-view/custom-rectangle exports keep their exact crop; whole A4 PDFs keep their page layout. For PNG, select **PNG resolution → 1× / 2× / 3× / 4×** and see the resulting pixel dimensions before exporting. Large images are proportionally reduced to stay within 8,000 pixels per side and 24 megapixels. Defaults remain 30 units of padding and 2× PNG resolution. Transparent PNG export supports these controls.

### Export selected A4 pages
In an A4 lesson choose **Export → Print / Save as PDF → Export area → Selected A4 pages**. Enter page numbers and increasing ranges such as **1, 3-5**. Duplicates are removed and pages print in document order, one portrait A4 sheet per selected page. The dialog shows the selected count and rejects empty or out-of-range selections. **Entire lesson** still prints every A4 page. Selection affects only the export; the lesson and undo history are unchanged.

### Recovery snapshots
Open **Selection tools and lesson timer → Recovery** to **Create snapshot** or view this lesson's **Recovery snapshots**. The dashboard also has **Recovery snapshots** for all lessons, including lessons in Trash. Snapshots capture the complete editable lesson (images, graphs, A4 pages and viewport). Automatic snapshots are considered on opening a nonempty lesson and after successful saves, at most once every five minutes when content changes; there is no background timer when idle. Up to five recent versions are retained per lesson, within 50 MB, with oldest versions replaced as newer snapshots are saved. Manual snapshots can be created at any time. **Restore as new lesson** preserves the original and creates a separate recovered copy. Snapshot storage is independent of normal saves; a snapshot failure does not roll back a saved lesson. Snapshots stay in this browser on this device and are lost when site data is cleared. Continue using editable backups for durable or cross-device copies.

Graph examples: open Function graph, expand Graph examples, choose a starter and click Load example. The example replaces the dialog's curves, shared parameters and bounds; edit it before inserting. Cancel preserves an existing graph. Eight starters cover algebra, trigonometry, adjustable parameters, parametric and polar curves.

Function domains: each y = f(x) curve has optional Domain minimum x and Domain maximum x fields. Leave either blank for no bound on that side. These restrict the function independently of the shared axis window; the legend records the restriction. Parametric/polar curves retain their separate t bounds.

Piecewise functions: select Piecewise function as a curve type. Add up to eight branches with separate expressions and x bounds. Branches share the curve color and style and may use shared parameters. Blank bounds are unbounded; gaps are allowed and overlapping intervals are rejected. By default, each branch includes its lower bound and excludes its upper bound. Endpoint controls can change either choice.

Endpoint controls: choose Open (excluded) or Closed (included) at each finite function or branch bound. Hollow/filled markers and inequality legends reflect the choice. Undefined or offscreen endpoint values have no marker; unbounded sides have no endpoint. Adjacent piecewise branches cannot both include their shared boundary.

Named functions: in the graph editor, add definitions such as f(x) = x^2 and g(x) = f(x+1). Use them in ordinary, piecewise, parametric and polar curves. Definitions use x and shared parameters; curve calls may use x or t. Names are unique lowercase letters; built-in names are reserved. Missing references, cycles and excessive expansion are rejected. Definitions remain editable in saved lessons and backups and appear in the graph legend.

## TXT-065 — Font fallback parity across text and exports

A shared, local font stack is now used for HTML text editing, Canvas text
measurements, SVG drawing, and exported/printed SVG text: Arial first for
backward compatibility, then Noto Sans Hebrew, Noto Sans, DejaVu Sans, and
generic sans-serif. Existing text objects and JSON backups require no data
migration. No external web-font download is required. Exact glyph appearance
can vary between operating systems because installed fonts differ.

## TXT-066 — Stable automatic text direction across wrapped lines

When a paragraph mixes Hebrew, Arabic, English, numbers, and equations,
automatic direction is determined by the first strong text character
of the **whole paragraph**, not recalculated for each displayed line.
A paragraph beginning in Hebrew remains RTL on later English-only lines,
and an English-leading paragraph remains LTR when later lines contain
Hebrew. Explicit LTR/RTL paragraph settings retain priority. This
applies to the SVG canvas and exported/printed SVG; existing lessons and
editable backups do not need migration.

## TXT-067 — Mixed bold/italic formatting in legacy text boxes

Existing text objects may have a global `textStyle` of `bold`, `italic`, or
`bold-italic` while their rich-text runs explicitly disable either style.
Every editable text span now sets both its own font weight and font style,
including the normal (`400`) and non-italic (`normal`) states. This keeps
its appearance and saved formatting consistent when unbolding/unitalicizing
part of an older styled paragraph, across Hebrew/English text, numbered lists,
and repeated edit/save cycles. Board drawing, SVG export, and editable backup
formats are unchanged; no data migration is required.

## TXT-068 — Unicode-aware automatic direction for math and multilingual text

Automatic direction now follows the first **strong Unicode letter** instead
of only looking for Latin, Hebrew, or Arabic. Mathematical Greek letters
(`α`, `β`, `Δ`), Cyrillic, and other LTR scripts correctly establish LTR
flow even if Hebrew appears later. Hebrew, Arabic, Syriac, and other supported
RTL letters continue to establish RTL flow. Equation images, digits and
punctuation are neutral. SVG token direction and text anchoring use the same
logic as paragraph direction. Explicit RTL/LTR settings remain authoritative.
No changes to saved board data or JSON backups are needed.

## TXT-069 — Preserve text direction across A4 continuations

Flowing a long text box across A4 pages can split one logical paragraph
between pages. Previously, a continuation that started with English words
could flip an originally Hebrew-first paragraph into LTR (and vice versa).
The flow planner now resolves the **original paragraph's** automatic direction
once for each continuation, so all fragments keep its logical layout.
Explicit RTL/LTR settings and genuinely new paragraphs keep their own
metadata. This does not modify the original board during preview, does not
repeat bullets or numbering, and preserves editable text, undo, and JSON
backup compatibility without migration.

## TXT-070 — Revalidate A4 text-flow collisions before confirmation applies

The **Flow selected text** preview still checks destination pages before asking
for confirmation. The action now checks them **again immediately before it
changes the board**, because another object can move into a continuation page
(or be inserted) while the confirmation dialog is open. If the destination
became occupied, the action rejects the stale plan and leaves the original
text, page count, and unrelated objects untouched. Changes elsewhere on the
board are permitted. The existing optional `checkOverlaps: false` planning
mode retains its previous behavior. Last-minute object-count limits are also
rechecked. Successful flow remains one undoable action; no backup migration
or new data fields are required.

## Movable calculator while teaching (November 2026)

The calculator in **Teaching Board** is now a **floating, non-modal window**.
Drag its gray header with a mouse, touch, or pen to reposition it; use the
arrow keys while the header is focused for accessible movement (Shift+arrow
moves farther). The window is kept inside the viewport on drag and resize,
and remembers its position when closed and reopened in the same lesson.
While the calculator is visible, the main canvas and its toolbar remain
fully interactive. The **Send Ans to Board** action inserts an editable text
object and leaves the calculator open, ready for another result. Close it
using ×, Escape while its controls have keyboard focus, or the calculator
toolbar button. Navigation to another lesson still cleans up the iframe.

## TXT-071 — Non-overlapping calculator answers

With the calculator kept open, repeated **Send Ans to Board** actions no longer
automatically stack on top of one another. The first result is still centered
in the visible teaching board. Later results are placed in the nearest clear
visible position (usually below or above), avoiding existing objects when
possible. This works at different canvas zoom levels, does not alter any
existing object, and preserves editable text, undo/redo, exports, and backups.
If there is no usable empty space on screen, the historical centered placement
is retained rather than sending an answer offscreen.

## TXT-072 — A4-safe calculator answer placement

Calculator answers on an A4 lesson now fit completely within a printable
sheet, even when the visible viewport is wider than the page or its center
falls in the gap between pages. The planner tries the closest visible page,
then other available page areas, avoiding existing objects. When zoomed in,
it may use a clear part of the current page beyond the visible subregion.
If all pages are occupied or no page can fit the entire text box, the
calculator shows an explanatory error and does **not** insert a clipped or
overlapping answer. The calculator remains open; the original infinite-canvas
placement algorithm is unchanged. Lesson data and backup formats are unchanged.

## TXT-073 — Remember calculator position between lessons

The floating calculator now remembers the last position chosen by dragging
its header or using its keyboard arrow controls. The position is stored
**locally on this device**, independent of the lesson, and restored after
switching lessons or refreshing the Teaching Board. Proportional coordinates
adapt to desktop, phone, and tablet viewport changes while keeping the window
within the screen. Invalid or inaccessible browser storage is ignored safely.

Opening or closing at the default position does not save a preference. The
setting stores only the location of the calculator window, **not** board data,
calculator values, or student information. Existing lessons and editable
backups need no migration.

## TXT-074 — Reset floating calculator window location

A compact **Reset calculator position** control (↺) in the calculator
header returns the floating window to its default location and clears the
saved position preference. The control works while the calculator is open:
it does not close/reload the calculator, discard its expression, insert a
new answer, or modify lesson data. Subsequent openings start from the default
location until the user drags the window or moves it with the arrow keys again.
The reset button fits the responsive mobile title bar and has an accessible
label. If browser local storage is disabled, the current window still resets.


## VARTABLE — Interactive function investigation table (#95–#99)

Choose **Variation table** (grid/chart icon) beside the ordinary Table tool.
In the Hebrew dialog choose **extrema**, **inflection**, or **combined**,
enter x coordinates of derivative zeros, excluded domain points, and
points where f' or f'' is undefined even though f exists. The tool sorts
breakpoints and inserts editable intermediate test-point columns.
Closed/open domain bounds can also be supplied.

- Optionally enter f(x), f'(x), f''(x) using the existing safe mathematical
  expression parser, e.g. 2*x^2-3*x (explicit multiplication).
- Use **Build / update columns** to refresh the intervals, then edit their
  test values and derivative signs. A test value must be strictly inside its
  interval. Invalid values and points marked as both zero and undefined for
  the same derivative must be corrected before saving.
- In Extrema mode the second-derivative fields and sign column are hidden and
  do not create breakpoints. Student mode never reveals automatically computed signs.
  Check mode evaluates supplied derivative expressions at sample points and
  indicates correct/incorrect manually selected signs.
- Double-click a table or select **Edit variation table** from its context menu
  to set which signs, arrows and conclusions appear.
- The dialog no longer lets you add a graph link or exact function-value
  labels. Existing links and exact labels are preserved when an older table
  is edited and saved. For an already linked table, Shift+click an
  intermediate interval to mark its test value on the linked graph.
- Items support normal canvas transforms, cloning, history, editable backups
  and SVG/PNG/PDF export; source stays in version-one board format.

**Mathematical limitation:** Numerical sampling is not a proof of the sign
throughout an interval. Interior extrema require the appropriate sign change
at a defined point; an included domain endpoint may have a one-sided
extremum. Inflection requires a second-derivative sign change and an explicit
continuity assumption. Excluded points cannot be extrema or inflection.
