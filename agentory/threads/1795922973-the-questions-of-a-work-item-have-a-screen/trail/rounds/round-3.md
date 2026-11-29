# Review round 3: 1795922973-the-questions-of-a-work-item-have-a-screen

```iadd
target: 14cb44c3, fixes a3b9a957..14cb44c3
```

This is a verifying round over round 2's fixes, and the run's last by the last row of `frame/plan.md` *Judgments of the run*. It was read in a clone of the branch at `14cb44c3` in the round's scratch directory, with the worktree's install linked into it. The base `origin/release/v0.3.0` stands at `23c32bdd`, which the branch holds. The range holds no merge (executed: `git log --merges a3b9a957..14cb44c3` printed nothing), so the code reviewed is the diff of `24193f01..14cb44c3`: the fold `2df3c68b`, the fix `5b362366` in `apps/desktop/src/daemon/daemon.ts`, `apps/desktop/src/daemon/chain.ts`, `apps/desktop/test/chain.test.ts` and `apps/desktop/test/daemon-inbox.test.ts`, the closing memo's fix `50561f89`, the closes at `29540751`, and the orchestrator's quotes in `pr.md` at `14cb44c3`. The range changed no file of `apps/desktop/src/renderer/` and no screenshot (executed: `git diff --name-only 24193f01..14cb44c3 -- apps/desktop/src/renderer '*.png'`).

The records read whole at the target are `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md` and `pr.md`. No `pr.<lang>.md` stands, since `Commit and pull request language` is English, and no `agentory/parity.json` stands. Carried and not established again: the five phase records, which are dated to their commits and which no commit of the range changed; round 1's confirmations of the units no commit of the range changed; round 2's read of the 24 shots of `226cc745`, since the range changed neither the shots nor the window; and round 2's rows of *Not judged* on the stage with no pane and on the summary view.

The implementer's account was read as a claim. The fix pass claimed the case at `apps/desktop/test/daemon-inbox.test.ts:1961` red against the old `reroutingOf` at `expect(routing).toBe(judged)`. Read: the old condition `rows.left === null` owes a rewrite for this routing, whose block holds a judgment, and the rewrite takes the block out and adds a line under *Why this way*, so the bytes differ; red was not run again here. It claimed the new case at `apps/desktop/test/chain.test.ts:296` green against the old tree and red with `stepOwed`'s route arm narrowed to `judged === null`. Read: with that arm narrowed, the built standing owes `reviewed` at round 0, so the claim holds; finding 3 weighs what the case adds. The orchestrator rewrote #479's body to row 5f's words. Read with `gh issue view 479`: the body names the picked branch and "a creation whose first judgment failed and was made again after a build (#53's round 2, finding 4)".

## Findings

### 1. Row 5h, the judgment of the run that weighs it, and the quote of `pr.md` say every work item a hand-over makes is judged with nothing built and asks its route in the batch

```iadd
severity: should
location: `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/plan.md:52`, `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/plan.md:138`, `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/pr.md:11`
evidence: executed `git grep -n -i -F "work item a hand-over makes" -- apps docs agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen`; read `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/design.md:84`, `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/design.md:86`, `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/plan.md:50`, `apps/desktop/src/daemon/stage-records.ts:442`, `apps/desktop/src/shared/protocol.ts:300-306`
regression: round-2#2
```

Why it matters: row 5h's verdict opens with "Every work item a hand-over makes is judged with nothing built and asks its route in the batch, so the default is the common answer." `pr.md:11` quotes the sentence, so the pull request's body carries it to the inspector and the owner. The judgment of the run at `frame/plan.md:138` weighs finding 2 on the same ground, "every work item a hand-over makes asks its route in the batch (#55)". The tree contradicts the universal in three places. A work item whose route the form chose is never judged: its creation's commit holds `batch: none` (`frame/design.md:84`, *Scope* item 3, the first bullet), and the form offers four routes besides "Leave it to the orchestrator" (`shared/protocol.ts:300-306`). A work item whose routing names a framer asks through the frame's batch (`frame/design.md:86`). A judgment that read a built branch, on a picked branch or after a failed first judgment, is the limit row 5f states two rows above (`frame/plan.md:50`). `recordRouteJudgment` asks the route only where the block held no judgment, the routing names no framer and the head holds `issue.md` (`stage-records.ts:442`). #55's body says nothing of which route a hand-over takes, so the citation grounds nothing. The frame states the hand-over's three kinds in *Scope* item 3, and the fold `2df3c68b` that wrote row 5h for the fix of round 2's finding 2 stated the common case as every case. The defect came from that fold, and the orchestrator's quote at `14cb44c3` copied it. The search printed these three lines alone. It is a sample under contract rules 12 and 19, since a statement of the universal in other words escapes it.

```markdown
frame/plan.md:52, row 5h's verdict, in place of "Every work item a hand-over makes is judged with nothing built and asks its route in the batch, so the default is the common answer.":
A work item made from an issue with its route left to the orchestrator is judged right after its creation, with nothing built on the branch the creation made, and asks its route in the batch, so the default is that work item's common answer (row 5f names where a judgment reads a build).

frame/plan.md:138, in place of "every work item a hand-over makes asks its route in the batch (#55), so":
a work item made from an issue with its route left to the orchestrator is judged with nothing built and asks its route in the batch (`frame/design.md` *Scope* item 3, the second bullet), so

pr.md:11, in place of the line:
- "A work item made from an issue with its route left to the orchestrator is judged right after its creation, with nothing built on the branch the creation made, and asks its route in the batch, so the default is that work item's common answer (row 5f names where a judgment reads a build)." (`frame/plan.md` *Alternatives considered* row 5h)
```

```iadd
verdict: fixed 14c2545d
location: `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/plan.md:112`, `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/plan.md:139`
answer: Fixed in the records by `14c2545d`: the framer folded row 5h (`frame/plan.md:52`) to say the default is the common answer of a work item judged with nothing built, rather than that every work item a hand-over makes is judged so, and the orchestrator corrected its row of round 2 (`frame/plan.md:138`) and `pr.md:11`'s quote to the same. The same commit folds the #51 row (`frame/plan.md:112`, finding 2) and adds the orchestrator's row on round 3 (`frame/plan.md:139`). No code changed.
```

### 2. The row of #51 in *Overlap with the release* says a judgment the person answers is taken out with its block, and since the fold an answer that takes the judged route keeps it

```iadd
severity: should
location: `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/plan.md:112`
evidence: executed `git grep -n -i -E "block (out|goes)|takes? (its|the) .?route.? block|taken out with its block|(answer|batch).{0,80}route.? block" -- apps/desktop/src docs apps/desktop/test agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen ':!agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/trail'`; read `apps/desktop/src/daemon/daemon.ts:3912`, `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/plan.md:52`, `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/design.md:331`
```

Why it matters: the *Grounds* cell of the row #51 reads "A judgment the person answers is taken out with its block, as #51's section has a person's edit take it out". Since `5b362366`, `Daemon#reroutingOf` owes no rewrite where the routing's rows hold the route the answer names, block or not (`daemon.ts:3912`), and row 5h, *Scope* items 2 and 5, *Data & interfaces* *The route question* and the rule change of `docs/iadd.md` *A work item's route* (`frame/design.md:331`) all say that an answer that takes the judged route keeps the block. The section's rows state where this work meets the merged code of the items it names, so the cell is read against the target, and the settle or the inspector that reads it is told the opposite of the rule this work's own rule change writes. The fold `2df3c68b` rewrote the row of #453 in the same table and left this one. The search printed this cell alone among the statements of the old fact; the case name at `apps/desktop/test/decision-record.test.ts:514` and the docstring of `decision-record.ts#withRoute` speak of a rewrite, which still takes the block out, and `trail/phases/phase-1.md:21` is dated to its phase. It is a sample under contract rules 12 and 19.

```markdown
frame/plan.md:112, the row #51, cell "Grounds", in place of "A judgment the person answers is taken out with its block, as #51's section has a person's edit take it out":
An answer that names another route than the judged one takes the judgment out with its block, as #51's section has a person's edit take it out, and an answer that takes the judged route keeps both (*Alternatives considered* row 5h)
```

```iadd
verdict: fixed 14c2545d
location: `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/plan.md:52`, `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/plan.md:138`, `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/plan.md:139`, `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/pr.md:11`
answer: Fixed in the records by `14c2545d`: the framer's fold of the #51 row in *Overlap with the release* (`frame/plan.md:112`) says an answer that names another route than the judged one takes the block out, and one that takes the judged route keeps it with its judgment, as `Daemon#reroutingOf` does since `5b362366`. The same commit holds finding 1's fixes (`frame/plan.md:52`, `:138`, `pr.md:11`) and the orchestrator's row on round 3 (`frame/plan.md:139`). No code changed.
```

### 3. The case the fix adds at `chain.test.ts:296` holds the two calls the case before it already holds, and reaches no line of the answer it is named for

```iadd
severity: should
location: `apps/desktop/test/chain.test.ts:296`, `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/design.md:120`
evidence: read `apps/desktop/test/chain.test.ts:282-285`, `apps/desktop/test/chain.test.ts:296-303`, `apps/desktop/test/daemon-inbox.test.ts:1974-1977`, `apps/desktop/src/daemon/chain.ts:587`; executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain.test.ts -t "the step a chain owes"` in `apps/desktop`
regression: round-2#2
```

Why it matters: the new case builds a judged direct's routing with `judgedRoutingText`, reads its rows with `routeRows`, and calls `stepOwed` on them with and without a build, expecting `route` and then `reviewed` at round 0. The case before it in the same group, *follows each judged route by the rows `JUDGED_ROWS` writes*, makes the same two calls on the same rows, `JUDGED_ROWS.direct` with a judgment that read nothing, and expects the same two steps (`chain.test.ts:284-285`). That the parsed routing holds those rows and that judgment is held by the case of scenario 6 in `daemon-inbox.test.ts:1975`, which reads `routeRows` of the routing after the answer. The case calls neither `answerBatch` nor `reroutingOf`, so the clause of its name "since an answer that names the route the rows hold leaves the routing and its block as they stand" pins nothing. A mutation of `stepOwed`'s route arm turns the case red, and the case at `:282` with it. Scenario 6 as the fold wrote it asks for "A call of `stepOwed` on that routing with a build on the branch" in `apps/desktop/test/chain.test.ts` (`frame/design.md:120`). The fix pass added a case for it where the group already held that call. The defect came from the fix pass, which did not read the case at `:282` before it wrote one.

```markdown
apps/desktop/test/chain.test.ts:296-303: the case "owes the judgment again once the branch holds a build where the batch's answer took a direct judged with nothing built, ..." is removed.

frame/design.md:120, scenario 6, in place of "A call of `stepOwed` on that routing with a build on the branch then owes `route` again (`apps/desktop/test/chain.test.ts`).":
A call of `stepOwed` on that routing with a build on the branch then owes `route` again (`apps/desktop/test/chain.test.ts`, the case that follows each judged route by the rows `JUDGED_ROWS` writes).
```

```iadd
verdict: deferred #482
answer: Not changed in this run: round 3 is the run's last (`frame/plan.md` *Judgments of the run*, the last row), and a removal of the case at `chain.test.ts:296` with the rewrite of *User scenarios* row 6 would leave a fix no round reads. #482 holds the case, which repeats the two `stepOwed` calls of the case before it, together with the `withRoute` exception for a route the rows already hold that the round left unjudged.
```

## Confirmations

```iadd
confirms: round-2#1
```
What holds: the operations on `docs/iadd.md` *A work item's directory*, both editions, take #453's text as their `from:` (`frame/design.md:260`, `:265`), and each `from:` stands inside #453's `to:` (`agentory/threads/1795946049-the-orchestrator-judges-every-route/frame/design.md:223`, `:228`). The `from:` of *A work item's route*, both editions (`frame/design.md:330`, `:335`), stands in #453's `from:` and `to:` and in the policy file (executed: `git grep -n -F` on each of the four `from:` lines over every frame and `docs/`). No other unsettled frame changes the two sections (executed: `git grep -n -F` on the four section headings over every frame). `frame/plan.md:115` names both sections in the row #453.

```iadd
confirms: round-2#2
```
What holds: `Daemon#reroutingOf` returns no rewrite wherever `routeChoiceOf(rows).route` is the route the answer names (`apps/desktop/src/daemon/daemon.ts:3912`), so an answer that takes a judged direct leaves the routing and its block byte for byte, and `stepOwed` then owes `route` on a build (`apps/desktop/src/daemon/chain.ts:587`). The judgment made again writes no second route question, since `recordRouteJudgment` asks only where the block held no judgment (`apps/desktop/src/daemon/stage-records.ts:442`), as row 5h's failure scenario states, and it writes the step of the look for a direct on a build (`stage-records.ts:447`). `routeQuestion`'s docstring (`chain.ts:988-997`), `reroutingOf`'s, `frame/design.md:167` and `:169`, `frame/plan.md:47` and `changelog.md:8` say what each answer does. The close's search, run again, prints nothing (executed: `git grep -n "changes nothing the orchestrator judged\|changes no route the orchestrator judged"` over `apps`, `docs` and the work item outside `trail/`). The case at `daemon-inbox.test.ts:1961` and the whole file pass (executed). Findings 1 and 3 above stand on units this fix's commits added.

```iadd
confirms: round-2#3
```
What holds: row 13a says `rerouted` reads the rows from `JUDGED_ROWS` (`frame/plan.md:73`), as `chain.ts:971` does (read).

```iadd
confirms: round-2#4
```
What holds: `gaps.md:23` and row 5f (`frame/plan.md:50`) name the picked branch and the work item whose judgment at its creation failed and ran again after a build was committed, as `stage-records.ts:442` and `:447` write the route question beside the step. #479's body names both (executed: `gh issue view 479`). The keep of the block by 5h opens no third path to the limit: a judgment made again after a default answer finds the route question answered, and no answer then moves its route.

What matched: the fold's rule changes against the code. The `to:` of `docs/iadd.md` *A work item's route*, both editions (`frame/design.md:331`, `:336`), and the paragraph added to `docs/architecture.md` *Code runs the order, the orchestrator judges*, both editions (`frame/design.md:340`, `:345`), say that an answer naming another route rewrites the rows and takes the block out and that an answer taking the judged route keeps both, which `reroutingOf` and `rerouted` do (read). The two editions say the same.

What matched: *Scope* item 5 and *User scenarios* row 6 against `answerBatch`. The routing is rewritten only where the answer names a route the rows do not hold, and the commit of the word carries `routing.md` only where the worktree's differs from HEAD (`Daemon#routingOwed`, unchanged by the range), so an answer that rewrites nothing commits the record alone (read).

What matched: the line the fold added to `frame/questions.md` names row 5h, and row 5h stands. Each quote of `pr.md` stands once in the file it names (executed: `grep -c -F` on each), Q3's and Q4's *Status* and row 5h among them; finding 1 weighs what row 5h's quote says.

What matched: the view of a work item whose answer kept the block says the route was "judged by the orchestrator" with the judgment's day and grounds (`apps/desktop/src/renderer/view.ts:2437-2438`), which is true of an answer that took the judgment, and the approval line names it by its judged words (`view.ts:908`). No record states what these say after the answer.

The tests the fix adds were read against their groups. The case at `daemon-inbox.test.ts:1961` holds the routing byte for byte after the answer, which no case of its group held before. The case at `chain.test.ts:296` is finding 3. The test files declare no `TARGET` for `agentic layout --pairs` to read.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the typecheck of the whole tree and the built-app files that `gaps.md` *Not verified* lists, labelled `unverified` there. The label is honest: the fix pass claims no broad run. This round ran three test files, two of them filtered, and one whole, each under the machine's lock. With round 3's findings closed, the orchestrator's broad run comes due, and the inspector's spawn after it. | `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/gaps.md:7-16` | the orchestrator, at the broad gate |
| Whether `withRoute`'s exception for the rows of the review alone or direct that the routing already holds under a destination that opens the pull request stays. Since `5b362366` an answer reaches it only where the routing's rows change between `answerBatch`'s check and its write, since `reroutingOf` owes no rewrite for a route the rows hold, and there the exception takes the block out where row 5h keeps it. *Scope* item 2 still gives the exception as the reason "an answer can keep a judged review or direct under the person's destination". | `apps/desktop/src/daemon/decision-record.ts:547-555`, `apps/desktop/test/decision-record.test.ts:525-532`, `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/design.md:82` | the orchestrator, at the fold of round 3's findings or as an issue |
| The stage of a work item with no pane draws on `--terminal-ground`, dark in both appearances, carried from rounds 1 and 2. | `apps/desktop/src/renderer/index.html:429` | the orchestrator |
| Whether the summary view's body changed with the scene's request, carried from rounds 1 and 2: the summary's shot is not among the committed files, and the screenshot run is barred to this round by the machine rule. | `apps/desktop/src/renderer/view.ts`, `apps/desktop/test/screenshots.ts` | the orchestrator, with one screenshot run |

## Probes

No probe file was written. The runs below are the repository's own cases, run in the clone in `apps/desktop`, each under the machine's lock.

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-inbox.test.ts -t "judged direct"` | 2 passed, 111 skipped, exit 0 |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain.test.ts -t "the step a chain owes"` | 20 passed, 128 skipped, exit 0 |
| `node scripts/test-in-electron.mjs test/decision-record.test.ts` | 122 passed, exit 0 |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-inbox.test.ts` | 113 passed, exit 0 |
