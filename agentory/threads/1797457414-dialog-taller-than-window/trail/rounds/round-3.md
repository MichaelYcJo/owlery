# Review round 3: 1797457414-dialog-taller-than-window

```iadd
target: 5eea25265, fixes 9ebe17414..7c9d8df3d
```

This is a verifying round. It read the record of round 2 first, then issue #1377 with `gh issue view`, `routing.md`, and the diff of fix pass 2, `9ebe17414..7c9d8df3d`, with the code that diff calls. It opened the frame and the other records at `5eea25265` only after that. The fix pass's commits are `f40dc6f35` and `7c9d8df3d`. `c5b16e4d2` and `5eea25265` touch the work item's records alone.

What the round carried from round 2 and the fix pass, and did not establish again: the fix pass's `seen red` runs and mutation runs, read as claims in the close blocks of round 2. The round did not carry the list of the writers of each refusal. It listed them again from the page and the renderer's modules (the evidence line of finding 1). It re-ran round 2's probe of row 1, written again from that row (*Probes*, row 2).

The orchestrator asked three questions. First, a refusal that a press writes after the press's task, as an awaited answer of the daemon writes one. It comes into sight, as `## Confirmations` says. Second, the four dialogs with no form, `update-dialog`, `hidden-dialog`, `discard-edit-dialog` and `close-pane-dialog`. None of them holds a refusal, as `## Confirmations` says. Third, a write during a press by another refusal of the same dialog. Such a write scrolls where it should not, and finding 1 holds it.

The round's probes ran in the branch worktree as one file, `apps/desktop/test/test_tmp_press_draw.test.ts`, of the layer `app`. The file was removed after its run.

## Findings

### 1. A press of a dialog's form that draws the dialog again, or a draw the window held over the press, scrolls the dialog to another of its refusals that holds the same words

```iadd
severity: must
kind: promise not shown
location: `apps/desktop/src/renderer/dialog.ts:72-108`, `apps/desktop/src/renderer/release-dialog.ts:80`, `apps/desktop/src/renderer/release-dialog.ts:288-298`, `apps/desktop/src/renderer/adoptions.ts:172-180`, `apps/desktop/src/renderer/adoptions.ts:349-354`, `apps/desktop/src/renderer/press.ts:86`, `apps/desktop/test/dialog-foot.test.ts:138-193`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_press_draw.test.ts` in `apps/desktop` (*Probes*, row 1); executed `grep -n 'role="alert"' apps/desktop/src/renderer/index.html` and each id searched under `apps/desktop/src/renderer`; read `apps/desktop/src/renderer/press.ts:35-70`, `:86-108`, `apps/desktop/src/renderer/renderer.ts:351-374`, `apps/desktop/src/renderer/view/adoptions.ts:219-251`
reopens: round-2#1
recurs: round-2#1
```

Why it matters: the close of round 2's finding 1 does not hold for two paths, so a draw still scrolls a dialog the person scrolled. A press is a submit of a dialog's form. The watch reads a press as any write into any refusal of the pressed dialog until a timer's task runs (`dialog.ts:89-97`, `:104`). A refusal is an element `[role="alert"]` of a dialog. Two kinds of draw write such a refusal again in its own words inside that span, and each brings that refusal into sight.

The first is a draw that the press itself runs. The release dialog's submit listener asks the daemon and then calls `showRelease` (`release-dialog.ts:297-298`). `showRelease` writes `#release-notice` again at `:80`. The notice is the daemon's sentence about a `releases.json` it could not read, and it stands at the top of the dialog. Its foot holds "Open the release". So a person who scrolled down to the release's fields and pressed "Open the release" sees the dialog jump to the notice they already read. The dialog stays there until the daemon answers. In the probe of row 1 the release dialog stood in a window 480 points high, scrolled to its end at 165.5. A draw outside a press left it at 165.5, so round 2's path holds. A press whose listener draws the notice again scrolled it to 36, with the notice in the box. The adoptions dialog does the same: its form's submit, the press of "List" or of Return in the address field, calls `askListing` (`adoptions.ts:349-354`), which calls `showAdoptions` (`:180`). `showAdoptions` writes `#adoptions-search-refused` again where the lists changed, and `#adoptions-mark-refused` at every draw. The first holds words after a refused search, and always against a daemon of an earlier build (`view/adoptions.ts:220`). The second holds words after a refused setting of the mark. That path was read, not run.

The second is a draw the window held over the press. While the mouse's main button is down, a draw of the daemon's lists waits. It runs in a task the release of the button schedules with `setTimeout` (`press.ts:86`, `:54-61`). The release comes before the click, and the click submits the form. So the held draw's timer is scheduled before the watch's timer and runs first, while the watch still reads a press. `drawLists` draws the records, adoptions and release dialogs then (`renderer.ts:371-374`). So any message of the daemon that arrives during a mouse press of one of those dialogs' submit buttons puts a scroll to its standing refusals in the task right after the press. While agents run, the daemon sends an `inbox` at each change. The probe of row 1 set such a timer before the press, and the dialog scrolled from 165.5 to 36.

The frame beside the fix: *Scope* item 1, as the fourth correction row of `frame/plan.md` *Judgments of the run* has it, says "a draw that writes the words a refusal already holds moves no scroll". It also says a refusal comes into sight where it takes "words written in the task of a press that submits the refusal's dialog". The fix reads the second clause for every refusal of the dialog, and for every task until its timer runs. The defect came from reading the press by its dialog and not by the refusal the press answers in. The close's `answer:` lists what the replaced lines handled. Its list lacks two kinds of write the new code decides: a write of the same words by a draw the press runs, and a write by a task that runs between the press and the timer's task. No case holds either. The case of `dialog-foot.test.ts:138-193` writes its refusal again with no press, so it passes with the defect.

The fix replaces the press's timer. A press resets the words held of one refusal: the refusal that stands last in the submitted form, just above its foot. Every dialog's form holds its own refusal there (`release-error`, `adoptions-error`, `records-error`, `machine-error` and each form's single refusal), and no draw writes it. What the replaced lines handle, and what the snippet keeps:

- new words in a refusal scroll to it: kept;
- a write of no words moves nothing: kept;
- the same words written outside a press move nothing: kept, as the first step of the Machine case and round 2's probe hold;
- the same words written into the form's own refusal by its press scroll to it, as a second Save on one value does: kept, since the press resets that refusal's held words before the form's listener writes;
- the same words written into another refusal of the dialog during the press, or by a task before the timer: dropped, which is the defect;
- a refusal written after the press's task by the daemon's answer: kept through the first item, since every such writer clears the refusal in the press (`## Confirmations`).

A refusal of a closed or hidden dialog has no box, and the engine scrolls nothing for it, as before.

```ts
// apps/desktop/src/renderer/dialog.ts, in place of the doc comment and the body of `refusalsInSight` (lines 72-108)
/**
 * Brings a dialog's refusal into sight above the dialog's foot where the
 * dialog stands scrolled away from it, as at a Save pressed at the top of a
 * dialog taller than the window, so the person reads why the dialog stayed
 * open (issue #1377; docs/design.md, the row "A dialog"). It watches the words
 * put into each refusal of a dialog, whoever writes them, and scrolls where a
 * refusal takes words it did not hold. A press that submits a dialog's form
 * shows the form's own refusal again, the one that stands last in the form
 * above its foot, even in the words it held, as a Save pressed twice on one
 * value writes them. Every other write of the words a refusal already holds
 * moves no scroll the person made: a draw of the daemon's lists, a draw at a
 * key, a draw the press itself runs, as the release dialog draws its notice
 * after it asks, and a draw the window held while the mouse was down. A
 * refusal taken away moves nothing, and one of a closed or hidden dialog has
 * no box, so the engine scrolls nothing for it. The page's start calls it once.
 */
export function refusalsInSight(): void {
  const held = new Map<Element, string | null>();
  // The listener runs in the capture phase, before the form's own listener writes its refusal.
  document.addEventListener(
    "submit",
    (event) => {
      const form = event.target;
      if (!(form instanceof HTMLFormElement) || form.closest("dialog") === null) return;
      const refusals = form.querySelectorAll('[role="alert"]');
      const own = refusals.item(refusals.length - 1);
      if (own !== null) held.set(own, "");
    },
    true,
  );
  for (const refusal of document.querySelectorAll<HTMLElement>('dialog [role="alert"]')) {
    held.set(refusal, refusal.textContent);
    new MutationObserver(() => {
      const words = refusal.textContent;
      if (words !== "" && words !== held.get(refusal)) refusal.scrollIntoView({ block: "nearest" });
      held.set(refusal, words);
    }).observe(refusal, { childList: true });
  }
}

// apps/desktop/test/dialog-foot.test.ts, in place of the case opening "leaves the field a person scrolled to in sight" (lines 138-193, finding 2),
// and of the file's head comment's last sentence ("Last, a refusal a draw writes again ..."), which then says: "Last, a press of a dialog's
// form, and a draw the window held over it, that write another refusal of the dialog again in the words it holds leave the release dialog
// where the person scrolled it."
it("moves no scroll the person made where a press of a dialog's form, or a draw the window held over the press, writes another refusal of the dialog again in the words it holds, as the release dialog draws its notice after the press of \"Open the release\" (#1377)", async () => {
  try {
    // A window under the release dialog's height with none of its daemon's data: 613 points high in the probe of round 3.
    await windowOf(480);
    const shown = await app.evaluate<{ scrolls: boolean; end: number; inPress: number; held: number }>(`(async () => {
      const dialog = document.getElementById("release-dialog");
      const form = document.getElementById("release-form");
      const submit = document.getElementById("release-submit");
      const notice = document.getElementById("release-notice");
      // The notice written as showRelease writes it, in the words it holds at each draw.
      const say = () => {
        notice.textContent = "The daemon could not read releases.json.";
        notice.hidden = false;
      };
      dialog.showModal();
      say();
      await ${FRAMES_PAST};
      const scrolls = dialog.scrollHeight > dialog.clientHeight;
      dialog.scrollTop = dialog.scrollHeight;
      await ${FRAMES_PAST};
      const end = dialog.scrollTop;
      // The press's own listener draws the dialog after it asks, as the release form's listener does. With no repository here the form's own listener returns before it asks.
      const drawInPress = (event) => {
        event.preventDefault();
        say();
      };
      form.addEventListener("submit", drawInPress);
      form.requestSubmit(submit);
      await ${FRAMES_PAST};
      const inPress = dialog.scrollTop;
      form.removeEventListener("submit", drawInPress);
      // A draw the window held while the mouse was down runs in a task the release scheduled before the click that submits (./press, holdDraws).
      const stop = (event) => event.preventDefault();
      form.addEventListener("submit", stop);
      setTimeout(say);
      form.requestSubmit(submit);
      await ${FRAMES_PAST};
      const held = dialog.scrollTop;
      form.removeEventListener("submit", stop);
      dialog.close();
      notice.textContent = "";
      notice.hidden = true;
      return { scrolls, end, inPress, held };
    })()`);
    expect(shown.scrolls).toBe(true);
    expect([shown.inPress, shown.held]).toEqual([shown.end, shown.end]);
  } finally {
    await app.evaluateMain(`${WINDOW}.setContentSize(${String(WINDOW_SIZE.width)}, ${String(WINDOW_SIZE.height)})`);
    await app.until(`innerWidth === ${String(WINDOW_SIZE.width)} && innerHeight === ${String(WINDOW_SIZE.height)}`, "the window at the app's own size");
  }
});
// `SHORT_HEIGHT` and its comment go with the old case where no other case reads them.
```

The snippet has no precondition at an OS boundary. It assumes two things. Each form of a dialog holds its own refusal as its last `[role="alert"]`, which `grep -n 'role="alert"' apps/desktop/src/renderer/index.html` against the forms' lines shows today. No draw writes that refusal. The Machine case of `apps/desktop/test/machine-dialog.test.ts:168-199` holds the second Save and the writes outside a press as it stands. The fix pass's mutation claims of round 2 name the timer and the dialog of the press, so they change with the snippet. The fix pass owes these other statements of the rule. One is *Scope* item 1 of `frame/design.md`, as the fourth correction row of `frame/plan.md` *Judgments of the run* has it, at its words "or words written in the task of a press that submits the refusal's dialog"; it reaches the orchestrator as a correction row. `git grep -n -F 'task of a press' -- apps docs agentory/threads/1797457414-dialog-taller-than-window` printed that sentence and the row. It also printed round 2's close, a record no later step acts on. It did not print the doc comment of `dialog.ts:79`, where the words wrap across lines, so the search is a sample under contract rules 12 and 19. `docs/design.md` and `docs/design.ko.md`, the row "A dialog", hold as they stand. The list of draws that write a refusal of the pressed dialog again is a sample as well. It was built from each writer of each refusal id, and a writer reached through another name escapes it. The snippet decides by the refusal and not by its writer, so the fix does not rest on the list.

### 2. The new case of the records dialog holds the same fact as the step the Machine case already holds

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/dialog-foot.test.ts:138-193`
evidence: read `apps/desktop/test/dialog-foot.test.ts:138-193`, `apps/desktop/test/machine-dialog.test.ts:168-199`, `apps/desktop/src/renderer/dialog.ts:98-107`; executed `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0`, which printed no `paired` line for the two
```

Why it matters: both cases of fix pass 2 cover `refusalsInSight`. The case of `dialog-foot.test.ts:138-193` writes `#records-blocked` in words it holds, with no press, and holds that the dialog's scroll did not move. The step of the Machine case at `machine-dialog.test.ts:186` writes `#machine-error` in words it holds, with no press, and holds the same. The watch decides by the refusal's words and by the press, and not by the dialog, the refusal's place or its `hidden` attribute. So the two cases fail and pass on the same breaks. The fix pass's mutation run reports both red under the same mutants, the condition made `true` and `held = words` taken out. No mutant it names is red under the records case alone. The case covers nothing the Machine case does not cover, so the suite runs it for nothing.

```ts
// apps/desktop/test/dialog-foot.test.ts: the case opening "leaves the field a person scrolled to in sight" (lines 138-193) gives its place to
// the case of finding 1, which holds a press's draw and a draw the window held over a press, neither of which the Machine case holds. Where
// finding 1 is not fixed, the case and `SHORT_HEIGHT` go, and the head comment's last sentence goes with them.
```

```iadd
verdict: deferred #1406
answer: Round 3's finding 1 is the third finding of the chain round-1#1, round-2#1, round-3#1, so by CLAUDE.md *Review* each fix pass from this round takes the open `must` findings alone, and this `should` is filed as #1406 with the round's proposal named there.
location: `apps/desktop/test/dialog-foot.test.ts`
```

## Confirmations

```iadd
confirms: round-2#2
```
What holds: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0` prints "apps/desktop/src/renderer/renderer.ts: 899 lines, past the guide of 800, and 898 at the merge base with origin/release/v0.10.0." The one line the work item adds there is the call `refusalsInSight();` at the page's start, at `renderer.ts:897`, with the name added to the import from `./dialog` at `:77`. The logic stands in `apps/desktop/src/renderer/dialog.ts:87-108`, whose head comment names the subject. Executed and read. No other logic of the refusal's subject stayed in `renderer.ts`: `git diff 9ebe17414..7c9d8df3d -- apps/desktop/src/renderer/renderer.ts` shows the six lines going and the call coming. Executed.

One subject: `apps/desktop/src/renderer/renderer.ts` still holds the window's connection, its screens, its keys, the table of the daemon's messages and the wiring of its parts, and the one line the work item adds is a call that wires `dialog.ts`'s watch at the page's start.

What matched: a refusal that a press writes after the press's task comes into sight. Every writer that writes a press's refusal after an awaited answer of the daemon, or after a call of the main process, clears it during the press first. These are `ask` at `apps/desktop/src/renderer/dialog.ts:52`, `rename` at `work-item-dialogs.ts:105`, `askAccounts` at `accounts.ts:29`, `sendAccountChange` and `sendPaneName` at `tabs.ts:94` and `:143`, `endDaemon` at `removal.ts:457`, the Settings dialog's Save at `app-settings.ts:343` and the creation at `form.ts:395`. So the answer's words differ from the words held, and the watch scrolls to them. The list came from each id of `grep -n 'role="alert"' apps/desktop/src/renderer/index.html` searched under `apps/desktop/src/renderer`, and then from the name each id is bound to. It is a sample under contract rule 12, since a writer reached through another name escapes it. Executed and read.

What matched: the four dialogs with no form hold no refusal, so no press of theirs needs the watch. `grep -n 'role="alert"'` and `grep -n '<dialog\|</dialog>\|<form\|</form>'` over `apps/desktop/src/renderer/index.html` put no refusal between lines 1634 and 1644 (`update-dialog`), 1662 and 1668 (`hidden-dialog`), or 1934 and 1947 (`discard-edit-dialog`, `close-pane-dialog`). Every other refusal of a dialog stands in a form. The page calls no `submit()` or `requestSubmit` (`grep -rn` under `apps/desktop/src/renderer`), so every press a form takes reaches the document's `submit` listener. Executed.

What matched: round 2's finding 1 holds on its own path. A draw outside a press that writes a refusal in its own words leaves the scroll where the person put it. Round 2's probe of row 1, written again (*Probes*, row 2), left the records dialog at 549 with the gate field inside the dialog's box and the keyboard on it. The release dialog's draw outside a press left it at 165.5 (*Probes*, row 1). Executed. Finding 1 holds where that close does not hold.

What matched: the fix diff changes no foot of a dialog, and no file the issue's first and third *Done when* items read: `git diff --stat 9ebe17414..7c9d8df3d` names `dialog.ts`, `renderer.ts` and the two test files alone. Executed.

What matched: the seams the fix diff touches are the watch with each writer of a refusal, and the page's start with the watch. The fix pass broke the second, with the call made `void refusalsInSight;` red under `test/machine-dialog.test.ts`, read as a claim. The round broke the first by its probe, at the writers no case reaches: a draw the press runs, and a draw the window held over the press. No case failed on them, and finding 1 names the case they lack. Executed and read.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` printed one line, `gated apps/desktop/test/dialog-foot.test.ts:35`. The case stands as gated: every file of the layer `app` runs the built app, which runs on macOS alone, and `machine-dialog.test.ts` is gated the same way. Executed.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the typecheck and the broad gate at the target. The round ran its probes alone, and the fix pass hands over the suite as `unverified` for the broad run | `apps/desktop` | the orchestrator |
| A message of the daemon that arrives during a real mouse press of the release, records or adoptions dialog's submit. The probe scheduled the held draw's timer by hand. The order of the two timers was read from `apps/desktop/src/renderer/press.ts:54-61` and `:86` | `apps/desktop/src/renderer/press.ts` | the fix pass, with finding 1's case |
| The adoptions dialog's press of "List" under finding 1. Its draw was read, and the probe ran the release dialog alone | `apps/desktop/src/renderer/adoptions.ts:172-180` | the fix pass, with finding 1's case |

## Probes

| Command | Result |
|---|---|
| In `<root>/apps/desktop`, with the session's variables stripped: `node scripts/test-in-electron.mjs test/test_tmp_press_draw.test.ts`. Its first part opens `#release-dialog` with `showModal` in a window 1230 by 480 points and writes `#release-notice` as `say` of `release-dialog.ts` does. It scrolls the dialog to its end and writes the same words outside a press. It then presses with `requestSubmit` on "Open the release", under a submit listener that writes the notice again, as `showRelease` does after the press asks. Last, it scrolls to the end again, schedules the same write with `setTimeout`, and presses with no write in the press, as a held draw runs after a mouse press | exit 0, 1 case ran. The dialog 613 high in a box of 448. At its end, `scrollTop` 165.5 with the notice out of the box. After the write outside a press, 165.5. After the press that draws, 36, with the notice in the box. At the end again, 165.5. After the press with the write scheduled before it, 36 |
| The second part of the same file, round 2's row 1 written again: `#records-dialog` with four file sections of 40 lines each, in a window 1230 by 560 points. It writes `#records-blocked`, puts the keyboard in `#records-gate`, scrolls it into sight and writes the same words again | `scrollTop` 549 before and after. The gate at 421.9 to 449.9 before and after, inside the dialog's 16 to 544, and the keyboard on `records-gate` |
