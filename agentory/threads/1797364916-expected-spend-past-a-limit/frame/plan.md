# Implementation Plan: before a work item starts, its line says where its expected spend passes a budget (#1100)

## Technical context

The tree as read at `51794ca90`, with #1098's frame as its branch held it on 2026-12-16 (`frame/design.md` G2).

- `apps/desktop/src/daemon/ledger.ts`, `apps/desktop/src/shared/protocol-ledger.ts` and `apps/desktop/src/daemon/model-outcomes.ts`: the entries and the cleared lines the expectation is read from (G3, G4).
- `apps/desktop/src/daemon/budget-hold.ts`, `apps/desktop/src/daemon/budgets.ts` and `apps/desktop/src/shared/budgets.ts`, as #1098's build adds them: the budgets, the unit of a launch and the measure of an entry's spend (G2).
- `apps/desktop/src/shared/protocol-accounts.ts` and `apps/desktop/src/daemon/accounts.ts`: the account a stage runs under and its billing (G8).
- `apps/desktop/src/daemon/daemon-clients.ts`, `apps/desktop/src/daemon/daemon-work-items.ts`, `apps/desktop/src/shared/protocol-work-item.ts` and `apps/desktop/src/shared/line-state.ts`: how the lists are made and what each work item carries (G6).
- `apps/desktop/src/daemon/daemon.ts`: the root that builds each subject (G10).
- `apps/desktop/src/renderer/list.ts`, `apps/desktop/src/renderer/view/line.ts` and `apps/desktop/src/renderer/index.html`: the line's second row (G6, G12).
- `apps/desktop/src/daemon/chain/judgments.ts`: the reader of earlier work items' costs for the route's judgment (G1).
- `apps/desktop/test/screenshots-app.ts` and `apps/desktop/test/screenshots.test.ts`: the scene and what it says of its lines (G11).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| 1. A work item's expectation is the median of the sums of the newest 20 counted work items of its repository (`frame/design.md` *User scenarios & acceptance*) | A repository whose work items differ widely, a one-line fix beside a large feature, gets a middle figure that fits neither, and a new kind of work is expected as the old kind spent. | chosen: the issue asks what a work item is expected to spend, and a median stands against one work item that ran away. 20 keeps the expectation to the repository's recent way of working. No run set either number (G9). |
| 1b. The mean | One work item that ran to the ceiling of rounds raises every later expectation of its repository until 20 others cleared after it. | rejected |
| 1c. A high share of the spread, such as the spend 80% of work items stay under | Most lines say "Likely over budget" for budgets most work items stay under, and a statement on most lines is read on none. | rejected |
| 1d. The sum over the stages the route owes of each stage's median session, times the stage's count | Before the frame and the rounds, the counts of phases and of rounds are not known, and a guess of them is a second expectation inside the first. | rejected |
| 2. The work items counted are those the cleared record names whose entries of an agent's stage each hold a usage (S5) | A repository whose stages all ran in panes counts none and is never said (S4). A work item that cleared with no review round has no cleared line (G3) and is left out. | chosen: a cleared work item is a whole one, and an entry with no usage hides what it spent (G4), so a work item holding one would pull the median down. |
| 2b. Every work item of the ledger | A work item still running, stopped halfway or abandoned counts a part of its spend as a whole, and the ledger cannot say that a work item ended. | rejected |
| 3. The repository's own work items alone, and no expectation under 3 (S4) | A new repository says nothing until three of its work items cleared. | chosen: repositories differ in the size of their work, and with one or two work items a median is one work item's figure. |
| 3b. Every repository's work items where the repository has fewer than 3 | A person's small repository is said to pass its budget from a large repository's history. | rejected |
| 4. Each entry counts in the unit whatever its own billing, by the measure #1098's H6 sums (*Scope* item 3) | A stage priced under a subscription at API prices is counted as dollars it never charged. | chosen: that converted cost is what the stage would cost under an API key, and the tokens are the same under either login, so the history of either billing says what the other would spend. |
| 4b. H6's spend of each counted work item, which sums only the entries of the matching billing | A work item run under the other billing sums to 0, so a person who moved from a subscription to an API key is expected to spend nothing. | rejected |
| 4c. A measure of this work's own | #1098's Q1 changes which tokens a token budget counts, and the expectation then counts other tokens than the budget it is compared with. | rejected |
| 5. The unit is H6's unit for the account the work item's next stage would run under, read when the daemon makes the lists (S6) | An account whose `keyed` is still null is expected in tokens though billed for each token, until its first turn. | chosen: H6 holds the stage in that unit at its launch, so the statement compares with the budget that will hold the stage. |
| 5b. Both units always | A budget in the other unit holds nothing (#1098's S9), so the line names a budget that will never stop the work item. | rejected |
| 6. The budgets compared are each work item's and each stage's of #1098's H4 | A person with no budget set is told nothing, whatever the expectation. | chosen: these are the limits the person sets on a spend, and the only ones the ledger's units measure (G5). |
| 6b. #74's threshold of an account's usage limit as well | The ledger holds no share of a window, so a share would be guessed from tokens by a rule no run has measured (G5). | rejected |
| 7. The statement stands from the work item's making until its line finishes or clears, or the work item is archived (S7) | A person reads it during the run, when the expectation of a whole work item says less than what it has spent so far. | chosen: a hand-over starts its first stage at once (G7), so a statement that went when the run started would be seen by nobody. |
| 7b. Until the work item's first stage begins | A hand-over's first stage begins at once (G7), so its line never says it. | rejected |
| 7c. Until the work item's build begins | A work item a person made on a branch already built (G7) never says it, though its rounds spend under the budgets. | rejected |
| 8. Short words in the line's second row that never give way, with the full words to a pointer and a screen reader (`frame/design.md` `## Rule changes`, the row "A line of the inbox") | On a crowded line the count of the decisions gives way sooner by the width of the words. | chosen: the issue asks that the inbox say it, and the second row already holds the setup's words in the same form. |
| 8b. The words in the line's text | The text is the agent's words or the chain's sentence while the work item works or waits (G6), so the statement goes once the run starts. | rejected |
| 8c. A mark after the title, beside the pin and the mute | Those marks are icons of what the person set on a line, and one more among them reads as a setting the person made. | rejected |
| 9. The statement holds nothing and asks nothing (S9) | A person who does not read the line meets the budget when it stops a stage (#1098). | chosen: the issue asks that the inbox say it, and past the batch no decision stops a work item (`docs/architecture.md` *What changes because Owlery is not a plugin*, the row "Asking the person"). |
| 9b. Hold the work item before its first stage until the person goes on | Every hand-over whose expectation passes waits for an answer past the batch, which the policy refuses, and before its frame, which would tell the person more. | rejected |
| 10. The daemon judges and sends only the budgets passed (H1) | No window can show an expectation that passes nothing. | chosen: one program judges what passes, and a window of another build draws what it was sent. |
| 10b. The daemon sends each repository's expectation, and the window compares it with the budgets | Two programs judge what passes, and a window of another build judges otherwise. | rejected |
| 11. The daemon reads the two files again only after one of them changed, and holds each repository's expectation between the lists (S8) | The daemon holds a few numbers for each repository in memory. | chosen: the lists go out at each change of a work item, and the ledger gains a line at each stage and loses none (`docs/architecture.md` *State lives in three places*), so a read at each list grows with the ledger's whole history. |
| 11b. Read both files whenever the lists are made | Each list reads the ledger whole, and a long-used daemon reads more at every change. | rejected |
| 12. The line's new part is drawn in `apps/desktop/src/renderer/list.ts`, beside the line's other parts, with its words from the new subject `apps/desktop/src/renderer/view/expected-spend.ts` (*Scope* item 5) | `list.ts` grows by the part. | chosen: that file draws each part of a line's second row in one place, and the words are the new subject. |
| 12b. A module of its own that draws the part into the line | A second file writes into the row `list.ts` builds, and the order of the row's parts stands in two places. | rejected |
| 13. Keep `routeHistory` of `apps/desktop/src/daemon/chain/judgments.ts` as it stands, beside the new expectation | Two readers of earlier work items' costs read the same entries and may count them differently. | chosen: the premise that keeps it, checked in that file: it writes words for the route's judgment, by groups of chain kinds in dollars, and reads no budget, no unit and no cleared record (G1), so nothing of it is the expectation's. |
| 13b. Replace `routeHistory`'s sums with the expectation's subject | The route's judgment reads a median where it read each earlier work item's own line, which changes a prompt this issue does not touch. | rejected |
| 14. The full words of the statement beyond the facts S1 and S2 name and `## Rule changes` gives, and how each number is rounded | | left to the build: no other program reads them, and `apps/desktop/test/view-expected-spend.test.ts` reads them as the build words them. |
| 15. Which wiring of the root `apps/desktop/src/daemon/daemon.ts` moves where phase 1 would take it past 1,000 lines (G10) | | left to the build: no person, program or later phase reads where the root's wiring stands, and `apps/desktop/test/file-sizes.test.ts` holds the limit at each phase's run. |
| 16. How the daemon learns that the ledger or the cleared record changed | | left to the build: no reader breaks on the means, and S8's cases hold the result. |
| 17. The page's spellings of the line's new part that phase 2's app-layer case and phase 3's screenshot steps select | | left to the build: phase 3 stands on what phase 2 takes, and reads it in `trail/phases/phase-2.md` under `## What this phase found`. |
| 18. Each further place outside `docs/` that states the parts of a line's second row, or what the expectation reads, beyond *Scope* item 7 | | left to the build: the search of G12 is a sample, so the proofer stands on each place a phase changed, and reads it in `trail/phases/phase-N.md` under `## What this phase found`, N being that phase. |
| 19. Which work item takes the 20th place where two newest cleared lines carry one time | | left to the build: one work item of 20 changes at most, no reader breaks on either, and the cases hold the rule. |
| 20. The scene's numbers beyond the facts S12 and the scene's paragraph of `## Rule changes` state | | left to the build: no program reads them, and the shot shows the facts that paragraph states. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The daemon works out, for each work item, which budget its spend is likely to pass, from what the cleared work items of its repository spent, and sends that with the work item. *Scope* items 1, 2, 3 and 4; H1. Writes the operations on `docs/architecture.md` *State lives in three places* and `docs/architecture.ko.md` *상태는 세 곳에 둡니다*. It builds on #1098's code, which the `build-after:` block below waits for. | `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop` for each file that `node apps/desktop/scripts/tests-reading.mjs <paths>` names for the phase's paths, `test/expected-spend.test.ts`, `test/daemon-expected-spend.test.ts`, `test/budget-hold.test.ts`, `test/ledger.test.ts` and `test/model-outcomes.test.ts` among them; `test/daemon-expected-spend.test.ts` once more with `OWLERY_TEST_SLOW=1`; `pnpm run typecheck` in `apps/desktop`; `node scripts/documents-check.mjs` at the repository's top. Real path of S3 to S11: the `daemon`-layer file, whose cases start a `Daemon` on a run folder holding `ledger.jsonl`, `model-outcomes.jsonl` and `budgets.json`, connect a client, read `expected` in the lists, send `setBudgets` and read the lists again. The issue's *Done when* item is shown by phase 2's case, since the window first says it there. | |
| 2 | H1 | The inbox's line says "Likely over budget", and tells a pointer and a screen reader which budget is likely passed and by how much. *Scope* item 5, and of item 7 the comments. Writes the operations on `docs/design.md` *Components and their states* and `docs/design.ko.md` *부분과 그 상태*. | The same launcher for each file the listing names, `test/view-expected-spend.test.ts`, `test/view-line.test.ts` and `test/decisions-and-questions.test.ts` among them, and an `app`-layer file whose case starts the built app on a run folder whose `ledger.jsonl` and `model-outcomes.jsonl` hold 3 cleared work items of the case's repository and whose `budgets.json` holds each work item's token budget under their median; makes a work item through the "New work item" form; reads on its line "Likely over budget" and its full words before any stage of it begins; then raises the budget above the median in the Settings dialog and reads the words go. That file once more with `OWLERY_TEST_SLOW=1`; `pnpm run typecheck`; `node scripts/documents-check.mjs`. Real path of the issue's *Done when* item and of S1 and S8: that case, with the product's own entry point, the real daemon reading its run folder, and a work item made as a person makes one. | |
| 3 | H1, and the spellings of *Alternatives considered* row 17 | The pull request's screenshots of the inbox, where the line of the work item whose setup failed says "Likely over budget". *Scope* item 6, and of item 7 the sentences of the scene. Writes the operations on `docs/design.md` *A pull request that changes the window carries its screenshots* and `docs/design.ko.md` *창을 바꾸는 PR은 스크린샷을 싣습니다*. | `pnpm run screenshots` in `apps/desktop`, which `Heavy commands` in `agentory/config.json` names; `node scripts/test-in-electron.mjs test/screenshots.test.ts test/file-sizes.test.ts test/citations.test.ts` in `apps/desktop`; `node scripts/documents-check.mjs`; the shots under the work item's `screenshots/` read against `docs/design.md` *Components and their states*. Real path of S12: that run. | |

The work is one pull request. Phase 1 alone sends a field no window draws, which meets no item of the issue's *Done when*, so no phase merges apart.

## Overlap with the release

Read on 2026-12-16. #1098's branch and #74's branch each held its frame and no build. The milestone's description orders #74, #1098 and #1100 in that order in its track, and this frame after #1098's frame.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1098 | This work reads #1098's H4, H5 and H6, and the measure of `apps/desktop/src/daemon/budget-hold.ts`, which phase 1 may export there (*Scope* item 3). Both add a subject that the root `apps/desktop/src/daemon/daemon.ts` builds (G10). Both write into `docs/architecture.md` *State lives in three places*: #1098 changes the sentence on a stopped stage's entry, and this work adds a paragraph. Both write into `docs/design.md` *Components and their states*, #1098 the Settings dialog's rows and this work the row "A line of the inbox", and into *A pull request that changes the window carries its screenshots*, each a paragraph of the scene, with their Korean editions. Both write the scene's run folder in `apps/desktop/test/screenshots-app.ts`, and this work's shot stands on #1098's budget of the review rounds (G11). | #1098 | This work's build reads the code #1098 adds, so it waits for #1098's merge and takes it by merging the base (`build-after:` below). |
| #74 | Both change `docs/design.md` *Components and their states*, the row "A line of the inbox", with its Korean edition: #74 the sentence that lists the line's text, and this work the sentences of the second row's parts. Both add to `apps/desktop/src/shared/protocol-work-item.ts`: #74 a row of `LineWhy`, and this work H1. Both add a subject that `daemon.ts` builds. #74 changes the line's words in `apps/desktop/src/renderer/view/line.ts`, and this work draws its part in `apps/desktop/src/renderer/list.ts`. This work reads no limit value of #74's (*Alternatives considered* row 6b). | #74 | The milestone puts #74 before #1098 in the track, and this work's build waits for #1098. The item that merges second merges the base, keeps in the row what each operation's `to` adds, and takes its screenshot run of the inbox again. |

#72's issue says that a lapsed inspection, its fix and the new inspection show as one thing in the inbox, which may change the inbox's line too. Neither the spawn nor this issue orders this work against it, and its branch held its routing alone when read on 2026-12-16.

```iadd
build-after: #1098
```

## Operational impact

- `WorkItem` gains the optional `expected` of H1. A client of another build reads it as `frame/design.md` S10 states. No message is removed.
- The daemon reads `ledger.jsonl` and `model-outcomes.jsonl` of its run folder at its start and after each change of either, and writes no file of its own for this work.
- No new dependency and no environment variable. This work carries no version move.
- The pull request carries the screenshots of phase 3, and closes #1100.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
