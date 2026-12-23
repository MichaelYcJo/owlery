# Implementation Plan: a merge with a later edit is taken back

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Copy the written text, stage what stands at the merge's paths, read again, and run `git merge --abort` | A staging git refuses, such as an empty nested repository, leaves a merge standing that `git merge --abort` alone took back | chosen: it takes the merge back in every other state found (`frame/grounding.md` F4, F6), and the staging makes git refuse over a file saved later. A failure is reported and tried again as now (A6). |
| The copy is made before every take-back, and only where something was written | Each take-back reads the merge's paths once more | chosen: git drops text also where it does not refuse (F5), and git's own record of its merge tells what was written (F7). |
| Where git keeps no such record, each standing file at those paths is copied | The sentence names files nobody wrote in | chosen: a copy too many loses nothing. |
| The copies are plain files in the run folder | They take disk until the work item goes | chosen: the archive keeps its files so, a person opens them in any editor, and `docs/product.md` lets Owlery delete no work of a person unasked. |
| The copy is named in the stage's failure (H2) | The sentence is long where many files were written | chosen: it outlives a rest (F10), and the window draws it with no change. |
| The mark `refused` goes, and a limit rests the chain after every failed take-back | A take-back that can never work is tried once after the rest, and that start is refused with why | chosen: git's words do not tell the causes apart (F14). |
| The take-back and the store of copies are two new modules (*Scope* items 1 and 2) | | chosen: one acts on git, the other keeps files, and neither is the subject of a module that calls them. |
| The git commands that find the written text and that stage it, and the names and arguments of the units | | left to the build: only the daemon's own modules call them, and A2's cases hold what they give. |
| How a copy is made to appear whole (H1) | | left to the build: no reader sees the way, only the result. |
| The words of a sentence outside H2 and H3, such as why a copy could not be made | | left to the build: a person reads them and no program does. |
| Each further comment or case that says git can refuse a take-back over an edited file | | left to the build: the proofer reads which ones it rewrote in `trail/phases/phase-1.md` and `trail/phases/phase-2.md` under `## What this phase found`. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A merge of the base that Owlery began is taken back whatever was written in it, with a copy kept first and named where the chain stops. *Scope* items 1, 2 and 4, H1, and H2 in the sentence of a stop: A1 to A7, A9 and A12, but for the stage's clause of A7. | In `apps/desktop`, the files that `node apps/desktop/scripts/tests-reading.mjs <the phase's paths>`, run from the repository's top, prints, each through `node scripts/test-in-electron.mjs`; and `pnpm run typecheck`. The cases of A2 to A4 run the daemon's own functions on real git in a real worktree, in the new `apps/desktop/test/merge-take-back.test.ts`. A1 and A7 stand on a real daemon and real git, with the fake agent. | `43c033ca3` |
| 2 | H1 | A take-back that no stop reports names its copy on the pass's stage, a person's start says what an abort drops, and the copies go with the work item. *Scope* items 3, 5, 6 and 7, the rest of H2, H3, and every item of `## Rule changes`: A7's clause, A8, A10 and A11. | The same commands over the phase's paths, the built-app files among them under `OWLERY_BACKGROUND=1 pnpm run test:app`, once at the phase's end; and `node scripts/documents-check.mjs`. A8's case ends a real daemon during a pass and starts another on the same run folder. The run on the real path starts agents, so the orchestrator takes it: `pnpm --filter @owlery/desktop run role:run:merge`, which shows that a merge a real crafter makes is still taken as made. | `fdbd5ec7c` |

Each phase is one crafter's spawn. Nothing is cut: phase 1 alone would drop the word of a copy at a rest and at a daemon's start. The phases add a few lines to `apps/desktop/src/daemon/daemon-chain-run.ts`, which stood 14 lines under its limit at the frame (F9), so what does not fit goes into the two new modules.

## Overlap with the release

Read on 2026-12-24, in each item's issue, and in the frame of #1876, #1855 and #1271 where one stood in its worktree, uncommitted. #281, which this work was to read beside, merged into `release/next` as `5ef761397`. It changes neither the merge's modules nor the rule this work changes. It changes `apps/desktop/src/daemon/daemon-chain-stage.ts` and other sections of the two architecture documents.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1892 (with #1510) | expected: `apps/desktop/src/daemon/daemon-chain-run.ts` and `apps/desktop/src/daemon/daemon-chain-start.ts`, which it needs to stop a chain whose pull request merged; and *Code runs the order, the orchestrator judges* of both documents | #1875 | This work adds a few lines to each file. The first is near its limit, so whichever merges later reads its count after the merge of the base. |
| #1884 (with #1878, #1877) | expected: `apps/desktop/src/daemon/daemon-wiring-work-items.ts`, and `apps/desktop/src/daemon/daemon-chain-start.ts` where a hold passes | #1875 | It is the larger of the two. This work adds one drop beside the ones a deleted work item has. |
| #1894 | the same section of the two documents, in another rule | either | It changes `apps/desktop/src/daemon/daemon-pull-request.ts` and `apps/desktop/test/daemon-bring-up.test.ts`, which this work does not. |
| #1271 (with #1084) | nothing expected but the two documents | either | One daemon on a run folder is what keeps two take-backs apart, and nothing here waits for it. |

#1876 and #1855 change panes and the window, which this work does not.

## Operational impact

No migration, no environment variable, no dependency, and no change of the protocol. The run folder gains the folder `taken-back/`, which an earlier build leaves as it stands. That build does not remove it with a deleted work item.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-24 | Which prefix the pull request's title takes: `fix:`. | A merge Owlery began stays for the person to clean up by hand, and where git takes it back, what the pass wrote is lost. | AgenticSeal's `skills/commit-pr-convention/SKILL.md` |
