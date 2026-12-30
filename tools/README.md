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
node tools/make-puzzles.js          # make the bank (fixed seed: same bank every run), check it, write it
node tools/make-puzzles.js --dry    # make and check, don't write
node tools/make-puzzles.js --check  # check the bank on disk; exits 1 on any problem
node tools/make-puzzles.js --dry --count 3     # a quick try: 3 puzzles per level
node tools/make-puzzles.js --level hard --minutes 5   # try one level alone (never written), stop after 5 minutes
```

While it works it prints progress every 15 s (puzzles kept, tries, candidates checked and their time). A candidate
herd whose search space is over 1024 gametes is skipped before any search, one that takes more than 6 s to check
is dropped, a slot that finds no puzzle in 30 s gives up one recipe ingredient (then moves to another depth), and a
level that runs past 10 minutes (`--minutes`) stops the run without writing, so a run can't hang.

**Levels are genes.** A level is the number of genes on the goal: coat loci other than extension and agouti whose
pair isn't the plain one, each of which must show (with it made plain, the goal's name changes). Extension and agouti
can be any pair. Beginner 0 (a plain base colour), easy 2, medium 4; hard 6 and expert 8 are only tried with `--level`.
Par isn't set by the level: each slot is dealt a tree depth from the level's `depth` shares, and the puzzle is kept only
if its goal needs exactly that many generations, so each puzzle's par is what its genes take. The goal foal at the root
is picked from what its parents can really have: exactly N of the loci where they offer a variant, plain elsewhere.

Every puzzle has 2^par founders (half mares) and is built forward from an
outbred family tree, so it can be won at par with each founder used once. The checker confirms, for both
the normal herd (`p`) and the More disease herd (`s`, healthy goal):

- the goal's gene count is its level's, and each gene shows; the par is one of the level's depths;
- herd size and half mares, half stallions;
- an outbred plan at par exists (exact search over every way to place the founders on the tree);
- the goal can't be bred in fewer generations even with inbreeding (exact search, and `test/solver.js` agrees);
- `f` / `fs` equal the foals `solve()` uses, and are at most 2^par - 1;
- the decoys (`x`, and `xs` for the More disease herd; the Decoys modifier): a quarter of the herd more, rounded up,
  mixed sexes, no KIT white, only alleles the herd already has; with them in, the goal still takes exactly par (no
  shorter route even with inbreeding), a plan at par exists and the par foals are the same. The first draws are free (often a copy
  of one of the goal's genes, and two copies of a herd gene the goal hasn't); if none passes, later draws copy a founder
  of the same sex and add two copies of such a gene, which can never make a shorter route (that founder passes on
  everything it can, or better).

Recipes (genes that hide other genes): beginner has only a chestnut founder hiding agouti; easy adds a few grey
founders to breed grey out of, and breed-out herds; medium has all of them (dominant-white founder whose genes are
needed, grey goal, grey decoys, chestnut hiding agouti, double cream, breed-out). A grey or double-cream goal counts
grey or cream as one of its genes. A breed-out herd carries N + 2 genes on every founder, and each founder shows more
of them than the goal. The bank is made fresh every run (the old "keep the first bank's easy puzzles" step is gone:
those puzzles weren't made by the gene rule). After writing a new bank, rebuild (`npm run build`) so the page bundles it.

## Hard and expert (not in the bank yet)

`--level hard` (6 genes, depth 3 or 4) and `--level expert` (8 genes) try them; `TRY` in the tool has their settings.

Measured on 2026-12-29, one 5-minute try each (`--level hard --minutes 5`, before decoys were added):
- hard: 16 puzzles (3.2 a minute; 90 would take about 28 minutes), par 3 for 9, par 4 for 7; 794 herds were over
  the 1024-gamete limit and skipped, 9 candidates ran out of their 6 s;
- expert: 5 puzzles (1.0 a minute; 90 would take about 90 minutes), par 3 for 3, par 4 for 2; 643 herds too big, and
  288 s of the 300 went on drawing herds whose root foal couldn't carry exactly 8 showing genes.
What a faster checker could use: the engine has no linked loci (only brindle is x-linked, which ties it to sex), so
what a family tree can pass on is per locus. A horse bred from a set of founders can carry, at each locus, any allele
one of those founders has, independently of the other loci; so "can a foal of generation k have these pairs" is, for
each locus, whether one copy can come from the dam's founders and the other from the sire's, and a split of the founders
that works at every locus at once (plus lethal pairs and the sexes). That is bitmask work over founder subsets instead of
listing every gamete, and its cost grows with the loci, not with the product of their alleles. The name check (which
genotypes give the goal's name) still has to be enumerated, but only over the goal's own units. `plan()`/`solve()` (the
par-foal count and the test player) would need the same treatment, or they stay the limit.

The old hard level (par 4, 16 founders), and what was slow, measured on 2026-12-29 (one core):
- with 7 genes in play beside extension and agouti, a 16-founder herd's search space is often thousands of gametes, and
  every check is quadratic in it: about 50 to 330 ms per candidate just to rule it out (most fail the exact-par test);
- the dominant-white recipe (half of hard's slots) almost never passes "its genes are needed": 0 puzzles in 90 s of
  white-only slots, so each such slot waited out the relaxing of its ingredients; grey, chestnut, cream and breed-out
  slots made about one puzzle per 10 s each, and plain slots about 28 in 100 s;
- the first full run (no time limits) made no hard puzzle in 2 h 25 min; with the limits above, 2 puzzles in 150 s.
Ideas: give the white founder a gene nobody else has, lower the white share, fewer genes in play, or a faster minGen.
