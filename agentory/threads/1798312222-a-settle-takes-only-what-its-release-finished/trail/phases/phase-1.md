# Phase 1: 1798312222-a-settle-takes-only-what-its-release-finished

## What this phase found

### What phase 3 reads

`apps/desktop/src/daemon/earlier-releases.ts` exports:

- `earlierReleases(folder: string, commit = "HEAD"): EarlierReleases`, synchronous, which throws with git's words. `EarlierReleases` is `{ since: string | null; trees: string[] }`: `since` is the tag's name, and `trees` the full ids of the commits whose trees H1 names, the shared commits first and then the earlier releases' own, each once. Both are empty of a release together: `since` null and `trees` `[]`.
- `heldIn(folder: string, trees: readonly string[], threads: string): Set<string>`, the paths from the repository's top, such as `agentory/threads/<id>`, that one of the trees holds under `threads`. It answers for all the trees together, so H4's "every tree of H1 that holds it" needs a call for each tree or a read of its own.

`settle.ts#CommitReading` holds `earlier`, those trees, beside `since`, so a reader of `readCommit` asks git for them no second time. `readCommit` with `released` false and `readSettle` are the two places that leave a shipped directory out by `heldIn`. H4 changes both.

`apps/desktop/test/shipped-release.ts` builds the histories: `secondRelease(repo, how)`, whose first release keeps `1-kept`, and `ship(repo, how, from, into, tag)`.

### Departures and gaps filled

- **The case that ends "(A12)" is kept with another pattern.** S6 says it passes as at the base. Its stand-in refused `describe --tags `, a call the removed reader made, so the pattern names the new read of the tags, `tag --no-column `. Judged against S6: its fact is that the daemon starts no settle and keeps its hold where that read fails.
- **The settler's order of directories is bounded by every tree of H1, a gap of the frame.** The base read the commits since the one newest tag. H1 gives several commits, so `release-settle-judgment-git.ts#mergeOrder` leaves out what any of them holds. The settler's prompt reads the result, and S13 changes the order again for a directory an earlier release shipped.
- **"The highest version" is git's own order of versions, a gap of the frame.** A tag that goes on with a hyphen, such as `v1.0.0-rc.1`, stands before `v1.0.0`. The name reaches the printed line and `since`, and decides no directory.
- **`docs/architecture.md`, the rule that opens "Before the removal, the settle of a release", points to the rule that opens "Once every work item of a release" for how the earlier releases are read**, so the reading is stated once in each edition.

### The runs

The listing of `apps/desktop/scripts/tests-reading.mjs` for the phase's paths names files of every layer. Those of the layers logic, process, daemon and pty ran in one command at `2d40721bc`. One case failed: `test/chain-gate-leftovers.test.ts`, "are named in the record of a run that passed, directly above its run block", at `AssertionError: expected '# Broad gate: 1795388700-cleared-work…' to match`. The record cuts a command it names at a length, and the case names its folder in one, so it fails under a `TMPDIR` with a long path, as the scratch folder's was. It failed there alone too, and the file passed with `TMPDIR` unset. A later phase gives its runs a short one.

### The cases shown able to fail

The new cases of `settle.test.ts` and `release-settle-judgment-git.test.ts`, and the daemon's case that opens "hands the settler the work of the release alone", seen red on the code before the change. Each command ran in `apps/desktop`. The daemon's case failed on `1-a` and `2-b`, the earlier release's directories, standing in the settler's prompt.

```
agentic red --from eb14653ca --tests "node scripts/test-in-electron.mjs test/settle.test.ts test/release-settle-judgment-git.test.ts --testNamePattern=1744" --timeout 0 src/daemon/settle.ts src/daemon/release-settle-judgment-git.ts src/daemon/earlier-releases.ts
agentic red: red (exit 1 with the paths as eb14653ca holds them, exit 0 at HEAD 2d40721bc; 1 of 3 paths did not stand at eb14653ca, and 1 files of HEAD's were taken out; 22.2s)
```

```
agentic red --from eb14653ca --tests "node scripts/test-in-electron.mjs test/daemon-release-settle-judgment.test.ts --testNamePattern='hands the settler the work'" --timeout 0 src/daemon/settle.ts src/daemon/release-settle-judgment-git.ts src/daemon/earlier-releases.ts
agentic red: red (exit 1 with the paths as eb14653ca holds them, exit 0 at HEAD 2d40721bc; 1 of 3 paths did not stand at eb14653ca, and 1 files of HEAD's were taken out; 16.5s)
```

The breaks of `earlier-releases.ts`: the shared commits' trees or the tags' own left out, a tag on the commit not read, a tag past the commit read, one such tag counted as holding a shared commit, one holder taken for the newest, no shared commit read as a failure, the order of versions, the hyphen's order, and a person's columns.

```
agentic mutate src/daemon/earlier-releases.ts --replace 'new Set([...shared, ...last])' 'new Set(last)' --replace 'new Set([...shared, ...last])' 'new Set(shared)' --replace '...tags("--points-at", commit)]' ']' --replace 'tags("--no-contains", commit)' 'tags()' --replace '.filter((name) => read.has(name))' '' --replace 'named(holding)' 'named(holding.slice(0, 1))' --replace '...named([...read])], true)' '...named([...read])])' --replace '"--sort=version:refname", ' '' --replace '"-c", "versionsort.suffix=-", ' '' --replace '"--no-column", ' '' --tests "node scripts/test-in-electron.mjs test/settle.test.ts --bail=1 --testNamePattern=1744" --timeout 0
agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (102.2s)
```

The last of them failed there in the case on git's refusals, whose stand-in names that flag, so it ran again under the case of the columns alone:

```
agentic mutate src/daemon/earlier-releases.ts --replace '"--no-column", ' '' --tests "node scripts/test-in-electron.mjs test/settle.test.ts --bail=1 --testNamePattern='another line shipped'" --timeout 0
red: the cases failed against the mutation (exit 1) (5.9s)
```

The seams: `settle.ts#readCommit` and `settle.ts#readSettle` with no earlier release read, under the case that opens "reads a second release on one branch", and `release-settle-judgment-git.ts` with its order unbounded and with every directory read as the release's, under its two new cases.

```
agentic mutate src/daemon/settle.ts --replace 'released ? [] : trees' '[]' --replace 'since === undefined ? earlierReleases(folder) :' 'since === undefined ? { since: null, trees: [] } :' --tests "node scripts/test-in-electron.mjs test/settle.test.ts --bail=1 --testNamePattern='second release on one branch'" --timeout 0
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (10.5s)
```

```
agentic mutate src/daemon/release-settle-judgment-git.ts --replace ', ...earlier.map((held) => `^${held}`)' '' --replace 'readCommit(folder, revision, false)' 'readCommit(folder, revision)' --tests "node scripts/test-in-electron.mjs test/release-settle-judgment-git.test.ts --bail=1 --testNamePattern=1744" --timeout 0
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (17.4s)
```

Cases that drive another program:

- `apps/desktop/test/daemon-release-settle-judgment.test.ts` "hands the settler the work of the release alone": the reads of the adapter's starts and of the prompt stand on the settler's session having begun and the settle's pull request being open, shown reached by `run.release`, which waits under the suite's bound for the close's sentence that names that pull request
- `apps/desktop/test/daemon-release-settle.test.ts` "says git's words, keeps the hold and starts no settle while git refuses": the reads after `answers()` stand on a later read of the close with git answering, shown reached by `run.release` waiting for the sentence that names #85, and the earlier ones by `run.release` waiting for `fatal: refused` and by `readsMore`
- none in `apps/desktop/test/settle.test.ts`, `apps/desktop/test/release-settle-judgment-git.test.ts`, `apps/desktop/test/shipped-release.ts`: git run to its end by the case or by the function it calls
