# Phase 1: 1797934796-a-delegated-merge-waits-while-its-release-closes

## What this phase found

### Gaps of the frame filled

- **A read of a pull request that failed keeps `releaseHold` with `held`.** H3 says each other read that stores drops the field. A read that failed stores what the last read gave, `held` among it, so the two fields stay together. Judged against `frame/design.md` H3.
- **Which of the two closed pull requests lifted the hold is kept in memory, and not in `releases.json`.** H1 gives the store one field, and `null` does not say which. `settleStopped` of `apps/desktop/src/daemon/daemon-release-close.ts` names the releases the settle's closed pull request lifted. It keeps the hold of a `closing` release lifted after the branch moved past that tip, so the other work that waits can merge (A6). A daemon that starts again does not have it. It reads the settle's pull request for the tip as it then stands, keeps the hold lifted where that one is closed, and begins the hold again otherwise. So a restart after the branch moved holds the work that still waits again. A second field in the store would close this, and H1 names one.
- **A `closing` release whose hold was lifted begins it again at a read that owes the close again.** That is the read before Owlery's merge of the release's pull request and, with the settle setting on, the one before the person's. Judged against H1, "and otherwise before the release's pull request is opened or taken".
- **Where the settle's pull request for the tip is closed and the close waits for nothing that settle would do, the close goes on to the release's pull request with no hold.** H1 says that no number is written while that pull request reads closed for the tip, so this follows its words. It arises where the only thing a settle owed was a settler's rewrite of a memo. The framer may want the hold there.

### Choices taken from a `left to the build` row

- **The sentence.** `apps/desktop/src/daemon/release-hold.ts#holdSays` holds two texts. The second stands once the close read the release's pull request merged, names the missing tag, and does not offer to close a pull request (A8).
- **How the end of the hold reaches the watch.** `ReleaseCloseUses.holdEnded` calls `daemon-pull-request.ts#PullRequestSubject.readBase`, which makes due now each followed pull request of the repository that owes a merge into the branch, and arranges the watch's next turn.
- **The order of a cause A1 to A15 do not name.** The hold is judged in `chain/pull-request.ts#mergeOwed` before the watch looks up whether it already asked this merge at the same head and checks. So a merge GitHub refused shows the release's sentence during the close and GitHub's words again after it.
- **Other places that state what this work changes.** The comments of `apps/desktop/src/daemon/daemon-merge-pull-request.ts`, `daemon-pull-request.ts`, `daemon-release-close.ts`, `daemon-release-settle.ts`, `pull-request-watch.ts`, `chain/pull-request.ts`, `github.ts` and `releases.ts` were changed.

### For phase 2

- H2 goes into `apps/desktop/src/daemon/release-hold.ts`. The work items and the pull requests every reading of the close starts from are read once in `daemon-release-close.ts#ReleaseCloseSubject.openClose`, which hands them to the number, the settle and `closeOwed`.
- `openClose` now computes `closeOwed` before it returns for the person's merge, because the hold may begin there.
- Until H2 stands, a held pull request that is open stops the close with "Waits for the pull requests open into".
- `apps/desktop/test/daemon-release-hold.test.ts` runs two work items and a close on a bare remote, and is where A2 whole and A4 fit. Its release is stored `closing`, since an `open` one would wait for those two. `apps/desktop/test/held-release.ts` writes that release.
- `apps/desktop/test/release-settle-world.ts` now answers `closed-<number>` in `pr view`, and its `holds()` gives `holdsSince` as each list carried it.
- A work item can be read twice at a daemon's start, since a client's hello makes each pull request due. A case that waits for a sentence can then pass on the second read, so the A10 case reads every list the client was sent.

### Cases shown red

Each command ran in `apps/desktop`, with `--out` naming a folder of the scratch directory, left out here. A `\n` in a replaced text stands for the line break typed there. Where a file is named with `:<line>`, the line is that of the describe or the case at the commit the command ran on.

Every rule of `release-hold.ts`, `mergeOwed`'s arm, the watch's answer and the two stores, seen red:

```
agentic mutate src/daemon/release-hold.ts --replace 'return close?.holdsSince !== null;' 'return typeof close?.holdsSince === "number";' --replace '(state === "opening" || state === "open") && typeof' '(state === "opening" || state === "open" || state === "paused") && typeof' --replace 'state === "open") && typeof close?.holdsSince === "number"' 'state === "open") && close?.holdsSince !== null' --replace '  if (!closes) return null;\n' '' --replace 'release.repositoryId === repositoryId && ' '' --replace ' && release.branch === base && holds(release)' ' && holds(release)' --replace 'one.openedAt - other.openedAt || ' '' --replace ' || one.id - other.id' '' --replace '(close?.mergeCommit ?? null) !== null' 'false' --replace 'if (found?.state === "closed") return "lifts";' '' --replace ' && found?.state === "open" && version' ' && version' --replace ' && version.is !== "refused"' '' --replace 'step.does === "judge" || ' '' --tests "node scripts/test-in-electron.mjs test/release-hold.test.ts"
agentic mutate: 13 mutants, 13 red, 0 SURVIVED, 0 with no verdict (31.9s)
```

```
agentic mutate src/daemon/chain/pull-request.ts --replace '  if (given.releaseHold !== null) return { owed: false, why: given.releaseHold.says, release: given.releaseHold.release };\n' '' --replace 'why: given.releaseHold.says, release: given.releaseHold.release }' 'why: given.releaseHold.says }' --tests "node scripts/test-in-electron.mjs test/pull-request-owed.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.5s)
```

```
agentic mutate src/daemon/github.ts --replace '...(typeof releaseHold === "string" ? { releaseHold } : {}), ' '' --replace '...(typeof releaseHold === "string" ? { releaseHold } : {}), ' '...(releaseHold === undefined ? {} : { releaseHold }), ' --tests "node scripts/test-in-electron.mjs test/repositories.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.7s)
```

```
agentic mutate src/daemon/releases.ts --replace '...(holdsSince === null || typeof holdsSince === "number" ? { holdsSince } : {})' '' --replace 'holdsSince === null || typeof holdsSince === "number"' 'holdsSince !== undefined' --replace 'holdsSince === null || typeof holdsSince === "number"' 'typeof holdsSince === "number"' --tests "node scripts/test-in-electron.mjs test/releases.test.ts"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (5.3s)
```

A run of one mutant prints the mutant's result first and the cases' output after it, so the second line of each block below that names one mutant is that result. The watch's answer, seen red:

```
agentic mutate src/daemon/pull-request-watch.ts --replace '{ release: owed.release }' '{}' --tests "node scripts/test-in-electron.mjs test/pull-request-watch.test.ts"
red: the cases failed against the mutation (exit 1) (2.5s)
```

The watch's three judgments of the hold and the fields it stores, seen red. The second mutant survived here, the A10 case was then changed, and the block after this one shows it red:

```
agentic mutate src/daemon/daemon-pull-request.ts --replace 'owed = mergeOwed({ ...given, releaseHold: releaseHold(), reads: null });' 'owed = mergeOwed({ ...given, releaseHold: null, reads: null });' --replace 'const owing = mergeOwed({ ...given, releaseHold: releaseHold(), reads });' 'const owing = mergeOwed({ ...given, releaseHold: null, reads });' --replace '      if (hold !== null) return { ...read, held: hold.says, releaseHold: hold.release };\n' '' --replace '...(asked.release === undefined ? {} : { releaseHold: asked.release })' '' --replace '...(owing.release === undefined ? {} : { releaseHold: owing.release })' '' --replace 'held: hold.says, releaseHold: hold.release }' 'held: hold.says }' --replace 'releaseHold: ________, ' '' --timeout 900 --tests "node scripts/test-in-electron.mjs test/watch-merge.test.ts:489"
agentic mutate: 7 mutants, 6 red, 1 SURVIVED, 0 with no verdict (848.7s)
```

```
agentic mutate src/daemon/daemon-pull-request.ts --replace 'const owing = mergeOwed({ ...given, releaseHold: releaseHold(), reads });' 'const owing = mergeOwed({ ...given, releaseHold: null, reads });' --tests "node scripts/test-in-electron.mjs test/watch-merge.test.ts:<the A10 case>"
red: the cases failed against the mutation (exit 1) (7.9s)
```

The press, whose first mutant survived until a case was added for it, seen red:

```
agentic mutate src/daemon/daemon-merge-pull-request.ts --replace 'function withoutHeld({ held: _, changesHold: _changes, releaseHold: _release, ' 'function withoutHeld({ held: _, changesHold: _changes, ' --replace 'function afterRead({ held: _, changesHold: _changes, releaseHold: _release, ' 'function afterRead({ held: _, changesHold: _changes, ' --timeout 900 --tests "node scripts/test-in-electron.mjs test/watch-merge.test.ts:489"
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (28.1s)
```

```
agentic mutate src/daemon/daemon-merge-pull-request.ts --replace 'function withoutHeld({ held: _, changesHold: _changes, releaseHold: _release, ' 'function withoutHeld({ held: _, changesHold: _changes, ' --tests "node scripts/test-in-electron.mjs test/watch-merge.test.ts:<the press's case under #1739>"
red: the cases failed against the mutation (exit 1) (8.3s)
```

The seams between the close, the settle and the watch, seen red:

```
agentic mutate src/daemon/daemon-wiring-pull-request.ts --replace 'closes: options.releaseClose === true' 'closes: true' --replace 'parts.pullRequest.readBase(repositoryId, branch)' '{ void repositoryId; void branch; }' --timeout 900 --tests "node scripts/test-in-electron.mjs test/watch-merge.test.ts:489 test/daemon-release-hold.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (116.9s)
```

```
agentic mutate src/daemon/daemon-pull-request.ts --replace 'this.pullRequestDue.set(item.id, now);' 'void now;' --timeout 900 --tests "node scripts/test-in-electron.mjs test/daemon-release-hold.test.ts"
red: the cases failed against the mutation (exit 1) (93.8s)
```

```
agentic mutate src/daemon/daemon-release-settle.ts --replace '  if (move !== null) reach.hold(move);\n' '' --replace '  if (viewed.state === "closed") hold("lifts");\n' '' --timeout 900 --tests "node scripts/test-in-electron.mjs test/daemon-release-settle.test.ts:54 test/daemon-release-settle.test.ts:187 test/daemon-release-settle.test.ts:207 test/daemon-release-settle.test.ts:233 test/daemon-release-settle.test.ts:244"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (77.3s)
```

The close, seen red. The fourth and the sixth mutant survived in the first block. The two blocks after the next one show them red, the fourth in a case the first command did not run and the sixth in a case added for it:

```
agentic mutate src/daemon/daemon-release-close.ts --replace '    if (owed.owed && !settleClosed) this.hold(release.id, "begins");\n' '' --replace 'if (owed.owed && !settleClosed) this.hold' 'if (owed.owed) this.hold' --replace 'closeSays.closed(stored.number), holdsSince: null }' 'closeSays.closed(stored.number) }' --replace '      if (release.close?.holdsSince === null && !this.settleStopped.has(release.id)) await this.reopened(release, reach);\n' '' --replace 'if (settle?.state === "closed") {' 'if (settle === undefined) {' --replace ' && !this.settleStopped.has(release.id)) await' ') await' --replace 'if (typeof this.uses.releases.release(id)?.close?.holdsSince !== "number") this.keep' 'this.keep' --timeout 900 --tests "node scripts/test-in-electron.mjs test/daemon-release-close.test.ts:260 test/daemon-release-close.test.ts:360 test/daemon-release-close.test.ts:648 test/daemon-release-settle.test.ts:54 test/daemon-release-settle.test.ts:187 test/daemon-release-settle.test.ts:207 test/daemon-release-settle.test.ts:233 test/daemon-release-settle.test.ts:244"
agentic mutate: 7 mutants, 5 red, 2 SURVIVED, 0 with no verdict (59.9s)
```

```
agentic mutate src/daemon/daemon-release-close.ts --replace '!holds({ state: state ?? before.state, close })) this.uses' '!holds({ state: before.state, close })) this.uses' --replace 'if (holds(before) && !holds({' 'if (!holds({' --timeout 900 --tests "node scripts/test-in-electron.mjs test/daemon-release-hold.test.ts test/daemon-release-close.test.ts:648"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (58.8s)
```

```
agentic mutate src/daemon/daemon-release-close.ts --replace '      if (release.close?.holdsSince === null && !this.settleStopped.has(release.id)) await this.reopened(release, reach);\n' '' --tests "node scripts/test-in-electron.mjs test/watch-merge.test.ts:<the A10 case>"
red: the cases failed against the mutation (exit 1) (37.7s)
```

```
agentic mutate src/daemon/daemon-release-close.ts --replace ' && !this.settleStopped.has(release.id)) await' ') await' --tests "node scripts/test-in-electron.mjs test/daemon-release-settle.test.ts:233"
red: the cases failed against the mutation (exit 1) (5.9s)
```

The daemon case of A1, A6 and A9, seen red with no release holding:

```
agentic mutate src/daemon/release-hold.ts --replace '  if (!closes) return null;' '  if (closes || !closes) return null;' --timeout 900 --tests "node scripts/test-in-electron.mjs test/daemon-release-hold.test.ts:126"
red: the cases failed against the mutation (exit 1) (295.2s)
```

No case shows that `readBase` leaves alone the pull requests of another repository or another base. Without those two filters it reads such a pull request sooner than its interval, and what its merge waits for does not change.

### Runs of the suite

The files of the layers `logic`, `process`, `daemon` and `pty` that `node apps/desktop/scripts/tests-reading.mjs` names for the change, 281 of them, ran at c70f2eb14 with `node scripts/test-in-electron.mjs <files>`:

```
 Test Files  280 passed | 1 skipped (281)
      Tests  3726 passed | 1 skipped (3727)
```

The commits after it change cases and helpers alone. The test files the change holds ran again at bc121dc47, with `citations.test.ts`, `file-sizes.test.ts`, `limits.test.ts` and `waits-calls.test.ts`:

```
 Test Files  13 passed (13)
      Tests  252 passed (252)
```

The four files of the layer `daemon` whose cases changed ran slowed there, with `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/watch-merge.test.ts test/daemon-release-hold.test.ts test/daemon-release-close.test.ts test/daemon-release-settle.test.ts`:

```
      Tests  71 passed (71)
```

c3269ef85 then changed the second case of `daemon-release-hold.test.ts`, whose file ran there alone, and once more slowed, each run with this line:

```
      Tests  2 passed (2)
```

`pnpm run typecheck` in `apps/desktop` exited 0 at c3269ef85.

`watch-merge.test.ts` took 43.7 s beside other runs, before its last two cases were added, against its layer's budget of 60 s. Its cases for this work need a daemon, since they show at which read of GitHub the hold keeps the merge back.

`node apps/desktop/scripts/case-candidates.mjs --new` pairs one case with another: the press whose read after the merge failed, under #1739, with the one of #1342 in `daemon-merge-pull-request.test.ts`. The mutant above that keeps `releaseHold` there is red in the new one.
