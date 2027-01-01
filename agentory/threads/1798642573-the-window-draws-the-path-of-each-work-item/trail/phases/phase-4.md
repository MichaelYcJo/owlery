# Phase 4: 1798642573-the-window-draws-the-path-of-each-work-item

## What this phase found

### What the path gives in each case

- **A run that failed or was cancelled and was started again.** It is the next attempt of the same run, whoever started it, a person or Owlery, so the count goes up by one.
- **A new run of the same workflow at the same head**, as after the pull request was closed and opened again. GitHub starts it at its first attempt, so it raises no count. Where one run stands at attempt 3 and another at attempt 1, the count is 3 and not 4.
- **A new head.** It begins with no count. The counts of the heads before it stay under those heads.
- **Two pull requests on one commit.** They share the commit's runs, so both hold the same count.
- **A list cut at GitHub's page of 100 runs.** The answer gives no count, since a run it leaves out can hold a higher one.
- **Two workflows of one name.** They share one entry, with the higher count, since H6 names a workflow by its name alone.
- **A run a person started by hand, or a schedule did.** It is not counted, as it is no check of the pull request (`docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule on a workflow run of an open pull request's head).

### Departures from the frame

- H6 keeps the highest count of each head and workflow. A stored count goes where a check began on the head since it was stored and GitHub gave no runs in that read, since it may be one attempt too low. It comes back with the next answer. The ground is S22, which shows no count where the call fails, and the spawn's word that a wrong count is worse than none. `withAttempts` of `apps/desktop/src/daemon/workflow-attempts.ts` holds it.
- S22 says that the node shows no count where the call at the merge fails. A stored count stands there where no check began since it was stored, because it is GitHub's own and nothing ran after it.
- `frame/plan.md` *Operational impact* says that an earlier build drops the list at its next write. It keeps the list as an unknown field until it next replaces the pull request.

### Gaps of the frame filled

- **Which read finds the merge.** Five do, and each asks for the runs once where it does not have them: the watch's, the look's adoption, the chain's own read of a merge (`merged-meanwhile.ts`), the read of an archived work item, and the press of "Merge" after its merge. Where a read of the watch makes the merge itself, it had the runs moments before and asks no second time.
- **A pull request whose listed checks run or failed.** The watch reads no runs there, as release 0.23.0 built it, and the frame grants one more call in a pull request's life. So a workflow that ran again and runs or failed at its newest attempt shows no count until its checks passed or the pull request merged. S21 does not name this state.
- **A release's own pull request.** `openClose` of `apps/desktop/src/daemon/daemon-release-close.ts` stores it merged from a list and reads no runs, so it keeps the counts it had and gains none there.

### What phase 5 needs

- `PullRequest.attempts` holds counts of two and more alone, one entry for each head and workflow. The node of the checks takes the entries whose `head` is the pull request's. No entry means that Owlery knows of no rerun, and never that there was none.
- `workflow` is the workflow's name, and the entries of `list` carry the names of its jobs, so an entry does not name a check of the list.
- `changelog.md` has no line of this phase, since a person sees the count only once phase 5 draws it.

### The run on the real path

`atMerge` of `apps/desktop/src/daemon/run-checks.ts` ran through the person's `gh`, bundled with a script that prints what it gives, over two heads of this repository. It only read.

```
node <scratch>/real.cjs
[{"head":"b87826fdffd1e406581c7f4ff9c1488a74790db4","workflow":"check","count":4}] ms 725
```

The other head, `55d84ef6f21e5dc64ce32e35d9dc0ec69296ce6f`, gave 5.

### Seen red

Each command ran in `apps/desktop`.

```
agentic mutate src/daemon/workflow-attempts.ts --tests "node scripts/test-in-electron.mjs --bail 1 test/workflow-attempts.test.ts" --out <scratch>/values --replace 'attempt > (highest.get(name) ?? 1)' 'attempt > (highest.get(name) ?? 0)' --replace 'attempt > (highest.get(name) ?? 1)' 'attempt > 1' --replace 'each.link === check.link && ' '' --replace ' && each.startedAt === check.startedAt' '' --replace 'stored?.url === read.url ? (stored.attempts ?? []) : []' 'stored?.attempts ?? []' --replace 'given.length > 0 || (stored' '(stored' --replace 'stored?.head === read.head && beganNone' 'stored != null && beganNone' --replace ' && beganNone(read.list, stored.list)' '' --replace 'heads.shift()' 'heads.pop()' --replace 'attempts.slice(0, ATTEMPTS_KEPT)' 'attempts' --replace 'count === null || count < 2' 'count === null'
agentic mutate: 11 mutants, 11 red, 0 SURVIVED, 0 with no verdict (18.6s)
```

```
agentic mutate src/daemon/run-checks.ts --tests "node scripts/test-in-electron.mjs --bail 1 test/run-checks.test.ts" --out <scratch>/runs --replace 'attempts: read.attempts };' 'attempts: [] };' --replace 'if (read.state !== "merged") return read;' '' --replace 'if (read.state === "merged") return { read: await this.atMerge(read), ofRuns: [] };' '' --replace 'this.last?.head === read.head && this.last.attempts.length > 0' 'this.last !== undefined && this.last.attempts.length > 0' --replace 'return { read: this.counted(read), ofRuns: [] };' 'return { read, ofRuns: [] };' --replace '{ read: this.counted(read), ofRuns } :' '{ read, ofRuns } :' --replace '...this.counted(read), ...checksRead' '...read, ...checksRead'
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (12.6s)
```

```
agentic mutate src/daemon/daemon-pull-request.ts --tests "node scripts/test-in-electron.mjs --bail 1 test/watch-workflow-attempts.test.ts test/daemon-pull-request.test.ts -t H6" --out <scratch>/watch --replace 'withAttempts(among.read, before)' 'among.read' --replace 'const pullRequest = withAttempts({ ...judged, ...commentsCarried(stored, read.url) }, stored);' 'const pullRequest = { ...judged, ...commentsCarried(stored, read.url) };' --replace 'marksUnsent: _____________, attempts: ______________, ...kept }' 'marksUnsent: _____________, ...kept }'
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (16.2s)
```

```
agentic mutate src/daemon/merged-meanwhile.ts --tests "node scripts/test-in-electron.mjs --bail 1 test/chain-merged-meanwhile.test.ts test/chain-merged-by-hand.test.ts" --out <scratch>/m-mm --replace 'this.uses.runs.reader(cli, workItemId).atMerge(await viewPullRequest(cli, stored.url, (base) => baseTestRunner(held.item, base)))' 'viewPullRequest(cli, stored.url, (base) => baseTestRunner(held.item, base))' --replace 'this.uses.runs.reader(cli, id).atMerge(await viewPullRequest(cli, url, (base) => baseTestRunner(held.item, base)))' 'viewPullRequest(cli, url, (base) => baseTestRunner(held.item, base))'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (127.4s)
```

```
agentic mutate src/daemon/archived-pull-request.ts --tests "node scripts/test-in-electron.mjs --bail 1 test/archived-pull-request.test.ts" --out <scratch>/archived --replace 'await this.uses.runs.reader(cli, held.item.id).atMerge(await viewPullRequest(cli, url, (base) => baseTestRunner(held.item, base)))' 'await viewPullRequest(cli, url, (base) => baseTestRunner(held.item, base))' --replace 'withAttempts(withFailures({ ...shown, pushed, readAt: this.uses.now(), failure: null, ...commentsCarried(stored, shown.url) }, standing), stored)' 'withFailures({ ...shown, pushed, readAt: this.uses.now(), failure: null, ...commentsCarried(stored, shown.url) }, standing)'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (10.7s)
```

```
agentic mutate src/daemon/daemon-merge-pull-request.ts --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-merge-pull-request.test.ts -t H6" --out <scratch>/press --replace 'again = await this.uses.runs.reader(cli, item.id).atMerge(fields);' 'again = fields;' --replace 'withAttempts({ ...afterRead(current), ...again, state: "merged", readAt: now(), failure: null }, current)' '{ ...afterRead(current), ...again, state: "merged", readAt: now(), failure: null }' --replace 'withAttempts({ ...afterRead(current, viewed.state === "open" && viewed.head === current.head), ...viewed, readAt: now(), failure: null }, current)' '{ ...afterRead(current, viewed.state === "open" && viewed.head === current.head), ...viewed, readAt: now(), failure: null }' --replace 'testRunner: ___, attempts: ____, ...rest' 'testRunner: ___, ...rest'
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (32.4s)
```

`PULL_REQUEST_FIELDS.attempts` of `apps/desktop/src/daemon/repositories.ts` has no case of its own: the type of that table refuses a build without it.

### What the cases drive

Cases that drive another program:

- `apps/desktop/test/watch-workflow-attempts.test.ts` "is stored and sent with GitHub's count": the first read of the store stands on the watch at rest, shown reached by `rests` in `followed`; the read after the daemon starts again on the read whose call for the runs failed, shown reached by the `holds` for `draft`; the reads of the check that runs and that passed on each stored read, shown reached by the `holds` for `checks`
- `apps/desktop/test/watch-workflow-attempts.test.ts` "is asked for once more at the read that finds the merge": the count of the calls stands on the watch at rest, shown reached by `rests` in `followed`; the read of the count on the stored merge, shown reached by the `holds` for `merged`; the last count of the calls on the daemon's `done`, which it answers after the reads that `readLists` made due
- `apps/desktop/test/daemon-merge-pull-request.test.ts` "stores how often GitHub ran a workflow again": the answers after the merge stand on the call of `gh pr merge`, shown reached by the `until` for it and held by the stand-in; the read of the count on the lists that hold the merge, shown reached by the `until` for `merged`
- `apps/desktop/test/daemon-pull-request.test.ts` "keeps the comment events of the closed pull request": the read of the count stands on the comments read stored, shown reached by the `until` for the two events
- none in `apps/desktop/test/workflow-attempts.test.ts`, `apps/desktop/test/run-checks.test.ts` and `apps/desktop/test/head-runs.test.ts`: calls in the case's own process; `apps/desktop/test/archived-pull-request.test.ts`, `apps/desktop/test/chain-merged-meanwhile.test.ts`, `apps/desktop/test/chain-merged-by-hand.test.ts` and `apps/desktop/test/chain-run.ts`: the stand-in for `gh`, which each changed case waits for through the read it calls
