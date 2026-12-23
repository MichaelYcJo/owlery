# Review round 1: 1798062725-three-cases-hold-under-load

```aicd
target: cbbee0c93342ca52a38670ab95d11d1a162dfced against origin/release/next
```

`<scratch>` below is the round's scratch directory, outside the repository. Every break and probe ran in a clone of the target there.

## Findings

### 1. The kept plan's case counts a call that the plan of the version typed never makes, so it passes when that plan is dropped

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/test/release-dialog.test.ts:241`, `apps/desktop/test/release-dialog.test.ts:242`, `apps/desktop/test/release-dialog.test.ts:244`, `apps/desktop/test/release-dialog.test.ts:249`, `apps/desktop/test/release-dialog.test.ts:257`, `apps/desktop/test/release-dialog.test.ts:259`, `agentory/threads/1798062725-three-cases-hold-under-load/frame/design.md:9`, `agentory/threads/1798062725-three-cases-hold-under-load/frame/design.md:27`, `agentory/threads/1798062725-three-cases-hold-under-load/frame/grounding.md:50`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-dialog.test.ts` in `apps/desktop` with `apps/desktop/src/renderer/release-dialog.ts:116` comparing `JSON.stringify(held.releases)`, and `git grep -n -F "two plans" -- agentory/threads/1798062725-three-cases-hold-under-load apps/desktop/test/release-dialog.test.ts`
```

Why it matters: the case exists to show that a read of the milestone drops no plan of the version typed (#1238). It cannot show that, and after this change its count can no longer move at all.

- The case types `0.9.0` while release 0.8.0 stands open on `release/next`. `apps/desktop/src/daemon/daemon-releases.ts:212` finds 0.8.0 as the holder of that branch, and line 213 refuses the plan. The one call the case counts, `milestoneTitled`, comes after that refusal. The plan the case keeps is the refusal's sentence.
- The probe broke the rule the case is named for: the dialog compared the releases with what the daemon read of the milestone left in, so each read dropped the plan. The window sent the plan of `0.9.0` twice, the count was 15 before and 15 after, and all six cases of the file passed. In the unbroken run the count rose by one in this opening, from 14 to 15, and that one call is the setup's.
- So the count only ever rose by the setup's late call, which is the failure #1707 reports. The wait this change adds removes that failure and leaves nothing the count can catch. The refusal came with #1746, after the case was written, so the gap is older than this change. The change states the opposite of it.
- #1707's *Done when* asks that the comment say which calls the case counts. The new comment names "the calls of two plans of this opening", with "the one of the version typed" among them. The count holds one, the setup's.

The search printed the comment, *Scope* item 1 and the grounding's row on counting the setup's call out. It also printed the changelog's sentence that the dialog asks two plans, which holds. S1 states the same fact in other words, so the search is a sample. The fix pass owes the test. The orchestrator owes *Scope* item 1 and S1, which say what the count holds, and the grounding's row, since the two plans do not leave the same call. The sentence of `pr.md` on this case is to be read again once the count is changed.

The fix below counts the asks the window sends for the version typed. It was run in the clone: the file passed 6 of 6, and under the break above this case failed with `expected 2 to be 1`. It keeps what the replaced count was written to handle, a drop at either of the two draws, and it keeps the wait #1707 asks for.

One order stays open under it. A timed read of the release's close, once every two minutes, sets the `readAt` of the release's `close`, which the dialog's comparison does not leave out, so the next lists drop the plan. A probe that made such reads come after the count saw the plan of `0.9.0` sent twice. That is the product's defect and outside this work's *Scope*. It needs an issue of its own, and until it is fixed the new count can rise by one where such a read lands inside the case, which took about 0.7 s.

```ts
    // The daemon refuses the plan of the version typed while release 0.8.0 holds release/next, before any call of `gh`, so the count is of the `planRelease` messages the window sends for that version: a plan the dialog drops and asks again adds one.
    await app.evaluate(`(() => { window.planAsks = []; const send = WebSocket.prototype.send; WebSocket.prototype.send = function (said) { const message = JSON.parse(said); if (message.type === "planRelease") window.planAsks.push(message.version); return send.call(this, said); }; })()`);
    const planAsks = (): Promise<number> => value<number>(`window.planAsks.filter((version) => version === "0.9.0").length`);
    await openDialog();
    // The dialog also asks the plan of release 0.8.0 as it opens, for the setup, which the count leaves out; the row says the setup once that plan has answered (#1707).
    await app.until(`${says}.some((sentence) => sentence.startsWith("A hand-over's work item "))`, "the row's sentence of what a hand-over's work item runs");
    await put("release-version", "0.9.0", "input");
    await app.until(`${plan} !== "" && !${plan}.startsWith("Asking")`, "the plan of the version typed");
    const planned = await text("release-plan");
    expect(await planAsks()).toBe(1);
    // ... the two refreshes, as they stand ...
    // A plan dropped at either draw reads "Asking what the release takes…" until the answer to its new ask comes, so once the plan reads as typed again a drop's ask stands in the count.
    await app.until(`${plan} === ${JSON.stringify(planned)}`, "the plan of the version typed after the two reads");
    expect(await planAsks()).toBe(1);
```

```aicd
verdict: fixed 5791b73a4
answer: the case counts the `planRelease` messages the window sends, in place of the calls of `gh`, and after the two refreshes expects one for `0.8.0`, the setup's plan, and one for `0.9.0`, the version typed. The record's fix was taken without its wait for the setup's sentence, since a message is counted as it is sent. The replaced count handled three things. A drop of the kept plan at either draw was its purpose, which the refusal of that plan had taken from it: with the dialog comparing `held.releases` whole, this case alone now fails, with `[1, 2]`. That the dialog asks the setup's plan once at an opening is kept: with the guard on `setupRequest` taken out, this case alone fails, with `[17, 1]`. `5791b73a4` had lost that one, which the inspection at `04ad71796` found, and `cd81d6154` holds it again. The setup's late call is dropped, as it is the failure #1707 reports. The mutation run of `5791b73a4` left two survivors of its eight breaks, which its hand-back named and this answer had not. One was that guard, which the base's case failed on. The other takes `handing !== undefined` out of `handOver`: every case of the file passes under it at `cd81d6154`, and with the file as the base `5bd26c997` holds it too, so this work lost nothing there, and #1928 names it. The comment says what the counts hold, and that a plan dropped at a new `readAt` of the release's `close` adds to one. *Scope* item 1, S1, the grounding's row, `changelog.md` and `pr.md` are corrected. The search for "two plans" prints this record alone. `trail/phases/phase-1.md` describes the change as the phase left it, its table's row F1 among it, and stays.
location: `apps/desktop/test/release-dialog.test.ts`
```

## Confirmations

What matched: whether the change does what the issues ask, finding 1 aside. For #1772, the case holds the first work item's gate until it has read the second's hold, and the daemon gives the base's turns in the order the work items were made (`apps/desktop/src/daemon/merge-turns.ts#mergeOrder`), so no late answer lets the second go first. The build shows this with a late answer of the stand-in and a slowed run, in place of the run under load #1772 names. The late answer gives the issue's own failure each time, which a loaded run would give now and then. For #1808, the time is named by a measure, and the end-to-end case took 3.4 s in this round's run beside another file.

What matched: whether what worked before still works. No product code changes. Read against the old cases at the base, each dropped fact but finding 1's has a case:

- The comparison A10 no longer asserts stood for the second judgment of the hold in `apps/desktop/src/daemon/daemon-pull-request.ts:718`. The `compare-held` case holds it. It waits for the comparison's call, reads that no hold stands yet, and lets the comparison go only after it has read the hold as stored, so its order is fixed at each step.
- The nine look-alike names are asked of both lists in one call. The check's own end-to-end lapse at them stands in `apps/desktop/test/pr-check-records.test.ts:513`, but for `pr.ko.md.txt`, which the call alone holds. The two arms of each side are held at the four heads.
- The snapshot's cleanup signals the same two ids and drops only the read before the signal.

What matched: whether a case that fails early leaves a process or a hold. A8 was made to throw while its gate ran, and the gate's process was gone after the run. The cleanups run in reverse, so the daemon closes and ends the gate's group first and the folder goes last. The held comparison ends once the stand-in's file is gone, as the file's other holds do.

What matched: whether the frame's account of each cause holds. The causes of #1772 (`apps/desktop/src/daemon/base-bring-up.ts:123`, a stopped chain frees the turn), of A10 (`apps/desktop/src/daemon/daemon-pull-request.ts:698`, a hold that stands at the first judgment asks GitHub nothing) and of the snapshot's cleanup hold in the code. The cause of #1707's failure holds too. What does not hold is what the count holds, which is finding 1.

A8's last wait does not tell what freed the turn: with `chain === "stopped"` taken out of `turnFreed` it still passed, since the read it asks for frees the turn on the holder's passed checks. The old case ended the same way, and `apps/desktop/test/base-bring-up.test.ts:93` holds the rule by a call, so nothing is lost.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so neither leaves a line to judge.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether #1707's case passes on GitHub's hosted runner | `apps/desktop/test/release-dialog.test.ts` | the release's own pull request, as `frame/plan.md` *Alternatives considered* leaves it |
| The whole suite, the lint and the typecheck over the change | the branch | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-dialog.test.ts`, the dialog's comparison of the releases keeping the milestone's fields, the case logging its count and each `planRelease` the window sent | 6 passed; the count 14 before the opening, 15 at the count and 15 at the end; the plans sent `0.8.0`, `0.9.0`, `0.9.0`; the plan kept is the refusal "Release 0.8.0 of this repository is open on release/next, …" |
| The same with the comparison as it stands | 6 passed; the count 14, 15 and 15; the plans sent `0.8.0`, `0.9.0` |
| The same with the comparison as it stands, and the close of the release read every 100 ms once the count was taken | 6 passed; the count 14, 15 and 15; the plans sent `0.8.0`, `0.9.0`, `0.9.0` |
| Finding 1's fix applied, the same command | 6 passed |
| Finding 1's fix applied, `agentic mutate apps/desktop/src/renderer/release-dialog.ts --replace 'held.releases.map(({ milestoneIssues: _reading, milestoneFailure: _failure, ...release }) => release)' 'held.releases'` over that command | red, the kept plan's case alone: `expected 2 to be 1` |
| `agentic mutate apps/desktop/src/daemon/base-bring-up.ts --replace ' \|\| holder.chain === "stopped"' ''` over `node scripts/test-in-electron.mjs test/daemon-bring-up.test.ts -t '\(A8\)'` | no case failed |
| `node scripts/test-in-electron.mjs test/daemon-bring-up.test.ts -t '\(A8\)'`, the gate writing its process id to `<scratch>`, the case throwing once that process was seen to run | the case failed at the throw, and no process ran under that id after the run |
| `node scripts/test-in-electron.mjs test/watch-merge.test.ts test/inspection-state.test.ts -t "holds the merge with the release's sentence\|takes the same names\|gives one answer"`, before any break | 3 passed; 0.8 s for the `compare-held` case and 3.4 s for the end-to-end one |
