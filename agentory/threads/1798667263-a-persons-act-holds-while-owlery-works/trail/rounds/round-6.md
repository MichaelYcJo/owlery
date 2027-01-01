# Review round 6: 1798667263-a-persons-act-holds-while-owlery-works

```aicd
target: 99ead66d901eec8bdff8257763e8cef86b23aa4d, fixes b4ade5375..99ead66d901eec8bdff8257763e8cef86b23aa4d
```

The round verifies the fixes of round 5, in the part of issue #2198.

## Findings

### 1. The rule and the changelog say that a delete waits for every push of Owlery's, and it does not wait for the push of the chain's own pull request stage

```aicd
severity: should
kind: acted-on record
location: `docs/architecture.md:92`, `docs/architecture.ko.md:92`, `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/changelog.md:7`, `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/frame/design.md:75`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_push.test.ts` and `node scripts/test-in-electron.mjs test/test_tmp_chain.test.ts` P8, a delete while the push of the chain's pull request stage is held before git starts, and while it is held at the remote
```

Why it matters: the rule opens "so no commit, push or press of Owlery's runs in the worktree beside them", and the changelog says that a delete could remove the folder "while a commit or a push still ran in it" and that it now waits "until that has ended". The stage that opens the chain's pull request takes no turn of the worktree (`daemon-chain-run.ts:485`, `daemon-pull-request-stage.ts#runPullRequest`). In both probes the delete answered `done` and the folder was gone while the push still ran. Held at the remote, the push then ended, and the branch of the deleted work item stood on GitHub's side with no pull request. A person who reads the changelog trusts that nothing leaves the machine after "Delete". The next builder, who has the chain's own pull request to change (S19, S20), reads in the rule that the push is held already.

The act is as it was before this work item, so the finding is of the sentences. Round 5 ran the first of the two probes and wrote down what it saw, and did not see that the rule says otherwise. The close of its finding 1 says "A delete that comes while the chain's own stage pushes now waits for that push": it does not.

Having the stage take the turn is no small fix. Between the push and the opening the stage reads GitHub, and what it does there would have to be shown to take no turn itself. That belongs to the part that holds S20.

```md
<!-- docs/architecture.md, after "They take the turn once those sessions have ended." -->
The stage that opens the chain's own pull request takes no such turn, so a delete or an archive waits for none of its pushes.

<!-- docs/architecture.ko.md, after "차례는 그 세션이 끝난 뒤에 잡습니다." -->
체인 자신의 PR을 여는 단계는 이 차례를 잡지 않으므로, 삭제와 보관은 그 단계의 푸시를 기다리지 않습니다.

<!-- changelog.md, after "and a commit you ask for meanwhile waits for them." -->
A delete or an archive does not wait for the push with which Owlery's chain opens a pull request by itself, so the branch can still reach GitHub then.
```

In both editions the bold opening then reads "so no commit and no push or press of a person's runs in the worktree beside them", 「그 옆에서 Owlery의 커밋이나 사람이 시킨 푸시, PR을 여는 누름이 그 워크트리에서 돌지 않습니다」, and the row of `frame/design.md` `## Rule changes` says the same.

```aicd
verdict: fixed b148f5f6d
answer: The round's sentences stand in both editions of the rule, in the changelog and in the row of `frame/design.md` *Rule changes*, with the bold opening as the round gives it, and the comments of the two acts that said "no commit, push or press of Owlery's" say the same. The stage is not changed: the row of phase 4 in `frame/plan.md` says that whether it takes the turn is open to that phase, and what the two probes showed. In the close of round 5's finding 1 the sentence "A delete that comes while the chain's own stage pushes now waits for that push, where the round's probe read it ended" was wrong: a delete waits for no push of that stage. The nit is answered with a fix of the act, cc84cec4c, since what left the chain stopped stood in the units of this part: a delete, an archive that removes the folder and a removal that deletes held the work item from their press, so a chain whose commit they waited for met the hold at its next step. Each now waits and reads before it holds the work item, and holds it once the read allows it. A removal does so for each work item up to the first that is refused, and asks for the sessions the person was told of once more after the waits. The archive asks once more whether it is taken after its wait, since an archive that keeps the folder can be made meanwhile. The case is `chain-act-refused.test.ts`, for the three acts: at 99ead66d9 the chain reads `stopped`, and now it rests at the end of its route while the act still reads. The rule, the changelog and `gaps.md` say that the chain goes on, and the rule says that a word is refused at once from when an archive begins to end the sessions. The limit left stands in *Not done*: a chain that reaches its next step while the act ends the sessions stops, also where the act is then refused. Breaks: the archive's second question and the removal's second read taken out turned a case red. Three breaks of the removal's hold survived at first, the stop at the first refused work item, the second question for the sessions and the hold of the later work items, and are red since 78a4391a6 added two cases and with `daemon-resume.test.ts` in the run. Cases that drive another program: `apps/desktop/test/chain-act-refused.test.ts`: the act stands on the chain's commit being in the turn, shown reached by the file the held git writes, and on its own place in the turn, shown by `sentBehind`; the commit's end stands on the case; the read of the chain stands on its rest, and the act's read ends only after it; `apps/desktop/test/daemon-archive.test.ts`, "keeps the folder and answers as done": the second archive stands on the first's place in the turn, shown by `sentBehind`, and the push's end on its answer; `apps/desktop/test/daemon-repositories-panes.test.ts`, "holds no work item its removal is refused at": the start stands on the first pane's hangup, shown reached by what it prints, and the pane's end on the lines it is handed; "deletes none of the work items": the start stands on the removal's place in the turn, shown by `sentBehind`, and the turn's end on the start's answer.
location: `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/changelog.md`, `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/frame/design.md`, `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/frame/plan.md`, `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md`, `apps/desktop/src/daemon/daemon-work-items.ts`, `apps/desktop/src/daemon/daemon-archive.ts`
```

## Confirmations

```aicd
confirms: round-5#1
```
What holds: a delete and an archive wait for what is under way before their first read. With that wait taken out of either act, its case read the pane ended during the wait. With the second wait of a delete taken out, the case of what begins while the sessions end turned red, and so did the case of a word sent during a delete.

The order of the locks holds with one wait more. The first wait takes the worktree's turn inside the repository's order, as the second does, does nothing in it and gives it back, and the sessions end between the two with the turn free. It takes no order of a person's words. A removal of a repository runs `deleteOne` for one work item after another inside its own step, so it takes no other order either. What a commit's own limit ends is said by that commit, in the words of `bounded-git.ts#overdue`, and the act that waited goes on.

```aicd
confirms: round-5#2
```
What holds: the words and the refusal stand over the buttons at any scroll. With the place put back above the foot, the cases of the delete and of the removal turned red, and with the act's name taken from the status line, the case of the delete did.

What matched: the place in the foot, read in all four dialogs at 1440 by 900, at 900 high and 200 %, at 600 high and 200 %, and at 400 and 300 high. The words stood whole over the buttons in each, and nothing moved from rest to the words. A refusal of 24 lines grows the place to five and a half lines and scrolls there, and in the lowest window the heading and two lines of the dialog stay above it. By the keyboard, Tab reaches a place that scrolls, with a ring round it, the arrow keys scroll it, and Tab goes on to "Cancel". Both places stand in the page's accessibility tree from the opening on, the words as `polite` and the refusal as `alert`, as before the fix, so the words are announced as they come. No screen reader was run.

What matched: the look at rest. About 90 points stand between the last words and the buttons, less than before, and a list longer than the window shows down to the buttons. None of the four reads as a fault. Both committed shots show the words in three lines with nothing moved.

What matched: the sentence of a refusal after "Cancel". `The rename of "Fix the "redirect" of "login"": The branch ...` reads well enough with quotes inside quotes, since the colon ends the name. A name of 280 characters wraps in the sidebar's foot and is cut nowhere. For a removal the refusal names the work item after the repository, as `The removal of "project": Stored: What the delete would remove has changed.`

What matched: `user-flow.md`, both editions of `docs/design`, and the rest of the changelog. Each says what the code does.

Carried, not established again: the crafter's choices, the reads at the turn and phase 1, from rounds 1, 2 and 5.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed the three lines round 5 judged and one more:

- `paired`, `daemon-archive-panes.test.ts:115` with `daemon-work-items-archive-panes.test.ts:380`: both stand. Each holds the second wait of its own act, in another function.

One subject: `apps/desktop/src/daemon/daemon-work-items.ts` and `apps/desktop/src/renderer/index.html` grew by the first wait and by the place in the foot, which are their subjects as round 5 names them.

Cases that drive another program:

- `apps/desktop/test/daemon-work-items-archive-panes.test.ts` and `apps/desktop/test/daemon-archive-panes.test.ts`, "lets a pane run on": the act stands on the commit or the push in the turn, shown reached by the file its hook writes; the reads of the pane stand on the act's place in the turn, shown by `sentBehind`, and on the answer.
- the same two files, "waits, once": what takes the turn stands on the sessions being ended, shown reached by what the pane prints at the hangup; the pane's end stands on the lines it is handed, and the wait for it on a limit of 60 s.
- `apps/desktop/test/daemon-work-items-archive.test.ts` and `apps/desktop/test/daemon-archive.test.ts`: the hook moved into `heldHook`, with the conditions round 5 lists.
- `apps/desktop/test/dialog-wait-app.test.ts`, "keeps the words that the act waits": the press stands on the losses being drawn and the button on, shown reached by the wait on both; the reads stand on the words or the refusal, and on the losses being drawn again; the size stands on the page having it.
- none in `apps/desktop/test/daemon-work-items-cases.ts`, a helper whose callers are above, and `apps/desktop/test/dialog-wait.test.ts`, a unit.

## Nits

| What differs | Location |
|---|---|
| *Not done* does not say that a delete or an archive refused right after a commit of the daemon's own chain can leave that chain stopped, with "The chain stopped: work item 1 is being deleted." (probe P9). It is older than this work item, and it stands beside the sentence that a refusal leaves the sessions running | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md` *Not done* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck at the target: `unverified`, as `gaps.md` says | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md` *Not verified* | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_push.test.ts` in `apps/desktop`, a scratch file of the clone: a delete while the stage's push is held before git starts | The delete answered `done` during the push, and the folder was gone. The remote got no branch, since git then started in no folder |
| `node scripts/test-in-electron.mjs test/test_tmp_chain.test.ts`: P7, a delete while the chain commits a stage's record; P8, a delete while the stage's push stands at the remote; P9, as P7 with a read of the loss that takes 1.5 s | P7: refused after the commit, and the chain went on. P8: done during the push, and the branch stood on the remote afterwards, with no call of `gh`. P9: refused, and the chain stopped |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_app.test.ts`: the four dialogs at five sizes, at rest, waiting and refused; the keyboard and the accessibility tree; the status line | As the confirmations say |
| Five breaks, one at a time: the first wait of a delete, its second, the first of an archive, the place out of the foot, the status line without the name | Each turned its cases red |
| `git merge-tree --write-tree` of the target with the release branch at e0c95e242, and of the target with a squash of the first part on that commit | The first merges clean. The second conflicts in the work item's own records alone |
