# Review round 12: 1798667263-a-persons-act-holds-while-owlery-works

```aicd
target: 682a7620f16b8693c27c127268cd8306b132e50b, fixes 0badabe897445983632d35a801d9d978441ea406..682a7620f16b8693c27c127268cd8306b132e50b
```

The round reads the repair 682a7620f, which answers the second withheld inspection, and then every sentence of prose that phase 2 wrote or changed outside tests, each held against the paths of the code it covers. The places read stand under `## Confirmations`. Every finding is a sentence that says more than the code does. The code may stand in each, and the replacements mostly take a clause out.

## Findings

### 1. The rule on a rename, a delete and an archive still says more than the code in seven clauses

```aicd
severity: should
kind: promise not shown
location: `docs/architecture.md:92`, `docs/architecture.ko.md:92`, `docs/architecture.md:480`, `docs/architecture.ko.md:480`, `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/frame/design.md:75`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r12.test.ts` in `apps/desktop` of the clone; read `apps/desktop/src/daemon/stage-commit.ts:77`, `apps/desktop/src/daemon/chain-command-stages.ts:518`, `apps/desktop/src/daemon/daemon-work-items.ts:433`, `apps/desktop/src/daemon/archive-delete.ts:110`, `apps/desktop/src/daemon/daemon-archive.ts:313`, `apps/desktop/src/daemon/daemon-word.ts:448`, `apps/desktop/src/daemon/word-taken.ts:187`, `apps/desktop/src/daemon/branch-rename.ts:160`
```

Most of these clauses came with the build, and the repairs since answered others of the same paragraph one at a time. So the replacement gives the whole paragraph.

| The clause | What the code does | How settled |
|---|---|---|
| "no commit of Owlery's and no push or press of a person's runs in the worktree beside them" | The chain command in a pane commits a stage's record with Owlery's code and takes no turn (`AT_ONCE`), and a rename is refused for the daemon's chain alone, so the two can run side by side. A push typed in a terminal takes no turn either, as `gaps.md` *Not done* says. The Korean edition speaks of the press that opens the pull request, where the English one says "press" | Read |
| "A rename takes the turn before its first read" | It reads the store and the running chains before it asks for the turn, and again in it. Its first read of git is in the turn | Read |
| "first wait for what is under way there" | It waits for the turn. A git of a pane's session or a terminal is under way there too and is not waited for | Read |
| "as where a commit it waited for is one the person did not read", said of each of the three | It refuses a delete and an archive. A rename goes on over such a commit | Read |
| "does not undo an archive that keeps the folder [...] that the person was answered meanwhile", and "answers as done where the work item is archived then" | An archive that keeps the folder, asked while one that removes it ends the sessions, is answered as done without being carried out, and the folder is then removed. And where the plan changed too, the archive that waited is refused before it reads that the work item is archived | The first ran, the second read |
| "A person's word sent once a rename or a delete holds the turn [...] waits for it" | The answers of a batch ask git where the worktree stands before they take their place in the order. While the branch bears its new name and the store the old one, or the folder is gone and the work item is not yet, they are refused at once. What holds is that no word is written meanwhile | Read |
| "One sent once an archive has begun to end the sessions is refused at once" | It first waits for the commit under way in the order of the words. The probe held the commit of an earlier word, and the later word had no answer until that commit was let go | Ran |

Line 480 has the same fault as the sixth row: the answer to a word that is refused before its turn waits for nothing. Its other clauses hold.

```md
<!-- docs/architecture.md:92, the whole paragraph -->
- **A rename of a work item's branch, a delete of the work item and an archive that removes its folder take the worktree's turn too, so nothing else that takes that turn runs in the worktree beside them.** A rename takes the turn before its first read of git. A delete and such an archive first wait for the turn and then read what they decide by, so where that refuses them the work item's sessions run on and its chain goes on. They take the turn again once those sessions have ended. The stage that opens the chain's own pull request takes no such turn, so a delete or an archive waits for none of its pushes. In its turn each of the three reads again what it decides by, and renames or removes nothing where that no longer allows it. An act that waits does not undo an archive that keeps the folder, or the restore of such a one, that was carried out meanwhile: a delete, an archive that removes the folder and a removal of the repository then take neither the work item nor its folder away. No word of a person's is written while a rename or a delete holds the turn for its last reads. Until then words are written, also while a delete ends the sessions, and the delete is refused where such a word, or its commit, changes the list of what would be lost that the person read. An archive holds no word back, and a word that comes to be written while it ends the sessions or removes the folder is refused. While one of them waits for the turn it holds the order of its repository's changes, as a chain's start does. One whose turn comes after the daemon's close changes nothing.

<!-- docs/architecture.ko.md:92, the whole paragraph -->
- **작업의 브랜치 이름 변경, 작업의 삭제, 작업의 폴더를 지우는 보관도 워크트리의 차례를 잡으므로, 그 차례를 잡는 다른 일은 그 옆에서 그 워크트리에서 돌지 않습니다.** 이름 변경은 git을 처음 읽기 전에 차례를 잡습니다. 삭제와 폴더를 지우는 보관은 먼저 차례를 기다린 다음 판단에 쓸 것을 읽으므로, 거기서 거절되면 작업의 세션은 그대로 돌고 체인도 계속 갑니다. 그 세션이 끝난 뒤에 차례를 다시 잡습니다. 체인 자신의 PR을 여는 단계는 이 차례를 잡지 않으므로, 삭제와 보관은 그 단계의 푸시를 기다리지 않습니다. 셋은 모두 자기 차례에서 판단에 쓸 것을 다시 읽고, 더는 할 수 없게 되었으면 이름을 바꾸지도 지우지도 않습니다. 기다리는 일은 그 사이에 이루어진, 폴더를 둔 보관이나 그런 보관에서의 복원을 되돌리지 않습니다. 그때 삭제, 폴더를 지우는 보관, 저장소의 제거는 작업도 그 폴더도 없애지 않습니다. 이름 변경이나 삭제가 마지막으로 읽을 차례를 잡고 있는 동안에는 사람의 말을 적지 않습니다. 그 전에는 삭제가 세션을 끝내는 동안이라도 말을 적으며, 그 말이나 그 말의 커밋이 사람이 읽은 잃을 것의 목록을 바꾸면 삭제가 거절됩니다. 보관은 말을 기다리게 하지 않으며, 보관이 세션을 끝내거나 폴더를 지우는 동안 적힐 차례가 된 말은 거절됩니다. 셋은 체인의 시작처럼 차례를 기다리는 동안 자기 저장소의 변경 차례를 잡고 있습니다. 데몬이 닫힌 뒤에 차례가 온 것은 아무것도 바꾸지 않습니다.

<!-- docs/architecture.md:480, in place of "The window's answer to the word waits for that commit," -->
The window's answer that the word is written waits for that commit,

<!-- docs/architecture.ko.md:480, in place of "창이 그 말에 답하는 것은 그 커밋을 기다리고," -->
창이 그 말을 적었다고 답하는 것은 그 커밋을 기다리고,

<!-- frame/design.md:75, in place of "so no commit of Owlery's and no push or press of a person's runs in the worktree beside them" -->
so nothing else that takes that turn runs in the worktree beside them

<!-- frame/design.md:75, in place of "which the person was answered after its press" -->
which was carried out after its press
```

```aicd
verdict: fixed f835df605
answer: Both editions, line 480 and the row of the frame take the record's texts, but for three sentences of the paragraph. "In its turn each of the three reads again what it decides by" is "Each of the three reads git in the turn it acts in", since a rename reads git there for the first time, and neither a delete nor an archive reads there again which sessions run. "No word of a person's is written" has the daemon as its subject, since the order holds the daemon's writes alone. "Until then words are written" is "Before that neither holds a word back", since such a word can be refused for a reason of its own. The comment of `reverseDecision` in `protocol.ts` said that no act but a commit and a merge of the base holds a word back, and names the rename and the delete now. The rows of `phase-2.md` and of `gaps.md` that said the same of a commit, a push or a word are rewritten with it. Both nits of this record are taken.
location: `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/frame/design.md`, `apps/desktop/src/shared/protocol.ts`, `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md`, `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/trail/phases/phase-2.md`, `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/user-flow.md`
```

### 2. Comments of phase 2 say more than the code under them does

```aicd
severity: should
kind: unforeseen defect
recurs: round-5#1
location: `apps/desktop/src/daemon/daemon-word.ts:893`, `apps/desktop/src/daemon/daemon-word.ts:897`, `apps/desktop/src/daemon/daemon-work-items.ts:375`, `apps/desktop/src/daemon/daemon-work-items.ts:420`, `apps/desktop/src/daemon/daemon-work-items.ts:580`, `apps/desktop/src/daemon/daemon-work-items.ts:608`, `apps/desktop/src/daemon/daemon-work-items.ts:612`, `apps/desktop/src/daemon/daemon-work-items.ts:499`, `apps/desktop/src/daemon/daemon-archive.ts:357`, `apps/desktop/src/daemon/daemon-repositories.ts:289`, `apps/desktop/src/daemon/daemon-archive.ts:371`, `apps/desktop/src/daemon/daemon-archive.ts:389`, `apps/desktop/src/daemon/answered-meanwhile.ts:16`, `apps/desktop/src/daemon/acts.ts:82`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r12.test.ts` in `apps/desktop` of the clone; read `apps/desktop/src/daemon/worktree-loss.ts:211`, `apps/desktop/src/daemon/stage-commit.ts:77`, `apps/desktop/src/daemon/daemon-work-items.ts:433`, `apps/desktop/src/daemon/daemon-work-items.ts:687`
```

The function shared with round 5's finding is `deleteOne`, and the part of an archive that removes the folder, `removing`.

- `onWorkItem`, "nothing Owlery does there falls between the act's last read and its last write": the push of the chain's own pull request stage takes no turn, as the comments of `deleteOne` and `removing` say, so it can. And "a word is refused at once": it waits for a commit under way in its order first, as the probe showed.
- `renameWorkItem`, "One that is refused before it reads git waits for no turn": one that finds the work item archived, or its chain running, once its turn has come is refused before it reads git, and it waited for the turn.
- `renameWorkItem`, "in the worktree's next turn": the commit takes its place behind what was asked for while the rename ran.
- `deleteAsked` and `asked` wait "for what Owlery has under way in the worktree": they wait for the turn, which that stage's push does not take. The comments on the queue of a delete and of an archive, and the one on the first loop of a removal's deletes, say it as "what is under way in its worktree".
- `deleteOne`, "so what a session wrote as it ended, or an act wrote whose turn came before, is not removed unread": the stamp holds paths and not what the files hold, so a text written into a file that stood changed in the loss already is removed unread. Round 10's probe showed it for a word.
- `deleteOne` and `removing`, "no commit of Owlery's and no push or press of a person's": as the first row of finding 1. The sessions have ended by then, and a push from a terminal still takes no turn.
- `AnsweredMeanwhile`, "that wait for nothing": an archive that keeps the folder waits for the sessions to end (`endSessions`).
- `ActsUses.worktrees`, "each commit of Owlery's there": the chain command's commits in a pane take no turn.

An agent that changes one of these acts reads its comment for what it may rely on.

```ts
// daemon-word.ts, onWorkItem: in place of "so nothing Owlery does there falls between the act's last read and its last write."
so no other act of that turn falls between the act's last read and its last write.
// and in place of "a word is refused at once from when it begins to end the sessions on (`folderTakesNoWord`)."
a word that comes to be written while it ends the sessions or removes the folder is refused (`folderTakesNoWord`).

// daemon-work-items.ts, renameWorkItem: in place of "One that is refused before it reads git waits for no turn."
One that the store or the running chain refuses before it asks for that turn does not wait for it.
// and in place of "in the worktree's next turn"
in a later turn of the worktree

// daemon-work-items.ts, deleteAsked: in place of "waits for what Owlery has under way in the worktree, such as the person's own commit or the chain's"
waits for the worktree's turn, as behind the person's own commit or the chain's
// daemon-archive.ts, asked: in place of "it waits for what Owlery has under way in the worktree (`daemon-word.ts#WordSubject.onWorkItem`), such as the person's own push or the chain's commit"
it waits for the worktree's turn (`daemon-word.ts#WordSubject.onWorkItem`), as behind the person's own push or the chain's commit
// the comments on the two queues: in place of "then for what is under way in its worktree"
then for its worktree's turn
// daemon-repositories.ts, the first loop: in place of "once what is under way in its worktree has ended and its loss allows the delete"
once its worktree's turn has come and its loss allows the delete

// daemon-work-items.ts, deleteOne: in place of "so no commit of Owlery's and no push or press of a person's runs in the worktree beside what follows"
so nothing else that takes that turn runs in the worktree beside what follows
// and in place of "so what a session wrote as it ended, or an act wrote whose turn came before, is not removed unread"
so what a session as it ended, or an act whose turn came before, added to the loss is not removed unread
// daemon-archive.ts, removing: in place of "so no commit of Owlery's and no push or press of a person's runs in the folder beside what follows"
so nothing else that takes that turn runs in the folder beside what follows

// answered-meanwhile.ts:16
/** The archives that keep the folder, and the restores of such a one, as the daemon answered them. */

// acts.ts:82, in place of "each commit of Owlery's there"
the daemon's commits there
```

```aicd
verdict: fixed f835df605
answer: The record's texts, with these departures. `onWorkItem` says that no other act of that turn runs beside the act, and nothing of a last write, since an archive writes the store after its turn. It says too that the daemon writes no word meanwhile, in place of a word that is written or refused once the act has ended, since an answer of the batch can be refused before. `deleteOne` and `removing` wait once more "since another act can have taken it meanwhile", in place of "for what began meanwhile", which a push of the chain's own pull request stage does not hold for. The comment of `wordCommits` in `daemon.ts` and the one of `deleteWorkItem` in `protocol.ts` lose the same two clauses. No line that runs changed in `deleteOne` or `removing`, so their paths and the cases that hold them stand as the close of round-5#1 names them: each source file compiles to the same output without its comments as at 682a7620f.
location: `apps/desktop/src/daemon/daemon-word.ts`, `apps/desktop/src/daemon/daemon-work-items.ts`, `apps/desktop/src/daemon/daemon-archive.ts`, `apps/desktop/src/daemon/daemon-repositories.ts`, `apps/desktop/src/daemon/answered-meanwhile.ts`, `apps/desktop/src/daemon/acts.ts`, `apps/desktop/src/daemon/daemon.ts`, `apps/desktop/src/shared/protocol.ts`
```

### 3. The changelog's order of a commit beside a waiting act, and what goes on after a refusal, do not hold in each wait

```aicd
severity: should
kind: acted-on record
regression: round-9#1
location: `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/changelog.md:7`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r12.test.ts` in `apps/desktop` of the clone; read `apps/desktop/src/daemon/daemon-work-items.ts:433`, `apps/desktop/src/daemon/daemon-work-items.ts:665`, `apps/desktop/src/daemon/archive-delete.ts:110`
```

The unit is the sentence of the changelog on a commit asked for while an act waits. Its text is round 9's own replacement, taken whole: that round ran one wait of each act and wrote it as all of them. The frame (S7, S9) promises only that an act and a commit do not run side by side, and that the loss is read again.

- "A commit you ask for while a rename waits is made after it": a rename waits for the other changes of its repository first and asks for the worktree's turn after. The probe held such a change. The commit asked for after the rename was made at once, before it.
- "One you ask for while a delete or such an archive waits is made before it": not where the act already waits for its second turn, once the sessions have ended.
- "If the wait ended in a commit that you had not read of, [...] the sessions of the work item run on, its chain goes on": only in the first wait. The sentence two before it says the opposite of the second.
- "If you archived the work item and kept its folder, [...] that act does not undo it": as the fifth row of finding 1. Where the archive that removes the folder is ending the sessions, the other is answered as done and the folder goes.

```md
<!-- changelog.md:7: take out the sentences from "A commit you ask for while a rename waits is made after it" to "can have ended by then." -->

<!-- in place of "If the wait ended in a commit that you had not read of, a delete or such an archive removes nothing, the sessions of the work item run on, its chain goes on, and the dialog shows what would be lost." -->
If a commit was made meanwhile that you had not read of, a delete or such an archive removes nothing, and the dialog shows what would be lost. Where Owlery finds that commit before it ends the sessions of the work item, they run on and its chain goes on.

<!-- in place of "If you archived the work item and kept its folder, or restored it, while a delete, an archive that removes the folder or the removal of its repository waited, that act does not undo it, and the work item stays." -->
If an archive that keeps the folder, or the restore of such a one, was carried out while a delete, an archive that removes the folder or the removal of the repository waited, that act does not undo it, and the work item stays.
```

```aicd
verdict: fixed f835df605
answer: The sentences on a commit beside a waiting act are out, and the sentence on the archive that keeps the folder is the record's. The sentence on the refusal is narrower than the record's: it stands on what the dialog listed as lost or kept and not on a commit the person had not read of, since a commit that reached the remote before the delete's read can leave the list as it was, and the delete then goes on. It says that an open dialog reads that list again, since an archive's dialog shows what is kept. One sentence names a limit the item left out: none of the three waits for a commit or a push that a session in a pane makes. The last sentence speaks of a work item that is archived when the rename's turn comes, and not of one archived meanwhile, which can be restored by then.
location: `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/changelog.md`
```

### 4. The button of a dialog that waits is on again once the dialog is closed and opened

```aicd
severity: should
kind: promise not shown
location: `docs/design.md:491`, `docs/design.ko.md:491`, `apps/desktop/src/renderer/dialog.ts:55`
evidence: read `apps/desktop/src/renderer/dialog.ts:43`, `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md:32`
```

The rule says that these dialogs "keep their button off from its press until the answer", and the comment of `ask` that the button "stays off until the daemon answers". "Cancel" closes the dialog while the act waits, and the next opening turns the button on (`opened`). The row of `gaps.md` *Not done* on such a dialog says so, and that it takes a second press.

```md
<!-- docs/design.md:491, in place of "They keep their button off from its press until the answer," -->
While such a dialog stays open, its button is off from its press until the answer,
<!-- and, in the same sentence, in place of "they say so in that place" -->
it says so in that place

<!-- docs/design.ko.md:491, in place of "이 대화 상자들은 단추를 누른 때부터 답이 올 때까지 그 단추를 끄고," -->
이 대화 상자들은 열려 있는 동안 단추를 누른 때부터 답이 올 때까지 그 단추를 끄고,

<!-- dialog.ts:55, in place of "the dialog's button stays off until the daemon answers, which can take minutes" -->
the dialog's button stays off until the daemon answers or the dialog opens anew, and an answer can take minutes
```

```aicd
verdict: fixed f835df605
answer: The record's texts in both editions. The comment of `ask` is cut into two sentences. The node of `user-flow.md` that says that the button takes no second press holds it to the open dialog too.
location: `docs/design.md`, `docs/design.ko.md`, `apps/desktop/src/renderer/dialog.ts`, `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/user-flow.md`
```

## Confirmations

What matched: of the repair, "such as a carry in the worktree" and "for no act that takes none" in line 480, in both editions. A carry with a work item takes the order (`carry-place.ts#CarryPlaces.turn`), and so do what a cut stage left, each act of the chain's turn and a try of a word's commit. The person's acts of the Changes tab, a press, a route's commit, a wait's word and a batch of line comments take the turn alone.

The places read. Each `+` line of `git diff origin/release/next...HEAD -- docs apps/desktop/src` that is prose was read with its whole sentence. "Holds" means that no clause was found wrong.

| Place | What was read | Result |
|---|---|---|
| `docs/architecture.md:92`, `docs/architecture.ko.md:92` | Every sentence | Finding 1. These hold: the chain that goes on after a refusal at the first read, the pull request stage that takes no turn, the repository's order, the daemon's close, the list of what would be lost |
| `docs/architecture.md:480`, `docs/architecture.ko.md:480` | The sentence on the window's answer, its old clauses too, and the one before it | Finding 1, one clause. The sentence before it holds |
| `docs/design.md:491`, `docs/design.ko.md:491` | The sentences on the four dialogs: the place in the foot, the words after one second, what they say, the status line, the room, the end of the words | Finding 4, one clause. The rest holds |
| `docs/design.md:619` and `:737`, with the Korean edition | The view `rename-waits` and its entry in the list | Holds |
| `acts.ts` | The comment of `worktrees` | Finding 2 |
| `answered-meanwhile.ts` | The head and each comment | Finding 2, one comment. The head holds: every other archive and restore goes through the repository's order |
| `daemon-archive.ts` | `ARCHIVE_LATE`, `archiveWorkItem` and the comment on its queue, `planToRemove`, `asked`, `removing`, `removed`, the restore's refusal under a delete | Finding 2, in `asked`, `removing` and the comment on the queue. The rest holds |
| `daemon-line-comments.ts` | The comment on the branch read in the turn | Holds |
| `daemon-parts.ts`, `daemon-wiring-work-items.ts` | The comment of `answered` | Holds |
| `daemon-repositories.ts` | `removeRepository`, `leaves`, the two loops of the deletes | Finding 2, in the comment on the first loop. The rest holds |
| `daemon-word.ts` | `WordUses.archivingSays`, `personWrote`, `tryWord`, `inWorktree`, `onWorkItem` | Finding 2, in `onWorkItem`. The rest holds |
| `daemon-work-items.ts` | `LATE_RENAME`, `renames`, `renameWorkItem` and its comments, `saidAtClose`, `deleteWorkItem` and the comment on its queue, `lossToRemove`, `inDeleteTurn`, `deleteAsked`, `deleteOne` | Finding 2, in `renameWorkItem`, `deleteAsked`, `deleteOne` and the comment on the delete's queue. The rest holds |
| `daemon.ts:199` | The sentences on the three acts | Holds. The list of what takes the turn, which phase 2 left as it was, lacks what a cut stage left (`cut-stage-files.ts`) |
| `work-item-setting.ts` | `chainRuns`, `renameTaken` | Holds |
| `dialog-wait.ts` | The head, each comment, the words of the wait and of the refusal | Holds |
| `dialog.ts` | `waits`, `closedSays`, `opened`, `ask`, `refusedOnceClosed`, `refusalsInSight`, `roomOfEnds`, `workItemName` | Finding 4, in `ask`. The rest holds |
| `index.html` | The comments of the place and its room, and the markup of the four dialogs | Holds, with the look carried from rounds 5 to 9 |
| `removal.ts`, `renderer.ts`, `work-item-dialogs.ts` | The one comment changed | Holds |
| `changelog.md` | The two items of phase 2 | Finding 3. The item on the dialog holds |
| `user-flow.md` | The chart of a rename, a delete and an archive | Two nits |
| `frame/design.md` *Rule changes* | The first and the sixth row, which are phase 2's | Finding 1, in the first. The sixth holds |

Carried, not established again: the order of the locks, the look of the dialogs, and the limits of a commit, a push and another git command, from rounds 5 to 9.

Cases that drive another program: none, since the range changes no test file.

## Nits

| What differs | Location |
|---|---|
| The question "Is Owlery doing something in its folder, such as your commit or your push" leads to "The act waits for that", and the push of the chain's own pull request stage is not waited for. "Is Owlery doing something in its folder that the act waits for, such as your commit or your push" says it | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/user-flow.md:53` |
| "the sessions of the work item run on, unless something new began in its folder just as Owlery ended them": they have ended too where a session's own last writing changed what would be lost. "and the sessions of the work item run on, unless Owlery had ended them by then" says it | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/user-flow.md`, the node `not` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck at the target: `unverified`. The range changes documents, comments and records alone | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md` *Not verified* | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_r12.test.ts` in `apps/desktop`, a scratch file of the clone. An archive that removes the folder ends a pane that outlives its hangup by a second, and an archive that keeps the folder is asked meanwhile | The second was answered as done while the first was under way. The first then removed the folder. With a pane that outlived the wait, the second was answered as done and the first was refused |
| The same file: the commit of a word held, an archive that keeps the folder and ends the pane, then a second word | 600 ms later the second word had no answer while the archive was under way. It was refused once the commit was let go |
| The same file: a change of the repository held in its order, a rename of the branch asked behind it, then a commit of the index | The commit was made on the branch of the old name, before the rename. The rename followed once the change was let go |
