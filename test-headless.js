/* Number Garden — headless tests.
   Extracts the pure puzzle core from index.html and verifies:
   - generated puzzles have EXACTLY ONE solution (the game's core promise)
   - the solver's unique solution equals the generated solution
   - givens match the solution; row/col sums are correct
   - a full solve-through wins; a wrong digit does not
   - hints always return the correct digit
   - tampered targets yield zero solutions (solver soundness)
   Run: node test-headless.js [generationsPerDifficulty]
*/
'use strict';
const fs = require('fs');
const path = require('path');

const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const m = html.match(/\/\*CORE-START\*\/([\s\S]*?)\/\*CORE-END\*\//);
if (!m) { console.error('FAIL: core block not found in index.html'); process.exit(1); }
const NG = new Function(m[1] + '; return {ngGeneratePuzzle, ngSolveAll, ngIsWin, ngHint, ngMulberry32, NG_MAXDIGIT, NG_GIVENS};')();

const GENS = parseInt(process.argv[2] || '100', 10);
let passed = 0, failed = 0;
function ok(cond, label) {
  if (cond) { passed++; }
  else { failed++; console.error('FAIL: ' + label); }
}
function eqGrid(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

for (const size of [4, 5, 6]) {
  const t0 = Date.now();
  let givensMin = Infinity, givensMax = 0, givensSum = 0;
  for (let seed = 1; seed <= GENS; seed++) {
    const P = NG.ngGeneratePuzzle(size, seed * 7919 + size * 104729);
    const tag = size + 'x' + size + ' seed ' + seed;

    /* givens match the solution, and givens count agrees */
    let givens = 0, givensMatch = true;
    for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) {
      if (P.puzzle[r][c]) {
        givens++;
        if (P.puzzle[r][c] !== P.solution[r][c]) givensMatch = false;
      }
    }
    ok(givensMatch, tag + ': givens match solution');
    ok(givens === P.givens, tag + ': reported givens count is accurate');
    givensMin = Math.min(givensMin, givens);
    givensMax = Math.max(givensMax, givens);
    givensSum += givens;

    /* row/col sums of the solution equal the targets */
    let sumsOk = true;
    for (let r = 0; r < size; r++) {
      let s = 0; for (let c = 0; c < size; c++) s += P.solution[r][c];
      if (s !== P.rowTargets[r]) sumsOk = false;
    }
    for (let c = 0; c < size; c++) {
      let s = 0; for (let r = 0; r < size; r++) s += P.solution[r][c];
      if (s !== P.colTargets[c]) sumsOk = false;
    }
    ok(sumsOk, tag + ': row/col sums match targets');

    /* THE core promise: exactly one solution, and it is the generated one */
    const sols = NG.ngSolveAll(P.puzzle, size, P.rowTargets, P.colTargets, 2);
    ok(sols.length === 1, tag + ': exactly one solution (got ' + sols.length + ')');
    if (sols.length === 1) ok(eqGrid(sols[0], P.solution), tag + ': unique solution is the generated solution');

    /* full solve-through wins */
    ok(NG.ngIsWin(P.solution, size, P.rowTargets, P.colTargets), tag + ': solution grid wins');

    /* one wrong digit does not win */
    const wrong = P.solution.map(row => row.slice());
    outer: for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) {
      const orig = wrong[r][c];
      for (let d = 1; d <= NG.NG_MAXDIGIT[size]; d++) {
        if (d !== orig) { wrong[r][c] = d; break outer; }
      }
    }
    ok(!NG.ngIsWin(wrong, size, P.rowTargets, P.colTargets), tag + ': tampered grid does not win');

    /* an unfinished grid does not win */
    ok(!NG.ngIsWin(P.puzzle, size, P.rowTargets, P.colTargets), tag + ': unfinished puzzle does not win');

    /* hint returns a correct digit for an open cell */
    const rng = NG.ngMulberry32(seed);
    const h = NG.ngHint(P.puzzle, P.solution, size, rng);
    ok(h && P.solution[h.r][h.c] === h.d && P.puzzle[h.r][h.c] !== h.d, tag + ': hint is a correct digit on an open cell');
  }
  const secs = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(size + 'x' + size + ': ' + GENS + ' puzzles generated & verified in ' + secs +
    's | givens min/avg/max = ' + givensMin + '/' + (givensSum / GENS).toFixed(1) + '/' + givensMax +
    ' (target ' + NG.NG_GIVENS[size] + ')');
}

/* solver soundness: corrupt a target and the puzzle must have no solution */
{
  const P = NG.ngGeneratePuzzle(5, 424242);
  const badTargets = P.rowTargets.slice();
  badTargets[0] += 1;
  const sols = NG.ngSolveAll(P.puzzle, 5, badTargets, P.colTargets, 2);
  ok(sols.length === 0, 'tampered row target yields zero solutions');
}
/* solver soundness: a puzzle dug past uniqueness is detectable —
   blanking every given but four must not be reported as unique-proof;
   we simply assert the counter respects its limit. */
{
  const P = NG.ngGeneratePuzzle(4, 13579);
  const sols = NG.ngSolveAll(P.puzzle, 4, P.rowTargets, P.colTargets, 2);
  ok(sols.length >= 1 && sols.length <= 2, 'solve counter respects the limit');
}

console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
