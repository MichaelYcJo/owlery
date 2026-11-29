# Review round 4: 1795920314-an-owl-chain-pane-asks-the-route

```iadd
target: e3700419, fixes 26570e5c..e3700419
```

This round reads the rebuilt branch after round 3. Round 3 found nothing, so no close is answered here with a `confirms:` line. The range `26570e5c..e3700419` holds two merges of the base, `de16792a` (the release with #50, PR #439) and `07550058` (the release after #222's squash merge, PR #445). The branch's own commits in it are `4bd00440` (round 3's record), `c8f9fa32` (one row of `gaps.md`, cherry-picked from `4cbff1a2`) and `e3700419` (the orchestrator's fold of `frame/plan.md`) (executed: `git log --oneline origin/release/v0.3.0..HEAD`). Each merge's resolution was read with `git show --remerge-diff --format= <merge>`. `de16792a` prints four files, each in conflict: `chain.ts`, `daemon.ts`, `view.ts` and `test/chain.test.ts`. `07550058` prints nothing, so git's own merge is the tree committed (executed). What the merges brought in from the base was reviewed at #50's and #222's own pull requests, and this round reviews none of it. It holds this work's diff and records against the merged tree.

The records step 3 names were read whole at `e3700419`: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `frame/keep-1.txt`, `gaps.md`, `changelog.md`, the three phase records, and rounds 1 to 3 for their coordinates. No `pr.md` stands, and `Commit and pull request language` is English, so no `pr.<lang>.md` is owed. No `agentory/parity.json` stands.

The round of the old head, whose target `aec7986a` the rebuilt branch does not hold, was read as a claim. Its record is not on the branch. Carried from it, and opened again rather than searched for: `chain.ts#routingText` at `chain.ts:783-825`, `Daemon#routeKept` at `daemon.ts:3479-3490`, `RepositoryStore#answerRoute` at `repositories.ts:432-437`, `Daemon#owesMerge` at `daemon.ts:5045-5047`, `approvalPlaces` and `approvalRoute` at `view.ts:789-809`, and `createWorkItem`'s refusal of an issue with the direct route at `daemon.ts:1172`. Every verdict below was reached again at the target. The rebuilt head's tree differs from `aec7986a`'s in `frame/plan.md` alone (executed: `git diff --stat aec7986a HEAD`). `07550058`'s `apps` and `docs` are `c29706c0`'s, and the two trees differ only by #222's `inspection.md` (executed: `git diff --stat c29706c0 07550058`).

The round ran in the branch's worktree that the spawn prompt names, and it changed nothing there but this record. The unit suite as a whole, the built-app suite, the typecheck of the whole project and the broad gate are `unverified`, and the orchestrator answers them at the broad run. The two findings below are in the work item's records alone, so a fix pass that changes only those records leaves its closes to the inspector, as the row *No fix that no round reads* of the plugin's `skills/core/SKILL.md` gives them.

## Findings

### 1. The closing memo leaves the broad gate of the merges "at `c29706c0`", a merge the rebuilt branch no longer holds

```iadd
severity: should
location: `agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/gaps.md:11`
evidence: executed `git merge-base --is-ancestor c29706c0 HEAD`; executed `git diff --stat c29706c0 07550058 -- apps docs`; executed `git grep -n -F -e 'c29706c0' -e 'wt220-before-rebuild' -e "Round 4's finding" -- agentory/threads/1795920314-an-owl-chain-pane-asks-the-route`; read `agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/gaps.md:11`
```

Why it matters: the row tells the orchestrator what the broad gate owes. It names "The two merges, `de16792a` of `release/v0.3.0` with #50 and `c29706c0` of #222's branch", and leaves the suites and the broad gate "at `c29706c0`". The rebuilt branch's second merge is `07550058`, of the release after #222's squash merge. `c29706c0` is no ancestor of HEAD (executed: `git merge-base --is-ancestor` exited 1). So a reader looks for a commit that is not on the branch, and the row does not name the merge that is. The fold `e3700419` says the row was "made again" (`frame/plan.md:73`). `c8f9fa32` is a cherry-pick of `4cbff1a2` that changed none of its words.

The runs the row reports still cover the code. `07550058`'s `apps` and `docs` are `c29706c0`'s, since `git diff --stat c29706c0 07550058 -- apps docs` printed nothing (executed). So the fix says where those runs were made and names the merge that stands.

The search printed `gaps.md:11` and `frame/plan.md:73` alone. Finding 2 takes `plan.md:73`. This search is a sample under contract rules 12 and 19, since a statement in other words escapes it.

```markdown
| The two merges, `de16792a` of `release/v0.3.0` with #50 and `07550058` of `release/v0.3.0` after #222's squash merge (PR #445): the unit suite, the built-app suite and the broad gate at `07550058`, with the typecheck of the whole project. The files both merges touched were run one suite command at a time at `c29706c0`, the merge of #222's branch that the rebuild replaced, whose `apps` and `docs` are `07550058`'s, and passed, but for `role-bundle.test.ts`, whose case of the CLI notice failed once there on a process left after `app.stop()` (line 691), with the machine's load average at 131. The screenshot run passed and wrote its 150 shots outside the tree, and no shot it wrote was compared with the shots #50's and #222's records commit | the orchestrator, at the broad gate |
```

The fix pass puts this row in place of `gaps.md:11` whole. That edits the row in place and removes no row of `## Not verified`.

```iadd
verdict: fixed b05f396c
location: `agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/gaps.md:11`
answer: the orchestrator writes the record's row in place: the closing memo names `07550058`, the rebuilt branch's merge, and says the runs at `c29706c0` cover its `apps` and `docs`.
```

### 2. The plan's row on the rebuild cites "Round 4's finding 1", which on the branch is this record's finding, and it names a tag that only one machine holds

```iadd
severity: should
location: `agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame/plan.md:73`
evidence: executed `git tag -l 'wt220*'`; executed `git ls-remote --tags origin 'wt220*'`; executed `git log --no-merges --format=%h origin/release/v0.3.0..aec7986a --grep='IADD-Routing: 1795920321'`; executed `git grep -n -F -e 'c29706c0' -e 'wt220-before-rebuild' -e "Round 4's finding" -- agentory/threads/1795920314-an-owl-chain-pane-asks-the-route`; read `agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame/plan.md:73`, `pr-check/skills/code-review/scripts/chain_check.py:2191`
```

Why it matters: the row's Grounds cell is "Round 4's finding 1, at the old head". The record that held that finding is set aside off the branch. Once this record is committed, `trail/rounds/round-4.md` is this round's, and its finding 1 is the closing memo's row above, not the trailers. An inspector who opens the coordinate reads the wrong finding. The same row says "The old head stands as the tag `wt220-before-rebuild` on this machine". The tag stands in this clone (`git tag -l` prints it), and origin holds none (`git ls-remote --tags` prints nothing) (executed). A tag is a state outside the branch that a later act changes with no commit here (contract rule 19). A session on another machine, which `CLAUDE.md` *Work items across sessions and machines* expects to take the work item over, cannot open it.

The facts the row stands on can be cited without either. The old head is the commit `aec7986a`. `git log --no-merges --format=%h origin/release/v0.3.0..aec7986a --grep='IADD-Routing: 1795920321'` lists 33 commits (executed), which is the row's count. The check reads each trailer of `base..HEAD` in `routing_trailers` (`pr-check/skills/code-review/scripts/chain_check.py:2191`). A count stated of the named commit `aec7986a` is a claim about that commit, and it stays.

The search printed `frame/plan.md:73` and `gaps.md:11` alone, and finding 1 takes `gaps.md:11`. The phase records and rounds 1 to 3 name neither the tag nor an old round 4. This search is a sample under contract rules 12 and 19.

```markdown
| 2026-11-29 | The branch is rebuilt from `de16792a`, the merge of #50. Before the rebuild it had taken #222's branch before #222 merged (`c29706c0`), and its head was `aec7986a`. That merge brought #222's 33 commits with their `IADD-Routing:` trailers, and the pull request check refuses each of them at a ready pull request. The rebuilt branch takes `release/v0.3.0` after #222's squash merge (PR #445) in `07550058`, and this work's commits after the old merge are made again: the closing memo's row, and this fold. No record on the branch keeps the round that read `aec7986a`, and round 4 reads the rebuilt branch. | `git log --no-merges --format=%h origin/release/v0.3.0..aec7986a --grep='IADD-Routing: 1795920321'` lists the 33 commits, and the check reads each trailer of `base..HEAD` (`pr-check/skills/code-review/scripts/chain_check.py#routing_trailers`). No work takes another work's branch before it merges: a frame reads it with `git show`, and a build waits for its squash merge. | `CLAUDE.md` *Work items across sessions and machines*; `pr-check`'s check of trailers |
```

The fix pass puts this row in place of `frame/plan.md:73` whole.

```iadd
verdict: fixed b05f396c
location: `agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame/plan.md:73`, `agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame/plan.md:59`
answer: the orchestrator writes the record's row in place: the old head is named by its commit `aec7986a`, and the grounds give the command that lists its 33 commits. The doubled clause of `:59` is taken out.
```

## Confirmations

What matched: no commit in `origin/release/v0.3.0..HEAD` carries another work item's trailer. `git interpret-trailers --parse` over each of the 33 commits of the range found `IADD-Routing: 1795920314-an-owl-chain-pane-asks-the-route` on the 30 commits of this work, and `IADD-Routing: no work item` on the three merges, `58a8fd78`, `de16792a` and `07550058` (executed). The base's check printed no trailer line (*Probes*). This is the old round's finding 1 under its fix A: the rebuild took the release in place of #222's branch, and the head's tree is `aec7986a`'s but for the fold of `frame/plan.md` (executed: `git diff --stat aec7986a HEAD`). The list is whole, not a sample: the loop read every commit `git rev-list` printed for the range.

What matched: the fold `e3700419` holds the old round's finding 2. `frame/plan.md:20` now says #222's line "draws the crafter's, the proofer's and the inspector's places of a work item that carries no route, with no route's words after its heading". `ROUTE_PLACES.whole` is those three roles (`view.ts:512-517`). `approvalPlaces` takes `whole` where no route stands, and it draws a role outside the route only where something says of it (`view.ts:791-801`). `approvalRoute` returns null where no route stands (`view.ts:806-809`) (read). The fold took the old round's text word for word.

What matched: the fold holds the old round's finding 3 at `frame/plan.md:71` and `:59`. `approvalRoute` stands in `view.ts` (`view.ts:806`), and `view.ts:7` imports `ROUTE_OPTIONS` from `../shared/protocol` (read). `07550058`'s remerge diff is empty, so no import changed at the merge (executed). The third part of that finding, the row's "resolved to the same tree", left with the whole row. At `frame/plan.md:59` the fold kept the cell's first clause and then put the old snippet whole. The snippet repeated that clause, so "#222 changes the renderer alone and reads the field whatever writes it, so it merges first at no rework" now stands twice in the cell. Nothing the cell says is false, so this round opens no finding for it. A records commit can drop the second copy.

What matched: #50's issue record and its refusal of the direct route stand through `de16792a`'s resolution. In `routingText` (`chain.ts:791-817`), `pane` is empty for a form's answer. So each arm writes #50's words to the character where `answer.in` is not `pane`: `${pane}` before " and chose", `${pane === "" ? "" : …}` before the closing period, `answeredBy` for the form's answered line, and #50's issue line where no answer is given (read: each side of the remerge diff). `createWorkItem` refuses an issue with the direct route at `daemon.ts:1172`, before `pickedIssue` and `createWorktree` (read). `recordPicked` gives `recordIssue` a form's answer or none (`daemon.ts:2526-2527`), so no pane's text meets an issue (read). A work item made from an issue has its `routing.md` committed at creation. `route` reads a routing that names the branch before it asks the daemon (`chain-command.ts:520-521`), and `--answer` then refuses with `standsSays` (`chain-command.ts:530`) (read). `chain.test.ts` holds this work's pane case and #50's issue case, and the resolution closes the pane case before the issue case begins (read). It ran whole and passed (*Probes*).

What matched: #372's delegated merge stands. `owesMerge` (`daemon.ts:5045-5047`) is the base's: `git diff origin/release/v0.3.0 HEAD -- apps/desktop/src/daemon/daemon.ts` holds no line of it (executed). `routeKept` refuses the merge (`daemon.ts:3484`), and `answerRoute` refuses it too (`repositories.ts:434`), so no pane stores a merge for `owesMerge` to read (read). `mergeBase`'s four refusals read `DESTINATION_LABELS["pull-request"]` (`daemon.ts:3261-3266`, read). `daemon-work-items.test.ts` holds them and passed (*Probes*).

What matched: #222's places stand beside this work's stored answer. `approvalPlaces` and `approvalRoute` read `WorkItem.route` alone (`view.ts:789-809`). `workItemOf` sends the stored route there wherever no routing was read at the head (`daemon.ts:3383`), and that carries a pane's answer as it carries the form's (read). `approvalRoute` reads its label from `ROUTE_OPTIONS`, whose one declaration is `shared/protocol.ts:283`. `git grep -n 'ROUTE_OPTIONS\|DESTINATION_LABELS' -- apps/desktop/src apps/desktop/test` names no other declaration and no import from `./view` (executed). `"Open the pull request"` and `"Stop at the branch"` stand quoted in the source only at `protocol.ts:292` and in the docstring of `routeFields` (`view.ts:3785-3792`), which `gaps.md` *Not done* names (executed: `git grep -n -F`). Phase 1's search with `frame/keep-1.txt` prints nothing (*Probes*).

What matched: this work's route question and stored answer stand. `route` reads a routing, then `OWLERY_ROUTE`, then the daemon (`chain-command.ts:420-431`, `:506-536`), and `main.ts:106` passes `routeAsked` and `routeKept` to `TurnServer.listen` (read). Neither merge touched `chain-command.ts`, `turn-socket.ts`, `repositories.ts`, `hooks.ts`, `pane-chain.ts` or `main.ts`, since `de16792a`'s remerge diff names four other files and `07550058`'s is empty (executed). `view.test.ts`, `chain-command.test.ts` and `repositories.test.ts` passed in one command, and `chain.test.ts` and `daemon-work-items.test.ts` each passed alone (*Probes*).

What matched: the `## Rule changes` of the other work items in the tree still find their `from:` text. Each `from:` line of #50's, #222's and `1795908385-a-role-session-runs-tests-that-need-a-terminal`'s `frame/design.md` was searched with `git grep -q -F` over `docs`, and each stands (executed). #372's and `1795908392-a-line-keeps-the-agents-words-beside-its-marks`'s frames write `nothing`. This work's changes to `docs/` touch none of those lines, and its sentence in `docs/product.md` *Foundation* offers a pane's question only to a work item that stores no route. That does not contradict #50's refusal of an issue with the direct route.

What matched: no row of `## Not verified` left `gaps.md` in the range. `c8f9fa32` adds one row and removes none (executed: `git show c8f9fa32`). The other records read whole at the target hold no sentence that the merged tree contradicts, but for the two rows of the findings. `changelog.md`'s four items match `route`, `routeKept`, `ask` and the head as read above.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The unit suite as a whole, the built-app suite, the typecheck of the whole project and the broad gate at the target, `unverified`. `role-bundle.test.ts`, `work-item-form.test.ts` and #222's `approval-line.test.ts` are of the layer `app`, and the spawn prompt rules out every built-app file on this machine today | the repository | the orchestrator, at the broad run |
| `Daemon#routeKept` refuses a work item that stores a route, and not one whose `routing.md` stands with no stored route, such as a work item made from an issue where the form sent no route. `route` refuses there first (`chain-command.ts:520-530`), so only a `keep-route` line written to the turn socket by hand reaches it, and such a line can store the direct route. Carried from the old round's *Not judged*, and unchanged by the rebuild | `apps/desktop/src/daemon/daemon.ts:3479-3490` | the orchestrator, with #50's `frame/design.md` *Scope* item 4 |
| Round 3's rows on a declined or free answer to the route question, and on `main.ts`'s wiring, which this range did not touch | `apps/desktop/role-bundle/skills/inspection/SKILL.md:28-53`, `apps/desktop/src/daemon/main.ts:106` | the orchestrator, in the built app with `frame/questions.md` Q3 |

## Probes

| Command | Result |
|---|---|
| From `apps/desktop`: `node scripts/test-in-electron.mjs test/view.test.ts test/chain-command.test.ts test/repositories.test.ts` | `Test Files  3 passed (3)`, `Tests  742 passed (742)`, exit 0, 33.9 s, at `e3700419` |
| From `apps/desktop`: `node scripts/test-in-electron.mjs test/chain.test.ts` | `Test Files  1 passed (1)`, `Tests  116 passed (116)`, exit 0 |
| From `apps/desktop`: `node scripts/test-in-electron.mjs test/daemon-work-items.test.ts` | `Test Files  1 passed (1)`, `Tests  131 passed (131)`, exit 0, 48.1 s |
| From the repository's top: phase 1's search, `git grep --no-color --no-line-number -P '"(Whole Owl Chain\|Leave it to the orchestrator\|Inspection only\|Review only\|Direct, no records)"' -- apps/desktop/src apps/desktop/role-bundle ':!agentory/threads/1795920314-an-owl-chain-pane-asks-the-route' \| LC_ALL=C sort \| diff - agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame/keep-1.txt` | Nothing printed, exit 0 |
| From the repository's top: `git log --no-merges --format=%h origin/release/v0.3.0..aec7986a --grep='IADD-Routing: 1795920321' \| wc -l` | 33 |
| From the repository's top, before this record was written: `PYTHONDONTWRITEBYTECODE=1 python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --worktree` | Exit 0. It printed that the pull request's state is unknown and not judged as ready, that it reads the working tree, and that it does not read the body. It printed two notices: `trail/gate.md:0`, no gate record yet, and `inspection.md:0`, no inspection file yet. It printed no trailer line, no notice on round 3 and no notice at a line of `frame/design.md` |
| The plugin's `skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --root <the branch worktree> --worktree`, before this record was written | Exit 0, with the same two notices and nothing else |
| Both checks again, with this record in the worktree | Each exit 0. Each prints this record's two findings as open, for having no close block, beside the two notices on `trail/gate.md` and `inspection.md`. Neither prints any other line on this record, or any notice at a line of `frame/design.md` |
