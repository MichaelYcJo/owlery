# Review round 7: 1798667263-a-persons-act-holds-while-owlery-works

```aicd
target: 7d36648161040c5a50e85939a54990df07fde997, fixes 99ead66d901eec8bdff8257763e8cef86b23aa4d..7d36648161040c5a50e85939a54990df07fde997
```

The round verifies the fix pass of round 6, in the part of issue #2198.

## Findings

### 1. A work item that the person archives with its folder kept, while its delete waits, is archived, answered as done, and then deleted

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-work-items.ts:473`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_kept.test.ts -t K1`, an archive that keeps the folder, made while a delete waits for the person's commit
regression: round-6#1
```

Why it matters: the delete now holds the work item only once its wait is over (`daemon-work-items.ts:473-474`). `archive-delete.ts#archiveTaken` refuses an archive only while the delete holds the work item, and an archive that keeps the folder does not wait behind the delete (`daemon-archive.ts`, the end of `archiveWorkItem`). In the probe the archive answered `done`. The commit then ended without changing anything, and the delete answered `done` too: the folder was gone, the branch with a commit that was pushed nowhere was gone, and the work item stood in no list. With the hold put back to the press, as at 99ead66d9, the archive was not carried out.

Who meets it: a person who presses "Delete", sees that it waits, thinks again and presses "Cancel". The dialog said that "Cancel" does not take the delete back. The work item still stands in the list, so the person archives it and keeps the folder, which is the one act the window offers that keeps the work. Owlery answers that it is archived, and seconds or minutes later deletes it. What it costs is the commits and the files that stood only there, and nothing brings them back. It is rare: it takes a wait, which a commit with slow hooks or a push gives, and a change of mind within it. The loss is one the person read and confirmed before, so it is no `must`.

An archive that removes the folder already looks again after its wait and gives way to such an archive (`daemon-archive.ts`, the second `take()`), and a rename gives way to an archive made meanwhile. The delete is the one act that does not. The fix is two lines. It reads the state at the press, so it holds for a delete that waits behind another change of the repository too. A delete of a work item that was archived before the press goes on as today.

```ts
// apps/desktop/src/daemon/daemon-work-items.ts, the first line of `deleteWorkItem`
    const archivedAt = this.store.workItem(message.id)?.item.archivedAt;

// the same method, between `await this.deleteAsked(id, stamp, force);` and `this.deleting.add(id);`
        // An archive that keeps the folder does not wait behind this delete, and the person who made it meanwhile was answered that the work item is kept.
        if (this.store.workItem(id)?.item.archivedAt !== archivedAt) throw new Error("The work item was archived since you asked for its delete, so nothing was deleted.");

// apps/desktop/test/daemon-work-items-archive.test.ts, before "deletes nothing where the daemon closes while the delete waits"
  it("deletes nothing where the person archived the work item and kept its folder while the delete waited (#2198, round 7)", async () => {
    const { c, daemon: d, made, workItem, ends } = await committing();
    expect(await sentBehind(d, c, workItem.worktree, deletes(2, workItem.id, (await lossOf(c, workItem.id)).stamp))).toBe("waits");
    c.send({ type: "archiveWorkItem", requestId: 3, id: workItem.id, running: NONE_RUNNING });
    await c.message("done", (m) => m.requestId === 3);
    ends(1);
    expect(await c.until(() => c.messages.find((m) => (m.type === "done" || m.type === "error") && m.requestId === 2))).toEqual({ type: "error", requestId: 2, message: "The work item was archived since you asked for its delete, so nothing was deleted." });
    expect([existsSync(workItem.worktree), git(made.repo, "branch", "--list", "--format=%(refname:short)", "owlery/*").trim(), d["parts"].store.workItem(workItem.id)?.item.archivedAt]).toEqual([true, branchOf(workItem), expect.any(Number)]);
  });
```

The case is red at the target and green with the two lines, and the rest of its file stays green. A removal of the repository that deletes its work items is left out: it names each of them, archived ones too, so an archive meanwhile does not say that the person wants one kept.

```aicd
verdict: fixed f1a12105f
answer: The delete is refused with the round's sentence, and the rule stands once, in `answered-meanwhile.ts`: an act that waited does not undo what the person was answered of the work item after its press. The paste-ready comparison of `archivedAt` was not taken, since an archive and its restore meanwhile leave it as it was at the press: the archives that keep the folder and the restores of such ones, the two that wait for nothing, are noted as they are answered, and each waiting act asks what was noted since its press. A delete, an archive that removes the folder and both kinds of removal of a repository ask it. The round left the removal out, and the orchestrator asked for it: it is refused at the work item, by its name, and the repository stays. An archive that removes the folder still answers as done where the work item is archived then. A restore asked for while a delete holds the work item is refused now, as an archive was: before, it was answered as done and the work item deleted. The rule in both editions, the changelog and the row of `frame/design.md` *Rule changes* say so, and "In that turn", which stood behind the sentence of round 6, reads "In its turn". The nit is taken: the row of *Not done* names a commit the person asks for while the act waits. Cases: "what the person was answered while an act on the work item waited" in `daemon-work-items-archive.test.ts`, one in `daemon-archive.test.ts` and two in `daemon-repositories-panes.test.ts`. Against the code of 7d3664816 the cases that expect a refusal fail; the delete of a work item archived before the press goes on in both. Six breaks: the question of each kind of removal, of the archive, of a restore under a delete, and the note of a restore. Five turned a case red at once. The removal's question before it ends the sessions survived, since it asks once more after them, and is red with the second case of that file, "ends no session", committed after the fix. Cases that drive another program: `daemon-work-items-archive.test.ts`: the act stands on the commit in the turn, shown reached by its hook's file, and on its own place behind it, shown by `sentBehind`, the archive and the restore on the act standing there, and the commit's end on their answers; "that restore is refused": the restore stands on the delete holding the work item, read from the daemon, and the delete's last turn on the restore's answer; `daemon-archive.test.ts`: the push in place of the commit, with the same conditions; `daemon-repositories-panes.test.ts`, "keeps the repository": the archive stands on the first pane's hangup, shown reached by what it prints, the first pane's end on the archive's answer; "ends no session": the archive stands on the delete and the removal in the queue, shown by `sentBehind` for the delete and by the order of the messages for the removal, and the turn's end on the archive's answer.
location: `apps/desktop/src/daemon/answered-meanwhile.ts`, `apps/desktop/src/daemon/daemon-work-items.ts`, `apps/desktop/src/daemon/daemon-archive.ts`, `apps/desktop/src/daemon/daemon-repositories.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/changelog.md`, `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md`, `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/frame/design.md`
```

## Confirmations

```aicd
confirms: round-6#1
```
What holds: both editions of the rule, the changelog and the row of `frame/design.md` *Rule changes* say that the stage which opens the chain's pull request takes no turn, and that a delete or an archive waits for none of its pushes. The bold opening names the commits and what a person asks for. The row of phase 4 in `frame/plan.md` leaves open whether the stage takes the turn. Read again in both editions: they say the same, and nothing there claims more than the code does.

What matched: a refused act leaves the chain going. With the hold of a delete put before its wait, the case of `chain-act-refused.test.ts` for the delete read the chain `stopped`, and the two others stayed green.

What matched: what the hold kept out before, asked for while a delete and an archive that removes the folder wait for a commit. Each was sent to a daemon with the act shown waiting:

- A session: it starts, and the act is refused with "A session started since you looked", with the session alive and the folder there. A resume starts through the same check (`daemon-resume.ts:227`).
- A word: it is written at once, and the act is refused, since what would be lost changed.
- A rename of the name alone: done at once, and the act follows. A rename of the branch, a chain started by hand, the same act a second time and a removal of the repository wait behind the act, and each is answered in its turn: the first three with "no work item 1", or that it is archived, and the removal with `done`. No two acts ran at once.
- An archive that keeps the folder: finding 1 for the delete. The archive that removes the folder gives way to it.
- A commit the person asks for meanwhile: it runs, and the act is refused where it changed something. The first nit is what that costs.
- A merge the watch finds, read and not run: `daemon-pull-request.ts:855` asks whether something starts in the work item, so the merge the person handed to Owlery can now be made during the wait. It removes nothing, and it is the merge that would have been made had the person pressed a moment later.
- The repository's settings: `setRepository` read no hold before and reads none now.

What matched: no wait stands in a ring. `deleteAsked` takes the worktree's turn inside the repository's order, does nothing in it and gives it back before it reads. It takes no order of a person's words. The work item it holds from before the wait is the store's own object (`repositories.ts#setWorkItem` writes into it), so a branch the daemon followed meanwhile is the one it reads.

What matched: the archive asks a second time whether it is taken. With that taken out, its case read the folder removed. What the person of the first press reads: the dialog closes as done, the work item is archived and its folder stands. "Done" is short of true, since the folder that was to go is still there. It is that person's own later choice, nothing is lost, and the archived work item can still be deleted, so it is no finding.

What matched: the removal of a repository. A session cannot start between the second check and the delete of a later work item in any that its first pass allowed, since all of those are held by then. It can start in one that the first pass refused. The second pass then refuses that one again for its loss, or, where the loss allows it by then, for the session. With the second check taken out, its case turned red. The work items before the refused one are gone, as before this work item, and the refusal names the one it stopped at. The cost of the change is one more read of each loss.

What matched: `closedSays`. An answer the open dialog takes now drops the entry, `done` drops it, and a refusal that finds the dialog closed takes it out as it is used. Read, not run: the map was never seen by a person, and it held a few bytes for each refusal until the window reloads.

What matched: the row of `gaps.md` *Not done* on a chain that reaches its next step while the act ends the sessions. The sentences are the ones `work-item-start.ts#whyNothingStarts` gives. It takes a chain between two stages in the seconds in which the act ends sessions, and then a refusal, by a pane that does not end or by a commit that began meanwhile. A person will hardly meet it, and starting the chain again is one press.

Carried, not established again: the place of the words in the foot, the status line and the crafter's choices, from rounds 1, 2, 5 and 6.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed the four lines the earlier rounds judged and no other: three `paired`, each of which holds its own act in another function, and `unreached` for `VIEWS` of `screenshots.ts`, which the screenshot run reads.

One subject: `apps/desktop/src/daemon/daemon-work-items.ts` grew by the first read of a delete, which is its subject as the earlier rounds name it. The other paths of the notice did not grow in this range.

Cases that drive another program:

- `apps/desktop/test/chain-act-refused.test.ts`: the act stands on the chain's commit in the turn, shown reached by the file the held git writes, and on the act standing behind it, shown by `sentBehind`. The chain's end is read from the lists while the act's own read is held by the case. The refusal is read from the act's answer.
- `apps/desktop/test/daemon-archive.test.ts`, "keeps the folder and answers as done": the second archive stands on the push in the turn, shown reached by its hook, and the release on the second archive's answer.
- `apps/desktop/test/daemon-repositories-panes.test.ts`, "holds no work item": the start stands on the first pane having said that it was hung up, and the pane's end on the lines it is handed. "deletes none of the work items": the start stands on the removal in the turn, shown by `sentBehind`, and the release on the start's answer.

## Nits

| What differs | Location |
|---|---|
| A commit that the person asks for while the delete waits begins before the delete ends the sessions and not "while the sessions end". It is made, the delete is refused for it, and the sessions are ended by then (probe K2). The person resumes them. Before the range that commit was refused, since the work item was being deleted | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md` *Not done* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck at the target: `unverified`, as `gaps.md` says | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md` *Not verified* | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_window.test.ts` in `apps/desktop`, a scratch file of the clone: nine requests, one at a time, while a delete and while an archive that removes the folder waits for a commit that is then refused | As the confirmations list them. No second act ran beside the first, and every request was answered |
| `node scripts/test-in-electron.mjs test/test_tmp_kept.test.ts -t K1`: a commit pushed nowhere, a delete that waits, and an archive that keeps the folder | At the target both answered `done`, and the folder, the branch and the work item were gone. With the hold put back to the press, the archive got no `done`. With the fix, the delete was refused and all three stood |
| `node scripts/test-in-electron.mjs test/test_tmp_kept.test.ts -t K2`: a delete that waits for one commit, and a second one asked for meanwhile, with a pane open | The second commit was made, the delete was refused, the folder stood, and the pane was ended |
| `node scripts/test-in-electron.mjs test/daemon-work-items-archive.test.ts` with the case of finding 1 | Red at the target, and 17 of 17 green with the fix |
| Three breaks, one at a time: the hold of a delete before its wait, the archive's second question, the removal's second check of the sessions | Each turned its case red |
| `git merge-tree --write-tree` of the target with the release branch at e0c95e242, and of the target with a squash of the first part on that commit | The first merges clean. The second conflicts in the work item's own records alone |
