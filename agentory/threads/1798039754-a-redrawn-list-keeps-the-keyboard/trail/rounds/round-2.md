# Review round 2: 1798039754-a-redrawn-list-keeps-the-keyboard

```aicd
target: 797e76d29, fixes d7d32d1d2..797e76d29
```

`T/` in this record stands for `agentory/threads/1798039754-a-redrawn-list-keeps-the-keyboard/`.

## Findings

### 1. A refused "Continue with this setup" can stay switched off after a held mouse button, where the base switched it on again

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/release-dialog.ts:499`
evidence: executed `node scripts/test-in-electron.mjs test/release-dialog.test.ts`
```

Why it matters: a draw switches the row's button off while the daemon has the press (`release-dialog.ts:135`). A refusal of the press then writes its sentence and switches on the dialog's own "Open the release" alone (`apps/desktop/src/renderer/dialog.ts`, `answered`). The row's button waits for the next draw. That much is true at the base too.

This work makes it show in one more case. The refusal now waits for the release of a held mouse button, behind the draws asked for before it. Where the daemon's lists arrive during the hold and the refusal after them, the lists are drawn first, with the button still off, and the refusal draws nothing. At the base the refusal was taken at once, and the draw of the lists at the release switched the button on.

A probe held the button on the dialog's heading, had the lists read again, sent the press under a type the daemon does not know, and let go. The row's button was enabled at the base's source and disabled at the target. The case is narrow, and one draw repairs it together with the older one:

```ts
  hold.draw(() => {
    // The refusal of a press is the dialog's error's to show, and the status line's where the dialog closed since, with the window's own sentence where the daemon does not know the press.
    const said = refusalSays(refusal);
    if (takeRefusal(refusal) || !pressed) return;
    // The row's press was drawn off while the daemon had it, so the dialog is drawn again with its refusal.
    if (answered(requestId, said)) showRelease();
    else tell(said);
  });
```

In `apps/desktop/test/release-dialog.test.ts:169`, the comment "The refusal draws no row", the refresh and the wait after it become:

```ts
    // The refusal draws the row again, so the press is on without a wait for the daemon's next lists.
    expect(await value(`document.querySelector("#release-releases li button").disabled`)).toBe(false);
```

In a clone that file and `draft-releases-view.test.ts` passed with both changes, and failed with the new draw taken out.

```aicd
verdict: fixed 81a50f3d7
answer: the refusal of a press draws the dialog again, in the round's words, and the case holds the row's button on at once
```

### 2. The pull request's text says that no other button ever takes the keyboard, and the summary's main button does

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798039754-a-redrawn-list-keeps-the-keyboard/pr.md:3`
evidence: read `agentory/threads/1798039754-a-redrawn-list-keeps-the-keyboard/pr.md:1`, `apps/desktop/src/renderer/summary.ts:56`, `apps/desktop/src/renderer/renderer.ts:262`
```

Why it matters: a person who merges by this text reads four sentences that do not hold in every case.

- "Where that button is gone, no other takes its place, so Enter never presses what the person did not choose." The summary's main button takes the keyboard, and Enter presses it. "Close" of the settle's dialog and the usage panel take it too. In the inbox and the history, Enter then opens the selected line. K4 of the frame and `changelog.md` say all of this.
- "since Enter opens that one already". On the archived screen Enter opens nothing (finding 3).
- "Each redraw replaced the line or button … The next Enter or F10 then did nothing, or in the inbox opened the selected line". The history did the same, F10 opened the menu of the selected line, and some places gave the keyboard back already (#350, #1842).
- "an answer that arrives while the mouse button is down is shown after the click". The refusal of an answer the dialog does not wait for is shown at once, and the wait ends after ten seconds where another window comes in front.

In the first paragraph, from "Each redraw" to "had chosen.":

```markdown
Each redraw replaced the line or button a person had moved to with the keyboard, and in most places the new one did not get the keyboard back. The next Enter or F10 then did nothing, or acted on the line the list had selected and not on the one the person had chosen.
```

In the second paragraph, from "Where that button is gone" to its end:

```markdown
Where that button is gone, no other button takes its place, except the main button of the summary and "Close" in the dialog that settles a repository's records. The usage panel keeps the keyboard itself, so Escape still closes it. Where a line of a list of work items is gone, the line selected in its place takes the keyboard, since the list's keys already act on that one.
```

The fourth paragraph:

```markdown
In "Open a release" an answer the dialog waits for that arrives while the mouse button is down is shown after the click. Where another window comes in front meanwhile, it is held for ten seconds at most.
```

```aicd
verdict: fixed 81a50f3d7
answer: the pull request's text takes the round's wording
```

### 3. The rule says that Enter already opens the line a list selects, and on the archived screen it opens nothing

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:784`
evidence: read `docs/architecture.md:784`, `docs/architecture.ko.md:784`, `apps/desktop/src/renderer/renderer.ts:269`, `apps/desktop/src/renderer/list.ts:189`
```

Why it matters: the paragraph names the archived screen among the lists it speaks of, and gives "as Enter opens that one already" as the reason why the selected line takes the keyboard. An archived work item has no view: `renderer.ts#onKey` does nothing at Enter there, and a press of the line selects it. The behaviour is right and harmless. The reason is false for one of the three lists. Round 1 read this sentence and missed it.

In `docs/architecture.md:784`, and in its `to:` line in `T/frame/design.md` `## Rule changes`:

```markdown
A list's line is the exception: the line the list selects in its place takes it, since the list's keys already act on that one.
```

In `docs/architecture.ko.md:784`, and in its `to:` line there:

```markdown
목록의 줄만은 다릅니다. 목록이 그 자리에서 대신 고른 줄이 키보드를 받는데, 목록의 키가 이미 그 줄에 작용하기 때문입니다.
```

```aicd
verdict: fixed 81a50f3d7
answer: both editions take the round's wording; the frame's rule items follow from them
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `release-dialog.ts:498` says a refused press in the window's sentence, in the dialog and in the status line. `refusalSays` replaces the daemon's sentence only where the refusal carries `unknown`, and that sentence names the request's type alone, so no detail a person needs went. Every other refusal keeps the daemon's words. The dialog's other refusals (the lists, both plans, the word, "Hand over", the proposal) read `unknown` too, each with its own sentence. The case was red with `refusal.message` put back.

```aicd
confirms: round-1#2
```
What holds: the round's search for the two attributes prints nothing, the wait reads the field's id, and *Removes* names `data-word` and its reader.

```aicd
confirms: round-1#3
```
What holds: the crafter's words are better than the round's. "Where it acts on one of several things, which one" is true of the addresses that name no subject, such as `update`, `show-every` and `open-inbox`. "Each control a draw replaces there" leaves out the menus of a workflow draft, which are moved and not replaced. Both editions, the head of `keyboard.ts` and H2 say the same rule, and each address the renderer writes was read against it.

```aicd
confirms: round-1#4
```
What holds: "the refusal of a request the dialog keeps no wait on" is true of the answer to who merges and of a plan's request that a later one replaced. Both go past `takeReleaseRefusal` to the status line, and the dialog draws nothing for them. Both editions, the head of `release-dialog.ts`, the comment on `takeReleaseRefusal` and K11 agree.

```aicd
confirms: round-1#5
```
What holds: the case was red with one address for the two buttons.

```aicd
confirms: round-1#6
```
What holds: the case was red with the hold of `takeHandOverDone` taken out.

```aicd
confirms: round-1#7
```
What holds: "Mark taken", "Reverse" and "Run setup again" were each red with their address taken out. So were a check's "Stop" with the start of its run taken out, and a session's "Stop" with no address. The two rows of round 1's *Not judged* given to the crafter are answered with them.

What matched: whether the fixes and the merge do what the issues ask. The merge has no resolution of its own. What it brought, the queue of a pane's keys (#1876) and the turn of a base (#1894), touches no place this work draws, and no sentence of this work's records or documents contradicts it. The branch does not change `workflow-edit.test.ts`; the base's version of it, which now gives the keyboard back to the file by a press, passed against this work's file view.

What matched: whether what worked before still works, finding 1 aside.

What matched: whether the tests protect the fixes. Each new assertion was seen red with the unit it watches taken out.

One subject: `apps/desktop/test/work-item-form.test.ts` still holds the cases of the form "New work item" and of the setup it starts; the fixes added six lines, 811 to 817.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` printed that one file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` the one line on `freshFile`, which stands for the reason round 1 gave.

## Nits

| What differs | Location |
|---|---|
| H3 lists "some of K6 and K9 in the files whose worlds hold their place" and then "some of K6, K9 and K11" in four named files, so K6 and K9 are given twice. | `agentory/threads/1798039754-a-redrawn-list-keeps-the-keyboard/frame/design.md` *Data & interfaces* |
| The first paragraph says that F10 did nothing or opened the selected line. F10 opened the menu of the selected line. | `agentory/threads/1798039754-a-redrawn-list-keeps-the-keyboard/changelog.md:3` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at the finished work | `agentory/threads/1798039754-a-redrawn-list-keeps-the-keyboard/gaps.md:7` | the broad run |
| The screenshots, among them the one whose wait changed | `apps/desktop/test/screenshots-release.ts:203` | the orchestrator's screenshot run |

## Probes

Each break and probe ran in a clone of the target, in `apps/desktop`, with `OWLERY_BACKGROUND=1`.

| Command | Result |
|---|---|
| `release-dialog.test.ts`, unbroken, then with `refusal.message` in place of `refusalSays`, with one address for the two buttons, and with the hold of `takeHandOverDone` taken out | passed, then failed three times. A first try gave no verdict, since the machine was loaded and the unbroken file failed |
| `gate-line-view.test.ts`, unbroken, then with the start of the run taken out of a check's "Stop", and with a session's "Stop" given no address | passed, then failed twice |
| `decisions-and-questions.test.ts` and `work-item-form.test.ts`, unbroken, then with the address of "Mark taken", "Reverse" and "Run setup again" taken out one at a time | passed, then failed three times |
| `workflow-edit.test.ts` | passed, 19 cases |
| finding 1's probe in `release-dialog.test.ts`, at the target | the row's button was disabled after the release |
| the same probe over the source of `3703de544` | the row's button was enabled after the release. A first try gave no verdict: the app did not start within 120 s on the loaded machine |
| `release-dialog.test.ts` and `draft-releases-view.test.ts` with finding 1's fix, then with its draw taken out, and with `refusal.message` put back | passed, then failed twice |
| `git grep -n "usage-key\|usageKey\|dataset.word\|data-word" -- apps docs` | nothing |
| `node scripts/documents-check.mjs` | exit 0 |
| `python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/next --root .` | exit 0, with this round named as owed |
