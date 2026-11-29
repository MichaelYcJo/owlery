# Review round 2: 1795920314-an-owl-chain-pane-asks-the-route

```iadd
target: 8dde105a, fixes 616ae261..8dde105a
```

This round verifies round 1's fix pass. The range `616ae261..8dde105a` holds no merge, so the code reviewed is what `git diff 616ae261..8dde105a` prints: `chain-command.ts#choiceOf` and the docstring of `#route`, two cases of `chain-command.test.ts`, the work item's `frame/design.md`, `gaps.md` and the new `changelog.md`, and round 1's close blocks. The records step 3 names were read whole at `8dde105a`: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, the three phase records and round 1. No `pr.md` stands, and `Commit and pull request language` is English, so no `pr.<lang>.md` is owed. No `agentory/parity.json` stands.

Carried from round 1, not established again: the coordinates of `routeQuestions` (`chain.ts:732-756`), `routingText`, `routeAnswerOf`, `Daemon#routeKept`, `answerRoute`, `paneHead` and `ask`, and its confirmations of them. None of them changed in the range. The crafter's account of the fix, the close blocks of round 1, was read as claims and checked below.

The round ran in the branch's worktree that the spawn prompt names, and changed nothing in it but this record. The unit suite as a whole, the built-app suite, the typecheck of the whole project and the broad gate are `unverified`, and the orchestrator answers them at the broad run. Once the three findings below are closed and read, what comes due is that broad run and the inspector's spawn after it.

## Findings

### 1. The frame's scenario 4 and its table of sentences still say the group's label is refused, which the fix made true only where no label of `apart` stands beside it

```iadd
severity: should
location: `agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame/design.md:91`, `agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame/design.md:163`
evidence: read `apps/desktop/src/daemon/chain-command.ts:473-479`, `apps/desktop/test/chain-command.test.ts:720-721`, `agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame/design.md:91`, `agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame/design.md:132`, `agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame/design.md:163`; executed `git grep -n -F "the group's label" -- agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame apps/desktop/src apps/desktop/role-bundle docs`
regression: round-1#1
```

Why it matters: the unit is `frame/design.md`, which the fold `fb839cf4` changed for round 1's finding 1. The frame's `## Data & interfaces` says at line 132 that `--answer` takes one route's label and at most one destination's, and the fold added that the group's label "passed beside a label of `apart` is read as no label, and passed without one it is refused". The fix `256d0736` made `choiceOf` skip the group's label where a label of `apart` stands (`chain-command.ts:478`), and the cases at `chain-command.test.ts:720-721` hold it. The fold rewrote line 132 alone. *User scenarios* row 4 still reads "Given the group's label, an unknown label, two route labels, or no daemon, `route` refuses with its sentence and nothing is stored" (`design.md:91`). The table *The sentences* still heads the refusal "`route --answer`, the group's label" (`design.md:163`). Before the fix both held for every call. After it they hold only for the group's label with no label of `apart`, and the case at `chain-command.test.ts:720` stores a route for the group's label. The inspector reads row 4 as an acceptance row against the cases. Read alone, the row says that call is refused, and the code stores the route. The search on the fact's words printed `design.md:91` and `design.md:163`, and nothing in `apps/desktop/src`, the role bundle or `docs`. Line 132 opens with a capital, so the case-sensitive search does not print it, and it already says the right thing. This search is a sample under contract rules 12 and 19, since a statement in other words escapes it.

```markdown
agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame/design.md:91, in row 4's Given / When / Then, the last sentence replaced whole:
Given the group's label with no label of `apart`, an unknown label, two route labels, or no daemon, `route` refuses with its sentence and nothing is stored. Given the group's label beside a label of `apart`, `route` reads it as no label.

agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame/design.md:163, the row's first cell replaced:
| `route --answer`, the group's label with no label of `apart` | (the sentence as it stands) |
```

```iadd
verdict: fixed 46b82d25
answer: The fix pass changes nothing for this finding: the orchestrator folds `frame/design.md:91` and `:163` in 46b82d25 after the pass, as its spawn of this pass says, and its fold commit closes the finding.
```

### 2. The changelog says a pane's route shows on the work item at once, and no part of the window draws a work item's route at the target

```iadd
severity: should
location: `agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/changelog.md:6`, `agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame/design.md:49`
evidence: executed `git grep -n -F "shows on the work item" -- agentory/threads/1795920314-an-owl-chain-pane-asks-the-route docs apps` and `grep -rn -E "[a-zA-Z]\.route\b" apps/desktop/src/renderer/`; read `apps/desktop/src/daemon/daemon.ts:3262-3264`, `apps/desktop/src/shared/protocol.ts:449`, `agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame/plan.md:59`
regression: round-1#3
```

Why it matters: the unit is `changelog.md`, which `5f587499`, the fix of round 1's finding 3, wrote new. No round has read it before this one. Its second item says of a pane's answer: "It shows on the work item at once, before any routing stands". At the target the daemon sends the answer as `WorkItem.route` (`daemon.ts:3264`), and nothing in the window reads that field. The search over `apps/desktop/src/renderer/` printed `view.ts:3595` and `renderer.ts:1774`, and both are the "New work item" form's own fields. The line and the approval line that would draw a work item's route are #222's (`frame/plan.md:59`), and #222 has not merged into this branch. A person who reads the release notes looks for the route on the work item and finds nothing. The fragment states what another work item ships, a state outside this branch that contract rule 19's third paragraph holds. The search printed this line and `frame/design.md:49`. That line in *The flow, against the tools of every day* says "The answer then shows on the work item's line and in its approval line (#222)". It is a sentence of what the work does, read against the target, and it is false there for the same reason. This search is a sample under contract rules 12 and 19.

```markdown
agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/changelog.md:6, the second sentence replaced:
The daemon sends it to the window with the work item as soon as it is kept, before any routing stands, and every later pane of the work item starts with it, so a `/clear`, a new session or a restart asks nothing again.

agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame/design.md:49, the sentence "The answer then shows on the work item's line and in its approval line (#222), and every later pane ..." replaced:
The daemon then sends the answer with the work item as `WorkItem.route`, and every later pane of the work item starts with it, so a `/clear`, a new session or a restart of the app asks nothing again.
```

```iadd
verdict: fixed 1eeb4867
answer: `changelog.md:6`'s second sentence is replaced with the paste-ready one: the daemon sends a pane's route to the window with the work item once it is kept, and every later pane starts with it. The changelog no longer says the route shows on the work item. `frame/design.md:49` is left for the orchestrator's fold, as its spawn of this pass says. The evidence's search, `git grep -n -F "shows on the work item" -- agentory/threads/1795920314-an-owl-chain-pane-asks-the-route docs apps`, run again after the fix, prints `frame/design.md:49`, which the fold rewrites, and four lines of this record.
```

### 3. `WorkItem.route` and `RouteChoice` say their value is the person's answer in the form, and this work stores a pane's answer in them too

```iadd
severity: should
location: `apps/desktop/src/shared/protocol.ts:449`, `apps/desktop/src/shared/protocol.ts:276`
evidence: executed `git grep -n -F 'answer in the "New work item" form' -- apps docs` and `git diff 5467eda3..HEAD -- apps/desktop/src/shared/protocol.ts`; read `apps/desktop/src/daemon/daemon.ts:3264`, `apps/desktop/src/daemon/daemon.ts:3363`, `apps/desktop/src/daemon/chain-command.ts:469`, `docs/architecture.md:167`
```

Why it matters: this is outside the fix range, in a unit phase 2 changed the meaning of, so it takes neither a `regression:` nor a `reopens:` line. *Scope* item 3 has `routeKept` store a pane's answer in `StoredWorkItem.route`, "so `WorkItem.route` carries it before any routing stands (#222 reads it there)" (`frame/design.md:62`). `workItemOf` gives the stored route as `WorkItem.route` (`daemon.ts:3264`), and `routeKept` builds a `RouteChoice` from the pane's line (`daemon.ts:3363`), as `choiceOf` returns one (`chain-command.ts:469`). The docstring of `WorkItem.route` still says the field holds the routing "and otherwise the person's answer in the "New work item" form" (`protocol.ts:449`). The docstring of `RouteChoice` says "The person's answer in the "New work item" form" (`protocol.ts:276`). Neither changed on this branch: the diff of `protocol.ts` from the merge base holds neither line. `docs/architecture.md:167` already says the answer is given "in the "New work item" form, or in a Claude Code pane of the work item". The crafter who builds #222's line reads `WorkItem.route`'s docstring to learn what fills it, and reads that a pane fills nothing. The search printed these two lines and `docs/architecture.md:167`, which holds. It is a sample under contract rules 12 and 19.

```ts
// apps/desktop/src/shared/protocol.ts:276, replaced whole:
/** The person's answer on a work item's route, in the "New work item" form or in a Claude Code pane of the work item: the route, and where its run ends, which is null for the direct route alone. */

// apps/desktop/src/shared/protocol.ts:449, the words "and otherwise the person's answer in the "New work item" form" replaced by:
// and otherwise the route the work item stores: the person's answer in the "New work item" form, or in a Claude Code pane of the work item before routing stood.
```

```iadd
verdict: fixed 1eeb4867
location: `apps/desktop/src/shared/protocol.ts:449`, `apps/desktop/src/daemon/daemon.ts:3261`, `apps/desktop/src/daemon/inspection-state.ts:12`, `apps/desktop/src/daemon/inspection-state.ts:103`
answer: `RouteChoice`'s docstring now names the person's answer in the form or in a Claude Code pane, and `WorkItem.route`'s names the route the work item stores, the form's answer or a pane's, as the paste-ready fix gives them (`1eeb4867`). The same class shows in `WorkItem.route`'s opening, "The route the window shows", which no part of the window draws on this branch, as finding 2 reads it. So `8ee1fed0` makes it "The route the daemon sends", and `ffa6666a` rewrites the three other statements of it that `git grep -n 'window shows' -- apps/desktop/src` printed: `daemon.ts:3261`, `inspection-state.ts:12` and `inspection-state.ts:103`. After that, `git grep -n -i -E 'window (shows|draws).{0,40}route|route.{0,40}window shows' -- apps/desktop/src docs` printed nothing. The evidence's search, `git grep -n -F 'answer in the "New work item" form' -- apps docs`, run again after the fix, prints `protocol.ts:449`, whose sentence now names the pane's answer beside the form's, and `docs/architecture.md:167`, which holds. Runs at `ffa6666a`, from `apps/desktop` with `ELECTRON_OVERRIDE_DIST_PATH` set to `…/electron/dist/Electron.app/Contents/MacOS` (executed): `view.test.ts inspection-state.test.ts` in one command, `Test Files  2 passed (2)`, `Tests  644 passed (644)`. The typecheck of `protocol.ts`, `daemon.ts` and `inspection-state.ts` with their imports exited 0. Only comments and docstrings changed, so no case was written and no mutation is owed.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `choiceOf` reads the group's label as no label where a label of `apart` stands beside it, and refuses it alone, at `apps/desktop/src/daemon/chain-command.ts:473-479`, with the docstring at `chain-command.ts:462-467` saying so (read). The claim of the close, that a `withApart` reading any second label survived the first two cases, is borne out by reading: the case at `apps/desktop/test/chain-command.test.ts:738` gives the group's label beside a destination's and no label of `apart`, and only a `withApart` that reads `apart`'s labels alone refuses it. The skill's sentence at `role-bundle/skills/inspection/SKILL.md:40-42` and its pin stand unchanged, and the session that passes every label the person chose now gets the route kept. `chain-command.test.ts`, run alone from `apps/desktop` at the target, passed 40 cases with exit 0 (executed). That the two new cases fail against `choiceOf` as `d9c2d6b2` holds it is read from the old line `if (label === APART_LABEL) throw`, which each new case reaches first, and not run again. The route docstring's "given once for each label the person chose" stands at `chain-command.ts:498-499` (read). The frame's line 132 states the new rule; finding 1 above names the two statements of the same fact the fold left.

```iadd
confirms: round-1#2
```
What holds: `frame/design.md:137-139` names `RouteLine` and `RouteKeeper`, with `kept(line: Extract<RouteLine, { is: "keep-route" }>)`, as `apps/desktop/src/daemon/turn-socket.ts:175` and `turn-socket.ts:184-187` export them, and `listen` takes `routes?: RouteKeeper` at `turn-socket.ts:259` (read). `git grep -n RouteAsk -- agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame` printed nothing, with exit 1 (executed). The code's `RouteReply` names its `stands` through `StoredAnswer` (`turn-socket.ts:178`), which is the shape line 138 writes inline.

```iadd
confirms: round-1#3
```
What holds: `gaps.md:16` names no other work item and no merge, and is the paste-ready sentence of round 1 (read). `git grep -n -F "#222 changes" -- agentory/threads/1795920314-an-owl-chain-pane-asks-the-route` printed `frame/plan.md:59`, `trail/phases/phase-3.md:15` and round 1's record, as the close says (executed). The `changelog.md` the same commit wrote is new work of the fix pass, and finding 2 above holds one sentence of it.

What matched: phase 1's search with `frame/keep-1.txt`, run from the repository's top at the target, printed nothing and exited 0 (executed). The fix added no quoted label to `apps/desktop/src` or the role bundle.

What matched: `changelog.md`'s other sentences hold at the target (read): the pane asks in two calls from the words the form shows (`chain.ts:732-756`, carried), the pane offers no merge, `routing.md` names the pane (`chain.ts#routingText`, carried), and `ask` refuses a question under a route left to the orchestrator before `routing.md` stands (carried from round 1). Its form follows the sibling fragment of #372, a heading, one paragraph naming the issue and bold-led items.

What matched: *Scope* item 2 at `frame/design.md:61` says "given once for each label the person chose", as the code's docstring does. The rest of the records read whole at the target, `routing.md`, `frame/plan.md`, `frame/questions.md` and the phase records, hold no sentence this range made false.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The unit suite as a whole, the built-app suite, the typecheck of the whole project and the broad gate at the target, `unverified` | the repository | the orchestrator, at the broad run |
| The files of the layers `pty` and `logic` and the built-app files the work changes, which this round did not run; the fix range changed none of them | `apps/desktop/test/` | the orchestrator, at the broad run |
| Round 1's rows on a declined or free answer to the route question, and on `main.ts`'s wiring, which this range did not touch | `apps/desktop/role-bundle/skills/inspection/SKILL.md:28-53`, `apps/desktop/src/daemon/main.ts:106` | the orchestrator, in the built app with `frame/questions.md` Q3 |

## Probes

| Command | Result |
|---|---|
| From `apps/desktop`: `ELECTRON_OVERRIDE_DIST_PATH=<the main checkout>/node_modules/.pnpm/electron@45.3.3/node_modules/electron/dist/Electron.app/Contents/MacOS node scripts/test-in-electron.mjs test/chain-command.test.ts` | `Test Files  1 passed (1)`, `Tests  40 passed (40)`, exit 0, 29.9 s, at `8dde105a` |
| From the repository's top: phase 1's search with `frame/keep-1.txt`, as `frame/plan.md:45` gives it | Nothing printed, exit 0 |
| From the repository's top: `git grep -n RouteAsk -- agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame` | Nothing printed, exit 1 |
