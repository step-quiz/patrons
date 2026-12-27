# STATE — patrons

Memory between sessions. English. Update it in the same delivery as any change. Where it disagrees with `docs/SPEC.md`, this file wins.

## Now (2026-12-27)

Prototype, **published since 2026-12-26** at `https://patrons.step-quiz.net/` (Cloudflare Pages, every commit of `main`). No page links to it
and no student has used it yet.

| Part | State |
|---|---|
| Formula reader, catalogue, verdicts, progress (`js/motor/`) | done, 159 checks |
| Six steps, home, hash routes, storage | done |
| `fila` | open; played end to end |
| `triangles`, `taules`, `creu`, `files`, `piscina`, `rectangle`, `mossegat`, `escala` | playable end to end with `?tots=1`; closed on the home page |
| Student texts | **approved by the user on 2026-12-27**, the 168 sentences, after a pass through his style guide. `tests/textos.test.js` writes every message with every pattern (92 checks) |

Verified in Chrome at 360 px with the CSP of `_headers`: the nine patterns from step 1 to 6 with wrong answers in between, reload,
drag to paint, keyboard on the board, no console errors, no horizontal scroll (`tests/navegador/prova.py`). Not verified: a real phone,
a screen reader, Safari, any student.

## Decisions of the user (binding)

2026-12-25, in the design review: figure 3 is already on the grid in step 1 · no table of values · paint figure 5 · formula by colours,
with the smallest counterexample · step 5 ends with the picture, without algebra · step 6 has a question without solution · the
solution is never shown · the nine patterns, in three groups, `escala` the last one · every pattern open from the start, with a link for
each · **`fila` first and alone; the others after he has tried it**. Each new site has its own repository.

2026-12-27: all the student texts, as they are. His wording is final: a new or changed sentence goes first through the skill `estil-textos-mates` of his
account and then through a review by him, sentence by sentence (skill `artifact-revisio`).

## Decisions of the agent (change them if the user says so)

- Step 1 accepts the figure grown to the left or mirrored.
- A painting is also accepted reflected (the single stick on the right end, the vertical bar of the cross…).
- If a painting changes after step 4, the formulas and steps 4–6 are cleared.
- `x` typed in a formula is read as «per», because the letter of these patterns is n.
- `escala`: the two staircases are shown first in the same position, and the student makes one turn; in step 4 he writes two formulas, for both and for
  one.
- Names of step 5 are fixed for each pattern (`T.pas5.noms`), taken from the usual list of the other sites.
- «Torna a començar» at the bottom of every step, as soon as one is done: two students may share a computer. It asks before erasing. It was not in the approved
  design.

## What to do next, in order

1. **Hear what he says about `fila` on the published site and fix it.** Done when he says it is fine.
2. **Open the other eight**, when he asks for it: he can see them with `?tots=1`. Look at `creu` and `piscina` on a real phone: they have the smallest
   cells. Then `obert: true`, one by one or all, as he decides.
3. **`escala`: ask him about its steps 3 to 5** (SPEC §5): he approved the idea of the second staircase and the texts, not these screens. Done when he
   has played it to the end.
4. **Announce it**, with his permission: a card in `ins/index.html` of the repository `operacions` and a row in the profile README of the organisation.
   `operacions` gets no changes while the pilot of «la Maryam» runs (January 2027).
5. **Link it from the lessons** that use patterns: 1r 8.2 and 8.4, 2n 4.2, 4t B 3.1; `rectangle` and `mossegat` also fit 3r 5.3 and 5.4.
   The button in the viewer of `llibre` is another project (the map of 3r), which the user has postponed.

Ideas for later, not approved: inventing a pattern and sending it by link; printing; painting ways that subtract ((n + 1)² − 1 is
accepted as a formula but cannot be painted); a version for `pi`, which already has its own small tool.

## History

- **2026-12-25** — Design approved (12 of 12). Prototype.
- **2026-12-26** — `escala` built: the nine patterns can be played. Repository and site created by the user.
- **2026-12-27** — Every student text rewritten with his style guide and approved. The singular of «escuradents» is «un escuradents»: corrected.
