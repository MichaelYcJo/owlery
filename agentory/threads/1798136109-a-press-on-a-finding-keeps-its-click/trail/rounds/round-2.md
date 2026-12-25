# Review round 2: 1798136109-a-press-on-a-finding-keeps-its-click

```aicd
target: 4b7995666, fixes 8159e7c76..4b7995666
```

## Findings

None.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: a drag that scrolls the Changes tab now shows the lines of the files it reaches while the button is held. `apps/desktop/src/renderer/draws.ts`, `tabDraws`, ends its hold where `#changes` itself scrolled, the press began inside it, and what was pressed is no control and stands in none. The scroll bar and a selection moved on by the wheel are held by the case of `apps/desktop/test/held-answers.test.ts` opening "draws the lines of the files a drag reaches". This round's probe showed the same for a selection dragged past the tab's lower edge with no wheel, from a line of a diff and from a sentence of the tab. The build was right to leave round 1's listener: that one ended the hold under a control as well, where the page's own scroll and an answer after it would have taken the click. No mechanism was replaced, and the four other statements the finding named follow the fix.

What matched: whether the change does what the issue asks after the fix. With the finding's button held, the page scrolled the tab by 4 px and all three answers came. Nothing was drawn, the button stood, and the release opened the file at the finding's line.

What matched: whether the rule tells a click from a drag. Each element of the tab that acts on a click is a `button`, a `select` or a `textarea`, read from every `addEventListener("click")` in the modules that draw the tab, the line's "+" in the gutter, a hunk's control and the comment cards' buttons among them. `closest` takes text or a mark inside a control as the control. Nothing else in the tab, such as a line, a file's name, a card's words, a finding's sentence or the bar's empty part, acts on a click, so an early draw under a press on it takes none. A press on a finding's place in the inspection sheet begins outside `#changes`, so no scroll ends its hold, and nor does a scroll of one of the halves of a finding or of a file's own text. A pressed element that has left the page is no longer inside the tab, and the hold then stays, which is the safe side.

What matched: whether what worked before still works. `draws` and `frontDraws` hear no scroll, so the lists, a pane, a view and the dialogs still wait for the release during a drag. An open menu of the tab still keeps its answers after a scroll ended the press, since `holdMenus` asks for the menu by itself. A press on a control under which the person turns the wheel stays held, and files that come near the screen then show no lines until the release, as both editions of the rule say.

What matched: whether the tests protect the fix. The seams of the fix diff are the scroll listener in `press.ts#holdDraws` and the rule `draws.ts` gives it. The outputs of the build's six mutants were read: the rule taken out, each of its three conditions taken out alone, the answer of `endsAt` ignored and the pressed element not noted. Each failed in the new case, on the assertion that names what was broken, or, for the rule taken out, on the wait for the drag's lines. So this round broke none again. No case presses a field of the tab under a scroll; the probe did, and the field stayed held.

What matched: whether both editions of the rule say one thing, and what the build does. They do, and `node scripts/documents-check.mjs` passed. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line.

One subject: `apps/desktop/src/renderer/renderer.ts` it holds the window's root alone, the handler of each message of the daemon among it, and the four lines the change adds are the hold of two such handlers. The fix pass did not touch it.

Carried from round 1 and not established again: which messages of the daemon can replace, hide or cover the finding's button, and that no held answer keeps the app from quitting. The fix diff changes neither.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite and the repository's lint, which are `unverified` | `gaps.md`, row 1 | the orchestrator, at the broad run |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_gestures.test.ts -t PROBE`, in a clone at the target. The file is `held-answers.test.ts` with one case more, on 30 changed files of 60 lines. A first start stopped at a mistake in the probe itself, before any gesture | The rows below |
| A selection from a line of the first file, held 2 px above the tab's lower edge | The tab scrolled to 504 px, 1,692 characters were selected, and both files on the screen had their lines before the release |
| The same from the sentence with the count of the files | The tab scrolled to 7,277 px, and both files on the screen, the seventh and the eighth, had their lines before the release |
| "Open file" of a file held while a wheel scrolled the tab by 4 px, then a refusal of the list | The release opened the file in the Files tab |
| "Refresh" pressed while a wheel of 700 px still scrolled the tab, then a refusal of the list | The list and the button stood until the release, which asked for the list again |
| A line's "+", then the composer's field, held while the page scrolled the tab by 4 px, then a refusal of the list | Each stood, and nothing was drawn before the release |
| The finding's button held while the page scrolled the tab by 4 px and the three answers came | Nothing was drawn before the release, which opened the file at the finding's line |
| The finding's sentence held in the same way | The answers were drawn before the release, and the next press of the button opened the file |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/held-answers.test.ts test/press.test.ts`, in the clone at the target | All 31 cases passed, 13 of them in `held-answers.test.ts`, the new drag case among them |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | One line: `renderer.ts`, 963 lines, past the guide of 800, and 959 at the merge base |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | No line |
