# Review round 5: 1798667263-a-persons-act-holds-while-owlery-works

```aicd
target: 5aea95491eb5b13019086bb752c6d86e9798ca7e against origin/release/next
```

The round covers phase 2 alone, issue #2198: the range 86a6f0dfa..5aea95491, less phase 1's round commits, which the last merge joined. The merge base with `origin/release/next` is e89114ea0.

Rounds 5 to 8 were first committed as rounds 3 to 6, and the messages of their commits and of their fixes call them so. They took these numbers when this branch took the base, which holds phase 1's own rounds 3 and 4.

## Findings

### 1. A delete or an archive that waits for a commit ends the work item's sessions first, and is then refused because of that commit

```aicd
severity: should
kind: frame gap
location: `apps/desktop/src/daemon/daemon-work-items.ts:630`, `apps/desktop/src/daemon/daemon-archive.ts:367`, `docs/architecture.md:92`, `docs/architecture.ko.md:92`
evidence: executed `node scripts/test-in-electron.mjs test/probe-r3.test.ts` P1, a delete with a running pane while a hook holds the person's commit
```

Why it matters: a person deletes a work item, or archives it with its folder removed, while a commit runs there. The daemon reads the loss, ends every session, and only then waits for the turn. The commit lands, the loss is another than the person read, and the delete is refused: "What the delete would remove has changed. Read it again." The probe read the pane alive before the press, ended while the delete still waited, and ended after the refusal, with the folder and the work item still there. The person who then decides to keep the work item has lost a conversation or a running command for nothing.

This is the ordinary course of S9 and no rare one. The first read comes before the commit ends, so any commit that lands during the wait changes the loss. Probe P4 shows that a push does it too, though the delete then loses less. At the base the same refusal existed, but only for a change within the moment between the two reads. The wait of up to 5 minutes is new.

Nothing says it. The refusal names the loss alone, and the changelog says that the delete "removes nothing". `frame/plan.md` weighs the wait for a commit that hangs, and not the refusal that follows one.

The fix waits for what is under way before the first read. The first read then refuses while the sessions still run. The sessions still end before the turn that removes, as the frame wants. What stays is a commit that begins between the first wait and the second, which needs a chain of the daemon at that very step.

```ts
// apps/desktop/src/daemon/daemon-work-items.ts, `deleteOne`, in place of its last lines from `await read();` on
    const inTurn = <T>(holdsWords: boolean, act: () => Promise<T>): Promise<T> =>
      this.word.onWorkItem(worktree, "Nothing was deleted: the daemon closed before the delete's turn came.", holdsWords, act).catch((error: unknown) => {
        this.saidAtClose(id, error instanceof Error ? error.message : String(error));
        throw error;
      });
    // What is under way ends first, so a loss it changes refuses the delete while the sessions still run.
    await inTurn(false, () => Promise.resolve());
    await read();
    await this.endSessions(new Set([id]), told, "ended when a delete of its work item began", "A session did not end in time, so nothing was deleted. Try again.");
    return inTurn(true, remove);

// apps/desktop/src/daemon/daemon-archive.ts, `removing`, before its first `await read();`
    // What is under way ends first, so a plan it changes refuses the archive while the sessions still run.
    await this.word.onWorkItem(worktree, "Nothing was archived: the daemon closed before the archive's turn came.", false, () => Promise.resolve());
```

```md
<!-- docs/architecture.md, in place of "A delete and such an archive take it once the work item's sessions have ended." -->
A delete and such an archive first wait for what is under way there and read what they decide by, so where that refuses them the sessions run on, and take the turn once the work item's sessions have ended.

<!-- docs/architecture.ko.md, in place of "삭제와 폴더를 지우는 보관은 작업의 세션이 끝난 뒤에 잡습니다." -->
삭제와 폴더를 지우는 보관은 먼저 그 워크트리에서 하던 일이 끝나기를 기다려 판단에 쓸 것을 읽으므로, 거기서 거절되면 세션은 그대로 돌고, 차례는 작업의 세션이 끝난 뒤에 잡습니다.
```

The round ran this code in its clone. P1 then read the pane alive during the wait and after the refusal, and the five cases of S9 and S10 for a delete and an archive passed. A case for each of the two acts is owed: a work item with a running pane, the commit or push held, the act sent with that pane in `running`, and after the refusal the pane still alive. Without the added wait it reads the pane ended.

```aicd
verdict: fixed beedc2501
answer: The record's fix, in both acts: each waits for what is under way in the worktree before its first read, reads, ends the sessions, and waits once more before the read that removes. The removal of a repository that deletes its work items goes through the same `deleteOne`. The rule in both editions says so in two sentences in place of the paste-ready one. The cases that hold the race are "lets a pane run on while a delete waits for the person's commit under way" in `daemon-work-items-archive-panes.test.ts`, where a `pre-commit` hook holds the commit in the turn, and "lets a pane run on while the archive waits for the person's push under way" in `daemon-archive-panes.test.ts`, the pane case the round did not run, where a `pre-push` hook holds the push. Against the code before the fix both read the pane ended during the wait. The second wait was held by cases that now pass on the first one, so each act has a second new case, "waits, once ... ended the sessions, for what began in the worktree while they ended". Four breaks, each act's first wait and each act's second taken out, turned a case red each. The limit left, what begins while the sessions end, stands in `gaps.md` *Not done*, with a second one: an act pressed on what no longer holds is refused once the wait is over, and not at once. A delete that comes while the chain's own stage pushes now waits for that push, where the round's probe read it ended. Sentences of `phase-2.md` that say that a delete and an archive wait after the sessions have ended name the second of the two waits. Cases that drive another program: `daemon-work-items-archive-panes.test.ts` and `daemon-archive-panes.test.ts`, "lets a pane run on": the act stands on the commit or the push being in the turn, shown reached by the file its hook writes; the reads of the pane during the wait stand on the act's place in the turn, shown by `sentBehind`, and those after it on the answer; the hook's end stands on a file moved into its place whole; the same two files, "waits, once": the act the case puts into the turn stands on the sessions being ended, shown reached by what the pane prints at the hangup; the pane's end stands on the two lines it is handed; the read before the let-go stands on `sentBehind`; `daemon-work-items-archive.test.ts` and `daemon-archive.test.ts`: only the hook moved, into the helper `daemon-work-items-cases.ts#heldHook`, with the conditions the round lists for them; none in `daemon-work-items-cases.ts`, a helper whose callers are above.
location: `apps/desktop/src/daemon/daemon-work-items.ts`, `apps/desktop/src/daemon/daemon-archive.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md`
```

### 2. In a dialog taller than the window the words that it waits stand out of sight

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/dialog.ts:117`, `apps/desktop/test/dialog-wait-app.test.ts:123`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/probe-r3-app.test.ts -t A2`, the removal's dialog with 12 loose files in a window 600 high
```

Why it matters: the delete, archive and removal dialogs list files, commits and sessions, so they grow taller than a small window, and the buttons then stay at the window's foot while the rest scrolls behind them. Pressed at its top, such a dialog shows a button that went off and nothing else. The probe read the words at 818 to 891 points in a window of 600, below the buttons at 536. That is the state #2198 asks to end: a person who does not know whether anything happens, for up to 5 minutes, and who may take "Cancel" for a way back.

A refusal is brought into sight for just this case (`dialog.ts#refusalsInSight`, `docs/design.md`, the row "A dialog"). The new place is not among what it watches.

```ts
// apps/desktop/src/renderer/dialog.ts, in `refusalsInSight`; its doc comment then names the words of a wait too
  for (const refusal of document.querySelectorAll<HTMLElement>('dialog [role="alert"], dialog .ends > .says')) {
```

The round ran this in its clone: the words then stand at 455 to 528, above the buttons. The case that is owed beside those of S11 sets the window 600 high, opens the removal with losses, scrolls the dialog to its top, presses, and reads that the words' lower edge is above the button's upper edge.

```aicd
verdict: fixed d61e5be38
answer: The place of the words and of the refusal stands in the foot of the four dialogs, so neither can scroll away, in place of the paste-ready selector, which would have scrolled the dialog under the person. What the replaced place handled, and what holds each part: the words and the refusal in one place, S11's four cases; the room kept from the opening on, so that the buttons do not move, the same cases, which now read where the dialog and both buttons stand before the words, with them and after a refusal of one line; a refusal of any length, which had pushed the buttons, now grows to a greatest height and scrolls inside, held by the two new cases; a refusal brought into sight by a scroll (`refusalsInSight`) is dropped for these four, since it is in sight where it stands, and the new cases read that the scroll stays. While the place is empty its room stands over the foot and not in it, so a list that goes on shows down to the buttons; a first form of the fix covered it. The dialog keeps the place's height out of a focused field's room (`roomOfEnds`), and only while it holds words, since a press on a box that stood in that room scrolled it from under the pointer. The room at rest is three lines in place of four, since the words are shorter. The two new cases, for the delete and for the removal, open the dialog in a window 600 high with 12 loose files, press at the top of the scroll and read the words and then the refusal between the dialog's upper edge and its button. Against the code before the fix both read them out of sight. A refusal after "Cancel" now stands in the status line as `The delete of "<name>": <refusal>`, for a removal with the repository's name, held by S11's four cases. Two breaks survived at first: the rule that keeps the place's height out of the focus' room, and the exclusion in `refusalsInSight`. The new cases were sharpened (8888da18a) and turn both red. The ten other breaks turned a case red at once. Not broken: the two lines that forget a request's name once it is answered, since no request's id comes twice and nobody reads the difference. The sentence of `phase-2.md` *The room of the words* that each dialog keeps room for four lines above its buttons is false of HEAD, which keeps three, and so are the words of S11 where that record quotes them. Cases that drive another program: `dialog-wait-app.test.ts`, "keeps the words that the act waits, and its refusal, in sight": the press stands on the losses being drawn and the button being on, shown reached by the wait on both; the reads stand on the words or the refusal being in the page, and after a refusal on the losses being drawn again; the window's size stands on the page having it; the four cases of S11: the reads of the boxes stand on the button being on and on the words, as the presses do; none in `dialog-wait.test.ts`, a unit.
location: `apps/desktop/src/renderer/index.html`, `apps/desktop/src/renderer/dialog.ts`, `apps/desktop/src/renderer/dialog-wait.ts`, `apps/desktop/src/renderer/renderer.ts`, `docs/design.md`, `docs/design.ko.md`
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: `docs/architecture.md` cites the rule on a removal by the words that rule opens with at this target. The round compared every citation of that form with the openings, and none misses its rule.

What matched: the order of the locks. The round read every taker of a worktree's turn: a try of a word's commit, the stages, merge, marks and put-back of a chain, the commit of a route, a batch of line comments, the hand-made commits and pushes, the press that opens a pull request, the files of a cut stage, a carry, and the three new acts. Each act that needs the repository's order takes it first, then the worktree's turn, then the order of the person's words. None waits for the repository's order, a base's merge turn, a person or an agent while it holds the worktree's turn. `BranchFollow` does wait for the repository's order, and only the watch calls it, outside a turn. Probe P3 sent twelve acts and a chain's start on one repository while a rename waited behind a held commit. Each was answered once the commit ended, nine of the acts and the chain's start with a refusal on their own ground. A merge and a tag of a release, a settle and a restore were read and not run there.

What matched: what is read before the turn and acted on after it. One break at a time put a read back before the turn: archived or not, the plan of the name, the loss of a delete, the plan of an archive, the branch of a batch, the branch of a word. Each turned one case red, and only the one meant for it. A seventh break took only the running chain out of the second read, and no case turned red. It is the same call that the first break moved whole, so no case is asked for it.

What matched: what a person loses. A word sent during a delete is refused after it, one sent during an archive at once. A refusal after "Cancel" stands in the status line, as the dialog says. A second press after the dialog was closed is judged after the first. A daemon that ends drops the act, and `gaps.md` says so. The sentences of the four dialogs are true in each state the round read, but for finding 1's.

What matched: the crafter's choices. An archived work item's branch keeps its name, in the words other acts have for that state, and the window offers no rename there. A name taken meanwhile gives `-2`, as a rename with no wait gives it. The four rewritten cases still hold the take-back and the try they held, now through a rename in a terminal that Owlery follows, and the window's rename beside a commit is held by the cases of S7.

What matched: the look. At rest, about 100 points stand between the last words and the buttons in each of the four dialogs. It reads as a roomy dialog and not as a fault: the buttons stand at the foot with the usual margin, and nothing looks missing. It is most visible in the rename dialog, which has the least text. The words of the wait fill the place with four lines, in both committed shots, and nothing moves.

What matched: the documents. Both editions of `docs/architecture` and `docs/design` say the same. `user-flow.md` follows what the code does.

Carried from rounds 1 and 2, not established again: round 1's findings and their fixes.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed three lines:

- `paired`, `daemon-line-comments.test.ts:218` with `daemon-word.test.ts:191`: both stand. A batch and a reversal read the branch in two functions, and a break of each turned its own case red alone.
- `paired`, `daemon-archive.test.ts:152` with `daemon-work-items-archive.test.ts:316`: both stand. An archive and a delete at the daemon's close are two acts with two sentences and two places that log.
- `unreached`, `VIEWS` of `apps/desktop/test/screenshots.ts:13`: it stands. The file reads it itself, as before the change, which added one name to it.

One subject: `apps/desktop/src/daemon/daemon-word.ts` holds the turn of a worktree and the words written in it, and `onWorkItem` is one more way into that turn.

One subject: `apps/desktop/src/daemon/daemon-work-items.ts` holds what is done to a work item, the rename and the delete among them.

One subject: `apps/desktop/src/renderer/index.html` holds the page's markup and styles; the words of a wait went to `dialog-wait.ts`.

One subject: `apps/desktop/test/screenshots-views.ts` holds the list of the run's views; the new view went to `screenshots-rename-waits.ts`.

Cases that drive another program:

- `apps/desktop/test/daemon-branch-rename.test.ts`, the cases of "while Owlery works in its worktree": the rename stands on a commit under way, shown reached by the held git's own note; what is done meanwhile stands on the rename being in the turn, shown reached by `sentBehind`; the reads after it stand on the answer and on `commitsEnded`. The two pauses of 500 ms give an act that would not wait the time to end, and a slow machine makes them pass and not fail.
- `apps/desktop/test/daemon-work-items-archive.test.ts` and `apps/desktop/test/daemon-archive.test.ts`: the act stands on a hook that holds the commit or the push, shown reached by the file the hook writes; the hook's end stands on a file moved into its place whole, or on its being there; the reads stand on the answer or on the awaited close.
- `apps/desktop/test/daemon-word.test.ts` and `apps/desktop/test/daemon-line-comments.test.ts`: the word or the batch stands on the held `git branch -m` or `git worktree remove`, shown reached by its note, and on its own place in the order behind it, shown reached by the change of that order's last entry.
- `apps/desktop/test/daemon-route-commit.test.ts` and `apps/desktop/test/daemon-branch-name.test.ts`: the let-go of the held commit stands on Owlery having followed the rename in a terminal, shown reached by the `inbox` that carries the new name.
- `apps/desktop/test/dialog-wait-app.test.ts`: a refusal stands on the request having been kept by the page, shown reached by the words of the wait or the page's own list of what it sent; the rename in the last case stands on the commit's hook, shown reached by the file it writes.
- `apps/desktop/test/screenshots-rename-waits.ts`: the shot stands on the words of the wait and on the button being off, shown reached by the wait on both.
- none in `apps/desktop/test/dialog-wait.test.ts`, `apps/desktop/test/work-item-setting.test.ts`, `apps/desktop/test/screenshot-command.test.ts`, `apps/desktop/test/screenshots.test.ts`, `apps/desktop/test/screenshots.ts`, `apps/desktop/test/screenshots-views.ts`, `apps/desktop/test/daemon-run.ts`, `apps/desktop/test/daemon-work-items.test.ts`: units, lists, a helper whose callers are above, or a case that only lost a step.

## Nits

| What differs | Location |
|---|---|
| "The log says so" holds for an act that waits for the worktree's turn. One that still waits behind another change of the repository is dropped with no line (probe P2) | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md` *Not done*, the first row of phase 2 |
| S9 names `daemon-work-items.test.ts`; the cases stand in `daemon-work-items-archive.test.ts` | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/frame/design.md` *User scenarios & acceptance* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck at the target: `unverified`, as `gaps.md` says | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md` *Not verified* | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/probe-r3.test.ts` in `apps/desktop`, a scratch file of the clone | 5 passed. P1: the pane ended during the wait, and the delete was then refused. P2: the log names the rename that held the turn, and neither of the two acts behind it. P3: every act answered. P4: a delete behind a push is refused though it loses less. P5: the plan said `owlery/third-name`, the branch became `owlery/third-name-2`, and the answer said nothing |
| `node scripts/test-in-electron.mjs test/probe-r3-push.test.ts`, a delete while the chain's own pull request stage holds a push that has not begun to send | The delete ended the stage and was carried out. The remote got no branch, and `gh` was not called |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/probe-r3-app.test.ts`, the four dialogs at rest and the tall removal | The four shots at rest, and finding 2's positions |
| Seven breaks of the reads, one at a time, each over the files of its cases with `-t "2198\|rename"` | Six turned one case red each; the one named above turned none |
| Both proposed fixes in the clone, over P1, the cases of S9 and S10 for a delete and an archive, and the tall removal | 6 passed, and the words of the wait stood in sight. The clone's sources were put back |
