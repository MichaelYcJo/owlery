# Implementation Plan: a chain that stopped reads as it is (#2026, #2074)

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| 1. Once the pull request merged, a stop and each wait of the chain or its request give the line no row, by one reading the window and the daemon share (H1) | A stop that says something the person needs is read only in the view | chosen: the issue asks for that, a question of the work item's own still holds the line, and a second reading would let a button stand where the press is refused |
| 2. The view keeps the stopped chain's sentence at its foot, and says nothing there of a wait once the work merged | A chain that waited at the merge shows no sentence until its hold ends and its refused start is stored | chosen: the sentence of a wait promises a start that cannot come |
| 3. One "Finished" where the chain ran as the merge was read, and none for a later stop | A person who muted the work item hears of neither | chosen: a merge is told once, and "Needs you" would be false |
| 4. One act stores the refusal of every start, and stores nothing where the work item's chain runs | The reason of the refusal is told nowhere | chosen: the running chain does what the refused start asked for, since it reads the route, the marks and the answers at its turns |
| 5. The act stands in `apps/desktop/src/daemon/daemon-chain-start.ts` and its decision in `apps/desktop/src/daemon/chain-restart.ts` | The first of the two grows past the guide it already passed | chosen: both answer for the refusal of a start today, and the two holds' turns only call it. A module of its own would part what a refusal is stored as from whether it is stored |
| 6. The start that brings a branch up to its base keeps out of the repository's queue | A start in the queue is refused over it | chosen: a step of the queue that clones or sets up a repository holds for minutes, the start holds its base's turn meanwhile, and row 4 takes the harm out of the refusal |
| 7. The chain commits a waiting word before a build's session alone, and goes on where that commit fails | A hook that refuses the word's commit is told on the line and stops nothing | chosen: the session starts on a tree whose records no word changed, so it commits none by accident, and H2 carries the word where the commit failed |
| 8. A build accepts a change of `decisions.md` that is the person's word alone, by its bytes (H2) | Until #2037 is merged, a mark a session wrote during a build is committed as the person's with no stop. Today the build stops, and the daemon commits the same mark as the person's after the stop | chosen: every other stage's commit takes it so, a finished build is worth more than the stop, and #2037 closes this for every stage |
| 9. Read whether a change is the word alone beside the reading of the words a record owes, in `apps/desktop/src/daemon/decision-record-text.ts` | None met | chosen: it is the same subject, read from the same two texts |
| 10. Keep the build's refusal over each other record | None met | chosen: the premise holds, checked in `apps/desktop/test/build-stages.test.ts`: a phase that writes the route or the verdict is no build |
| 11. The words of the refusals of S7 | | left to the build: a person reads that the pull request merged whichever words say it, and no program reads them |
| 12. The place in the chain's turn where the word is committed, and whether the turn is read again after it | | left to the build: S13 to S16 state what holds before the session, and no other reads the order |
| 13. Whether the merged row is reached by a test before each row or by a chain and a request read as absent | | left to the build: S1 to S5 state each row's result |
| 14. Each further statement of R1 to R4 outside the policy root that the searches did not print | | left to the build: the round reads which the build rewrote, in the phase record of the phase that meets it, under `## What this phase found` |

## Phases

Each phase is one crafter's spawn, and each can merge alone.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A work item that merged reads as merged, also where its chain had stopped or waited, and its view offers no press that is refused (#2074). *Scope* items 1 to 3. S1 to S9. H1. The first and the second row of `## Rule changes`, in both editions. R1 | In `apps/desktop`: `node scripts/test-in-electron.mjs test/<file>` for each test file the phase changes and each that `node scripts/tests-reading.mjs <the paths changed>` prints; `pnpm run typecheck`; `OWLERY_BACKGROUND=1 pnpm run test:app` once at the phase's end, a file the sandbox refuses left to the broad gate as a row of `gaps.md`. From the top: `node scripts/documents-check.mjs`. The run on the real path is S1's case of the layer `app`: the built app and its daemon open a real repository whose store holds a stopped chain and a merged pull request, and the line, the bell and the view are read. `OWLERY_BACKGROUND=1 pnpm run screenshots`, since the diff touches what it reads; the work item commits a shot only of a view that changed | 379e3bde0 |
| 2 | nothing | A running chain is never listed as stopped because a second start was refused (#2026, second item). *Scope* items 4 and 5. S10 to S12. The third row of `## Rule changes`, in both editions. R3 | The commands of phase 1 but for the runs of the app and the screenshots, which its paths under `apps/desktop/src/daemon` have the broad gate take. The run on the real path is S10's case of the layer `daemon`, with a real daemon, a real store and real git: no agent runs in it | 1f1013f1a |
| 3 | nothing | A person's decision turned over, answer or taken step, given while a chain starts, between its stages or during a build, is committed, and the chain goes on (#2026, first item). *Scope* items 6 and 7. S13 to S19. H2. The last two rows of `## Rule changes`, in both editions. R2 and R4. The part of `changelog.md` for #2026 | The commands of phase 2. S13, S14, S16, S17 and S19 stand in a file of the layer `daemon`, run once more with `OWLERY_TEST_SLOW=1`. The run on the real path is the orchestrator's, since it spawns an agent: in the built app, started as `docs/architecture.md` *Measure before building* has an agent start it, on a repository made for the run, a work item's chain builds a plan of one small phase with a real crafter's session. The orchestrator turns a decision over right after the press that starts the chain, and marks a step taken while the session works. It reads that the first word has a commit before the session's, that the phase's record commit holds the second, and that the chain goes on to round 1. Bound: 40 minutes, for the app's build, the daemon's start, one build stage and the reads. The limits outside the repository are those of `frame/grounding.md` *Facts*, F12 | af137bfc3 |

## Overlap with the release

Read on 2026-12-27, each frame and branch as it stood that day. #2097 with #2064 and #2076 with #1843 had a title or a start of a frame, and #2048 and #2023 none, so their rows stand on the issues.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #2017 (item 2) | `apps/desktop/src/shared/line-state.ts`, to which it adds two rows for a build that waits; `apps/desktop/src/renderer/view/wait.ts`, `apps/desktop/src/daemon/daemon-prerequisites.ts`, `apps/desktop/src/daemon/chain-restart.ts`; the line's rule in `docs/product.md` and the row of the wait in `docs/design.md` | #2017 | Its reviews are done. S2 then covers its two rows, which phase 1 reads through H1 as every wait of the chain, and the row numbers of R1 move with it |
| #2054, #2055, #2050 (item 7) | `apps/desktop/src/daemon/daemon-chain-start.ts`, `apps/desktop/src/daemon/build-stages.ts`, `apps/desktop/src/daemon/daemon-chain-run.ts`, `apps/desktop/src/daemon/daemon-word.ts` | #2054 | It is built. Its refusal at a start leaves `decisions.md` out, so it refuses no start over a person's word, and S13 stands on that |
| #2013 (item 5) | `docs/product.md`, `docs/design.md`; its line "Merged, 2 commits since" is drawn at the row `merged` alone | this work | Not one build: the two share no cause, it looks for merges and this reads one that was found. This is the smaller, and its words reach a work item whose chain had stopped only through phase 1 |
| #2037 (item 14) | `apps/desktop/src/daemon/build-stages.ts`; its S4 promises that a press during any stage is in the stage's commit, which a build refuses until phase 3 | this work | H2 is what its S4 needs of a build. It then puts a session's change back before H2 reads, which closes row 8's scenario and the case left out |
| #2048 (item 25) | `apps/desktop/src/daemon/build-stages.ts`, the recorder of a fix pass; a decision turned over during a build reaches that pass | either | It changes when a reversal reads as applied, and this when it is committed |
| #2016, #996 (item 1) | The line's rule in `docs/product.md`, and `apps/desktop/src/shared/notices.ts` | #2016 | Its clause is of an open pull request's merge. The later one takes the base |
| #1744, #2010 (item 3); #2015 (item 8) | `apps/desktop/src/daemon/daemon-chain-run.ts`, near the limit of a file's lines; #1744 also `apps/desktop/src/daemon/build-stages.ts` | #1744 and #2015 | They merge next. Phase 3 adds one call there and measures the file on the merged base |
| #583, #2065 (item 10); #2059, #2079 (item 22) | `apps/desktop/src/daemon/build-stages.ts`, other units | either | The later one takes the base |
| #314, #2028 (item 15) | `apps/desktop/src/daemon/daemon-chain-start.ts`, a start's reads, and `apps/desktop/src/daemon/build-stages.ts` | this work | Its frame has it merge after the others that change these files |

The items not named meet no file and no rule this work changes.

## Operational impact

No migration, no new dependency, no new environment variable and no change of the store. Work that merged under an earlier build with a stopped chain leaves "Needs you" at the first start of this build. A chain that an earlier build stored as stopped by mistake stays so until a person continues it. The work carries no move of the version.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-27 | What did the reading of the frame against the issues propose? Proposals 0, agree 0, agree with a change 0, reject 0 | the frame of this commit, as the framer handed it back | `skills/implement/frame-reading.md`, *The frame is read against the issue at the spawn* |
| 2026-12-27 | May phase 3 merge before #2037, though a mark a session forges in `decisions.md` during a build is then committed as the person's with no stop? Yes, where both merge in release 0.22.0. Where #2037 leaves the release, phase 3 leaves it too | today the build stops first and the daemon then commits the same mark as the person's, so the stop holds nothing back; the release ships neither state alone | `docs/architecture.md` *Code runs the order, the orchestrator judges* |
| 2026-12-27 | Is each part of *What the daemon could do beyond the issue* taken? None is. They are lines of #2006 | none meets a condition of an issue | `docs/roadmap.md` *How a finding becomes an issue* |
| 2026-12-28 | Does phase 1 merge alone? Yes. It merges as a pull request of its own that closes `#2074`, and phases 2 and 3 follow in another that closes `#2026` | *Phases* states that each phase can merge alone, and #2013, #2037 and #314 wait for this one (*Overlap with the release*) | `CLAUDE.md` *Work items across sessions and machines*, the rule that a unit of work stays small enough to finish, check and merge before what it stands on moves |
| 2026-12-28 | Which prefix the pull request's title takes: `fix:`. | A merged work item asked for the person over a chain that had stopped or waited, and its view offered presses on that chain, which is a defect of what the app does; the diff adds no surface | `docs/roadmap.md` *Releases and the tracker*; AgenticSeal's `skills/commit-pr-convention/SKILL.md`, its prefix vocabulary |
