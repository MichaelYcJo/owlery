# Phase 1: 1798312221-a-build-does-not-wait-for-an-issue-done-elsewhere

## What this phase found

### The calls of git one read of the hold makes

Counted over `daemon-prerequisites.ts#PrerequisitesSubject.builtAfterAt` with a `git` that notes each call. The work item is of issue #8 and waits for #7, which no work item is of. Its base is a local branch, and each archived work item had its folder removed and its branch kept.

| Archived work items on the base | #7 is open and nothing closes it | A commit closes #7, which the base holds or does not hold |
|---|---|---|
| 1 | 8 | 10 |
| 50 | 204 | 206 |

- Each archived work item whose branch carries one record folder costs 4 calls: `ls-tree`, `show` of its `routing.md`, `show` of its `issue.md`, and `merge-base --is-ancestor` where its pull request merged, or `show` of its plan where the pull request was closed. Each further record folder on the branch costs one more `show`, of its `routing.md`.
- Each further closing commit the base is asked of costs 2 calls. A base of a remote adds one fetch where it does not hold a commit.
- The read of the issue on GitHub adds no call of git where nothing closes the issue.
- The calls run one after another. With 50 archived work items one read took 15 to 25 s at a load average near 40.
- A read of this size stood before this work, at each write that touched a resting chain. It now also comes each 5 minutes while a chain rests on the hold, and at each connection of a window and each read of the lists a person asks for.

### Choices taken from `left to the build` rows

- **The wording of the clauses.** S5 to S7 read "#7's pull request #40 merged as <commit>, which <base> does not hold", with the end of that clause as the daemon's own work items have it; "#7 was closed on GitHub by the commit <commit>, which …"; "Owlery holds no work item for #7 on <base>, and #7 is closed on GitHub without a merged pull request or a commit that closed it"; and "Owlery holds no work item for #7 on <base>, and #7 was not read on GitHub: <why>". A merge GitHub names no commit of has a clause of its own, since no base can be asked of it.
- **Who asks for the read.** `PrerequisitesSubject` holds one timer for each repository of which a chain rests on the hold, armed as each turn ends. A window's connection and a `readLists` reach it through `daemon-clients.ts#readOutside`, which calls `look()`. The timer is `unref`'d, so it keeps no daemon alive.
- **What an answer is kept in.** `issue-done-reads.ts#IssueDoneReads` keeps the pages of each issue in memory for one rest wait, a failure too, and builds that wait for one issue share them. `look()` forgets them. A person's start of the chain uses what is kept, so it can judge by an answer up to 5 minutes old.

### What phase 2 stands on

- `prerequisite-hold.ts#prerequisiteHold` takes `done`, what GitHub gave of each issue, as its last argument, and its answer names in `asks` the issues still to be asked of. `daemon-prerequisites.ts#holdOf` judges, asks, and judges again until `asks` holds none it has not asked. A mark on the wait stands beside `says` in `waitsFor`, which the last of those judgments gives.
- `done.is` is `done`, `unheld`, `open`, `closed` or `unread`.
- In `daemon-wait-cases.ts#waiting` no turn of the hold comes by itself while a case lives. A case that has the watch read an open pull request again gives its rest wait as `restMs`.

### Limits of what was built

- A closing keyword before the address of an issue, `Fixes https://…/issues/7`, closes nothing here. `closingIssues` reads `#7` and `owner/project#7` alone, and the release's own close reads the same function.
- An answer of GitHub that holds any `errors` beside its data leaves the issue not read.
- "Start without…" and "Stop" are answered at once while a call of `gh` lasts. The start of the build after "Start without…" waits until the turn under way ends, and each call of that turn is bounded at 60 s.

### Further places that state a rewritten fact, outside `docs/`

Rewritten:

- `apps/desktop/src/daemon/daemon-prerequisites.ts`, its header and the comments of `turnSoon`, `turn` and `holdOf`
- `apps/desktop/src/daemon/prerequisites-record.ts`, its header beyond the row of R1
- `apps/desktop/src/daemon/take-base.ts`, its header
- `apps/desktop/src/daemon/chain-restart.ts`, the comment that names what ends the wait
- `apps/desktop/src/daemon/daemon-parts.ts`, the comment on the part of the hold
- `apps/desktop/src/daemon/daemon-clients.ts`, the comment of `readOutside`
- `apps/desktop/src/daemon/daemon.ts`, the comments of `prRestPollMs` and of the close
- `apps/desktop/src/daemon/github.ts`, `PR_REST_POLL_MS` and the list of what calls `gh`

Left as they stand, since `frame/design.md` *Scope* puts a change of what the framer writes into the block out of this work. Each tells the framer to name the issue of each work item whose pull request has to merge into the base:

- `apps/desktop/role-bundle/agents/framer.md`, near lines 283 and 300
- `apps/desktop/role-bundle/templates/records/sdd-plan.md`, the comment above the block
- `apps/desktop/src/daemon/chain/prompts.ts`, the framer's prompt, pinned by `chain-prompts.test.ts` and `role-bundle-frame.test.ts`

### Departures

- **Four test files the frame does not name changed.** Three cases of `daemon-prerequisites.test.ts` prove that a person's start of the chain reads the hold again. With a rest wait of 100 ms the hold's own turn, which this phase adds, starts the build before that start. The three now start the daemon again with a rest wait no case lives to see. `daemon-wait-cases.ts#waiting` takes the same wait by default, since the cases of `daemon-wait-word.test.ts` and `daemon-wait-stop.test.ts` prove what an act does, and one case of each gives the short wait back.
- **`screenshots.test.ts` expects the new read.** Its list of the calls the scene may make admits the read of the two issues the scene's build waits for, and asserts each. Phase 2's screenshot run is the first that runs it.

### The cases shown able to fail

Each mutant below was run against the case that holds it, and each last line is the command's own.

```
agentic mutate src/daemon/issue-done.ts --tests "node scripts/test-in-electron.mjs test/issue-done.test.ts --bail 1" <6 --replace pairs>
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (97.8s)
```

The six: a merge at the instant of the reopening taken, a pull request of another repository taken, a closer taken of an open issue, the newest mention last, a page with no cursor taken, and a closing pull request that did not merge taken.

```
agentic mutate src/daemon/prerequisite-hold.ts --tests "node scripts/test-in-electron.mjs test/prerequisite-hold.test.ts --bail 1" <3 --replace pairs>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (55.6s)
```

The three: an issue done on GitHub no longer breaks a ring, the issues of a ring are not asked of, and the closing commit is not taken.

```
agentic mutate src/daemon/issue-done-reads.ts --timeout 0 --tests "node scripts/test-in-electron.mjs test/issue-done-reads.test.ts --bail 1" <5 --replace pairs>
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (15.1s)
```

The five: no bound on the pages, a page given again taken, no page kept, the base asked of a merge with no commit, and an answer kept for ever.

```
agentic mutate src/daemon/daemon-prerequisites.ts --timeout 0 --tests "node scripts/test-in-electron.mjs test/daemon-issue-done.test.ts --bail 1" <4 --replace pairs>
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (202.5s)
```

The four: no timer, `look()` that forgets nothing, a close that ends no call, and GitHub never asked.

The three seams each ran as one mutant: the check of the close after the holds are read, the call of `prerequisites.close()`, and the call of `look()`.

```
agentic mutate src/daemon/daemon-chain-run.ts --timeout 0 --tests "node scripts/test-in-electron.mjs test/daemon-issue-done.test.ts --bail 1 -t S11" <1 --replace pair>
red: the cases failed against the mutation (exit 1) (14.6s)
```

```
agentic mutate src/daemon/daemon.ts --timeout 0 --tests "node scripts/test-in-electron.mjs test/daemon-issue-done.test.ts --bail 1 -t S11" <1 --replace pair>
red: the cases failed against the mutation (exit 1) (43.7s)
```

```
agentic mutate src/daemon/daemon-clients.ts --timeout 0 --tests "node scripts/test-in-electron.mjs test/daemon-issue-done.test.ts --bail 1 -t S7,.S9" <1 --replace pair>
red: the cases failed against the mutation (exit 1) (48.5s)
```

Cases that drive another program:

- `apps/desktop/test/daemon-issue-done.test.ts` "starts by itself, with no client connected, once a pull request merged elsewhere closes": the closing pull request answered at line 105 stands on a hold read with the issue open, shown reached by the sentence in the store at line 95; the push to the base at line 108 stands on a hold that read the closing commit and found it not held, shown reached by the sentence at line 106; the reads of the branch and the calls at lines 110 and 111 stand on the build ended, shown reached by `built` at line 109; the count at line 114 stands on three rest waits passed, shown reached by the pause that measures time on purpose at line 113
- `apps/desktop/test/daemon-issue-done.test.ts` "says why GitHub did not read the issue and goes on waiting": the answer set at line 122 and the start at line 124 stand on the failure judged, shown reached by the sentence at line 121; the reads at line 126 stand on that start's run ended, shown reached by its promise at line 125; the answer and the `readLists` at lines 130 and 131 stand on the connection's read judged, shown reached by the sentence at line 128; the count at line 133 stands on the build ended, shown reached by `built` at line 132
- `apps/desktop/test/daemon-issue-done.test.ts` "takes a person's word while a read of the issue lasts" (two rows): the held answer set at line 143 stands on the first turn's list in the store, shown reached by the wait at line 142; the word at line 147 stands on a read of the issue under way, shown reached by the second read listed at line 145, which the held answer keeps from ending before line 150; the release at line 150 stands on the word answered, shown reached by the answer at line 148; the reads at line 153 stand on the build ended where the word starts it, shown reached by `built` at line 151, and on the turn ended in both rows, shown reached by its promise at line 152
- `apps/desktop/test/daemon-issue-done.test.ts` "reads the pages of an issue's mentions by their cursor": the pages written at lines 170 and 171 stand on both issues judged not read, shown reached by the sentence at line 169; the connection at line 172 stands on both pages written, which the case writes itself before it; the read of the branch at line 174 stands on the build ended, shown reached by `built` at line 173
- `apps/desktop/test/daemon-issue-done.test.ts` "starts the build where the daemon holds a work item of the issue": the closing pull request answered at line 188 stands on a hold that waits for the closed pull request, shown reached by the sentence at line 187; the case ends on the build ended, shown reached by `built` at line 189
- `apps/desktop/test/daemon-issue-done.test.ts` "ends a read of the issue under way as the daemon closes" (two rows): the read of the store at line 201 and the close at line 204 stand on the read of the issue under way, shown reached by its listing at line 200; the reads at lines 206 and 207 stand on the daemon closed, shown reached by its promise at line 204; the case ends on the next daemon's rest, shown reached by the sentence at line 211
- `apps/desktop/test/daemon-prerequisites.test.ts` "builds the second of two work items handed over from a remote's base": the daemon started again at line 312 stands on the failed fetch judged, shown reached by `heldAgain` at line 311; the start at line 314 stands on no turn of the hold left, shown reached by `still`, whose wait for the turns is at line 191; the remote brought back at line 320 stands on that start's run and the turn after it ended, shown reached by the waits at lines 318 and 319; the reads from line 323 on stand on the second build begun, shown reached by the wait at line 322
- `apps/desktop/test/daemon-prerequisites.test.ts` "says that a local base does not hold a merge commit it has not been brought up to": the daemon started again at line 417 stands on the commit judged not held, shown reached by `restsOn` at line 415; the base brought up at line 419 and the start at line 420 stand on no turn of the hold left, shown reached by `still` at line 417; the case ends on the build's stage, shown reached by the wait at line 421
- `apps/desktop/test/daemon-prerequisites.test.ts` "writes a person's word sent while the chain's merge of the base is under way": the daemon started again at line 434 stands on the commit judged not held, shown reached by `restsOn` at line 433; the base brought up at line 438 and the start at line 439 stand on no turn of the hold left, shown reached by `still` at line 434; the word at line 441 stands on the chain's merge held, shown reached by the wait at line 440; the release at line 445 stands on the time a word would take, shown reached by the pause that measures time on purpose at line 443
- `apps/desktop/test/daemon-wait-cases.ts` `waiting`: the client it gives and the first act of each case stand on the first turn's list of issues, shown reached by the wait at line 69
- `apps/desktop/test/daemon-wait-word.test.ts` "starts the chain once where the work left in the block merges after the word": the word stands on three issues listed, and the merged answer on the one issue left, each shown reached by the wait on `waitsFor` in the line before it; the last read stands on the chain at its end, shown reached by the wait on `atEnd`
- `apps/desktop/test/daemon-wait-stop.test.ts` "starts nothing where the work merges after the stop": the first stop stands on three issues listed and the second on one, each shown reached by the wait on `waitsFor` before it; the last read stands on the pull request read as merged and the turn after it ended, shown reached by the wait on its state and by `turned`
- `apps/desktop/test/issue-done-reads.test.ts` "asks GitHub once for two builds that read one issue at once": the read of the due time at line 110 and the release at line 111 stand on the first call under way, shown reached by the wait at line 108; the page written at line 115 stands on that call ended, shown reached by both reads' promises at line 113
- none in `apps/desktop/test/issue-done.test.ts`, `apps/desktop/test/prerequisite-hold.test.ts`: functions over given text, with no process; `apps/desktop/test/issue-done-cases.ts`: the text of a page GitHub gives, with no process; `apps/desktop/test/chain-run.ts`, `apps/desktop/test/fixtures/sample-gh/gh`: the answer a stand-in for `gh` gives to one more read; `apps/desktop/test/gh-stand-in.test.ts`, `apps/desktop/test/prerequisites-turn.test.ts`: stand-ins for `gh` that answer at once, whose end each case awaits; `apps/desktop/test/wait-app.test.ts`: the app started with a `gh` that answers one read, no act of a case changed; `apps/desktop/test/screenshots.test.ts`: the list of calls the scene's `gh` noted, read after the last view is drawn
