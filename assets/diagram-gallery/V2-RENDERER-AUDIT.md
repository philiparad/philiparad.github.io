# EDD V2 renderer audit: CS question banks
Baseline: [b7c2d906](https://github.com/philiparad/philiparad.github.io/commit/b7c2d90646f31195b180432e9d435235ec20999e). Renderer: Educational Diagram Design V2.0.0-alpha.14, [pinned source](https://github.com/philiparad/Educational-Diagram-Design/tree/f784b6a7017cd1eb5296f07a891796f694318792). Scope: the nine public CS portal banks.

Applying V2 colors and frames is not proof of native generation. The exact baseline source contains no live `edu-visual` or `edu-diagram` components in these banks; five figures use static exports derived from native V2, and Classes Q146 uses a custom association in a V2 frame. This batch adds verified V2 static exports or native diagram parts while retaining existing accessible narrow-screen renditions. Static exports are deliberately loaded without a browser renderer or CDN.

| Bank | Figure occurrences audited | With verified V2-native output after this batch | Custom V2 | Existing drawings still retained |
|---|---:|---:|---:|---:|
| Arrays | 71 | 71 | 0 | 0 |
| Strings | 1 | 1 | 0 | 0 |
| Matrices | 222 | 1 | 0 | 221 |
| Classes & Objects | 252 | 0 | 1 | 251 |
| Queue | 88 | 88 | 0 | 0 |
| Linked List | 266 | 266 | 0 | 0 |
| Binary Tree | 114 | 74 | 0 | 40 |
| Recursion | 115 | 57 | 0 | 58 |
| Complexity | 13 | 1 | 0 | 12 |
| **Total** | **1,142** | **559** | **1** | **582** |

Occurrences include repeated examples, not duplicate storage or print clones; Counts include the Strings indexing figure and Complexity overview. Accessible mobile layouts are alternate presentations, not extra figures.

- Arrays and Queue use V2-rendered cells with their original compact layouts, labels, and trace scaffolding. Queue retains authored links/arrows and annotations in composite figures. Linked List uses pinned native linked / linked-graph output with compact geometry preserving references and nulls.
- Binary Tree uses independent bank/upstream models, compares labeled child paths with the source, and holds back unsupported or narrow/export-unreadable candidates. Recursion safely migrates 35 array figures, 13 call trees, and nine solved trace tables, not unfilled question prompts.
- Matrices MAT-122 has the same 12-versus-18 comparison in a V2 bar chart. The Complexity overview uses a V2 trace table preserving the n and n² rows. Existing game states, illustrative matrices and interaction logic remain unchanged.
- Remaining figures are not certified native. Classes include non-inheritance links, states and composite figures. Matrices include semantic grids and interactive game boards. Remaining trees, recursion and complexity figures require matched input/answer-separation evidence or a renderer capable of retaining authored semantics and geometry. Do not call these native just because the V2 palette applies.
