# Review round 3: 1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view

```iadd
target: e2beb7cbc35e6620bf547d527176629ef0b1ce66, fixes 689fc19c..e2beb7cb
```

This is the verifying round of round 2's fix pass. It read the diff `689fc19c..e2beb7cb` whole: `stage-controls.ts`, `commit-bar.ts`, `diff-view.ts`, `index.html`, `hand-git-view.test.ts`, `screenshots-views.ts`, `gaps.md` and `changelog.md`. It read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md` and `changelog.md` at the target, and round 1's and round 2's records. The range holds no merge of the base: `origin/release/v0.5.0` stands at `4c2fe41b`, the merge base at both ends. The round ran its cases in a `git clone --no-local` at the target under its scratch folder, in `apps/desktop` of the clone, where the runner and its vitest configuration stand. The worktree took no edit but this record.

Carried from rounds 1 and 2, not re-established: where each subject lives (`index-acts.ts`, `stage-controls.ts`, `commit-bar.ts`, `diff-view.ts`), and the `chosen` row of `frame/plan.md` *Alternatives considered* that has `diff-view.ts` and `diff-editor.ts` take one call at each place of #62's H4. Every verdict below is this round's own. The fix pass's close blocks were read as claims, and each claim is set against the code or a run beside it.

## Findings

### 1. The built-app case of git's own refusal in the tab's bar presses `linted.txt`'s control while the list read again after the refusal is not drawn yet, and fails at random

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/hand-git-view.test.ts:264-269`
evidence: executed `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/hand-git-view.test.ts` in `apps/desktop` of the round's clone at the target, unmutated (Probes, row 4), and the same with the page's socket holding `readDiffFiles` half a second (Probes, row 5); read `apps/desktop/src/renderer/stage-controls.ts:79-86`, `apps/desktop/src/renderer/diff-view.ts:109-124`, `apps/desktop/test/hand-git-view.test.ts:211-217`
regression: round-1#2
```

Why it matters: the unit is the built-app case "draws a refusal of git's own as git printed it, a pair of backticks among it, in the tab's bar", which round 1's fix pass added in `e4233a6e` for round 1's finding 2. The frame has the built-app cases of the controls stand in `hand-git-view.test.ts` (*Scope* item 10) and phase 1's *Verified by* cell runs that file; the fix added a case whose second press is not ordered after the drawing it presses in, and that is where this defect came from.

At line 263 the case presses `linted.txt`'s "Stage file", which the clean filter refuses. `stage-controls.ts#takeIndexRefusal` (lines 79-86) keeps the refusal and calls the tab's read again, so `diff-view.ts#showChanges` draws the bar with the refusal and, under it, the reading state "Reading the changes." in place of the list. The case waits only for `.index-refused` (line 264), removes the filter, and presses `linted.txt`'s control again at line 269. Where the answer of `readDiffFiles` has not come yet, no such control stands, and `BuiltApp.click` throws `TypeError: Cannot read properties of null (reading 'getBoundingClientRect')`. `linted.txt` then stays untracked, and the two cases after it fail on what it left: scenario 17's case reads the lint refusal in place of `UNKNOWN_REQUEST_SAYS` (line 283), and the commit's case reads `?? linted.txt` in `git status` (line 306).

The round's one unmutated run of the file at the target failed this way, 3 failed and 8 passed. Its run with the hover mutant passed this case, as the fix pass's runs and round 2's did, so the failure depends on the order of the daemon's answer and the case's next press. The probe that held `readDiffFiles` half a second on the page's socket read the bar at the moment the refusal showed: `{"reading":true,"control":false}`, and the case failed the same way at its press. The broad gate and the pull request's check run this file, and a case that fails at random there stops a run of the release for nothing the code does. The case of scenario 5 in the same file (lines 211-217) waits for the hunk drawn again (line 214) before its second press, so the case above is the one press of the file that follows a staging refusal without that wait. That list comes from reading each `app.click` and `press` of the file that follows a wait on `.index-refused` or `.hand-refused` (`grep -n "index-refused\|hand-refused\|app.click\|press(" apps/desktop/test/hand-git-view.test.ts`, executed). The commit bar's presses at lines 378 and 392 press a bar the window keeps across drawings, so they need no wait.

```ts
// apps/desktop/test/hand-git-view.test.ts, after line 265
    // The refusal reads the changes not staged again, and the next press waits for linted.txt's control in the list drawn from that read.
    await app.until(`!document.querySelector("#changes .changes-reading") && document.querySelector('#changes [data-path="linted.txt"] .file-head button')`, "linted.txt's control drawn again after the refusal", 30_000);
```

The snippet assumes no precondition but the reading state's class `changes-reading`, which `diff-view.ts#showChanges` gives it (line 123) and which the probe read.

## Confirmations

```iadd
confirms: round-2#1
```
What holds: `diff-view.ts` keeps the tab's ask state and calls. `askList` (line 79) calls `stage-controls.ts#keyboardPlace`. `drawList` (line 213) calls `giveListKeyboard` with a lookup of the list's own files. `drawBody` (lines 245-250) matches the kept place to the file it draws, clears `asked.focus`, and calls `giveHunkKeyboard`. The match and the clearing are the ask's state, which `diff-view.ts` holds. The reading of the keyboard, the choice of file, the fallback and the hunk arithmetic stand in `stage-controls.ts:98-127`, and the field's focus in `commit-bar.ts#takeKeyboard` (lines 109-112), as the `chosen` row places them (read). The moved lines decide as the old ones did. A `null` neighbour path finds no file, as `files.get("")` found none. The message field the window keeps for the work item is the field in the drawn tab, because `drawList` runs after `showChanges` has appended `bar(...)`, which holds `commitBar`'s kept element (`diff-view.ts:121`, `diff-view.ts:166`, read). `stage-controls.ts` now imports `commit-bar.ts`, and `commit-bar.ts` imports only `./shared` and `./view/hand-git`, so no import cycle stands (read). Executed: the keyboard cases of `hand-git-view.test.ts` passed in both of the round's runs of the file (Probes, rows 4 and 6). In the second of them, the case "gives the keyboard ... to the file before once the file has left" passed. The heads of `stage-controls.ts` and `diff-view.ts` name the moved functions, and `git grep` over the frame, `gaps.md`, `changelog.md`, `docs` and `apps/desktop/src` for `askList`, `drawList`, `drawBody` and the four new names prints no sentence that places the logic in `diff-view.ts` (executed).

```iadd
confirms: round-2#2
```
What holds: the scene of the view `staged` (`screenshots-views.ts:353`) focuses the chooser before it changes it. By reading, no order of the two drawings can now put the ring on the field. Where the read again's list was drawn before the scene's script, the keyboard was on `avatar-cache.ts`'s "Stage file", and the chooser takes it. Where the list was not drawn yet, the chooser's ask lets that read go. Where the stage's answer comes after the script, the read again asks with the chooser or the page holding the keyboard. In each case `keyboardPlace` answers null, and `giveListKeyboard` is never called. Executed twice: the screenshot run passed in two runs in a row (Probes, rows 2 and 3). Both runs' `night-watch-dark-staged.png` and `night-watch-light-staged.png` were opened, and the committed `night-watch-dark-staged.png` was opened beside them. None shows a ring around the message field or the chooser, and none shows a caret. They differ from the committed shot only in the hashes of the scene's commits and the name of its temporary folder, whose length wraps the worktree's path in the panel on two lines or three. The fix pass's claim that no shot changes what it shows holds for the two shots of the view `staged`. The shots of `staging` and `changes` were not opened by this round.

```iadd
confirms: round-2#3
```
What holds: `index.html:85-86` reads `:not([aria-disabled="true"])` on the hover and pressed rules of `.quiet`. The fix raises each selector's weight by one attribute. `grep -rn quiet apps/desktop/src/renderer` (executed) lists every element that carries the class. Each rule of `index.html` that sets a hover or pressed ground on one of them names an id, so it outweighs both forms, and no rule outside such an id depended on the old weight (read). Executed: with both `:not` taken back at once, the lapse case failed at line 348 with `under` `rgba(243, 239, 230, 0.13)` and `pressedDown` `rgba(243, 239, 230, 0.05)` against `0.08` at rest. The case after it failed on the state the failure left (Probes, row 6). This matches the fix pass's seen-red claim. The staging controls carry `quiet index-act` (`stage-controls.ts:43`), so the same rules hold them. The changelog's sentence that the pointer over a waiting control or button, or a press of it, changes nothing of its look holds (read).

```iadd
confirms: round-2#4
```
What holds: `gaps.md` *Not verified* opens with the row of the registered submodule, marked `closed`, word for word as round 2's snippet gave it. `git diff 689fc19c e2beb7cb -- <the work item>/gaps.md` (executed) shows one row removed and three added. The removed row's item stands in the two rows that follow: the daemon's acts, closed on round 2's probe, and the tab's drawing, left open for this round. So no row left `## Not verified` without the word `closed`.

The open row of `gaps.md` *Not verified* that names the proofer of round 3, the tab's drawing of a change of mode alone and of a file replaced by a link, is answered by this round's run (Probes, row 1). The run drew the tab in the built app for both paths, on a repository of its own. The source "Not staged" drew `mode.sh`, made executable, with "Stage file" in its head and no hunk row. It drew `link.txt`, replaced by a link, with "Stage file" and the two hunk rows `1,1,0,0` and `0,0,1,1`, each with "Stage hunk". A press of `mode.sh`'s "Stage file" staged `100644 100755 M`, and the keyboard went on to `link.txt`'s control. A press of the first hunk staged the deletion, after which the file read "Added" with one hunk. A press of the second staged the link, `100644 120000 T`, with no refusal. The source "Staged" then drew both files with "Unstage file", `link.txt` with its two hunks' "Unstage hunk", and `mode.sh` with no hunk row. The row can close on that run. Seen by the run and outside this work's scope: a change of mode alone draws "Modified +0 −0" over an empty drawing, so the person who stages it cannot see which change the control stages. The head is #62's (`view/diff.ts#fileHead`). Whether that is an issue to file is the orchestrator's to weigh.

One subject: `apps/desktop/src/daemon/daemon.ts` it is still the daemon's root that builds each subject and wires them; the fix pass did not change it, and its 981 lines stand 19 under the limit.
One subject: `apps/desktop/src/renderer/index.html` it is still the window's page with its one stylesheet; the fix pass changed the hover and pressed rules of `.quiet` in place and added no line.
One subject: `apps/desktop/src/renderer/renderer.ts` it is still the window's entry that connects to the daemon and hands each message to its handler; the fix pass did not change it.
One subject: `apps/desktop/test/screenshots-views.ts` it is still the screenshot run's table of views and their leaves; the fix pass changed one line of the view `staged` and its comment, and added none.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The commit with the owner's own identity, hooks and signature, and the push to GitHub with their credentials | `agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view/frame/questions.md` Q1 | the owner, as Q1 names |
| The suite, the lint and the typecheck, labelled `unverified`; the round ran single files alone | the repository | the orchestrator's broad gate |
| The built-app layer whole, `test:app`; the round ran `hand-git-view.test.ts`, `screenshots.test.ts` and its probe alone, as its spawn prompt asked | `apps/desktop/test/` | the orchestrator, in its runs on the real path and its broad run |
| Whether the three rows of `## Not verified` that name the proofer of round 1, and that round 1 answered by reading, close on that reading or name another answerer | `agentory/threads/1796457117-a-person-cannot-stage-one-hunk-commit-or-push-from-the-view/gaps.md:10-13` | the orchestrator |

What comes due once finding 1 is fixed: a round reads the fix, and then the orchestrator's runs on the real path, its broad run and the inspector's spawn, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them.

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/test_tmp_round3.test.ts`, in `apps/desktop` of a `git clone --no-local` at the target under the round's scratch folder. The probe starts the built app on a repository whose work item's worktree holds `mode.sh` made executable and `link.txt` replaced by a link to `target.txt`. It draws "Not staged", presses each control by pointer, and draws "Staged". | 1 passed, exit 0. It drew and staged as the confirmations' paragraph on the open row of `gaps.md` says. The probe file stays under the scratch folder. |
| `OWLERY_BACKGROUND=1 OWLERY_SCREENSHOTS=1 OWLERY_SCREENSHOT_DIR=<the round's scratch folder>/shots-1 caffeinate -s -i node scripts/test-in-electron.mjs test/screenshots.test.ts`, in the same clone | 1 passed, exit 0; the two `staged` shots show no ring and no caret |
| The same command into `shots-2`, run right after | 1 passed, exit 0; the two `staged` shots show no ring and no caret |
| `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/hand-git-view.test.ts`, in the same clone, unmutated | 3 failed, 8 passed, exit 1: the backtick case at line 269 on `Cannot read properties of null (reading 'getBoundingClientRect')`, then scenario 17's case at line 283 and the commit's case at line 306 on the untracked `linted.txt` it left |
| The same command with the backtick case's test changed in the clone to hold the page's `readDiffFiles` half a second before its first press and to print the bar once the refusal shows | Printed `{"reading":true,"control":false}`, and the case failed at its second press, 3 failed and 8 passed, exit 1. The file was put back; `git hash-object` printed `2fb1d7f6`, the target's blob. |
| The same command with both `:not([aria-disabled="true"])` taken out of `index.html:85-86` | 2 failed, 9 passed, exit 1: the lapse case at line 348 on `under` `0.13` and `pressedDown` `0.05` against `0.08` at rest, and the case after it on the state it left. `git hash-object` printed `1454a5ef` for `index.html` before the mutant and after. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0`, in the worktree | named `apps/desktop/src/daemon/daemon.ts` (981, 968 at the merge base), `apps/desktop/src/renderer/index.html` (1614, 1603), `apps/desktop/src/renderer/renderer.ts` (803, 795) and `apps/desktop/test/screenshots-views.ts` (817, 780), exit 0 |
