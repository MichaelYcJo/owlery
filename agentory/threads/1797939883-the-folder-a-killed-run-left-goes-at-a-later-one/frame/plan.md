# Implementation Plan: 1797939883-the-folder-a-killed-run-left-goes-at-a-later-one

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Remove the folder a killed run left, and leave the sender of the `SIGKILL` as it is | Each kill still leaves a folder until the next run. | chosen: the sender stands outside the repository, nothing can run at a `SIGKILL`, and the removal is what the issue asks to change (`frame/grounding.md` *Facts*, its second group). |
| Two removals under one rule, the launcher's and the product's | One side's rule is changed and the other's is not. | chosen: each maker removes its own, so each works without the other. Both documents state the rule. |
| A folder goes only where its maker has ended and its command is known not to run (H2) | A maker killed in the moment between the start and the write of the id leaves a folder that stays for good. | chosen: a folder too many costs its size, and a folder too few costs a running command its files. |
| The file `command` in the folder, and no reading of the machine's processes | The id goes to another process, and the folder stays until it is free. | chosen: it is exact where the reading of processes misses `/bin/sh`, and it errs to the folder that stays. |
| A folder with no maker's id, or of a runner of an older build, stays | 37 MB stay on a machine such as this until a person removes them. | chosen: nothing tells its maker or its command, and in doubt the folder stays. |
| The runner's folder joins `apps/desktop/src/daemon/gate-folders-left.ts` | One module knows two kinds of folder. | chosen: it is one subject, the removal of the product's run folders that a maker left, with one rename, one log and the same callers. |
| The removal takes a check's run's folder by the whole name and its owner too | A folder a hand named `owlery-gate-<id>-more` stays. | chosen: one rule for three prefixes, and it narrows what is deleted. |
| The launcher waits for the removal before it exits, and for nothing else | A slow disk delays the end of a run that found much to remove. | chosen: without the wait a short run would be over before the removal, and the next run finds the folder again. |
| The words of the lines | A person reads other words. | left to the build: a line names the folder and, where it was removed, its maker's id, and no program reads it. |
| Which unit writes the file `command`, and how the launcher and the runner hand it the process | One writes it late. | left to the build: H2 states when each content stands. |
| Which test file holds the cases of the runner, and how a case hands in another owner | A case stands far from its kin. | left to the build: no reader breaks on either place. |
| A further comment or case that states the old name or the old removal | A reader takes the old rule from it. | left to the build: the reader is the proofer, and the record is `trail/phases/phase-N.md` under `## What this phase found`. |

## Phases

The narrow runs are `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and each test file that `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, run in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>`. The suites are `pnpm --filter @owlery/desktop run test:unit` and `pnpm --filter @owlery/desktop run test:app`. Every case ends the processes it starts by their ids, and one that reads the machine's `/tmp` says nothing of a folder it did not make.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A launcher of the suite removes the folders under `/tmp` that killed launchers left, and names each. *Scope* items 1 and 3, items 2, 5 and 7 for the launcher; H1 to H3 for `owlery-suite-`; S1, S3 to S7 and S9 to S11 of the launcher; of `## Rule changes`, the items on `docs/testing.md` and `docs/testing.ko.md`. | The narrow runs, files of `test:unit`. For the issue's three *Done when* items, a run on the real path that is a case: it starts the launcher handed the person's shared temporary folder, ends it by `SIGKILL`, sees its folder stand while its vitest runs, ends that vitest, runs the launcher again, and finds the folder gone. | `d3692a23e` |
| 2 | H1 to H3, and #1760's `apps/desktop/src/daemon/run-makers.ts` | The daemon's start and each later run remove the folder a killed runner of a heavy command left, and name it. *Scope* item 4, and items 2, 5 and 7 for the runner and a check's run; H1 to H3 for `owlery-heavy-` and `owlery-gate-`; S2 to S11 of the product; of `## Rule changes`, the items on `docs/architecture.md` and `docs/architecture.ko.md`. | The narrow runs, files of `test:unit`. For the issue's first two *Done when* items, a run on the real path: the built chain command's `run` in a temporary repository whose heavy command waits on a file, its runner ended by `SIGKILL`. A second `run` leaves the folder and the command goes on. Once the command has ended, a third `run` removes the folder and its error output names it. | `d79bf5773` |

Phase 1 can merge alone, and it touches no file that #1760's work item changes but `scripts/suite-reads.mjs`. No phase spawns an agent. Phase 2 changes `apps/desktop/src/`, an input of `test:app` (`agentory/config.json`, `Check inputs`), so that suite's files run too. The screenshot run is owed by none.

## Overlap with the release

Read on 2026-12-22: the issues below, #1760's branch with its frame, and the paths the branches of #1739, #1755 and #1800 change. #1773's frame was still being written.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1760 with #1781 and #1761 | `apps/desktop/src/daemon/gate-folder.ts`, `gate-folders-left.ts` and `run-makers.ts` beside it, comments of `chain-command-stages.ts`, `daemon-gate.ts` and `daemon.ts`, `scripts/suite-reads.mjs`, and the two paragraphs of `docs/architecture.md` in other sentences | #1760 | Phase 2 builds on its reading of a maker. Its H1 reads a run whose maker has ended as ended, so before a second run for the load it may end a killed runner's command that this work leaves its folder. The two agree: one ends the process, and the folder goes after it. |
| #1773 with #1774 | A comment of `apps/desktop/src/daemon/chain-command-stages.ts`. #1774 adds a case that reads that a signalled `run` leaves no folder, which H2 does not change. | either | They meet in text alone. |
| #1800 with #1816 | `docs/architecture.md` and its Korean twin, in another section | either | They meet in no paragraph. |
| #1739 | None | either | It changes the merge of a pull request. |
| #1755's group | None | either | It changes cases and `apps/desktop/src/daemon/release-merge.ts`. |

## Operational impact

From this work on, a run deletes folders it did not make: under `/tmp`, those of `design.md` H3 and no other. A person who wants to keep such a folder renames it. Folders made before the change stay until a person removes them. No setting turns the removal off, no migration is owed, and no dependency is added. The version is not moved by this work item.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-22 | What did the reading of the frame against the issue propose? 0 proposals: 0 agree, 0 agree with a change, 0 reject | The frame as the framer handed it back, in the commit that holds this row. *Done when* item 1 stands in H1, item 2 in *Scope* items 3 and 4, item 3 in S1. | AgenticSeal's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-22 | Which prefix the pull request's title takes: `fix:`. | The issue's title | the titles merged into the release branch |
| 2026-12-22 | Do the two gaps phase 1 filled hold? Yes. H2 now states that a failed removal writes `none` back, and phase 2 does the same. The further sentence of `docs/testing.md` and its Korean edition on what a cut removal left stands beside those of `## Rule changes`. | `trail/phases/phase-1.md` | the issue's *Done when*, S9 and S10 of the frame |
| 2026-12-22 | Is phase 1 reviewed before phase 2 is built? Yes. It deletes folders, phase 2 takes the same rule over, and it waits for #1760's merge meanwhile. The round after phase 2 reads what came since. | the order of the release | `agentory/threads/1797939883-the-folder-a-killed-run-left-goes-at-a-later-one/frame/plan.md` *Phases* |
| 2026-12-22 | Does a maker's own removal rename the folder first? Yes. Killed inside it, the launcher left a folder with no file `command`, which no later removal takes. H1 and S9 now state it, and phase 2 does the same for the runner. | `trail/rounds/round-1.md`, finding 1 | the issue's second *Done when* item |
| 2026-12-22 | Does a run that measures (`OWLERY_TEST_ALONE=1`) begin the removal? No. It would delete files beside what is measured, and the next run that measures nothing takes the folders. | `trail/rounds/round-1.md` *Not judged* | `docs/testing.md` *The runs of a work item* |
| 2026-12-22 | Which round reads the fixes of round 1? The one after phase 2, which reads the work since `00f053954` whole. Phase 2 is built on them once #1760 has merged. | `trail/rounds/round-1.md` | AgenticSeal's `skills/core/SKILL.md`, *No fix that no round reads* |
| 2026-12-23 | Where is `frame/design.md` behind the build? In four places that review round 2 found, each judged right in the build. *Removes*: the case that leaves an ended runner's folder is gone, and the case of a file `command` that is absent, empty or holds anything else takes its place. *Rule changes*: the documents also say that a removal renames the folder first and that a run that measures removes nothing, and the `check:` line also names `apps/desktop/test/heavy-run-killed.test.ts`. H3: a folder of the second form was judged by the removal that renamed it, or renamed by its own maker, which knows that its command had not started or had ended. *Scope* item 3: a run that measures begins no removal. The frame's own text stays as it was framed. | `trail/rounds/round-2.md` *Nits* | the code and both editions of the documents at `398bcce93` |
