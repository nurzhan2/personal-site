# Third-party components

Nothing third-party is shipped to visitors: no frameworks, fonts, icon sets or CDNs. Icons are simple inline SVG paths drawn for this site; fonts are the visitor's system fonts.

Development tools only (`devDependencies`, never uploaded to hosting):

| Tool | Use | Licence |
|---|---|---|
| ESLint, @eslint/js, globals | JS linting | MIT |
| html-validate | HTML validation | MIT |
| linkinator | broken-link check | MIT |
| Playwright | end-to-end browser tests | Apache-2.0 |
| @axe-core/playwright (axe-core) | accessibility scan | MPL-2.0 |
| Lighthouse (run with npx) | performance/a11y audit | Apache-2.0 |
| @mermaid-js/mermaid-cli (run with npx) | render UML diagrams | MIT |

The first prototype was generated with bolt.new (StackBlitz) from my own prompt; that code was then rewritten and is part of this repository under MIT.
