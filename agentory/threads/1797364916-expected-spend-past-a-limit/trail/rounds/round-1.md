# Review round 1: 1797364916-expected-spend-past-a-limit

```iadd
target: 4a859017b against origin/release/v0.10.0
```

This round reviewed the branch's change against its merge base with `origin/release/v0.10.0`, `77ade5581`. It read issue #1100 with its comments, the diff and the code the diff calls, before it opened the frame. The facts carried from the build rather than re-established are the mutation claims of `trail/phases/phase-1.md`, `phase-2.md` and `phase-3.md` for the units the diff adds, and their runs of the `app` layer and of the screenshot run, each read as a claim. The break of the one seam the diff moves, the call `holdOf` makes of `accountUnit`, was run again (`## Probes`).

## Findings

### 1. A line says "Likely over budget" for budgets its work item's route never lets hold it

```iadd
severity: should
kind: frame gap
location: `apps/desktop/src/daemon/daemon-expected-spend.ts:84-87`, `apps/desktop/src/daemon/expected-spend.ts:94-110`
evidence: executed `git grep -n "route" -- apps/desktop/src/daemon/expected-spend.ts apps/desktop/src/daemon/daemon-expected-spend.ts apps/desktop/src/renderer/view/expected-spend.ts`, which printed nothing; read `apps/desktop/src/shared/protocol-route.ts:23-25`, `apps/desktop/src/daemon/chain-start-refusal.ts:147`, `apps/desktop/src/daemon/daemon-role-sessions.ts:530-538`, `agentory/threads/1797364916-expected-spend-past-a-limit/frame/plan.md:32`, `agentory/threads/1797364916-expected-spend-past-a-limit/frame/design.md:70`, `agentory/threads/1797364916-expected-spend-past-a-limit/frame/design.md:76`
```

Why it matters: `withExpected` (`apps/desktop/src/daemon/daemon-expected-spend.ts:84-87`) gives every listed work item its repository's expectation. It reads only the work item's archive and line state. `expectedPast` (`apps/desktop/src/daemon/expected-spend.ts:94-110`) then names every stage of `ROLE_STAGES` whose median passes its budget, whatever the work item's route.

Two routes show the defect:

- A work item the person made on "Direct, no records" is one agent working in its pane (`apps/desktop/src/shared/protocol-route.ts:25`). The daemon refuses to start its chain (`apps/desktop/src/daemon/chain-start-refusal.ts:147`). A budget holds only a headless session: `holdOf`, inside `beginHeadless`, is the one caller of `launchHold` (`apps/desktop/src/daemon/daemon-role-sessions.ts:530-538`). So no budget can ever hold this work item, yet its line says "Likely over budget. Each work item: expected …".
- A work item on "Inspection only" runs no review round (`apps/desktop/src/shared/protocol-route.ts:23`), yet its line can say "Review rounds: expected … a session, budget …".

The frame rejected a line that "names a budget that will never stop the work item". That was row 5b (`frame/plan.md:32`), and it was about the other unit. The same failure stands here for a stage, or a whole work item, that the route never runs. S1 and S7 (`frame/design.md:70`, `frame/design.md:76`) give the statement to every work item of the repository and name no route. No correction row answers the point, and the build follows S1 and S7.

The reader that breaks is the person. A person who reads the line raises a budget, or doubts the route, over a spend that no budget will hold. The search for `route` in the three files of the expectation printed nothing, so none of them reads the route today.

```text
The choice the frame leaves open: which budgets a work item's statement may name, given its route.
- A work item on the person's direct route, which runs no session a budget holds: whether it carries a statement at all.
- A route that runs some stages and not others, "Inspection only" and "Review only": whether a stage the route runs none of is named, and whether the work item's own budget is compared with a median read from work items that ran every stage.
- A route left to the orchestrator before its judgment, and a route the orchestrator judged direct: which of the cases above each one takes.
The route stands on each listed work item as `WorkItem.route` (`apps/desktop/src/shared/protocol-work-item.ts:277`), so `withExpected` can read it where it reads `archivedAt` and `state`.
```

```iadd
verdict: fixed f741a7d89
answer: Built to the fold's S14 and *Scope* items 9, 1 and 2: `f741a7d89` adds `apps/desktop/src/daemon/route-stages.ts` (`stagesOf`: the stages `stagesRun` gives for the work item's skeleton, the Owl Chain's where it names none, less the review round under "Inspection only", the inspection under "Review only", both under a direct route with a destination, the frame where `roles` stands and `planning` is not `framer`, the build where `roles` stands and `implementation` is not `crafter`, and none on a direct route with no destination), keeps for each counted work item its spend on each stage and on entries of no stage (`Spent` in `expected-spend.ts`), and gives `expectedPast` the stages run, so the work item's sum adds only those stages with the entries of no stage, a stage's budget is weighed only where the stage is run, and a work item that runs none carries nothing; `withExpected` passes `stagesOf(workItem)` from the route, skeleton and roles each list carries, so a change of them is followed at the next list (S8). `stagesOf` and `Spent` are names the frame does not hold; each is the body of a unit *Scope* item 9 or 1 names, written there for this round to judge. The replaced comparison handled two inputs: a work item that runs every stage, kept and held by the S1 to S4 cases of `apps/desktop/test/expected-spend.test.ts`, which pass with every stage given, and a stage the work item does not run, the defect, dropped. Cases: `apps/desktop/test/route-stages.test.ts` (5, one for each path of `stagesOf`: every stage under the whole chain, `left`, an absent route and absent roles; the round, the inspection or both left out by route; none on "Direct, no records"; the frame and the build left out by roles, a null row among them; `inspection-alone`), the S14 case of `expected-spend.test.ts`, the S8/S14 subject case and a daemon case on a stored "Direct, no records" route in `daemon-expected-spend.test.ts`. Seen red by `agentic mutate`, 9 of 9 mutants of `route-stages.ts` red (each skip, the empty return and the skeleton's default), 6 of 6 of `expected-spend.ts` red (the empty-runs guard, the entries of no stage, the sum over the runs, the stage filter, `unstaged`, a stage's sessions adding up), and the seam `daemon-expected-spend.ts#ExpectedSpendSubject.withExpected` to `stagesOf`, replaced by every stage, red in the cases "weighs only the budgets of the stages" and "sends none in `ready` for a work item the person put on the direct route"; no mutant survived. `f70068a08` writes the `to` of the `add` on `docs/architecture.md` *State lives in three places* and its Korean edition and of the `add` on *A pull request that changes the window carries its screenshots* in both editions of `docs/design.md`, each as the frame gives it (each `to` of `## Rule changes` stands once in its file, and each `from` it replaces stands nowhere, executed); `5d6bb23ad` commits the screenshot run's four shots at `f70068a08`, where "Check the columns of the export" and "Fix a typo in the README" in the drafts shot and "Rename the export's columns" in the inbox shot say nothing of a spend expected past a budget, read in both appearances; `5d6bb23ad` and `687ad43d0` bring `changelog.md` along (its first item names the route, its second the stages run) and correct the comments of `screenshots.test.ts`, `screenshots-app.ts` and `screenshots-scene.ts` that said every unfinished line of the repository says it; `687ad43d0` changes comments alone, and the shots stand from `f70068a08`. Runs at `f70068a08`, the session's variables unset: the 127 files of the layers `logic`, `process`, `daemon` and `pty` that `node apps/desktop/scripts/tests-reading.mjs` names for the pass's paths, through the launcher, 127 passed, 1277 cases; `test/daemon-expected-spend.test.ts` with `OWLERY_TEST_SLOW=1`, 7 passed; `OWLERY_BACKGROUND=1 pnpm run test:app`, 51 files passed and 7 skipped by their own gates, `expected-spend-line.test.ts` among those passed; `OWLERY_SCREENSHOT_DIR=<scratch>/shots pnpm run screenshots`, 1 passed, 168 shots; `pnpm run typecheck` exit 0; `node scripts/documents-check.mjs` exit 0; at `687ad43d0` the five files the listing names for its paths, 4 passed and `screenshots.test.ts` skipped without `OWLERY_SCREENSHOTS`, typecheck and documents-check exit 0. The finding's search `git grep -n "route" -- apps/desktop/src/daemon/expected-spend.ts apps/desktop/src/daemon/daemon-expected-spend.ts apps/desktop/src/renderer/view/expected-spend.ts` now prints the comment lines that cite `route-stages.ts` and `stagesOf`, and the window's file prints none, since the daemon judges what passes. `trail/phases/phase-3.md`, the paragraph opening "A departure from the frame", quotes the scene paragraph as `1aacbc3c4` wrote it; HEAD's paragraph adds the route and skeleton clause and the closing sentence on the three lines that run no review round.
location: `apps/desktop/src/daemon/route-stages.ts`, `apps/desktop/test/route-stages.test.ts`, `apps/desktop/test/expected-spend.test.ts`, `apps/desktop/test/daemon-expected-spend.test.ts`, `docs/architecture.md:334`, `docs/architecture.ko.md:334`, `docs/design.md:631`, `docs/design.ko.md:631`, `apps/desktop/test/screenshots.test.ts`, `apps/desktop/test/screenshots-app.ts`, `apps/desktop/test/screenshots-scene.ts`, `agentory/threads/1797364916-expected-spend-past-a-limit/screenshots`, `agentory/threads/1797364916-expected-spend-past-a-limit/changelog.md`
```

### 2. S12 and the scene's paragraph say the inbox's shot shows the line whose setup failed, which only the drafts shot shows

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797364916-expected-spend-past-a-limit/frame/design.md:81`, `docs/design.md:628`, `docs/design.ko.md:628`, `apps/desktop/test/screenshots.test.ts:216-221`
evidence: read `agentory/threads/1797364916-expected-spend-past-a-limit/screenshots/night-watch-light-inbox.png` and `agentory/threads/1797364916-expected-spend-past-a-limit/screenshots/night-watch-light-drafts.png`; executed `git show 2a02abecf:agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/screenshots/night-watch-light-inbox.png`, then read the image; executed `git grep -n -F "inbox's shot shows" -- docs apps/desktop/test agentory/threads/1797364916-expected-spend-past-a-limit`, `git grep -n -F "inbox's screenshot shows" -- docs apps/desktop/test agentory/threads/1797364916-expected-spend-past-a-limit` and `git grep -n -F "작업함의 스크린샷은" -- docs`
```

Why it matters: the committed inbox shot ends in the group "Cleared". The line of the work item whose setup failed, "Retry the failed uploads", stands in the group "Finished". Only `night-watch-light-drafts.png` and its dark copy show it, because that view scrolls the inbox to its group of draft releases.

#1328's inbox shot, committed at `2a02abecf`, also ends in "Cleared" with that line below its bottom. So the line's place predates this work. That answers the question phase 3 left open (`trail/phases/phase-3.md`, the paragraph on the group "Finished").

This work still owns the wrong text:

- It wrote S12, which says "The inbox's shot shows, in each theme, the line of the work item whose setup failed …".
- It rewrote the sentence of `docs/design.md:628` and of its Korean edition. Both still say the inbox's screenshot shows that line.
- It rewrote the opening comment of `apps/desktop/test/screenshots.test.ts:216-221`, which says the same.

The inspector reads S12 against the shots. In the inbox shot it would not find the line, and it would withhold or ask. The reviewer of a later pull request reads `docs/design.md:628` to judge that pull request's inbox shot, and would be misled the same way.

The searches printed these places and `docs/design.md:601`, `docs/design.md:625` and their Korean editions. The inbox shot does show the lines those three paragraphs name: the two lines waiting for answers, and "word not committed" on "Choose the base of the hotfix". They hold.

These searches are a sample, because a statement of the fact in other words escapes them. The snippet covers every place they printed that is wrong. S12 is a frame sentence, so it is corrected by a correction row; that is the orchestrator's part of this fix.

```text
docs/design.md:628, the sentence that opens "So the inbox's screenshot shows", becomes:
Its line stands in the group of the finished work items, below the inbox's first screen, so the screenshot of the inbox scrolled to its group of draft releases shows, in each theme, how the second row shares its width as the row "A line of the inbox" of *Components and their states* says, with the agent's words, the count of the decisions, "Setup failed", the badge and the inspection's place on one line. The inbox's screenshot shows the line of another work item saying "Likely over budget" whole.

docs/design.ko.md:628, the sentences that open "그래서 작업함의 스크린샷은 테마마다" and "한 줄에 에이전트의 말", become:
그 작업의 줄은 끝난 작업의 무리에 있어 작업함의 첫 화면 아래에 서므로, 초안 릴리스 묶음까지 스크롤한 작업함의 스크린샷이 테마마다, 「부분과 그 상태」의 "작업함의 줄" 행이 말하는 대로 둘째 행이 폭을 나누는 모습을 보입니다. 한 줄에 에이전트의 말, 결정의 수, "Setup failed", 배지, 검수의 자리가 함께 섭니다. 작업함의 스크린샷에서는 다른 작업의 줄이 "Likely over budget"을 온전히 말합니다.

apps/desktop/test/screenshots.test.ts:216-221, the comment from "line's second row, so the inbox's shot shows" to ""Likely over budget" whole." becomes:
// line's second row. That line stands in the group of the finished work
// items, below the inbox's first screen, so the shot of the view "drafts",
// which scrolls the inbox to its last group, shows how the row shares its
// width between the agent's words, the count of the decisions, "Setup
// failed", the badge and the inspection's place. That line has finished, so
// it says nothing of a spend expected past a budget, and the inbox's shot
// shows other lines saying "Likely over budget" whole.

frame/design.md S12, by a correction row of frame/plan.md *Judgments of the run*:
The shot of the inbox scrolled to its group of draft releases shows, in each theme, the line of the work item whose setup failed with the agent's words, the count of the decisions, "Setup failed", the badge and the inspection's place on one line, and the inbox's shot shows the line of another work item saying "Likely over budget" whole, from a history whose review rounds' sessions spent, at their median, more tokens than the review rounds' budget of the scene, the entries the scene already appends among it (G11).
```

```iadd
verdict: fixed f70068a08
answer: `f70068a08` writes round 1's sentences, as the frame's corrected `change` operations give them, into `docs/design.md:628` and `docs/design.ko.md:628` (the edition with 묶음 for the round's 무리, as the correction row states), and the round's comment into `apps/desktop/test/screenshots.test.ts`; S12 is the frame's, which the orchestrator's correction row at `8e5803ccf` already corrected. The retaken shots at `f70068a08` show "Retry the failed uploads" with "Setup failed" in the group "Finished" of `night-watch-light-drafts.png` and `night-watch-dark-drafts.png`, and not in the inbox shots, read. The finding's three searches run again at `687ad43d0`: `git grep -n -F "inbox's shot shows"` prints `docs/design.md:601` and `docs/design.md:625`, which the round found to hold, the round record, the frame's correction rows and corrected S12, *Scope* item 6 of `frame/design.md` (the inbox's shot does show the statement), and `changelog.md` (now "the inbox's shots", which the two views hold); `git grep -n -F "inbox's screenshot shows"` prints `docs/design.md:628`, whose sentence now says the inbox's screenshot shows another line saying "Likely over budget" whole, true of the shot, the frame's operation and correction row, `trail/phases/phase-3.md:21` (a phase record of its commit) and the round record; `git grep -n -F "작업함의 스크린샷은" -- docs` prints `docs/design.ko.md:601` and `docs/design.ko.md:625`, which hold as their English editions do. Each still stands for that reason.
```

## Confirmations

What matched: whether the change does what the issue asks, for the limits the person sets. The issue asks that the inbox say, before a work item starts, that its expected spend passes a limit. `expectedPast` (`apps/desktop/src/daemon/expected-spend.ts:94-110`) judges each budget against the median of the repository's cleared work items. `withExpected` (`apps/desktop/src/daemon/daemon-expected-spend.ts:77-91`) sends that result with each work item from the moment the work item is made. `listScreen` (`apps/desktop/src/renderer/list.ts:165-177`) draws "Likely over budget" in the line's second row. All three were read.

The issue's comment also places an account's expected rise of its usage windows inside this issue. The frame cuts that part to a follow-up (`frame/plan.md:36`, row 6d, and the correction row at `frame/plan.md:101`). That cut stands on `CLAUDE.md` *Work items across sessions and machines*, the rule opening **A unit of work stays small enough to finish, check and merge**, which is a policy document. The cut is also forced: the ledger has no window share, because #1101 has not merged into `origin/release/v0.10.0` (executed, `git log --oneline origin/release/v0.10.0`). Whether the follow-up issue is filed stands under `## Not judged`.

What matched: whether what worked before still works. The diff moves the unit rule out of `holdOf` into `accountUnit` (`apps/desktop/src/daemon/budget-hold.ts:62-64`). It resolves the account the same way and gives the same unit for every input, which was read against the base's `holdOf`. With the call broken, the daemon-layer case of a session billed for each token fails. The other eight cases of `apps/desktop/test/daemon-budgets.test.ts` still pass, now that `setBudgets` also sends the lists after `budgets` (executed, `## Probes`). The look keeps none of `expected`, since `lookOf` copies only the fields it names (`apps/desktop/src/daemon/last-look.ts:175-218`, read).

What matched: whether the tests protect the change, with the seams the diff touches broken. The one seam the diff moves out of a module is the call `holdOf` makes of `accountUnit` (`apps/desktop/src/daemon/daemon-role-sessions.ts:319`). Replaced with `"tokens"`, it fails the case "gives a session under a login billed for each token its stage's dollar budget" (executed, `## Probes`). The calls the diff wires in are already broken in the build's records: `linedWorkItems` to `withExpected`, `setBudgets` to `broadcastInbox`, the two arrows of `wireLoad`, and the line's part in `listScreen`. A case fails on each break, which was read as a claim in `trail/phases/phase-1.md` and `trail/phases/phase-2.md`.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` printed two lines:

- `gated apps/desktop/test/expected-spend-line.test.ts:63`: the case stands. Its `describe.skipIf(process.platform !== "darwin")` is the gate the repository's other built-app files take, and the case runs in `test:app` on the owner's Mac, where phase 2 ran it.
- `unreached export apps/desktop/test/screenshots-scene.ts:368 CLEARED_BEFORE`: the constant stands, because it is the data `clearedBefore` in the same file reads. Only its `export` keyword reaches no importer, which changes no run. It is no case, so no finding.

One subject: `apps/desktop/src/renderer/index.html` is the window's one page, its markup and its styles, and the three lines this work adds are the style of a part of the inbox's line beside the setup's words, which are of the same page.

## Nits

| What differs | Location |
|---|---|
| The correction row on the scene's paragraph cites `frame/design.md` G3's rule for why a finished line carries no statement. G3 states the ledger and the cleared record, and says nothing of a line's state. The rule stands in S7 (`frame/design.md:76`), and the row's other citation, `docs/architecture.md` *State lives in three places*, holds it. | `agentory/threads/1797364916-expected-spend-past-a-limit/frame/plan.md:114` |
| *Operational impact* says the daemon reads the two files "at its start and after each change of either". It reads them only while a budget is set, and at the first list after a change (`apps/desktop/src/daemon/daemon-expected-spend.ts:78-80`). | `agentory/threads/1797364916-expected-spend-past-a-limit/frame/plan.md:90` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the follow-up issues that *What the daemon could do beyond the issue* names are filed before the pull request closes #1100. The share of a usage window is among them, which the issue's comment placed inside #1100, and so is each budget field of the Settings dialog showing what its stage spent, which the issue's body names. | `agentory/threads/1797364916-expected-spend-past-a-limit/frame/design.md:90-96` | the orchestrator |
| The suite, the repository-wide lint and the typecheck at the target are `unverified` by this round: the broad gate is not a proofer's (contract rule 2). | `agentory/config.json` | the orchestrator |
| The `app`-layer files and the screenshot run were not run again at the target. Their results are the phase records' claims, read and not executed. | `agentory/threads/1797364916-expected-spend-past-a-limit/trail/phases/phase-2.md`, `agentory/threads/1797364916-expected-spend-past-a-limit/trail/phases/phase-3.md` | the orchestrator, at its runs on the real path |

## Probes

| Command | Result |
|---|---|
| In `<root>/apps/desktop`, `daemon-role-sessions.ts:319` edited through the `Edit` tool to pass `"tokens"` in place of `accountUnit(this.accounts.listed(), accountId)`, then `env -u CLAUDECODE bash -c '<the session's variables unset>; node scripts/test-in-electron.mjs test/daemon-budgets.test.ts test/budget-hold.test.ts'`, then the edit restored and `git status --porcelain` printed nothing | Exit 1. `test/budget-hold.test.ts` passed 12 of 12. `test/daemon-budgets.test.ts` failed 1 of 9: "gives a session under a login billed for each token its stage's dollar budget as the agent's cap …", at `daemon-budgets.test.ts:185`. Its other 8 cases passed. |
| `git grep -n "route" -- apps/desktop/src/daemon/expected-spend.ts apps/desktop/src/daemon/daemon-expected-spend.ts apps/desktop/src/renderer/view/expected-spend.ts` at `<root>` | Exit 1: no line. A probe of the three files, not proof that no other path filters by route. Finding 1 rests on it. |
| `git show 2a02abecf:agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/screenshots/night-watch-light-inbox.png` into `<scratch>/old/inbox-1328.png`, `<scratch>` being this round's scratch folder | The image was written and read. Its list ends in the group "Cleared", with "Finished 4" at its bottom edge, and "Retry the failed uploads" is not in it. Finding 2 rests on it. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0` at `<root>` | Exit 0. It printed one line: `apps/desktop/src/renderer/index.html: 1971 lines, past the guide of 800, and 1968 at the merge base with origin/release/v0.10.0.` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` at `<root>` | Exit 0. It printed the two lines judged under `## Confirmations`. |
