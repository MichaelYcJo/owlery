# Review round 2: 1796457118-a-person-cannot-send-line-comments-as-one-message

```iadd
target: 71268a61, fixes 694625c0..71268a61
```

The round reads the range from round 1's target, `694625c0`, to `71268a61`. The range holds three parts. The first is round 1's fix pass, `24ad9b56` to `eab03070`. The second is the merge of the base, `a265483a`, which brought #63's staging controls and commit bar from `origin/release/v0.5.0` at `103c14d1`, and its follow-up `8f9c51d6`. The third is the gutter's one stop of Tab, `fb83698c` to `71268a61`, which the frame folds as H10. The merge was read as `skills/code-review/merge-round.md` states: this work's own commits with `git log --no-merges -p`, the resolution with `git show --cc a265483a`, and #63's text as part of the tree and not under review. The round read `routing.md`, `frame/design.md`, `frame/plan.md` with *Judgments of the run*, `frame/questions.md`, `gaps.md` and `changelog.md` whole at the target, `trail/phases/phase-3.md` whole, round 1's record, issue #956, and two of the six shots (the light `comments` and the dark `comment`).

Carried from round 1 and not re-derived: where `@codemirror/view` 6.44.2 hides its gutters (`dist/index.js:11631`); that no screen reader ran (round 1's *Not judged* row); and the fix pass's mutation runs for findings 2, 3 and 5, read in their closes and not run again. Re-derived here: every verdict below, and how the editor builds a gutter's elements (`node_modules/.pnpm/@codemirror+view@6.44.2/node_modules/@codemirror/view/dist/index.js:11795-11967`).

The builders' account was read as claims. Phase 3 claims the merge kept `drawHunks(parent, hunks, { hook, control })`: `apps/desktop/src/renderer/diff-editor.ts:206` takes that object, and its three callers pass it (`apps/desktop/src/renderer/diff-view.ts:256`, `apps/desktop/src/renderer/line-comments.ts:266`, `apps/desktop/src/renderer/finding-view.ts:158`). Phase 3 claims `daemon.ts` stands at 990 lines: `wc -l` printed 990, and `node scripts/file-sizes.mjs` exited 0. Phase 3 claims Tab reaches the untracked file's control in six presses and two.txt's first hunk's control in eleven: `apps/desktop/test/hand-git-view.test.ts` passed in this round's run. Phase 3 claims the move "focuses a control that is drawn and no other, since the editor draws a margin of lines past the screen's edges" (`trail/phases/phase-3.md:64`, and the comment at `diff-editor.ts:236`). The next control is drawn when it is focused, but the editor then draws its gutter again and the keyboard falls to the page after about seventy lines (finding 2). Phase 3 claims a fourth case reads the stop kept after a scroll: it failed in one of this round's three runs (finding 2). Round 1's fix pass claims, in the rejection of finding 4, that a chain started while a send waits in the worktree's turn starts after the batch's commit. The case `5bcfb2c3` holds that and passed here, but a chain started while the send still reads what refuses it commits the batch under a running round (finding 4).

## Findings

### 1. The sentence of a refused or a taken send stands over the commit bar's field, "Commit" and "Push", so a press there reaches the sentence and not the button

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/index.html:588`, `apps/desktop/src/renderer/index.html:591`, `apps/desktop/src/renderer/index.html:593`, `apps/desktop/test/line-comments-view.test.ts:313`
evidence: executed `OWLERY_BACKGROUND=1 caffeinate -s -i pnpm --filter @owlery/desktop run test test/test_tmp_round2.test.ts` in the round's clone at 71268a61 (`## Probes`, part A); read `apps/desktop/src/renderer/index.html:534`, `apps/desktop/src/renderer/index.html:542`, `apps/desktop/src/renderer/index.html:588-593`, `apps/desktop/src/renderer/diff-view.ts:162-171`, `apps/desktop/src/daemon/daemon-line-comments.ts:124-126`
```

Why it matters: the sentence under the bar's end, `.line-comments-said`, stands at `position: absolute; top: 100%; right: 0` of the count and the send (`index.html:591`). Before the merge, the row under the bar's first row held only the source's sentence. The merge put #63's commit bar under it as a row of its own (`index.html:542`, `diff-view.ts:170`), with its field, "Commit" and "Push" at the right, where the sentence stands. The sentence of a send refused over uncommitted work, `looseSays` (`daemon-line-comments.ts:124-126`), is three lines long at the sentence's width of 36em. It tells the person to commit first, and `frame/plan.md` *Alternatives considered* names #63's commit in the same tab as the person's way to do so. The probe sent over an untracked file, waited for that sentence, and read the page at the centre and at the right edge of the commit bar's field and of each button: `document.elementFromPoint` gave the sentence at all six points. The sentence's box ran from 492 to 924 across and from 131 to 182 down. The field ran from 156 to 198 down, and the buttons from 156 to 184. The sentence of a taken send stands in the same element and covers the same place until the next send, removal or add is answered (`apps/desktop/src/renderer/line-comments.ts:393`). The case of acceptance row 9 waits for the sentence (`line-comments-view.test.ts:313`) and reads nothing under it, so no case holds the commit bar reachable.

The defect is in this work's style, written by phase 3. The merged tree makes it a defect, as `skills/code-review/merge-round.md` locates it.

```css
/* apps/desktop/src/renderer/index.html:588 and :591: the sentence of the last send or removal stands in the flow under the count and the send, at the bar's end, so it covers nothing of the rows under the bar's first row. Precondition: `.changes-bar` wraps its items (`flex-wrap: wrap`, :534), so an element grown by the sentence moves the rows after it down. */
#changes .line-comments { position: relative; display: flex; flex-wrap: wrap; justify-content: flex-end; align-items: center; gap: var(--space-3); margin-left: auto; max-width: 36em; }
#changes .line-comments-said { flex-basis: 100%; margin: 0; text-align: right; color: var(--ink-muted); overflow-wrap: anywhere; }
/* :593 goes: `top: calc(100% + var(--space-2))` of `.line-comments-list` (:592) now stands under the sentence. */
```

The case belongs after `line-comments-view.test.ts:313`: the page's element at the centre of the commit bar's "Commit" is the button itself. The fix pass shows it red against `index.html` as HEAD holds it. The design rows of the pending comments, `docs/design.md` and `docs/design.ko.md`, say the sentence stands under the bar's end, which the fix keeps. The screenshot run takes no view with the sentence in it.

```iadd
verdict: fixed e77a0a8c
answer: The paste-ready style was taken as the record gives it: `#changes .line-comments` wraps, ends its rows at the bar's end and stands at most 36em wide, `.line-comments-said` stands in its flow on a row of its own (`flex-basis: 100%`), and the rule that moved the list under the sentence is gone, since the list's `top: calc(100% + var(--space-2))` now stands under the sentence. The case after the send's refusal in `apps/desktop/test/line-comments-view.test.ts` closes the list, as a person does before reaching the bar (the open list is a popover the person opened and covers what stands under it by design), and reads `document.elementFromPoint` at the centre and the right edge of the commit bar's field, "Commit" and "Push", naming each element it reaches. It was red against `index.html` as `71268a61` holds it, reaching `line-comments-said failed` at the field and the buttons (`fix-2/red-a.txt`), and green after the fix (`fix-2/green-7.txt`); executed. The screenshot run (`OWLERY_SCREENSHOT_DIR=<scratch>/fix-2/shots pnpm run screenshots`) passed, and the six views this work commits differ from the committed shots by 3,005 to 4,703 pixels, the run-to-run noise of the commit hash, the temporary path and the scrollbar, so no shot was taken again; executed.
```

### 2. The keyboard falls from the gutter to the page once the editor draws the gutter's elements again for lines it moved, so ArrowDown walks about seventy lines of a hunk and stops, and the fourth case of the stop fails one run in three

```iadd
severity: should
kind: handover mismatch
location: `apps/desktop/src/renderer/diff-editor.ts:118-152`, `apps/desktop/src/renderer/diff-editor.ts:222-240`, `apps/desktop/test/line-comments-view.test.ts:391-410`
evidence: executed `OWLERY_BACKGROUND=1 caffeinate -s -i pnpm --filter @owlery/desktop run test test/test_tmp_round2.test.ts` in the round's clone at 71268a61 (`## Probes`, part B), and `OWLERY_BACKGROUND=1 caffeinate -s -i pnpm --filter @owlery/desktop run test test/hand-git-view.test.ts test/line-comments-view.test.ts test/test_tmp_round2.test.ts test/daemon-line-comments.test.ts test/comment-stages.test.ts test/view-line-comments.test.ts` there, then `test/line-comments-view.test.ts` alone twice; read `node_modules/.pnpm/@codemirror+view@6.44.2/node_modules/@codemirror/view/dist/index.js:11795-11814`, `node_modules/.pnpm/@codemirror+view@6.44.2/node_modules/@codemirror/view/dist/index.js:11905-11955`
recurs: round-1#5
```

Why it matters: H10 has ArrowDown and ArrowUp "move the keyboard to the next and the previous drawn line's control". The editor builds a gutter's elements by their place among the lines it draws, not by line (`UpdateContext.addElement`, `dist/index.js:11802-11814`). When the lines it draws move, as after a scroll, each element takes another line's marker. `GutterElement.setMarkers` then removes each old button and makes a new one (`dist/index.js:11915-11955`), since `CommentMarker.eq` compares the line (`diff-editor.ts:127`). The button that held the keyboard leaves the page, and the keyboard goes to the page itself. `GutterKeys` keeps the stop (`diff-editor.ts:222-240`), so the new button takes `tabindex="0"`, but nothing gives it the keyboard. The probe focused line 1's control of a file of four hundred lines and pressed ArrowDown 150 times, two frames apart. The keyboard stood on each line's control up to line 72, and from the 71st press on it was on the page itself. A person who walks a long hunk by keyboard loses the gutter there, and the arrows then move nothing in it.

The fourth case of `line-comments-view.test.ts` (`:391-410`) focuses line 1's control right after `scrollTo`, presses ArrowDown three times without waiting, and reads the stop. In the run of six files beside two other built-app files it failed with "expected [ '3' ] to deeply equal [ '4' ]" (`:403`). A stop on line 3 after three presses is what a keyboard taken from the gutter after the second press leaves, as the editor settles its lines after the scroll. Run alone, the file passed twice. The case does not hold the stop it names, and it fails at random against the tree it pins.

The finding shares `CommentMarker.toDOM` and `drawHunks` with round 1's finding 5, which named the gutter's controls there.

```ts
// apps/desktop/src/renderer/diff-editor.ts
interface GutterKeys {
  stop(): number;
  took(at: number): void;
  move(from: number, step: 1 | -1): DrawnLine | null;
  /** The control of the line at `at` left the page while it held the keyboard: the control the editor drew for that line takes it. */
  lost(at: number): void;
}

// in CommentMarker, beside toDOM:
  /** The editor takes a control out of the page when the lines it draws move, and draws the same line's control in another element of the gutter, so the keyboard the old control held goes to the new one. Precondition: `@codemirror/view` 6.44.2 calls a gutter marker's `destroy` with its element before it removes the element (`dist/index.js:11936`). */
  override destroy(dom: Node): void {
    if (this.keys !== null && dom === document.activeElement) this.keys.lost(this.line.at);
  }

// in drawHunks, in `keys`:
    lost(at) {
      // The editor draws the new control in the same update, before or after it takes the old one out, so the keyboard moves once that update has ended, and only where it fell to the page.
      queueMicrotask(() => {
        if (document.activeElement === null || document.activeElement === document.body) controlAt(at)?.focus({ preventScroll: true });
      });
    },
```

The case belongs in `apps/desktop/test/line-comments-view.test.ts`, beside the fourth: from line 1's control, ArrowDown pressed a hundred times, two frames apart, leaves the keyboard on line 101's control. The fix pass shows it red against HEAD, where the keyboard falls at the 71st press. The fourth case then holds its stop in every run, and the fix pass names how many runs it took.

```iadd
verdict: fixed 3e1026ba
location: `docs/design.md:478`, `docs/design.ko.md:478`, `agentory/threads/1796457118-a-person-cannot-send-line-comments-as-one-message/changelog.md`
answer: The paste-ready `CommentMarker.destroy` with `keys.lost` was built and read against the case, which still lost the keyboard at line 73 (`fix-2/green-2.txt`), so the fix is written in the pass's own words: a probe took the stack of the `focusout` there, and the loss comes from `syncGutters(detach)`, which takes the whole `.cm-gutters` out of the page during a measure after a scroll (`node_modules/.pnpm/@codemirror+view@6.44.2/node_modules/@codemirror/view/dist/index.js:11684-11687`) and calls no marker's `destroy` where the markers are unchanged. In `79eaef67`, `drawHunks` keeps `held`: a control's focus sets it, a `focusout` to another element clears it at once and one to no element in a microtask, and an `EditorView.updateListener`, which the editor calls after the gutters' sync in its update and in its measure (`dist/index.js:8221`, `:8443-8445`), gives the stop's control the keyboard where `held` holds and the keyboard is on the page; `3e1026ba` drops the microtask's second read of the page, which no input reached. The fourth case waits two frames after its scroll and after each press, and from the stop's control walks a hundred presses of ArrowDown, reading the control after each: red against `diff-editor.ts` at `71268a61` with the keyboard on the page from line 73 (`fix-2/red-b.txt`), and the stop and the walk held in eight runs of the file from `79eaef67`'s code on; executed. `agentic mutate` over `diff-editor.ts` (`git hash-object` `02c951c2` before and after) gave 8 mutants, 6 red; the two that survived were closed in `3e1026ba`: a move of the keyboard to another element left uncleared went red on the new check that the keyboard a press of "Cancel" took stays on the page (`line-comments-view.test.ts:221`), and the dropped microtask read is gone from the code; a further mutant without the page's read at the listener went red where Enter opens the composer (`:208`) (`git hash-object` `c658bcd7` before and after); executed. A pointer press on the page is not taken back, and the case holds it at the end of the walk. The rows of `docs/design.md:478` and `docs/design.ko.md:478` and the changelog say that the keyboard stays on the column while the diff scrolls.
```

### 3. Shift with an arrow puts the keyboard in the composer's field, so a second Shift with an arrow stretches nothing, and the case puts the keyboard back on the gutter by script

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/line-comments.ts:281-289`, `apps/desktop/src/renderer/line-comments.ts:310`, `apps/desktop/src/renderer/diff-editor.ts:37-41`, `apps/desktop/src/renderer/diff-editor.ts:148`, `apps/desktop/test/line-comments-view.test.ts:207-209`, `docs/design.md:478`, `docs/design.ko.md:478`
evidence: executed `OWLERY_BACKGROUND=1 caffeinate -s -i pnpm --filter @owlery/desktop run test test/test_tmp_round2.test.ts` in the round's clone at 71268a61 (`## Probes`, part C); read `apps/desktop/src/renderer/line-comments.ts:281-317`, `apps/desktop/src/renderer/diff-editor.ts:144-149`, `apps/desktop/test/line-comments-view.test.ts:194-211`
recurs: round-1#3
```

Why it matters: H10 has "Shift with an arrow" press the next control with Shift held, which stretches the open composer's span. The press reaches `compose` (`line-comments.ts:292-311`), which makes the composer again and ends with `takeKeyboard` (`:310`), so the keyboard leaves the gutter for the composer's field. A second Shift with ArrowDown then selects text in the field and stretches nothing. The probe opened the composer on line 10 with Enter, which put the keyboard in the field. One Shift with Tab brought it back to line 10's control. Shift with ArrowDown gave "A comment on 2 lines" with the keyboard in the field. A second Shift with ArrowDown left "A comment on 2 lines". A person who holds Shift and presses ArrowDown three times, as a list's selection grows, gets a span of two lines.

The built-app case does not meet this. After Enter it puts the keyboard on the control by script, `document.querySelector(...).focus()` (`line-comments-view.test.ts:207`), and presses Shift with ArrowDown once (`:208`). The pointer's Shift press keeps taking the field, which suits a pointer. The row of the line's control in `docs/design.md:478` and `docs/design.ko.md:478` says what the arrows do and says nothing of where the keyboard goes after them.

The finding shares `compose` with round 1's finding 3, which named its save.

```ts
// apps/desktop/src/renderer/diff-editor.ts:37-41
export interface LineHook {
  says(line: DrawnLine): string;
  /** The press of a line's control: `extend` where Shift was held, and `byArrow` where Shift and an arrow pressed it from the gutter, which keeps the keyboard. */
  press(line: DrawnLine, extend: boolean, byArrow?: boolean): void;
}
// diff-editor.ts:148
      if (next !== null && event.shiftKey) hook.press(next, true, true);

// apps/desktop/src/renderer/line-comments.ts:266, the hook:
  hook: { says: commentLineSays, press: (line, extend, byArrow) => press(path, line, extend, byArrow === true) },
// :281-289
function press(path: string, line: DrawnLine, extend: boolean, byArrow = false): void {
  const composing = shown?.composing;
  if (extend && composing?.path === path) {
    const [from, to] = composing.anchor.at <= line.at ? [composing.anchor, line] : [line, composing.anchor];
    compose(path, composing.anchor, from, to, byArrow);
    return;
  }
  compose(path, line, line, line, byArrow);
}
// :292 and :310: a stretch by Shift and an arrow leaves the keyboard on the gutter's control, so the next one stretches again; a press by pointer, by Enter or Space, and the comment key put it in the field.
function compose(path: string, anchor: DrawnLine, from: DrawnLine, to: DrawnLine, keepKeyboard = false): void {
  // ... as it stands, up to redraw()
  if (!keepKeyboard) takeKeyboard(made);
}
```

The case at `line-comments-view.test.ts:207-209` reaches the gutter from the field with Shift and Tab, as a person does, presses Shift with ArrowDown twice, and reads "A comment on 3 lines" with the keyboard on the third line's control. The rows of `docs/design.md:478` and `docs/design.ko.md:478` add that Shift with an arrow keeps the keyboard on the gutter. This fix and finding 2's both keep the keyboard on a control the editor may draw again, so finding 2's `lost` covers this path too.

```iadd
verdict: fixed 3e1026ba
location: `agentory/threads/1796457118-a-person-cannot-send-line-comments-as-one-message/changelog.md`
answer: `30bda0d6` took the paste-ready fix with `byArrow` a required argument of `LineHook.press`, passed `false` by the pointer's press and `true` by Shift and an arrow, so `compose` leaves the keyboard on the gutter for that press alone; a press by pointer, Enter, Space and the comment key still put it in the field. The case no longer focuses the control by script after Enter: it reads the keyboard in the field, brings it back with Shift and Tab, and presses Shift with ArrowDown twice, reading "A comment on 3 lines" with the keyboard on the third line's control; red against `diff-editor.ts` and `line-comments.ts` at `71268a61`, with the keyboard in the field after Shift and Tab's first stretch (`line-comments-view.test.ts:213`, `fix-2/red-b.txt`), and green after (`fix-2/green-7.txt`); executed. `agentic mutate` over `line-comments.ts` (`git hash-object` `95a30b5e` before and after) gave 3 mutants, 2 red; the one that survived, a new composer opened by Shift and an arrow with no composer open, went red on the check `3e1026ba` adds, which opens one that way and stretches it with a second press (`:226`); the press with Shift and an arrow in `diff-editor.ts` given `false` went red too; executed. The rows of `docs/design.md:478` and `docs/design.ko.md:478` and the changelog say that Shift with an arrow keeps the keyboard on the column. `trail/phases/phase-3.md:22`, that an opened composer takes the keyboard, no longer holds for a composer opened or stretched by Shift and an arrow, and stays as written.
```

### 4. A chain started while a send still reads what refuses it is stored running, and the send then commits its batch under the chain's first stage

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-line-comments.ts:290-302`, `apps/desktop/src/daemon/daemon-line-comments.ts:308-313`, `apps/desktop/test/daemon-line-comments.test.ts`
evidence: executed `OWLERY_BACKGROUND=1 caffeinate -s -i pnpm --filter @owlery/desktop run test test/test_tmp_round2_send.test.ts -t "probe round 2"` in the round's clone at 71268a61 (`## Probes`); read `apps/desktop/src/daemon/daemon-line-comments.ts:206-225`, `apps/desktop/src/daemon/daemon-line-comments.ts:303-376`, `apps/desktop/src/daemon/daemon-chain-start.ts:160-196`, `apps/desktop/src/daemon/daemon-word.ts:678-688`, `apps/desktop/test/daemon-line-comments.test.ts:355-379`
reopens: round-1#4
recurs: round-1#4
```

Why it matters: the rejection of round 1's finding 4 does not hold for the cause the finding named. The rejection reads that a chain started while a send waits in the worktree's turn starts after the batch's commit. That holds: `beginChain` awaits the turn's promise (`daemon-chain-start.ts:187`), and `inWorktree` (`daemon-word.ts:678-688`) puts the send on it. The case `5bcfb2c3` (`daemon-line-comments.test.ts:355-379`) holds that order and passed in this round's run. But the send reads what refuses it in `whyNoSend` (`daemon-line-comments.ts:308`) before it calls `inWorktree` (`:313`). Those reads are several runs of git, and a start that arrives during them finds the turn empty. It stores the chain `running`, and the send's `whyNoSend` has passed its check of a running chain (`:353`) by then. The send then commits its batch while the chain's first stage runs. The rejection's answer names the window where a start read the turn's promise before the send queued, and says the round's paste-ready fix would not close it either. For a start that arrives while the send still reads, the paste-ready fix does close it: the send is in the turn before it reads, so the start waits for its commit.

The probe holds the send's last read before its turn, `git ls-tree` of `trail/comments/`, and starts the chain while it is held. The chain was stored `running` before the hold was released. The send then answered `lineCommentsSent` for batch 1, with `started: "The chain of work item 1 is already running."`. The head's subject was "chore: record the person's line comments, batch 1", and the chain's one stage was `round` 1, `working`. A proofer's round was reading the tree while the batch's commit moved its branch, which acceptance row 9 refuses a send for.

Issue #956 holds the remaining window, a start that read the turn's promise before the send queued on it. Its *Done when* has a start and a send take one turn, which closes this window too. Until #956 is built, the window this probe opens ships unless the fix below lands. The finding shares `sendLineComments` with round 1's finding 4.

```ts
// apps/desktop/src/daemon/daemon-line-comments.ts:308-313, sendLineComments: what refuses a send is read in the worktree's turn, so a start that comes during the reads waits for the batch's commit, and a chain stored running before the turn refuses the send, as `daemon-word.ts#commitOwed` reads what runs in its turn.
      const { batch, commit } = await this.uses.inWorktree(worktree, async () => {
        const why = await this.whyNoSend(held);
        if (why !== null) throw new Error(why);
        const directory = workItemDirectory(worktree, branch);
        if (directory === null || branch === null) throw new Error(NO_RECORDS);
        const folder = join(directory, COMMENTS_FOLDER);
        const head = await worktreeHead(worktree);
        // ... the rest as it stands
```

The three lines of `directory` and `folder` move into the turn after `whyNoSend`, in their order, so an archived work item still gets its own sentence before `NO_RECORDS` (the case of acceptance row 12) and the direct route its `DIRECT_ROUTE`. The docstring at `:290-302` says the send commits "after every commit of the person's words under way in the worktree" once `whyNoSend` gives no reason. It then says that `whyNoSend` is read in that turn. The case belongs in `apps/desktop/test/daemon-line-comments.test.ts`, beside `5bcfb2c3`'s. It holds the send's `ls-tree` of `trail/comments/` with `heldGit` and starts the chain while it is held. It reads that the chain is not stored running before the release, that the send gives batch 1, and that the chain's first stage is `fix-pass` of round 0. It is red at HEAD, where the first stage is `round` 1. The window #956 names remains with this fix. The fix pass may close this finding `deferred #956` instead, naming in #956 the window this probe opened.

```iadd
verdict: fixed 02aa4bb1
location: `apps/desktop/src/daemon/daemon-chain-start.ts`
answer: The paste-ready move of `whyNoSend` into the worktree's turn was built and failed its reading: round 1's case of the send in the turn failed with the chain's first stage `round` 1 (`fix-2/green-1.txt`), and a probe's log showed that its start reads the turn before the send queues on it, so with the send's reads inside the turn the start's `whyNoChain` ends first and the batch commits under the running chain, which widens the window #956 names to all of the send's reads. In the pass's own words, `27af3e4b` keeps `whyNoSend` before the turn and reads what runs again at the turn's start (`whyRunsNow`: an archive or a delete, the chain, a working session, a pane's stage), so a chain stored running while the send read git refuses the send, which commits nothing and keeps its comments. The case beside round 1's holds the send's `git ls-tree` of `trail/comments/`, starts the chain during the hold and reads the refusal, the head unmoved and the comment still pending: red at `71268a61`, which committed batch 1 under the chain (`fix-2/red-1.txt`); executed. `02aa4bb1` makes round 1's case hold the same read, let it go and start the chain half a second later, so the send has queued in the turn behind the word's commit before the start reads it; it failed once in the run of the 87 listed files before that change and passed in three runs after it (`fix-2/turn-1.txt` to `turn-3.txt`), and it went red with `await this.wordCommits.get(worktree)` taken out of `daemon-chain-start.ts#ChainStartSubject.beginChain` (`git hash-object` `8bce24c3` before and after); executed. `agentic mutate` over `daemon-line-comments.ts` (`git hash-object` `1e21c3fa` before and after) gave 2 mutants, both red; executed. #956 keeps both windows that remain: a start that read the turn before the send queued on it, and a start that finds the turn empty while the send still reads and stores its chain after the send's turn began; neither opens in a case, and #956's *Done when*, one turn for a start and a send, closes both. Runs of the pass, each under the launcher's turn: `pnpm run typecheck` exit 0; `node scripts/test-in-electron.mjs` over the 87 files `xargs node apps/desktop/scripts/tests-reading.mjs < paths.txt` lists for the paths changed since `71268a61`: 1,332 passed, 6 skipped, 2 failed, the citations case on this pass's `daemon-word.ts#commitOwed` and round 1's case, both fixed in `02aa4bb1` and passing in three runs of their two files; `pnpm run test:app`: 315 passed, 11 skipped; the screenshot run passed; executed. The whole suite and the broad gate stay the orchestrator's, as `gaps.md` names them; unverified. The read of the range: `agentic range agentory/threads/1796457118-a-person-cannot-send-line-comments-as-one-message --from 71268a61 --fix-pass --out <scratch>/fix-2/range.txt` wrote 1,306 lines to `27af3e4b`, read whole but for the two design tables' unchanged rows, of which the changed row of each was read; the same command to `02aa4bb1` wrote `range-2.txt`, whose hunks after `27af3e4b` were read with `git diff 27af3e4b HEAD`; it printed no hunk of `routing.md` or the three frame files, and `gaps.md` and `changelog.md` whole.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `git grep -n -i -E -f names.txt HEAD` over the work item's directory, `apps/desktop/src`, `apps/desktop/test` and `docs`, with the fix pass's `names.txt` from its scratch folder, exited 1 with nothing printed at 71268a61. The same pattern over the subjects and bodies of `origin/release/v0.5.0..HEAD` matched none, so the merge and the commits after it added no such name; executed. The search is a sample, as round 1 said.

```iadd
confirms: round-1#2
```
What holds: `cardLine` takes a drawn line's text and draws no card over a changed line (`apps/desktop/src/renderer/view/line-comments.ts:97-103`). `placeOn` finds the composer's lines again by their numbers and their text and holds "Save" while they moved (`apps/desktop/src/renderer/line-comments.ts:333-350`). `place` puts an element whose numbers no line holds under the last line (`apps/desktop/src/renderer/diff-editor.ts:272-273`). The replaced code matched a card and the composer by numbers alone, and the composer's span by its place in the old drawing: each case it handled is kept, with the text added to the match. The built-app case of the moved lines (`apps/desktop/test/line-comments-view.test.ts:338-389`) passed in three runs and the `logic` case once, executed. The merge did not touch these units.

```iadd
confirms: round-1#3
```
What holds: the composer's save returns while `composing.asked` waits (`line-comments.ts:300`), the edit's while `editing.asked` waits (`:250`), and a removal is held per request with "Remove" disabled (`:183-191`) and given back at a refusal (`:433`). The case that presses twice in one turn of the page and the removal's refusal passed in three runs, executed. The fix's refusal of `!event.repeat` stands on its grounds: a repeated Command and Return reaches the same guarded save; read.

```iadd
confirms: round-1#5
```
What holds: `drawHunks` takes `aria-hidden` off the gutters where a hook draws them and puts it on the numbers' two gutters (`diff-editor.ts:247-251`). The case reads no hidden ancestor of a control and Chromium's accessibility tree holding a button named "Comment on new line 2" (`line-comments-view.test.ts:182-187`). It passed in three runs at the head the merge and the gutter's one stop left; executed. A control at `tabindex="-1"` stays in the tree. Whether a screen reader speaks it stays a row of `## Not judged`.

```iadd
confirms: round-1#6
```
What holds: the case reads the gutter two frames after the editor's measure and then at each of five frames (`line-comments-view.test.ts:233-238`), and passed in three runs; executed. Its red in three runs of three against the boxes with margins is the fix pass's claim, read in its close and not run again.

```iadd
confirms: round-1#7
```
What holds: round 1's two `evidence: executed` probes were run again at 71268a61. With `if (gone !== null) return gone;` of `apps/desktop/src/daemon/daemon-line-comments.ts:352` made never to return, `test/daemon-line-comments.test.ts` failed the archived work item's case, receiving the sentence of no records. With `step.is === "comments" ||` taken out of `apps/desktop/src/daemon/daemon-chain-run.ts:337`, `test/comment-stages.test.ts` failed the case of the request's hold. `git hash-object` was `4fd5c76f` and `6353bf8b` before each mutant and after its restore; executed.

What matched: the merge's resolution holds both works whole, read in `git show --cc a265483a`. `daemon-handlers.ts` and `daemon.ts` take one `handlerTable` call with `lineComments` and `handGit`, and `daemon.ts` builds both subjects. `diff-view.ts:256` makes #63's hunk control once and hands it to `drawHunks` or to `drawCommented`, which passes it on with the hook (`line-comments.ts:264-266`). `docs/design.md` and `docs/design.ko.md` hold #63's rows unchanged from `103c14d1`, and this work's four rows, by `git diff 103c14d1 HEAD -- docs/`. `hand-git-view.test.ts` differs from #63's file only in the counts of Tab, six and eleven, its walk of twenty presses and one move of ArrowDown past a hunk's head. All eleven of its cases passed; executed.

What matched: the bar's order. `diff-view.ts:162-170` appends the chooser, "Refresh", the comments' count and send, the source's sentence, #63's refusal and the commit bar. `index.html:588` pushes the comments to the first row's end, and `:536`, `:540` and `:542` put the sentence, the refusal and the commit bar each on a row of its own. The dark `comment` shot shows the comments on the first row, the sentence under them and the commit bar under that; read. Finding 1 is the sentence of the last send, which stands outside that order.

What matched: H10's keys, apart from findings 2 and 3. A new drawing's stop is its first drawn line (`diff-editor.ts:223`). A control that takes the keyboard takes the stop and every other drawn control loses it (`:227-230`). ArrowDown and ArrowUp skip a hunk's head (`:233`), and `hand-git-view.test.ts` moves from the first hunk's last line to the second hunk's first; executed. A control drawn again takes `tabindex` from the stop (`:141`), and the fourth case read that after a scroll away and back in two of three runs; executed. The keydown listener stands on the gutter's buttons alone and lets an arrow with Option, Command or Control go (`:144-145`). The editor's own keys are read on its content, which the listener does not reach, and the page's keys at `apps/desktop/src/renderer/renderer.ts:780-785` read no arrow. So no key a person uses in the editor is taken; read.

The send-and-edit case of acceptance row 11, and every other case of `test/daemon-line-comments.test.ts`, `test/comment-stages.test.ts` and `test/view-line-comments.test.ts`, passed in this round's run; executed.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` still holds the daemon's run of a chain's steps: the lines this work added dispatch the step `comments` to `comment-stages.ts` and add it to the steps a request's hold waits, and the fix range did not change it.

One subject: `apps/desktop/src/daemon/daemon.ts` still holds the root that builds and wires the subjects: the merge set the store and the subject of the line comments beside #63's `HandGitSubject` in one constructor and one handler table, at 990 lines under the limit of 1,000.

One subject: `apps/desktop/src/renderer/index.html` still holds the window's page and its style: this work's 25 lines are the line comments' style in the Changes tab's block, beside the merge's rules of #63's commit bar; finding 1 changes two of them.

One subject: `apps/desktop/src/renderer/renderer.ts` still holds the window's dispatch of the daemon's messages and the page's keys: this work's 9 lines route the three server messages, a refusal and the comment key to `./line-comments`, beside #63's routes.

One subject: `apps/desktop/test/role-bundle.test.ts` still holds the cases of the role bundle's texts: this work's lines pin the row `comments` of *The loop*, and the fix range did not change it.

One subject: `apps/desktop/test/screenshots-views.ts` still holds how the screenshot run brings each view to the front: this work's views `comment` and `comments`, their `leave` and `toChanges` stand beside #63's `staging` and `staged`.

The hand-back of the merge in `trail/phases/phase-3.md:60` says Tab passes every drawn line's control, and `:64` says that no longer holds at HEAD. Phase records are read by no later step, so the pair is no finding.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Three comments on two files reach a real crafter in one prompt, and a real Claude Code pane's session runs the step `comments` | `agentory/threads/1796457118-a-person-cannot-send-line-comments-as-one-message/frame/questions.md` Q1 | the owner |
| Whether a screen reader speaks a control of the gutter, now at `tabindex="-1"` but the stop's; the round read Chromium's accessibility tree only | `apps/desktop/src/renderer/diff-editor.ts:141` | a person with a screen reader |
| The screenshot run at this head; the round opened two of the six shots the merge took again and ran no screenshot run | `agentory/threads/1796457118-a-person-cannot-send-line-comments-as-one-message/screenshots/` | the orchestrator, in its runs on the real path after the rounds |
| The whole suite, the typecheck and the broad gate over this head, which the build labels `unverified` | `agentory/threads/1796457118-a-person-cannot-send-line-comments-as-one-message/gaps.md` `## Not verified` | the orchestrator, at the head the inspection reads |
| Where Tab goes from the page once the keyboard fell from a removed control (finding 2); Chromium's start of the next Tab was not read | `apps/desktop/src/renderer/diff-editor.ts:222-240` | the fix pass, whose fix gives the keyboard back before a Tab |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 caffeinate -s -i pnpm --filter @owlery/desktop run test test/hand-git-view.test.ts test/line-comments-view.test.ts test/test_tmp_round2.test.ts test/daemon-line-comments.test.ts test/comment-stages.test.ts test/view-line-comments.test.ts`, in the round's clone at 71268a61 | 37 passed and 2 failed. `line-comments-view.test.ts:403` failed with "expected [ '3' ] to deeply equal [ '4' ]". The probe failed in its part C on a selector of a line scrolled away, and was run again below. |
| `OWLERY_BACKGROUND=1 caffeinate -s -i pnpm --filter @owlery/desktop run test test/test_tmp_round2.test.ts`, the probe made from `line-comments-view.test.ts`'s start, in the clone | Passed. A: after the send's refusal over an untracked file, `document.elementFromPoint` at the centre and the right edge of the commit bar's field, "Commit" and "Push" gave `line-comments-said failed` at all six points. B: from line 1's control of a file of four hundred lines, 150 presses of ArrowDown two frames apart kept the keyboard on each line's control to line 72, and on the page itself from the 71st press. C: Enter on line 10's control put the keyboard in the field; one Shift with Tab brought it to line 10's control; Shift with ArrowDown gave "A comment on 2 lines" with the keyboard in the field, and a second gave the same. |
| `OWLERY_BACKGROUND=1 caffeinate -s -i pnpm --filter @owlery/desktop run test test/line-comments-view.test.ts`, twice, in the clone | 4 of 4 passed both times. |
| The same runner over `test/line-comments-view.test.ts -t "keeps the gutter's one stop"`, three times | Each failed at its first line, which needs the Changes tab an earlier case opens; these runs read nothing of the stop and are counted nowhere above. |
| `OWLERY_BACKGROUND=1 caffeinate -s -i pnpm --filter @owlery/desktop run test test/test_tmp_round2_send.test.ts -t "probe round 2"`, a case added to a copy of `daemon-line-comments.test.ts` in the clone, holding the send's `git ls-tree` of `trail/comments/` and starting the chain during the hold | Passed as a probe. The chain was stored `running` before the release; the send answered `lineCommentsSent`, batch 1, `started: "The chain of work item 1 is already running."`; the head's subject was "chore: record the person's line comments, batch 1"; the chain's stages were `round` 1, `working`. |
| The same runner over `test/daemon-line-comments.test.ts`, with `if (gone !== null) return gone;` at `daemon-line-comments.ts:352` made never to return; `git hash-object` `4fd5c76f` before and after the restore | 1 failed of 14: the archived work item's case received the sentence of no records. |
| The same runner over `test/comment-stages.test.ts`, with `step.is === "comments" ||` taken out of `daemon-chain-run.ts:337`; `git hash-object` `6353bf8b` before and after the restore | 1 failed of 3: the case of the request's hold. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` and `node scripts/file-sizes.mjs`, in the worktree | The notice named six files, each judged under `## Confirmations`; the check printed nothing and exited 0. |
