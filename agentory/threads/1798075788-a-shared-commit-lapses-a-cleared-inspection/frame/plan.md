# Implementation Plan: a commit two branches share no longer lapses a cleared inspection

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Compare with git's own merge of the shared commits (H1) in both readers | At a file where those commits conflict, a merge that dropped nothing can lapse the inspection | chosen: it is what git itself takes as the base of a merge of the two, so a path the base did not move since is equal in it, and one the base moved or took back differs. It ends the false lapse of S1 and S2 and the missed one of L3 |
| Replace the single shared commit in the readings that lapse an inspection or owe a stage, and keep it in the others | A prompt still shows the base's work as the branch's in such a history | chosen: the smallest change that merges the second work item, and an inspector or a proofer can still judge what a prompt shows |
| Leave out the base's name in the daemon's walks | A base name that git no longer resolves leaves out nothing | chosen: it is the check's own walk, and today's walk does the same where the name resolves to nothing |
| No answer from git's merge reads as no shared commit | An older git costs an inspection after a merge of the base that brought a file | chosen: it errs toward a new inspection |
| How the interim commits of H1 are made, their author, date and message among it | | left to the build: they are read by the run that made them and by no ref, and no other program reads them |
| The names and the split of the units inside the two modules, and which file each case and helper stands in | | left to the build: a reader meets the answers of H1 and not the units |
| Each further comment or docstring outside `docs/` that says the reading takes "the commit" the two last shared | | left to the build: the proofer reads which of them the build rewrote and which hold as they stand, in `trail/phases/phase-N.md` under `## What this phase found` |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The daemon and the pull request check read a lapse against git's merge of the shared commits, so a cleared inspection stands over a commit two branches share, and a line the base took back lapses it. *Scope* items 1, 2, 3, 4 and 6; H1 | In `apps/desktop`: `node scripts/test-in-electron.mjs test/pr-check-shared-commits.test.ts` for S1 and S2, L1 to L6, N1 and N2 through the check's own script and the daemon's own reading; `test/commit-reads.test.ts` and `test/pr-check-gate.test.ts` unchanged for N3; `test/chain-test-runner.test.ts` for L7; the case file of the new module; `test/inspection-state.test.ts`, `test/gate-checks.test.ts` and `test/pr-check-records.test.ts`; the typecheck of `apps/desktop`. S1, S2 and L3 are shown red against the code before the change. A history in which the walk still owes a round names that round until phase 2, or stands in phase 2 | `b20c4ea69` |
| 2 | H1 | The daemon owes no review round for commits of the base, so Owlery merges the second work item. *Scope* item 5; S3 and S4 | In `apps/desktop`: `test/pr-check-shared-commits.test.ts` for S3, where the check and the daemon agree that no round is owed; `test/round-commits.test.ts`, `test/chain-standing.test.ts`, `test/chain.test.ts` and `test/build-stages.test.ts`; and S4 as the run on the real path, a daemon on two work items in real repositories with a stand-in for `gh`, since a merge on GitHub needs a push no agent makes: `test/daemon-stage-turn.test.ts` or a file beside it. S3 and S4 are shown red against the code before the phase | `7475193f9` |

Each phase closes in one crafter's spawn. Neither needs a cut into another pull request.

## Overlap with the release

Read on 2026-12-24. The issues 1922, 1807, 1926, 1928 and 1008 had a `frame/design.md` begun and not filled, and 1899 had none, so the rows stand on their issues.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| 1899, a pull request opened and merged by hand during a run | No file of *Scope* is expected in it. Its cases can stand beside S4's in the daemon's files on merges | either | A case added beside another merges without a rule to weigh |
| 1807, a daemon that ends between a decision's write and its commit | `apps/desktop/src/daemon/chain/standing.ts` or `apps/desktop/src/daemon/stage-records.ts`, where its fix reads what a stage left | 1907 | This work changes a few lines there, so the other item takes them by merging the base |
| 1008, cases that read too early | A daemon case file, if S4 lands in one it changes | 1907 | It rewrites waits of standing cases, which are read again at its merge of the base |

1922, 1926, 1928 and 1301 change the reading of a missing folder, a branch's rename, a dialog and the Changes tab, and meet none of the files of *Scope* by their issues.

## Operational impact

- No migration, setting or dependency comes with it.
- A connected repository's workflow fetches the check at the release it is pinned to. Until its workflow is moved to a release that holds this work, the check there can say lapsed where the daemon says cleared, and in L3's history the reverse. The window already says both answers where the two differ on an open pull request.
- With more than one shared commit, a reading adds two git runs for each commit past the first and leaves unreferenced objects, which git's own cleanup removes. With one, it runs as many commands as before.

## Judgments of the run

Which prefix the pull request's title takes: `fix:`.

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-24 | Which prefix the pull request's title takes: `fix:`. | The work ends a wrong reading of an inspection, and adds no setting and no act | `docs/roadmap.md` *Releases and the tracker* |
