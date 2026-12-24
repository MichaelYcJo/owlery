# Review round 1: 1798136109-a-press-on-a-finding-keeps-its-click

```aicd
target: 8159e7c76 against origin/release/next
```

## Findings

### 1. While a person drags the scroll bar of the "Changes" tab, every file they scroll to says that it is read, and no line shows until they let go

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/renderer/draws.ts:11`, `apps/desktop/src/renderer/diff-view.ts:473`, `apps/desktop/src/renderer/press.ts:35`, `apps/desktop/test/held-answers.test.ts`, `docs/architecture.md:814`, `docs/architecture.ko.md:814`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_scroll.test.ts` in a clone, at the target, with `apps/desktop/src/renderer` of `3999eb7bb`, and with the fix below, the last beside `test/held-answers.test.ts`
```

Why it matters: the tab reads a file's lines only as the file comes within 400 px of the screen (`diff-view.ts`, `NEAR_SCREEN` and `watching`), and it lets them go as the file leaves. Until this change each answer was drawn as it came, so a person who dragged the scroll bar through a long diff read the files on the way. A drag of the scroll bar begins with a `pointerdown` of the main button on `#changes`, so the hold now takes it for a press, and `takeHeld` keeps the lines of every file until the release. A drag of a selection that scrolls the tab has the same end: the person cannot see the lines they mean to select.

The probe opened 30 changed files, dragged the scroll bar to `file-07.txt`, and held the button for 2 s. At the target the two files on the screen held "file-reading" and no line; with the base's renderer both held their lines. The same happened for a selection held while the wheel scrolled. The probe gave the scroll bar a width through a style, as macOS shows it where scroll bars always stand; the release then reached the page and drew the lines.

Neither gesture is a click that a draw could take, so nothing is gained by the wait. The frame did not foresee this: `frame/plan.md` *Alternatives considered*, first row, names an older tab as the cost of a long press, and not an empty one. The fix below ends the hold once the tab scrolls under the press. It replaces no mechanism: a press under which nothing scrolls is held as before. With it the probe showed the lines in both gestures, and all 12 cases of `held-answers.test.ts` passed.

The fix pass owes these places too:

- `apps/desktop/src/renderer/press.ts:35`, the comment of `release`, which lists what ends a press.
- A case in `apps/desktop/test/held-answers.test.ts` with more changed files than fit near the screen: press on `#changes .changes-says`, scroll the tab to a file whose lines are not drawn, and wait for its lines before the release. It is red at the target.
- The two items of `## Rule changes` in `frame/design.md`, which the orchestrator rewrites with the documents.
- The `check:` line of the rule in both editions, which names no case that holds the rule's new sentences. `apps/desktop/test/held-answers.test.ts` belongs on it.

```ts
// apps/desktop/src/renderer/draws.ts, after `export const draws = holdDraws(window);`

// A press under which the Changes tab scrolls, a drag of its scroll bar or of a selection, is no click any more, and the files that come near the screen need their lines while it lasts. A scroll does not bubble, so it is read in the capture phase.
window.addEventListener("scroll", (event) => event.target instanceof Element && event.target.id === "changes" && draws.release(), true);

// apps/desktop/src/renderer/press.ts, the comment of `release`
/** The press ended, by a release, a cancel, a scroll of the Changes tab under it (./draws), or `BLUR_HOLD_MS` after the window lost the focus. Each draw kept during it runs once, in a later task. */

// docs/architecture.md, after "and a cancelled press ends it as a release does."
// A press under which the Changes tab scrolls, as a drag of its scroll bar or of a selection does, ends it at once, since the tab reads the files that come near the screen meanwhile (#1971).

// docs/architecture.ko.md, after "누름이 취소되어도 뗀 것과 같이 끝납니다."
// 스크롤 막대를 끌거나 글을 끌어 선택할 때처럼 누른 채 Changes 탭이 스크롤되면 기다림이 바로 끝납니다. 화면에 가까워진 파일을 탭이 그사이 읽어 그리기 때문입니다(#1971).
```

```aicd
verdict: fixed 5b23bff7d
answer: The hold of the Changes tab's answers (`draws.ts`, `tabDraws`) ends once the tab scrolls under a press that began in it on no control, so a drag of the scroll bar or of a selection shows the files it reaches. The listener the finding gives was not taken: it ends every press, and a press on "Open file" under which the page scrolled the tab lost its button to an answer. What was pressed tells the two apart, since a scroll does not say who made it. The lists, a started pane and the dialogs stay held during a drag. The case of `held-answers.test.ts` opening "draws the lines of the files a drag reaches" and the case of `press.test.ts` opening "ends a press at a scroll" hold it, with six mutants, all red. The tab's list of files is the one part of the window that asks the daemon for lines as the person scrolls. The comments of `press.ts` and `diff-view.ts`, both editions of the rule with their `check:` lines, `## Rule changes`, *Scope* item 1 and the changelog follow the fix.
```

## Confirmations

What matched: whether the change does what the issue asks. What takes the click is named: the tab drew the finding, its button with it, at each of the finding's own answers. Each answer and each refusal now goes through `finding-view.ts#takeHeld`, and `showFinding` draws nothing where none of them came. This round listed the calls of `showView`, `openView`, `opened(` and `showModal` under `apps/desktop/src/renderer` against every handler of `renderer.ts`, and found no other message of the daemon that replaces, hides or covers the finding's button during a press.

What matched: whether what worked before still works, but for finding 1. With no press and no menu each hold runs its draw within the same call (`press.ts#holdMenus`), so an answer is drawn as before. A pane that waits to come in front loses no output, since a pane that comes onto the stage is asked for its replay.

What matched: whether a held answer can keep the app from quitting. It cannot. The page has no `beforeunload` listener, `main.ts` waits for no answer of the page at `before-quit`, and the timers of a hold end with the page. "Quit Owlery Completely…" waits for the hand-over of an unsaved edit alone, whose answer passes no hold and whose wait has a bound (`file-edit.ts#handedOverBeforeEnd`). So the one failed run of `unsaved-edit-kept` does not come from an answer that this change holds.

What matched: whether an answer can stay held where no release comes. A release outside the window and one over a dialog that opened meanwhile reach the window's own listeners, which read them in the capture phase. A press that turns into a drag ends in a `pointercancel`. Where the window loses its focus, the hold ends 10 s later at the latest. A release that the page missed otherwise ends at the next `pointermove`, whose `buttons` no longer hold the main button. An open menu is asked for again every 100 ms, and one whose element left the page or lost its box no longer matches `select:open`. All of this stood before the change and is now used by more answers.

What matched: whether the tests protect the change. Each hold and each judgment at the release that the diff adds has a break in `trail/phases/phase-1.md` that replaces that very line and runs the file that drives both sides, so this round broke none again. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line.

One subject: `apps/desktop/src/renderer/renderer.ts` it holds the window's root alone, the screen in front and the handler of each message of the daemon, and the lines the change adds are the hold of two such handlers.

## Nits

| What differs | Location |
|---|---|
| *Scope* item 1 lists the tab's requests and leaves out "New inspection" and "First inspection" of the commit bar, whose answer the build holds as well | `agentory/threads/1798136109-a-press-on-a-finding-keeps-its-click/frame/design.md` *Scope* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| What kept the app's process 30 s after a quit in one run of three. The harness records that an app started in the background got almost no processor time in such a wait on a loaded machine (#444), which may be the cause here too | `apps/desktop/test/unsaved-edit-kept.test.ts`, `apps/desktop/test/built-app.ts`, `APP_END_MS` | the orchestrator, at the broad run, which runs the file again |
| The whole suite and the repository's lint, which are `unverified` | `gaps.md`, row 1 | the orchestrator, at the broad run |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_scroll.test.ts`, at the target. The file made a work item with 30 changed files of 60 lines, opened the source of the changes not staged, gave `#changes::-webkit-scrollbar` a width of 14 px, pressed on the bar, moved 200 px down and held for 2 s; then pressed in a line, moved, sent a wheel of 5,000 px and held for 2 s | While held: the files on the screen (`file-07.txt` and `file-08.txt`, then `file-10.txt`) had no line drawn and said that they are read. After each release their lines stood |
| The same, with `apps/desktop/src/renderer` as `3999eb7bb` holds it | While held: every file on the screen had its lines |
| The same beside `test/held-answers.test.ts`, at the target with the listener of finding 1 in `draws.ts` | While held: every file on the screen had its lines. The 12 cases of `held-answers.test.ts` passed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | One line: `renderer.ts`, 963 lines, past the guide of 800, and 959 at the merge base |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | No line |
