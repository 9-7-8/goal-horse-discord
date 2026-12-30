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

Levels are made side by side, one process each (`--jobs`, default 5). While it works it prints progress every 15 s (puzzles kept, tries, candidates checked and their time). A candidate
herd whose goal has more than 200,000 mixes of name classes to try is skipped ("too mixed"), one that takes more than
6 s to check is dropped, a slot that finds no puzzle in 30 s gives up one recipe ingredient (then moves to another depth), and a
level that runs past 10 minutes (`--minutes`) stops the run without writing, so a run can't hang.

**Levels are genes.** A level is the number of genes on the goal: coat loci other than extension and agouti whose
pair isn't the plain one, whether or not it changes the goal's name (a gene hidden under grey still counts). Extension
and agouti can be any pair. Beginner 0 (a plain base colour), easy 2, medium 4, hard 6, expert 8.
Par isn't set by the level: each slot is dealt a tree depth from the level's `depth` shares, and the puzzle is kept only
if its goal needs exactly that many generations, so each puzzle's par is what its genes take. The goal foal at the root
is picked from what its parents can really have: exactly N of the loci where they offer a variant, plain elsewhere.

Every puzzle has 2^par founders (half mares) and is built forward from an
outbred family tree, so it can be won at par with each founder used once. The checker confirms, for both
the normal herd (`p`) and the More disease herd (`s`, healthy goal):

- the goal's gene count is its level's; the par is one of the level's depths;
- herd size and half mares, half stallions;
- an outbred plan at par exists (exact search over every way to place the founders on the tree);
- the goal can't be bred in fewer generations even with inbreeding (exact search);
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

## The checker (test/solver.js)

The engine has no linked loci (only brindle is x-linked, which ties it to sex), and no lethal pair is a mixed one, so a
horse bred from a set of founders can pass on, at each locus, any allele one of those founders has, independently of
the other loci. The checker works on that: each horse is a profile, a bit mask per locus of the goal-relevant alleles
it can pass on (a colt's brindle only from his dam); a cross ORs its parents' masks; a profile another beats (passes
everything it can for no more foals) is dropped. `minGen` grows the profiles a generation at a time and asks at the top
whether some dam and sire can split one of the goal's genotypes between them; `outbred` does the same over founder
subsets on a full tree; `plan` and `solve` build the plan and its foals from the same profiles.

Which genotypes count as the goal: the engine names a coat from one name class per unit of loci (agouti and flaxen hang
on extension, leopard on patn1 and patn2), so every mix of classes is tried and those giving the goal's name (healthy,
for the More disease herd) are listed. That keeps the cases where different genes give one name (splash white from
MITF or from PAX3). Units every class of which goes with every mix are left out. The lists are kept per goal and herd
alleles, so decoy draws and recipe checks don't redo them. The maker first takes a quick look (only the values one
change from the goal keeps the name with), then checks a herd that passes in full.

The first checker, which listed every gamete, is kept as `test/solver-old.js`; `test/checker.test.js` checks the two
agree (fewest generations, an outbred plan at par, and whether a plan exists at each number of generations up to par)
on every beginner, easy and medium herd (p, s, and p with decoys: 810), on hard and expert herds of at most 1024 gametes
for 60 s (about 80 and 10 of them: the old checker is too slow for the rest), and on 400 random herds of 2 to 8 founders.

## Hard and expert

Hard (6 genes, par 3 or 4) and expert (8 genes, par 3 or 4) are in the bank since 2026-12-29. Before the checker above
(gametes listed one by one) they made 3.2 and 1.0 puzzles a minute; most of the time went on herds too big to search.
The old notes on why hard was slow (dominant-white slots that rarely pass "its genes are needed", thousands of
gametes per 16-founder herd) are in the git history of this file.

Timing (2026-12-29, an 8-core desktop, `--jobs 5`): the whole bank in 366 s (beginner 11 s, easy 7 s, medium 141 s,
hard 223 s, expert 301 s, each then checking its own puzzles: expert 57 s), and `--check` in 59 s. The levels run side
by side, so a full run takes about as long as expert alone; with `--jobs 1` it is about the sum (some 12 minutes). Where expert's time goes: drawing herds
whose root foal can carry exactly 8 genes (about a third), the name classes of each goal (all mixes of the units' name
classes, up to tens of thousands per goal), then the searches.
