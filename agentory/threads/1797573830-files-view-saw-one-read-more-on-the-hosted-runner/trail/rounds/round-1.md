# Review round 1: 1797573830-files-view-saw-one-read-more-on-the-hosted-runner

```iadd
target: 7c4927b67 against release/v0.10.3
```

This is the work item's first round, so no fact is carried from an earlier round. Every verdict below was reached at `7c4927b67`.

## Findings

### 1. The first case's check that the Files tab asks nothing at the view's opening no longer sees the opening

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/files-view.test.ts:166-170`, `apps/desktop/test/files-view.test.ts:180-184`
evidence: executed in `apps/desktop`, with a break of `src/renderer/work-item-view.ts:220` that sends one `readFolder` for the worktree's top at the view's first drawing while the Files tab is not in front and draws nothing: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/files-view.test.ts -t "asks nothing until its tab"` passed (1 passed, 8 skipped); read `apps/desktop/src/renderer/sidebar.ts:174`, `apps/desktop/test/files-view.test.ts:64-67`
```

Why it matters: the first case is named "asks nothing until its tab is in front", and its `expect(await sent()).toEqual({ readFolder: 0, readWorktreeFile: 0 })` at `apps/desktop/test/files-view.test.ts:184` is the line that holds that claim. At the base, the page's `send` was wrapped first and the case's `openView(shown)` then opened the view, so a read sent when the view opens was counted and failed that line. At the target, the setup opens the view at `apps/desktop/test/files-view.test.ts:166`, before the wrap at line 170. The case's `openView(shown)` at line 180 then presses the sidebar line of the work item already in view, and `apps/desktop/src/renderer/sidebar.ts:174` ignores that press (`if (workItemId !== held.viewing) actions.openView(workItemId);`). Its wait on `viewOf(title)` (line 66) was true before the press. So no view opening happens after the wrap, and line 184 counts nothing from the opening.

The break above shows it. A window that asks the daemon for the worktree's top whenever a view opens, with the Files tab behind, passes the whole first case at the target, because its read went out before the wrap. A second break, which draws the Files tab's place at every drawing of the view (`showFiles` called with no test of the tab in front), was caught at the target only by the `place()` check at line 185, and `sent()` at line 184 read zero reads there too. The phase record claims that "no case reads the difference" of the view being left open (`trail/phases/phase-1.md:11`). The first case does read it, since its count no longer starts before the view opens.

The fix keeps the setup's wait and the open view, and wraps `send` before the setup opens the view. Then every read from the view's first opening onward is counted, as at the base. Nothing else in the setup sends a read of the Files tab before the case presses it, because the tab is never in front during setup (`apps/desktop/src/renderer/work-item-view.ts:220`). The file's opening comment already says that the wrap comes before the setup opens the view (lines 14 to 21), so it needs no change. The comment at line 180 is the one other statement of the old order.

```ts
    rmSync(gone.worktree, { recursive: true, force: true });

    // Each read of the Files tab the page sends from here on is noted with its type and its path, the reads the view's opening would send among them.
    await app.evaluate(`(() => { window.sentOfFiles = []; const send = WebSocket.prototype.send; WebSocket.prototype.send = function (data) { try { const message = JSON.parse(data); if (["readFolder", "readWorktreeFile"].includes(message.type)) window.sentOfFiles.push(message); } catch {} send.call(this, data); }; })()`);

    // The daemon finds the commit above at its next timed read, and the crafter's place that read starts puts the inspection sheet's tab in the strip; the cases read the strip as it stands once that is drawn.
    await openView(shown);
    await app.until(`[...document.querySelectorAll("#place-tabs .tab .label")].some((label) => label.textContent === "Inspection sheet")`, "the inspection sheet's tab in the strip, once the daemon read the commit");
  }, 180_000);
```

The first case can keep its `openView(shown)` as a guard that the view is in front. Its press does nothing while that view is already open (`apps/desktop/src/renderer/sidebar.ts:174`), and a comment above it can say so.

```iadd
verdict: fixed b9b2654fc
answer: The setup of `apps/desktop/test/files-view.test.ts` now wraps the page's `send` first, then opens the shown work item's view, then waits for the inspection sheet's tab, so the first case's count at its `sent()` line holds every read from the view's first opening on, as at the base. The first case keeps its `openView(shown)` as a guard that the view is in front, and a comment above it says the press does nothing while that view is open (`apps/desktop/src/renderer/sidebar.ts:174`). The file's opening comment already put the wrap before the setup's opening, so it stands. Shown able to fail with the record's break C, made through the editing tool at `apps/desktop/src/renderer/work-item-view.ts` and put back through it after the run: after the line `if (placeInFront === "files") showFiles(workItem);` an `else` that sends one `readFolder` of the worktree's top (path empty) the first time each work item's view is drawn, drawing nothing; `dist` built again with `node build.mjs dist`; then in `apps/desktop`, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/files-view.test.ts -t "asks nothing until its tab"` failed: `AssertionError: expected { readFolder: 1, readWorktreeFile: +0 } to deeply equal { Object (readFolder, readWorktreeFile) }` at `test/files-view.test.ts:185`, the `sent()` line that holds the claim (at the target, the same break passed the case). After the break was put back, `git status --porcelain` printed nothing and `dist` was built again from HEAD. The fixed file then passed: 9 passed at full speed and 9 passed slowed. Sentences of `trail/phases/phase-1.md` that this fix makes false of HEAD stay as they read: "The wait stands at the end of `beforeAll`, before the page's `send` is wrapped. The first case's `openView` then clicks a line already in front." and the departure paragraph's "leaves the view open on that work item at that point", whose view is now opened after the wrap; HEAD holds the wrap first, then the open view, then the wait, and the case's press is still one on a view already in front. The `frame/design.md` S1 sentence the round's nit names is the framer's and is not edited here.
```

### 2. The changed built-app case was not run slowed, and the case that failed on the hosted runner was not shown red slowed

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797573830-files-view-saw-one-read-more-on-the-hosted-runner/frame/plan.md:31`, `agentory/threads/1797573830-files-view-saw-one-read-more-on-the-hosted-runner/trail/phases/phase-1.md:26-33`
evidence: executed `grep -c SLOW agentory/threads/1797573830-files-view-saw-one-read-more-on-the-hosted-runner/trail/phases/phase-1.md` printed 0; read `docs/testing.md:188`, `agentory/threads/1797573830-files-view-saw-one-read-more-on-the-hosted-runner/frame/plan.md:31`
```

Why it matters: `docs/testing.md:188` asks two runs of this phase. "A phase that adds or changes a case of the layers `process`, `daemon`, `pty` and `app` runs its file slowed once before it hands back", and "A crafter who fixes a case that failed on the hosted runner or under load shows it red the same way first". Phase 1 changes the first case of `apps/desktop/test/files-view.test.ts`, a file of the `app` layer, and that case is the one that failed on the hosted runner. The *Verified by* cell of phase 1 (`frame/plan.md:31`) names only full-speed runs, and the phase record (`trail/phases/phase-1.md:26-33`) shows only full-speed runs. Both its red run, the `agentic mutate` of the wait, and its green run are full-speed runs. The slowed run is the one the documents chose for timing cases like this one, so the claim that the case now holds on a slower machine rests on reading alone. A fix pass or an inspector that acts on the cell as it stands would skip that run too.

The orchestrator corrects the cell by a correction row, and the fix pass takes the two runs from `apps/desktop` and writes each in its close:

```sh
# The file as it stood at the base, run slowed, by contract rule 22's forms; <scratch> is the fix pass's scratch directory, and <root> the worktree.
GIT_INDEX_FILE=<scratch>/index git -C <root> read-tree HEAD
GIT_INDEX_FILE=<scratch>/index git -C <root> restore --source=d0c815568 --staged --worktree -- apps/desktop/test/files-view.test.ts
(cd <root>/apps/desktop && OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/files-view.test.ts)
GIT_INDEX_FILE=<scratch>/index git -C <root> restore --source=HEAD --staged --worktree -- apps/desktop/test/files-view.test.ts
# The file at the fix's commit, slowed, from apps/desktop:
OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/files-view.test.ts
```

A slowed run at the base that passes does not show the case red. The close then says so, quotes the run, and names what made the hosted runner differ, rather than claiming the slowed run as the red run.

```iadd
verdict: fixed 43048967a
answer: The orchestrator's commit 43048967a rewrote the Verified by cell of phase 1 (`frame/plan.md:31`) to name the slowed run and the case's red shown slowed at the base. The two runs of the round's paste-ready fix were taken from `apps/desktop`, the base's file put in place with contract rule 22's scratch-index forms (`read-tree HEAD`, `restore --source=d0c815568 --staged --worktree -- apps/desktop/test/files-view.test.ts`, the run, `restore --source=HEAD` with the same index; `git status --porcelain` printed nothing before and after). At the base, `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/files-view.test.ts` exited 0: `Tests  9 passed (9)`, the first case 3386 ms, after 312 s of waiting for the machine's slots. So the slowed run at the base did not show the case red, and this close does not claim it did. What made the hosted run differ is not the case's speed: the strip's fourth tab comes from the daemon's timed read, which runs every 3 s (`apps/desktop/src/daemon/daemon-reads.ts:162`), and the case reads the strip only if that read has not yet found the commit; the failure needs that read to land before the case's first read of the strip, and one run's start does not fix where in the 3 s tick the case starts. The red the round measured stays the round's probe (a 5 s wait at the case's start, base, strip read of four tabs) and the phase's `agentic mutate` of the wait. At the fix's commit `b9b2654fc`, `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/files-view.test.ts` exited 0: `Tests  9 passed (9)`; the same file at full speed passed 9 of 9; `node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts` passed 24 of 24; `pnpm run typecheck` in `apps/desktop` exited 0. The phase record names only full-speed runs and stays as it reads, since it states what the phase found at its commit; the slowed runs stand in this close.
```

## Confirmations

What matched: whether the change does what the issue asks. The thing more in the hosted run is the inspection sheet's tab, which the daemon's timed read of the setup's commit adds to the strip. At the base, with a 5 s wait added at the start of the first case, the first strip read got `["Inspection sheet","Changes","Files","Shell"]` (executed, *Probes*). The setup now waits for that tab before any case runs (`apps/desktop/test/files-view.test.ts:166-167`). The case reads the strip with it (lines 183 and 189), so it counts only what its own presses make. The cause is named in the setup's comment (line 165) and the file's opening comment (lines 18 to 21) (read).

What matched: whether what worked before still works. The diff changes no product code: `git diff --stat origin/release/v0.10.3...HEAD` names `apps/desktop/test/files-view.test.ts` and the work item's records alone (executed). The setup's wait goes through `BuiltApp#until` with the harness's bound for a state, `STATE_MS`, 30 s, against the daemon's 3 s interval (`apps/desktop/src/daemon/daemon-reads.ts:162`), so it reads a state and not a time (read).

What matched: the Files tab's key and the strip come in one message. The daemon keeps the head, the commits, the changes and the count of build commits together before it tells clients (`apps/desktop/src/daemon/daemon-reads.ts:293-294`). So once the sheet's tab is drawn, `changesKey` (`apps/desktop/src/renderer/view/diff.ts:134`) already holds the new head. No later read before the case's own commit in scenario 7 moves that key. The worktree's uncommitted writes after the commit do not move it either, because `changes` is read from commits alone (`apps/desktop/src/daemon/daemon-reads.ts:300`) (read).

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3` named no file: "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.10.3" (executed).

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` printed no line, and exited 0 (executed).

No new test case: the diff rewrites one setup and two assertions of an existing case, so no case is read against its group.

## Nits

| What differs | Location |
|---|---|
| S1 has the first case open the view and then press Files. At the target the setup opens the view, and the first case's press of the view's line does nothing (`apps/desktop/src/renderer/sidebar.ts:174`). The fix of finding 1 keeps the view opened by the setup, so the sentence stays different from the build. | `agentory/threads/1797573830-files-view-saw-one-read-more-on-the-hosted-runner/frame/design.md` *User scenarios & acceptance* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the first case passes on the hosted runner, in the `app` job of `check` on the release's pull request into `main` (S4). No run of this round reaches the hosted runner. | `agentory/threads/1797573830-files-view-saw-one-read-more-on-the-hosted-runner/gaps.md` *Not verified* | the orchestrator, once the work item has merged into the release branch |
| The broad gate. The phase record's full suite label is the orchestrator's to answer, and this round ran no whole suite. | the work item's `trail/gate.md`, not yet written | the orchestrator |

## Probes

Each run below went through the repository's launcher in `apps/desktop`, in the work item's worktree. Each edit was made through the editing tool and put back from `HEAD` after the run. `dist/` was then built again from `HEAD` with `node build.mjs dist`, and `git status --porcelain` printed nothing.

| Command | Result |
|---|---|
| At the base `d0c815568` for `apps/desktop/test/files-view.test.ts` alone, put in place with a scratch index (contract rule 22), with `await new Promise((resolve) => setTimeout(resolve, 5000));` added as the first line of the first case: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/files-view.test.ts -t "asks nothing until its tab"` | 1 failed: `expected [ 'Inspection sheet', 'Changes', …(2) ] to deeply equal [ 'Changes', 'Files', 'Shell' ]` at `test/files-view.test.ts:178`, the base's first strip read. The fourth tab is the sheet's, and it comes from the time alone. |
| Break at the target: `src/renderer/work-item-view.ts:220` changed from `if (placeInFront === "files") showFiles(workItem);` to `showFiles(workItem);`, then the same command | 1 failed, at `test/files-view.test.ts:185`, `place()`: `expected { shown: false, parts: 2, editors: +0 }`. Line 184, `sent()`, had passed with no read counted. |
| Break at the target: `src/renderer/work-item-view.ts:220` kept, followed by an `else` that sends one `readFolder` of the worktree's top the first time each view is drawn, drawing nothing, then the same command | 1 passed, 8 skipped: no case failed on the break (finding 1). |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3`, from the worktree's top | exit 0, no file named |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3`, from the worktree's top | exit 0, no line printed |
