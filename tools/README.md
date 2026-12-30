# tools

## oeg-data.mjs

Bundles what the game needs from [Open Equine Genetics](https://github.com/9-7-8/open-equine-genetics) into
`src/shared/oeg.json`: the loci, alleles, outcomes, conditions and colour names. Run it again whenever the database changes.

```
OEG=path/to/open-equine-genetics node tools/oeg-data.mjs   # or: node tools/oeg-data.mjs path/to/open-equine-genetics
```

Without a path or `OEG`, it looks for `../../open-equine-genetics`, counted from this repo's folder. `test/oeg.test.js` finds
the database the same way (`OEG`, then that folder) and checks the game's reader against the database's own Python reader;
it is skipped when neither is there.

## make-puzzles.js

`make-puzzles.js` remakes `src/shared/bank.json`.

```
node tools/make-puzzles.js          # make the bank (fixed seed: same bank every run), check it, write it (~35 s)
node tools/make-puzzles.js --dry    # make and check, don't write
node tools/make-puzzles.js --check  # check the bank on disk; exits 1 on any problem (~12 s)
node tools/make-puzzles.js --dry --count 3   # a quick try: 3 puzzles per level
```

While it works it prints progress every 15 s (puzzles kept, tries, candidates checked and their time). A candidate
herd whose search space is over 1024 gametes is skipped before any search, one that takes more than 6 s to check
is dropped, and a slot that finds no puzzle in 30 s gives up one recipe ingredient, so a run can't hang.

Every puzzle has 2^par founders (easy 4, medium 8; half mares) and is built forward from an
outbred family tree, so it can be won at par with each founder used once. The checker confirms, for both
the normal herd (`p`) and the More disease herd (`s`, healthy goal):

- herd size and half mares, half stallions;
- an outbred plan at par exists (exact search over every way to place the founders on the tree);
- the goal can't be bred in fewer generations even with inbreeding (exact search, and `test/solver.js` agrees);
- `f` / `fs` equal the foals `solve()` uses, and are at most 2^par - 1.

Easy puzzles from the old bank that pass are kept; the rest are replaced. Medium is all new.
After writing a new bank, rebuild (`npm run build`) so the page bundles it.

## Hard (out for now)

The hard level (par 4, 16 founders, 127 puzzles) is turned off: `LEVELS` in this tool and in `src/shared/puzzle.js`.
To bring it back, add `hard:{par:4,count:127}` here and `hard:['Hard',4]` there; `BASE`, `EXTRA`, `PLAY`, `RECIPE`
and `CAP` still have its settings, and the page, server and saved games already handle a level being there or not.

What was slow, measured on 2026-12-29 (one core):
- with 7 genes in play beside extension and agouti, a 16-founder herd's search space is often thousands of gametes, and
  every check is quadratic in it: about 50 to 330 ms per candidate just to rule it out (most fail the exact-par test);
- the dominant-white recipe (half of hard's slots) almost never passes "its genes are needed": 0 puzzles in 90 s of
  white-only slots, so each such slot waited out the relaxing of its ingredients; grey, chestnut, cream and breed-out
  slots made about one puzzle per 10 s each, and plain slots about 28 in 100 s;
- the first full run (no time limits) made no hard puzzle in 2 h 25 min; with the limits above, 2 puzzles in 150 s.
Ideas: give the white founder a gene nobody else has, lower the white share, fewer genes in play, or a faster minGen.
