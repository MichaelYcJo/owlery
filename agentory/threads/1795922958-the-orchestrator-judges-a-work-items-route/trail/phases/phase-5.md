# Phase 5: 1795922958-the-orchestrator-judges-a-work-items-route

## What this phase found

**Phase 5 builds what waited for #50, after the merge of `release/v0.3.0` that brought #50 (#439, `aced9dfb`) into the branch.** `frame/plan.md` *Judgments of the run* rows 2 and 4 held these parts for #50's merge: `Daemon#judgeRoute`, *User scenarios* row 7, the `route` block in the routing a creation from an issue writes (*Scope* item 1's last sentence), and the swap of `chain.ts#issueRecordPath` to #50's `ISSUE_FILE`.

1. **The merge `dc73f2eb` keeps both works' facts at each of its seven conflicts.**
   - `chain.ts` imports `ISSUE_FILE` beside the route's blocks. `routingText` keeps #50's `issue` and the route block for `left`.
   - `daemon.ts` imports `WorkItemIssue` and `WorkItemRoute`, and `recordIssue` beside the route's writers. `readRecord`'s docstring names the issue it reads and then the route blocks it names. Its read sends `unread` with the routing's lines and #50's `issue`.
   - `view.ts#viewFacts` gives "Issue" first and "Route" after "Base".
   - `view.test.ts` keeps the cases of both.
   - The tests' imports join both sides.
   - `screenshots.test.ts` gives the view's work item #50's issue record and this work's judged routing, and waits for both facts before the shot.

   The merge's message stands as the orchestrator prepared it.
2. **The merge's tree failed one case of #50, which `86513510` fixed.** The merge set the issue's sentence before who judges the route. #50's case "writes, for a work item made from an issue, ... closes its Why this way with the issue" reads the issue's sentence as the last words of the prose, and failed at `dc73f2eb`. The issue's sentence now closes the prose, and the `route` block stands below it. #50's case finds the prose two lines under the heading, not at the file's last line but one, since a routing left to the orchestrator ends with its block. `frame/design.md` *Scope* item 1 gives no order of the two sentences. Its last sentence says the issue's routing "takes the same text for `left`".
3. **`chain.ts#issueRecordPath` names the record by `issue-record.ts#ISSUE_FILE` (`81088844`)**, as `frame/plan.md` *Judgments of the run* row 2 gives it.
4. **`Daemon#judgeRoute` runs the chain with `routeOnly` (`1092ee1c`).** `runChain` runs the stage `route` and rests with `routeJudgedSays`. *Scope* item 6 has it run "that one stage alone".
   - It starts through `beginChain`, so `whyNoChain`'s refusals hold there too. A records place that names no broad gate, for example, refuses the judgment, and the chain then stops with that sentence. The routing keeps its unjudged block, and the step stays owed at the next start.
   - It waits in the daemon's queue of changes behind the creation, as a start does.
   - It is called where a creation from an issue chose "Leave it to the orchestrator". A creation that is not from an issue commits no record, so no judgment follows it.
5. **A run for the judgment alone where the records owe another step rests with a new sentence, `chain.ts#ROUTE_NOT_OWED_SAYS`.** The sentence reads "The records owe no judgment of the route, so the chain ran no stage." *Data & interfaces* *The words* has no such row. This happens where a person's edit takes the routing's block away between the creation and the run. No case holds it, and `gaps.md` *Not done* names it.
   - Corrected 2026-11-29, round 3's finding 1: a creation from an issue on a picked branch whose own routing holds no `route` block reaches this sentence as well, with no edit, and `a388c536` holds it with a case.

**Seen red, executed in `apps/desktop` with `ELECTRON_OVERRIDE_DIST_PATH` set to the main checkout's Electron 45.3.3.**

- *User scenarios* row 7's case in `daemon-work-items.test.ts` failed before `judgeRoute` stood: the inbox never carried a rested chain.
- Each case of this phase, shown red by `agentic mutate`, one mutant to a call:
  - The call of `judgeRoute` removed: red at row 7's case.
  - The refused start's stop removed: red at "stops the judgment run after a creation from an issue where the chain cannot start".
  - The issue's sentence taken out of the prose of a routing left to the orchestrator: red at #50's case.
  - `issueRecordPath` given another name: red at the prompt's case of `chain.test.ts`.
- One mutant survived: the rest after a judgment run for the route alone, with `routeOnly` removed. A creation from an issue holds no build, so the rest for nothing built holds there too.
  - Corrected 2026-11-29, round 3's finding 1: the reason above is false. A creation from an issue on a picked branch can hold a build, and no case then checked out such a branch, so the mutant survived for want of a case. `a388c536` adds a case for that branch, and one for a picked branch whose own routing holds no block, which reaches item 5's sentence without an edit. Each was shown red with its guard removed.

**The runs, executed at `86513510`.**

- In one command each:
  - `view.test.ts`, `issue-record.test.ts`, `inspection-sheet.test.ts`: 667 passed.
  - `record-blocks.test.ts`, `issues.test.ts`, `records-place.test.ts`: 69 passed.
  - `remove-folder.test.ts`, `decision-record.test.ts`, `inspection-state.test.ts`: 111 passed.
  - `chain-command.test.ts`, `ledger.test.ts`, `pane-chain.test.ts`: 56 passed.
- Each pty file alone: `chain` 122, `chain-judgments` 31, `chain-inspection` 20, `daemon-inbox` 109, `daemon-work-items` 129, `chain-pull-request` 21 and `daemon-word` 53 passed.
- Each built-app file alone, with `OWLERY_BACKGROUND=1`: `role-bundle` 27 and `work-item-form` 15 passed.
- The screenshot run alone, with `OWLERY_SCREENSHOTS=1 OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_THEMES=all` and `OWLERY_SCREENSHOT_DIR` in the crafter's scratch: 1 passed, 7 skipped, in 99 s, with 132 files written. Its `night-watch-dark-view.png` shows #50's "Issue" first and this work's "Route" after "Base". The shots the work item commits under `screenshots/` are the run of `7ce69c0a`, which has no "Issue" row. Phase 5 does not write them, since the orchestrator commits the shots.
- The typecheck of every file either side of the merge changed, with the files they import, passed at each commit.
