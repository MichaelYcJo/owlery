# Review round 3: 1795920314-an-owl-chain-pane-asks-the-route

```iadd
target: 26570e5c, fixes 8dde105a..26570e5c
```

This round verifies round 2's fix pass. The range `8dde105a..26570e5c` holds no merge (`git log --merges 8dde105a..HEAD` printed nothing), so the code reviewed is what `git diff 8dde105a..26570e5c` prints. It holds the docstrings of `shared/protocol.ts#RouteChoice` and `#WorkItem.route`, a comment of `daemon.ts#workItemOf` and two comments of `inspection-state.ts`, all from `1eeb4867`, `8ee1fed0` and `ffa6666a`. It also holds `changelog.md:6` from `1eeb4867`, the orchestrator's fold `46b82d25` of `frame/design.md:49`, `:91` and `:163`, and round 2's record with its close blocks. No source line other than a comment or a docstring changed. The records step 3 names were read whole at `26570e5c`: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, the three phase records, round 1 for its coordinates, and round 2. No `pr.md` stands, and `Commit and pull request language` is English, so no `pr.<lang>.md` is owed. No `agentory/parity.json` stands.

Carried from round 2 and not established again: the coordinates of `chain-command.ts#choiceOf` (`chain-command.ts:469-480`), its cases at `apps/desktop/test/chain-command.test.ts:720-738`, and `Daemon#routeKept` (`daemon.ts:3360-3371`). None of their code changed in the range. Each was opened again to read the fold's and the docstrings' sentences against it. The fix pass's close blocks and the orchestrator's account in the spawn were read as claims and checked below.

The round ran in the branch's worktree that the spawn prompt names. It changed nothing there but this record. The unit suite as a whole, the built-app suite, the typecheck of the whole project and the broad gate are `unverified`, and the orchestrator answers them at the broad run. This round leaves no finding open, so what comes due is that broad run, and the inspector's spawn after it.

## Findings

None. No close of round 2 is reopened, and the fix range holds no regression.

## Confirmations

```iadd
confirms: round-2#1
```
What holds: *User scenarios* row 4 now says the group's label is refused "with no label of `apart`" and is read as no label "beside a label of `apart`" (`frame/design.md:91`). The row of *The sentences* now heads the refusal "the group's label with no label of `apart`" (`frame/design.md:163`). Both match `choiceOf` at `chain-command.ts:478-479`, which skips the label where `withApart` holds and throws the sentence of line 163 otherwise (read). The cases at `chain-command.test.ts:720-721` and `:737-738` hold both readings (read; carried from round 2's run). The frame's line 132 says the same. The fold took round 2's paste-ready text word for word. `git grep -n -F "the group's label" -- agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame apps/desktop/src apps/desktop/role-bundle docs` at the target printed `design.md:91` and `design.md:163` alone, each now in the new wording (executed). The phase records and `plan.md` state the label's refusal nowhere: `grep -rn -F "Review only, or direct"` over them printed only `phase-1.md:11`, on the constant `APART_LABEL` (executed). This search is a sample under contract rules 12 and 19.

```iadd
confirms: round-2#2
```
What holds: the claim of the close is that `changelog.md:6` no longer says the route shows on the work item. Its second sentence now reads "The daemon sends it to the window with the work item as soon as it is kept, before any routing stands". `routeKept` stores the answer through `answerRoute` and then calls `broadcastInbox` (`daemon.ts:3368-3369`). `workItemOf` then sends the stored route as `WorkItem.route` wherever no routing was read at the head (`daemon.ts:3264`) (read). The fold rewrote `frame/design.md:49` to "The daemon then sends the answer with the work item as `WorkItem.route`", which the same lines bear out, and it no longer names #222. `git grep -n -F "shows on the work item" -- agentory/threads/1795920314-an-owl-chain-pane-asks-the-route docs apps` printed only four lines of round 2's record (executed). The close counted `design.md:49` among the lines its search printed, since the fold had not yet landed when the pass ran it. `grep -rn -E "\.route\b|route\?" apps/desktop/src/renderer/` still prints only the form's fields at `view.ts:3595` and `renderer.ts:1774` (executed). So the new sentences claim nothing that the window draws. `frame/plan.md:20` and `:59` still say what #222's line will draw. Both are the plan's prediction from the framer's reading and are outside this range, as round 2 read them.

```iadd
confirms: round-2#3
```
What holds: the `RouteChoice` docstring at `protocol.ts:276` now names the form's answer and a pane's answer. The `WorkItem.route` docstring at `protocol.ts:449` names the route `routing.md` names at the head, and otherwise "the route the work item stores: the person's answer in the "New work item" form, or in a Claude Code pane of the work item before routing stood" (read). Both match the store. `StoredWorkItem.route` says the same at `repositories.ts:42`, and so does the pane's `route` field at `daemon.ts:363` (read). `git grep -n -F 'answer in the "New work item" form' -- apps docs` printed `protocol.ts:449` and `docs/architecture.md:167`, and both now name the pane beside the form (executed). The close also took a wider class than the finding named: "the route the window shows". The claim was that `git grep -n 'window shows' -- apps/desktop/src` printed three other statements of it. That search prints more lines than those three. The others are about sentences a window shows as they are (`adapter.ts:86`, `daemon.ts:3808`, `records-migration.ts:285`, `daemon-client.ts:85`, `daemon-control.ts:12`) or about a stage's prompt (`chain.ts:865`), and none is about the route. So the claim holds where "of it" is read as the route (executed: `git grep -n -i -E 'window (shows|draws)' -- apps/desktop/src docs`). After the pass, `git grep -n -i -E 'window (shows|draws).{0,40}route|route.{0,40}window shows' -- apps/desktop/src docs agentory/threads/1795920314-an-owl-chain-pane-asks-the-route` printed only lines of round 2's record (executed). Each rewritten comment holds at the target. `daemon.ts:3261` says the stored route is sent "as the work item's route, below", and line 3264 does that. `inspection-state.ts:12` and `:103` say that the daemon sends `routeAt`'s route with the work item as `WorkItem.route`, which `daemon.ts:3264` does with `read?.route` (read). No case pins any of the five changed lines: `git grep -n -F -e "window shows" -e "The person's answer in" -e "daemon sends" -- apps/desktop/test scripts` printed only test-local docstrings and comments, none quoting them (executed). The pass's run of `view.test.ts inspection-state.test.ts` was run again at the target with the same counts (*Probes*).

What matched: the fix range is comments, docstrings and records alone (`git diff 8dde105a..HEAD --stat -- apps` lists three files and ten lines, read hunk by hunk). Nothing in it changes behaviour, so no case is owed and no case was added.

What matched: the `RouteChoice` docstring still does not name the route that `routing.md` gives, which `inspection-state.ts#routeAt` (`inspection-state.ts:114`) and the daemon's `branches` map (`daemon.ts:629`) also type as a `RouteChoice`. Its sentence at the release branch (`5467eda3`) named the form alone. So this omission comes from #372, and the fix pass only widened the sentence toward the pane, as round 2's snippet asked. The field an agent reads to learn what fills the work item's route, `WorkItem.route`, names all three sources. This round therefore opens no finding for the type's docstring.

What matched: #372's frame, which the release branch holds unsettled, says at `agentory/threads/1795908406-the-window-offers-a-route-for-each-work-item/frame/design.md:64` that "`WorkItem.route` carries the route the window shows". That is #372's record of its own scope, and it does not contradict the new docstring, which says what the daemon sends. Its `## Rule changes` names no section this range changed (read: `grep -n -F "WorkItem.route" agentory/threads/*/frame/design.md` outside this work item, executed).

What matched: the records read whole at the target hold no sentence that the range made false. That covers `routing.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md` and the phase records, and of `frame/design.md` the lines outside the fold as well. `gaps.md` changed in no line of the range, so no row of `## Not verified` left it.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The unit suite as a whole, the built-app suite, the typecheck of the whole project and the broad gate at the target, `unverified` | the repository | the orchestrator, at the broad run |
| The files of the layer `pty` and the built-app files the work changes, which this round did not run. The fix range changed none of them | `apps/desktop/test/` | the orchestrator, at the broad run |
| Round 1's rows on a declined or free answer to the route question, and on `main.ts`'s wiring, which this range did not touch | `apps/desktop/role-bundle/skills/inspection/SKILL.md:28-53`, `apps/desktop/src/daemon/main.ts:106` | the orchestrator, in the built app with `frame/questions.md` Q3 |

## Probes

| Command | Result |
|---|---|
| From `apps/desktop`: `ELECTRON_OVERRIDE_DIST_PATH=<the main checkout>/node_modules/.pnpm/electron@45.3.3/node_modules/electron/dist/Electron.app/Contents/MacOS node scripts/test-in-electron.mjs test/view.test.ts test/inspection-state.test.ts` | `Test Files  2 passed (2)`, `Tests  644 passed (644)`, exit 0, 8.2 s, at `26570e5c` |
| From the repository's top: `git grep -n -i -E 'window (shows\|draws).{0,40}route\|route.{0,40}window shows' -- apps/desktop/src docs agentory/threads/1795920314-an-owl-chain-pane-asks-the-route` | Only lines of round 2's record |
| From the repository's top: `git grep -n -F "shows on the work item" -- agentory/threads/1795920314-an-owl-chain-pane-asks-the-route docs apps` | Four lines of round 2's record, exit 0 |
| From the repository's top: `python3 pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --worktree` | Exit 0, run with this record in the worktree. It printed that the pull request's state is unknown (no pull request for the branch), that it reads the working tree and not the body, and two notices: `trail/gate.md:0`, no gate record yet, and `inspection.md:0`, no inspection file yet. Both come due after this round. It printed no refusal of this record and no notice at a line of `frame/design.md` |
| From the repository's top: the plugin's `skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --root <the branch worktree> --worktree` | Exit 0, with the same two notices on `trail/gate.md` and `inspection.md`, and no refusal |
