# patrons

Static site (`patrons.step-quiz.net`): growing figures, from the picture to the general term. ESO students (12–16) build the next
figure, paint it the way they see it, write a formula with n and see that different formulas count the same figure. Catalan UI.

**Status: published prototype.** One pattern is open (`fila`, the row of matchstick squares of the school textbook). The other eight are playable
with `?tots=1`. What is left, in order: `docs/STATE.md`.

| Read | For |
|---|---|
| `CLAUDE.md` | rules of every Step Quiz repository, commands, constraints |
| `docs/SPEC.md` | what the site does and why, data model, how to add a pattern |
| `docs/STATE.md` | what works, decisions, work left with its «done when» |

## Routes

| Address | Opens |
|---|---|
| `/` | the nine patterns; the ones in test are shown as «Aviat» |
| `/#fila` (any pattern id) | that pattern, at the first step not done |
| `/?tots=1` | the same, with the patterns in test open |

## Files

| File | Role |
|---|---|
| `js/motor/formula.js` | reads an expression in n, exact fractions, no `eval` |
| `js/motor/cataleg.js` | the nine patterns: pieces of figure n, atoms, ways of painting, questions |
| `js/motor/comprova.js` | verdict of each step; counterexamples; recognises a painting |
| `js/motor/estat.js` | progress of each pattern and which step comes next |
| `js/ui/textos.js` | every string a student sees |
| `js/ui/comu.js` | DOM helpers, shared by the sites started in December 2026 |
| `js/ui/dibuix.js` | SVG figures and the board (tap, drag, keyboard) |
| `js/ui/app.js` | controller: home, six steps, hash routes, storage |
| `css/tokens.css`, `css/base.css`, `css/web.css` | colours (light and dark), common layout, what is only of this site |
| `tools/versio.py` | updates the `?v=` of CSS and JS in `index.html` |
| `tools/un_fitxer.py` | joins everything in one HTML, to show it as a claude.ai artifact |

## Run and test

Open `index.html` with a double click. No server, no build, no dependencies, no network requests.

```
node tests/run-all.js                 # engine, texts, repository rules, ?v=
python3 tests/navegador/prova.py      # plays the patterns in Chrome (needs Playwright)
```

Storage: `patrons:v1:estat` in `localStorage`, validated on load. Nothing leaves the computer.

<!-- atribucio-centre:inici -->

---

Material desenvolupat per **David Arso Civil** per al Departament de Matemàtiques de l'INS Miquel Tarradell.
Contingut sota CC BY-NC-SA 4.0, codi sota llicència MIT. Vegeu [`LLICENCIA.md`](LLICENCIA.md).

<!-- atribucio-centre:final -->
