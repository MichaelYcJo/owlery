# Review round 1: 1798039751-an-archived-work-item-keeps-its-record-and-its-merge

```aicd
target: f1d462542 against origin/release/next
```

## Findings

### 1. A person's word on a removed work item is refused with git's reason, and the restore is not named

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-word.ts:315`, `apps/desktop/src/daemon/daemon-word.ts:299`, `apps/desktop/test/daemon-archived-record.test.ts:229`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts` in `apps/desktop` of the round's clone, the first probe of `## Probes`
```

Why it matters: R8 of `frame/design.md` promises that, with a folder a person made at the path, a reversal, an answer or a step marked as taken "is refused with the reason, and asks for the restore first". `WordSubject.personWrote` asks git where the worktree stands (`daemon-word.ts:315`) before it asks whether an archive removed the folder (`daemon-word.ts:320`). So only a worktree on the work item's own branch gets that sentence. The probe pressed a reversal in the other states and read:

- nothing at the path: "Nothing was written: spawn git ENOENT. Send it again once the worktree is on its branch and nothing is under way in it."
- a plain folder at the path: the same sentence with "fatal: not a git repository".
- a worktree on another branch: the same sentence with "the worktree is not on the branch owlery/work".

Nothing is written in any of them, so no data is at risk. The sentence tells the person to send the word again, which cannot succeed until a restore. This work makes the state easier to reach: the decisions of a removed work item now stand after a restart, and the view offers "Reverse" with no question about the archive (`apps/desktop/src/renderer/shared.ts:570`). The comment of `personWrote` says "whatever stands at the path (`FOLDER_REMOVED_SAYS`)", which these states contradict.

The fix asks before git and again after it, since an archive can remove the folder while git answers. With it the comment of `personWrote` holds as written, and the comment of `FOLDER_REMOVED_SAYS` needs the wording below. `answerBatch` calls `whyNoCommit` too (`daemon-word.ts:394`), and the round did not run it for a removed work item. The case of R8 owes a row for each state: nothing at the path, a plain folder, and a worktree on another branch.

```ts
/** Why no word is written into a work item whose folder an archive removed, whatever stands at the path. */
export const FOLDER_REMOVED_SAYS = "Nothing was written: an archive removed the work item's folder. Restore the work item first.";

// in `personWrote`
      if (branch === null) throw new Error(NO_BRANCH_TO_WRITE);
      // Before git is asked, whose reason for a folder that is gone names no restore.
      if (this.folderRemoved(workItemId)) throw new Error(FOLDER_REMOVED_SAYS);
      const why = await whyNoCommit(worktree, branch);
      if (why !== null) throw new Error(noCommitSays(why));
      // The work item is read again: git answered in a later turn of the daemon's thread than the one that took the message.
      const held = this.store.workItem(workItemId);
      if (!held) throw new Error(`no work item ${String(workItemId)}`);
      // An archive can have removed the folder while git answered.
      if (this.folderRemoved(workItemId)) throw new Error(FOLDER_REMOVED_SAYS);
```

```aicd
verdict: fixed 578af338d
answer: `personWrote` asks once whether an archive removed the folder, after git answered and before git's reason is given, and not twice as the round's fix does, since that one place answers for a folder that went before the press and for one that goes while git is asked. The R8 case has a row for nothing at the path, a plain folder, a worktree on another branch and one on the work item's branch, each with a reversal, an answer and a step marked taken. A batch had two gaps. An answer that names a removed work item was refused with "Work item 1 holds no open question 1 of the batch of request 1.", since a request's batch leaves archived work items out, and one whose folder went while git was asked with "Work item 1 has no record of decisions.". `answerBatch` now refuses both with `FOLDER_REMOVED_SAYS`, with no answer of the request written, and the request's other work item is then answered without the removed one. The window that opens while git is asked is held open by a `git` that waits at the read of where the worktree stands, in the cases opening "is refused so where the archive removes the folder" and "is refused so for a batch whose work item an archive removes". `agentic red --from 784c153d0` over `src/daemon/daemon-word.ts` ended red on six cases, each at the sentence it names; the row for the work item's own branch was green there, as the round found. `agentic mutate` with each of the three checks taken out: 3 mutants, 3 red, 0 SURVIVED. `protocol.ts` names the refusal at the four messages, and the changelog says it.
location: `apps/desktop/src/daemon/daemon-word.ts`, `apps/desktop/src/shared/protocol.ts`, `apps/desktop/test/daemon-archived-record.test.ts`, `agentory/threads/1798039751-an-archived-work-item-keeps-its-record-and-its-merge/changelog.md`
```

### 2. No case fails where a start forgets the issue a manifest names once the archived commit is gone

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-archive.ts:230`, `apps/desktop/test/daemon-archived-issue.test.ts`
evidence: executed `agentic mutate src/daemon/daemon-archive.ts --replace 'manifest.issue === undefined ? issue : manifest.issue' 'issue'` over the files `## Probes` names, and over a probe that holds the state
```

Why it matters: H1 of `frame/design.md` says the issue of a store is the manifest's `issue` where it has that field. A store that release 0.19.0 wrote has the field and no `record`, so this work now takes it through the read for stores that hold no copy. Before this work a manifest with an issue was never read there. Where git has dropped the archived commit, that read gives no issue, and only the expression at `daemon-archive.ts:230` keeps the manifest's. With the expression broken, every case of the four files that drive an archive and a restart stayed green. In a probe that builds the state, the break listed no issue, offered "Hand over" for #7 and refused no press for it, which is the defect #1706 repaired. The code at the target is right. A later edit of that line could take it back unseen.

The existing case that opens "counts for the release's row and the refusal of a press, before and after a restart" takes both fields out of the manifest, so it does not reach the line. The lines below follow its last expectation.

```ts
    await third.d.close();
    // The store as release 0.19.0 wrote it, whose manifest names the issue and no copy, once git no longer holds the archived commit.
    rmSync(join(manifest, "..", STORE_RECORD), { recursive: true });
    writeFileSync(manifest, JSON.stringify({ ...earlier, issue: issueNamed(7), head: { branch: String(workItem.branch), commit: "d".repeat(40) } }));
    const fourth = await start();
    expect([itemOf(fourth.ready, workItem.id)?.issue, offered(fourth.ready), await refused(fourth.c, 7)]).toEqual([issueNamed(7), [8, 9], true]);
```

```aicd
verdict: fixed 88b726a8e
answer: The lines the round gives follow the last expectation of that case, with the comment reworded: `git show v0.19.0:apps/desktop/src/daemon/worktree-archive.ts` holds no field `issue`, which came with #1706, so the store is named as the one the build before the copy wrote. The code is unchanged. `agentic mutate src/daemon/daemon-archive.ts --replace 'manifest.issue === undefined ? issue : manifest.issue' 'issue'` over `test/daemon-archived-issue.test.ts` is red at the new expectation, with `[null, [7, 8, 9], false]`.
```

### 3. Sentences outside the changed paragraphs still say that a record is read in the worktree alone

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:389`, `docs/architecture.md:431`, `docs/architecture.ko.md:389`, `docs/architecture.ko.md:431`, `apps/desktop/src/shared/protocol-chain.ts:100`, `apps/desktop/src/shared/protocol-work-item.ts:171`, `apps/desktop/src/shared/protocol-work-item.ts:258`, `apps/desktop/src/daemon/daemon-parts.ts:142`
evidence: executed `git grep -n -E "reads the file in the work item's worktree|compares the record in the worktree|last read them in its worktree|merged work item's worktree and not at" -- docs apps/desktop/src`, read `docs/architecture.ko.md:389`, `docs/architecture.ko.md:431`, `apps/desktop/src/shared/protocol-work-item.ts:171`
```

Why it matters: the daemon now reads the record of a removed work item, what it says of the chain, and the reversals it compares with the merged commit, in the copy its store holds. The work rewrote the paragraph of the store, the comment of the field `issue` and the head of `late-reversals.ts`. The places above state the same fact for the decisions, the chain and the late reversals, and still name the worktree alone. An agent that adds a reader by them would read a folder a person made at the path, which R8 forbids. The command printed five of the eight places. The others came from reading, so the list is a sample.

The two documents need their items under `## Rule changes` too.

```text
docs/architecture.md:389
  The daemon reads the file in the work item's worktree, whether or not it is committed, or, where an archive removed the folder, in the copy the archive's store holds, and names a block it cannot read without taking any value from it.
docs/architecture.md:431
  Where a work item's pull request reads merged, the daemon compares the record in the worktree, or in the copy the store of an archive that removed the folder holds, with the record at the head GitHub merged.
docs/architecture.ko.md:389
  데몬은 작업의 워크트리에서, 보관이 폴더를 지웠으면 보관 장소의 복사본에서 이 파일을 커밋 여부와 상관없이 읽고, 읽지 못한 블록은 읽지 못했다고 밝힐 뿐 그 블록의 값은 하나도 쓰지 않습니다.
docs/architecture.ko.md:431
  작업의 PR이 머지된 것으로 읽히면 데몬은 워크트리의 기록을, 보관이 폴더를 지웠으면 보관 장소에 있는 복사본의 기록을 GitHub이 머지한 head의 기록과 견줍니다.
apps/desktop/src/shared/protocol-chain.ts:100
  /** What a work item's records say of its chain, as the daemon last read them in its worktree, committed or not, or in the copy the store of an archive that removed its folder holds. */
apps/desktop/src/shared/protocol-work-item.ts:171
  The decisions of a merged work item that stand `reversed` in its worktree's record, committed or not, or in the copy of it the store of an archive that removed the folder holds, and not in the record at the merged commit, ...
apps/desktop/src/shared/protocol-work-item.ts:258
  What the work item's records say of its chain, as the daemon last read them in its worktree, or in the copy the store of an archive that removed its folder holds.
apps/desktop/src/daemon/daemon-parts.ts:142
  The late reversals: the decisions that stand `reversed` in a merged work item's record, in its worktree or in the store of an archive that removed it, and not at the commit that merged, ...
```

```aicd
verdict: fixed 6b2b6835d
answer: The eight places are rewritten. The Korean sentence of the decisions is worded so that "committed or not" stays with the worktree. To find the others, a script split `docs/`, the code, the role bundle and the tests into sentences and printed each one with a word for a worktree or a folder, a word for a record, a decision, a question, a step or a reversal, and a verb of reading or holding, and `git grep` searched for "committed or not" and "last read". That list is a sample: a sentence that names no place, or spreads the fact over two sentences, is not in it. Further places rewritten: the heads of `chain-records.ts` and `late-reversals.ts`; the comments of `NOTHING_RECORDED`, `NO_BLOCKS`, `NO_RECORD`, `readRecord` and `leftStep`; and that of `Daemon.decided`, which left the removed work item out of what it does not write. Places read and left, since each is true: the reads of work items that are not archived (`daemon-reads.ts`, `pull-request-watch.ts`, `daemon-repositories.ts`), the batch's read of a record, which drops an archived work item (`daemon-chain-start.ts`, `word-taken.ts`), the carry, which refuses one, and the reads at a branch's head (`readBackRecords`, `readRecordFile`, the ledger's export), which find the directory through the worktree, as their comments say. The round's `git grep` still prints `protocol-chain.ts:100`, `protocol-work-item.ts:259`, `docs/architecture.md:392` and `docs/architecture.md:434`, each of which goes on to name the store's copy. The items of `## Rule changes` are the orchestrator's.
location: `docs/architecture.md`, `docs/architecture.ko.md`, `apps/desktop/src/shared/protocol-chain.ts`, `apps/desktop/src/shared/protocol-work-item.ts`, `apps/desktop/src/daemon/daemon-parts.ts`, `apps/desktop/src/daemon/chain-records.ts`, `apps/desktop/src/daemon/late-reversals.ts`, `apps/desktop/src/daemon/records-sent.ts`, `apps/desktop/src/daemon/daemon-record.ts`, `apps/desktop/src/daemon/daemon.ts`
```

### 4. The head of `record-at-commit.ts` offers a branch's bare name, which git reads as a tag of that name

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/record-at-commit.ts:5`
evidence: executed `git rev-parse same refs/heads/same refs/tags/same` in a scratch repository that holds a tag and a branch of one name, read `apps/desktop/src/daemon/branch-issue.ts:35`
```

Why it matters: the head says "A commit is given by its id or by the name of a branch". Git gave the tag's commit for the bare name, with a warning. The one caller that names a branch passes `refs/heads/<branch>` for that reason (`branch-issue.ts:35`), and `apps/desktop/test/branch-issue.test.ts` holds a branch that is gone while a tag bears its name. H2 hands this module to later work, whose author would follow the head and read the tag's records as the branch's.

```ts
// commit is given by its id or by the whole name of a branch's ref,
// `refs/heads/<name>`, since git reads a bare name as a tag's first.
```

```aicd
verdict: fixed 0aac41f8d
answer: The head says what the round gives: a commit's id, or the whole name of a branch's ref, `refs/heads/<name>`. `git grep -n -i "name of a branch\|bare name" -- apps/desktop/src/daemon` prints this head and no other statement of the fact.
```

## Confirmations

What matched: the change does what #1878 asks. The case that opens "are the same in the lists before and after a restart" compares the decisions, questions, steps, times, unread lines, facts of the chain and late reversals of the two lists, also with the archived commit dropped (`apps/desktop/test/daemon-archived-record.test.ts`). The round read it, and saw it red with the wiring of the late reversals taken out.

What matched: the change does what #1877 asks. The lists, the row's function and the refusal of a press are held before and after a restart (`apps/desktop/test/daemon-archived-issue.test.ts`), and the sentence of a release's close (`apps/desktop/test/daemon-release-close.test.ts`). The round saw the first red with the wiring of the releases taken out, and the second with the wiring of the close taken out.

What matched: what worked before still works for a restore. A probe restored over a worktree the person had made at the path: it was refused with the person's file and the store standing, and once that worktree went the restore gave back the decision, the question and the step with their times, and the store went.

What matched: the seams the diff touches are held, but for finding 2. The round broke eight, and `## Probes` gives each.

The start's copying of files inside the run folder is not ended at five seconds, since `copyRecord` takes no signal. The limit's comments, the documents and the changelog speak of git, so none of them is wrong. A store that kept 20,000 files below the directory of records took 4.3 seconds, and 150 stores of 35 files took 0.6 seconds, so the round opens no finding.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line. Neither leaves a line to judge.

## Nits

| What differs | Location |
|---|---|
| Two bullets cite rows of `frame/plan.md` that moved or went with #1884: "row 2 there, on `frame/grounding.md` F7" names a row that no longer stands, and "row 6" is now the second row of *Alternatives considered*. | `agentory/threads/1798039751-an-archived-work-item-keeps-its-record-and-its-merge/frame/questions.md:6` and `:8` |
| H1 says that where no copy could be made the issue is read from the files the store kept. Where git holds the commit and the store cannot be written, `madeRecord` reads the issue from the commit too. | `agentory/threads/1798039751-an-archived-work-item-keeps-its-record-and-its-merge/frame/design.md` *Data & interfaces* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the built-app files, the repository-wide lint and the typecheck | the tree at the target | the orchestrator, by the broad run |
| A folder on a drive that is mounted and does not answer: `existsSync` of each work item's worktree runs on the daemon's thread at the start, for each work item no store answers for. The round read it and hung no drive. The frame leaves the repository whose git hangs to #1888 | `apps/desktop/src/daemon/daemon-record.ts` `goneByHand` | the orchestrator, for whether #1888 takes the worktree's folder too |
| A batch answered for a removed work item, whose own question to git comes before the refusal of finding 1 | `apps/desktop/src/daemon/daemon-word.ts:394` | the fix pass of finding 1 |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts`, a reversal pressed on a removed work item with four states of its path | the three sentences finding 1 quotes, and `FOLDER_REMOVED_SAYS` for a worktree on the work item's branch alone |
| the same file, a restore with a person's worktree on the branch at the path, then once it went | refused, with the file and the store standing; then done, with the record and its times back and the store gone |
| the same file, an archived work item whose kept folder is moved away over a start and moved back | at the start no decision, the branch's issue and the stored times as they were; with the folder back, the lists stay so until the restore, which gives the decision with its first time |
| the same file, a directory of records whose `trail` is a relative link to a folder elsewhere in the worktree | the lists count 1 round before the archive and 0 after it, since the copy holds the link as a link, as H1 states |
| the same file, `readAtStart` over 150 stores of 35 files, and over one store that keeps 20,000 files below the directory | 596 ms with 150 copies made; 4,282 ms with the copy made |
| `agentic mutate src/daemon/daemon-archive.ts`, 4 pairs, over `test/daemon-archived-record.test.ts test/daemon-archived-issue.test.ts test/daemon-archive.test.ts test/daemon-release-close.test.ts` | the read of the archived records at the start, the read at an archive and the read after a removal in part: red, in `daemon-archived-issue.test.ts` twice and in the case A3 of `daemon-archive.test.ts`; the manifest's issue before the read's: SURVIVED |
| `agentic mutate src/daemon/daemon-wiring-work-items.ts`, 2 pairs, over the same files | the store's record for the late reversals: red in the case of R1; the issue without a folder for the releases: red in `daemon-archived-issue.test.ts` |
| `agentic mutate src/daemon/daemon-wiring-word.ts`, 1 pair, over the same files | whether the folder was removed: red in the case of R8 |
| `agentic mutate src/daemon/daemon-wiring-pull-request.ts`, 1 pair, over the same files | the issue without a folder for the close: red in the case of I7 |
| the surviving pair again, over `test/test_tmp_named.test.ts`, which holds the lines finding 2 gives | green at the target, red with the break: `[null, [7, 8, 9], false]` |
| the surviving pair again, over `test/daemon-prerequisites.test.ts test/daemon-archive-panes.test.ts test/archived-record.test.ts test/daemon-record-reads.test.ts` | no verdict: the run spent its time waiting for the machine's slots. `git grep` finds no case there that takes the field `record` alone out of a manifest |
| `node scripts/test-in-electron.mjs test/test_tmp_word.test.ts`, the case of R8 with a reversal pressed with nothing at the path and with a plain folder there, over the fix finding 1 gives | green |
| `git merge-tree --write-tree HEAD origin/release/next` | exit 0, no conflict |
