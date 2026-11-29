# Phase 3: 1795946049-the-orchestrator-judges-every-route

## What this phase found

### The frame, judged against the tree before the build

The phase was built on `bed1c12b`. The frame was read at that commit, and the handoff's coordinates were opened there: `renderer/renderer.ts:2345`, the submit of the reverse dialog, and `renderer/work-item-view.ts:148`, `:1578` and `:1699`, the callback of "Reverse", its pass to `shared.ts#detail` and its set in `initView`.

- **`frame/design.md` *Scope* item 7 and *Data & interfaces* hold against the tree.** `chain.ts#routeChoiceOf` read `straight to the PR` as the inspection alone whatever `Inspection` said, and its type left `direct` out. `inspection-state.ts#routeAt` and `chain-command.ts#routingStands` are its two readers. `view.ts#ROUTE_PLACES` had no row for `direct`, and `approvalPlaces` and `approvalRoute` drew nothing for any direct route.
- **`last-look.ts#lookOf` keeps no steps at `bed1c12b` already.** It keeps the fields of a look by name, and phase 2 left `steps` out of that list (`trail/phases/phase-2.md` *Decisions settled while building* 6; the look's `asLooked` in `test/daemon-inbox.test.ts`). The phase changes nothing of it.
- **`frame/plan.md` row 3's *Verified by* and `frame/design.md` *User scenarios* row 10 name `test/inspection-state.test.ts` for `routeAt`.** That file holds no case of `routeAt` at `bed1c12b`. The route the daemon sends is held by `test/daemon-inbox.test.ts` "sends the route left to the orchestrator with no judgment while the routing's block holds none, …", which the phase widens to a judged direct. The phase ran `test/inspection-state.test.ts` as the plan names it, and added no case to it. The frame's fold is the orchestrator's.
- **`frame/design.md` *Scope* item 8 says that a view lists the steps.** The phase lists them in the preview too (*Decisions settled while building* 3).
- **Four lines of the frame that HEAD contradicts after phase 2 stand unfolded**, as `trail/phases/phase-2.md` *The frame, judged against the tree before the build* names them: *Scope* item 5's refusal of a worktree whose `decisions.md` differs from the head's, and *User scenarios* row 5's last sentence, which pins it; *Scope* item 6's "after it commits the change"; the reader of the person's owed words, which the frame does not name; and `docs/architecture.md` *Records are committed to the repository*, whose paragraph on the person's word names two kinds of it, with its twin. The phase built on HEAD where they differ.

### Decisions settled while building

1. **`routingStands` returns the route that stands with whether the orchestrator judged it, and `standsSays` takes both.** `choose-route` prints `stands` as before, with no new field, so the bundle's reading of that answer does not change. `--answer` is refused with `JUDGED_LABEL`'s words for a judged route, and with `ROUTE_OPTIONS`' label for every other. Grounds: `frame/design.md` *Scope* item 7, which names `standsSays` and `JUDGED_LABEL`. Judged against `frame/design.md` *Data & interfaces*, which gives `choose-route`'s printed form no new key.
2. **The view names a judged route by `JUDGED_LABEL` wherever the route is judged, and the person's route by `ROUTE_OPTIONS`.** `view.ts#judgedRoute` reads `WorkItemRoute.left.judged`. `approvalPlaces` draws the line for the direct route only where it is judged, `approvalRoute` and `routeFact` take `JUDGED_LABEL` for a judged route, and `reviewedLine` gives `DIRECT_LINE` for a judged direct and `REVIEWED_LINE` for every other head that owes `reviewed`. The direct route the person chose keeps its label "Direct, no records" in the fact "Route" and draws no line. Grounds: `frame/design.md` *Scope* item 7. Judged against `frame/design.md` *The words*, the rows of `JUDGED_LABEL` and `DIRECT_LINE`.
3. **The steps are listed in the preview and in the view, and "Mark taken" stands in the view alone.** `shared.ts#detail` draws both, as it draws the decisions in both with "Reverse" in the view alone. A step taken reads "Taken" in either. Grounds: the preview and the view share one drawing of a work item's records, and the line's mark "1 step for you" leads the person to a preview that would otherwise not say the step. Judged against `frame/design.md` *Scope* item 8 and `docs/design.md` *Components and their states*, the row "A row of a list of records". `gaps.md` names the departure for round 1.
4. **"Mark taken" sends the mark with no dialog, and a refusal is said in the status line.** `renderer.ts#markTaken` sends `markStepTaken` with a request id of its own, and the window's handling of an `error` that no dialog took says it in the status line, as it does for `stopGate`. The step reads "Taken" from the `inbox` that follows the daemon's `done`. Grounds: the mark takes no message, so a dialog would ask the person nothing. Judged against `shared/protocol.ts`, the message `markStepTaken`, and `frame/design.md` *The words*, the row of `markStepTaken`.
5. **The screenshot run's scene gains a twelfth work item, "Reword the hero's two lines", judged direct on its built branch.** The run commits its build, then its routing judged direct with the commit it read and the step of its look, in one commit as `stage-records.ts#recordRouteJudgment` commits them, and waits until the daemon sends it as direct, reviewed at that commit, with its one step. The view "judged-direct" opens it. The work item is no item the run makes through the form on a route, since the form offers no judged direct. Grounds: `frame/design.md` *Scope* item 8, the scene's work item judged direct with its step. Judged against `docs/design.md` *A pull request that changes the window carries its screenshots*, whose list of views and scene this phase writes in both editions, the count of the scene's work items among it.
6. **The built app's case of the step lets the first case's hold go.** Run alone with `-t`, as `agentic mutate` runs it, the case met the hold the first case puts on the fourth work item's inspection, which keeps every later read of the branches waiting, and its baseline failed. The case now releases that hold first, which a release that already happened leaves as it is (`test/chain-run.ts#heldGit`). Committed in `e1d8ffce`.

### What a later phase needs

- **The inbox's filter "Decided without asking" does not list a work item whose only open word is a step left.** `view.ts#matchWorkItems` reads decisions alone. No document of this work asks for it, so the phase changes nothing of it, and the hand-back names it for `agentory/follow-up.md`.

### Each case shown red

The view's, the chain command's and the daemon's cases were shown red against `bed1c12b`'s source with this phase's tests (executed): the source was stashed with `git stash push -- apps/desktop/src`, the cases ran, and the stash was popped.

- `node scripts/test-in-electron.mjs test/view.test.ts test/chain-command.test.ts`: 7 failed and 696 passed. The six cases of `test/view.test.ts` this phase adds or rewrites failed, and `test/chain-command.test.ts` "prints the route that stands and asks nothing: …, a judged direct as direct by its judged words (scenario 3)" failed on its line 781, the `stands` of the judged direct.
- `node scripts/test-in-electron.mjs test/daemon-inbox.test.ts -t "a judged direct as direct"`: 1 failed, on line 1975, where the route sent was `inspection`.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/decisions-and-questions.test.ts -t "counts a step left"`, with `bed1c12b`'s source checked out over `e1d8ffce`'s with `git checkout bed1c12b -- apps/desktop/src` and `e1d8ffce`'s checked out again after: 1 failed, on line 415, "the window never showed the count of the step on the third work item's line". `git status --short` then showed the source as committed. An earlier red run at `bed1c12b`'s source, before `e1d8ffce`, failed on the same line, and pinned nothing: run alone, the case then failed against the new source too (*Decisions settled while building* 6).

Every unit that adds behaviour was then broken by `agentic mutate`, one call each, at `a247ee63` for M01 to M12 and at `e1d8ffce` for M13 to M15, with `--tests` naming the case alone with `-t` (executed). Each line gives the break, the case that went red and its failing line:

- M01, M02: `routeChoiceOf` with no arm of `direct`: `test/chain-command.test.ts:781`, the `stands` of the judged direct; `test/daemon-inbox.test.ts:1975`, the route sent.
- M03: `standsSays` with no judged words: `test/chain-command.test.ts:782`, the refusal's sentence.
- M04, M05: `decisionMark` with no count of the steps, and counting a step taken: `test/view.test.ts:1293` and `:1294`.
- M06: `stepLines` reading every step as left: `test/view.test.ts:1302`.
- M07: `ROUTE_PLACES.direct` empty: `test/view.test.ts:1756`.
- M08: `approvalPlaces` drawing no line for any direct route: `test/view.test.ts:1753`.
- M09: `approvalRoute` with no judged words: `test/view.test.ts:1759`.
- M10, M11: `reviewedLine` giving `REVIEWED_LINE` for a judged direct, and `DIRECT_LINE` for every judged route: `test/view.test.ts:5196` and `:5199`.
- M12: `routeFact` naming a judged route by `ROUTE_OPTIONS`' label: `test/view.test.ts:5448`.
- M13, M14, M15: "Mark taken" with no listener, `initView` that sets no `markStepTaken`, and a step taken drawn with "Mark taken": `test/decisions-and-questions.test.ts:424`, "the window never showed the step read as taken". The baseline of each passed. Their first two calls at `a247ee63` wrote no break: the first named `OWLERY_BACKGROUND=1` before the runner, which `agentic mutate` does not read as an environment, and the second's baseline failed, as *Decisions settled while building* 6 says.

Each of the 15 breaks read `red`, and `git status` showed the source as committed after the last one (executed).

The scripts and each run's output stand in this phase's scratch directory, `mutate.py`, `mutate-summary*.txt` and `mutate/M01.txt` to `mutate/M15.txt`.

### What ran

Each run was from `apps/desktop`, one command at a time, and each after a wait until no other worktree's test run, screenshot run or broad gate showed in `ps`, but for the first red run of `test/decisions-and-questions.test.ts` at `bed1c12b`'s source, which started while another worktree's `test/daemon-word.test.ts` ran (executed). Each series of `agentic mutate` calls waited once, before its first call.

- `node scripts/test-in-electron.mjs test/view.test.ts test/inspection-state.test.ts test/chain-command.test.ts`: 1 failed and 716 passed, a fixture of the new approval line's case whose records held a round. With the fixture's records emptied and the round's place pinned beside it, `node scripts/test-in-electron.mjs test/view.test.ts`: 660 passed.
- `node scripts/test-in-electron.mjs test/daemon-inbox.test.ts`: 109 passed.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/decisions-and-questions.test.ts`: 4 passed.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/screenshots.test.ts`: first 1 failed, the count of the shots, 150 where the views now give 156; then 7 passed and 1 skipped, the run itself, which `OWLERY_SCREENSHOTS` starts.
- At `e1d8ffce`, `OWLERY_SCREENSHOTS=1 OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_THEMES=all OWLERY_SCREENSHOT_DIR=<scratch>/shots node scripts/test-in-electron.mjs test/screenshots.test.ts`, alone on the machine: 1 passed and 7 skipped, and 156 files written. The run writes the judgment of the shown work item with `look: null`, which phase 1 added and did not run, so `gaps.md` no longer names it. `06b23bb3` commits the shots of the views this phase changes, `inbox` and `judged-direct`, in the six appearances of the three themes, under this work item's `screenshots/`; each was opened before the commit. The inbox's shot shows the judged direct's line with `DIRECT_LINE` and "1 step for you", and the view's shot shows the approval line with the crafter's place after "Direct, left to your look", the fact "Route" with its judged words, "Steps for you" with "Mark taken", and `DIRECT_LINE` at the foot.
- `node scripts/documents-check.mjs` from the repository's top: "The documents' leg passed: 8 documents, each with its Korean twin."
- `tsc -p <scratch>/tsconfig.json`, a scratch config over the changed source files, `daemon.ts`, the renderer's files and the test files this phase changed: exit 0.
- Phase 4's search against `frame/keep-4.txt`: it prints the three lines opening with `<` of `role-bundle/agents/orchestrator.md` and `test/role-bundle.test.ts` that phase 4 removes, and none opening with `>`. This phase removed the form's hint of `left` and its pin in `test/view.test.ts`, and added no line of a kept kind, so the keep file is unchanged.

The plan's *Verified by* names `OWLERY_BACKGROUND=1 pnpm run test:app` at the phase's end. The spawn of this phase withheld it, and `gaps.md` names it.
