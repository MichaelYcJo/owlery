# Review round 1: 1796730553-the-daemons-decisions-are-tested-through-a-running-daemon

```iadd
target: 91dea171 against origin/release/v0.6.0
```

The round reviews the whole diff `174d592f..91dea171`, where `174d592f` is the release branch's commit the branch was cut from and `origin/release/v0.6.0` still points there. The range holds no merge of the base. This is the work item's first round, so no earlier record carries a coordinate or a fact, and every fact below was established in this round. The round read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md` and `trail/phases/phase-1.md`, each whole at the target.

How the round read the split. It set `RouteSubject` at `174d592f` beside `RouteSubject` and `route-change.ts` at the target, method by method, and for each read the old body made it asked three things: does the new code still make it, at the same point between the awaits, and under the same checks. It then read each case the diff took out of a daemon file for where its fact now stands.

## Findings

### 1. The chosen row on taking the commit's plan at the turn, and G5's grounds for the moved rename case, name cases that do not hold that the text is read at the turn

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796730553-the-daemons-decisions-are-tested-through-a-running-daemon/frame/plan.md:18`, `agentory/threads/1796730553-the-daemons-decisions-are-tested-through-a-running-daemon/frame/design.md:53`
evidence: read `apps/desktop/test/daemon-route-commit-panes.test.ts:106-115` and `:126-139` at `174d592f`, `apps/desktop/test/daemon-route-commit.test.ts:29-50`, `apps/desktop/test/daemon-route-commit-panes.test.ts:167-190`; executed `git grep -n -F 'made while the change waited' -- agentory/threads/1796730553-the-daemons-decisions-are-tested-through-a-running-daemon` and `git grep -n -F 'commits the change at the message where nothing runs' -- agentory/threads/1796730553-the-daemons-decisions-are-tested-through-a-running-daemon`
```

Why it matters: the chosen row "Take the commit's plan from what the subject reads in the worktree's turn, after `whyNoCommit`, as today" gives as its grounds that "commits the change over a `routing.md` that" and "commits the change over the routing a" pin that the text written is the worktree's at the turn, "after a rename or a batch's rewrite made while the change waited". The crafter claimed both bodies make the rename and the batch's answer before the change is sent. The claim holds. At `174d592f` the first case renames the branch and waits for the new `Branch` row at lines 112 to 114, and only then sends the change at line 115. The second answers the batch at lines 137 and 138 and sends the change at line 139. A plan taken at the message would read the same text in both, so neither case tells the turn from the message. At the target the first case no longer stands as a daemon case at all, since H1 moved it to a call of `commitPlan`.

G5's row for "commits the change over a `routing.md` that" (line 53) says that the text is read at the commit's turn "stays held by" "commits the change at the message where nothing runs". That case appends its note to the routing at `apps/desktop/test/daemon-route-commit.test.ts:43`, before it sends the change at line 50. It shows that the commit writes over the worktree's text and not the head's, as H1's row now says, and does not show that the text is read at the turn. G5 is dated to `174d592f`, but this sentence says what holds after the split, so it is read against the target.

The case that does hold the read at the turn is the part H1 kept of "writes the change over the routing a pane opened before it declared" (`apps/desktop/test/daemon-route-commit-panes.test.ts:167-190`). No directory stands when the change is sent at line 176. The pane's `start` declares one at line 181, and the commit at line 189 carries the change's subject over the declared path. A plan taken at the message would have planned a declaration, whose commit carries "chore: declare the work item's routing".

The readers who act on these sentences are the inspector, whose step 4 withholds the inspection on a frame sentence that HEAD contradicts, and a later fix pass or part of the cut that keeps the named cases as the guard of this decision. Both would keep the wrong cases. The two `git grep` runs print these two places, and the phase record's lines 37, 63 and 64, which already state the correction; the phase record is no record a later step acts on. A search on the fact's words is a sample, so a statement of it in other words may stand elsewhere in the frame. This finding goes to the framer's fold.

The verdict cell of `frame/plan.md:18`, in place of its text after "chosen: ":

```markdown
chosen: the part of "writes the change over the routing a" that stays pins that the text written is the worktree's at the turn: no directory stands when the change is sent, a pane's `start` declares one while the change waits, and the commit writes the change over it with the change's subject. "commits the change over a `routing.md` that" and "commits the change over the routing a" make the rename and the batch's answer before the change is sent, so neither tells the turn from the message.
```

The grounds cell of `frame/design.md:53`:

```markdown
The text written over a routing that a rename rewrote is the commit's plan over that text. That the commit writes over the worktree's text and not the head's stays held by "commits the change at the message where nothing runs"; that the text is read at the commit's turn and not at the message is held by the part of "writes the change over the routing a" that stays, which H1 sorts `cut`.
```

### 2. *Removes* names `chain-pane.test.ts` among the files the work takes cases out of, and the diff does not touch it

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796730553-the-daemons-decisions-are-tested-through-a-running-daemon/frame/design.md:158`
evidence: executed `git diff --stat 174d592f..91dea171` (no line names `apps/desktop/test/chain-pane.test.ts`) and `git grep -n 'chain-pane.test.ts' -- agentory/threads/1796730553-the-daemons-decisions-are-tested-through-a-running-daemon/frame`; read `agentory/threads/1796730553-the-daemons-decisions-are-tested-through-a-running-daemon/trail/phases/phase-1.md:52-56`
```

Why it matters: the third row of `## Removes` says the work removes "the daemon's or the pane's form of each case, or each part of a case, that H1 sorts `moved` or `cut`", at the coordinate `daemon-route-commit.test.ts`, `daemon-route-commit-panes.test.ts`, `daemon-route-work-item.test.ts` and `chain-pane.test.ts`. H1 sorts the one case of `chain-pane.test.ts`, "commits nothing of a change stored", `kept`, and the diff leaves the file as it stood at `174d592f`. `agentic pr-body` copies `## Removes` into the pull request's body, so the body tells its reader that cases leave `chain-pane.test.ts`. The inspector reads the section against HEAD and finds no removal there. The `git grep` names `chain-pane.test.ts` in `frame/design.md` at lines 25, 64, 124 to 140 and 158, and in `frame/plan.md` at line 10. Lines 25 and 64 of the design are G2 and G5, dated to `174d592f`, and G5 yields to H1 by its own words. Lines 124 to 140 are `check:` lines that name the file and stay. Line 10 of the plan lists the files the framer read. Line 158 alone says what the work removes. This finding goes to the framer's fold.

The coordinate cell of `frame/design.md:158`:

```markdown
`apps/desktop/test/daemon-route-commit.test.ts`, `apps/desktop/test/daemon-route-commit-panes.test.ts` and `apps/desktop/test/daemon-route-work-item.test.ts`
```

## Confirmations

What matched: the order of the route's reads, writes, commits and messages, arm by arm, `apps/desktop/src/daemon/daemon-route.ts` at the target against `174d592f` (read). In `changeRoute`, `changeTaken` (`apps/desktop/src/daemon/route-change.ts:107-142`) asks for the work item only after the message's shape and the grounds, for `onOwlChain` only after the archived and the branch checks, for the directories only after the merged pull request, for the one directory only after the direct-route and two-directory refusals, for the record after that, and for the routing's text and the clock only where a directory stands and the route makes records, as the old body read them. A read that throws still throws past the decision, as before, and `mergeBase` is still awaited after every check and before `setRoute`. In `routeCommitted`, `commitTurn` (`route-change.ts:171-183`) reads the close, then why nothing runs, short-circuited as before, and reads what runs only after the merged and the no-branch arms; the subject reads `workItemDirectory` before the await of `whyNoCommit` and calls `commitPlan` after it (`daemon-route.ts:387-389`), which asks for the routing's text only where git gave no reason, the route makes records and a directory stands, and for the directories only where none stood. The one move of an effect is that `failed(why)` now runs inside the `try`. `failed` throws nothing, since `routingTextOf` catches its own read, so the change waits as the same failed try. The write, the commit, the write back, the take back of a declared directory, `routeWritten` and the messages of `commitRouteChange` stand in the same order. `routeKept` and `routeOwedOf` read what runs only where the old code did.

What matched: the diff puts the route's decisions in `apps/desktop/src/daemon/route-change.ts`, a module of its own, as *Scope* item 1 places them, and `RouteSubject` keeps no refusal or plan logic of its own (read). `sameRoute` and `cannotTakeSays` left `daemon-route.ts`, as `## Removes` names; `git grep -n -e '#sameRoute' -e '#cannotTakeSays' -- apps docs scripts` prints nothing, and `apps/desktop/src/daemon/repositories.ts:524` cites `route-change.ts#changeTaken` (executed).

What matched: each fact the diff took out of a daemon case stands in a call of `apps/desktop/test/route-change.test.ts` (read). The refusals of the view's change, the reads each leaves unread among them, stand at lines 58 to 140; scenario 30's left route, a judged block and the merge's clause at lines 114 to 131; the declaration's plan, the direct route's `none`, a rename's `Branch` row, a routing a pane declared, the writer's refusal and two directories at lines 214 to 263; the pane's refusals at lines 266 to 282; and an archived work item's `routeOwed` and turn at lines 167 to 173 and 289 to 294. The taken arm of a pane's answer, which left `daemon-route-work-item.test.ts`, stands end to end at `apps/desktop/test/daemon-route-work-item-panes.test.ts:68` and `:77`. The rebase arm left the panes file; its plan is the call at `route-change.test.ts:214-218`, and its retry is the same text-changed retry that the part kept of the broken-routing case shows.

What matched: the crafter's three sorts that overturn G5 follow their bodies (read). "writes nothing at the commit's turn where a person" keeps the retry within the minute, which needs the subject's record of the text and the word pass's timer. "writes the change over the routing a" keeps the read at the turn, as finding 1 sets out. "commits nothing of a change stored" asserts only effects, and the diff leaves `chain-pane.test.ts` as it stood. G5 says H1 stands over it where the two differ, so the sorts themselves are no finding; the frame sentences that state the wrong grounds are finding 1.

What matched: the five files of the route ran together at the target, `node scripts/test-in-electron.mjs test/route-change.test.ts test/daemon-route-commit.test.ts test/daemon-route-commit-panes.test.ts test/daemon-route-work-item.test.ts test/daemon-route-work-item-panes.test.ts` in `apps/desktop`, exit 0, 5 files and 54 tests passed, `route-change.test.ts` in the project `logic` (executed). That holds A2, and the cases of *Scope* item 4 with A1 and A4 at the target.

What matched: the mutation batch's survivor (read). Without the `judged` clause of `sameRoute`, two judged readings read as the same route, so the assertion at `route-change.test.ts:123` gets `[true, true, false]` against `[false, true, false]`, as the phase record says. The batch of 33 mutants itself was not run again (`## Not judged`). A mutation score licenses *tested*, never *safe*. Three clauses of moved code have no case that fails without them: `question.asked === "batch"` and `question.state.is === "open"` at `route-change.ts:125`, the destination clause of the stored route at `route-change.ts:138`, and the cut of the grounds at `route-change.ts:110`. No case at `174d592f` pinned them either, and the diff moved them unchanged, so they are no finding.

What matched: H2 claims no saving, and `changelog.md` claims none (read). This round's run of the five files together took 8.5 s by the reporter, which is no figure of a file alone and is not set beside H2.

What matched: each `from` of `## Rule changes` is a `to` of #1020's `frame/design.md` (executed: a `grep -c -F` of each `from` line among #1020's `to:` lines printed a match for all six).

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines since the merge base (executed), so no file is owed a line of one subject. `apps/desktop/src/daemon/daemon-route.ts` holds 527 lines, `route-change.ts` 267 and `route-change.test.ts` 303.

Two gaps in the cases are named here and are no finding. The case "refuses the person's change of the route" still creates the work item "Unbranched" at `apps/desktop/test/daemon-route-work-item.test.ts:193-194`, and after the cut only its final store assertion reads it. The titles of the cut cases keep the `#393` tags of the facts that moved, as at `daemon-route-work-item.test.ts:178` and `daemon-route-commit.test.ts:68`, a choice the `left to the build` row on titles leaves to the build.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The 44 built-app files the listing names for the phase's paths, the whole suite, the lint and the typecheck | `gaps.md` `## Not verified` | the orchestrator: the broad gate `node scripts/gate.mjs` and the run `test:app` |
| The mutation batch of 33 mutants at `d59b371f`, read as the phase record's claim and not run again | `trail/phases/phase-1.md` *Seen red and mutation* | the inspector |
| `node apps/desktop/scripts/citations.mjs` at the target, which the phase ran at `d59b371f` | `apps/desktop/src/daemon/daemon-route.ts`, `apps/desktop/src/daemon/route-change.ts` | the orchestrator: the broad gate |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/route-change.test.ts test/daemon-route-commit.test.ts test/daemon-route-commit-panes.test.ts test/daemon-route-work-item.test.ts test/daemon-route-work-item-panes.test.ts`, in `apps/desktop` | exit 0; 5 files, 54 tests passed; `logic` 0.4 s, `daemon` 10.6 s, `pty` 11.1 s in all |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` | exit 0; no file grew past the guide |
| `git grep -n -e '#sameRoute' -e '#cannotTakeSays' -- apps docs scripts` | no line |
| `git diff --stat 174d592f..91dea171` | 14 files; `apps/desktop/test/chain-pane.test.ts` is not among them |
