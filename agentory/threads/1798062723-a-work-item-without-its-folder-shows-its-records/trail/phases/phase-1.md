# Phase 1: 1798062723-a-work-item-without-its-folder-shows-its-records

## What this phase found

**What phase 2 takes.** H1 and H2 stand as the frame names them. `apps/desktop/src/daemon/daemon-record.ts#RecordSubject.goneByHand` answers whether a work item's folder is gone by hand. The daemon's cases of a gone folder start from `apps/desktop/test/daemon-record-cases.ts#working`, which this phase moved out of `daemon-archived-record.test.ts` so both files use one world. The sentence on a person's word in the first item of `## Rule changes`, and in the Korean one, is left out of both editions: it goes at the end of the sentences this phase added to that paragraph.

**Departures from the frame.**

- The first item of `## Rule changes` and its Korean twin are written narrower than the frame states them. The frame says that the daemon reads the file once at each head its pass finds the branch at, which does not hold after a read git failed, nor where another work item holds the branch name. The paragraph now says what stands in those cases (B5). It also says "the daemon reads no store of an archive that removed it" in place of "no archive that removed it", since `goneByHand` counts a folder as gone by hand where such a store stands and does not read. Judged against `frame/design.md` B5 and its definition of "gone by hand".
- A work item whose archive removed the folder and whose store this build does not read now shows its committed record at a start. Until this phase it showed none. It follows from the frame's definition of "gone by hand", and the case R6 of `apps/desktop/test/daemon-archived-record.test.ts` holds it.
- `apps/desktop/src/daemon/record-files.ts` is a module the frame does not name. It holds the one reading of a work item's files for a directory on disk and for a commit, and the readers of the chain's records take the files from it.

**Choices of the rows `left to the build`.**

- One judgment for a commit and a folder: both give `record-files.ts#RecordFiles`, and `record-files.ts#readRecords` reads either.
- The pass waits 5 seconds for each such read (`daemon-record.ts#BRANCH_READ_MS`). The log names a failure once, and not again while the folder stays gone and the next reads fail for the same reason.
- The first pass after a start reads the branch once more, since the start asks for the branch by its name and does not learn the commit.
- Further comments that stated an old fact are rewritten in `late-reversals.ts`, `records-sent.ts` and `repository-file.ts` of `apps/desktop/src/daemon/`, for the proofer.

**Gaps of the frame filled.**

- A work item kept from before the base commit was recorded is in no read of its repository's branches. The pass asks git for its head alone, one process at each pass while its folder is gone, and for its records only where that head is new. The daemon's record reads the result.
- The pass does not ask git for `issue.md`, so the sentence of `docs/architecture.md` that no timer asks git for the issue stays true. The start asks for it.

**What a round may meet.** Where the head of a gone folder's branch moves, the log also says `the work the branch of work item <id> took was not read: spawn git ENOENT`. `daemon-reads.ts#ReadsSubject.tookOf` asked git in the missing folder before this work too, and this phase does not change it.

**Suites.** The files ran under `node scripts/test-in-electron.mjs` in `apps/desktop`, in groups: the record, archive and issue files (91 cases), the reads, late reversals and `records-sent` (85), the prerequisites, releases, words, inbox and restart files (143), and the files that read the tree or the records with the panes that read a branch (179). Each group passed at `4f3ca6e7c`, and the commit after it changes comments and one log line, whose file ran again with the daemon's cases.

**Census of the old name.** `git grep -n -i -E "branch-issue|namedByBranch|branchIssue" -- . ':!agentory/threads'` prints nothing.

The cases of `apps/desktop/test/daemon-branch-record.test.ts` were seen red against the code before the change, by this command run in `apps/desktop`:

```
agentic red --from 86f40ff06 --tests "node scripts/test-in-electron.mjs test/daemon-branch-record.test.ts" src/daemon/daemon-record.ts src/daemon/daemon-reads.ts src/daemon/daemon-archive.ts src/daemon/start-reads.ts src/daemon/branch-issue.ts src/daemon/chain-records.ts
agentic red: red (exit 1 with the paths as 86f40ff06 holds them, exit 0 at HEAD 4f3ca6e7c; 0 of 6 paths did not stand at 86f40ff06, and 0 files of HEAD's were taken out; 39.5s)
```

The commands below ran in `apps/desktop`. The first breaks `daemon-record.ts`, the check that a commit already read asks git for no record and the note of that commit among it, which the case of `test/daemon-archived-issue.test.ts` opening "is asked of git at the start alone" holds. Of its three survivors, one was a line with no effect, which is removed, and the other two are red in the second command, under the cases of `test/daemon-branch-record.test.ts` opening "stay as last held where the folder stands again" and "are those of the head a commit moved the branch to".

```
agentic mutate src/daemon/daemon-record.ts --replace 'if (before === null || this.readAt.get(id) === at) return false;' 'if (before === null) return false;' --replace 'this.readAt.set(id, at);' '' --replace '    this.readAt.delete(item.id);
' '' --replace 'return found?.branch === branch ? found : null;' 'return held === undefined ? null : { repo: held.repository.folder, branch };' --replace 'if (this.failed.get(id) !== said) console.error' 'console.error' --replace 'AbortSignal.timeout(this.options.branchReadMs ?? BRANCH_READ_MS), head)' 'AbortSignal.timeout(60_000), head)' --replace 'files, this.lastNamed.get(id) ?? null);' 'files, null);' --replace 'if (files === null) return false;' 'if (files === null) { this.keep(id, NO_RECORD); return true; }' --replace 'this.failed.delete(id);' '' --replace 'if (asked() === null) return false;' '' --replace 'issue: this.lastNamed.get(item.id) ?? null });' 'issue: null });' --tests "node scripts/test-in-electron.mjs test/daemon-branch-record.test.ts test/branch-record.test.ts test/daemon-archived-issue.test.ts test/chain-records.test.ts --bail 1"
agentic mutate: 11 mutants, 8 red, 3 SURVIVED, 0 with no verdict (135.4s)
```

The survivors again, with the cases written for them:

```
agentic mutate src/daemon/daemon-record.ts --replace 'if (files === null) return false;' 'if (files === null) { this.keep(id, NO_RECORD); return true; }' --replace 'if (asked() === null) return false;' '' --replace '    this.failed.delete(item.id);
' '' --tests "node scripts/test-in-electron.mjs test/daemon-branch-record.test.ts --bail 1"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (18.8s)
```

The seam `daemon-reads.ts#ReadsSubject.readFromBranch`, its call in the pass and the head it asks for alone:

```
agentic mutate src/daemon/daemon-reads.ts --replace 'given === undefined ? await branchHead(held.repository.folder, branch) : given.read.head;' 'given === undefined ? null : given.read.head;' --replace ', ...(await Promise.all(open.map((held) => this.readFromBranch(held, reads.get(held)))))]' ']' --tests "node scripts/test-in-electron.mjs test/daemon-branch-record.test.ts --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (15.0s)
```

The seam at the start, the call of `daemon-record.ts#RecordSubject.readFromBranch` in `daemon-archive.ts#ArchiveSubject.recover`:

```
agentic mutate src/daemon/daemon-archive.ts --replace 'this.record.readFromBranch(gone[at]!.held, files)' 'void files' --tests "node scripts/test-in-electron.mjs test/daemon-branch-record.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (12.4s)
```

The reading of a commit. Its one survivor, the plain file of the frame, is red in the command after it, with an assertion added to the case opening "are none where the record is missing or a link".

```
agentic mutate src/daemon/branch-record.ts --replace 'commit ?? `refs/heads/${branch}`' '`refs/heads/${branch}`' --replace 'if (lacking !== undefined) throw' 'if (lacking === "") throw' --replace 'only === undefined || more.length > 0' 'only === undefined' --replace 'if (!texts.includes(path)) throw' 'if (path === "") throw' --replace 'if (text === null) throw' 'if (text === null) return null; if (path === "") throw' --replace 'posix.dirname(path) === `${inside}${folder}`' 'path.startsWith(`${inside}${folder}`)' --replace 'plainFile: (path) => objectAt(path) !== undefined' 'plainFile: () => true' --tests "node scripts/test-in-electron.mjs test/branch-record.test.ts test/chain-records.test.ts --bail 1"
agentic mutate: 7 mutants, 6 red, 1 SURVIVED, 0 with no verdict (26.7s)
```

That survivor again:

```
agentic mutate src/daemon/branch-record.ts --replace 'plainFile: (path) => objectAt(path) !== undefined' 'plainFile: () => true' --tests "node scripts/test-in-electron.mjs test/branch-record.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (37.6s)
```

The one reading of a directory on disk and of a commit, which the move of the code out of `daemon-record.ts` and `chain-records.ts` touches:

```
agentic mutate src/daemon/record-files.ts --replace 'routeUnread: routeUnreadIn(files)' 'routeUnread: []' --replace 'return { cannotRead: error instanceof Error ? error.message : String(error) };' 'return NO_BLOCKS;' --replace 'return lstatSync(join(directory, path)).isFile();' 'return true;' --replace 'if (!lstatSync(join(directory, folder)).isDirectory()) return [];' '' --replace 'entry.isFile() ? [entry.name] : []' '[entry.name]' --tests "node scripts/test-in-electron.mjs test/branch-record.test.ts test/chain-records.test.ts --bail 1"
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (16.3s)
```

What the records say of the chain:

```
agentic mutate src/daemon/chain-records.ts --replace '.filter((name) => ROUND.test(name))' '' --replace 'framed: files.plainFile(`${FRAME_FOLDER}/${DESIGN_FILE}`)' 'framed: false' --replace 'files.text(path);
  } catch {
    return null;' 'files.text(path);
  } catch {
    throw new Error("x");' --tests "node scripts/test-in-electron.mjs test/branch-record.test.ts test/chain-records.test.ts --bail 1"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (10.3s)
```
