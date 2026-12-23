# Review round 1: 1798062723-a-work-item-without-its-folder-shows-its-records

```aicd
target: 6354bc159 against origin/release/next
```

This is the work item's first round, so it carries no fact from an earlier round. The merge base is `5bd26c997`, and every verdict below was reached at `6354bc159`.

The change does what #1902 and #887 ask. No finding below is a `must`. The third reader the round was asked to look for is the sheet of a work item's view, in finding 1, with the facts the daemon reads at the branch's head, in finding 2.

## Findings

### 1. The approval line counts the rounds of a work item without its folder, and the sheet behind it says that the records hold none

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-reads.ts:482`, `apps/desktop/src/daemon/daemon-reads.ts:503`, `apps/desktop/test/daemon-branch-record.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_1902.test.ts`, the first row of `## Probes`; read `apps/desktop/src/renderer/view/approval-line.ts:60-64`, `apps/desktop/src/renderer/view/inspection.ts:131`, `apps/desktop/src/daemon/daemon-reads.ts:482-520`
```

Why it matters: the lists now carry `recorded` from the branch, so the proofer's place of the approval line reads "1 round" for a work item whose folder is gone, and a press on it opens the sheet. The sheet asks `readBackRecords`, which looks for the work item's directory in the worktree alone (`daemon-reads.ts:482`). It finds none and answers with the branch's head and empty records. The probe got `"head":"68e7833…","record":null,"rounds":[]` for a commit that holds `trail/rounds/round-1.md`. For such an answer the window says "The records at `68e7833` hold no stage of the proofer's." (`view/inspection.ts:131`), which is false and contradicts the line the person pressed. `readRecordFile` answers "The worktree of work item 1 holds no directory of its own, so it holds no record.", although there is no worktree. Where the daemon's own ledger holds the stages, the sheet still draws those, without what their records say.

Before this change the next read emptied `recorded`, so the line counted no round and the two agreed. #1922 names the hold of a request and the late reversals, and neither of these two readers. `frame/grounding.md` F10 lists the readers of what the lists hold, and these two read the worktree instead.

The snippet makes both say why they show nothing. It stops short of reading the sheet from the branch, which needs `backRecords` to take a directory and a repository's folder in place of a worktree; that larger step belongs with #1922. The window shows the refusal in the sheet's place already (`apps/desktop/src/renderer/sheet.ts`, `takeBackRefusal`).

```ts
// apps/desktop/src/daemon/daemon-reads.ts, above `export class ReadsSubject`
/** Why the records of a stage are not shown for a work item whose folder is gone with no archive's store that gives its records: its worktree stood at `worktree`. */
const folderGoneReads = (worktree: string): string => `The folder ${worktree} is gone, where Owlery reads the records of a stage, so it shows none here.`;

// in `readBackRecords`, after `const { item } = held;` and before `recordsHead(held)`
        if (this.record.goneByHand(held)) throw new Error(folderGoneReads(item.worktree));

// in `readRecordFile`, before `const directory = workItemDirectory(item.worktree, item.branch);`
        if (this.record.goneByHand(held)) throw new Error(folderGoneReads(item.worktree));
```

`ReadsUses.record` holds `goneByHand` already. The round ran this form in its clone with the probe and `apps/desktop/test/daemon-branch-record.test.ts`, which passed, and both requests then gave the sentence. It ran neither the typecheck nor the files of `readBackRecords` against it. The case belongs in `apps/desktop/test/daemon-branch-record.test.ts`: the two requests for a work item whose folder is gone.

```aicd
verdict: fixed ad9519954
answer: both requests now refuse with "The worktree <path> is gone, so Owlery cannot read the records of its stages." The refusal is in my own words: it goes through `standing` of `diff-reads.ts`, which the Changes and Files tabs refuse through already, and not through a new function of `daemon-reads.ts`, and it asks whether the folder stands, so it also holds for a work item whose folder an archive removed. The case stands in `apps/desktop/test/daemon-branch-record.test.ts` and was seen red with each of the two calls taken out. The other reads of a worktree the window offers say already that it is gone.
location: `apps/desktop/src/daemon/diff-reads.ts`, `apps/desktop/src/shared/protocol.ts`, `agentory/threads/1798062723-a-work-item-without-its-folder-shows-its-records/changelog.md`
```

### 2. After a restart without the folder, the route, the roles and the inspection are missing, and they stay missing once the folder is back until the branch moves

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-reads.ts:299`, `apps/desktop/src/daemon/daemon-reads.ts:451`, `apps/desktop/src/daemon/inspection-state.ts:196`, `apps/desktop/src/daemon/inspection-state.ts:229`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_1902.test.ts`, the first row of `## Probes`; read `apps/desktop/src/daemon/daemon-reads.ts:264-325`, `apps/desktop/src/daemon/inspection-state.ts:194-245`, `apps/desktop/src/renderer/view/approval-line.ts:65-76`
```

Why it matters: a daemon that starts reads the facts of the branch's head once and keeps them for as long as the head stays (`daemon-reads.ts:299`). `routeAt`, `workItemInspection`, `cameBackOf`, `marksOf` and `builtOf` each find the work item's directory in the worktree. With the folder gone they give nothing, and that is kept as the reading of that head. The probe shows it: with the folder standing the lists carried the route `whole` and the roles `framer` and `crafter`, and after a restart without the folder they carried neither, so the framer's place turned from "Not started" to "Skipped" beside records that now show. The probe then put the worktree back on its branch and read the lists twice. The decisions came from the folder again, and the route and the roles were still missing.

By the same reading in the code, a cleared inspection reads as none: the inspector's place then says "Gate passed" where the records hold a gate's run, or "Not started" (`approval-line.ts:65-76`). The round did not run that part. Owlery's own merge is not reached by it, since `mergeRead` stops where the folder is gone and reads the inspection itself once it is back (`apps/desktop/src/daemon/daemon-pull-request.ts`).

The defect stood before this change, which reads the records beside these facts and not the facts themselves. The issue asks for the decisions, the questions and the steps, so this can go to #1922 with the reading of the facts from the branch. The snippet repairs the part that outlasts the folder's return.

```ts
// apps/desktop/src/daemon/daemon-reads.ts, a field of `ReadsSubject`
  // The work items whose branch's facts were read at its head while their folder was gone, by id. What those reads take from the work item's directory was not found then, so they are read again at the same head once the folder stands.
  private readonly readWithoutFolder = new Set<number>();

// in `readBranch`, in place of the line that opens `const change = branchReadChange(`
    const stands = existsSync(item.worktree);
    const again = stands && this.readWithoutFolder.has(item.id);
    const change = branchReadChange({ head: again ? null : (this.branches.get(item.id)?.head ?? null), count: this.commitCounts.get(item.id) ?? null, distance: this.aheadCounts.get(item.id) ?? null }, { head, count, distance });

// in `readBranch`, after the last `this.commitCounts.set(item.id, count);`
    if (stands) this.readWithoutFolder.delete(item.id);
    else this.readWithoutFolder.add(item.id);
```

The round ran this form in its clone with the probe, and the route and the roles were back at the next read. The comment of `readBranch` that says the facts are read only at another head owes the exception too.

```aicd
verdict: fixed 766730c7a
answer: the facts read at a head while the worktree held no directory of the work item are read again at the same head once it holds one, also where the folder went or came back during a read. The fix is in my own words: a field `withoutDirectory` of `BranchReading` in place of a set, and the work item's directory in place of the folder, since a folder can stand without it. The hotfix prefix is read in the repository's folder now, so it is right without the worktree. The code is in ad9519954 and the last cases in 766730c7a. The cases also show what the round did not run: a cleared inspection is missing after a restart without the folder, and is back with it. The facts stay missing while the folder is gone, since each of their readers takes the worktree. That is more than a small change, so `frame/design.md` *Out* and the changelog name it, and #1922 is where it goes.
location: `apps/desktop/src/daemon/daemon-work-items.ts`, `apps/desktop/test/daemon-reads-records.test.ts`, `agentory/threads/1798062723-a-work-item-without-its-folder-shows-its-records/frame/design.md`, `agentory/threads/1798062723-a-work-item-without-its-folder-shows-its-records/changelog.md`
```

### 3. The documents and two comments that name where a late reversal's record is read leave out the branch

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:443`, `docs/architecture.ko.md:443`, `apps/desktop/src/shared/protocol-work-item.ts:171`, `apps/desktop/src/daemon/daemon-parts.ts:142`, `agentory/threads/1798062723-a-work-item-without-its-folder-shows-its-records/frame/design.md`
evidence: executed `git grep -n -i -E "in the copy (the|of it the) store|copy the store of an archive|store of an archive that removed" -- apps/desktop/src docs apps/desktop/role-bundle` and `git grep -n -F "보관 장소에 있는 복사본" -- docs`; read `apps/desktop/src/daemon/late-reversals.ts:1-20`, `apps/desktop/src/daemon/late-reversals.ts:62-70`
```

Why it matters: `docs/architecture.md:443` says that the daemon compares "the record in the worktree, or in the copy the store of an archive that removed the folder holds" with the merged commit. Since this change the first of the two is the record the branch gave, where the folder was removed by hand while the daemon ran and the merged commit was read before. The change says so in the head of `late-reversals.ts` and leaves the document that outranks it, its Korean edition, and the comments of `LateReversals` and of `daemon-parts.ts` on the old pair. The search printed these places among the lines that name the archive's store; the other lines it printed either name the branch already or speak of the store alone. The search is a sample, since a statement in other words escapes it.

```text
docs/architecture.md:443, the second sentence:
Where a work item's pull request reads merged, the daemon compares the record in the worktree, or in the copy the store of an archive that removed the folder holds, with the record at the head GitHub merged. Where the folder is gone and the daemon reads no such store, the record it compares is the one it last held, which a read of the branch replaces, and it compares only where it read the merged commit while the folder stood.

docs/architecture.ko.md:443, after its second sentence:
폴더가 없고 데몬이 읽을 보관 장소도 없으면 데몬이 마지막으로 읽은 기록을 견주고, 브랜치를 읽으면 그 기록으로 바뀝니다. 이때는 폴더가 있는 동안 머지된 커밋을 읽어 둔 경우에만 견줍니다.

apps/desktop/src/shared/protocol-work-item.ts:171, the first sentence:
 * The decisions of a merged work item that stand `reversed` in its record as
 * the daemon last read it, in the place the comment of `WorkItem.decisions`
 * gives, and not in the record at the merged
 * commit, the head GitHub held of its pull request when it merged

apps/desktop/src/daemon/daemon-parts.ts:142:
  /** The late reversals: the decisions that stand `reversed` in a merged work item's record as the daemon last read it, and not at the commit that merged, or that may not where the clone lacks that commit (`late-reversals.ts`). */
```

`## Rule changes` of `frame/design.md` owes an item for each of the two document sentences, in the form of the items there.

```aicd
verdict: fixed 3de5c322e
answer: the four sentences are as the snippet gives them. The two items of `## Rule changes` are not written yet: the orchestrator writes them from the documents' diff after this pass. The two commands print, beside the four corrected places, lines that stand: `docs/architecture.md:401` with its Korean twin, `chain-records.ts`, `daemon-record.ts:6`, `protocol-chain.ts:100` and `protocol-work-item.ts:245` name the branch already, `record-files.ts:2` speaks of a directory on disk, and the lines of `daemon-archive.ts`, `daemon-word.ts`, `daemon-work-items.ts`, `worktree-loss.ts`, `late-reversals.ts:50` and `daemon-record.ts:114` and `:195` speak of the archive's store alone.
```

### 4. The sentences on when the pass reads the branch do not hold after a start, nor where the folder came back and went again

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:401`, `docs/architecture.ko.md:401`, `apps/desktop/src/daemon/branch-record.ts:5`, `apps/desktop/src/daemon/daemon-record.ts:10`, `agentory/threads/1798062723-a-work-item-without-its-folder-shows-its-records/frame/design.md:63`, `agentory/threads/1798062723-a-work-item-without-its-folder-shows-its-records/frame/design.md:78`, `agentory/threads/1798062723-a-work-item-without-its-folder-shows-its-records/pr.md:3`
evidence: executed `git grep -n -i "has not read\|not read at\|아직 이 파일을 읽지 않은" -- apps/desktop/src docs agentory/threads/1798062723-a-work-item-without-its-folder-shows-its-records`; read `apps/desktop/test/daemon-archived-issue.test.ts` at its case of I6, `apps/desktop/src/daemon/daemon-record.ts:141-165`, `apps/desktop/src/daemon/daemon-record.ts:281-296`
```

Why it matters: each sentence says that the pass reads the file where it finds the branch at a head the daemon has not read it at. Two cases break that. The first pass after a start reads it again at the head the start just read, because the start does not note the commit: the case of I6 pins both reads, `refs/heads/…` and then the head's id. A folder that came back and went again at the same head has its branch read again, which the case of B3 and B7 pins. An agent that takes the sentence as the rule would find the second read of a start a defect, or take out the line of `readRecord` that forgets the commit. The code is right, and the frame leaves the first of the two reads to the build.

```text
docs/architecture.md:401 and frame/design.md:78:
at its start, and, for a work item that is not archived, in its pass where it finds the branch at a head that no pass has read the file at since the folder went.

docs/architecture.ko.md:401 and frame/design.md:63:
시작할 때 읽고, 보관하지 않은 작업은 작업을 훑다가, 폴더가 없어진 뒤로 훑으면서 이 파일을 읽은 적이 없는 head를 만나면 읽습니다.

apps/desktop/src/daemon/branch-record.ts:5:
// (`start-reads.ts#readAtStart`), and in its pass over the work items that are
// not archived where it finds the branch at a commit no pass has read them at
// since the folder went (`daemon-record.ts#RecordSubject.readAtHead`). It reads what a commit

apps/desktop/src/daemon/daemon-record.ts:10:
// and, for a work item that is not archived, in a pass that finds the branch at
// a commit no pass has read them at since the folder went. Until such a read answers, the work item keeps

pr.md:3:
and while it runs, for a work item that is not archived, when it finds the branch at a commit it has not read them at since the folder went, and once more after a start.
```

```aicd
verdict: fixed 3de5c322e
answer: each place now says that the pass reads at a head that no pass has read the file at since the daemon started or last found the folder standing. The words are wider than the snippet's, since after a restart "since the folder went" is false: the new daemon's first pass reads again. Row B9 of `frame/design.md` and the nit's row of `frame/plan.md` had the same claim and are corrected too. The command prints no line of `docs`, of the frame, of `pr.md` or of the daemon's reading of a record that still makes it. What it prints are this record's own quotes and lines on other subjects, such as the files a store could not read at its start.
location: `agentory/threads/1798062723-a-work-item-without-its-folder-shows-its-records/frame/plan.md`, `agentory/threads/1798062723-a-work-item-without-its-folder-shows-its-records/frame/design.md`
```

### 5. The head of `record-files.ts` says that a committed record is judged as the same record on disk, which a link is not

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/record-files.ts:5`, `apps/desktop/src/daemon/record-files.ts:26`
evidence: read `apps/desktop/src/daemon/record-files.ts:1-12`, `apps/desktop/src/daemon/repository-file.ts:42-55`, `apps/desktop/src/daemon/record-at-commit.ts:43-50`, and the case "are none where the record is missing or a link" of `apps/desktop/test/branch-record.test.ts`; executed `git grep -n "same record on disk" -- apps/desktop/src`
```

Why it matters: a `decisions.md` that is a link gives one unread line on disk, "decisions.md is a link, and Owlery reads it only as a file of its own", and an open row with it. The same link in a commit is no file of the directory, so the work item reads as one with no decision and nothing unread. The frame decides that in B6 and a case holds it. The sentence, and the comment of `RecordFiles.text`, which says that what cannot be read throws, tell the next reader the opposite.

```ts
// apps/desktop/src/daemon/record-files.ts:5, from "Both places go"
// records of the chain (`chain-records.ts`) make of them. Both places go
// through the one reading here, so the text a commit holds is judged as the
// same text on disk is. A link differs: on disk the read of its text throws,
// and in a commit it is no file, so nothing stands at its path.

// the comment of `RecordFiles.text`
  /** A file's text, or null where none stands at the path, as where a commit holds a link there. It throws a sentence that says why where what stands there cannot be read. */
```

```aicd
verdict: fixed 3de5c322e
answer: both comments are as the snippet gives them. The command prints no line.
```

### 6. The pull request's text says that the records could be missing while Owlery ran, where they always were

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798062723-a-work-item-without-its-folder-shows-its-records/pr.md:1`, `agentory/threads/1798062723-a-work-item-without-its-folder-shows-its-records/changelog.md:3`
evidence: executed `git show 5bd26c997:apps/desktop/src/daemon/daemon-record.ts` and `git grep -n -i "could be missing" -- agentory/threads/1798062723-a-work-item-without-its-folder-shows-its-records`; read `agentory/threads/1798062723-a-work-item-without-its-folder-shows-its-records/frame/grounding.md` F1
```

Why it matters: `pr.md` says "They could be missing before it too, where Owlery read the folder while its files were being removed." At the base, `readRecord` found no directory in a folder that was gone and held an empty record, so the first read of the lists after the removal lost them each time, with no half-removed folder needed. #1902 says so, and F1 ran it. A person who reads the release note learns that a rare race was repaired, and the inspector reads a cause the code did not have. The changelog's "and could be missing before it" is the weaker form of the same claim.

```text
pr.md:1, in place of the last two sentences of that paragraph:
When a person removed a work item's folder by hand, its decisions, questions and steps left the window at Owlery's next read of its work items, with no restart of its background process, though the work item's branch still held them.

changelog.md:3, the first sentence:
Issue #1902: when you removed a work item's folder by hand, its decisions, questions and steps left the window within seconds, though they were committed on its branch.
```

```aicd
verdict: fixed 3de5c322e
answer: `pr.md` and `changelog.md` say that the decisions, questions and steps left the window at Owlery's next read of its work items. The words are my own in part: `pr.md` says that the branch still held those that were committed, since what nobody committed was on no branch, and the changelog names the next read and no number of seconds. The changelog's sentence is in ad9519954 and `pr.md`'s in 3de5c322e. The search of `could be missing` prints this record's lines alone.
```

## Confirmations

What matched: whether the change does what the issues ask. A work item whose folder is gone shows its committed decisions, questions and steps while the daemon runs and after a restart, by the probe and the cases of `apps/desktop/test/daemon-branch-record.test.ts`; the menu of an archived work item whose folder an archive removed leaves out "Open in" and "Copy path" and offers the restore (`apps/desktop/src/renderer/view/menus.ts:151-169`).

What matched: whether what worked before still works. No chain, merge or push starts from a record read from the branch that did not start before. The readers of the lists' record are the merge, which stops first where the folder is gone, the prerequisites and the panes, which take the issue alone, a pane's stage, which takes the count of rounds, and the late reversals, whose carry refuses a folder that is gone (`daemon-pull-request.ts`, `daemon-prerequisites.ts:325-369`, `carry-place.ts:91`). The hold of a request, the commit of a word and the turn of the resting chains read the worktree themselves.

What matched: whether the tests protect the change. The build's mutation claims cover the pass, the start and the refusals; the round broke the two seams they leave out, the wiring of `goneByHand` into the word and what an archive writes of the issue through `filesOnDisk`, and cases failed at each (`## Probes`).

The change of a work item whose archive's store cannot be read is right. The daemon cannot tell its folder from one a person removed, the committed record is what it can still show, and the refusal of a word on it is true, since the folder is gone and a worktree on its branch would take the word.

The pass costs what the frame says. Three work items without folders took nine git processes at the first pass and none at the next two, beside the one read of the branches. A work item from before base commits were recorded costs one `git rev-parse` at each pass while its folder is gone, and it costs that also where another work item holds the same branch name and no record would be read for it.

The refusals of a word hold. A batch whose second folder went between two of its writes kept the first work item's answer, named the second's folder, and took the second's answer once its worktree stood again. That refusal shares the check of one word in `personWrote`, whose cases fail without it, so the round asks for no case of its own.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed two lines, and both cases stand:

- The case of one word whose folder goes while git is asked (`apps/desktop/test/daemon-branch-record.test.ts:251`) beside the case of a batch in that moment (`:312`): the first goes through `personWrote` alone, and the second through the check `answerBatch` makes of each work item before it writes any.
- The case of a batch whose work item an archive removes in that moment (`apps/desktop/test/daemon-archived-record.test.ts:275`) beside `:312`: they pin two sentences, the one that asks for the restore and the one that asks for the worktree.

## Nits

| What differs | Location |
|---|---|
| The `chosen` row says the pass reads the branch at each head the record was not read at, which finding 4 corrects in the documents | `agentory/threads/1798062723-a-work-item-without-its-folder-shows-its-records/frame/plan.md:7` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide checks and the typecheck, labelled `unverified` by the build | `agentory/threads/1798062723-a-work-item-without-its-folder-shows-its-records/gaps.md` | the broad run |
| The screenshot run, which the plan says is owed and no row of `gaps.md` names | `agentory/threads/1798062723-a-work-item-without-its-folder-shows-its-records/frame/plan.md` *Operational impact* | the orchestrator |
| Whether a cleared inspection is drawn as none after a restart without the folder, which finding 2 read in the code and did not run | `apps/desktop/src/daemon/inspection-state.ts:194` | the fix pass of finding 2, or #1922 where it goes there |

## Probes

The probe file `test_tmp_1902.test.ts` stood in the round's clone alone, and the commands ran there in `apps/desktop`.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_1902.test.ts`, the case that reads a work item with a round and a routing that names a framer, removes its folder, starts the daemon again, asks `readBackRecords` and `readRecordFile`, and puts the worktree back at the same head | After the restart the lists held the decision and one round, and no route and no roles; `readBackRecords` gave the head with no round; `readRecordFile` refused; with the worktree back, the route and the roles were still missing |
| the same file, the case that notes git's calls over three reads of the lists with three folders gone | nine calls for the records at the first read, three `ls-tree` and six `cat-file --batch`, and none at the second and the third |
| the same file with `-t "no base commit\|between two"`, a work item that keeps no base commit, alone and with another that holds its branch name | one `rev-parse` of the branch at each read for each such work item, and no read of records |
| the same run, a batch whose second work item's folder goes between two writes | refused with the sentence of the folder; the first answer written; both answers sent again refused as answered already; the second alone taken once its worktree stood |
| `node scripts/test-in-electron.mjs test/daemon-branch-record.test.ts` with `goneByHand: () => false` in `src/daemon/daemon-wiring-word.ts` | five cases failed, those of W1, W2 and W3 |
| `node scripts/test-in-electron.mjs test/daemon-archived-issue.test.ts` with the issue of `worktreeRecord` in `src/daemon/daemon-record.ts` put at null | two cases failed, those of the issue an archive's store gives |
| `node scripts/test-in-electron.mjs test/test_tmp_1902.test.ts test/daemon-branch-record.test.ts` with the snippets of findings 1 and 2 | passed; both requests gave the folder's sentence, and the route and the roles were back once the folder was |
