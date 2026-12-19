# EDD V2 renderer audit: CS question banks

Scope: the nine public CS banks linked from the portal, including the Strings indexing and Complexity overview examples. Renderer: Educational Diagram Design V2.0.0-alpha.14, [pinned source](https://github.com/philiparad/Educational-Diagram-Design/tree/f784b6a7017cd1eb5296f07a891796f694318792).

The V2 palette and a V2 frame are not evidence of generation. The [baseline](https://github.com/philiparad/philiparad.github.io/commit/b7c2d90646f31195b180432e9d435235ec20999e) had five native-derived static exports and one custom association (Classes Q146). This migration uses pinned static exports and composites containing genuine V2 geometry. The bank pages do not require a browser renderer or a CDN to display the new SVGs. Accessible narrow-screen, high-contrast, and print alternatives remain where needed. They do not count as separate figures or as additional V2 outputs.

| Bank | Occurrences | Contains native-derived V2 output | Custom V2 | Authored remainder |
|---|---:|---:|---:|---:|
| Arrays | 71 | 71 | 0 | 0 |
| Strings | 1 | 1 | 0 | 0 |
| Matrices | 222 | 222 | 0 | 0 |
| Classes & Objects | 252 | 68 | 1 | 183 |
| Queue | 88 | 88 | 0 | 0 |
| Linked List | 266 | 266 | 0 | 0 |
| Binary Tree | 114 | 99 | 0 | 15 |
| Recursion | 115 | 115 | 0 | 0 |
| Complexity | 13 | 13 | 0 | 0 |
| **Total** | **1,142** | **943** | **1** | **198** |

Repeated uses of the same figure count as occurrences; print clones do not. V2 worksheets, trace tables and linked/tree SVGs were fit to bank layouts. In composites, source-specific links, arrows, labels, highlights, or page geometry remain where needed to preserve meaning. For example, the Matrices spiral retains its independently walked arrows, and Classes Q154 retains its exact association with native V2 panels. Source question data, solution text and code, input blanks, reveal behavior, and student paths are not changed. In Classes & Objects, the additional 22 solution graphics and six prompt graphics were verified separately; the prompt trace worksheets retain all 32 original unknown placeholders. Existing solutions are not promoted to question-side diagrams.

## Classes verification pilot

Ten existing solution placements were migrated without changing questions, blanks, solution text, code, or source records. Q40, Q46, and Q53 use an isolated typed adapter on the pinned V2 frame. Its arrows come from exact directed model data for null slots, aliases, a distinct copy, and a shared object. These are generated adapters, not stock V2 relationship components. The other seven use native V2 panels with their authored edges or state layout preserved. Desktop and narrow variants retain the same labels, accessibility descriptions and graph roles. All 12 focused browser reveal tests passed on the final three generated diagrams, with their A4 footprints and existing question/solution/combined page counts unchanged.

## Remainder

- **Classes & Objects (183):** includes typed UML relationships with multiplicities, roles and ownership; object/reference graphs with aliases, shared objects or null; and compound or state illustrations. A single native class box does not verify a whole relationship diagram. Finish migrations against independent C# or prompt models, with exact label, edge and endpoint comparison. Of the 183, 178 are solution-side. Five are question-side (two initial object/constraint diagrams and three route/interval/dimension sketches). The release did not add unsupported associations or infer missing source states from the figures under review.
- **Binary Tree (15):** the remaining placements lack an exact independently established model. A transformation rule or a partial path does not uniquely determine a before-tree, and an authorized local adaptation is not necessarily an exact match to the original exam. Retain these diagrams until the precise model is independently verified.

## Binary Tree source-verification batch

Compared 13 placements against original exercise evidence, independent written constructors or published worked examples, preserving ordered path values, placement, and labels. Twelve match the deployed geometry. For Q194 (Wrap), the original source puts 4 and 1 under the node 6, at LRL and LRR; the visible diagram, model, accessible description and mobile fallback now agree. Question and solution text, code, and verified return are unchanged. There were 297 fixture checks across 320, 390 and 1366 px; question-only, solution-only and combined A4 prints retained 216, 213 and 276 pages and the original diagram placements. No original source scans are shipped.
- **Matrices:** all 222 contain V2 output. Composite chess/Reversi boards retain their original glyphs, marked cells and semantics on V2 cells. Two interactive tables show V2 screen output for the exact existing selectable states; event handlers, focus, and state changes remain authored and unchanged. HTML fallback remains for high contrast, print, and any state outside the verified models.
- **Classes Q146:** the existing custom V2 association is counted separately, not a native library export.

The release workflow checks automatic illustration and A4 behavior, not independent review decisions. Check the exact pull-request revision before reporting a pass. Do not treat adopting the V2 visual profile, or running automated captures, as 100% migration.
