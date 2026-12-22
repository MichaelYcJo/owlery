# Phase 2: 1797934796-a-delegated-merge-waits-while-its-release-closes

## What this phase found

### Departures from the frame

- **Four sentences of `docs/` differ from the text of `frame/design.md` *Rule changes*, in both editions, because the code or a neighbouring sentence contradicts that text.** Each was judged against the code at HEAD.
  - `docs/architecture.md`, the rule that opens "While a release closes": the hold is asked for after the conditions judged without the merge's own reads of GitHub, in the merge's turn, and right before the merge. The frame's text said that it comes after every condition of the work item, and the reviews, the merge method, the base's tip and the workflow runs come after it (*Scope* item 4, `chain/pull-request.ts#mergeOwed`).
  - The same rule: the settle's closed pull request lifts the hold unless the close needs nothing of that settle and goes on (H1 as the frame now stands, A6b).
  - `docs/architecture.md`, the rule on the milestone's issues: the refusal's reason now says that the issue's work would wait for the tag, or would hold the close where the person kept its merge. The frame's text said that the work ships in no release its milestone names, which does not hold for work whose merge the person kept.
  - `docs/aicd.md`: "The release's pull request waits the same way" now says "waits for a request for changes the same way", since the sentence the frame adds stands right before it and speaks of another wait.

### Gaps of the frame filled

- **A settle's closed pull request lifts the hold at the end of the read, and only where the close does not go on past it** (`release-hold.ts#liftsHold`). H1 has the read write `null` where it finds that pull request closed, and a number where the close goes on. Written in that order in one read, a hold that stands would end, have the watch read the waiting pull requests, and begin again with a new number at each read. The read now writes one of the two. Judged against H1, "once and kept while it stands".
- **A release that reads `closing` keeps its hold where the settle's pull request reads closed at a tip that needs nothing of that settle, and something else holds the close**, as a pull request nobody gave Owlery to merge. H1 does not name this. The close went on past such a settle before, or does so at its next owed read, and A6b says the freeze runs to the tag. A release that reads `open` there still has its hold lifted, by the words of H1.
- **Closing the settle's pull request does not stop the close where the close needs nothing of that settle.** The held work item's sentence (`release-hold.ts#holdSays`) still offers it as a way out. The person's own merge and the closing of the release's pull request hold as ways out there. The sentence was left as phase 1 wrote it, since H1 now decides the behaviour and A7 the sentence. The framer may want one of the two changed.
- **What the hold keeps back is told by the work item's stored route, as H2 says, and the watch also reads the routing its branch commits.** A work item whose stored route gives Owlery the merge and whose committed routing keeps it with the person is left out by the close and never merged by the watch.
- **A take-on is judged once, at the press.** A hold that begins while the take-on reads GitHub does not refuse it, as a release that moves to `closing` meanwhile did not before.

### Choices taken from a `left to the build` row

- **The take-on's refusal** names the release, says that it is closing and holds the merges into its branch until its tag stands, and tells the person to move the issue to the milestone of a later release (`release-take-on.ts#takeOnRefusal`). It is judged after the release's state and before its repository and the issues.
- **Other places that state what this work changes**: the comments of `daemon-release-close.ts`, `daemon-release-settle.ts`, `daemon-release-number.ts` and `release-close.ts` under `apps/desktop/src/daemon/`, which now say that the facts they read leave out what the hold keeps back.

### For phase 3

- `releaseHold` of the stored pull request is as phase 1 left it, and nothing in `src/shared/` or `src/renderer/` changed here. `docs/architecture.md` and `docs/aicd.md` now say that the work item's line names the release, which phase 3 makes true.
- A work item with no pull request yet, or with a closed one, is left out by the close too, and carries no `releaseHold`, since the watch reads only an open pull request.
- An open pull request of a delegated work item that the daemon has not found yet holds the close until the look stores it (`pull-request-find.ts`), since H2 matches by the stored number.
- For the scene of the screenshot run: a release read `closing` with no `close.holdsSince` holds, and one read `open` only with a number. `test/held-release.ts` writes the first.
- `apps/desktop/test/daemon-release-hold.test.ts` has a second helper, `beside`, whose daemon settles, merges and tags a release beside one held work item.

### Cases shown red

Each command ran in `apps/desktop`. A `\n` in a replaced text stands for the line break typed there, and `<scratch>` for this phase's scratch directory. A case named with `:<line>` stands at that line at the commit before this record's.

What the close leaves out and when the settle's closed pull request lifts the hold, seen red:

```
agentic mutate src/daemon/release-hold.ts --replace 'holds(release) && mergesInto(release.branch, false, personMerges, release.defaultBranch)' 'mergesInto(release.branch, false, personMerges, release.defaultBranch)' --replace 'holds(release) && mergesInto(release.branch, false, personMerges, release.defaultBranch)' 'holds(release)' --replace 'repository.id === release.repositoryId && item.archivedAt' 'item.archivedAt' --replace 'item.archivedAt === null && ' '' --replace 'item.pullRequest?.state !== "merged" && ' '' --replace 'ofRelease(item.baseBranch, release.branch) && ' '' --replace ' && mergeChosen(item))' ')' --replace '[pullRequest.number]' '[]' --replace 'new Set(held.map(({ id }) => id))' 'new Set()' --replace 'return !owed && !(state === "closing" && settled);' 'return !(state === "closing" && settled);' --replace 'return !owed && !(state === "closing" && settled);' 'return !owed;' --replace 'state === "closing" && settled' 'settled' --tests "node scripts/test-in-electron.mjs test/release-hold.test.ts"
agentic mutate: 12 mutants, 12 red, 0 SURVIVED, 0 with no verdict (11.2s)
```

The take-on's refusal, seen red:

```
agentic mutate src/daemon/release-take-on.ts --replace 'facts.closes && holds(release)' 'holds(release)' --replace 'facts.closes && holds(release)' 'false' --tests "node scripts/test-in-electron.mjs test/release-take-on.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.6s)
```

The seams of the close's read, `daemon-release-close.ts#ReleaseCloseSubject.openClose` with `heldBack`, `liftsHold` and the store of the hold, seen red:

```
agentic mutate src/daemon/daemon-release-close.ts --replace 'pulls.open.filter(({ number }) => !held.pullRequests.has(number))' 'pulls.open' --replace '.filter(({ item }) => !held.workItems.has(item.id))' '' --replace '    if (owed.owed) this.hold(release.id, "begins");' '    if (owed.owed && !settleClosed) this.hold(release.id, "begins");' --replace 'settled: unsettled.length === 0 && !versionSettles(version)' 'settled: false' --replace 'if (settleClosed && liftsHold(' 'if (!settleClosed && liftsHold(' --replace '      this.settleStopped.add(release.id);\n      this.hold(release.id, "lifts");' '      this.hold(release.id, "lifts");' --timeout 900 --out "<scratch>/mut-close" --tests "node scripts/test-in-electron.mjs test/daemon-release-settle.test.ts:187 test/daemon-release-settle.test.ts:233 test/daemon-release-settle.test.ts:253 test/daemon-release-settle.test.ts:264 test/daemon-release-settle.test.ts:288 --bail 1"
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (116.1s)
```

The two cases of `daemon-release-hold.test.ts` that open "settles, merges and tags" and "holds from the release's own pull request on", seen red. The first mutant fails both and the second the second:

```
agentic mutate src/daemon/daemon-release-close.ts --replace 'pulls.open.filter(({ number }) => !held.pullRequests.has(number))' 'pulls.open' --replace '    if (owed.owed) this.hold(release.id, "begins");' '    if (owed.owed && !settleClosed) this.hold(release.id, "begins");' --timeout 900 --out "<scratch>/mut-hold" --tests "node scripts/test-in-electron.mjs test/daemon-release-hold.test.ts:221 test/daemon-release-hold.test.ts:240"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (95.5s)
```

The seam `daemon-wiring-pull-request.ts#wirePullRequest`, which hands the close the branches the person merges, seen red. A run of one mutant prints its result first and the cases' output after it, so the second line is that result:

```
agentic mutate src/daemon/daemon-wiring-pull-request.ts --replace 'personMergesOf: (folder) => parts.repositories.personMergesOf(folder)' 'personMergesOf: () => ["**"]' --timeout 900 --tests "node scripts/test-in-electron.mjs test/daemon-release-settle.test.ts:288"
red: the cases failed against the mutation (exit 1) (5.5s)
```

The seam `daemon-releases.ts#ReleasesSubject.takeOnIssues`, which tells the refusal whether the daemon runs a close, seen red:

```
agentic mutate src/daemon/daemon-releases.ts --replace 'closes: this.options.releaseClose === true' 'closes: false' --timeout 900 --tests "node scripts/test-in-electron.mjs test/daemon-releases.test.ts:653"
red: the cases failed against the mutation (exit 1) (3.6s)
```

No case tells `settle === null && owed.owed` in `openClose` from `owed.owed` alone: none reads a settle that keeps a sentence at a tip whose close is owed. The number's reading takes the same two lists as the settle and the close, and no case runs it beside held work.

### Runs of the suite

The files of the layers `logic`, `process`, `daemon` and `pty` that `node apps/desktop/scripts/tests-reading.mjs` names for the change ran at 0e1761993 in two calls of `node scripts/test-in-electron.mjs <files>`, beside other work on the machine:

```
      Tests  1 failed | 1789 passed (1790)
      Tests  1282 passed | 1 skipped (1283)
```

The one failure is the case of `chain-gate.test.ts` that opens "keeps what first stopped a command as what ended it". Its sentence named one process `(sleep)` as left running after the gate's kill. This work changes no code that file's gate runs. `node scripts/test-in-electron.mjs test/chain-gate.test.ts` at 3dc79daab:

```
      Tests  26 passed (26)
```

3dc79daab changes sentences of `docs/architecture.md` in both editions and one docstring. There the test files this phase changed ran again, with those its *Verified by* cell names, the readers of the changed documents, `citations.test.ts`, `file-sizes.test.ts`, `limits.test.ts` and `waits-calls.test.ts`:

```
      Tests  290 passed (290)
```

`OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-release-hold.test.ts test/daemon-release-settle.test.ts test/daemon-releases.test.ts` at 3dc79daab:

```
      Tests  56 passed (56)
```

`pnpm run typecheck` in `apps/desktop` and `node scripts/documents-check.mjs` at the top exited 0 at 3dc79daab.

`daemon-release-settle.test.ts` stood past its layer's budget of 60 s in the wide run, at 68.7 s, and within it in the run of 290 cases. This phase added one case to it, which took 7.5 s in a loaded run. It shows that the settle, the close and the merge read the same lists without the held work, and that the work a person kept still stops them, and only a daemon with a settle and a stand-in for `gh` runs those together.
