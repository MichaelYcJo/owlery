# Phase 1: 1798021898-an-archived-issue-is-not-offered-again

## What this phase found

The frame held. Every `chosen` row and both handovers are built as stated, but for the three points below, each judged against `CLAUDE.md` and the frame's own scenarios.

Departures from the text of `frame/design.md` `## Rule changes`, in both editions of `docs/architecture.md`, for the framer and the proofer:

- "An archived work item counts" now reads "An archived work item whose issue the daemon knows counts". A8 leaves a work item whose archived commit is gone with no issue, so the frame's sentence was false there.
- "the row offers "Hand over" for its issue again" gained "unless another work item of the release was made from that issue", since the row counts every work item of the release.
- The manifest names the issue "or that it held none", which is H1's `null`, and an earlier build's manifest "says neither".

A gap of the frame, filled, which the proofer reads: no row bounds the read of the earlier stores, and a git that does not answer would hold the start for ever. Git has five seconds for the reads of every earlier store together, half of the ten seconds the launcher waits (`apps/desktop/src/main/daemon-client.ts#ensureDaemon`). At the limit each git still running is ended with `SIGKILL`, and a store whose read was cut has no issue until the next start, which the log says. The two editions of the document say so in one sentence. Git is also told to fetch nothing (`GIT_NO_LAZY_FETCH`), so a partial clone reaches no network at the start.

Choices taken from the rows `left to the build` of `frame/plan.md` *Alternatives considered*:

- How many earlier stores are read at once: 8, each with one git at a time.
- How the store's issue reaches the readers: the archive's subject holds each manifest in memory, with the issue read for an earlier one, and gives it by `apps/desktop/src/daemon/daemon-archive.ts#ArchiveSubject.storedIssueOf`: undefined for no store, null for a store that gives none. `apps/desktop/src/daemon/daemon-record.ts#RecordSubject.takeStoredIssue` puts it into the lists' record at the start and at the archive, `readRecord` keeps it over whatever stands at the folder's path, and `workItemsOf` of `apps/desktop/src/daemon/daemon-releases.ts` reads it.
- Whether an earlier store that gives no issue is logged: no, but for one line that counts the stores the limit cut.
- Comments that stated the old fact, rewritten in place: those `frame/design.md` *Scope* item 4 names, and those on `ReleasesSubject.takeOnIssues` and `PrerequisitesSubject.issueOf`. The comment of `Prerequisite` in `apps/desktop/src/daemon/prerequisite-hold.ts` says a work item is found by its `issue.md`, and stays: it states no exception, and a store's issue is what that file held.

A constraint found by trying: A10's merged arm holds only where the pull request was stored as merged before the daemon reads the hold. The watch follows no archived work item (`apps/desktop/src/daemon/pull-request-watch.ts#watches`), so a pull request that merges on GitHub after its work item was archived leaves the waiting build at rest, with the sentence that the work item was archived without a merged pull request. That stood before this work and is outside its *Scope*.

The files that `node apps/desktop/scripts/tests-reading.mjs` prints for the changed paths are 244, nearly the suite, so they are the broad run's. This phase ran the five test files it changed or added and fourteen others that read the archive, the lists, the releases or the whole tree.

Each new case of the daemon seen red against the code before the change, for the sentence it holds: the row and the refusal (A1, A2, A5), the store that names none (A4), the folder at the path, the restore and the delete (A3, A11, A12), and the hold (A10). `<paths>` is the changed paths under `apps/desktop/src`.

```
agentic red --from 11135898d --timeout 900 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-archived-issue.test.ts test/daemon-prerequisites.test.ts -t \"an archive removed\"'" <paths>
agentic red: red (exit 1 with the paths as 11135898d holds them, exit 0 at HEAD 33dcb7c3e; 1 of 9 paths did not stand at 11135898d, and 1 files of HEAD's were taken out; 83.4s)
```

The mutation claims follow. In each command `<run>` is `node scripts/test-in-electron.mjs`, `<daemon>` is `apps/desktop/src/daemon`, and `<breaks>` is the `--replace` pairs the sentence above the block names.

The module's own cases (A6 to A8, the branch, the limit), against ten breaks: the stored branch, the deleted paths, a kept link, the count of directories, the bound on a file's size, a link in the commit, a cut listing, the limit's signal, the names the store keeps, and a commit git cannot list. An eleventh, an object git lacks, survived there. The second block shows it red once the case of A8 read such a clone, with a break of the count the log gives.

```
agentic mutate <daemon>/archived-issue.ts --cwd apps/desktop --timeout 900 --tests "<run> test/archived-issue.test.ts --bail 1" <breaks>
agentic mutate: 11 mutants, 10 red, 1 SURVIVED, 0 with no verdict (87.8s)
```

```
agentic mutate <daemon>/archived-issue.ts --cwd apps/desktop --timeout 900 --tests "<run> test/archived-issue.test.ts --bail 1" <breaks>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (32.3s)
```

The seams of the archive: the call of the earlier stores' read, the lists' issue at the start, after an archive and after a removal in part, the null of a store that names none, the issue written into the store, and the pass over a manifest that has the field.

```
agentic mutate <daemon>/daemon-archive.ts --cwd apps/desktop --timeout 900 --tests "<run> test/daemon-archived-issue.test.ts test/daemon-archive.test.ts --bail 1" <breaks>
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (43.0s)
```

The lists' read of a record keeps the store's issue:

```
agentic mutate <daemon>/daemon-record.ts --cwd apps/desktop --timeout 900 --tests "<run> test/daemon-archived-issue.test.ts --bail 1" <breaks>
red: the cases failed against the mutation (exit 1) (11.7s)
```

The release's work items take the store's issue, and read no folder while a store stands:

```
agentic mutate <daemon>/daemon-releases.ts --cwd apps/desktop --timeout 900 --tests "<run> test/daemon-archived-issue.test.ts --bail 1" <breaks>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (15.6s)
```

The manifest's field (H1), its null, each of its three parts and its write:

```
agentic mutate <daemon>/worktree-archive.ts --cwd apps/desktop --timeout 900 --tests "<run> test/worktree-archive.test.ts --bail 1" <breaks>
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (44.0s)
```
