# Phase 1: 1797065818-a-work-items-files-cannot-be-opened-from-its-view

## What this phase found

The frame held for this phase as it stands, with the departures and gaps below. `frame/plan.md` *Judgments of the run* holds no correction row.

**Departure: `--no-optional-locks` does not keep `git diff` from writing the index.** `frame/design.md` *Scope* item 1 says each read writes nothing to the worktree's index. On git 2.50.1 a `git --no-optional-locks diff --raw -z <commit>` run on a worktree whose index holds a file with a stale stat rewrote the index file, in six runs of a shell probe and in a case of the suite. So `file-reads.ts` runs its one `git diff` on a copy of the index (`GIT_INDEX_FILE` names a copy under a temporary folder that goes after the read), and the worktree's own index is never opened for writing by a read of this module. A split index is not read this way, because git looks for its shared part beside the index file; whether any repository of the owner sets one was not checked. Judged against `frame/design.md` *Scope* item 1 and S11. The Changes tab's reads in `diff-reads.ts` run `git diff` on the real index and state in their module comment that they write no index; that statement does not hold for them, and the phase left that code as it was (`gaps.md` *Not done*).

**Gap filled: the window's handler table needs a handler for each new answer.** `apps/desktop/src/renderer/renderer.ts#HANDLERS` is typed over every `ServerMessage` kind, so the two new answers `folder` and `worktreeFile` stopped the typecheck. The phase added two empty handlers with a comment that names phase 2 as the one that takes them. Read by: phase 2's builder, who replaces them. `renderer.ts` stands at 833 lines, past the guide of 800 and under the limit of 1,000.

**Gaps filled in the reads, each read by phase 2's tree and file and by #1083's framer:**

- A folder asked for that is ignored, or that holds a repository of its own, is listed like any other. S2 says neither opens, and that is the window's act; the daemon adds no refusal that S10 does not name. A folder with more than the bound entries is refused, which bounds `node_modules`.
- The entry `.git` is never listed. A repository inside the worktree is a folder that holds a `.git`, found by one `lstat` of each folder entry that is not ignored, so an untracked repository and a submodule are one kind, `repository`. Git lists an untracked repository as its folder, and the entry takes `added` from that line.
- A file taken out of the index and kept on disk is listed by git as deleted from the base and as untracked at once, and the entry is `modified`.
- A link is an entry of kind `link` and is never followed. A path asked as a file whose own part is a link answers the path it names. A pipe or a socket is read as no file, so a read cannot block on it.
- An unmerged path of the index, and a commit or tree that git cannot read, make `differs` null. A side held as a folder or a submodule counts as holding no file. A link and a file at one path always differ.
- `differs` compares the object hashes of the file's bytes on disk (`git hash-object --no-filters`) and of the side's blob, so a file past the bound is compared without being read into memory.
- `sideNamed` takes a commit or a tree by its whole hash only, 40 or 64 digits. The sides the daemon itself gives are whole, so a shortened hash or a name git reads as a ref is refused with the sentence `Owlery reads no side <value> to compare a file with.`
- The refusal sentences of S10 are the ones `test/file-reads.test.ts` and `test/daemon-diffs.test.ts` pin. Phase 2 shows them as they stand.
- `readFolder` takes an optional `{ listed }` bound beside the path, as `sourceFiles` takes one, so a case lists a folder past a bound of 2 without 20,001 files.

**Question Q1 is not taken in this phase.** The *Verified by* cell does not name it, and it asks for a time from a press to the rows in the page, which needs the tab phase 2 builds. A probe of the daemon's part alone read a folder of 20,000 tracked files, one in seven of them changed, three times at 93, 90 and 93 ms, from `readFolder` called in a case's process with a warm file cache. The probe's file was removed. That is a bound on what the daemon adds to the press, not the reading Q1 asks for.

**Frame statements the tree contradicts, not folded:** `frame/design.md` G4 says `renderer.ts` stands at 830 lines and the tree at the phase's close holds 833. That sentence is dated to `b6680830` and states that commit, so it needs no correction.

**What phase 2 needs from this phase.** `apps/desktop/src/shared/protocol-files.ts` holds `FolderEntry`, `FolderRead` and `WorktreeFileRead`; the two requests and the two answers stand in `protocol.ts`; `diff-request.ts#folderNamed` and `sideNamed` read what a client sent. The answers' `entries` already stand in S1's order, so the window sorts nothing.

**Suites and run.** In `apps/desktop`, executed at the commit that closed the phase:

```
node scripts/test-in-electron.mjs test/file-reads.test.ts test/daemon-diffs.test.ts
Tests  23 passed (23)
```

The files `node apps/desktop/scripts/tests-reading.mjs` prints for the phase's eleven changed paths were run in one command from `apps/desktop` with `OWLERY_BACKGROUND=1`:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs $(cat <the 158 files that command printed, with the apps/desktop/ prefix removed>)
Test Files  153 passed | 5 skipped (158)
```

The five skipped files are those whose cases a variable of their own starts, the measurements and the screenshots. Of the 158 files, 44 are of the layer `app`, 60 `daemon`, 32 `pty`, 11 `process` and 11 `logic`. The two files of the layers `process` and `daemon` that the phase adds or changes were run once slowed, and `pnpm run typecheck` ended 0:

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/file-reads.test.ts
Tests  15 passed (15)
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-diffs.test.ts
Tests  8 passed (8)
```

The file `test/diff-request.test.ts` is of the layer `logic`, and ran inside the 158. No lint is configured in `apps/desktop`. No keep file stands in the frame and the phase changed no line of one.

**Mutation runs.** The units the phase adds are `file-reads.ts`, `folderNamed` and `sideNamed` of `diff-request.ts`, and the two methods of `DiffsSubject`. `protocol-files.ts`, the two handler-table entries and the empty handlers of the window add no behaviour. First batch over `file-reads.ts` at `15fc1146f`, 22 mutants:

```
agentic mutate apps/desktop/src/daemon/file-reads.ts --replace ... (22 pairs) --tests "node scripts/test-in-electron.mjs test/file-reads.test.ts --bail=1" --cwd apps/desktop
agentic mutate: 22 mutants, 19 red, 3 SURVIVED, 0 with no verdict (42.4s)
```

The three survivors and what each became: dropping `--no-optional-locks` survived because the case's file stood in no base, so the diff never compared it (the case then put the file in the base, and the departure above followed); the guard `!rest.includes("/")` of the ignored list was an equivalent mutant, and the code was simplified until the guard no longer stood; the guard `dirents === null` of the existence check survived for want of a case with an empty folder on disk, which a case now holds. The rerun after those changes:

```
agentic mutate apps/desktop/src/daemon/file-reads.ts --replace ... (3 pairs) --tests "node scripts/test-in-electron.mjs test/file-reads.test.ts --bail=1" --cwd apps/desktop
agentic mutate: 3 mutants, 1 red, 2 SURVIVED, 0 with no verdict (8.9s)
```

Of those two survivors, one was the `--no-optional-locks` flag, which does nothing for `git diff` and was replaced by the index copy, and the other the equivalent guard that the simplification removed. After the index copy, over its three lines:

```
agentic mutate apps/desktop/src/daemon/file-reads.ts --replace ... (3 pairs) --tests "node scripts/test-in-electron.mjs test/file-reads.test.ts --bail=1" --cwd apps/desktop
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (7.3s)
```

The other units, at `bcef83269`:

```
agentic mutate apps/desktop/src/daemon/diff-request.ts --replace ... (6 pairs) --tests "node scripts/test-in-electron.mjs test/diff-request.test.ts --bail=1" --cwd apps/desktop
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (5.3s)
agentic mutate apps/desktop/src/daemon/daemon-diffs.ts --replace ... (3 pairs) --tests "node scripts/test-in-electron.mjs test/daemon-diffs.test.ts --bail=1" --cwd apps/desktop
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (11.0s)
agentic mutate apps/desktop/src/daemon/daemon-diffs.ts --replace 'this.reading.add(answered);' '' --tests "node scripts/test-in-electron.mjs test/daemon-diffs.test.ts --bail=1 --testNamePattern=waits.at.its.close.for.a.read.of.a.folder" --cwd apps/desktop
red: the cases failed against the mutation (exit 1) (3.9s)
```

The first batch ran before the index copy and the `ignoredPaths` simplification, so its 19 red mutants were not rerun against the code that stands. The mutants of the code those two changes left alone stay as that batch read them.
