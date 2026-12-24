# Grounding: a commit two branches share no longer lapses a cleared inspection

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/aicd.md` *The three states, as Owlery reads them* | Which paths lapse an inspection, and that the commits of the base a merge brought are not walked. The conditions stay, and *Scope* item 5 brings the daemon's walk to the second |
| `docs/architecture.md` *Records are committed to the repository* | The daemon and the check read a merge of the base after the inspection by one rule, so *Scope* items 2 and 3 change both in one pull request |
| `docs/architecture.md` *Overall layout* | A new subject takes a module of its own, so H1 stands in two new modules |

## Facts

Each probe ran the tree's own `apps/desktop/src/daemon/commit-reads.ts`, bundled, and the tree's own check, in small repositories made for the run, with git 2.54.0. Each history was read as the tree reads it and with H1 in place of the one shared commit.

| # | Fact | Label |
|---|---|---|
| F1 | The defect stands in the tree. S1 lapsed at the file the common commit wrote, and S2 lapsed there where the branch changed that file too, as a merge commit and as a fast-forward alike | `executed`: the probe's histories S1 and S2, `node test_tmp_shapes.mjs` |
| F2 | What produces it: `git merge-base` prints one of the shared commits, and in the probe it was the one with the newer date. The compared commits then differ by what only the other one holds. In S1 it is the head's side that has two, and in S2 the cleared commit's | `executed`: the same run, which printed the count of shared commits on each side |
| F3 | The check has the same defect and gave the daemon's answer in each history of the probe. With H1 in both, they agreed again in each. Changed in one alone, they would disagree in S1 and S2 | `executed`: the same run, which read each history with both |
| F4 | Today's reading also errs the other way. In L3 one order of the two dates read the inspection as cleared in both readers, though the head's merge had dropped the base's change. With H1 it lapsed in both orders | `executed`: the same run, for the base's own line, and `node test_tmp_more.mjs` for the common commit's line, where the daemon left the file out of its list |
| F5 | With H1, S1, S2 and N1 read cleared, and L1, L2, L4, L5 and L6 lapsed, in both readers. Where the shared commits conflict and the base resolved the file as the head had, the inspection lapsed today and with H1 | `executed`: the two runs |
| F6 | The daemon's walk of the branch's own commits errs where the common commit is the newer one: it listed the base's file as changed by the branch, and the base's commit as one no round read. With the base's own name left out it listed none. The check's walk leaves the base out already, so there the daemon can owe a review round that the check does not ask for. Phase 2 narrowed this (`trail/phases/phase-2.md`): a plain commit of the base listed there owed no round, since the order's count of the change left the base out already. A merge of the base whose resolution a party wrote owed one | `executed`: the last lines of the first run; the check's walk is read in `pr-check/skills/code-review/scripts/chain_check.py` |
| F7 | One order of the dates brings F1 and the other brings F6, so a change of the lapse's reading alone leaves the second work item unmerged in one of them | from F1 and F6 |
| F8 | The commits that the head and the base's name both hold are the ones the shared commits hold, so where there is one shared commit, leaving out the base's name gives the walk of today | read of `git merge-base`'s definition |
| F9 | The reading of `Test runner` takes a commit's name and reads the file in that commit, so the shared state has to stand as a commit there | read: `apps/desktop/src/daemon/test-runner.ts`, `apps/desktop/src/daemon/hotfix-prefix.ts` |
| F10 | The daemon runs `git merge-tree --write-tree` already, for the test of a merge and for what a merge dropped | read: `apps/desktop/src/daemon/merge-tree.ts`, `apps/desktop/src/daemon/merge-drops.ts` |
| F11 | The table of merges in `apps/desktop/test/pr-check-gate.test.ts` holds the check and the daemon to one answer for each history, a round owed among it. Its histories have one shared commit | read |
| F12 | The size check allows a file of `apps/desktop/src` and `apps/desktop/test` 1000 lines. `apps/desktop/src/daemon/commit-reads.ts` holds 654, `apps/desktop/test/pr-check-gate.test.ts` 593 and `apps/desktop/test/daemon-stage-turn.test.ts` 428 | `executed`: `wc -l`; the limit is read in `scripts/file-sizes.mjs` |
| F13 | The daemon's S4 was not run through a daemon. The reading it stands on is F1 and F6 | `unverified`: phase 2's case answers it |
| F14 | L7 and N2 were read and not run: the reading of a check's name takes the same single shared commit as F2 | `unverified`: phase 1's cases answer them |

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Take a path as changed by the base only where it differs from every shared commit | The base removes a line that one shared commit holds and the other lacks. The base then equals the one that lacks it, so L3 reads as cleared | It lets an inspection stand over a change of the base |
| Choose a better one of the shared commits, such as the one on the base's own line | Its tree still lacks what the common commit wrote, so S1 and S2 lapse | It keeps what produces the defect |
| Read which commits the base gained since the cleared commit, and take the paths they wrote | A merge into the base that dropped a line wrote no commit of one parent, so each merge of the base has to be read by its resolution as well, one git run for each | It costs more on each read and has more cases to get wrong than one comparison of trees |
| Lapse where there is more than one shared commit | S1 and S2 lapse | It is the defect |
| Take one shared commit where there are more than two, and H1 for two | A work item started from two others' work meets the defect, and L3's error | The third commit takes the same step again |
| Start the first merge into the base as a squash merge | The way a repository merges is the person's choice | It works around the defect outside the reading |
| Change the lapse's reading alone | In one order of the dates a review round is owed for the base's own commits, and the merge the issue asks for is not made (F7) | It leaves the issue's first item open |
| Put H1 into `apps/desktop/src/daemon/commit-reads.ts` and `pr-check/skills/code-review/scripts/chain_check.py` | A reading that merges and writes objects stands among reads that print what git holds | It is a subject of its own, as a merge's resolution is |
