# Phase 2: 1798039751-an-archived-work-item-keeps-its-record-and-its-merge

## What this phase found

Departures from the frame:

- **R9's last clause is not built.** The frame refuses an archive whose directory of records cannot be copied. The spawn asked that an archive never fail because of the copy, and the frame was not rewritten for it. The archive now goes on: what was made of the copy is removed, the log says why, and the manifest carries no `record`. The store then reads as one of an earlier build, and a later start makes the copy by R5. The running daemon keeps in the lists what it last read. The grounds: a copy fails alone at a full disk, or at a file of an ignored folder that the archive leaves out, and before this work such an archive ended well. The files that no commit holds are kept under `files/` as before, and a failure there still refuses the archive. `docs/architecture.md` *State lives in three places* and its Korean edition say this in one sentence that `## Rule changes` does not hold.
- **An issue is given without a copy in two cases.** Where git no longer holds the commit and the store keeps both files that name the issue, and where the copy cannot be written, the store has no record and still gives its issue. H1 takes the issue from the copy alone. The release before this one read the issue in both cases (A8 of #1706), so this keeps it.
- **H2 gives bytes and not text**, since the copy has to hold what the commit holds. Phase 3 reads a text with `toString("utf8")`. `record-at-commit.ts#branchesNamed` gives the branch that each directory names, and `#directoriesNaming` gives the directories for one branch, so one read of a commit answers for several branches. A read that was cut throws with the caller's signal aborted.
- **The `check:` line of the rule names `daemon-archived-record.test.ts` too**, the file of this phase's daemon cases.

A gap of the frame, filled:

- R8 names a decision and a step that Owlery writes. A person's reversal, answer or step marked as taken is written by `daemon-word.ts#WordSubject.personWrote`, which would have written into a worktree that a person made on the branch at the path. It now refuses with `FOLDER_REMOVED_SAYS`. The proofer reads it.

Decided while building:

- The records of the archived work items are read once, after the stores are known, and no longer when the record's subject is built. An archived work item whose folder is gone and whose store does not read, as one a later build wrote, is not read at all, so its stored times stay.
- The copy is made last, after the manifest's bytes are on disk, so it takes no space from the work the archive keeps. It stands under `record.new` until one rename. An end of the daemon in the middle leaves a store with no manifest, which the next start removes with the folder whole.
- A pipe, a socket and a device in the directory are passed over, since `cp` refuses the whole at one. Where the directory of records is a link, the copy holds what the link leads to.
- The copy of a directory of 27 paths took 21 ms on a volume that clones.
- The reversal the merged commit does not hold is still read from git (`late-reversals.ts`). Where the archived commit is dropped and the merged head with it, as after a squash merge, a daemon that starts then names every reversed decision and says that it cannot tell. The case of R2 merges with a merge commit, so the merged head stays.

For phase 3: `archived-record.ts` holds the shares of the repositories and the five seconds for the stores alone. The reads of the branches of I5 have to go under the same signal.

Files that no import names and that held the old module's name were searched with `git grep -n -i "archived-issue.ts\|archived-issue.test\|archivedIssues" -- . ':!agentory/threads'`, which prints only the four `check:` lines that name `daemon-archived-issue.test.ts`.

Each new unit was broken alone. A mutant of the realpath of the directory got no verdict in its batch, where the run waited for the machine's slots, and one of the rule that a dropped commit makes no copy survived until a case held it. Both are red in the two runs at the end. The batches of `worktree-archive.ts`, `archived-record.ts`, `record-at-commit.ts`, `daemon-record.ts`, `late-reversals.ts`, `daemon-word.ts` and `daemon-archive.ts`, each `agentic mutate <file> --replace … --tests "node scripts/test-in-electron.mjs <files> --bail 1"` in `apps/desktop`:

```
agentic mutate src/daemon/worktree-archive.ts, 7 pairs, test/worktree-archive.test.ts
agentic mutate: 7 mutants, 6 red, 0 SURVIVED, 1 with no verdict (694.2s)
agentic mutate src/daemon/archived-record.ts, 9 pairs, test/archived-record.test.ts
agentic mutate: 9 mutants, 8 red, 1 SURVIVED, 0 with no verdict (96.8s)
agentic mutate src/daemon/record-at-commit.ts, 5 pairs, test/archived-record.test.ts
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (131.3s)
agentic mutate src/daemon/daemon-record.ts, 4 pairs, test/daemon-archived-record.test.ts
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (23.2s)
agentic mutate src/daemon/late-reversals.ts, 2 pairs, test/daemon-archived-record.test.ts
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (73.0s)
agentic mutate src/daemon/daemon-word.ts, 1 pair, test/daemon-archived-record.test.ts
red: the cases failed against the mutation (exit 1) (7.6s)
agentic mutate src/daemon/daemon-archive.ts, 6 pairs, test/daemon-archived-record.test.ts test/daemon-archived-issue.test.ts test/daemon-archive.test.ts test/daemon-record-reads.test.ts
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (68.1s)
```

```
agentic mutate src/daemon/archived-record.ts --timeout 1200 --tests "node scripts/test-in-electron.mjs test/archived-record.test.ts --bail 1" --replace 'if (committed === null) return { record: null, issue };' ''
red: the cases failed against the mutation (exit 1) (25.1s)
```

```
agentic mutate src/daemon/worktree-archive.ts --timeout 1200 --tests "node scripts/test-in-electron.mjs test/worktree-archive.test.ts --bail 1" --replace 'const source = await realpath(directory);' 'const source = directory; void realpath;'
red: the cases failed against the mutation (exit 1) (23.6s)
```
