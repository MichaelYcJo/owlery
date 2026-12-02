# Phase 1: 1796195986-a-merge-of-the-release-branch-lapses-every-inspection

## What this phase found

**The frame held, and the build took it as written.** H1 and H2 of `frame/design.md` *Data & interfaces* gave each condition the code needed, and no sentence of the frame had to be departed from. The phase's code is commit `c7565f95`.

**The *Unverified* item the spawn left to this phase: the chain command's `owed` reads #553's records, which the plugin wrote, without refusing a line.** The chain command was built from the phase's tree with `pnpm run build` in `apps/desktop`. It was run in a `git clone --no-local` under the phase's scratch directory, at `5df4c8d0` on the branch `fix/553-a-pull-request-opens-without-its-shots-links`, with `refs/remotes/origin/release/v0.3.2` set to `77c9999f`. The command was `ELECTRON_RUN_AS_NODE=1 OWLERY_RUN_DIR=<scratch>/run <Electron> apps/desktop/dist/chain.js owed`, the line the launcher `owl-chain` runs (`apps/desktop/src/daemon/pane-chain.ts#launcherText`). It exited 0 and printed `{"step":"cleared","round":3,"commit":"32f5bd1591e13a43abaabc56fc0e9b712271010b"}` and nothing else (`executed`). So it owes no inspection and no round at #553's merged head. At #491's `b60979ed`, on the branch `test/491-a-gh-stand-in-spins-for-ever`, the same command printed `{"step":"gate","round":2,"head":"b60979ed6acadfa718d6852a7250b672161c639d"}` (`executed`). The gate comes first there because the merge moved `.github/workflows/owlery-inspection.yml`, a path of the gate's input. The round that resolution owes is phase 2's (H3).

**The check on the real path** (`executed`, in the same clone with `--baseline 77c9999f`, the framer's ready payloads in `GITHUB_EVENT_PATH`):

- At `5df4c8d0`, the phase's check exited 0. It printed only the payload's body notice, and no line of `inspection.md` or of `trail/rounds/round-3.md`.
- At `5df4c8d0`, the check at `4889cda4`, whose `pr-check/` and `apps/desktop/src/` are those of `7bb1ea5f` (`git diff --stat 7bb1ea5f 4889cda4 -- pr-check apps/desktop/src` printed nothing), exited 1 and printed the lapse at `apps/desktop/src/daemon/chain-command-stages.ts`. This is the red side of *Done when* items 1 and 2 on the real path.
- At `b60979ed`, the phase's check exited 1. It printed the gate behind HEAD at `.github/workflows/owlery-inspection.yml` and `the inspection lapsed: the resolution of merge `b60979e` changed `apps/desktop/test/chain-gate.test.ts` after the cleared commit `8ea3b94`, outside the closing records; a new inspection is owed at HEAD`.
- At `6ce447fb`, the phase's check printed the lapse at that work item's `trail/rounds/round-3.md`, as the framer's run of the older check did. A commit of the branch's own wrote that path.

**L1 of `frame/plan.md` *Alternatives considered*, the order each reader names, was taken as follows.**

- A merge whose resolution cannot be read is named first, the oldest such merge.
- Next come the paths the pull request still changes, in the order `git diff <fork> HEAD` prints them. At such a path, a commit of the branch's own is named before a resolution. The sentence then stays the one the check gave before this work.
- A resolution names the oldest merge that changed the path.
- Last come the paths whose change a commit took back, in the order `git diff <cleared> HEAD` prints them.

The agreement case in `apps/desktop/test/pr-check-gate.test.ts` holds both readers to that order. Its rows of a hand-resolved merge, a resolution inside the work item's records and a merge of three parents compare each reader's whole sentence.

**L2, how *written* is gathered, was taken as follows.** Each reader lists `git rev-list --reverse --parents HEAD ^<cleared> ^<base>` once, and only where git names both forks. It reads a commit of fewer than two parents by its own paths, and each other commit by H1. It does this whether or not a path of *still* and *moved* stands, so a merge that cannot be read lapses the inspection even where no path moved. The cost is one remerge per merge after the cleared commit.

**A gap the frame left, filled here: the daemon's gate needed a reading of its own.** `apps/desktop/src/daemon/chain/standing.ts` read the gate's dropped paths through `pathsSinceCleared`, with the gate input's pathspecs. Once that function reads resolutions, the gate would have paid a remerge for every merge after its run, and the gate reads trees alone (`frame/design.md` *Scope*, "the gate arm's reading of trees is unchanged"). The phase added `commit-reads.ts#pathsDroppedSince`, which gives the base-dropped paths from trees alone, with the gate's pathspecs. `pathsSinceCleared` lost its pathspecs parameter, which only the gate passed. Judged against `frame/design.md` *Scope* item 3 and the bullet on the broad gate after a merge. The proofer reads the result.

**Two choices inside H1, each judged against H1's own sentence.**

- Only the daemon runs git with `GIT_CONFIG_GLOBAL=/dev/null` and `GIT_CONFIG_NOSYSTEM=1`, as H1 states. The check runs git as its other readers do. The pull request's runner holds no person's configuration, and a check that drops the system file could lose a `safe.directory` entry the runner sets.
- The daemon's module also passes `-c log.showSignature=false`, as the check's `pr-check/lib/gitcmd.py` does for every command. The answer for a command that failed with no error output is the check's sentence, `` `git <command>` exited N ``, so both readers name a failure alike.

**What turned red (`executed`, `agentic mutate` against the committed `c7565f95`).**

The check, `chain_check.py`, run against `test/pr-check-gate.test.ts -t merge`: 5 mutants, 4 red.

- Red: a held path that no commit wrote, lapsing as `differs`.
- Red: every held path counted as the branch's own. This is the rule at `4889cda4` for those paths.
- Red: an unread merge ignored.
- Red: the branch's own commits left out of *written*.
- Survived: the guard `path not in kept` removed from the last loop. The mutant is equivalent for every history the check reads. A path of *still* and *moved* that no commit of the branch's own and no resolution wrote took its content at HEAD from git's merge of the base. So the base moved it between the cleared commit's fork and the head's, *based* holds it, and the loop skips it by `path not in based` already. The guard stands so that the check reads as `commit-reads.ts#pathsSinceCleared`, which held the same guard before this work.

The daemon's `commit-reads.ts`, run against `test/commit-reads.test.ts` and `test/pr-check-gate.test.ts -t merge`: 5 mutants, 5 red.

- Red: a path only a resolution wrote, named as the head's.
- Red: every held path named as the head's.
- Red: the unread merges dropped.
- Red: the branch's own commits left out.
- Red: `pathsDroppedSince` without the folder's exclusion.

The daemon's `merge-resolution.ts`, run against `test/merge-resolution.test.ts`: 2 mutants, 2 red.

- Red: the person's environment in place of `RESOLUTION_ENV`, which S9's case catches.
- Red: the count of parents tested as fewer than one.

The daemon's order, `chain/step.ts`, run against `test/chain.test.ts`: 1 mutant, red. An unread merge was read as kept.

The inspection's state, `inspection-state.ts`, run against `test/pr-check-gate.test.ts -t merge`: 1 mutant, red. The finder skipped an unread merge.

The check's `lib/merge_resolution.py`, run against `test/pr-check-gate.test.ts -t merge`: 1 mutant, red. With the count of parents not tested, a merge of three parents was read, and the agreement case failed.

`frame/design.md` S1 asks that the agreement case and the reading's case be shown red against the code at `7bb1ea5f`. The build showed it through the second mutant of each reader in place of a checkout of that code. In the check, `if True:` returns `differs` at every held path, which is the loop at `4889cda4`, and the agreement case failed. In the daemon, every held path named as the head's is the reading at `4889cda4`, and the run over `test/commit-reads.test.ts` and the agreement case failed. `agentic mutate` prints no case's name for a run of several mutants, so neither run says which row turned red. The real path's red side is the run of the check at `4889cda4` above.

S2 held in the code before this work (`frame/design.md` *Scope* item 4), so its case was shown able to fail through the two guards that hold it, each run against `test/pr-check-gate.test.ts -t 'owes no round'`. Both turned red.

- The check's `follows` without `^<base>` listed the base's commits the merge brought, and the S2 and S7 cases failed.
- The daemon's `standing.ts` reading the rounds' change with no shared commit failed the S2 case.

**Cases added or changed** (`executed`, each file green under `node scripts/test-in-electron.mjs` at `c7565f95`):

- `test/merge-resolution.test.ts` is new, with four cases: H1's paths, the counts of parents, a git that cannot remerge, and S9.
- `test/commit-reads.test.ts`: the reading's case now holds a clean merge as no path, a resolution naming its merge, and a merge of three parents as unread.
- `test/pr-check-gate.test.ts`: the agreement case's rows of S1, S3, S4, S5 and S6, and new cases for S2 and S7.
- `test/chain.test.ts` and `test/inspection-state.test.ts`: the order and the state over the new kinds of lapse.

S11 is `read` from the rule at `4889cda4`, and the frame owes it no case.

**The phase boundary's runs** (`executed`, at `c7565f95` with the tree clean):

- `pnpm run typecheck` in `apps/desktop` exited 0.
- `node apps/desktop/scripts/tests-reading.mjs` over the 15 paths the phase changed printed 135 files. One `node scripts/test-in-electron.mjs` run over its 110 files outside the `app` layer exited 0: 108 files passed and 1892 cases passed. `test/pane-memory.test.ts` and `test/pane-first-start.test.ts` were skipped whole, because each runs only where its environment asks for a real Claude Code pane.
- The launcher printed two `pty` files past their layer's budget of 60 s: `test/chain-pull-request.test.ts` at 81.6 s and `test/chain-start.test.ts` at 60.6 s. The phase changed neither file, and both passed.
- `OWLERY_BACKGROUND=1 pnpm run test:app` exited 0: 26 files, 258 cases passed and 11 skipped.

**The read of the range.** `agentic range agentory/threads/1796195986-a-merge-of-the-release-branch-lapses-every-inspection --from 4889cda4 --out <scratch>/phase-1/range.txt` wrote 2639 lines for `4889cda4..7677a569`, and the file was read to its last line.

- It found one comment HEAD contradicted. The doc comment of `Standing.droppedSinceGate` in `apps/desktop/src/daemon/chain/step.ts` named `commit-reads.ts#pathsSinceCleared` as its reading. It now names `pathsDroppedSince`, in the commit that records this paragraph. After the fix, `pnpm run typecheck` exited 0 and `node scripts/test-in-electron.mjs test/citations.test.ts test/chain.test.ts` passed 46 cases (`executed`).
- One coordinate of the frame no longer names a case at HEAD. `frame/design.md` *Removes*, the fourth row, names `apps/desktop/test/commit-reads.test.ts#gives the paths at which a merge of the base after a cleared commit lapses its inspection`. The case is now named `gives where a merge of the base after a cleared commit lapses its inspection, ...`. The frame is not the build's to rewrite.
- `git grep -n -i -e "base's own content" -e "merge's own" -e "brought only" -e "brings only" -- ':!agentory/threads/1796195986-a-merge-of-the-release-branch-lapses-every-inspection'` printed ten lines. `docs/iadd.md` lines 124, 128 and 173 and `docs/product.md` lines 27 and 35 are policy text that `frame/design.md` *Rule changes* rewrites at the settle. `docs/roadmap.md` line 63 states what release 0.3.0 shipped. `step.ts` line 122, `commit-reads.ts` lines 224 and 369, and `commit-reads.test.ts` line 297 describe the rounds' walk, which leaves a merge's own change out, and the comparison of trees, which counts it. Phase 1 changes neither, and phase 2 changes the rounds' walk (H3). The search is a sample: it finds only the spellings it holds.

**A file past 700 lines.** `wc -l pr-check/skills/code-review/scripts/chain_check.py` prints 3068, up from 2987 at `4889cda4`. The phase added `written_since` and two kinds of sentence to the file the check's arms stand in. Splitting the check is no part of this work. The repository's bound on file sizes does not read `pr-check/`, and `test/file-sizes.test.ts` passed.
