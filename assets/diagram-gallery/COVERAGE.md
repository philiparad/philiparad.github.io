# Gallery Style for the nine student question banks

Uses the Educational Diagram Design 1.3.0 gallery visual profile: dotted paper, Geist typography, muted ink and coral emphasis. The Complexity overview is an SVG generated with the EDD matrix renderer. The existing SVGs in the other banks were restyled rather than reconstructed so data, topology, trace arrows, labels, question/solution placement and accessibility descriptions remain intact. The bank questions, code, and solution text are unchanged.

- [Upstream visual reference](https://cathrynlavery.github.io/diagram-design/)
- [Educational Diagram Design](https://github.com/philiparad/Educational-Diagram-Design)
- [License and font notices](LICENSES.txt)

Coverage: Complexity, Recursion, Queue, Linked List, Binary Tree, Classes & Objects, Arrays, Matrices, and Strings. Some banks embed the shared profile for offline use. The Strings index diagram uses the shared Gallery colors and type styles with its labels and geometry unchanged. Classes & Objects uses static Gallery colors without loading the V2 runtime.

New educational visuals in these banks must also use Gallery Style. Keep the shared or embedded stylesheet and `data-edd-style="gallery"` marker. Do not apply this to UI icons or MathJax math glyphs. The existing release checker verifies coverage alongside diagram presence and A4 print; this is not a substitute for independently checking the content or visual legibility.

Classes and Objects content fingerprints are regenerated for records whose SVG bytes changed. Questions and solutions retain their existing wording and code.

The production profile stays pinned to V1.3.0 after [EDD PR #3](https://github.com/philiparad/Educational-Diagram-Design/pull/3). Experimental components remain opt-in outside the question banks.
