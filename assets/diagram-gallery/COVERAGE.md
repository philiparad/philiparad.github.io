# Gallery Style for the nine student question banks

Uses the Educational Diagram Design 1.3.0 gallery visual profile: dotted paper, Geist typography, muted ink and coral emphasis. The Complexity overview is an SVG generated with the EDD matrix renderer. The existing SVGs in the other banks were restyled rather than reconstructed so data, topology, trace arrows, labels, question/solution placement and accessibility descriptions remain intact. The bank questions, code, and solution text are unchanged.

- [Upstream visual reference](https://cathrynlavery.github.io/diagram-design/)
- [Educational Diagram Design](https://github.com/philiparad/Educational-Diagram-Design)
- [License and font notices](LICENSES.txt)

Coverage: Complexity, Recursion, Queue, Linked List, Binary Tree, Classes & Objects, Arrays, Matrices, and Strings. Some banks embed the shared profile for offline use. The Strings index diagram uses the shared Gallery colors and type styles with its labels and geometry unchanged. Classes & Objects uses static Gallery colors without loading a diagram runtime.

New educational visuals in these banks must also use Gallery Style. Keep the shared or embedded stylesheet and `data-edd-style="gallery"` marker. Do not apply this to UI icons or MathJax math glyphs. The existing release checker verifies coverage alongside diagram presence and A4 print; this is not a substitute for independently checking the content or visual legibility.

Classes and Objects content fingerprints are regenerated for records whose SVG bytes changed. Questions and solutions retain their existing wording and code.

## V2 runtime transition

The nine bank pages already ship the SVG and CSS they render. None loads a V1.3.0 diagram runtime, so no redirect or script replacement is needed for these banks. Their student URLs and existing diagrams are unchanged. The stable Gallery stylesheet name remains `banks-v1.css`; it does not identify a JavaScript dependency.

The [Activity UML companion](../../computers/Classes_and_Objects/edd-pilot/index.html) now uses the pinned V2.0.0-alpha.14 bundle through the existing `edu-diagram` interface. Its [legacy version](../../computers/Classes_and_Objects/edd-pilot/legacy.html) and original script remain available. The same class name, fields and methods were verified at 320, 390 and 1366 pixels, with fit/readable/zoom, exports and one-page A4 print tested locally. This does not promote the prerelease to a stable version or claim that existing static bank diagrams have been converted to native V2 components.

Start new work from the [V2 CS Starter](https://philiparad.github.io/Educational-Diagram-Design/examples/cs-project-starter.html). If an existing static diagram is intentionally redesigned, validate its data against the exercise and compare solution visibility, mobile, print and exports before replacing it.
