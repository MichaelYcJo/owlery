# Review round 24: 1798667263-a-persons-act-holds-while-owlery-works

```aicd
target: ac02567df5c4ebd38fec8dcbb47f9ad5275d3fae against 56dfadcb94eefc61ffaf77d5de6ccf0bc438053c
```

This round reads phase 4 on the finished phase 2, after the merges f7e7946fd and 9001a8427, and reads every sentence the phase writes. Nothing locks, nothing merges or opens beside an act, and no work is lost. Two findings stand, both on sentences.

## Findings

### 1. The answer of an archive says that Owlery opens no pull request, and one opens where the person restores the work item before the push ends

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/work-item-writes.ts:57`, `docs/architecture.md:717`, `docs/architecture.ko.md:717`, `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/changelog.md:12`, `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/user-flow.md:62`, `apps/desktop/test/work-item-writes.test.ts:69`, `apps/desktop/test/taken-away.ts:85`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_acts.test.ts -t "P1|P2"` in `apps/desktop` of a clone, a scratch file; `git grep -n "opens no pull request for it\|it opens none, and\|no pull request opens\|PR을 열지 않고, 그 답은\|Owlery opens no pull request, and" -- docs apps/desktop agentory/threads/1798667263-a-persons-act-holds-while-owlery-works ':!*/trail/*'`
```

What a person meets, seen in three runs. Owlery's push for the pull request is held at the remote. The person archives the work item and reads `Owlery had begun to push "Cleared work" to the branch owlery/cleared-work on origin, so that branch can stand there now. Owlery opens no pull request for it.` They restore it, and the push then ends.

| Who pushes | The archive | What follows |
|---|---|---|
| The chain's stage | Keeps the folder | One `gh pr create`. The chain says `Pull request #1 is open.` |
| The chain's stage | Removes the folder | The same |
| A press of "Open pull request" | Keeps the folder | One `gh pr create`. The press is answered with `pullRequestOpened` |

Why it matters: the sentence promises what comes later, and the code holds no such promise. `WorkItemWrites.held` keeps the opening back while the archive has no answer and while the work item is archived. The restore ends both, and the sending goes on.

It is a defect of this phase's own sentence and not an unmet item of #2218. The issue's three items speak of a removal of the repository, which nobody can take back, and they hold. The behaviour is right too: the person took the work back, and its route, or their own press, asks for the pull request. So no code but the sentence changes, and no row of `gaps.md` is owed.

The grep printed the seven places above and three lines of the frame: *Scope* 10, S19 and S20. S19 speaks of a change of the route and is true, and *Nits* names the other two with S25, which says it in other words. The other lines it printed speak of a settle, or of a route or a form that opens none. The search is a sample, since the same promise can stand in other words. I read the rest of the diff for it and found none.

The smallest true answer says what has happened by then, which holds for a delete, an archive and a removal alike. The same words go into the two test files. In a clone the cases of `work-item-writes.test.ts` and S25 passed with them. The other four places lose the clause, since the sentence that opens each rule or bullet says it already.

```text
apps/desktop/src/daemon/work-item-writes.ts:57, apps/desktop/test/work-item-writes.test.ts:69, apps/desktop/test/taken-away.ts:85
- Owlery opens no pull request for it.
+ Owlery has opened no pull request for that push.

docs/architecture.md:717
- Where an act pressed in that time is carried out, Owlery opens no pull request, and the act's answer names the branch that can stand on the remote.
+ Where an act pressed in that time is carried out, its answer names the branch that can stand on the remote.

docs/architecture.ko.md:717
- 그사이에 누른 치우는 일이 이루어지면 Owlery는 PR을 열지 않고, 그 답은 원격에 있을 수 있는 브랜치를 말합니다.
+ 그사이에 누른 치우는 일이 이루어지면, 그 답은 원격에 있을 수 있는 브랜치를 말합니다.

changelog.md:12
- If you removed, deleted or archived the work item, no pull request opens. If Owlery was pushing the branch for it right then, the branch can stand on GitHub, and the answer to your act names it.
+ If you removed, deleted or archived the work item while Owlery was pushing the branch for its pull request, the branch can stand on GitHub, and the answer to your act names it.

user-flow.md:62
- Where Owlery was pushing the branch of a work item you deleted or archived to open its pull request, it opens none, and the status line names the branch that can stand on GitHub
+ Where Owlery was pushing the branch of a work item you deleted or archived to open its pull request, the status line names the branch that can stand on GitHub
```

```aicd
verdict: fixed d7adb1741
answer: The words changed and the behaviour stands, as the round's direction gives it: an opening after the person's own restore is right. The act's answer now speaks of the push it met, the policy's sentence and the note name the branch alone, and *Scope* 10 of the frame says that an archive taken back before the push ended holds the opening back no longer.
location: `apps/desktop/src/daemon/work-item-writes.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/changelog.md`, `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/user-flow.md`, `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/frame/design.md`, `apps/desktop/test/work-item-writes.test.ts`, `apps/desktop/test/taken-away.ts`
```

### 2. Four comments still say that nothing holds the work item while a delete or an archive waits, though the pull request's stage now waits for it

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-archive.ts:311`, `apps/desktop/src/daemon/daemon-archive.ts:386`, `apps/desktop/src/daemon/daemon-work-items.ts:475`, `apps/desktop/src/daemon/daemon-work-items.ts:597`
evidence: executed `git grep -n "holds the work item\|held by nothing\|holds the$" -- apps/desktop/src/daemon/daemon-archive.ts apps/desktop/src/daemon/daemon-work-items.ts`; read `apps/desktop/src/daemon/work-item-writes.ts:96`, `apps/desktop/src/daemon/daemon-pull-request-stage.ts:178`, `apps/desktop/test/chain-act-refused.test.ts:69`
```

Why it matters: phase 2 wrote that until the act's turn has come "the work item is held by nothing, so its chain goes on beside the wait", and that a chain "that reaches its next step meanwhile finds nothing that holds the work item". Since phase 4 the press itself holds the push and the opening (`WorkItemWrites.held`). A chain that comes to its pull request waits for the act's answer, which `chain-act-refused.test.ts` and S26 pin. The phase added the new rule to the end of two of these comments and left the old one before it, so each of the two says both. Whoever changes the wait next reads that nothing holds.

The fix for the two at `asked` and `deleteAsked` takes the clause out.

```text
daemon-archive.ts:311
- the work item is held by nothing, so its chain goes on beside the wait and is not stopped by an archive that is refused there.
+ its chain goes on beside the wait, up to its pull request, and is not stopped by an archive that is refused there.

daemon-work-items.ts:475
- the work item is held by nothing, so its chain goes on beside the wait and is not stopped by a delete that is refused there.
+ its chain goes on beside the wait, up to its pull request, and is not stopped by a delete that is refused there.

daemon-archive.ts:385 to 388, and daemon-work-items.ts:596 to 598
- One it refuses ends no session, and stops no chain: a chain that reaches its next step meanwhile finds nothing that holds the work item.
+ One it refuses ends no session, and stops no chain.
```

```aicd
verdict: fixed d7adb1741
answer: Two comments say how far the chain goes on beside the wait, up to its pull request, and the other two no longer say what a next step finds.
location: `apps/desktop/src/daemon/daemon-archive.ts`, `apps/desktop/src/daemon/daemon-work-items.ts`
```

## Confirmations

What matched: whether the change does what the issue asks. Each item of #2218 *Done when*, in the cases its words cover:

- After the press of a removal no merge of a work item of it starts. Held for the watch and for a press of "Merge", while the removal waits for its turn (`daemon-merge-taken-away.test.ts`) and for a session to end (`daemon-merge-taken-away-pane.test.ts`), and where the press comes between the last look and the start of `gh`.
- A removal pressed while such a merge is under way is refused with a sentence that says why. Held for the watch's merge and the press's.
- A case holds each, and each is red with its look or its note taken out (*Probes*).

What matched: whether what worked before still works, each act against each write, in both orders. Ran where *Probes* says so, and read otherwise.

| Act | Push for the pull request | Opening | Merge |
|---|---|---|---|
| Rename of the branch | Refused while the chain runs. Beside a press it waits for the press's turn of the worktree, and then answers that the branch has an upstream and keeps its name. A press behind a rename sends nothing and says that the new name waits for its commit | The same | A rename pressed at the last read before the merge waits. The merge goes through, and the rename is then carried out |
| Delete, and a removal that deletes | The stage's push is not waited for, a press's is. Carried out, the branch named | Refused | Refused during it, and none starts after the press |
| Archive that removes the folder | As a delete | Refused | As a delete |
| Archive that keeps the folder | Carried out at once, the branch named | Refused | As a delete. Restored before the last look, the work item merges, and no answer had said otherwise |
| Removal of the repository | Carried out, each branch named | Refused | As a delete |
| Change of the route | Nothing more is sent, and the change is committed | It opens, and the change is committed after it, as `gaps.md` says | None is asked at the last look |

What matched: nothing locks. The stage waits for an act's answer and holds no turn of a worktree meanwhile. An act waits for the repository's changes and for the worktree's turn, and no holder of either waits for the chain. A press and a merge hold the worktree's turn and never wait for an act. At the daemon's close the queue passes over an act that waits, so its note ends and the chain's wait with it. Read in `change-queue.ts`, `daemon-word.ts`, `daemon.ts#Daemon.close`.

What matched: what the person was answered meanwhile holds together with the notes. A delete waits behind the stage's push, and an archive that keeps the folder is answered before it. The delete is then refused, the work item stays archived, and no pull request opens.

What matched: whether the tests protect the change. The seams the two merges touched were broken again, and each break is red (*Probes*).

What matched: the merges. The resolution of f7e7946fd keeps `.finally(asked.ends)` behind phase 2's turns and the push beside its words, and that of 9001a8427 joins `begins` and the body's new last argument in one call. Neither holds a change of its own.

What matched: the pane case. Its program ends once the case's folder is gone, before and after the hang-up, and with its folder there it outlives the hang-up until the case lets it go. The case is red where the look in the starting step is taken out.

What matched: the other sentences of the phase, read whole against the code: both rules and the two rewritten paragraphs of `docs/architecture.md` with their Korean twins, the headers and comments of `work-item-writes.ts`, `write-look.ts`, `release-removal.ts`, `merge-ask.ts`, `pull-request-send.ts`, `worktree-loss.ts`, `daemon-pull-request-stage.ts`, `daemon-open-pull-request.ts`, `daemon-repositories.ts` and `protocol.ts`, the sentences `writingSays`, `actWaitSays` and `askedNoneSays`, `changelog.md`, `user-flow.md` and the rows of phase 4 in `gaps.md`.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed one line:

- the pair of `daemon-open-taken-away.test.ts:213` and `:295` stands: the first holds the note of the chain's stage and its end once the stage stored the pull request, the second those of a press. Each of the two writes its note and ends it in a file of its own

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` it holds the run of a chain, and grew by the turn it takes again after a stage that was kept back.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` it holds the watch of pull requests, and grew by the note of its own merge, while what the note is stands in `work-item-writes.ts`.

One subject: `apps/desktop/src/daemon/daemon-work-items.ts` it holds the acts on a work item, and grew by the push a delete is given.

Cases that drive another program:

- `apps/desktop/test/daemon-merge-taken-away-pane.test.ts` "asks no merge where the removal comes once the last look let it": the start of the pane stands on the held last read, shown reached by `atLastRead`; the release of that read on the pane's program having set its trap, shown reached by the wait for its file; the read of the merges on the end of the watch's reads, shown reached by `readsOn`; the last reads on the removal's answer, awaited
- `apps/desktop/test/daemon-merge-taken-away.test.ts`, the watch's cases: each press stands on the held last read or the held merge, shown reached by the wait on that call, and the release on the press's arrival, shown reached by the answer to the message behind it; the reads after it on `readsOn`, the merged state in the lists or the answers, awaited
- `apps/desktop/test/daemon-merge-taken-away.test.ts`, the cases of a press of "Merge": each act stands on the held read of the message or the held merge, shown reached by the wait on the call; the reads after it on the answers, awaited
- `apps/desktop/test/daemon-open-taken-away.test.ts`, each case: the act or the change stands on the held step, shown reached by `waits`, and for the chain on the stage in the lists; the turn on the stage taken off the chain, awaited in the lists; the reads after it on the answers and the chain's end, awaited. The span in "waits for the answer of a delete" only grows on a slow machine
- `apps/desktop/test/chain-act-refused.test.ts` "goes on to the end of its route": the act stands on the held commit, shown reached by its wait; the read of the calls of `gh` on the stage begun and taken back, shown reached by the wait on the lists; the rest on the refusal and the chain's rest, awaited
- `apps/desktop/test/chain-pull-request-merge.test.ts` "merges, with no client connected": the archive stands on the merged state in the lists, shown reached by the requests answered after it
- `apps/desktop/test/write-look.test.ts`: each read stands on the end of the call the case awaits
- none in `apps/desktop/test/work-item-writes.test.ts`, `apps/desktop/test/merge-waits.test.ts`: calls in the case's own process; `apps/desktop/test/pull-request-send-head.test.ts`: a sending the case awaits; `apps/desktop/test/taken-away.ts`, `apps/desktop/test/watch-merge-last-read.ts`: helpers read with the cases above

Carried and not established again: what rounds 21 to 23 found of a delete's second read of the loss, whose code no commit changed since.

## Nits

| What differs | Location |
|---|---|
| *Scope* 10, S20 and S25 say that no pull request opens once the act is carried out. After a restore of an archive during the push one opens | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/frame/design.md` *Scope*, *User scenarios & acceptance* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck at the target: `unverified` | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md` *Not verified* | the orchestrator's broad run |
| The screenshot run, which the change of `apps/desktop/src/shared/protocol.ts` and `apps/desktop/src/daemon/chain/says.ts` selects: the first changed in comments alone, the second by one sentence | `agentory/config.json` *Check inputs* | the orchestrator, by the rule of `CLAUDE.md` on a heavy check |

## Probes

Each test run is `node scripts/test-in-electron.mjs` in `apps/desktop` of a clone at the target.

| Command | Result |
|---|---|
| `test_tmp_acts.test.ts`, P1 and P2: an archive, with and without the folder, and its restore while the push is held at the remote, by the stage and by a press | One `gh pr create` each, after the answer that Owlery opens none |
| The same, P3: a rename of the branch during a press's push | The press opens the pull request. The rename answers `The branch owlery/cleared-work has an upstream, origin/owlery/cleared-work, so it keeps its name.` |
| The same, P4: a press while the rename's git is held | The rename is `done`. The press is refused, since the head's routing names the old branch, and nothing is pushed |
| The same, P5: a delete that waits for its turn beside the stage's push, and an archive answered meanwhile | The archive is `done`, and the delete refused: `The work item was archived since you asked for its delete, so nothing was deleted.` No create |
| The same, P6 and P7: at the watch's last read before its merge, a rename, or an archive and its restore | One merge each. The rename is then `done` |
| The same, P8: a change of the route there to one that stops at the branch | No merge |
| `agentic mutate` of `daemon-archive.ts`: the note of an archive that keeps the folder, and of one that removes it, never ends | Red, red, in `daemon-open-taken-away.test.ts`: "has the act carried out while the push still runs" and "sends nothing from the press on" |
| The same of `daemon-work-items.ts`: the push not given to the read before the hold, nor to the last one | Red, red: "has a delete carried out whose turn comes once the push" |
| The same of `daemon-repositories.ts`, the same two for a removal that deletes | Red, red: the same case, its removal |
| The same of `daemon-pull-request-stage.ts`: the stage does not wait for the act's answer; it notes nothing | Red, red: S26, and "has each act refused while gh opens the pull request" |
| The same of `merge-ask.ts`: the merge is not noted | Red: "refuses each act while the call of the merge is under way" in `daemon-merge-taken-away.test.ts` |
| The same of `merge-ask.ts`: no look in the starting step | Red: the case of `daemon-merge-taken-away-pane.test.ts` |
| The same of `daemon-pull-request.ts`: the note of the watch's merge never ends | Red: "refuses each act while the call of the merge is under way" |
| The program of the pane case by itself: its folder moved away before and after a hang-up, the hang-up with the folder there, and the file that lets it go | It ends at once with 0 where the folder is gone. It outlives the hang-up with the folder there, and ends with 0 once the file stands |
| `work-item-writes.test.ts` and `daemon-open-taken-away.test.ts` with the words of finding 1, `-t "names\|S25"` | 29 cases passed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | The three files *One subject* names, at 1,000, 999 and 881 lines |
