# Phase 5: 1798642573-the-window-draws-the-path-of-each-work-item

## What this phase found

### Where each node comes from, and what ends it

The daemon sends nothing new for what happens now. `apps/desktop/src/shared/path-live.ts` reads it in the window from the work item as the lists carry it, at each drawing of the lists. A wait on the person comes from the one row that decides the line's state (`WorkItem.state.why`). The stage at work, a stop, the usage limit, the wait for other work, the checks and the merge come from the readings that row and the approval line are given by. `path-live.test.ts` holds 24 states of the line beside the path's last node, each with the row that decides it.

| What the path says now | What ends it, and what draws the path again |
|---|---|
| The stage at work, "Between two steps" | The stage ends, or the chain or the pane's session does: the daemon sends its lists. The step it left comes with the new head, which asks for the path once |
| A daemon that stopped | The window loses its connection, says so, and loads itself anew. It then draws from the next daemon's lists, in which the chain runs again or reads stopped |
| "Stopped", "Usage limit" | The chain starts again, or the pull request merged: the lists |
| "Needs you" with a question | The answer, from whichever window: the daemon sends its lists to every one. The step of the question shows the answer before a commit holds it |
| "Waits for" other work | The issue is done, another window lifts the wait, or the work item's title changes: the lists |
| "Checks", the pull request, what holds the merge | The daemon's next read of GitHub, which sends the lists where it changed something. Where the last read failed, the whole line says that it is from the read before |
| "Inspection lapsed", "Fixes not read yet" | The first is in the lists. The second is the path's own reading (`WorkPath.unverified`), and changes with the head |

Between a new head and the daemon's answer, the steps are of the earlier head and what happens now is of the newer one. "Reviewing" can so be gone for a moment before "Review 2" comes.

### What it costs

- **The daemon** composes a path as it did before this phase: for the one work item a view or a preview shows, and only where its head, its base or its branch's name changed. A stage, a wait, a check or an answer asks for none, which `path-strip-now.test.ts` holds by counting the requests. A machine with 60 work items composes no more paths than one with 1.
- **The window** makes the nodes of the one work item shown at each list it takes, and touches the page only where what the strip shows changed. Bundled and run under Node on the Mac the build ran on, one such reading took 0.03 ms for a path of 21 steps beside 60 work items that each wait for two issues.

### Departures from the frame

- H5 lists "Stopped" with the reason. The node says where it stopped, as "Stopped while building phase 1", and the reason stands in the whole line, since the chain's own sentence names sessions and exit codes. Its mark is the one of a wait and not a cross, since the work item's line reads "Needs you" there.
- H5 has "Needs you" for a question alone. The path names each other thing the line says waits for the person too: a commit of other work the branch took, an agent in a pane that asks, a word on the pull request, requested changes, and a merge that is the person's. Without a node the line would say "Needs you" over a path that asks nothing. "Waits for" names the release that holds a merge, and the work of the same request, for the same reason.
- H5 names six words for a stage and the chain has ten kinds. The four others read "Choosing the route", "Deciding what comes next", "Answering a question" and "Sending to GitHub". A chain that runs with no stage at work reads "Between two steps".
- The frame's drawing of a finished path ends in "Pull request merged", and H5 and S21 say "Merged". The build says "Merged".
- S25 does not say what a plan with no phase built shows. The place says what it said before, the count of commits where it has one, because "0 of 3 phases" over commits that stand would hide them. The second row of `## Rule changes` says so now.
- S19 has a question that stops the work end the path. The question's own step stands in the group "Order unknown" where the work was parked on it, as phase 1 built it, since its record names no step it was asked at.

### Gaps of the frame filled

- **An archived work item** shows its pull request alone, as Owlery last read it, and the whole line says so. Its lists are read no more.
- **A merge** ends the fixes nobody read, a lapsed inspection and each wait of the chain, as it ends them in the line (`work-item-reads.ts#endingMerge`).
- **A question answered whose commit waits for a session** shows its answer in its step, where exactly one listed question has the same words (`view/path.ts#withAnswer`).
- **The crafter's place** takes the phases from the path the window holds (`WorkPath.phases`), and the lists gain no field. Until the path is known, the place says what it said before. An answer that changes the phases draws the approval line's places anew and nothing under them (`path-strip.ts#drawApproval`). A first build drew the whole column, and the decision a person was reading moved under them: `heavy-decision-view.test.ts` and `path-strip.test.ts` failed at it.
- **" of 3"** stands beside a phase at work only where the phases to be built are numbered from 1 on without a gap. A phase the plan put off counts in neither number.

### The views

The screenshot run drew each view in Night Watch, 234 shots, and ended with exit 0. The shots committed in `screenshots/` come from a later run, over the three themes, of `path`, `path-every` and `path-waits` alone, by a list of views shortened for that run and not committed. Its last case failed by that shortening: it counts requests to GitHub that only other views make. Register and Desk were drawn of these three views alone.

### Limits

- No count of reruns shows while a listed check runs or has failed, as phase 4 left it. S21 says so now.
- "Waits for" opens the work item the daemon named in `waitsFor.workItems`, or else the one in the same repository made from that issue. The daemon lifts the wait by the issue's own state on GitHub, so a title can stand there whose work item is not the one that closes the issue.
- "tomorrow" beside the time of a usage limit is counted from the last list, as in the work item's line.

### The account of the search

The crafter's place says the number of commits (R1):

```
git grep -n -E 'number of those commits|그 커밋의 수' -- docs
git grep -n 'buildReached' -- apps/desktop/src/renderer
git grep -n -E '[0-9] commit"' -- apps/desktop/test/approval-line.test.ts apps/desktop/test/view-approval-line.test.ts apps/desktop/test/daemon-reads-build-commits.test.ts apps/desktop/test/screenshots-views.ts
git grep -n -E "crafter.s place|crafter의 자리" -- . ':!agentory/threads'
```

- `apps/desktop/src/shared/protocol-work-item.ts` on `built`: it says what the field holds, and the place still reads it where no phase reads built
- `apps/desktop/test/screenshots-views.ts` on `CRAFTER_NOTE`, and each "1 commit" and "2 commits" of the files searched: no work item there has a plan with a phase built at the time its note is read
- `apps/desktop/test/daemon-reads-build-commits.test.ts` and `apps/desktop/test/approval-line.test.ts`, the lines on the place: they hold what it says with no phases handed over, or of work items with no plan

The words of the pull request and of more questions stand in `view/line.ts`:

```
git grep -n -E 'pullRequestSays|wroteSays|checksPassedSays|moreQuestions' -- . ':!agentory/threads'
```

- nothing that names the old place

The strip holds the steps alone, and stands as it was until the path is read again:

```
git grep -n -E 'steps of this work so far|stands? as it was|steps? that ended|끝난 걸음|있던 그대로' -- docs apps/desktop
```

- `apps/desktop/src/renderer/view/path.ts` on the mark of a step, and `docs/design.md`, `docs/design.ko.md`, `docs/product.md` and `docs/product.ko.md` on a step that ended: a step is still one node, and what happens now follows it
- `apps/desktop/test/path-strip.test.ts`, the comment on an archived work item: its path does stand as it was kept
- `docs/architecture.ko.md`, `docs/roadmap.ko.md`, `apps/desktop/src/daemon/file-reads.ts`, `apps/desktop/src/daemon/github.ts`, `apps/desktop/src/daemon/pull-request-watch.ts`, `apps/desktop/src/daemon/records-migration.ts`, `apps/desktop/src/daemon/watch-waits.ts`, `apps/desktop/src/shared/answer-line.ts`, `apps/desktop/test/file-edit.test.ts`, `apps/desktop/test/gate-folder.test.ts`, `apps/desktop/test/held-answers.test.ts`, `apps/desktop/test/menu-dialogs.test.ts` and `apps/desktop/test/workflow-edit.test.ts`: each speaks of another thing than the path

How many shots the run takes, and what an earlier build does with `attempts`:

```
git grep -n -E '\b(696|677|678)\b' -- docs apps/desktop scripts
git grep -n -E 'drops at its next write' -- . ':!agentory/threads'
```

- nothing that states the old fact

### Seen red

Each command ran in `apps/desktop`, `<scratch>` being the phase's scratch folder.

```
agentic mutate src/shared/path-live.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/path-live.test.ts' --out <scratch>/live --replace '...(merged ? [] : unread(path))' '...unread(path)' --replace 'if (unverified === null) return [];' 'return [];' --replace '!merged && workItem.inspection?.state === "lapsed"' 'workItem.inspection?.state === "lapsed"' --replace $'const stage = runningStage(workItem);\n  const pane = stage === null ?' $'const stage = runningStage(workItem);\n  const pane = stage !== null ?' --replace 'workItem.chain?.state === "running" ? [node("stage"' 'workItem.chain?.state === "parked" ? [node("stage"' --replace 'check === BROAD_GATE ? says.whole' 'true ? says.whole' --replace '...(pane === null ? [] : ["It runs in a pane of this work."])' '' --replace 'turn === null ? says.note : [says.note, inside(turn)].filter((each) => each !== null).join(", ")' 'says.note' --replace 'if (why === "question") return parkedWith(workItem) ?? [];' '' --replace 'why === "batch" ? openInBatch(questionsOf(workItem)) : []' '[]' --replace '${moreQuestions(questions.length - 1)}' '' --replace 'shortened(first.asks, QUESTION_DRAWN)' 'first.asks' --replace 'if (took !== null) return' 'if (false) return' --replace 'why === "pane" && workItem.state?.is === "waiting"' 'why === "none"' --replace 'workItems.find(({ id }) => waited.workItems?.includes(id)) ??' '' --replace 'each.repoId === repoId && each.issue?.number' 'each.issue?.number' --replace '[...waitsFor.filter(({ person }) => person === true), ...waitsFor.filter(({ person }) => person !== true)]' 'waitsFor' --replace 'yours.length > 0 ? "waiting" : "no-agent", "Waits for"' '"no-agent", "Waits for"' --replace 'work === undefined ? null : { workItemId: work.id }' 'null' --replace 'endingMerge(workItem) === null ? (chainOf(workItem) ?? null) : null' '(chainOf(workItem) ?? null)' --replace 'chain?.stoppedByPerson === true ? "by you" : ' '' --replace 'stage.reached === "usage" ? "at the usage limit" : ' '' --replace '...(chain?.state === "stopped" ? [node("stopped", "waiting", "Stopped", stoppedAt, chain.says)] : []),' '' --replace '...(request ?? []),' '' --replace '...(chain !== null && rests === "usage" ?' '...(chain !== null && rests === undefined ?' --replace 'if (pullRequest.checks === "none") return [];' '' --replace 'inspectionApart(workItem) === null ? pullRequestSays(pullRequest) : APART_LINE' 'pullRequestSays(pullRequest)' --replace 'failed > 1 ? ` (and' 'failed > 9 ? ` (and' --replace 'why === "wrote" ? commentsHolding(pullRequest) : []' '[]' --replace 'why === "changes" ? changesSays(pullRequest.changesHold ?? []) : ' '' --replace 'why === "merge" ? mergeLeftSays(pullRequest) : null' 'null' --replace 'return why === "release" && pullRequest.releaseHold' 'return why === "none" && pullRequest.releaseHold' --replace '.filter((each) => each.head === head)' '' --replace 'workItem.sinceMerge?.commits ?' 'false ?' --replace 'if (state === "closed") return' 'if (false) return' --replace 'pullRequest.failure === null ? "" :' 'true ? "" :' --replace 'const draft = pullRequest.draft === true;' 'const draft = false;' --replace 'return workItem.archivedAt !== null ? [open] :' 'return' --replace 'if (workItem.archivedAt !== null) return onGitHub(workItem, why);' ''
agentic mutate: 39 mutants, 37 red, 2 SURVIVED, 0 with no verdict (245.7s)
```

The two that survived were the 15th and the 27th. Each has a case since:

```
agentic mutate src/shared/path-live.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/path-live.test.ts' --out <scratch>/live2 --replace 'workItems.find(({ id }) => waited.workItems?.includes(id)) ??' '' --replace 'inspectionApart(workItem) === null ? pullRequestSays(pullRequest) : APART_LINE' 'pullRequestSays(pullRequest)'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (19.9s)
```

```
agentic mutate src/renderer/view/approval-line.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/view-approval-line.test.ts' --out <scratch>/place --replace '.filter(({ state }) => state !== "deferred")' '' --replace 'if (built === 0) return null;' '' --replace 'built < all.length ? `${String(built)} of ` : ""' '`${String(built)} of `' --replace 'left: all.length - built };' 'left: 0 };' --replace 'all.some(({ number }) => number === phase) && ' '' --replace ' && all.every(({ number }) => number <= all.length) ?' ' ?' --replace 'if (of !== null) return of.left > 0 && !merged ?' 'if (of !== null) return of.left > 0 ?' --replace 'newest.kind === "build" ? ofPhases(newest.round, phases) : ""' 'ofPhases(newest.round, phases)' --replace 'buildReached(workItem, recorded, phases);' 'buildReached(workItem, recorded, null);'
agentic mutate: 9 mutants, 8 red, 1 SURVIVED, 0 with no verdict (24.5s)
```

The 8th survived, and has a case since:

```
agentic mutate src/renderer/view/approval-line.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/view-approval-line.test.ts' --out <scratch>/place2 --replace 'newest.kind === "build" ? ofPhases(newest.round, phases) : ""' 'ofPhases(newest.round, phases)'
red: the cases failed against the mutation (exit 1) (8.8s)
```

```
agentic mutate src/renderer/view/path.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/view-path.test.ts' --out <scratch>/path --replace 'if (step.kind !== "question" || step.answer !== null) return step;' 'if (step.kind !== "question") return step;' --replace 'own.length === 1 ?' 'own.length > 0 ?' --replace '({ asks }) => asks === step.asks' '() => true' --replace 'unplaced: answered(read.path.unplaced)' 'unplaced: read.path.unplaced' --replace 'earlier: answered(read.path.earlier)' 'earlier: read.path.earlier' --replace 'steps: answered(read.path.steps)' 'steps: read.path.steps' --replace '...pathLive(workItem, path, beside).map((live): StripNode => ({ ...live, answer: null, steps: [], group: null }))' ''
agentic mutate: 7 mutants, 4 red, 3 SURVIVED, 0 with no verdict (24.6s)
```

The 3rd, the 4th and the 5th survived. Each has a case since:

```
agentic mutate src/renderer/view/path.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/view-path.test.ts' --out <scratch>/path2 --replace '({ asks }) => asks === step.asks' '() => true' --replace 'unplaced: answered(read.path.unplaced)' 'unplaced: read.path.unplaced' --replace 'earlier: answered(read.path.earlier)' 'earlier: read.path.earlier'
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (25.4s)
```

```
agentic mutate src/renderer/view/path.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/view-path.test.ts' --out <scratch>/beside --replace 'turn: ahead === null ? null : machineWaits(ahead)' 'turn: null'
red: the cases failed against the mutation (exit 1) (3.8s)
```

```
agentic mutate src/renderer/path-strip.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/path-strip-now.test.ts' --out <scratch>/strip --replace 'else view?.open(node.to.workItemId);' '' --replace 'node.group !== null || node.to !== null ||' 'node.group !== null ||' --replace 'if (JSON.stringify(phases()) !== before) redraw();' '' --replace 'return held?.read && "path" in held.read ? (held.read.path?.phases ?? null) : null;' 'return null;'
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (523.3s)
```

That run's third mutant names the call as it stood before `counted` took the place of `redraw`. The units that draw the approval line alone, broken after that change:

```
agentic mutate src/renderer/path-strip.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/path-strip-now.test.ts' --out <scratch>/counted --replace '!== before) counted();' '!== before) void counted;'
red: the cases failed against the mutation (exit 1) (74.1s)
```

```
agentic mutate src/renderer/list.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/path-strip-now.test.ts' --out <scratch>/list --replace 'if (entry !== undefined) drawApproval(approvalSection(entry, path.phases()), path.element);' 'void drawApproval; void approvalSection; void entry;'
red: the cases failed against the mutation (exit 1) (55.4s)
```

```
agentic mutate src/renderer/path-strip.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/path-strip.test.ts -t "says why no record is read"' --out <scratch>/keys --replace 'keepKeyboard(stood, () => {' '((_place: HTMLElement, run: () => void) => run())(stood, () => {'
red: the cases failed against the mutation (exit 1) (30.6s)
```

```
agentic mutate src/renderer/work-item-view.ts --tests 'node scripts/test-in-electron.mjs --bail 1 test/path-strip.test.ts -t "says why no record is read"' --out <scratch>/view --replace 'if (entry !== undefined) drawApproval(approvalSection(entry, path.phases(), pickPlace, picked), path.element);' 'void drawApproval; void approvalSection; void entry;' --replace 'path.phases(), pickPlace, picked), path.element' 'path.phases()), path.element'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (130.2s)
```

### What the cases drive

Cases that drive another program:

- `apps/desktop/test/path-strip-now.test.ts` "names the stage at work until it ends in its step": the start of the chain stands on the drawn path, shown reached by `endsIn`; the read of "Reviewing" on the session at work, shown reached by `askedOf(1)` and held by the stand-in; the count of the requests on the two lists the renames bring, shown reached by the `until` for each title; the last path on the answers the stand-in lets go, shown reached by `endsIn`
- `apps/desktop/test/path-strip-now.test.ts` "asks the person's question until another window answers it": the answer stands on the drawn question, shown reached by `endsIn`; the read after it on the session it starts, shown reached by `askedOf` and held
- `apps/desktop/test/path-strip-now.test.ts` "names the work a build waits for": the press stands on the drawn wait, shown reached by `endsIn`; the word of the other window on the view opened again, shown reached by the `until` of `openView`; the end of the daemon on the phase at work, shown reached by `askedOf` and `endsIn`; the last read on the next daemon's lists, shown reached by the `until` for its process and for the line
- `apps/desktop/test/path-strip.test.ts` "stands as it was until the path of a moved branch comes" and "holds within its column": the changed lines name the lapsed inspection at the path's end, and stand on the states they stood on
- `apps/desktop/test/path-strip.test.ts` "stands in a list's preview": the count of the requests stands on no read under way, shown reached by the added `quiet`
- `apps/desktop/test/path-strip.test.ts` "says why no record is read": the keyboard and the count of the phases stand on the path still held back, shown reached by the added `keptBack(1)`, and on the drawn steps, shown reached by the `until`
- `apps/desktop/test/screenshots-path.ts` `path-waits`: the shot stands on the three nodes drawn, shown reached by the `until` of the view
- none in `apps/desktop/test/path-live.test.ts`, `apps/desktop/test/view-path.test.ts` and `apps/desktop/test/view-approval-line.test.ts`: calls in the case's own process; `apps/desktop/test/role-stand-in.ts`: the answers it holds back and lets go are files the stand-in for the CLI waits for; `apps/desktop/test/path-scene.ts`, `apps/desktop/test/screenshots-app.ts`, `apps/desktop/test/screenshots-scene.ts`, `apps/desktop/test/screenshots.ts`, `apps/desktop/test/screenshots.test.ts` and `apps/desktop/test/screenshot-command.test.ts`: a row of the scene's records, and the view's name in the lists the run reads
