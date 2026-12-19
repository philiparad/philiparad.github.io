# EDD V2 renderer audit: CS question banks

Scope: the nine public CS banks linked from the portal, including the Strings indexing and Complexity overview examples. Renderer: Educational Diagram Design V2.0.0-alpha.14, [pinned source](https://github.com/philiparad/Educational-Diagram-Design/tree/f784b6a7017cd1eb5296f07a891796f694318792).

The V2 palette and a V2 frame are not evidence of generation. The [baseline](https://github.com/philiparad/philiparad.github.io/commit/b7c2d90646f31195b180432e9d435235ec20999e) had five native-derived static exports and one custom association (Classes Q146). This migration uses pinned static exports and composites containing genuine V2 geometry. The bank pages do not require a browser renderer or a CDN to display the new SVGs. Accessible narrow-screen, high-contrast, and print alternatives remain where needed. They do not count as separate figures or as additional V2 outputs.

| Bank | Occurrences | Contains native-derived V2 output | Custom V2 | Authored remainder |
|---|---:|---:|---:|---:|
| Arrays | 71 | 71 | 0 | 0 |
| Strings | 1 | 1 | 0 | 0 |
| Matrices | 222 | 209 | 0 | 13 |
| Classes & Objects | 252 | 30 | 1 | 221 |
| Queue | 88 | 88 | 0 | 0 |
| Linked List | 266 | 266 | 0 | 0 |
| Binary Tree | 114 | 86 | 0 | 28 |
| Recursion | 115 | 115 | 0 | 0 |
| Complexity | 13 | 13 | 0 | 0 |
| **Total** | **1,142** | **879** | **1** | **262** |

Repeated uses of the same figure count as occurrences; print clones do not. V2 worksheets, trace tables and linked/tree SVGs were fit to bank layouts. In composites, source-specific links, arrows, labels, highlights, or page geometry remain where needed to preserve meaning. For example, the Matrices spiral retains its independently walked arrows, and Classes Q154 retains its exact association with native V2 panels. Source question data, solution text and code, input blanks, reveal behavior, and student paths are not changed. Existing solutions are not promoted to question-side diagrams.

## Remainder

- **Classes & Objects (221):** includes typed UML relationships with multiplicities, roles and ownership; object/reference graphs with aliases, shared objects or null; and compound or state illustrations. A single native class box does not verify a whole relationship diagram. Finish migrations against independent C# or prompt models, with exact label, edge and endpoint comparison.
- **Binary Tree (28):** affected diagrams lack an exact independently established model. A transformation rule or a partial path does not determine an original tree. Obtain the corresponding source or separately reconstruct the intended topology before replacing it.
- **Matrices (13):** 11 authored composite chess/Reversi boards and two interactive demo boards require V2 support for cell glyphs, state updates and print behavior. The 207 migrated static grids retain accessible HTML for print and forced colors.
- **Classes Q146:** the existing custom V2 association is counted separately, not a native library export.

The release workflow checks automatic illustration and A4 behavior, not independent review decisions. Check the exact pull-request revision before reporting a pass. Do not treat adopting the V2 visual profile, or running automated captures, as 100% migration.
