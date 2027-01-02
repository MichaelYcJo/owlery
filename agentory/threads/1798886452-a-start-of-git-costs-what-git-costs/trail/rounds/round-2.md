# Review round 2: 1798886452-a-start-of-git-costs-what-git-costs

```aicd
target: d2d150bb6ae6459139a6b447d083b58c45d234e6, fixes ffdecd2b4840e31c29f8b7b1f1e547eee36831b7..d2d150bb6ae6459139a6b447d083b58c45d234e6
```

In this record `<scratch>` is this round's scratch folder. "The base's walk" is the code at 23cbe4525, built beside the target and asked the same question after each change, since it walks anew every time.

## Findings

None.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: on HFS+ and FAT, a link that `ln -sf` puts in the place of another 300 or 1500 ms after a start is seen by the next start and by each later one, where the target of round 1 kept the old answer. A way is kept only where every folder on it stands on a disk of the kind of `/`, was settled when it was read and was answered for (`path-ways.ts:86` to `:93`). So no kept answer stands on a time such a disk wrote, whatever clock wrote it. That covers the class, a network disk among it, which the fix proposed in round 1 did not. The fix replaced a mechanism. Its `answer:` lists what the replaced lines handled, with the case that holds each and the two comparisons it drops, and no kind of input they decided is missing from it. The survivors it names are red by the cases it names.

What matched: can an answer be kept though the disk changed. The target gave what the base's walk gives in 4,500 random rounds, of which about 2,200 changed the tree, with an HFS+ and a FAT disk in the tree, folders and links that lead into them, shut folders, and an APFS volume laid over a folder, taken off and exchanged for another, 88 such changes in all. It did so too in 500 rounds where three starts read while three more changes came. In about 1,270 and 1,120 of the asks one part of the ways was kept and the other walked. A volume exchanged for one with the same device number was seen.

What matched: the two faults 70acb2028 mends. Each was put back alone and a case failed: the first look at a folder written over by a later one, and a thing in `/` not noted. By reading, a note can only be older than the look a way was read from. So it makes a later start walk anew and never hides a change.

What matched: two starts at once, of which one holds an older look. What the later one stores carries the notes it verified itself, and a folder changed since fails the next start's look (`path-ways.ts:228` to `:240`).

What matched: what the read of a disk's kind costs and holds. A start whose ways are all kept makes none. A walk makes one pair for each disk on its ways, `/`'s beside the disk's own. Where that read never answers, the start holds one read and ends at its bound. A later start with kept ways asks for no kind and answers.

What matched: memory. 255 worktrees hold about 1 MiB, one `PATH` of 48 folders 0.1 to 0.2 MiB, and 256 different `PATH`s of 49 folders 13.2 MiB, as at round 1.

What matched: the texts on the bound. `gaps.md` *Not done* and `frame/plan.md` say in so many words that it is not met and that the issue stays open for it. The phase's row now says so too, which answers the nit of round 1. `changelog.md` says "three to five times what it takes with two folders" and claims no bound. Five pairs of this round, in plain Node with the `PATH` of this Mac's login, 47 names and 40 distinct, gave 2.5 to 3.3 times, and 0.18 to 0.21 of what the base took. So the bound is not met here either. The union mount, the folders that are walked at each start and what the first start after a change costs stand in both `gaps.md` and `changelog.md` as the code has them.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line to judge, and `node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file.

One case's name says more than it pins: "at a later one, whose folders it held before" in `apps/desktop/test/path-ways.test.ts:287` sets a disk of another kind, for which nothing is held any more. The case beside it holds a later start with kept ways.

Cases that drive another program: none in `apps/desktop/test/path-ways.test.ts`. Its changed cases run `git` to its end before the next read, and call the daemon's functions in the case's own process.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| A folder on a network disk and a clock set back. None of the first stood on this Mac, and the second needs an administrator. By reading, a network disk is of another kind than `/`, so nothing is kept for it | `apps/desktop/src/daemon/path-ways.ts:90` | the orchestrator |
| The whole suite, the repository-wide lint and the typecheck are unverified. No run of this round took them, and `gaps.md` row 1 says so | `agentory/threads/1798886452-a-start-of-git-costs-what-git-costs/gaps.md` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node <scratch>/probe/test_tmp_last.mjs` on disk images of HFS+ and FAT, the `evidence:` line of round 1's finding 1 | Each start after the change left the folder out, as the base's walk did |
| `node <scratch>/probe/test_tmp_fuzz.mjs`, random changes with the four disk images in the tree, compared with the base's walk | 0 differences in 4,500 rounds, 3,800 with the clock an hour ahead so that each folder counts as settled, and 700 as it is |
| `node <scratch>/probe/test_tmp_fuzz_race.mjs`, changes made while three starts read | 0 differences in 500 rounds |
| `node <scratch>/probe/test_tmp_mount.mjs`, a volume put over a folder of `PATH`, taken away, and another put there | Each start gave the base's answer |
| `node <scratch>/probe/test_tmp_dots.mjs` | As at round 1: an entry `a/../b` whose `a` does not stand is left as written, and `git` by it ends in `ENOENT` or `ELOOP` |
| `node <scratch>/probe/test_tmp_hung.mjs`, three folders on a volume whose reads never answer | 1 read held: where the kind never comes at a first start, where nothing of the disk comes at a later one, and where one folder hangs after a change. 0 held, and an answer, where the kind alone never comes at a later start |
| `node <scratch>/probe/test_tmp_cost3.mjs`, five pairs at a load near 30 | The base: 1.17 to 1.34 ms of CPU with two folders and 7.09 to 7.50 ms with the login's `PATH`. The target: 0.47 to 0.53 ms and 1.32 to 1.57 ms, with 81 to 85 looks in 3 turns |
| `node <scratch>/probe/test_tmp_cost2.mjs`, 48 deep folders, at the same load | The target: 2.07 ms, 3.00 ms with a shut folder beside them, where round 1's target took 9.09 ms, and 2.73 ms with a folder on an exFAT disk |
| `node --expose-gc <scratch>/probe/test_tmp_memory.mjs` | 1,047 KiB for 255 worktrees, 13.2 MiB for 256 `PATH`s of 49 folders |
| `agentic mutate src/daemon/path-ways.ts` with ten breaks, over `path-ways.test.ts` | 9 red: the sureness of a way below a program, of a program's look, of a `.git`'s look, of the folder above and of the path's own look, each left out; the kind not asked; a thing in `/` not noted; the newest look kept in place of the first; the old notes left out. 1 survived: a refused look at `/.git` taken for an answer. It harms nothing, since every process may search `/` and nobody can put a `.git` there |
