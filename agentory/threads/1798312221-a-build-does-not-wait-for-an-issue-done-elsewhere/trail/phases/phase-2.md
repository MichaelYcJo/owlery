# Phase 2: 1798312221-a-build-does-not-wait-for-an-issue-done-elsewhere

## What this phase found

### Gaps of the frame filled

- **"One on a ring" is read as any ring of plans.** H1 of `frame/design.md` gives the person's mark to an issue on a ring and names no ring in particular. The build marks an issue that stands on the work item's own ring, on a second ring beside it, or on a ring the work item stands outside, since nothing on this machine ends any of them. The hold therefore asks GitHub of the other issues on those rings too, because one of them done elsewhere breaks its ring. An issue that only leads to a ring is not marked: the line of the work item that waits for the ring is. Judged against H1 and S13.
- **The hold reads the work items of issues the block does not name also where its own work item names no issue.** `apps/desktop/src/daemon/daemon-prerequisites.ts` skipped them before, so such a work item could not see a ring it stands outside. Each archived work item on the base then costs it the 4 calls of git `phase-1.md` counted, at each read of the hold.
- **The search for old statements found a quoted rule opening that phase 1 left behind.** The rule on the look for pull requests in `docs/architecture.md` and its Korean twin quoted the former opening of the rule on the wait of a build. The same two documents and `docs/design.ko.md` also named the wait by a merge of a work item. No row of `## Rule changes` names these sentences. They now name the work in the base, which is what the first row of that table decides. A round reads them.

### Choices taken from the frame's open wording

- **The line reads "Build waits for #51 and #52".** The issues whose wait is the person's come first, so a line cut at its end shows them. A chain that holds no list, as one an earlier build stored, shows its own sentence. The words come before "Waiting for the machine", and on a way back what came back stands before them, as with the sentence of the usage limit. Judged against `docs/design.md` *Components and their states* and *The voice of the window's words*.
- **The `check:` of the rule on a line of the inbox stands on the paragraph on the scene.** The table of `docs/design.md` *Components and their states* has no check for each row. The paragraph names `apps/desktop/test/screenshots.test.ts`, whose view `inbox` holds the line.

### What each step decides by

- The state of the line and its text come from `Chain.waitsFor`, as the daemon stored it. The place of the wait in the view and "Start without…" read the same list from the same message.
- The start of the build judges the hold anew. The list can lag behind that judgment until the next read, at most the rest wait of 5 minutes. One such case is a ring that closes by a commit to the plan of a work item whose own chain does not rest on the hold.

### Limits of what was built

- The line of a work item that waits for another work item here reads "Working" also where only a person moves that other one. Its own line then reads "Needs you" where it holds an open question or its pane waits, and does not where it is asleep, finished, or cleared with the merge the person's.
- No notification comes when a wait turns into the person's. The bell counts it.

### The account of the search

The numbers of the rows of a line's rule, and the sentence that a rest on this hold gives no row:

```
git grep -nE "stands between two or waits for its account's usage limit|계정의 사용 한도가 다시 채워지기를|the sentence of a chain that waits for its account's usage limit to reset|falls to a later row|(\(|, |on |from |for )rows? [0-9]+" -- docs/product.md docs/product.ko.md docs/design.md docs/design.ko.md apps/desktop/src/shared apps/desktop/src/renderer apps/desktop/test/line-state.test.ts
git grep -nE "[Rr]ows? [0-9]+" -- apps/desktop/src docs
git grep -nE "line-state\.ts#|lineState\b" -- apps/desktop/src docs scripts apps/desktop/scripts
```

The members of the list of issues and of the rest:

```
git grep -nIE "waitsFor|WaitedIssue" -- . ":!agentory/threads" ':!apps/desktop/test'
git grep -nIE "waits (===|!==) \"prerequisites\"|\`prerequisites\`" -- . ":!agentory/threads" ':!apps/desktop/test'
git grep -nIlE "build-after" -- . ":!agentory/threads"
```

What ends the wait, and which issues of a ring are asked of:

```
git grep -nIE "pull request of each|pull requests? (has|have|had) merged into|issue's work item|work items' pull requests|merges? first|other work (has )?merged|먼저 머지|머지되어야|머지된 뒤" -- docs apps/desktop/src apps/desktop/role-bundle
git grep -nE "built after" -- docs apps/desktop/src/renderer
git grep -nE "has not merged|아직 머지되지 않" -- docs apps/desktop/src
git grep -nE "\bring\b|고리" -- apps/desktop/src docs/architecture.md docs/architecture.ko.md docs/aicd.md docs/aicd.ko.md apps/desktop/role-bundle
```

Left standing:

- `apps/desktop/role-bundle/agents/framer.md` and `apps/desktop/role-bundle/templates/records/sdd-plan.md` tell the framer to name the issue of each work item whose pull request has to merge. *Scope* of `frame/design.md` leaves what the framer writes out of this work, as `phase-1.md` says.
- `apps/desktop/src/daemon/prerequisite-hold.ts` says in its header and in the comment of `prerequisiteHold` that an issue "has merged". The comment says there that a commit that closes the issue on GitHub is among what it means.
- The other rows of `[Rr]ows? [0-9]+` count rows of a frame's own tables or of the milestones in `docs/roadmap.md`, and not of a line's rule.

### The cases shown able to fail

The two rows of the rule, in `line-state.ts`: each removed, each taken off a chain that does not rest or that rests on another hold, the mark asked of each issue in place of one, and another start of the wait.

```
agentic mutate src/shared/line-state.ts --tests "node scripts/test-in-electron.mjs test/line-state.test.ts --bail 1" <6 --replace pairs>
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (10.7s)
```

The mark, the walk of a ring and the issues to ask of, in `prerequisite-hold.ts`:

```
agentic mutate src/daemon/prerequisite-hold.ts --timeout 60 --tests "node scripts/test-in-electron.mjs test/prerequisite-hold.test.ts --bail 1" <8 --replace pairs>
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (12.5s)
```

What the store keeps of the mark:

```
agentic mutate src/daemon/chain/store.ts --tests "node scripts/test-in-electron.mjs test/chain-store.test.ts --bail 1" <2 --replace pairs>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.8s)
```

The words of the line, in `wait.ts`, and their place among the others, in `line.ts`:

```
agentic mutate src/renderer/view/wait.ts --tests "node scripts/test-in-electron.mjs test/view-line-state.test.ts test/view-wait.test.ts --bail 1" <4 --replace pairs>
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (7.7s)
```

```
agentic mutate src/renderer/view/line.ts --tests "node scripts/test-in-electron.mjs test/view-line-state.test.ts test/view-line.test.ts --bail 1" <2 --replace pairs>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.2s)
```

The seam between the hold and the work items it reads, with the filter this phase took out put back:

```
agentic mutate src/daemon/daemon-prerequisites.ts --tests "node scripts/test-in-electron.mjs test/prerequisites-turn.test.ts --bail 1" <1 --replace pair>
red: the cases failed against the mutation (exit 1) (13.0s)
```

The seam between the daemon's list and the state it sends, each row of the rule removed:

```
agentic mutate src/shared/line-state.ts --timeout 0 --tests "node scripts/test-in-electron.mjs test/daemon-wait-word.test.ts --bail 1 -t merges.after.the.word" <2 --replace pairs>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (17.2s)
```

The mark on an issue whose work item was archived, taken away:

```
agentic mutate src/daemon/prerequisite-hold.ts --timeout 0 --tests "node scripts/test-in-electron.mjs test/prerequisites-turn.test.ts --bail 1 -t another.chain.rested.meanwhile" <1 --replace pair>
red: the cases failed against the mutation (exit 1) (12.9s)
```

The list of known fields in `repositories.ts`, whose hold is the type checker, with `person` taken out:

```
agentic mutate src/daemon/repositories.ts --tests "npx tsc --noEmit" <1 --replace pair>
red: the cases failed against the mutation (exit 2) (89.8s)
```

The condition on the line in the view `inbox` was seen to hold and not to fail. A mutant there costs a whole run of the screenshots, and `view-line-state.test.ts` and `line-state.test.ts` hold the same two facts.

### The runs

The files were chosen by a search of `apps/desktop/test` for each changed unit and field, and by `node apps/desktop/scripts/tests-reading.mjs` for the documents. For the changed source that command lists most of the suite, which is the broad run's.

- At `226e49639`, the files of the hold, of the line, of the inbox, of the notices, of the stores and of the citations: 51 files and 1013 cases passed.
- At `226e49639`, `test/wait-app.test.ts` over the built app: 5 cases passed.
- At `226e49639`, `pnpm --filter @owlery/desktop run screenshots`: 3 cases passed. Both shots of the view `inbox` were opened. "Chart the export's totals" stands under "Needs you" and reads "Build waits for #51 and #52". They stand in `screenshots/` of this work item.
- At `9309e9373`, the files that read the three changed documents, with `test/citations.test.ts`: 10 files and 155 cases passed.
- At `9309e9373`, `node scripts/documents-check.mjs`: exit 0.

Cases that drive another program:

- `apps/desktop/test/daemon-wait-word.test.ts` "starts the chain once where the work left in the block merges after the word": the state at line 77 and the word at line 78 stand on the three issues listed, shown reached by the wait at line 75, and the state comes in the message that carries the list; the state at line 80 and the merged answer at line 82 stand on the one issue left, shown reached by the wait at line 79; the read at line 84 stands on the chain at its end, shown reached by the wait at line 83
- `apps/desktop/test/prerequisites-turn.test.ts` "is asked for once a run that read the hold has ended": the read of the hold at line 117 stands on no turn left, shown reached by `settled` at line 112; the archive at line 119 stands on that read ended, shown reached by its promise at line 117; the sentences and marks at lines 123 and 125 stand on the turn those writes owed, shown reached by `settled` at line 122; the archive at line 130 stands on the turn after the run, shown reached by the wait at line 128
- `apps/desktop/test/prerequisites-turn.test.ts` "marks the issue it waits for as the person's where that one stands on a ring": the commits from line 141 stand on no turn left, shown reached by `settled` at line 136; the turn asked for at line 145 stands on both commits made, which the case's own calls of git end before it; the list at line 147 stands on that turn ended, shown reached by `settled` at line 146
- `apps/desktop/test/screenshots-views.ts` `inbox`: the shot stands on the line's state and words drawn, shown reached by the `app.until` the changed condition stands in
- none in `apps/desktop/test/chain-store.test.ts`, `apps/desktop/test/line-state.test.ts`, `apps/desktop/test/prerequisite-hold.test.ts`, `apps/desktop/test/view-line-state.test.ts`, `apps/desktop/test/view-line.test.ts`: functions over given values, with no process; `apps/desktop/test/daemon-wait-cases.ts`: the list a case expects, with no act and no wait changed
