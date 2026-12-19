# Gallery Style for the nine student question banks

Uses the Educational Diagram Design 1.3.0 gallery visual profile: dotted paper, Geist typography, muted ink and coral emphasis. The Complexity overview is an SVG generated with the EDD matrix renderer. The existing SVGs in the other banks were restyled rather than reconstructed so data, topology, trace arrows, labels, question/solution placement and accessibility descriptions remain intact. The bank questions, code, and solution text are unchanged.

- [Upstream visual reference](https://cathrynlavery.github.io/diagram-design/)
- [Educational Diagram Design](https://github.com/philiparad/Educational-Diagram-Design)
- [License and font notices](LICENSES.txt)

Coverage: Complexity, Recursion, Queue, Linked List, Binary Tree, Classes & Objects, Arrays, Matrices, and Strings. Some banks embed the shared profile for offline use. The Strings index diagram uses the shared Gallery colors and type styles with its labels and geometry unchanged. Classes & Objects uses static Gallery colors without loading a diagram runtime.

New educational visuals in these banks must also use Gallery Style. Keep the shared or embedded stylesheet and `data-edd-style="gallery"` marker. Do not apply this to UI icons or MathJax math glyphs. The existing release checker verifies coverage alongside diagram presence and A4 print; this is not a substitute for independently checking the content or visual legibility.

Classes and Objects content fingerprints are regenerated for records whose SVG bytes changed. Questions and solutions retain their existing wording and code.

## V2 runtime transition

The nine bank pages already ship the SVG and CSS they render. None loads a V1.3.0 diagram runtime, so no redirect or script replacement is needed for these banks. The student URLs are unchanged; newer static V2 outputs are tracked below. The stable Gallery stylesheet name remains `banks-v1.css`; it does not identify a JavaScript dependency.

The [Activity UML companion](../../computers/Classes_and_Objects/edd-pilot/index.html) now uses the pinned V2.0.0-alpha.14 bundle through the existing `edu-diagram` interface. Its [legacy version](../../computers/Classes_and_Objects/edd-pilot/legacy.html) and original script remain available. The same class name, fields and methods were verified at 320, 390 and 1366 pixels, with fit/readable/zoom, exports and one-page A4 print tested locally. This does not promote the prerelease to a stable version or claim that existing static bank diagrams have been converted to native V2 components.

Start new work from the [V2 CS Starter](https://philiparad.github.io/Educational-Diagram-Design/examples/cs-project-starter.html). If an existing static diagram is intentionally redesigned, validate its data against the exercise and compare solution visibility, mobile, print and exports before replacing it.

## V2 gallery profile and original rollout

All nine CS bank documents load the V2.0.0-alpha.14 visual profile
(`banks-v2.css`). Its colors and dotted paper derive from the pinned V2
[visual tokens](https://github.com/philiparad/Educational-Diagram-Design/blob/f784b6a7017cd1eb5296f07a891796f694318792/src/visual-foundation.js)
and [renderer](https://github.com/philiparad/Educational-Diagram-Design/blob/f784b6a7017cd1eb5296f07a891796f694318792/src/visual-renderer.js).
The V2 stylesheet changes presentation only; renderer-generated outputs are tracked separately. The following examples describe the original styling rollout.
The base stylesheet still provides existing fonts and figure compatibility;
there is no additional browser renderer, no extra CDN, and no old runtime
loaded by the banks.

- **Native-derived SVGs:** Queue Q-0001 uses the pinned native queue nodes for
  its given state and retains the four operation prompts and blank answers.
  Strings uses the native indexed-array nodes in a compact V2 artboard for
  the existing C/O/D/E example. Three short Binary Tree examples (even levels, level maximum and genetic tree) use native V2 trees and keep their ASCII mobile paths. These examples remain static.
- **Custom V2 SVG:** Classes & Objects Q146 uses V2 Gallery framing while
  keeping the optional Car-to-Employee association. The pinned UML renderer
  supports inheritance, not that association; the new arrow does not imply
  inheritance. Both embedded copies of this solution SVG agree.
- **Other embedded figures:** Preserve the authored geometry, semantic colors
  where not assigned an existing Gallery paint role, captions, SVG labels,
  DOM placement, accessible mobile alternatives and print behavior. Apply the
  V2 paint roles to retained drawings and use V2 framing and colors for
  semantic HTML grids, trace tables and the Matrices bar figure. These are not
  described as native V2 redraws. In particular, do not turn blank trace inputs
  into computed solutions; preserve shared references, sparse positions, game
  board states and all sourced example data.
- **Scope:** Exactly the nine banks linked by the CS portal. Original exercise
  provenance references and UI icons are not diagram inputs. No embedded
  source-scan or educational raster figures were found in this set.

See the [exact V2 renderer audit and bank counts](V2-RENDERER-AUDIT.md) for the larger conversion pass and remaining authored exceptions. An earlier bullet's named examples describe the initial styling rollout, not the current native-output coverage.
