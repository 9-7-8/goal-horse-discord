# tools

`make-puzzles.js` remakes `src/shared/bank.json`.

```
node tools/make-puzzles.js          # make the bank (fixed seed: same bank every run), check it, write it (~3 min)
node tools/make-puzzles.js --dry    # make and check, don't write
node tools/make-puzzles.js --check  # check the bank on disk; exits 1 on any problem (~30 s)
```

Every puzzle has 2^par founders (easy 4, medium 8, hard 16; half mares) and is built forward from an
outbred family tree, so it can be won at par with each founder used once. The checker confirms, for both
the normal herd (`p`) and the More disease herd (`s`, healthy goal):

- herd size and half mares, half stallions;
- an outbred plan at par exists (exact search over every way to place the founders on the tree);
- the goal can't be bred in fewer generations even with inbreeding (exact search, and `test/solver.js` agrees);
- `f` / `fs` equal the foals `solve()` uses, and are at most 2^par - 1.

Easy puzzles from the old bank that pass are kept; the rest are replaced. Medium and hard are all new.
After writing a new bank, rebuild (`npm run build`) so the page bundles it.
