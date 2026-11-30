# Review round 6: 1795920314-an-owl-chain-pane-asks-the-route

```iadd
target: 626e52c3, fixes 8f50c2e1..626e52c3
```

This round verifies round 5's fix pass. The range `8f50c2e1..626e52c3` holds no merge (executed: `git log --merges --oneline 8f50c2e1..HEAD` printed nothing), and `origin/release/v0.3.0` at `cad8c3c3` is an ancestor of the target (executed: `git merge-base --is-ancestor`, exit 0). Its commits are `bf0b3079` (round 5's record), `725c7cd4` (the orchestrator's fold of `frame/design.md:40`, `:161` and `frame/plan.md:59`), `6329ee30` (the fix of `chain-command.ts#routingStands`, the case's lines, and the docstring and case name of round 5's finding 3), `4db656a6` (the case's lines for a judged routing), `880f6b12` (the closing memo's row for the merge of #51), `dd5f6ca3` (the orchestrator's fold of `frame/design.md:132`) and `626e52c3` (round 5's close blocks) (executed: `git log --oneline 8f50c2e1..HEAD`). Outside the work item's records the range changes `apps/desktop/src/daemon/chain-command.ts` and `apps/desktop/test/chain-command.test.ts` alone (executed: `git diff --stat 8f50c2e1..HEAD -- apps docs`).

The records step 3 names were read whole at the target: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md` and `trail/gate.md`. The phase records and rounds 1 to 5 were read for their coordinates. `Commit and pull request language` is English, so no `pr.<lang>.md` is owed. No `agentory/parity.json` stands.

Carried from round 5, and opened at their lines rather than searched for again: `routeAt` (`inspection-state.ts:116-121`), `routeChoiceOf` (`chain.ts:889-893`), `LEFT_SAYS` (`chain.ts:870`), `stepOwed` (`chain.ts:542-562`), `routingText`'s arm of a route left to the orchestrator (`chain.ts:842`) and #51's `route <answer-file>` (`chain-command.ts:602-619`). Every verdict below was reached again at the target.

The round ran in the branch's worktree that the spawn prompt names, and changed nothing there but this record. The unit suite as a whole, the built-app suite, the typecheck of the whole project and the broad gate are `unverified`, and the orchestrator answers them at the broad run. `trail/gate.md` records the run at `f15aad64`, and `6329ee30` changes the code after it, so the broad run is owed at the head. This round leaves no finding open, so what comes due is the orchestrator's broad run and the inspector's spawn after it.

## Findings

None.

## Confirmations

```iadd
confirms: round-5#1
```
What holds: `routingStands` (`chain-command.ts:445-456`) gives `left` where the routing's `route` block leaves the route to the orchestrator and holds no judgment (`rows.left !== null && rows.left.judged === null`), and otherwise the route `routeChoiceOf` reads from the rows, with the destination from the rows either way (read). This is the round's paste-ready code. Its docstring states the new reading. The new lines of the case of scenario 3 (`chain-command.test.ts:742-751`) run `start` under a route left to the orchestrator from a pane, then `choose-route`, which prints `{"route":"left","destination":"pull-request","from":"routing"}`. They then run `choose-route --answer "Inspection only"`, which is refused with the label "Leave it to the orchestrator". After #51's `route <file>` records the judgment, `choose-route` prints `inspection` (read). The two files passed at the target (*Probes*). The fix pass says the first new `expect` failed against the code at `725c7cd4` and that `agentic mutate` reported 2 mutants and 2 red after `4db656a6`. This round re-ran neither. By reading, the code at `8f50c2e1` returns `routeChoiceOf`'s `whole` for an unjudged block, so line 746 fails there. A reading of `left` that ignores `judged` returns `left` at line 751, so that line fails too. Each assertion pins one half of the guard (read). `frame/design.md:132` is round 5's paste-ready sentence. A `grep -F` of that sentence over `design.md` printed one line (executed). Round 5's search, `git grep -n -F 'from: "routing"'`, run again over `apps/desktop/src`, `apps/desktop/test` and the work item's records outside `trail/rounds`, printed `chain-command.ts:405` and `:455`, `chain-command.test.ts:741`, `:746` and `:751`, and `frame/design.md:126` and `:132` (executed). Each line holds. This search is a sample under contract rules 12 and 19. `chooseRoute` is the one caller of `routingStands` (executed: `git grep -n -F routingStands`). `ask` and `start` read the route through `routeStanding` and are untouched by the fix (read: `chain-command.ts:420-438`). The bundle's *The route, before the first edit* tells the session to ask nothing where `stands` names a route, and `owed` then owes `route` before any other step but a park (`chain.ts:543-545`). So the session's next act under `left` is the orchestrator's judgment, which `docs/architecture.md` and the frame state (read).

```iadd
confirms: round-5#2
```
What holds: `frame/design.md:40` and `:161` are round 5's paste-ready rows word for word (executed: each line compared with `round-5.md:84` and `:90`, and both are the same). `:40` matches the merged tree. `stepOwed` owes `route` after a park and before any round (`chain.ts:543-545`). #51's judgment takes the whole Owl Chain or the inspection alone (`chain-command.test.ts:676`). `:161` matches `routingText`, whose arm of a route left to the orchestrator writes #51's sentences of `cad8c3c3` (`chain.ts:785` there) with the pane clause after "left the route to the orchestrator" (`chain.ts:842`) (read). `725c7cd4` changes no other line of `design.md` (executed: `git diff 8f50c2e1..HEAD`).

```iadd
confirms: round-5#3
```
What holds: `chain-command.test.ts:103` says "The `--answer` options of `choose-route`", and the case name at `:777` says "a label `choose-route` did not print" (read). Round 5's first search, run again over `chain-command.test.ts`, printed `:81`, the turn socket's line `route`; `:663`, `:676` and `:683`, #51's step and subcommand `route`; `:745`, the routing's `route` block; and `:750`, a call of #51's `route <file>` (executed). None names this work's subcommand, as the close says. This search is a sample under contract rules 12 and 19.

```iadd
confirms: round-5#4
```
What holds: `frame/plan.md:59` is round 5's paste-ready row word for word (executed: compared with `round-5.md:133`). `sed -n 59p` with `grep -o 'so it merges first at no rework' | wc -l` prints 1 (executed). So round 4's close of its finding 2 is now true of the tree.

What matched: the row `gaps.md:12` for the merge `1f0b1117` is a new row of `## Not verified`, and the range removes no row from it (executed: `git diff 8f50c2e1..HEAD -- gaps.md` adds one line and removes none). It names the merge, the rename, and the broad gate at the head as the orchestrator's, which `trail/gate.md` at `f15aad64` does not cover. What it says was run and passed is the orchestrator's account, and *Not judged* holds it.

What matched: the records read whole hold no other sentence the target contradicts. `changelog.md`'s first item says `choose-route` prints a route that stands, which now includes `left` from a routing. `pr.md` quotes *Scope* items 1, 3, 4 and 8, which the range does not change. `phase-2.md` item 6 says the old reading at `39fddaaa` and stays. No other work item's `frame/design.md` names `choose-route` (executed: `git grep -n -F 'choose-route' -- 'agentory/threads/*/frame/design.md'` outside this work item printed nothing). #51's frame names #220 only as the pane whose `start` writes #51's block (`1795922958-the-orchestrator-judges-a-work-items-route/frame/design.md:62`), which still holds.

One parameter of the new lines pins nothing. `await left.said(["owed"], …)` at `chain-command.test.ts:749` asserts nothing, and `route` reads `stepOwed` itself (`chain-command.ts:608`). The `OWLERY_ROUTE` passed to `owed` and `route` reaches neither reading. This leaves the code as the frame says, so it is no finding (`chain-command.test.ts:749-750`). The name of the case of scenario 3 (`chain-command.test.ts:732`) does not name the unjudged routing or the refusal it now pins. It claims less than the case pins, and this is no finding either.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The unit suite as a whole, the built-app suite, the typecheck of the whole project and the broad gate at the target, `unverified`. `trail/gate.md` records the run at `f15aad64`, before `1f0b1117` and `6329ee30` | the repository | the orchestrator, at the broad run |
| The row's claim that the files the merge of #51 touched were run one suite command at a time and passed, `role-bundle.test.ts` and the screenshot run among them. The row names no commit and no command for those runs. The fix pass names a run of `role-bundle.test.ts` at `880f6b12`. No record names the screenshot run, and the spawn prompt rules out every built-app file for this round | `agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/gaps.md:12` | the orchestrator, at the broad run |
| `agentic mutate src/daemon/chain-command.ts`, which the fix pass reports as 2 mutants, 2 red. This round did not run it, and reading shows that each assertion pins one half of the guard | `apps/desktop/src/daemon/chain-command.ts:455` | the orchestrator, at the broad run, or the inspector |
| Carried from round 5's *Not judged*, unchanged by this range: `Daemon#routeKept` with a routing and no stored route; a declined or free answer to the route question, and `main.ts`'s wiring, which no case runs | `apps/desktop/src/daemon/daemon.ts:3500-3511`, `apps/desktop/role-bundle/skills/inspection/SKILL.md:28-53`, `apps/desktop/src/daemon/main.ts:106` | the orchestrator, with #50's `frame/design.md` *Scope* item 4, and in the built app with `frame/questions.md` Q3 |

## Probes

| Command | Result |
|---|---|
| From `apps/desktop`: `node scripts/test-in-electron.mjs test/chain-command.test.ts test/pane-chain.test.ts` | `Test Files  2 passed (2)`, `Tests  51 passed (51)`, exit 0, at the target |
| From `apps/desktop`: `node_modules/.bin/tsc -p` over a `tsconfig.json` in this round's scratch directory that extends `apps/desktop/tsconfig.json`, with `files` set to `src/daemon/chain-command.ts` and `test/chain-command.test.ts` | Exit 0, nothing printed |
| From the repository's top, before this record was written: `PYTHONDONTWRITEBYTECODE=1 python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --worktree` | Exit 0. It printed that the pull request's state is unknown and not judged as ready, since `gh pr view` found no pull request for the branch, that it reads the working tree, and that it does not read the body. It printed round 5's findings 1 and 3 as read by no round after their `fixed 6329ee30`, that round 5's `target:` is behind HEAD because `6329ee30` touches `chain-command.ts`, that `trail/gate.md`'s run is behind HEAD for the same commit, and that git carries no `inspection.md` yet. It printed no trailer line and no notice at a line of `frame/design.md` |
| The base's check above again, and the plugin's `skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --root <the branch worktree> --worktree`, each with this record in the worktree | Each exit 0. Each printed the lines on the pull request's state, the working tree and the body, then two notices: `trail/gate.md`'s run is behind HEAD because `6329ee30` touches `chain-command.ts`, and git carries no `inspection.md`. Neither printed a line on any round record, a trailer line, or a notice at a line of `frame/design.md` |
