# CI fix: 1796457118-a-person-cannot-send-line-comments-as-one-message

## What this pass found

**The `app` job of pull request #960 failed twice at `6d570bb2` with the same seven cases.** The four of `apps/desktop/test/hand-git-view.test.ts` and the three of `apps/desktop/test/line-comments-view.test.ts` passed on this machine, the broad gate at `06a1e156` among those runs. The two logs the coordinator saved are byte-identical. The window is not the cause: `test/built-app.ts#BuiltApp.start` checks that the page is 1440 by 900. A run with the page's focus emulated passed all fifteen cases (`ci-fix/probe-focus.txt` of the scratch folder). The hosted runner was slower: each app file that passed took 1.1 to 2.3 times as long as in #955's job (`diff-view.test.ts` 18.4 s against 35.9 s). So the runs below slow the renderer sixfold with `Emulation.setCPUThrottlingRate`, as `built-app-navigation.test.ts` slows it for its own case.

**In each file, one case failed first, and the cases after it failed because they read the state it left.** Under the sixfold slowing the four failures of `hand-git-view.test.ts` came back with the same messages, at this branch's head and at the base `103c14d1` alike (executed: `ci-fix/probe-slow.txt` and `ci-fix/base-slow.txt`, 4 failed of 11 each). The first failure is the `Tab never reached` one. Its case stages nothing more, so the next three cases start from an index they do not expect. In `line-comments-view.test.ts`, the first case failing at its line 311 leaves four pending comments in place of three. The second case then waits for "3 comments" in vain and sends no batch. The third case then counts two cards on `story.txt` where it waits for one.

**Defect of the window: an edit open in the list of pending comments lost the keyboard where the tab drew its bar again (`a782f042`).** The bar takes the element of the count and the list at every draw (`line-comments.ts#commentControls`). Moving that element takes the keyboard from a field inside it. Only `redraw`, after the comments were read again, gave the keyboard back. The bar is drawn again whenever the head, the changes or a pane's state move (`view/diff.ts#changesKey`), and none of those reads the comments again. On the runner, such a draw came after the other window's edit had drawn the list again, so the case read the keyboard on the page itself. A commit from a shell while the edit holds the keyboard showed it at normal speed: the first case failed with "expected false to be true", then the second at "3 comments" and the third at "the card of the comment on the second line", the same three as the runner (executed: `ci-fix/red-bar.txt`). `commentControls` now queues `keepTyping` for after the bar stands in the page, as `commit-bar.ts` gives its field the keyboard back. That return would also have taken the keyboard back from a button the person moved to, once a draw removed the button. So a field now gives up its claim on the keyboard when it loses focus to another element (a `focusout` whose `relatedTarget` is not null). It keeps the claim when it simply leaves the page. This makes phase 3's sentence hold: "where the person moved the keyboard to another element, that element keeps it". The case now moves the head twice with an empty commit while each ask for a file's lines is held back (`f4f7ad60`). The first time "Refresh" holds the keyboard, and the keyboard stays on the page. The second time the list's edit holds it, and the edit gets it back. This is a decision within `frame/design.md` *Scope* item 10, against `docs/design.md` *Components and their states*. That section gives the composer the keyboard back where the tab draws the file again, and gives the card's edit field what the composer has. No sentence of the policy documents changes.

**Defect of the cases: two assumed that something was already drawn.** `hand-git-view.test.ts` pressed Tab from two.txt's file control as soon as that control held the keyboard. The file's lines are only asked for once the list is drawn. On a slower window, Tab ran past the end of the page before the hunks' controls stood in it. A log of focus, draws and sends showed it: the Tab's `focusout` had no `relatedTarget` and the button was still in the page (executed: `ci-fix/probe-log.txt`). The case now waits for the hunk's control and for the keyboard on the file's control first (`60570632`). The send case of `line-comments-view.test.ts` ended before the tab had read its list at the head that the send's commit moved. The third case scrolled to `story.txt`. Then the list read at the new head drew `trail/comments/batch-1.md` above it, and with the scroll kept, `story.txt` dropped out of view and was never drawn (executed: `ci-fix/probe-card2-*.txt`). The send case now waits for the batch's record in the list (`a782f042`).

**Mutation.** `agentic mutate apps/desktop/src/renderer/line-comments.ts` ran over the first case, with the file's hash `21b3d093` before and after. Removing the queued `keepTyping` went red at "expected 'the page' to be 'the edit'". Turning the `focusout` handler into `void event` went red at "expected 'the edit' to be 'the page'" (executed: `ci-fix/mut2/mutate.txt`, 2 red of 2). The first mutation run, before the hold of the files' reads, left the first mutant green: a file drawn again had given the keyboard back first (`ci-fix/mut/mutate.txt`). That run led to `f4f7ad60`.

**Runs at `f4f7ad60`.** Both files at normal speed: 15 passed (executed: `ci-fix/final-normal.txt`). Both files slowed sixfold, twice: 15 passed each time (executed: `ci-fix/final-slow-1.txt`, `ci-fix/final-slow-2.txt`). `pnpm --filter @owlery/desktop run typecheck` exited 0 (executed). `pnpm --filter @owlery/desktop run test:app` passed: 33 files and 315 cases, 3 files and 11 cases skipped, exit 0 (executed: `ci-fix/test-app.txt`).

## The hosted runner at `aa1b62a0`

**The `app` job of run 47592780940 failed at `aa1b62a0` with three cases, and the sixfold slowing had not matched the runner.** The coordinator's log is `ci-960/app-run3-aa1b62a0.log` of the scratch folder.
- The commit case of `hand-git-view.test.ts` read `HEAD^` at its line 313 and found another commit than the head before ⌘↩.
- The first case of `line-comments-view.test.ts` failed at its line 223, where `story.txt`'s control of the removed line 1 was not in the page.
- The second case of `line-comments-view.test.ts` found no `line-comments.json` in the run folder, because the first case had stopped before its first save.

The runs of this section slow the renderer fifteenfold, and they run the app clamped to the utility class of the processor with its disk throttled (`taskpolicy -c utility -d throttle`). The background class, `taskpolicy -b`, kept every case from starting at all (executed: `ci-fix-2/probe-bg-1.txt`).

**The comments cases pressed and read lines of a file the tab was drawing again (`40206cf6`).**
- Under the slowing, the file at `c2482345` failed at its line 185 and then at the second case's run folder (executed: `ci-fix-2/probe-r15.txt`). One logged run failed with the runner's own error at line 223 (executed: `ci-fix-2/probe-log-3-2.txt`).
- A second client of the daemon showed the cause. At the first case's start, the daemon still held the work item as it was made: no commit, and changes of no file. It sent the head of `beforeAll`'s commits about 300 ms later (executed: `ci-fix-2/probe-log-5-3.txt`).
- When the window learns that head, the key of `view/diff.ts#changesKey` moves. The tab then reads its list again, and every file is drawn again once its lines arrive. A press in between finds no element.
- One run logged another order (executed: `ci-fix-2/probe-log-4-1.txt`). The window's facts named the head before the Changes tab opened, and the window then heard an empty reading of the work item and the head again, 58 ms apart. I did not find what sent the empty reading.
- `openChanges` now opens the tab once `#view-detail` names the branch's head among its commits and lists changed files.
- Each press, Shift press, double press and focus of an element now waits until the element stands in the page (`drawn`, `focusOn`).
- With these waits, the file passed five runs in a row under the same slowing (executed: `ci-fix-2/fixed-r15-*.txt`).

**The commit case gave the commit five seconds to land (`40206cf6`).**
- `gitShows` read git for at most five seconds. The daemon commits in the worktree's turn (`daemon-hand-git.ts#commitStaged`), so on a slower machine the commit lands later than that.
- A pre-commit hook that sleeps six seconds made the case at `c2482345` fail with the runner's error, a hash compared with the head before (executed: `ci-fix-2/probe-hook-old.txt`).
- The case now waits until the bar says "Committed", which the daemon answers only after `git commit` exits, and then reads git. `gitShows` now waits as long as the file's other waits, 30 s.
- With the same hook, the file at `40206cf6` passed (executed: `ci-fix-2/probe-hook-new.txt`).
- The file's presses and focuses of a hunk's or a line's control also wait for the element now.

**No product defect was found in this pass.** The defects below are in the base's code, and they stand as leftovers for the orchestrator.
- The daemon reads a branch's head some time after a commit, and the window draws what it is told. The case waited for neither.
- A read again blanks every file of the tab, for each move of the head, the changes or a pane's state.
- The empty reading that the window heard once, after the head was already known.
- The case of `hand-git-view.test.ts` that waits one second to see that no refusal comes is the base's, and this pass left it as it stands.

**Runs at `40206cf6`.**
- Both files at normal speed: 15 passed (executed: `ci-fix-2/final-normal.txt`).
- Both files under the slowing above, twice: 15 passed each time (executed: `ci-fix-2/final-slow-1.txt`, `ci-fix-2/final-slow-2.txt`).
- `pnpm --filter @owlery/desktop run typecheck` exited 0 (executed).
- `pnpm --filter @owlery/desktop run test:app`: 33 files and 315 cases passed, 3 files and 11 cases skipped, exit 0 (executed: `ci-fix-2/test-app.txt`).
- The `app` job on the hosted runner at the head that carries this section: unverified. It is the orchestrator's run (`gaps.md` *Not verified*).
