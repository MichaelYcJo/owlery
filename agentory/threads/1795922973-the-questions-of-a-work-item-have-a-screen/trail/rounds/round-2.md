# Review round 2: 1795922973-the-questions-of-a-work-item-have-a-screen

```iadd
target: a3b9a957, fixes aaa64fa1..a3b9a957
```

This is a verifying round over round 1's fixes and the two merges of the base after them, read in a clone of the branch at `a3b9a957` with the base `origin/release/v0.3.0` at `23c32bdd`, which is the merge base. The code reviewed is what the branch's own commits changed, which `git log --ignore-submodules=none --no-merges -p aaa64fa1..a3b9a957 ^23c32bdd` prints (the fix passes `77c2118e` to `63fa036a`, `22a408ba` and `1aa9c91f`, and `3dc55979` and `6a6b2358`, the folds `c4133b41`, `e95f47d9`, `5a9b05ce` and `2100acdc`, and the shots of `226cc745` with their links at `2e674b8b`), and what the resolution of the merge `98313b24` changed, which `git show --remerge-diff --ignore-submodules=none 98313b24` prints for twenty-one paths. The merge `a3b9a957` resolved nothing by hand (executed: the same command with `--name-only` printed no path), so what it brought, #463 and #460, is read only as part of the tree the work item is held against.

The records read whole at the target are `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md` and `pr.md`. No `pr.<lang>.md` stands, since `Commit and pull request language` is English, and no `agentory/parity.json` stands. The five phase records are dated to their commits and no commit of the range changed them, so their coordinates were carried from round 1. Carried and not established again: round 1's confirmations of *Scope* items 1, 5, 7, 8 and 9 for the units no commit of the range changed, and round 1's rows of *Not judged* on the stage with no pane and on the summary view. The stage with no pane still draws dark in every light shot of `226cc745`'s batch view, so that row stands as round 1 wrote it.

The merge's own choices where the two works met, as the caller named them, were each read at the target. `stage-records.ts#recordRouteJudgment` builds the route question and the step of the person's look in one `changedRecord` before it writes the routing (`apps/desktop/src/daemon/stage-records.ts:425-466`), so a record that cannot be read refuses the commit with the routing as it stood. `wordSubject` keeps the step's subject and the routing's (`apps/desktop/src/daemon/daemon.ts:328-335`), and a commit that holds the routing beside a step or a reversal takes "chore: record the person's word". `RECORD_KINDS` holds the four kinds (`apps/desktop/src/daemon/decision-record.ts:36`), and `records-migration.ts#blockKinds` reads it as the kinds IADD's grammar reads `decisions.md` with (`apps/desktop/src/daemon/records-migration.ts:73`), which now reads #453's `step:` block too where the base read decisions and questions alone. `initView`'s order matches its one caller (`apps/desktop/src/renderer/renderer.ts:2277`). The three cases that gained `look: null` and scenario 14's failing answer `none` hold, since #453 made `review` an answer the judgment takes. The rows of `docs/design.md` and `docs/design.ko.md` that both works changed keep #53's issues row and the base's route row (executed: a hash of each row at both parents and at the merge), and `node scripts/documents-check.mjs` exits 0.

The implementer's account was read as a claim. The fix pass of round 1 claimed the case of the leave at a stop red against the old filter; the case runs green at the target (executed), and red was not shown again here. The second fix pass claimed each guard of the leave at the daemon's start pinned; the case holds a work item that holds its batch and one archived, each keeping its request, and a later start that gives the left work item no other id, which pins the condition that another work item names the request (read: `apps/desktop/test/chain.test.ts:2444-2480`; executed green).

## Findings

### 1. A rule change of this work rewrites a sentence of `docs/iadd.md` that #453's rule change rewrites first, so its `from:` stands nowhere at the settle and its `to:` drops #453's step

```iadd
severity: must
location: `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/design.md:257-266`, `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/plan.md:113`
evidence: executed `git grep -n -F "each decision made without asking, each ruling, and each question that" -- 'agentory/threads/*/frame/design.md'`, `git grep -n -F "묻지 않고 내린 결정, 판단, 작업을 세워 두는 질문 하나하나" -- 'agentory/threads/*/frame/design.md'`, and a count of every `from:` of this design's *Rule changes* in its policy file and in the other frames at the target; read `agentory/threads/1795946049-the-orchestrator-judges-every-route/frame/design.md:219-228`
```

Why it matters: #453 merged into the release and into this branch at `98313b24`, so its `## Rule changes` are part of the policy in force until the settle writes them, and the settle writes #453's before this work's, in merge order. #453's `change` of `docs/iadd.md` *A work item's directory* (#453's `frame/design.md:222-223`) rewrites the row of `decisions.md` from "each decision made without asking, each ruling, and each question that parks the work item, as blocks opened by `decision:` or `question:`" to "each decision made without asking, each ruling, each question that parks the work item, and each step left for the person, as blocks opened by `decision:`, `question:` or `step:`". This work's `change` of the same section (`frame/design.md:257-261`) takes its `from:` from the text #453 replaces. Once #453's operation is written, that `from:` stands in no file, and a settle that writes this work's `to:` over the row takes out #453's step and `step:`. The Korean editions meet the same way: #453's `frame/design.md:227-228` against this work's `frame/design.md:262-266`. Round 1 confirmed that no other work item's design rewrote a `from:` of this design, which held at `aaa64fa1`, before #453 merged. The count of every `from:` at the target printed these two as the only ones another frame rewrites: the `from:` of *A work item's route* stands in #453's `to:` as well, and the four of #50's sentences stand in #50's operations, as round 1's finding 2 asked. *Overlap with the release* names no meeting with #453 in `docs/iadd.md` (`frame/plan.md:113`). The search is a sample under contract rules 12 and 19, since an operation that rewrites the same fact in other words escapes it.

The fold rewrites the two operations against #453's text, and adds the section to the row of #453:

```markdown
- change
  file: docs/iadd.md
  section: A work item's directory
  from: each decision made without asking, each ruling, each question that parks the work item, and each step left for the person, as blocks opened by `decision:`, `question:` or `step:`,
  to: each decision made without asking, each ruling, each question of the batch asked at the outset, each question that parks the work item, and each step left for the person, as blocks opened by `decision:`, `question:` or `step:`, or the one block `batch: none` where the batch held no question,
- change
  file: docs/iadd.ko.md
  section: 작업의 디렉터리
  from: 묻지 않고 내린 결정, 판단, 작업을 세워 두는 질문, 사람의 몫으로 남긴 단계 하나하나. `decision:`, `question:`, `step:`으로 여는 블록이고,
  to: 묻지 않고 내린 결정, 판단, 처음에 묶음으로 물은 질문, 작업을 세워 두는 질문, 사람의 몫으로 남긴 단계 하나하나. `decision:`, `question:`, `step:`으로 여는 블록이고, 묶음에 질문이 없었으면 `batch: none` 블록 하나이며,
```

```markdown
frame/plan.md:113, the cell "Where both change" of the row #453, appended:
; `docs/iadd.md` *A work item's directory*, both editions, whose row of `decisions.md` #453 rewrites for its `step:` block and this work for the batch, so this work's operation takes #453's text as its `from:`
```

```iadd
verdict: fixed 2df3c68b
answer: Folded by the framer at `2df3c68b`: the operations on `docs/iadd.md` *A work item's directory* and *A work item's route*, both editions, take #453's text as their `from:` and keep #453's step in their `to:`, and `frame/plan.md` *Overlap with the release* names the two sections in #453's row. The fix pass changed no file for it.
```

### 2. A judged direct whose route question is answered with its default is never judged again on the built diff, so it never gets the step of the person's look, and the records say taking every default changes nothing the orchestrator judged

```iadd
severity: should
location: `apps/desktop/src/daemon/daemon.ts:3906`, `apps/desktop/src/daemon/chain.ts:991`, `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/design.md:167`, `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/plan.md:47`, `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/changelog.md:8`, `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/gaps.md:23`
evidence: read `apps/desktop/src/daemon/daemon.ts:3901-3910`, `apps/desktop/src/daemon/decision-record.ts:558`, `apps/desktop/src/daemon/chain.ts:587`, `apps/desktop/src/daemon/stage-records.ts:447`, `apps/desktop/src/renderer/view.ts:670-674`, `agentory/threads/1795946049-the-orchestrator-judges-every-route/frame/design.md:52`, `agentory/threads/1795946049-the-orchestrator-judges-every-route/frame/design.md:54`, `agentory/threads/1795946049-the-orchestrator-judges-every-route/frame/design.md:201`; executed `node scripts/test-in-electron.mjs test/daemon-inbox.test.ts -t "judged direct"`, whose case at `apps/desktop/test/daemon-inbox.test.ts:1961` answers the default of a direct judged with nothing built and reads the block gone
regression: round-1
```

Why it matters: a work item made from one issue with its route left to the orchestrator is judged right after its creation, with nothing built. #453's policy has a judgment of the inspection alone or of direct made with nothing built "made again on the built diff", and writes the person's look as a step only at a judgment on a built branch ("A judgment of direct with nothing built writes no step, since nothing stands to look at and the judgment is made again once the branch holds a build", #453's `frame/design.md:54`). Since `3dc55979` the batch offers that judged direct as "Direct, left to your look", its default. An answer that names it, the default taken with every other default at one send among them, goes through `Daemon#reroutingOf`, which rewrites the routing wherever a `route` block stands (`daemon.ts:3906`), and `withRoute` takes the block out (`decision-record.ts:558`). With no block, `stepOwed` owes no judgment again (`chain.ts:587`), so the step of the look is never written (`stage-records.ts:447` writes it only in a judgment). The work item is built, rests at `reviewed` with round 0, and its line says "Direct: your look decides it is done" (`view.ts:670-674`) with no step in "Steps for you" and no "Mark taken", and the `look:` the judgment gave is lost. The same answer ends the judgment again of a judged inspection made with nothing built, which round 1's target already did for the two routes it offered. `frame/design.md` *Scope* item 2 takes the block out on purpose, so that a judgment made again does not override the person's answer, and `docs/iadd.md` *A work item's route* as this work changes it says a routing with no block owes no judgment. What no record states is what that costs a judged direct: the frame weighs the step only for an answer that moves a direct judged on a built branch (`frame/plan.md` row 5f, `gaps.md:23`). The records say the opposite: "so a person who takes every default changes no route the orchestrator judged" (`frame/design.md:167`), "taking every default changes nothing the orchestrator judged" (`frame/plan.md:47`, and `chain.ts#routeQuestion`'s docstring), and "so taking every default changes nothing the orchestrator judged" (`changelog.md:8`). The frame says the judged route is offered and is the default (row 5a, *The route question*). The fix built that. The defect came from the fold `2100acdc`, which did not weigh the judgment again that the default's answer ends. `git grep -n -F "changes nothing the orchestrator judged"` at the target printed `changelog.md:8`, `frame/plan.md:47` and `apps/desktop/src/daemon/chain.ts:991`, a sample under contract rule 19.

The framer's fold decides between two repairs. One keeps the `route` block where the answer names the route the rows hold and the block's judgment read nothing built (`Daemon#reroutingOf` returns `undefined` there), so the judgment and its step follow the build, at the cost *Scope* item 2 names. The other states the limit, which the fix below writes, with an issue filed for the step:

```markdown
frame/design.md:167, in place of "so a person who takes every default changes no route the orchestrator judged.":
so a person who takes every default keeps the route the orchestrator judged. The answer takes the `route` block out, so a judgment made with nothing built is not made again on the built diff, and a judged direct taken at its default holds no step of the person's look, which #453 writes only in a judgment on a built branch (`frame/plan.md` *Alternatives considered* row 5h).

frame/plan.md, a row after 5g:
| 5h. A judgment of direct or of the inspection alone made with nothing built, answered with its default, is not made again on the built diff, and a judged direct then holds no step of the person's look | The line says "Direct: your look decides it is done" and no step asks the person to look or keeps the judgment's `look:` | **Chosen, as a stated limit.** The answer is the person stepping in (*Scope* item 2), and a routing with no block owes no judgment (`docs/iadd.md` *A work item's route*). The step is filed as an issue |

frame/plan.md:47 and apps/desktop/src/daemon/chain.ts:991, in place of "changes nothing the orchestrator judged":
keeps the route the orchestrator judged

changelog.md:8, in place of "so taking every default changes nothing the orchestrator judged.":
so taking every default keeps the route the orchestrator judged. A judged direct taken at its default before anything is built is not judged again once it is, so no step of your look is left for it.

gaps.md, a bullet of *Not done* after the one on #479:
- **A judged direct answered with its default before anything is built leaves no step of the person's look.** The answer takes the routing's `route` block out, so the judgment is not made again on the built diff, and #453 writes the step only there. The line says that the person's look decides, and no step under "Steps for you" asks for it. The issue the orchestrator files for it holds it.
```

The orchestrator files that issue, and the fix pass writes its number into the bullet's last sentence.

```iadd
verdict: fixed 5b362366
location: `apps/desktop/test/daemon-inbox.test.ts:1961`, `apps/desktop/test/chain.test.ts:296`
answer: Built to the fold's row 5h (`2df3c68b`), not to the stated limit the round's fix writes: `Daemon#reroutingOf` owes no rewrite wherever `routeChoiceOf(rows).route` is the route the answer names, block or not, and its docstring says that the block stays with an answer that takes the judgment, and goes with one that names another route. `chain.ts#routeQuestion`'s docstring says the default keeps the orchestrator's judgment and the judgment made again on the built diff, and what each answer does. The case at `daemon-inbox.test.ts:1961` now reads the routing byte for byte as it stood, its block holding a judgment that read nothing built, and the answer recorded; it was red against the old `reroutingOf` at `expect(routing).toBe(judged)`, and `agentic mutate src/daemon/daemon.ts` putting back `rows.left === null` turns it red. The new case at `chain.test.ts:296` (scenario 6) reads `stepOwed` on that routing's rows: `route` on a build, `reviewed` at round 0 with nothing built. It was green against the old tree, since `stepOwed` was not changed, so its red was shown with the guard it names removed: `agentic mutate src/daemon/chain.ts` narrowing `stepOwed`'s route arm to `judged === null` turns it red. `changelog.md:8` says what each answer does. `frame/design.md:167` and `frame/plan.md:47` were folded at `2df3c68b`, and `gaps.md:23` is finding 4's. `git grep -n "changes nothing the orchestrator judged\|changes no route the orchestrator judged"` over `apps`, `docs` and this work item outside `trail/` prints nothing.
```

### 3. `frame/plan.md` row 13a says `rerouted` reads the route's rows from `ROUTES`, and since the fix pass it reads `JUDGED_ROWS`

```iadd
severity: should
location: `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/plan.md:71`
evidence: read `apps/desktop/src/daemon/chain.ts:971`, `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/design.md:174`; executed `git grep -n -E "rerouted.{0,80}ROUTES|ROUTES.{0,80}rerouted|from \`ROUTES\`" -- apps/desktop/src apps/desktop/test agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen docs`
```

Why it matters: row 13a reads "`withRoute` in `decision-record.ts` takes the rows, and `chain.ts#rerouted` reads them from `ROUTES`". `3dc55979` changed `rerouted` to read `JUDGED_ROWS` (`chain.ts:971`), and `frame/design.md:174` says so. *Alternatives considered* is not a section dated to a commit, so the row is read against the target, and the next framer or fix pass that reads it looks for the rows in the wrong table. The search printed row 13a, `frame/plan.md:19`, whose section is dated to `81b831eb`, and `trail/phases/phase-1.md:22`, dated to phase 1's commit; both of those hold. It is a sample under contract rule 19.

```markdown
frame/plan.md:71, in place of "and `chain.ts#rerouted` reads them from `ROUTES`":
and `chain.ts#rerouted` reads them from `JUDGED_ROWS`
```

```iadd
verdict: fixed 2df3c68b
answer: Folded by the framer at `2df3c68b`: `frame/plan.md` row 13a says `rerouted` reads the rows from `JUDGED_ROWS`. The fix pass changed no file for it.
```

### 4. The records say only a picked branch reaches the step a moved direct leaves, and a judgment that failed at the creation reaches it on any branch

```iadd
severity: should
location: `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/gaps.md:23`, `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/plan.md:50`
evidence: read `apps/desktop/src/daemon/stage-records.ts:442`, `apps/desktop/src/daemon/stage-records.ts:447`, `apps/desktop/src/daemon/chain.ts:587`, `apps/desktop/src/daemon/daemon.ts:1328`, `apps/desktop/test/daemon-work-items.test.ts:697`
regression: round-1
```

Why it matters: `gaps.md:23` says "A judgment writes the route question beside #453's `step:` block only where it read a built branch: a picked branch handed over from an issue with the route left to the orchestrator", and row 5f says the same (`frame/plan.md:50`). The first half holds. The second does not. `recordRouteJudgment` writes the route question wherever the block holds no judgment yet, the routing names no framer and the head holds `issue.md` (`stage-records.ts:442`), and the step wherever the judgment is direct and the branch holds a build (`stage-records.ts:447`). A judgment right after a creation from an issue can fail and leave the block unjudged (the case at `daemon-work-items.test.ts:697`). `stepOwed` then owes the judgment at any later start, built or not (`chain.ts:587`), so a person who builds in the work item's pane and starts its chain gets the route question beside the step on the branch the creation made. The judgment from a pane's chain command reads the same condition. #479's body states the same "Only a picked branch" limit. The inspector and the person weigh the limit by how rarely it is reached, so the sentence understates it. The bullet was added by `3dc55979`, and row 5f by the fold `2100acdc` before it. The frame states the limit in row 5f. The fix pass copied the limit's scope into `gaps.md` as the fold wrote it, and the defect came from the fold.

```markdown
gaps.md:23 and frame/plan.md:50, in place of "only where it read a built branch: a picked branch handed over from an issue with the route left to the orchestrator":
only where it read a built branch: a picked branch handed over from an issue with the route left to the orchestrator, or a work item made from an issue whose judgment at its creation failed and ran again after a build was committed
```

The fix pass owes the same words to #479's body, which no commit of the branch holds.

```iadd
verdict: fixed 50561f89
answer: `gaps.md:23` now says a judgment writes the route question beside the step where it read a built branch, "a picked branch handed over from an issue with the route left to the orchestrator, or a work item made from an issue whose judgment at its creation failed and ran again after a build was committed", in the words of `frame/plan.md` row 5f as the fold rewrote it at `2df3c68b`. The orchestrator rewrote #479's body to the same words.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `Daemon#chainSet` gives a work item a request of its own in the write of a stopped chain where it names a request and holds no batch (`apps/desktop/src/daemon/daemon.ts:4508-4517`), `RepositoryStore#setWorkItem` takes `request` (`apps/desktop/src/daemon/repositories.ts:494`), and `requestBatch` reads no chain state (`apps/desktop/src/shared/batch.ts`, the filter of `requestBatch`). The case that the load reads a stored `running` chain as stopped with no write, which the first fix pass named, is held by the second: the `Daemon` constructor gives each work item that is not archived, whose chain reads stopped, whose request another work item names and that holds no batch a request of its own before the daemon listens (`apps/desktop/src/daemon/daemon.ts:780-790`), as *Data & interfaces* *The store*, **The leave at the daemon's start**, states. Every write of a stopped chain at the target goes through `chainSet` (executed: `grep -n '"stopped"' apps/desktop/src/daemon/daemon.ts`, lines 4316, 4341 and the rests at 4627-4649). Both cases of scenario 14 run green (executed). `git grep -n "newRequest" -- apps/desktop/src` prints the constructor's pass, the two creations, `chainSet` and the store's own lines.

```iadd
confirms: round-1#2
```
What holds: the four operations the fold added for #50's sentences in `docs/product.md` *Foundation* and `docs/architecture.md` *Records are committed to the repository*, both editions (`frame/design.md:317-326`, `:367-376`), each take a `from:` that stands once in #50's operations and in no other frame (executed: the count of each `from:`). `git grep -n -F 'issue.md\` alone' -- docs apps/desktop/src` prints nothing.

```iadd
confirms: round-1#3
```
What holds: the protocol's comment on `createWorkItem` says that one number makes one work item in a request of its own, and that a picked branch's directory takes `issue.md` and the block `batch: none` beside it under the condition `recordIssue` reads (read: `apps/desktop/src/shared/protocol.ts:1083`).

```iadd
confirms: round-1#4
```
What holds: the rule change, its Korean edition and the *Removes* row state the code's condition (`frame/design.md:95`, `:311`, `:316`, `:395`), and `wordSubject` names the work item's routing (read: `apps/desktop/src/daemon/daemon.ts:328-335`).

```iadd
confirms: round-1#5
```
What holds: the comment over the form's "Issue" field says the picks stand under the field, each with "Remove", and "Clear" takes them all (read: `apps/desktop/src/renderer/index.html:691`).

```iadd
confirms: round-1#6
```
What holds: `gaps.md:22` names the row of the fold after phases 3 and 4, which stands at `frame/plan.md:131`, and row 14b cites the stop at `b8ed6b1`. The finding's search, run again at the target, printed only citations of *Scope* item 3's bullets and of sections dated to their commit (executed).

What matched: *Scope* item 2 and *Data & interfaces*, *The route question*, against the fix of the route question. `routeQuestion` offers the routes the form keeps under the destination and the judged route besides, in `JUDGED_LABEL`'s words, with the judged route as its default (`apps/desktop/src/daemon/chain.ts:995-1011`), as the table of *The route question* gives for each of the eight cases. `rerouted` writes direct as `straight to the PR` with `none` and refuses `left`, `withRoute` keeps a review or a direct the rows already hold under a destination that opens the pull request and refuses moving another route to one, and `reroutingOf` reads an answer back through `JUDGED_LABEL` (read; executed: `node scripts/test-in-electron.mjs test/decision-record.test.ts`, 122 passed).

What matched: the frame's sentences that the folds `c4133b41`, `e95f47d9`, `5a9b05ce` and `2100acdc` wrote, read against the code at the target, but for the three findings above: *Scope* items 2, 4 and 5, *Data & interfaces* *The route question*, *The route's writers*, *`shared/batch.ts`* and *The store*, *The window's words*, the *Removes* row of the leave, rows 5a to 5g and 16a to 18e of *Alternatives considered*, and the questions of `frame/questions.md`. Each of `pr.md`'s seven quotes stands once in `frame/design.md` or `frame/plan.md` (executed: `grep -c -F` on each).

What matched: the 24 shots of `226cc745`, each opened and read against `docs/design.md` *Components and their states*, *The voice of the window's words* and *Principles*, in Night watch, Register and Desk, dark and light. The question screen opens with "3 questions for 2 work items" and a card headed "Handed over less than a minute ago" or "Handed over 1 min ago", each work item's title with its issue's number, each question with who asks and its grounds, "Default" beside each default, which is chosen, "Another answer" with its field under the framer's questions and none under the route question, and the hint and "Send answers" at the card's foot. The judged route question offers "Whole Owl Chain" and "Inspection only" under "Open the pull request", as the table of *The route question* gives for a judged `whole`. The inbox lists fifteen work items, the two lines say "Waiting for answers (1 question)" and "(2 questions)" under "Needs you", the sidebar shows "Questions" with the count 1, and the judged direct's line says "Direct: your look decides it is done" with "1 step for you". The batch view lists the route question under "Waiting for your answers" with "Answer the questions". The form with two issues picked shows each pick with "Remove", hides "Name", "Branch" and "Open", and reads "Create 2 work items". Each theme draws the card of the question screen in the form it draws the card of a park's question. The row of `gaps.md` *Not verified* that names the proofer for the shots is answered by this read.

The tests the fix diffs add were read against their groups: the two cases of scenario 14 in `apps/desktop/test/chain.test.ts`, the cases of the route question and of `rerouted` in `apps/desktop/test/decision-record.test.ts`, and the case of a judged direct in `apps/desktop/test/daemon-inbox.test.ts`. Each holds a fact of *Scope* item 2 or 4 that no case of its group held before, and the test files declare no `TARGET` for `agentic layout --pairs` to read. One gap opens no finding: no case answers the route question of a judged review under a destination that opens the pull request through `answerBatch`, which `decision-record.test.ts` holds as a call (`apps/desktop/test/decision-record.test.ts:526-531`).

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the typecheck of the whole tree and the built-app files that `gaps.md` *Not verified* lists, labelled `unverified` there. The label is honest: no fix pass claims a broad run. This round ran one test file and two filtered cases, under the machine's lock. | `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/gaps.md:7-16` | the orchestrator, at the broad gate |
| The stage of a work item with no pane draws on `--terminal-ground`, dark in both appearances, carried from round 1 and seen again in the light batch shots of `226cc745`. | `apps/desktop/src/renderer/index.html:429`, `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/screenshots/night-watch-light-batch.png` | the orchestrator |
| Whether the summary view's body changed with the scene's request, carried from round 1: the summary's shot is not among the committed files, and the screenshot run is barred to this round by the machine rule. | `apps/desktop/src/renderer/view.ts`, `apps/desktop/test/screenshots.ts` | the orchestrator, with one screenshot run |
| Whether the repair of finding 2 keeps the `route` block for a judgment made with nothing built or states the limit: a decision of the frame. | `agentory/threads/1795922973-the-questions-of-a-work-item-have-a-screen/frame/design.md:82` | the framer, at the fold |

## Probes

No probe file was written. The runs below are the repository's own cases and checks, run in the clone with the worktree's install linked into it.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/decision-record.test.ts` in `apps/desktop` | 122 passed, exit 0 |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain.test.ts -t "a request of its own"` in `apps/desktop` | the two cases of the leave ran and passed, 145 skipped, exit 0 |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-inbox.test.ts -t "judged direct"` in `apps/desktop` | 2 passed, 111 skipped, exit 0 |
| `node scripts/documents-check.mjs` from the repository's top | exit 0 |
| `git show --remerge-diff --ignore-submodules=none --format= --name-only a3b9a957` | no path printed |
