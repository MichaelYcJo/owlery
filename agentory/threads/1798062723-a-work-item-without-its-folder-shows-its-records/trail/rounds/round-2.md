# Review round 2: 1798062723-a-work-item-without-its-folder-shows-its-records

```aicd
target: 789b43740, fixes 6354bc159..789b43740
```

This round verifies the closes of round 1. The range holds no merge of the base. Five of the six closes hold. The close of finding 2 holds but for one way a folder comes back, which is finding 1 below. Findings 2 and 3 hold every sentence fault that remains, each with its wording.

## Findings

### 1. The route, the roles and the inspection stay missing where the folder is read while it is still being copied back

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-reads.ts:295`, `apps/desktop/src/daemon/daemon-reads.ts:316-321`, `apps/desktop/test/daemon-reads-records.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_1902b.test.ts`, the first row of `## Probes`; read `apps/desktop/src/daemon/daemon-reads.ts:274-325`
reopens: round-1#2
recurs: round-1#2
```

The close of round 1's finding 2 reads the facts again at the same head once the worktree holds the work item's directory, and notes that reading as whole wherever the directory stood. A directory that stands does not mean that git works in the folder. The readers of the route, the roles and the inspection start git there, and each gives nothing where git fails.

Why it matters: a person can put the folder back by a copy, and a copy can write `agentory/` before `.git`. The pass runs every three seconds while a window is connected. The probe copied the folder back without `.git` and read the lists: the log said "fatal: not a git repository", and the route and the roles were missing. It then put `.git` in place, and two more reads at the same head still sent neither. So the facts are missing until the next commit or the next start, as round 1 found. Both findings share `ReadsSubject.readBranch`.

`git worktree add` does not reach this: it writes `.git` before it checks the files out, so git works in the folder by the time the directory stands, and each reader takes the files from the commit (the last row of `## Probes`). An archive's restore does not either, since the pass leaves an archived work item out.

The snippet asks for `.git` beside the directory in the three places. It does not reach a `.git` that names a worktree git has pruned: git then fails in the folder until the person repairs it, and every other read of that worktree fails with it.

```ts
// apps/desktop/src/daemon/daemon-reads.ts, a method of `ReadsSubject` above `changesOf`
  /** Whether the worktree holds the work item's directory and the `.git` its git is asked through, which a folder that is still being copied back can lack. */
  private directoryReads(item: Held["item"]): boolean {
    return existsSync(join(item.worktree, ".git")) && workItemDirectory(item.worktree, item.branch) !== null;
  }

// in `readBranch`
    const again = head !== null && kept?.withoutDirectory === true && this.directoryReads(item);
    // ...
    const found = this.directoryReads(item);
    // ... and in the reading that is kept
    withoutDirectory: !found || !this.directoryReads(item)

// apps/desktop/src/daemon/daemon-work-items.ts, the comment of `BranchReading.withoutDirectory`
  /** Whether the worktree lacked the work item's directory or its `.git` when the read of `head` began or ended, as where its folder was gone, so what is read through that directory may not have been found. */
```

The comment of `readBranch` then reads "or where the worktree holds the work item's directory and its `.git` and did not at that read". The round ran this form in its clone: the probe sent the route and the roles at the first read with `.git` in place, the files `daemon-reads-records`, `daemon-reads-record-file` and `daemon-branch-record` passed, and the typecheck printed nothing for a file of the tree. The case that belongs in `daemon-reads-records.test.ts` is the probe's: the folder back without `.git`, a read, `.git` back, a read.

```aicd
verdict: fixed 603e1dca5
answer: the read again, and both checks of what the reading was made with, ask for `.git` beside the work item's directory. The check is the snippet's, written as a constant function inside `readBranch` and not as a method, since nothing else calls it. The code is in f6184a271. One case of `daemon-reads-records.test.ts` starts the daemon on a folder whose records are back and whose `.git` is not, and on one that holds `.git` and not the records: the route and the roles are sent once both stand, and a read at the same head before that asks git for no commits. The case was red against the code of 4de5e4acd, and each part of the check taken out alone makes a case fail.
location: `apps/desktop/src/daemon/daemon-reads.ts`, `apps/desktop/src/daemon/daemon-work-items.ts`, `apps/desktop/test/daemon-reads-records.test.ts`
```

### 2. Comments on the facts of the branch's head do not name the new read at the same head, nor what a client is sent while the folder is gone

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/shared/protocol-work-item.ts:230`, `apps/desktop/src/shared/protocol-work-item.ts:261`, `apps/desktop/src/shared/protocol-work-item.ts:265`, `apps/desktop/src/shared/protocol-work-item.ts:269`, `apps/desktop/src/shared/protocol-work-item.ts:303`, `apps/desktop/src/shared/protocol-work-item.ts:305`, `apps/desktop/src/daemon/daemon-reads.ts:201`, `apps/desktop/src/daemon/daemon-reads.ts:250`, `apps/desktop/src/daemon/branch-read-change.ts:6`, `apps/desktop/src/daemon/branch-read-change.ts:23`, `apps/desktop/src/daemon/hotfix-prefix.ts:80`
evidence: executed `git grep -n -i -E "once for each head|head it was read at|where (the|a) (branch's )?head moved|head is another commit" -- apps/desktop/src docs`; read each comment of `apps/desktop/src/shared/protocol-work-item.ts` on a field `daemon-work-items.ts#WorkItemsSubject.workItemOf` sends from a `BranchReading`
regression: round-1#2
```

The unit is `ReadsSubject.readBranch`, which the fix pass changed. The frame leaves these facts out of the work while the folder is gone, and the fix reads them again once it is back and reads the hotfix prefix in the repository's folder. The comments below still state what was so before, or never said what a folder that is gone gives.

Why it matters: `protocol-work-item.ts:230` says that the daemon reads the count "once for each head", which the fix made false. The comments of `inspection`, `took`, `cameBack`, `roles` and `skeleton` list when each is null, and none lists a worktree without the directory, where a null says nothing of the head: the case of the fix pass shows a cleared head sent with no inspection. A reader of the protocol takes that null as "the head holds none". The comment of `commitMarks` names the case already, and the one of `route` does too. `readBranch` now answers true where neither a count changed nor the head moved, and `basePrefix` is handed the repository's folder and speaks of the worktree.

The search printed two of these places. The other lines it printed stand: they name what a reading holds, or the head of a stage's commit. The rest came from reading the fields, so the list is whole for the fields of a `BranchReading` and a sample for other comments.

```text
apps/desktop/src/shared/protocol-work-item.ts:230, in place of "The daemon reads it once for each head, with the other facts it reads where the head moved,":
The daemon reads it with the other facts of the head, where the head moved and where the worktree holds the work item's directory again,

:261, `inspection`, after "which is also what it sends where git failed at that read":
 and where the worktree holds no directory of the work item, as while its folder is gone

:265, `took`, in place of "Null where it took none, and where git failed at that read, which the log says.":
Null where it took none, where the worktree's folder is gone, and where git failed at that read, which the log says.

:269, `cameBack`, after "no earlier verdict cleared such a commit":
, and where the worktree holds no directory of the work item, as while its folder is gone

:303, `roles`, in place of "and where git could not say":
where the worktree holds no directory of the work item, as while its folder is gone, and where git could not say

:305, `skeleton`, in place of "Null where the head holds no routing that declares the work item,":
Null where the head holds no routing that declares the work item, where the worktree holds no directory of the work item, as while its folder is gone,

apps/desktop/src/daemon/daemon-reads.ts:201, in `readCommits`, in place of "a branch's head moved, a record":
a branch's head moved, the facts of a head were read again, a record

apps/desktop/src/daemon/daemon-reads.ts:250, the first sentence of `readBranch`:
   * Reads one work item's new commits from git, and answers whether a count
   * changed, its branch's head moved or the facts of the head that stayed were
   * read again, as `branch-read-change.ts#branchReadChange`
   * judges what the read changes against what is kept.

apps/desktop/src/daemon/branch-read-change.ts:6, in place of "or its head moved so the facts at the new head are read":
or the facts at its head are read, since its head moved or the caller holds none of them

apps/desktop/src/daemon/branch-read-change.ts:23, in place of "`moved`, the head is another commit, so the facts at it are read":
`moved`, the head is another commit than the one held, or the caller gives none as held, as where it has the facts of the same head read again, so the facts at it are read

apps/desktop/src/daemon/hotfix-prefix.ts:80, the opening of the comment of `basePrefix`, whose parameter is then named `folder`:
 * The prefix as the work item's base branch holds it, as git resolves that
 * name in `folder`, the worktree or the repository's own folder, which share
 * their branches: a local branch of the name where one exists, and the
```

```aicd
verdict: fixed 80aff3a51
answer: each place has the record's wording, checked against the code, and `basePrefix` names its parameter `folder`. The comment of `readBranch` also names `.git`, for finding 1, in f6184a271 with the comment of `readCommits`. The command prints `protocol-work-item.ts:230` and `branch-read-change.ts:23` in their new words, and lines that stand: `daemon-reads.ts` on the count kept with the facts of a head that moved, the comments that say what a reading holds, and those of `stage-records.ts` on the head of a stage's commit.
```

### 3. The changelog and the pull request's text say that the route is missing, where a stored answer is shown, and that only a commit brought the facts back

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798062723-a-work-item-without-its-folder-shows-its-records/changelog.md:9`, `agentory/threads/1798062723-a-work-item-without-its-folder-shows-its-records/pr.md:5`
evidence: read `apps/desktop/src/daemon/daemon-work-items.ts:545-575`, `apps/desktop/src/shared/protocol-work-item.ts:299`, `agentory/threads/1798062723-a-work-item-without-its-folder-shows-its-records/frame/design.md:23`; executed `grep -n "The route, who" changelog.md pr.md` in the work item's directory
regression: round-1#2
```

The unit is the paragraph the fix pass added to each text for round 1's finding 2. The frame's *Out* says what is left out, and these two say it to a person.

Why it matters: both say that the route is missing after a restart until the folder is back. The daemon sends the answer the person gave for the route where it read no routing (`read?.route ?? answered`), so a work item made with a route shows that answer, which can differ from the routing on the branch. Both also say that the facts stayed missing "until the next commit before". A restart with the folder in place read them too. They name three of the facts, where the frame names six and the window draws them all: the marks of the commits, what came back from the pull request, and the count of the build's commits are the rest a person sees.

```text
changelog.md:9:
- **What Owlery reads of the route, of who plans and who builds, and of the inspection is still not read from the branch of such a work item,** nor are the marks on its commits, what came back from its pull request and which commits are the build's. After a restart of the background process, or after a new commit on the branch, these are missing until the folder is back, and the window shows the route you chose for the work item, where you chose one. They then return at Owlery's next read of its work items. Before, they stayed missing until the next commit or the next restart.

pr.md:5, from "The route, who plans":
The route, who plans and builds, the inspection, the marks on the commits, what came back from the pull request and the count of the build's commits are still not read from the branch. After a restart, or after a new commit on the branch, they are missing until the folder is back, and the window shows the route the person chose, where they chose one. They now return with the folder, where they stayed missing until the next commit or restart before. #1922 holds the reading of them from the branch.
```

```aicd
verdict: fixed 184fe89fd
answer: both texts say that the window shows the route the person chose, that a restart brought the facts back too, and name the marks on the commits and what came back from the pull request. One part is in my own words: the count of the build's commits is not missing but holds every commit of the branch while the worktree has no directory (`builtOf`), so both texts say that. The text is in 80aff3a51 and its last sentence in 184fe89fd. The command prints the corrected paragraph of `pr.md` alone.
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `readBackRecords` and `readRecordFile` refuse with the sentence that names the worktree (`apps/desktop/src/daemon/daemon-reads.ts:495`, `:520`), whether a person or an archive removed the folder. The sheet shows a refusal in place of the whole back, so the stages and the costs the ledger holds are hidden too. The changelog says so, and showing them needs the reading #1922 holds.

```aicd
confirms: round-1#3
```
What holds: `docs/architecture.md:443` with its Korean twin, `protocol-work-item.ts` on `LateReversals` and `daemon-parts.ts:141` name the record the daemon last read, and `## Rule changes` holds an item for each document sentence.

```aicd
confirms: round-1#4
```
What holds: the wider words are right. "Since the daemon started or last found the folder standing" covers the first pass after a start and a folder that came back and went again, in both editions, the two comments, `frame/design.md`, `frame/plan.md` and `pr.md`.

```aicd
confirms: round-1#5
```
What holds: `apps/desktop/src/daemon/record-files.ts:5-9` and the comment of `RecordFiles.text` say how a link differs.

```aicd
confirms: round-1#6
```
What holds: `pr.md:1` and `changelog.md:3` say that the records left the window at the next read, which is what `readRecord` at the base did.

What matched: whether the new read at the same head can run at every pass. It cannot. A reading made while the directory stood clears the mark, and one made without it asks git for nothing more until the directory stands. The probe counted one git process for a pass over a folder that stands, one for a work item with no directory of its own, and sixteen once, at the first pass that found a directory nobody had committed.

What matched: whether it reads a half-restored folder and keeps that. A folder `git worktree add` is still filling is read whole, since the facts come from the commit. A folder copied back before its `.git` is finding 1.

What matched: whether it changes what a chain, a merge or a push starts from. It does not. The merge Owlery owes and the merge a person presses read the inspection again themselves. A press on a route with no inspection takes `reviewed` from the reading, which the new read gives at the same head as a restart did. The tries of an owed commit take the head alone. A cleared inspection that returns is noted once for its commit (`apps/desktop/src/daemon/model-outcomes.ts:147`) and sends no notification, since only a lapse does (`apps/desktop/src/renderer/view/notifications.ts:84`).

What matched: whether the part left out is said plainly. *Out* of `frame/design.md` says it whole and names #1922, whose item 3 holds the same facts. The changelog and `pr.md` say it with the faults of finding 3.

What matched: whether the tests protect the fix. The round broke its two seams, the read again and the folder the prefix is read in, and a case failed at each. The read again is held by the case of a folder that goes or comes back during a read. The case before it, whose name says "at the same head", stays green without it, because it deletes the branch and makes it again in between, which has the head read anew.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed the two pairs of round 1, now at `apps/desktop/test/daemon-branch-record.test.ts:263` and `:324`. Both cases stand:

- One word whose folder goes while git is asked (`:263`) and a batch in that moment (`:324`) go through two checks, that of `personWrote` and that of `answerBatch`.
- The batch whose work item an archive removes in that moment (`apps/desktop/test/daemon-archived-record.test.ts:275`) and `:324` pin two sentences, the restore's and the worktree's.

## Nits

| What differs | Location |
|---|---|
| Two items of *Out* end "The hand-back holds the text for an issue" and "The hand-back holds the text", where #1922 holds both now. In place of each: "#1922 holds it." | `agentory/threads/1798062723-a-work-item-without-its-folder-shows-its-records/frame/design.md:21` |
| Two items of *What the daemon could do beyond the issue* say that no open issue holds them and that the hand-back holds their text. In place of both sentences in each: "#1922 holds it." | `agentory/threads/1798062723-a-work-item-without-its-folder-shows-its-records/frame/design.md:112` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide checks and the typecheck of the finished work item | `agentory/threads/1798062723-a-work-item-without-its-folder-shows-its-records/gaps.md` | the broad run |
| The screenshot run over the finished work | `agentory/threads/1798062723-a-work-item-without-its-folder-shows-its-records/gaps.md` | the orchestrator, before the preflight |

## Probes

The probe file `test_tmp_1902b.test.ts` stood in the round's clone alone, and the commands ran there in `apps/desktop`.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_1902b.test.ts`, the case that starts a daemon without the folder, copies the folder back without `.git`, reads the lists, puts `.git` in place and reads twice more | no route and no roles at any of the reads, and git's failure in the log at the read without `.git` |
| the same file, git's calls of two passes over the folder that stands, over a work item with no directory, and over one whose directory is not committed | one call for each pass, but sixteen at the first pass that found the uncommitted directory |
| `node scripts/test-in-electron.mjs test/test_tmp_1902b.test.ts test/daemon-reads-records.test.ts test/daemon-branch-record.test.ts test/daemon-reads-record-file.test.ts` with the snippet of finding 1, and the typecheck | passed; the route and the roles were back at the first read with `.git` in place; the typecheck named no file of the tree |
| `node scripts/test-in-electron.mjs test/daemon-reads-records.test.ts` with `basePrefix` of both reads in `readBranch` given `item.worktree` | one case failed, the one that names the hotfix prefix |
| the same file with `again` put at false in `readBranch` | one case failed, the one of a folder that went or came back while the head was read |
| `git worktree add --no-checkout` in a temporary repository, then `git show` of a file of the branch in the new folder | the folder held `.git` alone, and git gave the file |
