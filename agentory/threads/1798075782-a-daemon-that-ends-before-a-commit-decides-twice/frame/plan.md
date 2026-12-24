# Implementation Plan: a daemon that ends before a commit decides twice

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The next run finds a cut judgment in the worktree's record and commits it | A judgment that was made on a tree a person has since changed by hand is kept. | chosen, because one decision, one step and the person's word then stand together, and no session is paid twice (`frame/grounding.md` F1, F2, F7) |
| A settlement or a weighing matches where its sentence names the round and exactly the findings the chain would settle now: each open finding for a settlement, each open `should` for a weighing. The block also has to read as the daemon writes one: made by the orchestrator or Owlery, with grounds for each finding, on the blob of the round's record at the head, with the `heavy:` line the daemon writes for those values, and, for a settlement, with values that settlement could give (amended 2026-12-24 by the orchestrator, by `trail/phases/phase-1.md`). The newest match counts | After an edit by hand that changed which findings are open, the judgment is asked again and the earlier decision stays in the record. | chosen, because a judgment on other findings is another judgment |
| A filing step matches where it is a step by `owlery` whose `does:` and `how:` are the ones Owlery would write for the same round, findings and headings, or, where the decision was found and no step matches both, the first below that decision, and above the next one a judgment wrote, whose `does:` is, taken or left (amended 2026-12-24, by rounds 1, 2 and 3) | A build that words the step otherwise gets a second one, and so does a branch renamed in the window where the decision is asked again. Where two decisions stood without a step, a step written late for the first is taken for the second. | chosen, because the text names the round and each finding, and a looser match could take another round's step for this one |
| A ruling matches where a decision or a step by `orchestrator` holds grounds that open as H1 states, with the run of the question now owed. The search answers whether one stands | A ruling an earlier build left uncommitted is asked again, as today. | chosen, because it is exact and stands in the record |
| The search also takes a match the head already holds | A settlement or a weighing that leaves every finding to fix is still told by its round's number alone, as before this work (amended 2026-12-24, by round 1). | chosen, because the commit of a person's word can carry the blocks before the chain runs (`frame/grounding.md` F11) |
| The search runs before the prompt is written, and before Owlery's own settlement or weighing | One read of a small file more for each judgment. | chosen, because a search after the answer would have paid for it |
| What leaves `apps/desktop/src/daemon/daemon-chain-run.ts` so that it stays within its bound | A later change of the file meets the bound at once. | left to the build: nobody reads where the lines stand, and `apps/desktop/test/file-sizes.test.ts` holds the bound |
| The names and arguments in the new module, and how `recordJudgment` is handed what was found | The two phases differ in form. | left to the build: phase 2 stands on it, and reads it in `trail/phases/phase-1.md` under `## What this phase found` |
| How the cases make a cut without ending a process, and which layer of `docs/testing.md` the new files take | A case that restores a tree the daemon never leaves. | left to the build: nobody reads the form, and S10 holds the end of a real process |
| What the chain says while it commits a judgment it found | A person reads the sentence of the stage before for a moment. | left to the build: the chain goes on in the same turn, and no program reads it |
| Each further comment that says a cut judgment is asked again | A comment stays false. | left to the build: the proofer stands on it, and reads it in the phase record of the phase that changes the fact, `trail/phases/phase-N.md` under `## What this phase found` |

## Phases

The narrow runs of a phase are `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and each test file the phase changes or adds, with those that read the changed subject among what `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, run in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>`. The suite they belong to is `pnpm --filter @owlery/desktop run test:unit`. In the runs on the real path git and its hooks are real and the daemon is a running one. The orchestrator's session is the suite's stand-in, since what is held is the daemon's own act after the answer.

Each phase is one crafter's spawn, and the two are one pull request.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A settlement or a weighing that a daemon wrote and did not commit is committed once at the next start, with one filing step and with the person's word on it (#1807, and #660 for the settlement). *Scope* items 1, 2 and 5, and their parts of items 6 and 7; H2 and H3. | The narrow runs, with `apps/desktop/test/chain-judgments.test.ts` and `apps/desktop/test/chain-settlement.test.ts` unchanged. On the real path: S10, a daemon's process ended with `SIGKILL` in the commit, for the settlement; S2 and S3 by a second daemon on the first one's run folder. S1, S4, S5 and S8 beside them, and S9 by the module's own file. | 829dfddf6 |
| 2 | H2, H3 | A ruling on an inspector's question that a daemon wrote and did not commit is committed once at the next start (#660). *Scope* items 3 and 4, and the rest of items 1, 6 and 7; H1; both items of `## Rule changes`. | The narrow runs, with `apps/desktop/test/chain-inspection.test.ts`, `apps/desktop/test/judgment-records.test.ts` and `apps/desktop/test/chain-standing.test.ts`. On the real path: S6 and S7 by a second daemon on the first one's run folder. S8 for a ruling, and S9 for a record of an earlier build, beside them. | daaec969a |

## Overlap with the release

Read on 2026-12-24, when no other item of the release held a committed frame. The meetings are what each issue names, so the framer of the later item reads them again.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1922 | `apps/desktop/src/daemon/chain/standing.ts`: its issue names `standingOf` among the readers that look in the worktree alone, and *Scope* item 4 adds a read at the head there | #1807 | This change there is a few lines, and #1922 rewrites how the directory is found. |
| #1907 | `apps/desktop/src/daemon/chain/standing.ts`, where its fix of the shared commit reaches past `apps/desktop/src/daemon/commit-reads.ts` | the one cleared first | The two change different reads, so either order costs a merge of text. |
| #1899 | `apps/desktop/src/daemon/daemon-chain-run.ts`, only where its fix changes the run and not the pull request stage | #1807 | The file stands 6 lines below its bound, and phase 1 makes the room. |
| #1008 | `apps/desktop/test/chain-inspection.test.ts`, only where one of its early reads stands there | the one cleared first | The lines differ. |
| #1301, of release 0.19.3 | `docs/architecture.md` and `docs/architecture.ko.md`, in other paragraphs | #1301 | It is in review already. |

#1926 and #1928 meet this work nowhere by what their issues name.

## Operational impact

None: no migration, no new setting and no new dependency. A record this build writes reads in an earlier build, which takes the opening of a ruling's grounds as part of the text, and finds no grounds for the first finding of a settlement, since the line no longer opens with that finding's name. A record of an earlier build reads as before.

## Judgments of the run

Which prefix the pull request's title takes: `fix:`.

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-24 | Which prefix the pull request's title takes: `fix:`. | Two issues report one defect, and the work adds no function. | AgenticSeal's `skills/commit-pr-convention/SKILL.md` |
| 2026-12-24 | The pull request closes both issues. #1807, first item, one decision and one filing step at the head: read as a settlement and a weighing, each cut in the window. #1807, second item, a person's word on the first block's step is kept: read as the step marked taken, and the decision reversed too. #660, its one item, one settlement or ruling leaves one decision at the head, held by a case that ends the daemon between the write and the commit: read as reused, not taken out. | The runs are cases of `apps/desktop/test/chain-judgment-cut.test.ts`. #1807, first item: S1 and S2 for the settlement, S2 for the weighing, and S10, which ends a daemon's process with `SIGKILL` while a git hook holds the settlement's commit. #1807, second item: S3 for the reversal, and the weighing's S2 and S3 for the taken step. #660: S10 for the settlement and S6 for the ruling. S6 leaves the tree such an end leaves and starts another daemon, and ends no process: the write, the hook and the commit are the ones S10 ends a process in. | `docs/roadmap.md` *Releases and the tracker*, the rule on closing an issue |
