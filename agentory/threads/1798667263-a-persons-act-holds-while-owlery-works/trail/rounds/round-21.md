# Review round 21: 1798667263-a-persons-act-holds-while-owlery-works

```aicd
target: 86a3e8ea3a04fbc73e940af199e97e71f4e40d0f against 6eff3de4109ae4490ced60aff4e6a9b6148f95b5
```

This is the first round of phase 4, issue #2218. It judges the diff of that phase alone. Phases 1 and 2 stand below it, and phase 3 is another branch.

No merge starts after a person's press, and an act pressed during a merge or an opening is refused with a true sentence. One promise does not hold: a delete can be refused because of Owlery's own push, and the chain then opens the pull request the person was deleting.

## Findings

### 1. A delete is refused because Owlery's own push landed, and the chain then opens the pull request

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-work-items.ts:574`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_both.test.ts test/test_tmp_dialog.test.ts` in `apps/desktop` of a clone, two scratch files
```

What a person meets, each seen in a run:

| What the person does | The answer of the delete | What becomes of the pull request |
|---|---|---|
| Opens the delete's dialog while the chain pushes, reads it, and presses "Delete" after the push landed and before the opening | `What the delete would remove has changed. Read it again.` | It opens: one `gh pr create` |
| The same with a removal of the repository that deletes its work items | `Cleared work: What the delete would remove has changed. Read it again.` | It opens |
| Presses "Delete" while the chain pushes, and the delete's turn comes after the push landed, as behind a creation | The same refusal | It opens, and the chain says "Pull request #1 is open." |
| Presses "Open pull request", then "Delete" while that push runs | The same refusal | None opens. The press says `The pull request does not open: work item 1 is being deleted. Its commit … was pushed to the branch … on origin before that, and stays there.` The work item was not deleted, so the person has neither |

Why it matters: `frame/design.md` *Scope* 10 and S25 promise that a push under way does not refuse the act, that no pull request opens, and that the answer names the branch. In the first three rows the person asked for the work to go away and gets a pull request with its reviewers called. In all four the refusal does not name the branch that now stands on the remote.

The cause is the stamp of the loss. `worktree-loss.ts#readLossToRemove` lists the commits no remote holds (`--not … --remotes`). Owlery's push moves the remote's branch, so the list gets shorter, the stamp differs, and `archive-delete.ts#lossChecked` refuses. The person loses nothing they had not read: the loss became smaller. An archive is not hit. It was carried out in every probe, since the stamp of its plan does not read the remotes.

The cases of S25 in `daemon-open-taken-away.test.ts` press the delete and end it while the push is still held, so its landing is met by none.

A direction that was tried: the note of the push already holds the remote and the branch. Where the stamp differs and such a note stood at the press, read the loss once more without that remote branch, and go on where that stamp is the one the person read. With this in the clone every row above ended in `done`, no pull request opened, and the answer named the branch.

```ts
// worktree-loss.ts, readLossToRemove: a last parameter `pushed: string | null = null`, and in the arguments of `log`
"--branches", ...(pushed === null ? [] : [`--exclude=${pushed}`]), "--remotes", "--tags", "--"

// work-item-writes.ts, WorkItemWrites; `asked` gives `onto: this.onto(id)` beside `pushed`
/** The remote's branch, as `<remote>/<branch>`, that a push of the work item noted right now goes to, or null. */
onto(id: number): string | null {
  for (const { write } of this.writing.get(id)?.values() ?? []) if (write.is === "push") return `${write.remote}/${write.branch}`;
  return null;
}

// daemon-work-items.ts, lossToRemove(held, stamp, force, onto)
const read = (without: string | null) => readLossToRemove(repository.folder, removedBranch(item), item.worktree, this.storedWorkOf(item.id), this.keptTexts(item.id), item.baseCommit, without);
let { loss, forced } = await read(null);
// Owlery's own push, noted at the press, put commits the person read as lost on the remote. A delete that loses less than they read goes on.
if (loss.stamp !== stamp && onto !== null) {
  const before = await read(onto);
  if (before.loss.stamp === stamp) ({ loss, forced } = before);
}
```

`deleteAsked` and `deleteOne` take `onto` and hand it on. `deleteWorkItem` gives `asked.onto`. `daemon-repositories.ts#removeRepository` reads `writes.onto(id)` of each work item where it reads `writes.leaves`, before its turn, and gives it to both. What the tried form leaves: where the remote held an older commit of the branch before this push, the second read leaves that one out too, so its stamp differs and the delete is still refused. Reading `^<the commit the remote's branch stood at when the push was noted>` beside the `--exclude` covers it.

Two cases for `daemon-open-taken-away.test.ts`, the first beside the stage's S25 and the second beside the press's:

```ts
it("has a delete carried out whose turn comes once the push has put the commits it named on the remote, and opens no pull request (S25)", async () => {
  const on = await holding("the push");
  await on.starts();
  const goes = heldChanges(on.d);
  const { answer } = await pressedBehind(on.c, DELETE, on.item.id);
  on.release();
  await until(() => (kinds(on.chain())?.length === 0 ? true : undefined), "the stage taken off the chain");
  goes();
  expect(await answer).toEqual({ type: "done", requestId: expect.any(Number) as number, said: pushedAway("Cleared work", on.item.branch!) });
  await on.ended();
  expect([on.creates(), on.pushed()]).toEqual([0, [`${on.item.branch!} ${on.at}`]]);
});

it("is refused where the work item is deleted while its push runs, and the delete waits for that push, is carried out and names the branch (S25)", async () => {
  const on = await holding("the push");
  const { press } = await pressed(on);
  const { answer } = await pressedBehind(on.c, DELETE, on.item.id);
  on.release();
  expect(await press).toMatchObject({ type: "error", message: `The pull request does not open: ${DELETE.holds(on.item.id)}. Its commit ${on.at.slice(0, 7)} was pushed to the branch ${on.item.branch!} on origin before that, and stays there.` });
  expect(await answer).toEqual({ type: "done", requestId: expect.any(Number) as number, said: pushedAway("Cleared work", on.item.branch!) });
  expect([on.creates(), on.pushed()]).toEqual([0, [`${on.item.branch!} ${on.at}`]]);
});
```

The sentences that stand on this promise. The code's fix makes the first three true as they are. If the behaviour stays instead, each takes the text beside it.

| Sentence | What is false now | Text if the behaviour stays |
|---|---|---|
| `changelog.md`, "If you removed, deleted or archived the work item, no pull request opens. … the answer to your act names it." | The rows above | "If you removed, deleted or archived the work item, no pull request opens. If Owlery had begun to push the branch by then, the branch can stand on GitHub, and the answer to your act names it. If that push ends before a delete is done, Owlery can refuse the delete, since fewer commits would be lost than you read, and its run then opens the pull request." |
| `docs/architecture.md:709`, "The push that goes before an opening refuses no act by itself.", and its Korean twin | The same | "The push that goes before an opening refuses no archive. A delete reads its loss again after the push, and is refused where the push changed it." The Korean: "PR을 열기 전의 푸시는 보관을 거절하지 않습니다. 삭제는 푸시 뒤에 잃을 것을 다시 읽고, 푸시가 그것을 바꾸었으면 거절합니다." |
| `apps/desktop/src/daemon/work-item-writes.ts:16`, "A push refuses none" | The same | "A push refuses no act at its press" |
| `gaps.md` *Not done*, the first row of phase 4 | False today on two points: an archive that removes the folder is carried out, and the chain's own push does refuse a delete | Delete the row with the fix. If the behaviour stays: "A delete that reads its loss again after a push of Owlery's landed is refused for it, whether the chain or a press pushed. After the chain's push the pull request then opens. The person presses \"Delete\" again. An archive is not refused." |

```aicd
verdict: fixed 2daa17da4
answer: The behaviour changed, along the round's direction, in da26b39a5 and 2daa17da4. A delete whose loss has another stamp than the person read reads it once more as it stands without the push that had begun at the press, and goes on where that is the loss the person read. The paste-ready fix was changed in three points. The push is noted with the commit the clone held the remote's branch at before it, and the second read gives git that commit in the branch's place, so a branch the remote held at an older commit is covered. What the delete would lose is judged by the first read, so commits the remote now holds need no force. And the note goes to a removal that deletes the work items as well, read at its press. Only the one remote-tracking branch is read as before the push. A commit made meanwhile, a file changed, a changed file stashed and another branch made each still refuse, each with a case. A stash is no part of the loss by itself: it belongs to the repository and a delete leaves it, so what refuses there is the change that left the worktree. The cases are the seven of the chain's stage and the three of a press titled "(S25)" with a delete in `daemon-open-taken-away.test.ts`: the remote's hook holds the push while the person reads or presses, and the held turn of the repository or the held list of merged pull requests puts the act after the landing. All ten are red with the sources of 64b66ebec, on the delete's answer, `What the delete would remove has changed. Read it again.` Eleven breaks of the fix are red, and none survived. With 2 seconds of sleep around each held step all 35 cases of the file passed. The sentence of `trail/phases/phase-4.md` that a delete reading a loss Owlery's own push has changed "is refused for it" holds no more. What stays refused is in `gaps.md` *Not done*: a press after the pull request opened or the sending failed, and a push that carries marks alone. Cases that drive another program: `apps/desktop/test/daemon-open-taken-away.test.ts` "has a delete carried out whose turn comes once the push", "whose push landed where the remote held an older commit" and "refuses a delete for": the press, and the change after it, stand on the push held in the remote's hook, shown reached by the file the hook writes and by the stage in the lists; the act's turn stands on the push having landed, shown reached by the stage taken off the chain; the last reads on the act's answer, awaited; `apps/desktop/test/daemon-open-taken-away.test.ts` "has a delete carried out that the person read during the push" and "is refused where a delete the person read during the push": the reading stands on the held push, shown reached by the hook's file; the press on the push having landed, shown reached by the wait on the list of merged pull requests, which only follows it; `apps/desktop/test/daemon-open-taken-away.test.ts` "is refused where a delete is pressed while its push runs": the press of the delete stands on the held push, shown reached by the hook's file, and its arrival by the answer to the message sent behind it; the reads on both answers, awaited; none in `apps/desktop/test/work-item-writes.test.ts` and `apps/desktop/test/merge-waits.test.ts`; none in `apps/desktop/test/taken-away.ts`, whose acts are read with the cases above
location: `apps/desktop/src/daemon/daemon-work-items.ts`, `apps/desktop/src/daemon/worktree-loss.ts`, `apps/desktop/src/daemon/work-item-writes.ts`, `apps/desktop/src/daemon/pull-request-send.ts`, `apps/desktop/src/daemon/daemon-repositories.ts`, `apps/desktop/src/daemon/daemon-wiring-work-items.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md`, `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/changelog.md`
```

### 2. The flow in the pull request's body still says that a removal is refused for a release alone

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/user-flow.md`
evidence: read `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/user-flow.md:6`
```

Why it matters: the frame's *User flow* names removing a repository and renaming, deleting or archiving a work item, and phase 4 changed both. The file goes into the pull request's body. Its removal asks only about a merge or a tag of a release, and "No" leads to a removal that goes on. A merge or an opening of a work item's pull request now refuses it too. The delete and the archive have no refusal at once, and no answer that names a pushed branch.

These lines take the place of the ones with the same names, and `writes` and `begun` are new:

```mermaid
    now{"Is Owlery at that moment merging or tagging a release of it, merging the pull request that settles one, or merging or opening the pull request of one of its work items?"}
    refused["Owlery removes nothing, and says what it is doing to which release or work item and that you press Remove again afterwards"]
    over["That ends within ten minutes, as a rule within seconds"]
    holds["Owlery starts no further step of a release of the repository, and merges and opens no pull request of its work items"]
    writes{"Is it a delete or an archive, and is Owlery merging or opening the work item's pull request at that moment?"}
    begun["Owlery refuses the act at once, changes nothing, and says what it is doing and what to press afterwards"]
    done["The work item is renamed, deleted or archived, and an open dialog closes. Where Owlery had begun to push the branch for a pull request you now delete or archive, it opens none, and the status line names the branch that can stand on GitHub"]

    chain -->|"No"| writes
    writes -->|"Yes"| begun
    begun --> again
    writes -->|"No"| busy
```

The line `chain -->|"No"| busy` goes.

```aicd
verdict: fixed fad5dd136
answer: The round's lines stand as given, read against the behaviour after finding 1: a delete behind Owlery's own push now ends at the node that says the work item is deleted and names the branch. The branch of a removal's answer needs no node more: the flow has a removal go on where a push is under way.
location: `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/user-flow.md`
```

### 3. No case holds that a merge right after a pull request was found lets the work item go again

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-pull-request.ts:265`
evidence: executed `node scripts/test-in-electron.mjs test/chain-pull-request-merge.test.ts test/daemon-merge-taken-away.test.ts test/daemon-merge-taken-away-pane.test.ts test/daemon-pull-request.test.ts test/work-item-writes.test.ts` with `.finally(() => this.writes.over(held.item.id, "watch"))` taken out of the adoption
```

Why it matters: the watch merges on two ways, and the note of the merge ends at each on its own. One is the read of a pull request the store holds, which has its case. The other is the read of one that a pane's session or a person opened, which the watch finds and can merge at once. With the end of the note taken out there, all those cases passed. The person would then be refused for good. A probe pressed "Archive" after such a merge and read `Owlery is merging pull request #1 of "Merged work" into release/x right now, which cannot be taken back, so nothing was archived.`, though the merge had long ended. Archiving is what a person does right after a merge, and only a restart of the daemon would help. The code is right today; `frame/design.md` S24 promises that the same press is carried out after the call ended.

At the end of the case "merges, with no client connected, the cleared pull request a pane's session opened …" of `apps/desktop/test/chain-pull-request-merge.test.ts`, with `ARCHIVE` and `answerTo` from `./taken-away`:

```ts
    // The adoption that merged holds the work item no longer (#2218, S24).
    expect(await answerTo(late, await ARCHIVE.message(late, a.id))).toEqual({ type: "done", requestId: expect.any(Number) as number });
```

```aicd
verdict: fixed ee55dcb6b
answer: The assertion stands as given at the end of the case. With `.finally(() => this.writes.over(held.item.id, "watch"))` taken out of the adoption in `daemon-pull-request.ts`, the case is red on that assertion, and it passes with it. Cases that drive another program: `apps/desktop/test/chain-pull-request-merge.test.ts` "merges, with no client connected, the cleared pull request a pane's session opened": the archive stands on the adoption having ended, shown by the merged pull request in the lists and the half second the case waits on purpose after it
location: `apps/desktop/test/chain-pull-request-merge.test.ts`
```

### 4. The routing record names the branch of phase 2, so the pull request's check would judge no review of this part

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/routing.md:11`
evidence: executed `python3 skills/code-review/scripts/chain_check.py --baseline 6eff3de41 --root <root> --worktree`, the plugin's check
```

Why it matters: the check looks for a routing record that names the branch it runs on. For `fix/2218-owlery-merges-and-opens-only-after-a-look` it found none, said `this pull request declared neither way, so the review-chain check judged the commit trailers and nothing else`, and exited 0. No round, gate or inspection of this part is then asked for. With the row changed in the clone, it read this record and named its open findings and the gate and the inspection that are due.

```markdown
| Branch | fix/2218-owlery-merges-and-opens-only-after-a-look |
```

```aicd
verdict: fixed 7c12dd487
answer: The row names `fix/2218-owlery-merges-and-opens-only-after-a-look`. The plugin's check, run as the round ran it, then read this record, named the four findings that were open, and named the gate record and the inspection that are due.
location: `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/routing.md:11`
```

## Confirmations

What matched: nothing is awaited between the look and the start of the process, for the merge, the push and the opening. `github.ts#runProcess` reads the environment first, asks `starts`, and spawns in the same step. Where the look keeps the write back, or the environment cannot be read, nothing starts. Each of the three writes makes one such call under its look, and the write of the upstream after a push asks none. Read.

What matched: the issue's three asks for the merge. No merge starts from the press on, for a removal, a delete and an archive, by the watch and by a press, and also while the act waits for its turn or for a session. The three acts are refused during a merge. The build's cases hold each, and phase 4's record shows them red without the change. Read.

What matched: no hold stays behind. The end of a delete's, an archive's and a removal's hold runs whether the act ended well or threw. The note of a write ends in `finally` for the watch's read, the adoption, the stage and both presses. The holds stand in memory alone, so a daemon that starts again has none, and a chain it left running goes on. A session that does not end is waited for a bounded time, after which the act answers. No act waits for the chain, so an act and the stage never wait for each other. While it waits, the chain stands as running with the line it had before. Read.

What matched: the words. The refusals name the buttons as the window does ("Remove", "Delete", "Archive"), and say what Owlery does and that nothing was changed. The branch that can stand on the remote reaches the status line for each of the three acts. Read.

What matched: no document, no changelog line and no words of the window say that the push of steps marked taken, or an edit of a pull request's body, asks for a look in the step that starts it. `docs/architecture.md:595` and `:706` say what they do ask. Read.

What matched: what the act decides by beside what the next step decides by, as the table in `trail/phases/phase-4.md` has it, but for its row of the delete, which finding 1 is about: the act decides at its press by the writes under way, and its turn by the stamp of the loss, which one of those writes changes.

`node apps/desktop/scripts/case-candidates.mjs --new 6eff3de41` printed one line, `paired`, for `daemon-open-taken-away.test.ts:118` and `:178`. Both stand: the first holds the note of the chain's opening and the second that of a press, two callers that note and end by themselves, and each has a break that turns it red alone.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` it still holds the loop of a chain, and grew by the one line that goes on after a sending that was kept back, with its comment. It stands at the bound of 1,000 lines, so its next change has to cut it.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` it still holds the watch of pull requests, and grew by the calls that note a merge and end the note, while `unnamedBase` went to `merge-holds.ts`. It stands at 999 lines.

One subject: `apps/desktop/src/daemon/daemon-work-items.ts` it still holds the acts on a work item, and grew by the question at the press of a delete, while the rule stands in `work-item-writes.ts`.

Cases that drive another program:

- `apps/desktop/test/daemon-merge-taken-away.test.ts` "asks no merge from the press on": the act stands on the held last read before the merge, shown reached by the wait on that call; the release of the read stands on the act's arrival, shown reached by the answer to the message sent behind it; the count of merges stands on the end of the watch's reads, shown reached by the wait for them
- `apps/desktop/test/daemon-merge-taken-away.test.ts` "refuses each act while the call of the merge is under way": each act stands on the held `gh pr merge`, shown reached by the wait on that call; the last two on the merged state, shown reached by the wait on the lists
- `apps/desktop/test/daemon-merge-taken-away.test.ts` "is refused with why, and merges nothing" and "has each act refused while its merge is under way": the act stands on the held read or merge, shown reached by the wait on that call; the reads after it on the press's answer, which the case awaits
- `apps/desktop/test/daemon-merge-taken-away-pane.test.ts` "asks no merge where the removal comes once the last look let it": the removal stands on the last look, which the case sees in its own process; the read of the calls stands on the session that has not ended, shown reached by the file its program writes
- `apps/desktop/test/daemon-open-taken-away.test.ts` the stage's cases of S19, S20, S24 and S25: the act stands on the held step, shown reached by `waits` and by the stage in the lists; the reads after it on the act's answer, the stage taken off the chain and the chain's end, each awaited
- `apps/desktop/test/daemon-open-taken-away.test.ts` "waits for the answer of a delete": the read that nothing was tried stands on a span of twice the time the chain's first turn took on the same machine, since no event marks a thing that does not happen; a slow machine makes the span longer, and a chain that is late there passes the case and does not fail it
- `apps/desktop/test/daemon-open-taken-away.test.ts` the press's cases of S20, S24 and S25: the act stands on the held step, shown reached by `waits`; the reads after it on both answers, awaited
- `apps/desktop/test/chain-act-refused.test.ts` "goes on to the end of its route": the read of the calls stands on the pull request stage begun and taken back, shown reached by the wait on the lists; the last reads on the chain's rest, awaited
- `apps/desktop/test/write-look.test.ts` each case: the reads of the remote and of the calls stand on the end of the call, which the case awaits
- none in `apps/desktop/test/work-item-writes.test.ts`: calls in the case's own process; `apps/desktop/test/pull-request-send-head.test.ts`: a sending the case awaits to its end; `apps/desktop/test/taken-away.ts`, `apps/desktop/test/watch-merge-last-read.ts`: helpers read with the cases above

Carried from rounds 1 to 6 and not established again: the look before each write of a release, the turn of the worktree, and the words of the dialogs that wait.

## Nits

| What differs | Location |
|---|---|
| The third row of phase 4 names "a merge of the base" among the pushes that ask for no look. That push goes through the chain's stage and asks for one (`pull-request-send.ts#sendHead`). The pushes without one are those of steps marked taken alone. In place of "as of a merge of the base or of steps marked taken": "with which it marks steps as taken" | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md` *Not done* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck at the target: `unverified` | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md` *Not verified* | the orchestrator's broad run |
| A pull request that the daemon opens and merges on GitHub itself under the new looks | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md` *Not verified* | the orchestrator, at the first pull request the daemon opens in its next work item, as `gaps.md` has it |
| The merge with the release branch at ae2677538, which conflicts | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/routing.md` | the orchestrator, by a merge of the base |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs` over `daemon-pull-request`, `daemon-pull-request-retry`, `watch-merge-runs`, `watch-merge-unread`, `heavy-merge-head`, `heavy-merge-mended`, `reversal-merge`, which the build had not run | 7 files, 98 cases passed |
| The same over `daemon-releases`, `daemon-release-close`, `daemon-route-commit`, which the build had not run, with `daemon-release-removal`, `chain-merged-meanwhile`, `chain-branch-name`, `daemon-stage-turn`, which it ran at an earlier commit | 7 files, 162 cases passed |
| The same over `merge-ask`, `watch-merge-end`, `daemon-branch-follow`, `daemon-release-hold`, `daemon-release-left-out`, `daemon-role-sessions-stopped`, `heavy-reads-merge`, run by the build at an earlier commit | 7 files, 93 cases passed |
| `test_tmp_both.test.ts`: the push held at the remote, by the chain or by a press; "Delete" or an archive that removes the folder pressed meanwhile with another change ahead of it for the chain | Both deletes refused, after the chain's push one `gh pr create`; both archives done with the branch named and no create |
| `test_tmp_dialog.test.ts`: the loss read while the chain's push runs, "Delete" or the removal pressed once it landed, before the opening | Both refused, one `gh pr create` each |
| Both files with the direction of finding 1 in the clone, beside `daemon-open-taken-away`, `daemon-work-items-archive`, `work-item-writes` and `chain-act-refused` | Every act `done` with the branch named and no create; every case of the four suite files passed. Two probe cases ended red on a last line of their own, which asks again for a work item the act had by then deleted or archived |
| `test_tmp_adopt.test.ts`: an archive after the merge of a pull request the watch found, with the note's end as the target has it (the clone held the direction of finding 1 besides) and with that end taken out | `done` with it; refused for a merge that had ended with the break, while the 75 cases of the five suite files passed |
| The two cases of finding 1 and the assertion of finding 3, in the clone with the direction of finding 1: the whole of `daemon-open-taken-away.test.ts` and `chain-pull-request-merge.test.ts` | 36 cases passed |
| The same cases without that direction and with the break of finding 3: `-t "S25\|scenario 9"` over the two files | 3 red, the two deletes on `What the delete would remove has changed. Read it again.` and the archive on the merge that had ended; 7 passed |
| `node scripts/file-sizes-notice.mjs --grew 6eff3de41` | The three files above, past the guide of 800 lines and none past 1,000 |
| The plugin's `chain_check.py` at the target, and in the clone with the row `Branch` of `routing.md` changed | At the target it finds no record for this branch and judges none. In the clone it reads this record and names its open findings and the gate and inspection that are due |
| `node scripts/records-check.mjs origin/release/next` | Refuses, as is due before the inspection, and says that the target conflicts with the release branch at ae2677538 |
