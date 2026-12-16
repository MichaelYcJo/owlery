# Phase 1: 1797364917-daemon-closes-a-release

## What this phase found

**The frame held for this phase, read against the tree at HEAD.** `frame/plan.md` holds no correction row. G1, G3, G5 and G12 were opened in `apps/desktop/src/daemon/releases.ts`, `prerequisite-hold.ts`, `settle.ts` and `daemon.ts` and read as the frame states them: `daemon.ts` stood at 994 lines and stands there. No `chosen` row or handover was left unkept. The real path, run on this repository's own history, read as the *Verified by* cell says: `2a02abecf` reads not settled and names 13 directories, and `dc8c64943` reads settled (`readSettledAt`, run once through a probe file removed after the run).

**The operations of `## Rule changes` are written in phase 2.** The *Delivers* cell of phase 2 takes "the operations of `## Rule changes`", and phase 1's cell takes none, so phase 1 writes no line into `docs/`. The check lines of those operations name `release-close.test.ts`, `releases.test.ts` and `settle.test.ts`, which stand from this phase.

**The names phases 2 and 3 import (row 25, left to the build).**

- `apps/desktop/src/shared/protocol-release.ts`: `ReleaseState` is `"opening" | "open" | "closing" | "closed"`; `RELEASE_STATES` lists the four; `CloseState` is `"closing" | "closed"`; `ReleaseClose` is H1's `{ pullRequest, mergeCommit, tagged, says, readAt }`; `Release` carries `close: ReleaseClose | null`.
- `apps/desktop/src/daemon/releases.ts`: `ReleaseStore#setClose(id, close, state?)` lays `close` over the fields of the close the file held, sets `closing` or `closed` where `state` is given, and answers whether the release read `open` or `closing`; it changes nothing for a release in another state, so a release that reads `closed` is final. `ReleaseChange.state` is narrowed to `"opening" | "open"`, so the opening cannot set a state of the close.
- `apps/desktop/src/daemon/settle.ts`: `readSettledAt(folder, revision)` answers `{ commit, root, since, unsettled }`, `commit` the full id, `unsettled` a list of `{ directory, why }` where `why` is the reader's reason for a directory it cannot read and null otherwise. It is synchronous (`execFileSync`, as the file's other reads are), so phase 2 calls it knowing it blocks the daemon's event loop for a few git calls.
- `apps/desktop/src/daemon/records-place.ts`: `opensWithMarker` is exported.
- `apps/desktop/src/daemon/release-close.ts`: `CloseWorkItem`, `OpenPullRequest`, `CloseFacts` and `CloseOwed`; `closeOwed(facts)`; `MergedPullRequest`; `pullRequestTitle(version)`; `closingIssues(description, repository)`, `repository` being `<owner>/<repository>`; `pullRequestBody(release, repository, merged)`; and `releaseTagOf(version)`, which answers `{ name, message }` with the name from `release-opening.ts#releaseTag`.

**Choices taken from a `left to the build` row.** Row 27, the sentences of `close.says`: `closeOwed` gives four, each naming what A2 to A4 ask. They read "No work item of this release is left that is not archived, so there is nothing to close.", "Waits for the work to merge: <issue> (<branch>) <what it holds>, ...", "Waits for the pull requests open into `<branch>` to merge or close: #<number> (<title>), ..." and "Waits for the settle of the release: <directory> [(<reason>)], ... stand on `<branch>`, and the settle removes them." The first of work, open pull requests and settle that does not hold is the one it says. The window shows the sentence as it stands, so the reader of this choice is phase 3. Rows 23, 24 and 26 are not met in this phase.

**Gaps of the frame filled.**

- H1 says a file whose release holds no `close` reads as null and leaves a `close` of another form unsaid. `releaseOf` reads a `close` that is not of H1's form as null and does not refuse the file: a refused file is set aside and every release is lost from the store, and a close is read again by the daemon at its next read. Grounds: `releases.ts` *the store keeps the file whole*, and A12. The reader is phase 2's subject, which reads a null close as one not yet read.
- H3 gives the heading `## Pull requests of the release` with a line for each merged pull request and does not say what a list with no member writes. `pullRequestBody` writes the heading only where a pull request merged, so a body never carries an empty heading. The reader is the person who reads the release's pull request.
- H4 names the tag's message `Release <version>` and the code states it once, in `releaseTagOf`; the tag's name is `releaseTag` of `release-opening.ts`, which phase 1 does not duplicate.
- H2 says a directory the reader cannot read is no settled directory. Besides a link at a work item's directory and at its `decisions.md`, `readSettledAt` reads a `threads` that is a link as one unsettled directory named `agentory/threads`, and reads a README that is a folder or a link at the commit as no records root. A git object that cannot be read throws with git's words, which A13 turns into the sentence.

**A hazard the frame does not decide: a pull request's title in the body's list.** A line `- #<number> <title>` holds the title as it stands, and a title that carries a closing keyword before a reference, such as `fix #12 crash`, may be read by GitHub as a closing line of the release's pull request itself, which G7 gives the descriptions alone to write. No run put such a title to GitHub, so `gaps.md` holds it as not verified. Phase 2's builder or the orchestrator, by a correction row of H3, decides whether the title is written as a code span.

**Departures from the frame.** None to a frame sentence. Two existing cases changed because the states they used as "a later build's" are now this build's: `test/releases.test.ts` used `closed` and `test/view-release.test.ts` used `closing`, and each now uses `paused`. The window still reads a release that reads `closing` or `closed` as one a later build kept, since the dialog's rows are phase 3's, and no code moves a release past `open` before phase 2.

**Runs, each at the commit named in `plan.md`'s Status cell.**

- `agentory/config.json` holds no `Fast checks` key, so that run was not taken.
- `pnpm run typecheck` in `apps/desktop` exited 0.
- `node scripts/test-in-electron.mjs` over the 209 files of the layers `logic`, `process`, `daemon` and `pty` that `tests-reading.mjs` printed for the phase's paths: 207 files passed and `test/chain-pull-request.test.ts` and `test/daemon-pull-request.test.ts` failed, each on a wait under the load of the run (63.5 s and 82.3 s against the layer's 60 s budget). The two files run again alone exited 0 with 53 cases passed, so the two failed in one run of two. The reading list names both because their imports reach a changed path.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` over the 54 files of the layer `app` that `tests-reading.mjs` printed: 47 files passed and 7 stayed skipped by their own variables (`role-session`, `screenshots`, `pane-session`, `editor-typed`, `launch` among them).
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/settle.test.ts`, the one file of the layers `process`, `daemon` and `pty` the phase changed: 25 cases passed.
- The screenshot run was not taken. The phase changes `apps/desktop/src/shared/protocol-release.ts`, a path the `screenshots` entry of `Check inputs` selects, but it changes no row the dialog draws, and phase 3's *Verified by* cell takes that run.

**Seen red.** Each new case of `releases.test.ts`, `settle.test.ts` and `release-close.test.ts` was shown red against `f25317a19`, the commit before the phase, with the tests of those three files; the run is at the commit `8cd5ea58f`, and four cases added after it, the one with a tag on HEAD, the one with a README that is a folder, the one open pull request and the unordered issues, were shown red by the mutants below that first survived them.

```
agentic red --from f25317a19 --tests "node apps/desktop/scripts/test-in-electron.mjs test/releases.test.ts test/settle.test.ts test/release-close.test.ts" apps/desktop/src/daemon/releases.ts apps/desktop/src/shared/protocol-release.ts apps/desktop/src/daemon/settle.ts apps/desktop/src/daemon/records-place.ts apps/desktop/src/daemon/release-close.ts
agentic red: red (exit 1 with the paths as f25317a19 holds them, exit 0 at HEAD 8cd5ea58f; 1 of 5 paths did not stand at f25317a19, and 1 files of HEAD's were taken out; 7.1s): a file HEAD holds under the paths did not stand at f25317a19, so a case that loads one fails at its import whatever the change did; read the failing line above
```

The run was red for `releases.test.ts` and `settle.test.ts` by their own cases and for `release-close.test.ts` at its import, so that file's red is the import's and its cases are shown by the mutants of `release-close.ts` below.

**Mutation.** Each batch ran in `apps/desktop` with the cases of the file that covers the unit, `--bail 1`, and the last line of each is the last mutant's.

`readSettledAt` of `apps/desktop/src/daemon/settle.ts`: the release's own directories (`before.has`), a record with no row, the `threads` link, the `decisions.md` link, the README's mode guard, the tag read from HEAD in place of the commit, a directory that is a link, a commit with no root read as one, and the commit's check, nine mutants, each red by a case of `test/settle.test.ts` under *a release's branch read as settled at a commit*. The sixth mutant, the tag read from HEAD, timed out at 300 s of waiting for the machine's slots in the batch and ran again alone with `--timeout 0`, red.

```
agentic mutate apps/desktop/src/daemon/settle.ts --cwd apps/desktop --replace 'if (before.has(directory) || (mode !== "040000" && mode !== "120000")) continue;' 'if (mode !== "040000" && mode !== "120000") continue;' --replace <8 more pairs> --tests "node scripts/test-in-electron.mjs test/settle.test.ts --bail 1" --out <scratch>/mut-settle
mutant 9: red (exit 1, 4.2s)
agentic mutate apps/desktop/src/daemon/settle.ts --cwd apps/desktop --timeout 0 --replace 'const from = newestTag(folder, commit);' 'const from = newestTag(folder);' --tests "node scripts/test-in-electron.mjs test/settle.test.ts --bail 1" --out <scratch>/mut-settle-b
red: the cases failed against the mutation (exit 1) (139.7s)
```

`ReleaseStore#setClose`, `closeOf` and `closable` of `apps/desktop/src/daemon/releases.ts`: the state `closing` as closable, the `close` read, a `tagged` that is no boolean, a pull request number of no issue, the close laid over the held one, the state move, the write, a close that is no record and a `readAt` that is no number, nine mutants, each red by a case of `test/releases.test.ts` under *the close of a release*.

```
agentic mutate apps/desktop/src/daemon/releases.ts --cwd apps/desktop --timeout 0 --replace '(entry.release.state === "open" || entry.release.state === "closing")' '(entry.release.state === "open")' --replace <8 more pairs> --tests "node scripts/test-in-electron.mjs test/releases.test.ts --bail 1" --out <scratch>/mut-releases
mutant 9: red (exit 1, 1.2s)
```

`closeOwed`, `closingIssues`, `pullRequestBody` and `releaseTagOf` of `apps/desktop/src/daemon/release-close.ts`: fifteen mutants. Two survived, a count of one open pull request read as none and a list of issues returned unsorted. The cases of *whether a release's close is owed* and *the issues a description closes* of `test/release-close.test.ts` gained one assertion each, and the two mutants ran again, red.

```
agentic mutate apps/desktop/src/daemon/release-close.ts --cwd apps/desktop --timeout 0 --replace 'const live = workItems.filter((item) => !item.archived);' 'const live = workItems;' --replace <14 more pairs> --tests "node scripts/test-in-electron.mjs test/release-close.test.ts --bail 1" --out <scratch>/mut-close
mutant 15: red (exit 1, 1.0s)
agentic mutate apps/desktop/src/daemon/release-close.ts --cwd apps/desktop --timeout 0 --replace 'if (openPullRequests.length > 0) return' 'if (openPullRequests.length > 1) return' --replace 'return [...found].sort((a, b) => a - b);' 'return [...found];' --tests "node scripts/test-in-electron.mjs test/release-close.test.ts --bail 1" --out <scratch>/mut-close-b
mutant 2: red (exit 1, 0.9s)
```

**Seams broken.** The seam the diff touches is the call of `newestTag` and `headOf` by `readSettle`, which gained the commit argument, and the call of `closeOf` by `releaseOf`, which every reader of the store reaches. The default `HEAD` of each argument was broken to `HEAD~1`. The break of `headOf` was red by *keeps a directory by the record HEAD holds where the working tree lacks the record* of `test/settle.test.ts`. The break of `newestTag` survived, and the case *takes the previous release from the newest tag reachable from HEAD, a tag on HEAD itself among them* was written, shown red after by the same break. The break of `closeOf` is the second mutant of the batch on `releases.ts`, red by *reads a release whose file holds no close*.

```
agentic mutate apps/desktop/src/daemon/settle.ts --cwd apps/desktop --timeout 0 --replace 'function headOf(folder: string, threads: string, commit = "HEAD")' 'function headOf(folder: string, threads: string, commit = "HEAD~1")' --replace 'function newestTag(folder: string, commit = "HEAD")' 'function newestTag(folder: string, commit = "HEAD~1")' --tests "node scripts/test-in-electron.mjs test/settle.test.ts --bail 1" --out <scratch>/mut-seam
mutant 2: SURVIVED (4.0s)
agentic mutate apps/desktop/src/daemon/settle.ts --cwd apps/desktop --timeout 0 --replace 'function newestTag(folder: string, commit = "HEAD")' 'function newestTag(folder: string, commit = "HEAD~1")' --tests "node scripts/test-in-electron.mjs test/settle.test.ts --bail 1" --out <scratch>/mut-seam2
red: the cases failed against the mutation (exit 1) (6.2s)
```
