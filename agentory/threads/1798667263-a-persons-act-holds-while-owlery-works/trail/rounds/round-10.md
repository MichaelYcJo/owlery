# Review round 10: 1798667263-a-persons-act-holds-while-owlery-works

```aicd
target: 81105ed7cfa98441d77f59dee6434c4cadd91c23, fixes fe7fd03ed99dfbb856fba58131bb02a0f0ccabf3..81105ed7cfa98441d77f59dee6434c4cadd91c23
```

The round reads the repair 81105ed7c, which answers the inspector's three reasons with documents, comments and records, and the close of round 9's finding. The merge 64156c809 of the base stands in the range too. The round judges each sentence the repair writes against the code, and searched once for other statements of the same fact.

## Findings

### 1. The rule says that a delete is refused wherever a person's word came before its last turn, and a delete can be carried out and take the word with it

```aicd
severity: should
kind: promise not shown
regression: round-9
location: `docs/architecture.md:92`, `docs/architecture.ko.md:92`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r10.test.ts` in `apps/desktop` of the clone; read `apps/desktop/src/daemon/worktree-loss.ts:211`, `apps/desktop/src/daemon/daemon-work-items.ts:586`, `apps/desktop/src/daemon/daemon-word.ts:376`
```

The unit is the sentence 81105ed7c wrote into both editions: "One sent before that does not wait for it, also while a delete ends the sessions, and a delete is then refused as at any change the person did not read." The frame's rule (`frame/design.md` *Rule changes*, the first row) says nothing of a word. The repair added the sentence in answer to the inspection, whose run had a delete refused, and wrote that one outcome as the only one.

Its first half holds. Its second half holds only where the word changes the list of what the delete would remove. The delete compares that list, and the list names a changed file by its path and not by what it holds (`worktree-loss.ts#readLossToRemove`, the `status` in `stamp`). So a word written into a record that stood uncommitted in that list already changes nothing there until a commit holds the word. No commit is made while an agent of the work item works.

The probe held a push, asked for a forced delete behind it, and then sent a reversal. The reversal was answered as done at once in each of four states:

| The record before | The agent | The delete |
|---|---|---|
| Committed | At rest | Refused, "What the delete would remove has changed. Read it again." |
| Committed | Working | Refused, the same |
| Not committed | At rest | Refused, the same: the word's commit came first |
| Not committed | Working | Carried out. The folder and the word in it are gone |

Why it matters: a session that reads the rule takes it that no word a person was answered for goes with a delete, and builds or answers by that. The code may stand. The person forced the delete over a list that named the record's file, and the sentence alone claims more than that.

```md
<!-- docs/architecture.md:92, in place of ", and a delete is then refused as at any change the person did not read." -->
. The delete is then refused where the word, or its commit, changes the list of what would be lost that the person read. A word in a record that stood uncommitted in that list, and that no commit holds yet, does not change it, and the delete removes the word with the record.

<!-- docs/architecture.ko.md:92, in place of "그 전에 보낸 말은 삭제가 세션을 끝내는 동안이라도 기다리지 않으며, 그러면 삭제는 사람이 읽지 않은 다른 변경이 있을 때처럼 거절됩니다." -->
그 전에 보낸 말은 삭제가 세션을 끝내는 동안이라도 기다리지 않습니다. 그러면 그 말이나 그 말의 커밋이 사람이 읽은 잃을 것의 목록을 바꾸는 때에 삭제가 거절됩니다. 그 목록에 이미 커밋되지 않은 채로 있던 기록에 적히고 아직 어느 커밋에도 없는 말은 목록을 바꾸지 않으므로, 삭제가 기록과 함께 그 말도 지웁니다.
```

```aicd
verdict: fixed ea5c1ad24
answer: Both editions say that the delete is refused where the word, or its commit, changes the list of what would be lost that the person read. The record's second sentence, on a word in a record that stood uncommitted in that list, is left out of the rule: the rule as it stands claims nothing of it. The nit is taken.
location: `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md`
```

## Confirmations

```aicd
confirms: round-9#1
```

The changelog at the target says what round 9's probe showed: a commit asked for while a rename waits is made after it, on the branch of the new name, and one asked for while a delete or an archive that removes the folder waits is made before it, with the act then refused and the sessions ended or not. The inspection ran the order again for the rename and the delete. The search for the old wording leaves only the rounds and the inspection that quote it.

What matched: the rest of `docs/architecture.md:92` and `:480` with their Korean editions. A word sent once a rename or a delete holds the turn for its last reads waits for it: the rename has one turn, from its first read to the store, and the delete its second. Line 480 names the same two acts at the same moment, and says that no other act of the worktree holds an answer. A word is refused at once from when an archive begins to end the sessions. Each edition says what the other says, the finding's sentence included.

What matched: the docstrings of `personWrote`, `inWorktree` and `onWorkItem` in `daemon-word.ts`. `holdsWords` is true at the rename (`daemon-work-items.ts:437`) and at the delete's last turn (`:665`), and false at the delete's first wait (`:590`) and at both waits of an archive (`daemon-archive.ts:380`, `:401`).

What matched: the comment of `WAITING_ACTS` in `dialog-wait.ts`. A rename of the name alone runs at once but behind an earlier rename of the branch. An archive that keeps the folder enters neither order. A removal always takes the order of its repository's changes, and asks for a worktree's turn only where it deletes the work items.

What matched: "are not held here" in `daemon-repositories.ts:289`. The first loop holds the work items before the first refused one. The second asks each again and holds it just before its own delete, so one the first loop left out can be held there, and "never" was wrong.

What matched: `trail/phases/phase-2.md:34`. A word sent once the delete holds its last turn is refused once the delete has ended, which the case "refuses a reversal sent while the work item is being deleted" holds.

What matched: the merge 64156c809. It brought #2257 and #2251: the suite's launcher, test files and `docs/testing` in both editions. Each of those files is the base's to the byte at the target, and none is a file of this work. Nothing of phase 2 is undone.

The search for other statements of the same fact read each sentence of `docs`, `apps/desktop/src` and the work item's records that names a rename or a delete beside a person's word. It is a sample, since another wording escapes it. It found the lines above, the row of `gaps.md` below, and the row "The delete" of `trail/phases/phase-2.md`, which speaks of the last turn and holds. None still says the old thing.

Carried, not established again: the order of the locks, the waits, the look of the dialogs and the removal, from rounds 5 to 9, and the four lines of `case-candidates.mjs`, since the range changes no case of this work.

Cases that drive another program: none in the repair, which changes no test file. The test files of the range came with the base.

## Nits

| What differs | Location |
|---|---|
| The row on a delete's waits says that a word which changes what would be lost has the act refused "with the sessions already ended". A word sent during the first wait is met by the first read, and the sessions run on: in the probe the pane was alive after the refusal. "With the sessions ended by then, where it came after the first read" says it | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md` *Not done* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck at the target: `unverified`. The repair changes comments in three files of `apps/desktop/src` and no line that runs | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md` *Not verified* | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_r10.test.ts` in `apps/desktop`, a scratch file of the clone: a push held by a hook, `readLoss`, a forced delete behind the push, then `reverseDecision`, and the push refused. Four states: the record committed or not, a pane's agent working or none | As the table of finding 1 says |
| The same with `-t "works true"`, and the panes read after the answer | The record committed: the delete refused and the pane alive. Not committed: the delete done, and no pane, folder or word left |
