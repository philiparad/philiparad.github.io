# Gallery Style for the six student question banks

Uses the Educational Diagram Design 1.3.0 gallery visual profile: dotted paper, Geist typography, muted ink and coral emphasis. The Complexity overview is an SVG generated with the EDD matrix renderer. The existing SVGs in the other banks were restyled rather than reconstructed so data, topology, trace arrows, labels, question/solution placement and accessibility descriptions remain intact. The bank questions, code, and solution text are unchanged.

- [Upstream visual reference](https://cathrynlavery.github.io/diagram-design/)
- [Educational Diagram Design](https://github.com/philiparad/Educational-Diagram-Design)
- [License and font notices](LICENSES.txt)

New educational visuals in these banks must also use Gallery Style. Keep the shared stylesheet and `data-edd-style="gallery"` marker. Do not apply this to UI icons or MathJax math glyphs. The existing release checker verifies coverage alongside diagram presence and A4 print; this is not a substitute for independently checking the content or visual legibility.

Classes and Objects content fingerprints are regenerated for records whose SVG bytes changed. Questions and solutions retain their existing wording and code.
