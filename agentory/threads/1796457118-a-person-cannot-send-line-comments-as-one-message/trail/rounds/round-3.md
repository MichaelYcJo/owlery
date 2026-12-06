# Review round 3: 1796457118-a-person-cannot-send-line-comments-as-one-message

```iadd
target: f877a361, fixes 71268a61..f877a361
```

The round reads the fix range from round 2's target, `71268a61`, to `f877a361`: round 2's record (`7f3871dc`), the fix pass's commits `e77a0a8c`, `30bda0d6`, `79eaef67`, `27af3e4b`, `3e1026ba`, `9137abd0` and `02aa4bb1`, and the close blocks (`f877a361`). The range holds no merge of the base (`git log --merges` printed nothing). The round read `routing.md`, `frame/design.md`, `frame/plan.md` with *Judgments of the run*, `frame/questions.md`, `gaps.md` and `changelog.md` whole at the target, the three phase records, rounds 1 and 2, and issue #956. In the range, `routing.md`, the three frame files and `gaps.md` did not change. `changelog.md` changed one sentence, which is finding 1.

Carried from earlier rounds and not re-derived: that no screen reader ran (round 1's and round 2's *Not judged* rows). Also carried: the fix pass's mutation runs and its red runs, read in its closes and in its own outputs (`fix-2/red-a.txt`, `red-b.txt`, `red-1.txt`, `turn-1.txt` to `turn-3.txt` in the work item's scratch folder). Re-derived here: every verdict below, how `@codemirror/view` 6.44.2 builds a gutter's elements (`node_modules/.pnpm/@codemirror+view@6.44.2/node_modules/@codemirror/view/dist/index.js:11795-11845`), how it detaches the gutters (`:11684-11709`), and where it calls an update listener (`:8221`, `:8444`).

The builders' account was read as claims. The close of round 2's finding 2 claims that a pointer press on the page is not taken back. The case at `apps/desktop/test/line-comments-view.test.ts:452-461` holds it and passed in this round's run. It also claims that the rows and the changelog say "the keyboard stays on the column while the diff scrolls". The sentences say so, and `apps/desktop/src/renderer/diff-editor.ts:253-256` keeps the keyboard only where the stop's line stays drawn (finding 1). The close of finding 4 claims that `02aa4bb1` makes the send queue in the turn before the start reads it. The case's outcome does not depend on that order (the third paragraph of *Confirmations*). The same close claims that #956 keeps both windows left. #956's body names both: a start that read the turn before the send queued, and a start that finds the turn empty while the send reads.

## Findings

### 1. A scroll that takes the stop's line out of the lines the editor draws leaves the keyboard on the page, and the line drawn again does not take it back, while both design rows and the changelog say the keyboard stays on the column while the diff scrolls

```iadd
severity: should
kind: unforeseen defect
location: `docs/design.md:478`, `docs/design.ko.md:478`, `agentory/threads/1796457118-a-person-cannot-send-line-comments-as-one-message/changelog.md:5`, `apps/desktop/src/renderer/diff-editor.ts:253-256`, `apps/desktop/test/line-comments-view.test.ts:461`
evidence: executed `OWLERY_BACKGROUND=1 caffeinate -s -i pnpm --filter @owlery/desktop run test test/test_tmp_round3.test.ts` in the round's clone at f877a361 (`## Probes`, part A); executed `git grep -n -F 'while the diff scrolls' HEAD -- docs apps agentory`, `git grep -n -F 'while the editor draws its lines again' HEAD -- docs apps agentory` and `git grep -n -F '편집기가 줄을 다시 그리는 동안에도' HEAD -- docs apps agentory`; read `apps/desktop/src/renderer/diff-editor.ts:228-257`
regression: round-2#2
recurs: round-2#2
```

Why it matters: the unit is `drawHunks`'s return of the keyboard, `giveBack` (`diff-editor.ts:253-256`). The fix pass's commits `79eaef67` and `3e1026ba` added it. At the end of each editor update, where `held` holds and the keyboard is on the page, it focuses the stop's control in a microtask. It finds the control with `controlAt(stop)`. Where the editor no longer draws the stop's line, it finds none, and the keyboard stays on the page. The removed control's `focusout` has meanwhile queued the clear of `held` (`:246-249`). So at the next update `held` is false, and the line drawn again takes nothing back.

The probe focused line 104's control of `long.txt` and moved the tab's scroll to its end with no key, as a trackpad does. Line 104's control left the page, and the keyboard stood on `BODY`. The probe then scrolled back, waited until the control was drawn again and two frames more, and the keyboard still stood on `BODY`. A scroll of 300 pixels, inside the margin of lines the editor draws past the screen, kept the keyboard on the control.

`3e1026ba` wrote "The keyboard stays on the column while the editor draws its lines again as the diff scrolls." into the row of a line's comment control (`docs/design.md:478`), and the matching sentence into the Korean row (`docs/design.ko.md:478`). `9137abd0` wrote "The keyboard stays on the controls through a Shift stretch and while the diff scrolls." into the changelog fragment (`changelog.md:5`). A person who tabs into the gutter and scrolls a long file with the trackpad loses the keyboard, while both rows say it stays. A release note drawn from the fragment repeats the claim.

The frame and the fix: H10 has the arrows move the keyboard between the controls, and the stop follow the control that last held it; it says nothing of a scroll. Round 2's finding 2 was the walk of the arrows, which the fix keeps: `move` focuses the next control without `preventScroll`, so the stop's line stays on the screen, and the case's walk of a hundred presses passed. The fix's sentences reach past that walk to every scroll, and the defect comes from those sentences, not from the frame. No case scrolls the stop's line out of the drawn lines while it holds the keyboard. The case at `line-comments-view.test.ts:417` walks with the arrows, and its last part reads a pointer press on the page.

The three searches printed `docs/design.md:478`, `docs/design.ko.md:478`, `changelog.md:5`, and round 2's close block of finding 2, which no later step acts on. A search on the fact's words is a sample, as contract rules 12 and 19 say. A statement in other words escapes it.

The finding shares `drawHunks` with round 2's finding 2, which named its gutter keys at `diff-editor.ts:222-240` at `71268a61`.

The fix below narrows the three sentences to what the code does and pins that with a case. The other way is to make the code keep the keyboard for a scroll. That needs a way to tell a pointer press on the page from a scroll, since neither moves the keyboard from the page once the control is gone. If the fix pass takes that way, the sentences stay, and the case reads the control and not `BODY`.

```text
docs/design.md:478, the row's last sentence, in place of "The keyboard stays on the column while the editor draws its lines again as the diff scrolls.":
The keyboard stays on the column while the arrows move it and the editor draws the lines again around it; a scroll that takes the stop's line out of the lines the editor draws leaves the keyboard on the page.

docs/design.ko.md:478, in place of "diff가 스크롤되어 편집기가 줄을 다시 그리는 동안에도 키보드는 열에 남습니다.":
화살표로 키보드를 옮기는 동안 편집기가 줄을 다시 그려도 키보드는 열에 남습니다. 멈추는 자리의 줄이 편집기가 그리는 줄 밖으로 나가도록 스크롤하면 키보드는 페이지에 남습니다.

agentory/threads/1796457118-a-person-cannot-send-line-comments-as-one-message/changelog.md:5, in place of "The keyboard stays on the controls through a Shift stretch and while the diff scrolls.":
The keyboard stays on the controls through a Shift stretch and while the arrows walk a long hunk; a scroll that takes its line out of the drawn lines leaves it on the page.
```

```ts
// apps/desktop/test/line-comments-view.test.ts, after :461, in the same case; `long`, `focusedLine` and FRAMES_PAST stand in it.
    // A scroll by the person, with no key, that takes the stop's line out of the lines the editor draws leaves the keyboard on the page, and the line drawn again does not take it back.
    await app.evaluate(`document.querySelector(${JSON.stringify(long(104))}).focus()`);
    const back = await app.evaluate<number>(`document.querySelector("#changes").scrollTop`);
    await app.evaluate(`document.querySelector("#changes").scrollTop = document.querySelector("#changes").scrollHeight`);
    await app.until(`!document.querySelector(${JSON.stringify(long(104))})`, "the stop's control no longer drawn");
    await app.evaluate(FRAMES_PAST);
    expect(await focusedLine()).toBe("BODY");
    await app.evaluate(`document.querySelector("#changes").scrollTop = ${String(back)}`);
    await app.until(`document.querySelector(${JSON.stringify(long(104))})`, "the stop's control drawn again");
    await app.evaluate(FRAMES_PAST);
    expect(await focusedLine()).toBe("BODY");
```

The case is seen red against a `left` that keeps `held` where the keyboard went to no element (`diff-editor.ts:246-249`). That variant gives the keyboard back once the line is drawn again.

```iadd
verdict: deferred #958
answer: The finding stands at the third finding of the chain `round-1#5`, `round-2#2`, `round-3#1`, which `chain_check.py --baseline origin/release/v0.5.0 --worktree` named at `f877a361`, so under `CLAUDE.md` *Review* no fix pass takes this `should`: #958 carries it, with the round's way of telling a scroll from a press on the page and its case. So that no record promises what the code does not do, the orchestrator's commit after this record writes into the line control's rows of `docs/design.md` and `docs/design.ko.md` and into `changelog.md` that the keyboard stays on the column while the stop's line stays drawn and that a longer scroll leaves it on the page until #958; the judgment stands in `frame/plan.md` *Judgments of the run*.
```

## Confirmations

```iadd
confirms: round-2#1
```
What holds: the sentence of the last send stands in the flow, on a row of its own in `.line-comments` (`apps/desktop/src/renderer/index.html:589`, `:592`). The rule that moved the list under the sentence is gone. The list's `top` now stands under the whole block, the sentence among it. The replaced placement handled four things: the sentence under the count and the send, at the bar's end, right-aligned, at most 36em wide; and the list under the sentence. Each is kept (`justify-content: flex-end`, `text-align: right`, `max-width: 36em`, and the list's `top`); read. The case at `apps/desktop/test/line-comments-view.test.ts:334-339` closes the list and reads `document.elementFromPoint` at the centre and the right edge of the commit bar's field, "Commit" and "Push". It passed in this round's run; executed. Its red at `71268a61` stands in `fix-2/red-a.txt`, which shows `line-comments-said failed` among the six points; read. While a sentence stands, the first row grows taller, and the bar's `align-items: center` (`index.html:534`) centres the chooser and "Refresh" on it. No design row places them otherwise; read.

```iadd
confirms: round-2#2
```
What holds: `held` and `giveBack` (`apps/desktop/src/renderer/diff-editor.ts:228`, `:246-257`) give the stop's control the keyboard back after an update that took the control out, the detach of `.cm-gutters` (`dist/index.js:11686-11687`) among them. The case's walk of a hundred presses and its pointer press on the page passed in this round's run; executed. Finding 1 is the scroll the fix does not reach. On what the orchestrator asked: the take did not steal the keyboard from the composer, the list or the commit bar in this round's probe (`## Probes`, parts B to F). The keyboard stayed in the commit bar's field after a pointer press there. It stayed in the composer's field opened by Enter, and in the composer's field pressed by the pointer after Shift with ArrowDown, whose words were kept. It stayed in the list's edit field. Each case held through a scroll to the tab's end and back. After Escape closed the composer, the keyboard stayed on the page through the same scroll; executed. The reason, read: a move of the keyboard to another element clears `held` at once (`:247`), and the take acts only where the keyboard is on the page at the update's end (`:254`). A field, the list, the commit bar or a pane's terminal that holds the keyboard is not the page. No pane stood in front in the probe's world, so the pane rests on that reading (`## Not judged`).

```iadd
confirms: round-2#3
```
What holds: `LineHook.press` takes `byArrow` as a required argument (`apps/desktop/src/renderer/diff-editor.ts:40`). The click passes `false` (`:144`), and Shift with an arrow passes `true` (`:151`). `apps/desktop/src/renderer/line-comments.ts:266` is the one implementer, by `git grep -n "LineHook\|hook.press"`; executed. `compose` keeps the keyboard on the gutter for that press alone (`line-comments.ts:310`), and the comment key calls `compose` without it. The finding carried `recurs: round-1#3`, so each path into `compose` is owed a case. The pointer press (`line-comments-view.test.ts:235`), Enter (`:208`), the comment key (`:274`), two stretches after Shift and Tab, and a composer opened by Shift with an arrow and stretched again (`:209-231`) each have one. All passed in this round's run; executed. Space presses the same click listener as Enter, through the button's own activation; read.

```iadd
confirms: round-2#4
```
What holds: the send reads `whyRunsNow` at the start of its turn (`apps/desktop/src/daemon/daemon-line-comments.ts:316-317`). Its causes and their order are the head of `whyNoSend` (`:355-356`, `:379-385`), and a refusal there writes nothing. With the in-turn refusal made never to throw, the new case (`apps/desktop/test/daemon-line-comments.test.ts:386`) failed with the batch sent, and the file's other fourteen cases passed. `git hash-object` gave `38648422` before the mutant and after its restore; executed. The case opens the window the fix closes: it starts the chain while the send's last read is held. The two windows left are the ones #956 names, a start that read the turn before the send queued, and a start that finds the turn empty while the send reads; read.

What matched: the fix range's test files at the target. `test/daemon-line-comments.test.ts` passed 15 of 15, and `test/line-comments-view.test.ts` 4 of 4. `test/hand-git-view.test.ts` passed 11 of 11, so #63's Tab walks through a file's gutter hold with the new `focusout` listener; executed. `node apps/desktop/scripts/tests-reading.mjs` over the four source paths of the range lists 87 files and does not list `hand-git-view.test.ts`. The round ran it because its walks pass the gutter; executed.

What matched, on round 1's turn case (`apps/desktop/test/daemon-line-comments.test.ts:355-384`) and its wait of 500 ms (`:374`). The orchestrator asked whether that wait can make the case pass or fail by speed. In this round's probe the wait decides neither outcome. With no wait, the case passed. With the send's last read slowed by a second, and by 0.3 s, after its release, the start was sent 500 ms after the release while the send still read, and the case passed too. Each variant passed in two runs, with the first stage `fix-pass` of round 0 every time; executed. So the case does not tell the order its comment at `:369` states, the send queued before the start reads the turn, from #956's order. The comment claims more than the case pins. What the case pins is the start's wait for the worktree's turn, through the wait of 1.5 s for a chain stored running (`:377`). The fix pass showed that red without `await this.wordCommits.get(worktree)`; read in its close. That 1.5 s is the wait that can let the case pass by speed. On a machine slow enough that a start which does not wait takes more than 1.5 s to store its chain, that start would pass. The queue in the turn is not observable from a case. The nearest state is the end of the held `ls-tree` process: `test/daemon-run.ts#heldGit` gives `running()` for it, and `test/chain-run.ts#heldGit`, which the case uses, gives none. No read of git stands between `batchesOwed` and `inWorktree` (`daemon-line-comments.ts:308-314`), so the send queues in the same turn of the event loop that takes that process's end. Since the assertions pass in both orders, waiting on it adds nothing they read, and the round opens no finding on the wait.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` still holds the daemon's run of a chain's steps: the lines this work added dispatch the step `comments` to `comment-stages.ts` and add it to the steps a request's hold waits for, and the fix range did not change it.

One subject: `apps/desktop/src/daemon/daemon.ts` still holds the root that builds and wires the subjects: the line comments' store and subject stand beside #63's `HandGitSubject` in one constructor and one handler table, and the fix range did not change it.

One subject: `apps/desktop/src/renderer/index.html` still holds the window's page and its style: the fix range changed the line comments' style in the Changes tab's block, two rules and a comment, and added no other subject.

One subject: `apps/desktop/src/renderer/renderer.ts` still holds the window's dispatch of the daemon's messages and the page's keys: this work's lines route the comments' messages, a refusal and the comment key to `./line-comments`, and the fix range did not change it.

One subject: `apps/desktop/test/role-bundle.test.ts` still holds the cases of the role bundle's texts: this work's lines pin the row `comments` of *The loop*, and the fix range did not change it.

One subject: `apps/desktop/test/screenshots-views.ts` still holds how the screenshot run brings each view to the front: this work's views `comment` and `comments` stand beside #63's `staging` and `staged`, and the fix range did not change it.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Three comments on two files reach a real crafter in one prompt, and a real Claude Code pane's session runs the step `comments` | `agentory/threads/1796457118-a-person-cannot-send-line-comments-as-one-message/frame/questions.md` Q1 | the owner |
| Whether a screen reader speaks a control of the gutter at `tabindex="-1"`; no round ran one | `apps/desktop/src/renderer/diff-editor.ts:143` | a person with a screen reader |
| A pane's terminal that takes the keyboard from a gutter control, against the update listener; no pane stood in front in the probe's world, and the confirmation of round 2's finding 2 rests on reading | `apps/desktop/src/renderer/diff-editor.ts:246-256` | the orchestrator, in its runs on the real path after the rounds |
| Where Tab goes from the page once a scroll left the keyboard there (finding 1) | `apps/desktop/src/renderer/diff-editor.ts:253-256` | the fix pass of finding 1 |
| The screenshot run at this head; the fix range changed the style of the bar's end, and the round ran no screenshot run | `agentory/threads/1796457118-a-person-cannot-send-line-comments-as-one-message/screenshots/` | the orchestrator, in its runs on the real path after the rounds |
| The whole suite, the typecheck and the broad gate over this head, which the build labels `unverified` | `agentory/threads/1796457118-a-person-cannot-send-line-comments-as-one-message/gaps.md` `## Not verified` | the orchestrator, at the head the inspection reads |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 caffeinate -s -i pnpm --filter @owlery/desktop run test test/daemon-line-comments.test.ts`, in the round's clone at f877a361 | 15 of 15 passed. |
| `OWLERY_BACKGROUND=1 caffeinate -s -i pnpm --filter @owlery/desktop run test test/line-comments-view.test.ts test/hand-git-view.test.ts test/test_tmp_round3.test.ts`, in the clone | `line-comments-view.test.ts` 4 of 4 passed, and `hand-git-view.test.ts` 11 of 11. The probe file, a copy of `line-comments-view.test.ts` with one case added at its end, passed its four copied cases and failed its probe case: an Enter sent as a raw key pressed no button. The probe was mended and run again below. |
| `OWLERY_BACKGROUND=1 caffeinate -s -i pnpm --filter @owlery/desktop run test test/test_tmp_round3.test.ts`, twice more after mending the probe | The second run stopped at part F, since the list stood open from an earlier case and the press closed it. The third run passed. A: with line 104's control holding the keyboard, a scroll to the tab's end left `BODY` once the control was not drawn, and `BODY` after the scroll back with the control drawn again; a scroll of 300 pixels and back kept the control. B: after a pointer press into the commit bar's field, the field kept the keyboard through a scroll to the end and back. C: Enter on the control put the keyboard in the composer's field, which kept it through the scroll. D: after Escape closed the composer, `BODY` stayed through the scroll. E: Shift with ArrowDown opened a composer with the keyboard on line 105's control; a pointer press into its field and typed words kept the field and the words through the scroll. F: the list opened by the pointer left the keyboard on `BODY`, which stayed through the scroll; the list's edit field kept the keyboard through the scroll. |
| The same runner over `test/daemon-line-comments.test.ts`, with the in-turn `if (runs !== null) throw new Error(runs);` of `daemon-line-comments.ts:317` made never to throw; `git hash-object` `38648422` before and after the restore | 1 failed of 15: the case at `:386` received `lineCommentsSent` in place of the sentence of a running chain. |
| The same runner over `test/test_tmp_round3_send.test.ts -t "probe round 3"`, a copy of `daemon-line-comments.test.ts` whose turn case runs in three variants: no wait; a wait of 500 ms with a stand-in behind the held `ls-tree` that sleeps 1 s; the same with 0.3 s. Run twice | All three variants passed in both runs. The send answered `lineCommentsSent` for batch 1, and the chain's first stage was `fix-pass` of round 0 in each. The start was sent 2 ms after the release with no wait, and 500 ms after it in the slowed variants. |
| The same runner over an earlier form of the copy, whose one variant read its wait and its stand-in from variables the runner did not pass on, so each run had no wait and no stand-in; six runs | Passed each time. The three runs that set the variables printed that the start was sent 1 to 2 ms after the release. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` and `node scripts/file-sizes.mjs`, in the worktree | The notice named six files, each judged under `## Confirmations`; the check printed nothing and exited 0. |
