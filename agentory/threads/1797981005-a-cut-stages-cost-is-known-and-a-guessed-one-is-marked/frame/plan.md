# Implementation Plan: a cut stage's cost is known, and a guessed one is marked

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Take a stopped stage's cost from the total the CLI writes to its own session log as it ends | The log's format is not public. A version that renames the line leaves the entry with tokens and no cost, as today, and the sheet says "No cost reported" | chosen: it is the one source that a limit, a request, a close and a crash all leave, and the CLI prices it, so Owlery needs no price (`frame/grounding.md` F8, F13) |
| Write the entry once the session's process has ended, and let a read of the ledger wait for it | A stop takes up to 2 s before its entry stands. A daemon killed in that time leaves a chain's stage to the next daemon, and leaves none for a session of no chain | chosen: the log holds the total only then, and one line for one stage stays true |
| Keep the 2 s after which a stopped CLI is killed | A CLI that needs longer writes no total, and its stage keeps its tokens alone | chosen: 13 stops with a reading parent took 0.8 s at most (`frame/grounding.md` F10), and nothing measured asks for a longer wait. `frame/questions.md` Q1 holds the measurement |
| Leave out the call the stop cut, and say so on the sheet | A long call's input and output are missing from a stopped stage's cost | chosen: the CLI's total does not hold it, and a stated floor is no guess |
| Mark the turn as a guess, and not each model | A turn on two models of which one has no price is a guess as a whole | chosen: every surface says a turn's cost or a sum of them |
| Count a guess in a budget, and leave it out of the expected spend | A budget can stop a stage by an amount that is not the price | chosen: the CLI holds its own cap by the same amount, so both count alike, and the sentence says that it is a guess |
| Let a stopped run's cost enter the mean of the record of the models | The mean falls where a model's runs were stopped early | chosen: the money was spent, and the line names how many runs were stopped |
| Keep the session and the account on the chain's stage while it works | The lists sent to a window carry one more small field while a stage works | chosen: `pid` stands there for the same reader, the daemon after a crash |
| Take the billing of a crash's stage from the account's latest turn | An account that changed from a key to a subscription in between marks one entry wrongly | chosen: the log names no login, and an account with no known turn reads as converted |
| Whether the log is read whole or from its end, and how its lines are taken | A long log is read more slowly | left to the build: H3 says what the read gives, and no reader sees how |
| The names inside the new modules, how the adapter's session tells the daemon that it named itself, and how the pending entries are held until a read | none | left to the build: H3 to H6 state what other parts see |
| How the sheet's sentence on a stopped stage's cost is worded | none | left to the build: it says that a call the stop cut is not in the cost (S9), and no program reads it |
| Each further place outside `docs/` that says a stopped stage has no cost or a crash's entry no usage | A reviewer meets a comment that no longer holds | left to the build: the proofer stands on it, and reads which places changed in `trail/phases/phase-N.md` under `## What this phase found` |

## Phases

The narrow runs are `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and each test file that `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, run in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>`. The suites are `pnpm --filter @owlery/desktop run test:unit` and `pnpm --filter @owlery/desktop run test:app`. No phase runs a suite whole: the narrow runs name its files in both.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A cost the CLI could not price is marked as a guess in the ledger, on the inspection sheet, in the pull request's body and in the ledger's export. *Scope* items 1 to 3, except the sheet's sentence on a stopped stage; H1, H2; S1 to S5; the items of `## Rule changes` on the mark, the export, the sheet and the scene, except those on a stopped stage. | The narrow runs, files of `test:unit` and `test:app`. The screenshot run, `pnpm --filter @owlery/desktop run screenshots`, with the shots of the finished work item's sheet committed. The run on the real path is S1's: the case reads a `result` line that the installed CLI printed for a model it does not know, recorded as a fixture from a run against the stand-in model, through the adapter to the composed sheet. | 6b1cdd1b3 |
| 2 | H1, H2 | Every other text that says a cost says when it is a guess: the refresh of an account's usage, the prompts, the record of the models and the budgets' sentences, and the expected spend counts none. *Scope* item 4; S6 to S8; the items of `## Rule changes` on the budget and on the expected spend. | The narrow runs, files of `test:unit` and `test:app`. The run on the real path is a daemon case whose fake adapter reports a guess, and which reads the refusal of a launch from the chain's own sentence. The screenshot run is owed only where a view of the window changes, which the words of a refresh do where a shot shows them. | 1a7495d53 |
| 3 | H1 | A stage stopped at its limit, at a request or by the daemon's close holds what it cost up to the stop. *Scope* items 5, 6 and 8, and the sheet's sentence on a stopped stage; H3, H4, H7; S9 to S14; the items of `## Rule changes` on a stopped stage. | The narrow runs, files of `test:unit` and `test:app`. The run on the real path is `pnpm --filter @owlery/desktop run role:stopped` for a stop at a request, a stop at the limit and the daemon's close: the entry's cost equals the `totalCostUSD` of the session's log. The builder takes it. Its bound is 10 minutes, for three short sessions, and no limit outside the repository holds it, since the model is a stand-in on the machine. | ff734b070 |
| 4 | H3, H4, H7 | A stage that a crash of the daemon cut holds what it cost, and names its session and its account. *Scope* item 7; H5, H6; S15 to S17; the items of `## Rule changes` on a crash. | The narrow runs, files of `test:unit` and `test:app`. The run on the real path is `role:stopped` with the crash added: a daemon in a process of its own is killed by `SIGKILL` while a stage works, and the daemon that starts after it writes the entry with the log's cost. The builder takes it, with the bound of 10 minutes of phase 3. | 75644300a |

Phases 1 and 2 can merge alone and finish the issue's third *Done when* item. Phases 3 and 4 finish the first. Where the work grows, the cut is between phase 2 and phase 3, and phases 3 and 4 stand on H1 alone. No phase needs a paid session. The orchestrator's narrow choice of shots follows the rule on a heavy check in `CLAUDE.md`.

## Overlap with the release

Read on 2026-12-23, each item's issue and its frame where one stood on its branch or in its worktree.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #139 | `docs/design.md` *Components and their states* and its Korean edition, in other sentences; other sections of `docs/architecture.md`; the files of the screenshot run where that work adds a view | #139 | Its frame is whole and it stands in an earlier release. They meet in text alone, and this work merges the base. |
| #350 | Not known: its frame held a title alone when it was read. It adds dialogs to the window, so it likely meets `docs/design.md` and the screenshot run's scene | either | They share no code this work names. The later one merges the base and takes the shots its merge touches. |
| #1209 | The screenshot run, whose scene phase 1 gives a guess. It held no frame when it was read | #1209, where it is ready before phase 1's shots | It makes the run end with every shot, and phase 1 takes that run. Phase 1 does not wait for it. |

#581 with #561 changes the test launcher, `scripts/suite-reads.mjs` and `docs/testing.md`, and #1155 changes cases of panes and `docs/testing.md`. Neither changes a file or a rule this work writes, except that a new test file may owe a line of `scripts/suite-reads.mjs`, which #581 also changes in another line.

## Operational impact

- No migration, no new dependency and no new environment variable of the app. `OWLERY_ROLE_REFUSAL` gains the value `stopped`, for the suite alone.
- An earlier build reads a ledger and a store that this work wrote. It drops the mark of a guess and the stage's session.
- A budget in dollars now counts stopped stages, so a work item with a budget may reach it sooner than before.
- Owlery reads one more line of Claude Code's session log, whose format is not public. Where the line changes, a stopped stage shows no cost, as before this work.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-23 | What did the reading of the frame against the issue propose? 0 proposals: 0 agree, 0 agree with a change, 0 reject | The frame as the framer handed it back, in the commit that holds this row. Its *Scope* covers each *Done when* item of #141 that the tree does not meet. | AgenticSeal's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-23 | Which costs does the item of `docs/architecture.md` *Measure before building* call a guess? One whose price table Claude Code names `unknown`, and not one for which it names no table | Phase 1's crafter: the item's first wording marked a cost of an older CLI that names no table, and S1 and the code leave that cost unmarked. The item is corrected in `frame/design.md` and in both editions | S1 of `frame/design.md` |
| 2026-12-23 | Which shots of the sheet does phase 1 commit? The view `picked`, dark and light | The view `finished` ends above the line that says the guess. `picked` is the same work item's sheet scrolled to it, and the built-app case reads the sum and the sentence | phase 1's *Verified by* cell |
| 2026-12-23 | Does the instructions' list of the fields the command `models` prints name `guessed`? Yes, `apps/desktop/role-bundle/skills/inspection/SKILL.md` names it | Phase 2's crafter: *Scope* item 4 names the command and not that text, which lists its fields and would have been left false | *Scope* item 4 of `frame/design.md` |
| 2026-12-23 | How does a prompt or a budget's sentence word a guess under half a cent? As `under $0.01 of it a guess`, and never as `$0.00` | Phase 2's crafter: those surfaces have no words for less than a cent, and `($0.00 of it a guess)` reads as no guess at all. The sheet says `under $0.01` already. Phase 3 builds it, since phase 2 had closed | H2 of `frame/design.md` |
| 2026-12-23 | How long does an entry wait for a process that does not end? 3 s after the stop, the bound the daemon's other ends wait by, and then it takes what the stream reported | Phase 3's crafter: with H4 as first written the daemon's close waited for ever. The CLI is killed 2 s after its first signal, so 3 s holds each stop measured (`frame/grounding.md` F10) | S13 and H4 of `frame/design.md`, and *State lives in three places* in both editions |
| 2026-12-23 | Which prefix the pull request's title takes: `feat:`. | A stopped stage shows what it cost, and a cost that is a guess says so, which the app did not do | `docs/roadmap.md` *Releases and the tracker* |
| 2026-12-23 | Does the daemon after a crash end a process whose start `ps` cannot name? No. Leaving a stage's own process running costs less than ending another program's, and the policy already says it | Phase 4's crafter: the code before ended it, against *What a session survives* of `docs/architecture.md` | H6 of `frame/design.md` |
| 2026-12-23 | What does a crash's entry hold where the session's earlier entries hold no usage, and where they left no total? No usage in the first, as for a stopped stage, since the total would count the earlier stages twice over; in the second the calls as they stand, which may hold the earlier stage's | Phase 4's crafter, `trail/phases/phase-4.md` | H6 of `frame/design.md` |
| 2026-12-23 | Is a paid run of `role:run:cut` owed? No. `role:stopped` takes the same crash through the installed Claude Code against the stand-in model | `gaps.md` *Not done* | the `role:stopped` run in *Verified by* of phase 4, `frame/plan.md` |
| 2026-12-23 | Is a person's own use told apart from a cut stage's? No, the limit is named. A daemon that crashes under an open window is replaced within seconds, and telling the two apart needs a mark in the log that nobody measured | Round 1, finding 2 | H6 of `frame/design.md` |
| 2026-12-23 | How is a stage entered once where two daemons overlap? The ledger is read again right before the append where a wait stands before it that a close and the next daemon's start fit into: a stopped session's entry, a cut stage's, and that of a check's run whose daemon closed before the run was entered, whether the close ended the command or came after its end. An entry a daemon writes before it closes, or at its close with no wait, stands before the next daemon reads the ledger, and is appended as it is | Round 1, finding 1: with a process that ends 1.5 s after the signal, 1 to 3 of 5 runs held two entries. Round 2, finding 1: a held commit of a passed run's record gave two in 2 of 2 runs | H4 of `frame/design.md`, *State lives in three places* |
