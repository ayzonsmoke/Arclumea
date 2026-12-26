# Arclumea

**[Open Arclumea →](https://ayzonsmoke.github.io/Arclumea/)**

A local STEM toolkit for exploring a model, trying a question and checking your reasoning.

Open **Arclumea.html** in a full browser. There is no account, network request or server. Use the search box (shortcut /) or choose a subject. Bookmark a card to add it to Saved. Bookmarks, theme, calculation history and practice scores are kept in local browser storage when available. Moving the file, clearing browser data or using private browsing can lose that state. No sync.

## Try a lesson

1. In Spring lab choose Mixed. Set both constants to 200 N/m and the load to 20 N.
2. The parallel section extends 0.05 m, the single spring 0.10 m. The system extends 0.15 m.
3. Choose Practise. Try a new load, then check the worked solution. Worksheet opens the print dialogue for six questions with writing space and a separate worked answer page. Choose A4 and Save as PDF in Chrome.

## Tools

- Mathematics — scientific and graphing calculators, numerical calculus, vectors, unit circle, quadratics and statistics.
- Physics — ideal springs, level-ground projectiles, blocks on a slope and one-dimensional collisions.
- Chemistry — molecular geometry, moles, isotopes and ideal gases.
- Biology — single-gene inheritance with complete dominance.
- Computer science — adjacent comparisons in bubble sort.
- Economics — a linear supply and demand model.

The calculator supports +, −, *, /, ^, !, parentheses, implicit multiplication, pi, e, sin, cos, tan, asin, acos, atan, ln, log, sqrt, cbrt, exp, abs, floor and ceil. Use brackets around function arguments and explicit parentheses for grouped denominators. For example, 1/(2x). The graph accepts x as its independent variable. Its default angle mode is radians, while the scientific calculator starts in degrees.

Graphs sample points. Very steep, oscillatory or discontinuous functions can be misleading. Visible root estimates can miss repeated or closely spaced zeros. Tangents use finite differences and the signed integral compares two composite Simpson estimates. Use smooth, continuous functions on finite intervals. These checks cannot establish continuity or convergence. Floating-point results are approximate. Diagrams are illustrative. This is independent revision material, not a complete syllabus or an exam-board product.

## Local development

Use Node 22+ and run node build.cjs to assemble template.html, the styles and local scripts into Arclumea.html. Edit the sources, then rebuild. No production dependencies. The package is private. The website entry point is index.html. The build writes the same HTML to both files. Commit both after rebuilding.

Run node test.cjs for numerical tests. To run the browser checks, install the development dependency with npm install, have Chrome installed, then run npm run verify. check.cjs checks four viewport widths. flows.cjs covers interactions with networking disabled. Set CAPTURE=1 for diagnostic screenshots. Manual iPad Safari testing is still needed.

Reuse the calculation module locally from Node:

```js
const { compile, flight, springs } = require('./core.js')
console.log(compile('2x^2 + 1')(3)) // 19
console.log(flight(25, 45, 9.81).r) // range in metres
console.log(springs(200, 200, 2)) // mixed, N/m
```

The spring mode is 0 for series, 1 for parallel and 2 for a single first spring in series with two parallel second springs. Flight angles are degrees. The numerical helpers assume physically valid inputs. The UI enforces its parameter limits.

To embed a single tool in a local HTML project, put the standalone file beside your page and use an iframe with a tool fragment, for example:

```html
<iframe src="Arclumea.html#spring" title="Spring lab" width="100%" height="900"></iframe>
```

Tool IDs and subject assignments are in app.js. To add a tool, register its entry, add a thumbnail in art.js, implement the interaction, add a question generator in practice.js and test the model and its edge cases.

## Design references

- [PhET simulation principles](https://phet.colorado.edu/en/about)
- [Desmos graphing calculator introduction](https://help.desmos.com/hc/en-us/articles/4406040715149-Getting-Started-Desmos-Graphing-Calculator)
- [IES study and instruction practice guide](https://ies.ed.gov/ncee/wwc/PracticeGuide/1)

All illustrations and exercises are generated locally. 
