# SPEC — patrons

Audience: a Claude (or a developer) with no context. The design was approved by the user on 2026-12-25, point by point (12 points,
all «sí»). Where this file and `docs/STATE.md` disagree, STATE wins.

## 1. Why

«Expressió algebraica de patrons» is in the syllabus of the four ESO courses of the school. The textbook uses the same pattern, a row of
matchstick squares (3n + 1), in 1r (lessons 8.2 and 8.4), 2n (4.2) and 4t B (3.1); exercise 35 of 1r 8.4 asks if 4 + 3 · (n − 1) and 3n + 1
can always be equal. The official tests (competències bàsiques) ask the next figure, a distant one, the formula and the question
backwards. The idea of painting each part, writing one expression per colour and comparing with a classmate comes from eXpresser
(Geraniou and Mavrikis, UCL).

The point of the site: **two students write different formulas and both are right, because they count the same figure.** The
distributive law appears in the picture: 4n + 4 and 4(n + 1) are two ways of painting the border of a pool.

## 2. The six steps

One screen each, the same for every pattern. The steps go in order, except that step 2 can be left for later: then it comes back
after step 4, when the student has a formula.

| Step | Student | Site |
|---|---|---|
| 1 «Fes la figura 4» | adds pieces on a grid where figure 3 is already placed (in `taules` and `piscina` only the tables or the water are there) | compares up to translation and reflection; second mistake: marks what was new in figure 3 |
| 2 «Quants escuradents té la figura 20?» (10 in group 3) | types a number, without drawing | recognises where a wrong number comes from and gives a small figure to test the idea; shows figure 5, then 6, on request. **No table of values**: whoever has it stops looking at the figure |
| 3 «Pinta la figura 5 com la veus» | paints with up to 4 colours, dragging or with the keyboard; «Pinta-la tota d'un color» is allowed | counts each colour. No painting is wrong |
| 4 «Quants escuradents té la figura n?» | one expression per colour, own keypad | adds them up; checks figure 5, then every figure; shows the **smallest figure where it fails**, with the student's colours. Help: figure 6 and figure 10 of one colour first |
| 5 «L'Aminata ho veu d'una altra manera» | gets a formula, each term in a colour, and paints figure 5 that way | first mistake: work out 3(n − 1) when n is 5, because that is how many to paint; second: how many are painted and how many there must be. No algebra is asked (user's decision) |
| 6 «A l'inrevés» | which figure has 76 sticks? and 90? (none: a button) | evaluates the student's figure: «La figura 24 té 73 escuradents, no 76» |

Figure 5 is painted, not 4: in figure 4 of `piscina` there are 4 corners and 4 tiles per side, and nobody can tell which 4 is n.

## 3. Data model (`js/motor/cataleg.js`)

A pattern is a function `figura(n)` that returns the pieces. Each piece has an **atom**: the smallest part of the figure with a meaning,
the same letter for every n. In `fila`: `v0` (first vertical stick), `v1 b1 t1` (the other three of the first square) and `vr br tr`
(the rest). A **way** of seeing the figure (`maneres`) is a partition of the atoms, with one expression per part.

- A painting of figure 5 is **structural** if every atom has one colour, looking at the figure as it is or after one of the 8 symmetries of
  the square that leave it unchanged. Then `delColor` gives the number of pieces of a colour in any figure, and `repeteix` paints any
  figure with the student's colours.
- If it is not structural (say, alternate colours), step 4 compares each colour only at figure 5, and the total at every figure.
- Expressions are compared at figures 1 to 60 with exact arithmetic. The reader limits the input (40 characters, 4 digits, degree 4), so
  integers never lose precision.

**To add a pattern:** write the entry in `LLISTA` with `obert: false`; run `node tests/cataleg.test.js` (it checks figures 1 to 60 against
every expression, part by part, and the questions of step 6); play it with `?tots=1`; run `tests/navegador/prova.py`, which plays every
pattern; show it to the user; then `obert: true`.

## 4. The nine patterns

| Id | Count | Ways that can be painted | Step 2 | Step 6: yes / none |
|---|---|---|---|---|
| `fila` | 3n + 1 | 1 + 3n · 4 + 3(n − 1) · (n + 1) + 2n | 20 → 61 | 76 → 25 / 90 |
| `triangles` | 2n + 1 | 1 + 2n · 3 + 2(n − 1) · (n + 1) + n | 20 → 41 | 57 → 28 / 40 |
| `taules` | 2n + 2 | 2n + 2 · 2(n + 1) | 20 → 42 | 50 → 24 / 35 |
| `creu` | 4n + 1 | 1 + 4n · (2n + 1) + 2n | 20 → 81 | 101 → 25 / 150 |
| `files` | 2n − 1 | n + (n − 1) · 1 + 2(n − 1) | 20 → 39 | 75 → 38 / 64 |
| `piscina` | 4n + 4 | 4 + 4n · 4(n + 1) · 2(n + 2) + 2n | 20 → 84 | 100 → 24 / 90 |
| `rectangle` | n(n + 1) | n² + n · n(n + 1) | 10 → 110 | 156 → 12 / 100 |
| `mossegat` | (n + 1)² − 1 | n² + 2n · n(n + 1) + n · (n + 1)² − 1 | 10 → 120 | 168 → 12 / 100 |
| `escala` | n(n + 1)/2 | see §5 | 10 → 55 | 78 → 12 / 80 |

Mistakes recognised in step 2 (`erradesLlunyana`), with N the far figure and d the constant step: d · N (forgets the fixed part),
figure 1 times N (counts shared pieces twice), figure 4 or 5 scaled up, one step short or too many; in group 3, adding always the last
step, and N². If one number can come from two mistakes (`fila` 64, `taules` 40, `creu` 85, `piscina` 80), the message is neutral.

## 5. `escala`

The staircase cannot be painted in parts with a formula each. The user approved this: **the site adds a second staircase, equal and turned
half a turn, and both fill a rectangle of n by n + 1.** The pattern has `dues: true`, `copia(n)` (the second staircase, already turned) and `rect`, the
rectangle as one more pattern, with its atoms. Steps 1, 2 and 6 are the common ones; the screens of the other three are the agent's proposal, built on
2026-12-26:

- Step 3 «Dues escales iguals»: figure 5 twice, side by side and in the same position, so that they are seen to be equal. The button «Gira una escala
  i ajunta-les» draws the rectangle (at once, nothing slides). «Quantes rajoles tenen les dues escales juntes?» → 30. Whoever says 15 is told that this is
  a single staircase; whoever says anything else, to count the rows of the rectangle and the tiles of each row.
- Step 4: two rows, «Dues escales» and «Una escala». Same reader and counterexamples (`Comprova.dues`), and a keypad with one more column, because it needs `/`.
  6n and 3n are right at figure 5 and fail at figure 1.
- Step 5: another student wrote (n² + n)/2. The student paints the rectangle: n² of one colour and n of the other, which must be the top or the bottom row.

## 6. Interface

- 360 px wide without horizontal scroll. Touch targets of 44 px; the pieces of a board can go down to 27 px (`creu`, 11 cells).
- Board: tap, or drag to paint; keyboard: arrows go to the nearest piece in that direction, Enter or space touches it. Every piece has a
  label. Messages go to `#anunci` (`aria-live`). After each step the focus goes to the title.
- Colours in `css/tokens.css`, light and dark. Never colour alone: every colour is also named next to its count.

## 7. Acceptance criteria

- `node tests/run-all.js` green; `tests/navegador/prova.py` without errors.
- No message gives the answer; none is longer than 40 words; what a message says about a figure or a product is true (`tests/textos.test.js`).
- A formula is accepted if and only if it is equal to the count at every figure.
- Works by double-clicking `index.html`, with the network off.
