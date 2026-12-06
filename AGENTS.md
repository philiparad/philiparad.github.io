# Teaching document diagrams

Applies to educational HTML in `math/` and `computers/`. Follow the [Educational Diagram Design integration guide](https://github.com/philiparad/Educational-Diagram-Design/blob/main/docs/Educational_Diagram_Design_Guidelines.md) alongside the existing authoring and release guidelines.

- Use Educational Diagram Design for new and revised supported conceptual and structural diagrams, with a pinned tested bundle or a byte-matched local copy. Keep JSXGraph for mathematical plots and interactive geometry, and MathJax for notation. Do not bulk replace existing working diagrams.
- Add `<meta name="edu-diagram-policy" content="v1">` and mark required figures with `data-edu-diagram-required`. Use `data-edu-diagram-exception="specific reason"` on a figure for an unsupported structure, a preserved approved SVG or another justified renderer. Keep source data with the diagram.
- Before publishing, run Educational-HTML-QA for applicable diagrams. Independently check correctness against the question, accessible labels, Hebrew/C# reading order, small screens, and actual A4 print output. If the pinned component cannot preserve correctness or readability, keep the verified diagram instead.
