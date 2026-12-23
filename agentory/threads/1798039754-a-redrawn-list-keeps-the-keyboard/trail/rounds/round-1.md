# Review round 1: 1798039754-a-redrawn-list-keeps-the-keyboard

```aicd
target: d7d32d1d2 against origin/release/next
```

`T/` in this record stands for `agentory/threads/1798039754-a-redrawn-list-keeps-the-keyboard/`.

## Findings

### 1. A refused "Open the release" or "Continue" shows the daemon's raw sentence where the window has its own for an older daemon

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/release-dialog.ts:495`
evidence: read `apps/desktop/src/renderer/release-dialog.ts:495`, `apps/desktop/src/renderer/renderer.ts:714`, `apps/desktop/src/renderer/renderer.ts:766`, `apps/desktop/src/renderer/renderer.ts:782`
```

Why it matters: before this change the refusal of such a press went on to `renderer.ts:782`, which shows `refusalSays(message)`. For a daemon of an earlier build that does not know the request, those are the window's words, which name "Restart Daemon…". Now `takeReleaseRefusal` takes the refusal first and shows `refusal.message`, the daemon's own `This daemon does not know the request "openRelease".`, with no way out named. The comment at `renderer.ts:714`, which says each place below it shows the window's sentence, is false for this one. The reach is small: a daemon that answered the dialog's milestones most likely knows both presses too. This was read and not run.

```ts
    const said = refusalSays(refusal);
    if (!takeRefusal(refusal) && pressed && !answered(requestId, said)) tell(said);
```

with this import beside the others:

```ts
import { refusalSays } from "./view/connection";
```

```aicd
verdict: fixed afe2b762d
answer: A refused press of the dialog now goes through `refusalSays`, in the dialog and in the status line, as the paste-ready fix has it. The dialog's other refusals already took the window's sentence (read). The comment at the call in `renderer.ts` now names a press's refusal too. A case sends "Continue with this setup" once under a type no daemon knows, and the dialog must show the window's sentence. It was seen red with `refusal.message` put back.
location: `apps/desktop/src/renderer/release-dialog.ts:498`, `apps/desktop/src/renderer/renderer.ts:765`, `apps/desktop/test/release-dialog.test.ts:168`
```

### 2. A screenshot still waits for the absence of `data-word`, which nothing writes any more, and *Removes* does not name that attribute

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/screenshots-release.ts:203`
evidence: executed `git grep -n "usage-key\|usageKey\|dataset.word\|data-word" -- apps docs`
```

Why it matters: the change replaced the field's `data-word` with `data-keyboard="word <id>"` (`apps/desktop/src/renderer/release-dialog.ts:297`). The search printed line 203 alone. Its half `input[data-word="…"]` `=== null` now holds whatever the dialog draws, so it can never fail. The other half, on the id `release-word-…`, still holds the fact, so the shot itself is not wrong. `T/frame/design.md:115` says that an attribute a screenshot reads stays, which is false for this one, and the row at line 113 names no removed attribute. `agentic pr-body` copies that section into the pull request.

In `screenshots-release.ts:203`, delete this text:

```ts
document.querySelector('#release-releases input[data-word="${String(KEPT_RELEASE_ID)}"]') === null && 
```

In `T/frame/design.md`, line 113 becomes:

```markdown
| the give-back to a word's field with its selection, and the attribute `data-word` | `apps/desktop/src/renderer/release-dialog.ts#showRelease` | H1. The one other reader, `apps/desktop/test/screenshots-release.ts`, reads the field's id |
```

```aicd
verdict: fixed c174bffa3
answer: The half on `data-word` is gone, and the wait reads the field's id alone. The finding's search prints nothing at HEAD. The branch stopped writing one other attribute, `data-usage-key`, and nothing reads it either. The screenshot run was not taken, so the changed wait is unverified until the orchestrator takes that run. The row of *Removes* in `frame/design.md` is left to the frame's fold.
```

### 3. The rule on what an address holds is false for the controls named by a name the window shows, and for controls with no address

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:784`
evidence: read `docs/architecture.md:784`, `docs/architecture.ko.md:784`, `apps/desktop/src/renderer/keyboard.ts:7`, `apps/desktop/src/renderer/column.ts:342`, `apps/desktop/src/renderer/adoptions.ts:55`, `apps/desktop/src/renderer/workflow-edit.ts:100`
```

Why it matters: three places say that an address never holds words the window shows: the document in both editions, the head comment of `keyboard.ts`, and row H2 of `T/frame/design.md`. A check's address holds the check's name, and a shared workflow's holds its kind and name, and the window shows both names. The code is right, since a name is what the subject is known by. The person who adds the next control reads the rule and would leave such a name out, or take the existing addresses as faults.

"Each control they put in the page carries an address of its own" is false too. The menus of a workflow's draft in the head of an open file carry none, because the same elements are moved into the new head. Two buttons of one finding that names a place twice share one address, as `keyboard.ts` itself says.

In `docs/architecture.md:784`, and in the `to:` line of `T/frame/design.md:90`:

```markdown
Each control a draw replaces there carries an address, which names what it does and what it acts on by what the daemon, git or GitHub names that by, such as an id, a tag, a path or the name of a check, and never by its position, an age or the label on it. Two controls share an address only where their presses do the same thing.
```

In `docs/architecture.ko.md:784`, and in the `to:` line of `T/frame/design.md:75`:

```markdown
그리기가 새것으로 바꾸는 버튼과 줄은 저마다 주소를 답니다. 주소는 그것이 하는 일과 그 대상을, id나 태그나 경로나 체크의 이름처럼 데몬과 git과 GitHub이 그 대상을 부르는 것으로 적으며, 위치나 지난 시간이나 버튼에 적힌 글자는 적지 않습니다. 두 버튼이 같은 주소를 갖는 것은 누르면 같은 일을 할 때뿐입니다.
```

In `keyboard.ts`, from "An address names" to "names twice.", and H2 of the frame in the same words:

```ts
// address the drawer wrote on each control as `data-keyboard`. An address
// names what the control does and what it acts on, by what the daemon, git or
// GitHub names it by: a work item's or a repository's id, a tag, a path, an
// address of GitHub's, the name of a check or of a case. It holds no position
// in a list, no age and no label of the control, and two controls of a place
// hold the same one at a draw only where their presses do the same thing, as
// for a place a finding names twice. A control with none gets no keyboard
// back.
```

```aicd
verdict: fixed afe2b762d
answer: Both editions and the head comment of `keyboard.ts` now say that an address names what the control does and, where it acts on one of several things, which one, by what the daemon, git or GitHub names that by, the name of a check among them. They say it of the controls a draw replaces, and they give the case in which two controls share an address. The paste-ready words were changed in two places. An address such as the one of the button that updates Owlery names no subject, so "and what it acts on" was false of it. Two parts drawn apart may hold one address, as the two lists of the shared workflows do, so the rule on sharing speaks of one drawn part. H2 and the two `to:` lines are left to the frame's fold.
```

### 4. The documents say "Open a release" holds every answer until the release, and the refusal of "who merges" is not held

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:781`
evidence: read `docs/architecture.md:781`, `apps/desktop/src/renderer/release-dialog.ts:24`, `apps/desktop/src/renderer/release-dialog.ts:172`, `apps/desktop/src/renderer/release-dialog.ts:487`
```

Why it matters: the document says that the dialog "takes the daemon's answers to its own requests only once the button is released", and the head comment of `release-dialog.ts` says the same. The two buttons that answer who merges a release send `answerReleaseMerge` at line 172 and keep no request id. `takeReleaseRefusal` therefore does not know their refusal, and `renderer.ts` says it in the status line at once. That refusal draws nothing in the dialog, so no press is lost and the code needs no change. The sentences need the exception.

In `docs/architecture.md:781`, and in the `to:` line of `T/frame/design.md:81`:

```markdown
The dialog "Open a release" also takes the daemon's answers to its own requests only once the button is released, so a press in it acts on what the person saw under it, and an answer that came meanwhile is drawn after the click (#1538). The refusal of an answer to who merges a release does not wait, since the status line says it and the dialog draws nothing for it.
```

In `docs/architecture.ko.md:781`, and in the `to:` line of `T/frame/design.md:66`, after the sentence that ends "클릭 뒤에 그려집니다(#1538).":

```markdown
릴리즈를 누가 머지할지 고른 답이 거절된 것만은 기다리지 않습니다. 그 거절은 상태 줄이 알리고, 대화상자는 그 때문에 다시 그리는 것이 없습니다.
```

In the head comment of `release-dialog.ts`:

```ts
// alone. An answer to a request of the dialog is taken once a press of the
// mouse in the window ended (./press), so it replaces no button before the
// press's click, but for the refusal of the answer on who merges, which the
// status line says at once. A draw keeps the keyboard on the control or in the
```

```aicd
verdict: fixed afe2b762d
answer: Both editions, the head comment of `release-dialog.ts` and the comment on `takeReleaseRefusal` now speak of the answers the dialog waits for, and say that the refusal of a request it keeps no wait on is said by the status line at once. The paste-ready words made "who merges" the one exception. The refusal of a plan's request that a later one replaced goes the same way, so the rule is stated and "who merges" is its example. The changelog's sentence was narrowed in 790e46dd2. K11 and the two `to:` lines are left to the frame's fold.
location: `docs/architecture.md:781`, `apps/desktop/src/renderer/release-dialog.ts:24`, `agentory/threads/1798039754-a-redrawn-list-keeps-the-keyboard/changelog.md:16`
```

### 5. No case fails where a repeated Enter would run a setup nobody read

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/test/release-dialog.test.ts:156`
evidence: executed `node scripts/test-in-electron.mjs test/release-dialog.test.ts test/draft-releases-view.test.ts test/release-dialog-word.test.ts test/keyboard-place.test.ts`
```

Why it matters: K9 promises that "Continue" and "Continue with this setup" are two controls, so that a repeated Enter runs no setup the person has not read. That is held by the two addresses at `release-dialog.ts:131`. With both given the one address `continue <id>`, all 31 cases of the four files passed. A shared address there runs a shell command the person has not seen, so a later tidying of the two names should fail a case.

In `apps/desktop/test/release-dialog.test.ts`, the click at line 156 and the wait after it become the lines below, with `import { KEYS } from "./built-app-presses";` among the imports. In a clone the file passed with them, and failed with the one address.

```ts
    await app.evaluate(`document.querySelector("#release-releases li button").focus()`);
    await app.key("#release-releases li button", KEYS.Enter);
    await app.until(`document.querySelector("#release-releases li button").textContent === "Continue with this setup"`, "the plan of the release's version in its row again");
    // "Continue" and "Continue with this setup" are two controls, so an Enter pressed again as the plan comes runs no setup nobody read (#1855's K9).
    expect(await value(`document.activeElement === document.body`)).toBe(true);
```

```aicd
verdict: fixed afe2b762d
answer: The case presses "Continue" with Enter and holds that the keyboard is on the page once "Continue with this setup" stands, as the paste-ready fix has it. It was seen red with one address for the two buttons.
```

### 6. No case fails where the answer to "Hand over" is drawn under a held press

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/test/release-dialog.test.ts:201`
evidence: executed `node scripts/test-in-electron.mjs test/release-dialog.test.ts test/draft-releases-view.test.ts test/release-dialog-word.test.ts test/keyboard-place.test.ts`
```

Why it matters: K11 promises that the whole answer waits for the release of the button. `takeHandOverDone` carries its own `hold.draw`, and with that hold taken out the four files passed. `T/gaps.md` *Not done* states this gap with the ground that the answer goes through the same hold as the others. Each function calls the hold itself, so the case on the others does not watch this call. The world of this file already holds a hand-over, so the case costs about one second.

The lines below go in place of `await handOver(9);` after `gh.write("in-9", "");`. In a clone the file passed with them, and failed with the hold taken out. `T/gaps.md` then loses the words on "Hand over".

```ts
    // The answer that comes while the button is down waits for its release, as the dialog's other answers do (#1855's K11).
    await app.evaluate(`document.getElementById("release-head").scrollIntoView()`);
    const press = await app.press("#release-head");
    await handOver(9);
    await until(() => (gh.description().includes("Owlery took #9 on") ? true : undefined), "the hand-over the daemon did");
    const drawn = await within(async () => ((await value<boolean>(`${offered} > 0`)) ? true : undefined), { ms: 1_000 });
    await press.release();
    expect(drawn).toBeUndefined();
```

The hold of `releaseConnectionClosed` has no case either, and its break passed too. The page is loaded anew a second after a lost connection, so little rests on it, and the row of `T/gaps.md` is enough for it.

```aicd
verdict: fixed afe2b762d
answer: The case holds a press across the answer to "Hand over" of #9, as the paste-ready fix has it. It was seen red with the hold of `takeHandOverDone` taken out. `gaps.md` lost its words on "Hand over" in 790e46dd2, and its row on a lost connection stays, with a ground that no longer leans on the other cases.
location: `apps/desktop/test/release-dialog.test.ts:218`, `agentory/threads/1798039754-a-redrawn-list-keeps-the-keyboard/gaps.md:13`
```

### 7. No case fails where a decision's "Reverse" or a step's "Mark taken" loses the keyboard at a draw

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/test/decisions-and-questions.test.ts:228`
evidence: executed `node scripts/test-in-electron.mjs test/decisions-and-questions.test.ts test/keyboard-place.test.ts`
```

Why it matters: K6 promises the keyboard on every control of the view's detail. With the address of "Mark taken" (`apps/desktop/src/renderer/shared.ts:549`) or of "Reverse" (`shared.ts:576`) taken out, the two files that draw these controls passed. `T/gaps.md` does not state it. Each address is written by hand on its control, so the cases on other controls do not watch these two.

The lines below go before the click on "Reverse" of the last decision, and the same lines with `#view-detail section.steps li.step button` go before the click on "Mark taken", with `import { pressRefresh } from "./refresh-press";` among the imports. In a clone the file passed with both, and failed with either address taken out.

```ts
    // The keyboard stays on the button as the daemon's lists draw the view (#1855's K6).
    await app.evaluate(`(() => { window.__held = document.querySelector("#view-detail .decisions li.decision:last-child button"); window.__held.focus(); })()`);
    await pressRefresh(app, "page");
    await app.until(`!window.__held.isConnected`, "the view drawn anew");
    expect(await app.evaluate(`document.activeElement === document.querySelector("#view-detail .decisions li.decision:last-child button")`)).toBe(true);
```

```aicd
verdict: fixed c174bffa3
answer: "Reverse" and "Mark taken" are each held over a draw, and each was seen red with its address taken out. The two rows of *Not judged* given to the crafter are settled in the same commit. A place that can show the start of the run in the address of a check's "Stop" exists: the mouse is held on "Stop" while the broad gate passes and lint starts, so one draw puts lint's "Stop" in its place, and the keyboard must be on the page. It was seen red with the start taken out of the address. The same case holds the keyboard on a check's "Stop" and on a session's over a draw, each seen red without its address. "Run setup again" is held in `work-item-form.test.ts`, seen red without its address. `gaps.md` *Not done* names the other controls whose address no case watches, from reading.
location: `apps/desktop/test/decisions-and-questions.test.ts:228`, `apps/desktop/test/gate-line-view.test.ts:134`, `apps/desktop/test/work-item-form.test.ts:723`
```

## Confirmations

What matched: whether the change does what the two issues ask. `apps/desktop/src/renderer/keyboard.ts#keepKeyboard` finds the control again by its address alone, leaves the keyboard where another element took it, and gives it to no other control but the ones the frame names. The round read each draw that calls it and each address. It found no address that names a position, and none that two controls with different presses share. The answers of "Open a release" compare their request's id when they are taken and not when they arrive, so an answer of an earlier opening, or a second one that waited, is let go. The one difference found in what a person reads is finding 1.

What matched: whether what worked before still works. Each older give-back the change removed, in the facts, the detail, the gate's line, the sheet, the summary, the usage panel, the settle and the release's number, was read against the module, and each control it served carries an address or is what `gone` returns. The harness sends a press again only where its `pointerdown` landed elsewhere and was kept from the page, so no press acts twice (`apps/desktop/test/built-app-held-press.ts:42`, `apps/desktop/test/built-app-presses.ts`, read).

What matched: whether the tests protect the change, findings 5, 6 and 7 aside. The cases of K1 to K11 stand in the built app, and the files the round ran for its breaks passed at the target.

One subject: `apps/desktop/test/work-item-form.test.ts` holds the cases of one form, "New work item"; the change added five lines to it, 806 to 811.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` printed that one file. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed one line, `unreached export apps/desktop/test/korean-file-edit.ts:197 freshFile`. The export stands: the same file calls it at lines 222 and 256 for the runs a person types, and it is a helper and no case.

## Nits

| What differs | Location |
|---|---|
| K9 says that "Continue" reads a shared workflow's plan. The button stands in "Open a release" and reads the plan of the stopped release. | `agentory/threads/1798039754-a-redrawn-list-keeps-the-keyboard/frame/design.md:39` |
| The first paragraph says that the next Enter opened the selected line "in the inbox". It did so in the history too, as the second item of the same file says. | `agentory/threads/1798039754-a-redrawn-list-keeps-the-keyboard/changelog.md:3` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at the finished work | `agentory/threads/1798039754-a-redrawn-list-keeps-the-keyboard/gaps.md:7` | the broad run |
| The screenshots, among them the one whose wait finding 2 names | `apps/desktop/test/screenshots-release.ts:203` | the orchestrator's screenshot run |
| Whether "Stop" of one check's run and of the next are two controls in the window, as K6 says. The start of the run is in the address, and with it taken out the cases passed. An assertion the round added to `apps/desktop/test/gate-line-view.test.ts`, on the pass from one check to the next, passed with and without it too, so that place cannot show it, and the round found no place that can. | `apps/desktop/src/renderer/column.ts:82` | the crafter |
| The keyboard on "Run setup again" over a draw. Its address stands, and with it taken out the two files the round ran passed. They may never draw it: `apps/desktop/test/work-item-form.test.ts:715` does, and the round did not run that file. | `apps/desktop/src/renderer/shared.ts:630` | the crafter |
| An input method's composition in a dialog's field that is drawn again, which `gaps.md` states as left. It was read and not run. | `agentory/threads/1798039754-a-redrawn-list-keeps-the-keyboard/gaps.md` | the owner's hand |

## Probes

Each break and each added case ran in a clone of the target, in `apps/desktop`, with `OWLERY_BACKGROUND=1`. "Passed" on a break means that nothing the run held watches it.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs` on `release-dialog`, `draft-releases-view`, `release-dialog-word` and `keyboard-place`, unbroken | passed |
| the same, with one address for "Continue" and "Continue with this setup" | passed, 31 cases; an earlier try timed out at 300 s waiting for the machine and gave no verdict |
| the same, with the hold of `takeHandOverDone` taken out | passed |
| the same, with the hold of `releaseConnectionClosed` taken out | passed |
| `release-dialog` with the assertions of findings 5 and 6 added | passed; one earlier start failed because the window never loaded its page, and a first form of finding 6's press failed because the heading stood outside the window |
| the same, with the hold of `takeHandOverDone` taken out | failed |
| the same, with one address for the two buttons | failed |
| `gate-line-view` and `keyboard-place`, with the start of the run taken out of the address of "Stop" | passed, 15 cases |
| `gate-line-view` with an assertion added on the pass from one check to the next, and the same break | passed |
| `decisions-and-questions` and `keyboard-place`, with the address of "Mark taken", "Reverse" or "Run setup again" taken out, one at a time | passed each time |
| `decisions-and-questions` with the lines of finding 7 added | passed; failed with the address of "Mark taken" taken out, and with that of "Reverse" |
| `git grep -n "usage-key\|usageKey\|dataset.word\|data-word" -- apps docs` | `apps/desktop/test/screenshots-release.ts:203` alone |
| `node scripts/documents-check.mjs` | exit 0, 8 documents each with its Korean twin |
| `python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/next --root .` | exit 0 on the committed tree, before this record |
