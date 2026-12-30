# Steedle

![Steedle logo](logo/goal-horse-logo.png)

A horse breeding logic puzzle. You start with a small herd, and you breed foals to reach a goal coat colour in as few generations as you can. At the end you get a picture of the goal horse's family tree. Genes, colour names and lost-foal conditions follow [Open Equine Genetics](https://github.com/9-7-8/open-equine-genetics).

There are two ways to play it.

## Play in your browser

**https://9-7-8.github.io/steedle/**

Nothing to install and no account. Your games, notes and best scores stay in your own browser, and nobody else sees them. When you reach the goal, **Download the family tree** saves the picture. The daily puzzle changes at midnight where you are.

## Run it as a Discord bot

In the Discord version, people type `/steedle` in a server and the game opens inside Discord. Everyone in the server plays the same daily puzzle and sees each other's scores, and the bot posts each winner's family tree in the channel.

1. Download the bot from [Releases](https://github.com/9-7-8/steedle/releases): the zip on the newest release.
2. Follow [SETUP.md](SETUP.md). You need a computer that stays on, Node 20.12 or newer, and a public web address that points to it (Cloudflare Tunnel or Tailscale Funnel work). Nothing to install or build: `dist/server.mjs` is the whole server.

Your bot is yours: its keys stay on your computer, and its saved games and scores are in `dist/data` there.

## Starting horses named after real ones

A starting horse whose genes exactly match a horse in [Foundation Horses](https://github.com/9-7-8/foundation-horses) takes that horse's name, so you might breed from Secretariat or Black Allan. The list is `src/shared/founders.json`, a copy of that project's `puzzle/foundation.json`. Copy a newer one over it and build again to use more names.

Foals are named with a mashup of their parents' names: Wren and Thunder make Wrender, Copano Rickey and Black Allan make Copano Allan.

## Building it yourself

```
pnpm install
pnpm build        # the Discord version, into dist/ (move dist/data and dist/.env out first)
pnpm build:site   # the browser version, into docs/ (GitHub Pages serves this folder)
pnpm test
```

## Adding your own genetics

The game knows 11 genes. Seven change the coat (extension, agouti, cream, silver, dun, tobiano, frame) and four are hidden health genes that lose a foal when it gets two copies (GBED, SCID, lavender foal, fragile foal). A horse is stored as one digit per gene, the number of copies of the variant: `0`, `1` or `2`, in the order of the table below. A starting horse has its sex in front, so `M20000000000` is a stallion with two copies of red (`e/e`) and nothing else: a chestnut.

### The easy changes

- **Rename a gene or its letters:** the `LOCI` table at the top of `src/shared/engine.js`. `w` is the plain copy, `v` the variant, `lost` the condition a double copy causes.
- **Change what a colour is called:** `coatName()` in the same file.
- **Change how a colour looks:** `look()` in `src/shared/horse.js` picks the body, points and mane colours, and `horseSVG()` draws the white patterns.
- **Change the starting horses' names:** `src/shared/founders.json` (above), or the `NAMES` list in `src/shared/puzzle.js` for the rest.

### Adding a new gene

This is a bigger job, because the 11 genes are counted on in several places. Work through these in order:

1. **`src/shared/engine.js`:**
   - Add the gene to `LOCI`.
   - The code assumes coat genes come first (numbers 0 to 6) and health genes after (7 on). That shows in the named numbers `E, A, CR, Z, D, TO, O`, in `possible()` (`l===7`), in `drawFoal()` and in `vetIssues()` (`l=7`).
   - A new coat gene goes after frame, so move those 7s up. A new health gene goes at the end and needs no change there.
   - Teach `coatName()` what the new gene does to the colour.
2. **`src/shared/horse.js`:** draw it in `look()` / `horseSVG()`, or it will look like a horse without it.
3. **`src/shared/bank.json`:** every puzzle's codes need one more digit, in the new gene's place.
   - Each puzzle has `g`, the goal; `p`, the starting herd; `s`, the starting herd for **More disease**; `x` and `xs`, the extra horses for **Decoys** (a quarter more, none needed: the maker proves par and the par foals stay the same); `r`, the par in generations; and `f` and `fs`, the par in foals.
   - The 450 puzzles (90 each of beginner, easy, medium, hard and expert: 0, 2, 4, 6 and 8 genes on the goal besides extension and agouti, each puzzle with its own par) are made by `tools/make-puzzles.js`; see [tools/README.md](tools/README.md). To write your own, pick a herd and a goal, then get the par from `plan()` in `test/solver.js`.
4. **`test/solver.js`:** it takes the loci from the engine, but counts on two things the database has today: no linked loci but brindle (x-linked), and no lethal pair made of two different alleles (it stops with an error if one appears). A gene that breaks either needs a new checker.
5. **Check it:** run `pnpm test`, which plays every puzzle to the end at its par, then build.

The gene names and ids come from Open Equine Genetics. If you add a gene, its database entry says what it does and how it's inherited.

## Licence

GPL-3.0-or-later, because the genetics follow Open Equine Genetics. The fonts are Rokkitt and Figtree (SIL Open Font License), and the family-tree picture is drawn with resvg (MPL-2.0).
