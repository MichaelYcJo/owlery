# Phase 2: 1796195986-a-merge-of-the-release-branch-lapses-every-inspection

## What this phase found

**The frame held, and the build took it as written but for one gap.** H3 and H4 of `frame/design.md` *Data & interfaces* gave each condition the code needed. The phase's code is the commits `46ce2d5a` and `2ccb0195`, and the comments and the case title the read of the range corrected are `4b4a0b46`. The one gap is below.

**A gap the frame left, filled here: a verifying round over a merge whose resolution cannot be read.** H4 states what the prompt gives for a merge whose resolution changed a path, and is silent on a merge that cannot be read, which H3 counts as one that owes the round. The phase's prompt names such a merge with why, and says to read what it changed with `git show -m`, and it gives the proofer no diff of it. A diff of the merge against its first parent would hold the base's content, which H4 keeps out of the round, and git cannot print the resolution of such a merge. Judged against H3 and H4. The proofer of that round reads the result: a merge of three parents or a git older than 2.36 is the only history that reaches it.

**L1, L2 and L3 of `frame/plan.md` *Alternatives considered*, each taken as follows.**

- L1, the order each reader names. Both walk the commits after the last round's target oldest first, and name the first commit of one parent that changed a path outside the work item's directory, or the first merge that has a resolution of such a path or cannot be read. The check's walk is one `git rev-list --reverse --parents HEAD ^<target> ^<base>`, the daemon's two reads of the same list (`commit-reads.ts#pathsOfCommits` and `round-commits.ts#mergesAfter`). The agreement case holds the check's sentence for each merge, and the daemon's step, `round` or not, to it.
- L2, how the merges are gathered. The check reads each merge's resolution while it walks, and stops at the first that owes the round, so a history with no such merge pays one remerge for each merge after the target. The daemon reads every merge after the target once in `standingOf` and once more in `roundStage`, only where a last round record stands.
- L3, how the daemon builds H4's diff. `round-commits.ts#roundChanges` takes `git log -p --reverse` over the commits of one parent that neither the target nor the commit the head last shared with the base holds, which prints no merge, then appends `git show --remerge-diff` of each readable merge under the same environment H1 gives. So a change a later commit took back shows in the diff, as every commit's own change does, and the chronology of a merge among its commits is not kept: the merges' diffs follow the commits'.

**A reading the check keeps from the gate's arm.** `follows` takes no merge where `pathspecs` is given, and its docstring says so: the gate's arm compares trees (`frame/plan.md` A12), so a merge a hand resolved reaches the gate only through the tree it left. The daemon's `pathsDroppedSince` is the same split on the daemon's side.

**What turned red (`executed`, `agentic mutate` against the committed tree).**

The check, `chain_check.py`, run against `test/pr-check-gate.test.ts -t 'gives one answer, in the check and in the daemon, for each merge'`: 3 mutants, 3 red.

- Red: a merge skipped in the walk with `if True: continue`.
- Red: `("unreadable", ...)` dropped, so a merge of three parents owes no round.
- Red: the test of `item/` replaced, so a resolution inside the work item's directory owes a round.

The daemon, each against the cases that hold it: `round-commits.ts` against `test/round-commits.test.ts` and `test/chain-prompts.test.ts`, 2 mutants, 2 red (`each.why !== null ||` removed from `owingRound`, `if (each.why !== null) continue;` removed from `roundChanges`); `build-stages.ts`, 1 mutant, red (`roundChanges` never used, so the prompt gives the two trees' diff); `chain/prompts.ts`, 2 mutants, 2 red (`mergesLines` returning nothing, and the sentence for a merge git made replaced by the other); `chain/step.ts` against `test/chain.test.ts`, 1 mutant, red (`resolved` no longer read); `chain/standing.ts` against the agreement case, 1 mutant, red (`resolved` left empty).

One run of the check's mutants went wrong and was run again: two `agentic mutate` runs of mine were started one after the other and overlapped, so the second found a mutant of the first still in the file and refused with `no baseline`. The first of them ended and restored the file, and the run was repeated alone with its result above. `git status` printed the tree clean after it.

`frame/design.md` S10 asks that the prompt's case be shown red against the code at `7bb1ea5f`. The build showed it through the `build-stages.ts` mutant, which gives the prompt the two trees' diff, and the first `chain/prompts.ts` mutant, which gives it no line of a merge: each turned a case of the prompt red.

**Cases added or changed** (`executed`, each file green under `node scripts/test-in-electron.mjs` at `4b4a0b46`):

- `test/round-commits.test.ts` is new, with five cases: H3's merges and the merges that owe a round, H4's paths and diff, a resolution that took the branch's side over the base's change, and `roundStage`'s prompt with and without a merge (S10).
- `test/pr-check-gate.test.ts`: each merge row that has a resolution outside the work item's directory, or a merge of three parents, gained the check's rounds line, and the agreement case now compares the daemon's step against it.
- `test/chain.test.ts`: the order owes a round for `resolved`. `test/chain-prompts.test.ts`: `roundPrompt` with merges.
- `test/chain-build.test.ts`, `test/chain-frame.test.ts` and `test/pr-check.test.ts` carry `resolved: []` in their `Standing`.

**The runs on the real path** (`executed`, `<scratchpad>/1796195986-a-merge-of-the-release-branch-lapses-every-inspection/phase-2/`).

- The check, in the phase-1 clone with `--baseline 77c9999f` and the framer's ready payloads, from this tree. At `b60979ed` it exited 1 and printed `trail/rounds/round-2.md:0  the last round's `target:` is behind HEAD: the resolution of merge `b60979ed` after it changed `apps/desktop/test/chain-gate.test.ts`, outside the work item's records; a verifying round is owed`, and the gate's and the inspection's lines of phase 1. At `6ce447fb`, where round 3 stands, it printed no line of a round record. At `5df4c8d0` it exited 0 and printed no line of a round record.
- The chain command built from this tree (`pnpm run build` in `apps/desktop`), `owed` through the Electron the launcher runs, in the clone at `b60979ed` on the branch `test/491-a-gh-stand-in-spins-for-ever`: `{"step":"round","round":3,...}`, where phase 1's build printed the gate; at `5df4c8d0` it printed `{"step":"cleared","round":3,...}` as before.
- A scratch repository made by the command's own `start` and `round` (`test_tmp_resolution_probe.sh`), after a merge of the base. With a conflict resolved by hand, with and without a commit of the branch's own, `owed` printed round 2, and the prompt it wrote named the merge and `shared.txt`, listed no `base-only.txt`, and held the resolution's diff with `one, on both`. With a merge git made and no commit of the branch's own, `owed` printed `{"step":"gate","round":1,...}`, and with such a commit it printed round 2, and the prompt said the commits hold merges git made, with no resolution to read, and listed `own.txt` alone.

**The phase boundary's runs** (`executed`, at `4b4a0b46` unless it says otherwise).

- `pnpm run typecheck` in `apps/desktop` exited 0.
- `node apps/desktop/scripts/tests-reading.mjs` over the 15 paths the phase changed printed 137 files. One `node scripts/test-in-electron.mjs` run over its 112 files outside the `app` layer, at `2ccb0195`, exited 0: 110 files and 1914 cases passed, 2 files skipped. After the last commit, the five files `test/chain.test.ts`, `test/chain-prompts.test.ts`, `test/round-commits.test.ts`, `test/merge-resolution.test.ts` and `test/citations.test.ts` passed together: 74 cases.
- The launcher printed two `pty` files past their layer's budget of 60 s: `test/chain-pull-request.test.ts` at 83.8 s and `test/chain-start.test.ts` at 64.3 s. The phase changed neither file.
- `OWLERY_BACKGROUND=1 pnpm run test:app` exited 0 at `2ccb0195`: 23 files and 258 cases passed, 3 files and 11 cases skipped.

**Files past 700 lines.** `wc -l pr-check/skills/code-review/scripts/chain_check.py` prints 3100, up from 3068 at the end of phase 1. The repository's bound on file sizes does not read `pr-check/`. No file of `apps/desktop/` passes 700.
