# Review round 13: 1798667263-a-persons-act-holds-while-owlery-works

```aicd
target: eaf258aa38921519beb75712d181a6eaf7f7c0c2, fixes 682a7620f16b8693c27c127268cd8306b132e50b..eaf258aa38921519beb75712d181a6eaf7f7c0c2
```

The round reads the fix pass f835df605, which closes the four findings of round 12 with documents, comments and records. Each sentence the pass wrote was read against the code, those that depart from round 12's texts first. Every changed line of `apps/desktop/src` is a comment.

## Findings

### 1. The rule and a comment say that an archive waits for the turn before it reads anything, and it reads the store and the running chain before

```aicd
severity: should
kind: promise not shown
location: `docs/architecture.md:92`, `docs/architecture.ko.md:92`, `apps/desktop/src/daemon/daemon.ts:199`
evidence: read `apps/desktop/src/daemon/daemon-archive.ts:312`, `apps/desktop/src/daemon/archive-delete.ts:99`, `apps/desktop/src/daemon/daemon-work-items.ts:586`
```

The rule says that "a delete and such an archive first wait for the turn and then read what they decide by", and the comment of `wordCommits` that the two take the turn "before their first read". An archive that removes the folder first reads whether the work item stands, is being deleted, is archived, or has a running chain the person was not told of (`archiveTaken`). Any of these answers it with no wait for the turn, and it asks them again after the wait. A delete reads first whether the work item stands and an archive of it is under way (`deleteAsked`). What both read only after the wait is git.

Round 12 named this fault in the sentence on the rename, and read the one after it as holding. So the miss is that round's, and the sentence came with the build. A session that reads the rule would look for an archive beside a running chain to wait, and it is refused before it asks for the turn.

```md
<!-- docs/architecture.md:92, in place of "first wait for the turn and then read what they decide by," -->
first wait for the turn and then read git,

<!-- docs/architecture.ko.md:92, in place of "먼저 차례를 기다린 다음 판단에 쓸 것을 읽으므로," -->
먼저 차례를 기다린 다음 git을 읽으므로,

<!-- daemon.ts:199, in place of "the last two once before their first read and again" -->
the last two once before their first read of git and again
```

```aicd
verdict: fixed 55fd5dc33
answer: The three places take the round's words, and the row of `gaps.md` the nit's. The list in `daemon.ts` names what a cut stage left too.
location: `docs/architecture.md`, `docs/architecture.ko.md`, `apps/desktop/src/daemon/daemon.ts`, `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md`
```

## Confirmations

```aicd
confirms: round-12#1
```

```aicd
confirms: round-12#2
```

```aicd
confirms: round-12#3
```

```aicd
confirms: round-12#4
```

Each clause round 12 named is gone or true now, in both editions, in the frame's row, in the comments, in the changelog and in the rule on the dialogs. The departures from its texts, each against the code:

- "Each of the three reads git in the turn it acts in, and renames or removes nothing where what it read does not allow that": a rename reads the plan of its branch there, a delete the loss and an archive the plan of what it keeps (`planOf`, `lossToRemove`, `planToRemove`). It is truer than "reads again", since a rename reads git there for the first time.
- "The daemon writes no word of a person's while a rename or a delete holds the turn for its last reads": `personWrote` writes in `recordCommits`, which both hold for that time, and a build's start without the work it waits for is written in the worktree's turn itself. The chain command in a pane writes outside the daemon, so the daemon as the subject is right.
- "Before that neither holds a word back, nor does a delete while it ends the sessions": a rename and a delete's last turn join the order of the words only once their turn has come (`inWorktree`), and a delete's first wait never does.
- The changelog's refusal: the delete and the archive compare a stamp of what was read, so a change of the list refuses them, and a commit that leaves the list as it was does not. An open dialog reads its list again after a refusal (`renderer.ts#readAgain`), the loss for a delete and the plan for an archive.
- "None of them waits for a commit or a push that a session in a pane makes": such a git takes no turn. A delete and an archive end that session, and a rename runs beside it.
- "If the work item is archived when the turn of a rename comes, its branch keeps its name": `renameTaken` refuses it there.
- `onWorkItem`: "no other act of that turn runs beside it" and "so the daemon writes none meanwhile" hold, and so does the word refused while an archive ends the sessions or removes the folder. The second call of an archive and its first wait both hold no words.
- `deleteOne` and `removing`: "since another act can have taken it meanwhile" holds, and what was added to the loss changes the stamp, so it is not removed unread.
- `protocol.ts`, the comment of `reverseDecision`: a rename and a delete in its last turn take the order of the words, and an act that takes none holds no word back. The comment of `deleteWorkItem` lost the clause that nothing is removed unread, and what stands holds. The comments beside them, on a rename, an archive, a restore, a removal and the other words, were read too, and nothing in them is made false by phase 2.
- `daemon.ts:199`: "for what is under way" is out. The rest of the changed sentence is finding 1.
- The rows of `phase-2.md`, the row of `gaps.md` on a delete's waits, and the three nodes of `user-flow.md`: each holds. One row of `gaps.md` is a nit below.

Carried, not established again: the places round 12 read and this pass left as they were.

Cases that drive another program: none, since the range changes no test file.

## Nits

| What differs | Location |
|---|---|
| The row says that a delete or an archive "pressed on what no longer holds, as where a session started since, is refused only once its turn of the worktree has come". An archive whose work item got a running chain since is refused before it waits for that turn. "a delete or such an archive is refused over a session that started since the press only once its turn of the worktree has come, and not at once" says it | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md:34` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck at the target: `unverified`. The range changes documents, comments and records alone | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md` *Not verified* | the orchestrator's broad run |
