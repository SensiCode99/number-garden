# 🌻 Number Garden

A Sudoku-style math puzzle for people who like numbers. Plant digits in the
garden plots so every row and column hits its target sum — with no digit
repeating in any row or column. Every puzzle is generated fresh and is
**proven to have exactly one solution** before it's served.

> *Number Garden is a working title.*

## How to play

- Each **row** and **column** must add up to the number on its green tag.
- No digit may repeat inside a row or a column.
- Dark-green plots are **givens** — already planted, can't be changed.
- A tag turns **gold** when its row or column is complete and correct.
- Digits that clash with a neighbour in their row or column are flagged red
  as you plant them.

### Difficulties

| Difficulty | Grid | Digits | Givens |
|---|---|---|---|
| 🌱 Sprout | 4 × 4 | 1–7 | ~8 |
| 🌿 Bloom | 5 × 5 | 1–8 | ~10 |
| 🌳 Full Garden | 6 × 6 | 1–9 | ~12 |

The digit pool is deliberately larger than the grid: if a 6×6 garden only
used 1–6, every row would be a permutation of the same digits and every sum
would be identical — the targets would tell you nothing.

### Tools in the shed

- **✏️ Notes** — pencil candidate digits into an empty plot as small maybes.
  Planting a digit automatically scrubs it from the notes in that row/column.
- **💡 Hint** (3 per puzzle) — plants one correct digit for you, locked in gold.
- **✔ Check** — flags any digits planted in the wrong plot (they shake).
- **⏱ Timer** — starts on your first plant. Best time per difficulty and your
  win streak are kept on the device (localStorage). Giving up on a puzzle
  you've put real work into (5+ plants) resets the streak.
- **🔊 Sound** — subtle WebAudio blips on plant/win; toggle in the status bar,
  remembered between visits.

## Controls

**Mobile / touch**

- Tap a plot to select it, then tap a digit on the pad to plant it.
- Tap **⌫** on the pad to clear the selected plot.
- The pad sits at thumb height; all targets are large tap targets.

**Desktop / keyboard**

- Click a plot, or move the selection with the **arrow keys**.
- Type **1–9** to plant a digit, **Backspace / Delete** to clear.
- **N** toggles notes mode, **H** uses a hint.

## The uniqueness guarantee

The generator builds a completed grid, takes its row/column sums as targets,
then digs out plots one at a time. A plot stays dug only if a backtracking
solver (MRV cell selection + row/column sum-feasibility pruning) still finds
**exactly one** solution. If digging a plot would create a second solution,
the plot is restored. No puzzle with two solutions can ever be served.

## Development

Single file: `index.html` (no external assets). The puzzle core is pure
JavaScript between the `/*CORE-START*/` / `/*CORE-END*/` markers.

Run the headless test suite:

```sh
node test-headless.js          # 100 generations per difficulty
node test-headless.js 300      # stress: 300 per difficulty
```

The suite verifies, for every generated puzzle: exactly one solution, the
unique solution equals the generated one, givens match the solution, row/col
sums are correct, a full solve-through wins, a tampered grid doesn't, and
hints always return the correct digit.

## License

MIT — see [LICENSE](LICENSE).
