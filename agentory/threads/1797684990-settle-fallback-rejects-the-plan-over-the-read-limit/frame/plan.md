# Implementation Plan: the settle's per-object fallback rejects the whole plan where one record is over its read's output limit (#1605)

## Technical context

The tree as read at `8cf2f2bcc`.

- `apps/desktop/src/daemon/settle.ts` *readCommit*: the batch read and its fallback, which `frame/design.md` *Grounding* G1 shows rejecting through `records-place.ts#git`, and G2 shows rejecting at the base.
- `apps/desktop/src/daemon/records-place.ts` *git*: the reader the fallback calls today, with its limit of 16 MiB (G1, G4). This work does not change it.
- `apps/desktop/src/daemon/worktree-git.ts`: `BRANCH_OUTPUT_BYTES`, the batch's limit, which the fallback takes (G3).
- `apps/desktop/src/daemon/settle-removal.ts` *planSettle* and `apps/desktop/src/daemon/daemon-release-close.ts`: the two callers whose readings reject today (G1). Neither changes.
- `apps/desktop/test/settle-removal.test.ts` and `apps/desktop/test/daemon-settle.test.ts`: the cases of the plan and of the daemon's answer to it (G7).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Read each object alone with `execFile` of `git cat-file blob`, at `BRANCH_OUTPUT_BYTES`, awaited one at a time, and turn every error of that read into that object's reason, as #139's round 3 wrote it | A record past `BRANCH_OUTPUT_BYTES` is kept as unread where git could read it, as the batch already refuses it | chosen: G3 ran it green at the base. At the batch's own limit, every record the batch reads whole the fallback reads too, so a cut object changes only its own folder's result. |
| Keep the fallback's call of `records-place.ts#git` and catch its rejection as the object's reason | Beside a cut object, a record between 16 MiB and 256 MiB that git reads whole is kept as unread, where the batch reads it once the store is whole, so the plan keeps a folder only for its size and Done when 1 fails | rejected |
| Give `records-place.ts#git` a limit argument, or make it resolve on every error | Its docstring and its other callers, the setup of the records place and `settle-removal.ts`'s plan and commit, stand on its rejecting where git did not run; the change reaches readers this work neither needs nor tests | rejected |
| Replace the batch with one read of each object alone, always | A commit of many directories starts up to two git processes for each directory at every plan and every close's reading, where the batch starts one; #139 chose the batch for that, as `readCommit`'s docstring states | rejected: the premise that keeps the batch is that the fallback runs only where git ends the batch, which G2 and G3 showed, so the batch's cost holds for every whole store |
| Where git ends the batch, run it again without the object that ended it | The object is found by reading git's words on its error stream, which name it in no form the code holds; each damaged object costs one more batch | rejected |
| A reason holds git's words where git printed any on its error stream, and otherwise the read's error message as Node gives it | Where git exits other than 0 and prints nothing, the reason carries Node's `Command failed: git -C <folder> cat-file blob <object>`, which names the repository's folder | chosen: one rule gives every failure words, a read with no exit code among them (G4), and Node's message names the command that failed. G5 records that the round's own account of its code said otherwise. |
| A reason holds no words where git exits other than 0 and prints nothing, and Node's message only where the read has no exit code | The fallback splits on the kind of the error for one case no input known to the frame makes | rejected |
| Hold the failure of a read with no exit code through real git, by a committed record past `BRANCH_OUTPUT_BYTES` | Each run of the case writes more than 256 MiB to the temporary folder and holds about twice that in the suite's process | rejected: a case that makes the read end with no exit code by other means holds the same branch of the fallback, and the run on the real path holds the cut object (*Phases*) |
| How a case makes one object's read in the fallback end with no exit code, and how one makes git exit other than 0 with no words | none | left to the build: no other person, no other program and no later phase reads how a case makes its input, and a case's means of failure is the build's under contract rule 15 |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | Where git cannot read one record of a release, the settle's plan and the close of a release still read every other folder, and keep only that one with git's words, however large the other records are. `frame/design.md` *Scope* items 1, 2 and 3; no handover. | In `apps/desktop`: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-removal.test.ts test/daemon-settle.test.ts test/settle.test.ts test/settle-dialog.test.ts test/daemon-release-close.test.ts`, the files of G7 that read the settle by name; each file a new or changed case stands in, run once more under `OWLERY_TEST_SLOW=1`; `pnpm run typecheck`. The suites the change falls in are the desktop suite, `pnpm --filter @owlery/desktop run test`, and the built-app suite, `pnpm --filter @owlery/desktop run test:app`, whose input `apps/desktop/src/` holds the change; the orchestrator's broad gate, `node scripts/gate.mjs`, runs both. Run on the real path for Done when 1: the case of `settle-removal.test.ts` over a repository committed with real git, holding a record past 16 MiB beside a cut object, which reads the settle's plan with no stand-in; the run through the daemon was executed at `a7de13087`, and its case went in round 1 as a duplicate (*Judgments of the run*); for the close, `readSettledAt` over the same kind of repository, called as `daemon-release-close.ts` calls it, since the close's other inputs come from GitHub, which a case reaches only through a stand-in. Run on the real path for Done when 2: the cut object's read in the run above is a failed read of one object, and decides its folder alone; a read with no exit code is held by the case of *User scenarios & acceptance* row *A read with no exit code*, since real git gives one only past `BRANCH_OUTPUT_BYTES` (*Alternatives considered*) or on a machine that cannot start a process. Neither run spawns an agent or needs another platform, so the build takes both. | `a7de13087` |

## Overlap with the release

The other items of release 0.12.0 were read on 2026-12-19, by their issues and by `git diff --stat` of each one's remote branch against `8cf2f2bcc`: each branch then held its `routing.md` alone, and no frame of its own.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1609 | `apps/desktop/src/daemon/settle.ts`. By its issue, #1609 changes how the open rows of a closing memo are read, which at `8cf2f2bcc` is `openGapsOf` with `MEMO_SECTIONS` and `MEMO_PROSE` above it; it likely changes too the sentences of `readCommit`'s docstring and `DirectoryAt`'s field `gaps` that name `openGapsOf`, and the call of `openGapsOf` at the end of `readCommit`. This work changes `readCommit`'s fallback loop, the sentences of `readCommit`'s docstring on an unread file, and the import of `records-place.ts`. The two meet in `readCommit`'s docstring, in neighbouring sentences, and nowhere else by these readings. | #1605 | This work is one phase and a small diff, so it is likelier to clear first. #1609 then takes it by merging the release branch, inside rounds it spends anyway, and the merge is of a docstring's neighbouring sentences. Where #1609 changes how `readCommit` reads a memo's object, it keeps this work's fallback for that read. |

#604, #1607, #1587 and #1601 name no file this work changes, by their issues as read on 2026-12-19, and none meets it. #239, ordered after #1609, concerns when a release's settle starts; by its issue it may read `planSettle`, whose result keeps its shape here, so it does not meet this work either.

## Operational impact

None. The work adds no setting, no dependency and no migration, and it does not carry the release's version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-19 | Which frame statement this corrects: `frame/design.md` *Verifiable how*, the row "Big record beside a cut object", and phase 1's *Verified by* cell, where each asks for a case that starts the daemon. In their place: the process case of `settle-removal.test.ts` holds the fact, and the daemon case goes in round 1's fix pass; the daemon's two answers, a plan and an error, already have cases that run end to end. The real-path run through the daemon stands, executed at `a7de13087` and recorded in `trail/phases/phase-1.md`. | Round 1's finding 1: the daemon case duplicates the process case, which also asserts more. | `docs/testing.md` *The layers*, its rule that a case reaching a function's decision through the daemon moves to a direct call, and its definition of a duplicate |
| 2026-12-19 | Which prefix the pull request's title takes: `fix:`. | The change mends a read that rejected the settle's whole plan, and adds no behaviour a person asks for. | `docs/roadmap.md` *Releases and the tracker* |
| 2026-12-19 | Which frame statement this corrects: *Phases* row 1's *Verified by* cell, where it named the daemon case as the run on the real path for Done when 1. In its place: the cell now names the process case of `settle-removal.test.ts`, and says the daemon run was executed at `a7de13087` before round 1 removed its case. | The inspection at `8b4dae9b9` withheld because the row above corrected the cell in words while the cell still named a case that `5865b1692` removed. | The plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* |
| 2026-12-19 | Whether the rounds end at round 1 or go on to round 2: they end at round 1, and the inspector reads the close. | Round 1's one finding was a duplicate case, and its fix removed that case and one import alone, small by count. | The plugin's `docs/running/the-run.md` *The rounds* |
