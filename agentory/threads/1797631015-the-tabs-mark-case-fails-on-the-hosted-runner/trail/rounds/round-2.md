# Review round 2: 1797631015-the-tabs-mark-case-fails-on-the-hosted-runner

```aicd
target: 46e954ee0, fixes 3b887bc48..46e954ee0
```

This is the verifying round after round 1. Its range holds the fix pass (`a1381ce72`, `a28aec3e5`), the close of round 1 (`5bdfa8020`), and the orchestrator's two commits (`73a8d2d42`, `46e954ee0`). The fix pass changed `apps/desktop/test/unsaved-edit-kept.test.ts` alone. The orchestrator's commits changed the work item's `gaps.md`, `docs/roadmap.md` and `docs/roadmap.ko.md`. The range holds no merge of the base.

Carried from round 1, not re-established: the coordinates of the product change in `apps/desktop/src/renderer/work-item-view.ts#showView`, which the range does not touch, and the seams round 1 listed there. Every verdict below was reached at `46e954ee0`. The list of holds and releases was derived again by running round 1's `evidence: executed` command at this target.

## Findings

### 1. A page loaded anew between a case's own hold and its release no longer fails at the release, so the case fails later at a daemon wait that does not name the new page

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/unsaved-edit-kept.test.ts:148-149`
evidence: read `apps/desktop/test/unsaved-edit-kept.test.ts:148-149`, `apps/desktop/test/unsaved-edit-kept.test.ts:255-259`, `apps/desktop/test/unsaved-edit-kept.test.ts:421-428`, `apps/desktop/test/unsaved-edit-kept.test.ts:473-479`, `apps/desktop/test/built-app.ts:332-334`, `apps/desktop/test/built-app.ts:540-547`, `apps/desktop/test/waits.ts:75-80`, `docs/testing.md:99`; executed `git grep -n -e "holdSends(" -e "releaseSends()" -- apps/desktop/test`, `git grep -n -F "heldSends ??" -- apps/desktop/test`, `git grep -n -F "loaded since its last hold" -- apps docs`
regression: round-1#1
recurs: round-1#1
```

Why it matters: the unit is `releaseSends` of `apps/desktop/test/unsaved-edit-kept.test.ts:148-149`, which `a1381ce72` changed. Every case that holds the page's sends also calls `releaseSends` itself, in the same case, except the case of the hold at `:718` (the list `git grep -n -e "holdSends(" -e "releaseSends()" -- apps/desktop/test` printed). At `5b0f20251`, a page that loaded anew between such a hold and its release had no `window.heldSends`. The release then threw `Cannot read properties of undefined (reading 'splice')`. `BuiltApp#evaluate` turns a thrown expression into an error (`apps/desktop/test/built-app.ts:332-334`). It adds to that error that the page loaded anew and how it came (`apps/desktop/test/built-app.ts:540-547`). So the case failed at its release and named the new page, as `docs/testing.md:99` asks of a failure where the page loaded anew.

At `46e954ee0`, `(window.heldSends ?? []).splice(0)` resolves with nothing sent, and the case goes on. The messages the old page held are lost with it. Where the case's next step is the daemon's wait, it fails there and names no page. Two spans show this. In the U7/U8 case, the release at `:427` is followed by `kept(...)` at `:428`. In the U7/U13 case, the release at `:478` is followed by `noneKept()` at `:479`. Each waits through `until` of `apps/desktop/test/waits.ts:75-80`, whose message reads "timed out after ... waiting for the daemon keeping the edit of notes.txt" or "the lists naming no unsaved edit". That is the class round 1's finding named: a case that fails at a wait and names that wait in place of the cause.

The hook does not need the `?? []`. The hook's `.catch(() => undefined)` at `:258` already takes a release that throws on a page with nothing held, and the fix pass's close says so too: "neither is seen apart from the other". So the `?? []` only changes the cases' own calls of `releaseSends`, and the only change it makes there is to remove the failure that names the new page. No passing case depends on it, because a passing case at `5b0f20251` never called `releaseSends` on a page without `window.heldSends`. Such a call threw there.

Set beside the frame: `frame/design.md` *Scope* item 2 has the U7/U13 case hold the page's sends until it has read the mark, and release them before it reads that the daemon keeps no edit. The frame says nothing of a page that loads anew in between. The fix pass applied the paste-ready fix of round 1's finding 1 here as round 1 wrote it, so the defect came from that round's snippet and not from the frame.

`git grep -n -F "heldSends ??" -- apps/desktop/test` prints `:149` alone. `git grep -n -F "loaded since its last hold" -- apps docs` prints the comment at `:148` alone. That search is a sample, since a statement in other words escapes it. The fix below covers both lines. The hook's comment at `:255` says "a page loading anew holds nothing". That stays true, because the hook's `catch` takes the throw.

```ts
// apps/desktop/test/unsaved-edit-kept.test.ts:148-149, in place of the two lines there
  /** Sends the messages the page held, in their order, and sends each later one at once. A page loaded anew since the hold holds no list, and the call fails, naming the new page (`built-app.ts#BuiltApp.evaluate`). */
  const releaseSends = (): Promise<unknown> => app.evaluate(`(() => { window.holdingSends = false; for (const [socket, data] of window.heldSends.splice(0)) window.sendOf.call(socket, data); })()`);
```

Precondition: none beyond the hook's. The hook at `:256-259` keeps its `catch`, which takes that failure after a case that has already failed.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: after a failed case, the hook at `apps/desktop/test/unsaved-edit-kept.test.ts:256-259` sends what the page held, so the cases after a failed read between a hold and its release no longer fail at a wait in its place. It acts only where `task.result?.state` is `fail`. In vitest 4.1.12, which `apps/desktop/package.json:61` pins, the runner sets the case's `state` to `pass`, or to `fail` through `failTask`, before it calls the `afterEach` hooks (`node_modules/.pnpm/@vitest+runner@4.1.12/node_modules/@vitest/runner/dist/chunk-artifact.js:2950-2974`, `read`). The answer's list of the class is whole, because it comes from the command round 1 ran, run again here. `git grep -n -e "holdSends(" -e "releaseSends()" -- apps/desktop/test` (`executed`) prints the twelve holds at `:407`, `:421`, `:439`, `:473`, `:490`, `:506`, `:527`, `:638`, `:672`, `:690`, `:718` and `:765`. The hook runs after each case, whichever of them fails. The `!alive(app.pid)` guard covers the two cases that quit the app at `:727` and `:753`. The hook leaves no failed case of a quit app waiting for a page that never answers. The fix pass's mutants 3 and 4 hold that guard. Mutants 1 and 2 hold the hook itself: with a failed U6 read, the cases after U6 pass with the hook and fail at a wait without it. Each replaced text is the seam, and each command runs the file on both sides, so the round read those breaks as claims and ran none again. The fix replaces no mechanism and answers no race, and its close names no surviving mutant. Finding 1 above is a regression in the unit `releaseSends`, which the same fix changed, so two lines name this finding.

What matched: the fix diff changes no passing case. The hook returns at its first line for a case that passed. Each case's own `releaseSends` runs on the page its `holdSends` set `window.heldSends` on, so `?? []` does not change what a passing case sends (`apps/desktop/test/unsaved-edit-kept.test.ts:142-149`, `:256-259`, `read`). Finding 1 is about failing cases alone.

What matched: the issue's first *Done when* item is shown on the hosted runner, and the run stands for the head. `gh pr view 1584 -R MichaelYcJo/owlery --json ...` (`executed`) reads the draft into `main` at head `5b0f202511beae8cd7c8f52a8e8ef76ae5a9b891`, closed unmerged at 22:44:52Z on 2026-12-18. Its `app` job succeeded at 22:42:29Z, and `unit (1)` to `unit (3)`, `changes`, `records`, `slowdowns` and `check` succeeded too. The `app` job's log (`gh run view --job 155507124761 -R MichaelYcJo/owlery --log`, `executed`) shows `test/unsaved-edit-kept.test.ts (19 tests)` passed, the U7/U13 case among them. `frame/plan.md` *Phases* row 1 ends the run passed at the first `app` job in which that case passed. Between `5b0f20251` and `46e954ee0`, `git diff` changes in code only the test file's hook and `releaseSends`, and neither changes a passing case (the line above). So the closed A5 row of `gaps.md` holds for the head. `docs/testing.md:231` has the draft closed at the inspection, and the orchestrator closed it when the run ended. No rerun was owed under the plan's cell, so nothing waits on the draft.

What matched: the roadmap sentences hold. The row of release 0.10.4 in `docs/roadmap.md:85` says the tab "Files" loses its unsaved mark in the drawing that lets an edit go, where a case of #1205 had read it still there on the hosted runner of the release's pull request. `docs/roadmap.ko.md:85` says the same, at the same place in the row. Both match the product change and issue #1581, which quotes that case reading `"tab": true` at the hosted run of #1580 (`read`).

What matched: the fix diff's new unit is the hook, and its seams are vitest's result state and the page's held sends. The fix pass's four mutants hold both seams (*Confirmations* above). This round broke neither again.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.4` (`executed`) printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.10.4." and exited 0. It named no file to judge. `apps/desktop/test/unsaved-edit-kept.test.ts` holds 791 lines (`wc -l`, `executed`).

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.4` (`executed`) printed no line and exited 0, so there is no candidate line to judge.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The issue's second *Done when* item: whether the release's pull request into `main` passes its `app` job once this work item merges into the release branch. Its row of `gaps.md` names the act and the party as the plan's cell does. | `agentory/threads/1797631015-the-tabs-mark-case-fails-on-the-hosted-runner/gaps.md` *Not verified* | the orchestrator of the release |
| The broad gate: the whole suite, the repository-wide lint and the typecheck at the audited commit. The fix pass claims its narrow runs only, and the suite is `unverified`. | `agentory/threads/1797631015-the-tabs-mark-case-fails-on-the-hosted-runner/trail/rounds/round-1.md` *Findings* 1, its close | the orchestrator |

Finding 1 stays open until a fix pass closes it. Once nothing stays open, the orchestrator's broad run comes due, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives, and then the inspector's spawn.

## Probes

| Command | Result |
|---|---|

The round ran no probe and no break. Reading settled finding 1: the throw path at `apps/desktop/test/built-app.ts:332-334` and the `?? []` at `apps/desktop/test/unsaved-edit-kept.test.ts:149`. The fix pass's close holds the breaks of the hook.
