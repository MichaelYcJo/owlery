# Review round 2: 1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view

```iadd
target: 689fc19c69e966faf91e8fbea074dcf13268a456, fixes 294efdbc..689fc19c
```

This is the verifying round of round 1's fix pass. It read the diff `294efdbc..689fc19c` whole, code, cases, policy documents and records, and read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md` and `changelog.md` whole at the target, both phase records and round 1's record. The range holds no merge of the base: `origin/release/v0.5.0` stands at `4c2fe41b`, the merge base at both ends. The round ran its cases in a `git clone --no-local` at the target under its scratch folder, and the worktree took no edit but this record.

Carried from round 1, not re-established: where each subject lives (`index-acts.ts`, `stage-controls.ts`, `commit-bar.ts`, `diff-view.ts`), and the shape of round 1's probe, which this round wrote again from its `## Probes` row and widened. Every verdict below is this round's own. The fix pass's close blocks were read as claims, and each claim is set against the code or a run beside it.

## Findings

### 1. The staging controls' keyboard place is kept by `diff-view.ts`, the drawing module the frame lets take one call at each place

```iadd
severity: must
kind: decision changed
location: `apps/desktop/src/renderer/diff-view.ts:78-88`, `apps/desktop/src/renderer/diff-view.ts:219-224`, `apps/desktop/src/renderer/diff-view.ts:256-263`, `apps/desktop/src/renderer/stage-controls.ts`, `apps/desktop/src/renderer/commit-bar.ts`
evidence: read `apps/desktop/src/renderer/diff-view.ts:78-88`, `apps/desktop/src/renderer/diff-view.ts:219-224`, `apps/desktop/src/renderer/diff-view.ts:256-263`, `agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view/frame/plan.md:42`, `agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view/frame/design.md:55`
regression: round-1#3
```

Why it matters: the unit is the keeping of a staging control's keyboard place across the tab's redraw, which the fix of round 1's finding 3 added in `diff-view.ts`. The frame places the staging controls, their presses and the read again after each answer in `stage-controls.ts` (*Scope* item 7), and its `chosen` row of `frame/plan.md` *Alternatives considered* (line 42) has `diff-view.ts` "take one call at the places of #62's H4", with the grounds "the drawing modules only hand over a place"; the fix wrote the staging subject's logic into `diff-view.ts` itself, and that is where this defect came from. The logic is the staging controls' and the commit bar's, not the drawing's. `askList` (lines 79-85) reads which `button[data-index-act]` holds the keyboard, its place among its file's staging controls and its neighbour files. `drawList` (lines 219-224) focuses `.file-head button[data-index-act]` or the commit bar's `textarea`. `drawBody` (lines 256-263) does the hunk arithmetic and focuses a hunk's `button[data-index-act]`. Round 1 read `diff-view.ts` as carrying wiring alone. The commit bar's own keyboard keeping stands in `commit-bar.ts#commitBar`, where the frame places it, so the two halves of one behaviour now stand in different subjects' files. The next change to how a staging control waits or is found, #65's line control at #62's H4 among them, then has to edit the drawing module. Claimed in the close of round 1's finding 3: the staging half was "built on the control that holds the keyboard", with `diff-view.ts#askList` reading it. Found: the build is as claimed, and it stands in the file the `chosen` row keeps free of it.

The fix keeps the state of the tab's ask in `diff-view.ts`, which is the tab's, and moves what reads and gives the keyboard into the staging subject, with the field's focus in the commit bar's. `diff-view.ts` then calls them, which is wiring.

```ts
// apps/desktop/src/renderer/stage-controls.ts
/** Where the staging control that holds the keyboard stands: its file's path, its place among the file's controls (0 the file's, then each hunk's), and the paths of the files after and before it. */
export interface KeyboardPlace {
  path: string;
  place: number;
  next: string | null;
  previous: string | null;
}

/** The place of the staging control that holds the keyboard, or null where none holds it. */
export function keyboardPlace(): KeyboardPlace | null {
  const holding = document.activeElement;
  if (!(holding instanceof HTMLElement) || holding.dataset.indexAct === undefined) return null;
  const file = holding.closest<HTMLElement>("#changes .diff-file");
  if (file === null) return null;
  const pathOf = (element: Element | null): string | null => (element instanceof HTMLElement ? (element.dataset.path ?? null) : null);
  return { path: file.dataset.path ?? "", place: [...file.querySelectorAll("button[data-index-act]")].indexOf(holding), next: pathOf(file.nextElementSibling), previous: pathOf(file.previousElementSibling) };
}

/** Gives the keyboard, once the list is drawn, to the control of the kept file, or of the file after it or before it, or else to the work item's message field (./commit-bar, `takeKeyboard`). `fileOf` finds a file's element in the list drawn. */
export function giveListKeyboard(kept: KeyboardPlace, workItemId: number, fileOf: (path: string | null) => HTMLElement | undefined): void {
  const file = fileOf(kept.path) ?? fileOf(kept.next) ?? fileOf(kept.previous);
  if (file === undefined) takeKeyboard(workItemId);
  else file.querySelector<HTMLElement>(".file-head button[data-index-act]")?.focus({ preventScroll: true });
}

/** Gives the keyboard, once the kept file's lines are drawn, to its hunk's control at the kept place, or to its last, while the file's own control still holds it. */
export function giveHunkKeyboard(kept: KeyboardPlace, file: HTMLElement, body: HTMLElement): void {
  const hunks = body.querySelectorAll<HTMLElement>("button[data-index-act]");
  if (hunks.length > 0 && document.activeElement === file.querySelector(".file-head button[data-index-act]")) hunks[Math.min(kept.place, hunks.length) - 1]?.focus({ preventScroll: true });
}

// apps/desktop/src/renderer/commit-bar.ts
/** Gives the keyboard to the work item's message field. */
export function takeKeyboard(workItemId: number): void {
  kept.get(workItemId)?.field.focus({ preventScroll: true });
}

// apps/desktop/src/renderer/diff-view.ts
//   the type of `asked.focus`: KeyboardPlace | null
//   in `askList`, in place of lines 79-85:
  const focus = keyboardPlace();
//   in `drawList`, in place of lines 220-224:
  if (current.focus !== null) giveListKeyboard(current.focus, workItem.id, (path) => (path === null ? undefined : current.files.get(path)?.element));
//   in `drawBody`, in place of lines 262-263:
    if (focus !== null) giveHunkKeyboard(focus, place.element, place.body);
```

The snippet assumes no precondition but a document, as the lines it replaces do. It moves the doc comments of `asked.focus`, `askList` and `drawList` that describe the logic to the new functions. The comment at the head of `stage-controls.ts` (lines 9-11) then names `keyboardPlace` in place of `./diff-view, askList`. The built-app cases of `apps/desktop/test/hand-git-view.test.ts` that read the keyboard after a redraw hold the moved logic as they hold it now.

```iadd
verdict: fixed f2f734d4c
answer: Took the record's form as it reads. `apps/desktop/src/renderer/stage-controls.ts` holds `KeyboardPlace`, `keyboardPlace`, `giveListKeyboard` and `giveHunkKeyboard`, `apps/desktop/src/renderer/commit-bar.ts` holds `takeKeyboard`, and `apps/desktop/src/renderer/diff-view.ts` keeps the state of its ask, `asked.focus` typed `KeyboardPlace | null`, and one call at each of `askList`, `drawList` and `drawBody`. The doc comments that described the logic moved to the new functions, the head of `stage-controls.ts` names them in place of `./diff-view, askList`, and the head of `diff-view.ts` names the keyboard's place among the staging subject's parts. `drawBody`'s clearing of `asked.focus` stays in `diff-view.ts`, since it is the tab's ask state. The bar's part looks the field up through the bar the window keeps for the work item, where the moved line looked for `#changes .commit-bar textarea`: they are one element where the bar is drawn, and a focus on an element no drawing holds does nothing, as the moved line's null did. The same mutants, written again in their new places, all went red, each file's `git hash-object` the same before and after (executed, `agentic mutate --tests "node scripts/test-in-electron.mjs --project app test/hand-git-view.test.ts --bail=1"`): in `stage-controls.ts` (`d97ff93f`), the file's control left unfocused in `giveListKeyboard`, the message field's fallback dropped, the file before dropped, `Math.min` taken out of `giveHunkKeyboard`, its check that the file's own control still holds the keyboard taken out, and the place read as 0, 6 of 6 red; the check alone again, which failed the socket-hold case "unstages a hunk by pointer and a file by keyboard" on `expected false to be true`; in `commit-bar.ts` (`838aa52d`), `takeKeyboard`'s focus removed, which failed "stages one hunk of two by pointer" on "the window never showed the keyboard in the commit bar's field, the list empty"; in `diff-view.ts` (`913376ad`), the clearing of `asked.focus` removed and the call of `giveHunkKeyboard` removed, 2 of 2 red, both in the keyboard case, the second on "the window never showed the keyboard on the hunk left nearest the pressed one's place". `hand-git-view.test.ts` passed 11 of 11 after the move (executed). The close of round 1's finding 3 in `trail/rounds/round-1.md` says `diff-view.ts#askList` reads the staging control that holds the keyboard; that sentence stays as it reads, and the read now stands in `stage-controls.ts#keyboardPlace`, which `askList` calls.
```

### 2. The committed `staged` shots no longer show what the screenshot run draws: the run now puts the keyboard's ring on the message field

```iadd
severity: should
kind: promise not shown
location: `agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view/screenshots/night-watch-dark-staged.png`, `agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view/screenshots/night-watch-light-staged.png`, `apps/desktop/test/screenshots-views.ts:353`, `apps/desktop/src/renderer/diff-view.ts:79-85`
evidence: executed `OWLERY_BACKGROUND=1 OWLERY_SCREENSHOTS=1 OWLERY_SCREENSHOT_DIR=<the round's scratch folder>/shots caffeinate -s -i node scripts/test-in-electron.mjs test/screenshots.test.ts` in `apps/desktop` of the round's clone at the target (Probes, row 7); read the six shots it wrote beside the six committed under `screenshots/`, `apps/desktop/test/screenshots-views.ts:343-355`, `apps/desktop/src/renderer/diff-view.ts:79-85`, `apps/desktop/src/renderer/diff-view.ts:219-224`, `apps/desktop/src/renderer/index.html:545`
regression: round-1#3
```

Why it matters: the unit is `askList`'s keeping of a staging control's place, which the fix of round 1's finding 3 added. The frame has phase 2 commit the shots of the Changes tab's `staging` and `staged` views from the screenshot run (*Scope* item 11, acceptance row 18, `frame/plan.md` *Phases* row 2). The fix made `askList` keep the place on every ask, a change of source included, and took no screenshot run, so the shots phase 2 committed no longer show what the run draws. Claimed in the close of round 1's finding 3: "no committed shot's view changes, since a button waits only while its act is on its way and no shot presses one". Found: the view `staged` does press one. It clicks the hunk's "Stage hunk" (`screenshots-views.ts:348`), and the click gives that button the keyboard. The answer's read again keeps its place, and the list drawn without `avatars.ts` gives the keyboard to `avatar-cache.ts`'s "Stage file". The view then changes the chooser by script (line 353), with no focus on the chooser, so `askList` keeps that control's place again. The staged changes hold no `avatar-cache.ts` and no neighbour of it, and `drawList` gives the keyboard to the message field. A `textarea` takes `:focus-visible` from a focus by script, and `index.html:545` draws its ring. The run at the target wrote `night-watch-dark-staged.png` and `night-watch-light-staged.png` with that ring around the field and the caret after "Size the avatars at 64 pixels". The committed shots show the field with no ring. The shots `staging` and `changes` of the same run show no such difference. The ring depends on the read again's list being drawn before the script changes the chooser, so the run can draw either. A person cannot reach this state that way: picking "Staged" in the chooser moves the keyboard to the chooser first, and `askList` then keeps nothing. So the shots and the policy section `docs/design.md` *A pull request that changes the window carries its screenshots* would show a view the run no longer draws for certain.

The fix has the scene pick "Staged" as a person does, with the chooser holding the keyboard, so `askList` keeps no place. The screenshot run then runs again, and its `staged` shots are compared with the committed ones and committed where they differ. The other fix is to keep the place only for a read again of the same work item and source, as the rows of *Components and their states* word it ("After the tab reads its list again"). That would change the product for no step a person takes, so the scene is where this snippet acts.

```ts
// apps/desktop/test/screenshots-views.ts, the view `staged`, line 353
    await app.evaluate(`(() => { const chooser = document.querySelector("#changes .changes-bar select"); chooser.focus(); chooser.value = "staged"; chooser.dispatchEvent(new Event("change")); const field = document.querySelector("#changes .commit-bar textarea"); field.value = ${JSON.stringify(BY_HAND_MESSAGE)}; })()`);
```

The changes of the chooser at lines 340 and 684 run while no staging control holds the keyboard, and the snippet leaves them.

```iadd
verdict: fixed 7e949a841
answer: Took the record's form: the scene of the view `staged` focuses the chooser before it changes it, and its comment says the staged changes are picked with the chooser holding the keyboard as a person picks them. The screenshot run ran at `7e949a841` (executed: `OWLERY_BACKGROUND=1 OWLERY_SCREENSHOTS=1 OWLERY_SCREENSHOT_DIR=<the pass's scratch folder>/shots caffeinate -s -i node scripts/test-in-electron.mjs test/screenshots.test.ts` in `apps/desktop`, 1 passed, exit 0). All six shots the work item commits differ in bytes and in pixels from the committed ones (5157 to 15781 pixels each, by a decoding of both files in the scratch folder). Opened beside the committed ones, `night-watch-dark-staged.png` differs only in the hashes of the scene's commits and the name of its temporary folder, which each run makes anew; `night-watch-light-staged.png` of the run, opened alone, shows the same. Neither shows a ring around the message field or a caret in it, and the chooser shows no ring, so no shot changes what it shows and none is committed. `staging` and `changes` were compared by their pixel counts alone and not opened. This is one run, and the round named the ring as dependent on the order of two drawings, so the shot without a ring is executed once, not shown to hold in every run.
```

### 3. A waiting button still answers the pointer with the hover and pressed grounds, which `disabled` turned off

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/index.html:85-86`, `apps/desktop/src/renderer/stage-controls.ts:50`, `apps/desktop/src/renderer/commit-bar.ts:115`, `apps/desktop/test/hand-git-view.test.ts`
evidence: read `apps/desktop/src/renderer/index.html:71`, `apps/desktop/src/renderer/index.html:85-86`, `apps/desktop/src/renderer/stage-controls.ts:46-52`, `apps/desktop/src/renderer/commit-bar.ts:110-118`, `docs/design.md:453`; executed `grep -n ':disabled\|aria-disabled\|\.quiet' apps/desktop/src/renderer/index.html`
regression: round-1#3
recurs: round-1#3
```

Why it matters: the unit is the waiting state of a staging control (`stage-controls.ts#indexControls`) and of the commit bar's buttons (`commit-bar.ts#pressed`), which round 1's finding 3 also named. The frame draws the controls by `docs/design.md` *Components and their states* (*Scope* item 11), where a button's disabled form is "45% of its strength"; the fix replaced `disabled` with `aria-disabled` and kept the strength and the second press's guard, but the hover and pressed rules read `:enabled`, which only `disabled` turned off. The fix replaced a mechanism, so its close owed the list of what the replaced code handled. The close lists two items, the guard against a second press and the field's focus. `disabled` handled a third: `.quiet:hover:enabled` and `.quiet:active:enabled` (`index.html:85-86`) do not match a disabled button, so a waiting button took neither ground. A button with `aria-disabled="true"` still matches `:enabled`. So a waiting "Stage hunk", "Commit" or "Push" now takes `--control-hover` under the pointer and `--control-pressed` when pressed, at 45% of its strength, and tells the person it answers a press that it ignores. The search found no other rule of `index.html` that turns the two grounds off for `aria-disabled`; the list in `#conversations-list` (line 743) turns them off for its own rows alone.

```css
      .quiet:hover:enabled:not([aria-disabled="true"]) { background: var(--control-hover); transition: background-color var(--motion); }
      .quiet:active:enabled:not([aria-disabled="true"]) { background: var(--control-pressed); }
```

The case owed is in `apps/desktop/test/hand-git-view.test.ts`, in the case whose `pre-commit` hook holds the commit a second. While "Commit" waits, the pointer moves over it (`Input.dispatchMouseEvent`, `mouseMoved`), and the case reads `getComputedStyle(...).backgroundColor` as the ground of a button at rest.

```iadd
verdict: fixed d631d89a1
answer: Took the record's form for both rules of `apps/desktop/src/renderer/index.html` and the case it names. In the lapse case of `apps/desktop/test/hand-git-view.test.ts`, the hook now holds the commit two seconds; after the first ⌘↩, the pointer moves to a corner, the case reads the ground of "Push" at rest, moves the pointer over "Commit", waits 300 ms past the ground's motion of 120 ms, reads its ground, presses it, waits again and reads it, then lets go. It asserts "Commit" still carries `aria-disabled="true"` and that both grounds equal the one at rest. The field then takes the keyboard back, because the pointer's press gave it to "Commit", and the case goes on as before. Seen red before the rules changed (executed): the case failed at line 348 with `under` `rgba(243, 239, 230, 0.13)` and `pressedDown` `rgba(243, 239, 230, 0.05)` where the ground at rest was `0.08`, and the case after it failed on the state it left. After the change the file passed 11 of 11 (executed). Each rule's `:not` taken back alone was red (executed, `agentic mutate`, `index.html` at `1454a5ef` before and after): without the hover rule's, both grounds read `0.13`; without the pressed rule's, the pressed ground read `0.05`. The selector's added attribute raises its weight by one class; `grep -rnE` over `apps/desktop/src/renderer` for an element whose class joins `quiet` with another printed `quiet show`, `quiet index-act` and `quiet offer`, none of which a hover or pressed rule of a weight between the two names. The evidence's command `grep -n ':disabled\|aria-disabled\|\.quiet' apps/desktop/src/renderer/index.html`, run again at `d631d89a1`, prints lines 71, 79, 84, 85, 86, 255, 695, 743 and 811; lines 85 and 86 are the two rules with their `:not`, and no other line sets a hover or pressed ground for a `.quiet` button. The changelog's commit bar item says a pressed control or button stands dimmed while its act is on its way, and that the pointer over it or pressing it changes nothing of its look.
location: `agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view/changelog.md`
```

### 4. `gaps.md` took the row of a registered submodule out of `## Not verified` rather than marking it `closed`

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view/gaps.md:7`
evidence: executed `git diff 294efdbc 689fc19c -- agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view/gaps.md`; executed `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts test/index-acts.test.ts` in `apps/desktop` of the round's clone at the target (Probes, row 1)
regression: round-1#1
```

Why it matters: the unit is the closing memo's `## Not verified` table, which the fix of round 1's finding 1 changed. The frame gives the proofer of round 1 the rows of `gaps.md` that name it (`frame/plan.md` *Alternatives considered*, the `left to the build` row of the kinds of a changed path, whose reader is the proofer); the fix took the row "A hunk's act on a registered submodule's path" out of the table whole, where the plugin's closing memo has an item closed by marking it, never by deleting it. The diff shows one line removed at line 7 and no added line that carries the item. The close of round 1's finding 1 says so: "`gaps.md` loses its row of a hunk's act on a registered submodule". The settle and the inspector read the table for what was left unverified and what closed it. A row taken out leaves them no record that the item was answered, by what run, at which commit.

```text
In gaps.md, ## Not verified, put back as its first row:
| closed A hunk's act on a registered submodule's path, and the whole-file act on one. | `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/index-acts.test.ts` in `apps/desktop` at `689fc19c`: 9 of 9 passed. The case of a registered submodule staged the link whole to the commit its folder holds, unstaged it back to the commit it had, and then staged its one hunk, `-Subproject commit` and `+Subproject commit`, to the moved commit. |
```

```iadd
verdict: fixed 943153721
answer: Took the record's row as its first row of `## Not verified`, word for word. As the coordinator asked, the row of a change of mode alone and of a path whose kind changed closes on round 2's probe, its second cell naming the command as the round ran it, `689fc19c` (read by `git cat-file -t`, which printed `commit`) and what the run showed. The part that run did not reach, the tab's drawing of those two paths, stands open in a row of its own, answered by the read of `diff-view.ts#drawBody` alone and named for the proofer of round 3. `git diff 294efdbc HEAD -- agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view/gaps.md`, run again at `943153721`, prints the two old rows removed and three rows added: the two `closed` rows and the open one. Range read: `agentic range agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view --from 689fc19c69e966faf91e8fbea074dcf13268a456 --out <fix-2>/range.txt --fix-pass` printed `agentic range: 689fc19c69e966faf91e8fbea074dcf13268a456..7e949a8417b56854c149a6df15644ca6a02bb082`, `wrote: ... 862 lines`, `bytes: 105036 in the file, 94977 in its hunks, 9849 in its records`, `bound: 40 lines, printed hunks cut at it: 3`, and `not printed whole` for `routing.md`, `frame/design.md`, `frame/plan.md` and `frame/questions.md`, which no commit of the range changes. The file was read to line 862 with `sed -n <from>,<to>p <fix-2>/range.txt | cut -c1-<n>`, in the parts 1-37, 38-46, 240-247, 248-449, 450-608, 609-826 and 827-862, at widths of 200 to 1200 columns, because two lines pass the Read tool's width. The cut tails were of lines of unchanged context and of the round's record. Lines 47 to 239, the rest of round 2's record as the range adds it, were not read in the file; in their place the record was read whole with `cat` at `ca3669c1` before the pass began. The three hunks cut at the bound are those of `index.html`, `hand-git-view.test.ts` and `screenshots-views.ts`, and each prints its changed lines whole. The read made no correction hunk. Grep sample: `git grep -n -e askList -e drawList -e "keyboard on (./diff-view" -e "sleep 1" -- agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view docs apps/desktop/src` printed `gaps.md:18`, which holds, since `askList` keeps the place through `keyboardPlace`; `trail/rounds/round-1.md:123`, the close of round 1's finding 3, left standing as finding 1's close names; and lines of `round-2.md`, whose coordinates of `diff-view.ts` the move shifted and which stand as the round wrote them. In code, it printed only the functions of those names in `diff-view.ts` and others' own names. `grep -n -i "keyboard\|hover\|:enabled\|staged.png\|staged shot"` over `trail/phases/*.md` and `frame/*.md` printed `frame/plan.md:54`, `frame/design.md` lines 42, 49, 70, 94 and 125, and `trail/phases/phase-2.md:35`, none of which says where the keyboard's place is kept or how a waiting button looks, so none is false at HEAD. Runs at `7e949a841` (executed): the set `tests-reading.mjs` gives for `git diff --name-only 689fc19c HEAD -- apps docs`, 7 files checked not empty, under `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs`: 6 files passed and `screenshots.test.ts` skipped, 67 cases passed and 1 skipped, exit 0. The screenshot run is in finding 2's close. `pnpm run typecheck` exited 0. No full suite and no broad gate ran (`unverified`, the orchestrator's). Small by count: no. `git diff --numstat 689fc19c HEAD`, without the work item's records and test folders, counts 4 paths and 81 lines (`commit-bar.ts` +5, `diff-view.ts` +11 -24, `index.html` +2 -2, `stage-controls.ts` +35 -2).
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `index-acts.ts:142-150` reads `ls-files --stage` at the folder's path only where a folder stands. It refuses where the index holds nothing, removes a file's entry with `git rm --cached` and lets a link (`160000`) take `git add --all`, so each member of the class round 1 listed gets its own act. Executed: `index-acts.test.ts` passed 9 of 9 at the target. With `indexed` forced to nothing, as round 1's target refused every folder, both new cases failed on the refusal "is a repository of its own" (Probes, rows 1 and 2). The doc comment, the comment of `changeIndex` in `protocol.ts` and `changelog.md` name a repository that no submodule registers, which holds. Round 2's probe, written again from round 1's, also staged whole a tracked file with staged content whose place a folder took: the index then held `D  two.txt` and the folder stayed untracked.

```iadd
confirms: round-1#2
```
What holds: `commit-bar.ts#say` and `stage-controls.ts#indexSays` draw a refusal that does not open with "Nothing was …:" as text. Every sentence of the daemon's own for these acts that holds a pair of backticks opens that way, but the refusal of a path outside the worktree at `daemon-hand-git.ts:217`, a request the window never sends. The daemon's other sentences that do not open so, such as a bound's ending at `index-acts.ts:134` and `hand-commit.ts:70`, hold no backticks and draw the same either way (read; `grep -n "throw\|new Error"` over the four daemon modules, executed). Executed: with `indexSays` drawing every refusal through `withCode`, the tab bar's case failed at `hand-git-view.test.ts:265` reading "lint: unused variable x" (Probes, row 5); with `say` doing the same, the commit bar's case failed at line 361 the same way (Probes, row 4). The `white-space: pre-wrap` the fix added to `.index-refused` is pinned by no case. The frame states no fact of how the tab's bar breaks git's lines, so that gap is named here and opens no finding (`index.html:540`).

```iadd
confirms: round-1#3
```
What holds: a pressed staging control and a pressed "Commit" or "Push" keep the keyboard while their act waits, a second press sends nothing, and the keyboard is given back after the redraw as the rows of `docs/design.md` and `docs/design.ko.md` *Components and their states* now say. Executed (Probes, rows 3 to 6): the file passed 11 of 11 at the target. With `drawList`'s focus removed, the keyboard cases failed at lines 173 and 233 on the keyboard's place. With the staging control's wait guard removed, the case failed at line 236 on the second press's refusal. With `commitBar` keeping the field alone, the case failed at line 340 on the keyboard on "Commit". Findings 1, 2 and 3 stand on units this fix made, and do not undo what it keeps.

```iadd
confirms: round-1#4
```
What holds: `## Rule changes` holds no entry on `docs/design.md` or `docs/design.ko.md`, *Scope* item 11 and the policy row of line 16 name the section that states the views, and `docs/design.md:549` states the views `staging` and `staged` once (read; `git grep -n -F -e "Changes tab on the changes not staged" -e "a file of two hunks" -- docs/design.md docs/design.ko.md` executed, which printed line 549 alone).

```iadd
confirms: round-1#5
```
What holds: `git grep -n -F '`process` case' -- agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view/frame` (executed) prints *Done when* items 1 to 3, acceptance rows 3 to 6 and 9 to 12 and the dated judgment row of `frame/plan.md`, each naming a case of a `process` file or the change. Items 4, 5 and 7 name the `pty` cases.

```iadd
confirms: round-1#6
```
What holds: the three cases and the imports they alone used are gone from `daemon-hand-git.test.ts`, and row 17's cell names the cases of `dispatch` and the built-app cases (read). The built-app cases of row 17 passed at the target (Probes, row 3).

What matched: the changelog's sentences of the fixes, lines 5, 8, 9 and 10, say what the code at the target does (read against `diff-view.ts`, `index-acts.ts`, `commit-bar.ts` and `stage-controls.ts`).

The question of `gaps.md` *Not verified*, the row of a change of mode alone and of a path whose kind changed: round 1's probe ran both at `294efdbc`, and round 2's probe ran them again at the target (Probes, row 1). A change of mode alone read as a `text` body with no hunk, staged whole to `100755` and unstaged whole to `100644`. A file replaced by a link read as two hunks, which staged the deletion and then the link (`120000`, status `T`). So the row can close on that run for the acts and for the bodies the daemon sends. The run did not draw the tab. That a body with no hunk draws the file's control alone is read from `diff-view.ts#drawBody`, which draws a hunk's control only for each hunk the body holds. Under the closing memo's rule, that part stays open in a row of its own, or is shown by a run that draws the tab.

The three other rows of `## Not verified` that name the proofer of round 1 (row 17's second half, row 16's last two sentences, row 7 for the commit) were answered by round 1's reading, and no case runs them. Whether they close on that reading or name another answerer is a row of `## Not judged`.

Not opened as a finding: `drawList` (`diff-view.ts:219-224`) gives the keyboard to the kept control without asking where the keyboard stands. During the read again's "Reading the changes.", a keyboard moved outside the tab, such as into the sidebar's search field, is taken back when the list is drawn. The commit bar's own elements are kept by `commitBar`'s focus in a microtask. The window is that one read, after the act's answer, so this round names it here with its coordinate. The edge across a second read is #952's and is not reported.

One subject: `apps/desktop/src/daemon/daemon.ts` it is still the daemon's root that builds each subject and wires them; the fix pass did not change it, and its 981 lines stand 19 under the limit.
One subject: `apps/desktop/src/renderer/index.html` it is still the window's page with its one stylesheet; the fix pass changed two rules of it, the disabled form widened to a waiting button and `pre-wrap` on the tab bar's refusal, each beside the rules of the forms it draws.
One subject: `apps/desktop/src/renderer/renderer.ts` it is still the window's entry that connects to the daemon and hands each message to its handler; the fix pass did not change it.
One subject: `apps/desktop/test/screenshots-views.ts` it is still the screenshot run's table of views and their leaves; the fix pass did not change it, and finding 2's snippet changes one line of it.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The commit with the owner's own identity, hooks and signature, and the push to GitHub with their credentials | `agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view/frame/questions.md` Q1 | the owner, as Q1 names |
| The suite, the lint and the typecheck, labelled `unverified`; the round ran single files alone | the repository | the orchestrator's broad gate |
| The built-app layer whole, `test:app`; the round ran `hand-git-view.test.ts` and `screenshots.test.ts` alone, as its spawn prompt asked | `apps/desktop/test/` | the orchestrator, in its runs on the real path and its broad run |
| Whether the three rows of `## Not verified` that name the proofer of round 1, and that round 1 answered by reading, close on that reading or name another answerer | `agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view/gaps.md:8-11` | the orchestrator |

What comes due once the findings are fixed: a round reads the fixes, and then the orchestrator's runs on the real path, its broad run and the inspector's spawn, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them.

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts test/index-acts.test.ts`, in `apps/desktop` of a `git clone --no-local` at the target under the round's scratch folder, the list of files checked not empty (2 lines) first | 2 files and 15 cases passed, exit 0. The probe printed: a registered submodule whose commit moved staged whole to the moved commit, unstaged whole back to the old one, and its hunk staged the moved commit again; a submodule dirty at the commit its link names read as gone and was refused as no longer held; a tracked file with staged content whose place a folder took staged its removal alone (`D  two.txt`, `?? two.txt/`); a change of mode alone and a file replaced by a link acted as round 1's probe found; a tracked path in an ignored folder was refused at both stages and at the commit. The probe file stays under the scratch folder. |
| The same command over `test/index-acts.test.ts` alone, with `indexed` in `index-acts.ts:144` forced to nothing, as round 1's target refused every folder | 2 failed, 7 passed, exit 1: the registered submodule's case and the folder's case, each on "is a repository of its own inside the worktree". The file was put back, and `git hash-object` printed `0dcb5eb0` before and after. |
| `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/hand-git-view.test.ts`, in the same clone at the target | waited 24 s for the machine's turn, then 11 of 11 passed, exit 0 |
| The same command with four mutants at once: `commitBar` keeping the field alone, `say` drawing every refusal through `withCode`, `indexSays` drawing every refusal through `withCode`, and the staging control's wait guard removed | 5 failed, 6 passed, exit 1. The guard's case failed at line 236 on "Nothing was staged: two.txt changed s…"; the commit bar's backtick case failed at line 361 on "lint: unused variable x". The tab bar's backtick case failed on the guard mutant's leftover refusal, and the commit's cases on the state the failed cases left, so the other two mutants ran again apart. |
| The same command with `drawList`'s focus removed and `indexSays` drawing every refusal through `withCode` | 7 failed, 4 passed, exit 1: the keyboard cases at lines 173 and 233 on the keyboard's place, and the tab bar's backtick case at line 265 on "lint: unused variable x\nerror: exter…" |
| The same command with `commitBar` keeping the field alone | 1 failed, 10 passed, exit 1: at line 340, "the window never showed the keyboard on "Commit" after its answer drew the tab again". Every mutated file was put back; `git hash-object` printed `223b3ba4` for `stage-controls.ts`, `716eb5ca` for `commit-bar.ts` and `7536e046` for `diff-view.ts`, before the mutants and after. |
| `OWLERY_BACKGROUND=1 OWLERY_SCREENSHOTS=1 OWLERY_SCREENSHOT_DIR=<the round's scratch folder>/shots caffeinate -s -i node scripts/test-in-electron.mjs test/screenshots.test.ts`, in the same clone at the target | 1 passed, exit 0. Of the views the work item commits, `night-watch-dark-staged.png` and `night-watch-light-staged.png` show the keyboard's ring around the message field and the caret after its text; the committed ones show none. `staging` and `changes` show the field without a ring, as committed. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0`, in the worktree | named `apps/desktop/src/daemon/daemon.ts` (981, 968 at the merge base), `apps/desktop/src/renderer/index.html` (1614, 1603), `apps/desktop/src/renderer/renderer.ts` (803, 795) and `apps/desktop/test/screenshots-views.ts` (817, 780), exit 0 |
