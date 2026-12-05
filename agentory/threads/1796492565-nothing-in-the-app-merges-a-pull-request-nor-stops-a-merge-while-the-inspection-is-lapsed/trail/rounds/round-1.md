# Review round 1: 1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed

```iadd
target: 9378d3e35586a9a32fa506547178637f35c575aa against origin/release/v0.5.0
```

This round reads phase 1 and the fold of its leftovers, `origin/release/v0.5.0..9378d3e3`. Phases 2 and 3 wait for #64's and #66's merges into the release branch, and their absence is no finding here. It is the work item's first round, so no fact is carried from an earlier record: every coordinate below was opened at the target.

## Findings

### 1. No shot shows the view of a merged work item with "Archive", which acceptance row 12 and phase 1 promise and `docs/design.md` asks of a pull request that changes the window

```iadd
severity: must
kind: promise not shown
location: `apps/desktop/test/screenshots-views.ts`, `apps/desktop/test/screenshots.ts:12`, `docs/design.md`, `agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/gaps.md:12`
evidence: executed `ls agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/screenshots/` (six files: finished, merge-conflict and merge-lapsed, each dark and light), and read `agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/frame/design.md:96`, `agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/frame/plan.md:63`, `docs/design.md:546-548`, `apps/desktop/test/screenshots.ts:12`
```

Why it matters: acceptance row 12 (`frame/design.md:96`) lists "the view of a merged work item with Archive" among the shots, and phase 1's *Delivers* cell (`frame/plan.md:63`) names "the views of a cleared, a lapsed, a conflicting and a merged work item" as phase 1's. `docs/design.md` *A pull request that changes the window carries its screenshots* asks a screenshot of each view a pull request changed, and this one changes the view of every merged work item that is not archived: its pull request section now draws "Archive" and "Pull request #N merged." (`apps/desktop/src/renderer/view/merge-pull-request.ts:57`). The run's list at the target holds `merge-conflict` and `merge-lapsed` and no merged view (`apps/desktop/test/screenshots.ts:12`), and the work item commits no such shot.

Claimed, in `gaps.md` *Not done* (line 12) and `frame/plan.md` *Judgments of the run* item (4): the view cannot be taken, because a pull request the daemon stores as merged is never read again, so a view that merges the finished work item leaves it merged in every later view, and the scene stores no other work item with a pull request. Found: the first half holds (`apps/desktop/src/daemon/daemon-pull-request.ts`, `watched`, reads only an open stored pull request), and it rules out only a view that merges the scene's finished work item while the app runs. It does not rule out the shot itself: the gap names the way that takes it, a work item of the scene stored with a merged pull request before the app starts, and sets it aside for its cost to the other shots and to the scene's description. The built-app case that presses "Archive" (`apps/desktop/test/merge-pull-request-view.test.ts:85-95`) runs the behaviour, but the policy asks for the drawing, which review reads against *Components and their states*, *Tokens* and *The voice of the window's words*, and no case reads that. The frame's `Judgments of the run` row leaves the question to this round: row 12 owes the shot.

The fix, in sentences, since the scene's names are the build's to choose: add to the screenshot run's scene (`apps/desktop/test/screenshots-scene.ts`) a work item stored before the app starts with a branch, a cleared inspection and a pull request whose `state` is `merged`, as the finished work item's pull request is stored now; add a view `merged` to `VIEWS` of `apps/desktop/test/screenshots.ts` and to `apps/desktop/test/screenshots-views.ts` that opens that work item's view and waits until `#pull-request-act` reads "Archive"; count it in `apps/desktop/test/screenshot-command.test.ts`; name the view in the list of `docs/design.md` *A pull request that changes the window carries its screenshots* and its edition, with the new work item in the scene's paragraph of both editions; take the run and commit `night-watch-dark-merged.png` and `night-watch-light-merged.png` under the work item's `screenshots/`; and take the item out of `gaps.md` *Not done* by the rule that ends a row there. Where the orchestrator judges the scene's cost too high, the other way the policy leaves is no shot at all, which it does not leave, so the cost is weighed between scene designs and not against the shot.

```iadd
verdict: fixed b6d4e776e
location: `apps/desktop/test/screenshots-scene.ts`, `apps/desktop/test/screenshots-app.ts`, `apps/desktop/test/screenshot-command.test.ts`, `apps/desktop/test/screenshots.test.ts`, `docs/design.ko.md`, `agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/screenshots`
answer: The scene stores a work item before the app starts, "Show the export's progress" (`MERGED`), with a branch, the records of a cleared inspection committed with git, and its pull request #13 stored `merged` at the branch's head. It stands twelfth among `STORED`, so the ids of the work items the run makes move by one, and each of them is read by its title. The view `merged` stands last in `VIEWS` and in `show` of `apps/desktop/test/screenshots-views.ts`. It waits for "Archive" with "Pull request #13 merged." and for the inspection sheet's lines, then scrolls the button into view. `apps/desktop/test/screenshot-command.test.ts` counts the view, and both editions of `docs/design.md` name it in the list, count nineteen work items and name the new one in the scene's paragraph and in the paragraph of the finished work item's pull request. The row is out of `gaps.md` *Not done*. The new line stands in every view's sidebar, so the six shots this work item already committed were taken again and committed with the two new ones. Executed: `OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_DIR=<scratch> caffeinate -s -i pnpm run screenshots` in `apps/desktop`, `1 passed`, 110 files, exit 0. A first run drew the merged view while its sheet still read "Reading the records.", so the view now waits for the sheet's lines and the run was taken again. Read: `night-watch-dark-merged.png` and `night-watch-light-merged.png` draw "Archive", "Pull request #13 merged.", the lit inspection and the sheet; `merge-lapsed` and `merge-conflict` draw as before, with the new line in the sidebar. `frame/plan.md` *Judgments of the run* item (4) still says no shot shows a merged work item; the row is dated and the orchestrator's, so this pass leaves it.
```

### 2. A refusal of a press, GitHub's reason among them, is dropped as soon as the view draws another work item, so a person who left the view while `gh` answered never reads why

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/renderer/merge-pull-request.ts:18-22`, `apps/desktop/src/renderer/merge-pull-request.ts:29`, `apps/desktop/src/renderer/merge-pull-request.ts:49-65`, `apps/desktop/src/renderer/merge-pull-request.ts:76-80`, `apps/desktop/test/merge-pull-request-view.test.ts`
evidence: read `apps/desktop/src/renderer/merge-pull-request.ts:18-80`, `apps/desktop/src/renderer/column.ts:315-316`, `apps/desktop/src/renderer/renderer.ts:631-632`, `agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/frame/design.md:89`, `agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/trail/phases/phase-1.md:16`
```

Why it matters: acceptance row 5 (`frame/design.md:89`) has the refusal stand under the button "until the next press or the work item's next list", and *Done when* 4 asks that a merge GitHub refuses shows GitHub's reason. Claimed, in `trail/phases/phase-1.md:16` and the comment at `merge-pull-request.ts:21`: the refusal stands until the next press or until the daemon stores another pull request for the work item. Found: the control keeps one press and one refusal for the whole window, and `showMerge` drops the refusal whenever it draws any other work item (`merge-pull-request.ts:29`, `refusal.workItemId !== workItem.id`). `showPullRequest` calls `showMerge` for the work item in front at each draw (`column.ts:315-316`), and `takeMergeRefusal` draws again at once for the work item in front (`merge-pull-request.ts:63`, `drawAgain`). So where the person presses "Merge" on A and opens B before the daemon's answer comes, which takes three calls of `gh` over the network, the refusal is stored for A and dropped in the same draw of B, and A shows "Merge" again with no reason under it. A list that comes while B is in front drops it the same way, before any list carries a change of A. The same one slot holds the press under way: a press on B while A's press waits overwrites `pressed`, so A's answer matches no press of the button (`merge-pull-request.ts:50`, `:58`), A's refusal falls past `takeMergeRefusal` to the handlers after it (`renderer.ts:632`), and A's view stops saying "Merging…" while the daemon still merges. `docs/design.md`'s row of the button, which this pull request writes, says the refusal stands "until the next press or until the pull request changes", which the code does not keep either. No case reaches the control's refusal path (`trail/phases/phase-1.md:45` says so).

What the replaced lines handle, each kept by the fix: the press under way, drawn as "Merging…" for its own work item; the refusal of a press, drawn for its own work item; a new press, which takes back that work item's refusal; and a change of that work item's stored pull request, its `readAt` set aside, which takes it back too. The one thing the fix drops is the drop at another work item's draw.

```ts
// The presses the daemon has not answered yet: the work item each press was for, by its request's id.
const pressed = new Map<number, number>();
// The daemon's refusal of the last press of each work item, by the work item's id, with the work item's pull request as it stood then: it stands until that work item's next press, or until the daemon stores another pull request for it.
const refusals = new Map<number, { pullRequest: string; said: string }>();

export function showMerge(workItem: WorkItem): void {
  const refusal = refusals.get(workItem.id);
  if (refusal !== undefined && refusal.pullRequest !== pullRequestKey(workItem)) refusals.delete(workItem.id);
  const shown = mergeShown(workItem, { pressing: [...pressed.values()].includes(workItem.id), refusal: refusals.get(workItem.id)?.said ?? null });
  // ... the rest of showMerge as it stands
}

export function takeMerged(requestId: number): boolean {
  if (!pressed.delete(requestId)) return false;
  drawAgain();
  return true;
}

export function takeMergeRefusal(requestId: number, said: string): boolean {
  const workItemId = pressed.get(requestId);
  if (workItemId === undefined) return false;
  pressed.delete(requestId);
  const workItem = held.workItems.find((known) => known.id === workItemId);
  refusals.set(workItemId, { pullRequest: workItem === undefined ? "" : pullRequestKey(workItem), said });
  drawAgain();
  return true;
}

// In initMerge's click handler, in place of the two assignments:
    const requestId = request();
    pressed.set(requestId, workItemId);
    refusals.delete(workItemId);
```

The case owed, in `apps/desktop/test/merge-pull-request-view.test.ts`: hold the stand-in's `pr merge`, press "Merge" on the cleared work item, open another work item, answer `pr merge` with an exit of 1 and a sentence of GitHub's, release it, open the first work item again, and read that sentence in `#pull-request-refused`; seen red against the target's `merge-pull-request.ts`. The comment at `merge-pull-request.ts:21` and the row of the button in `docs/design.md` and `docs/design.ko.md` already state the rule the fix keeps, so neither changes.

```iadd
verdict: fixed 3d255811a
answer: The control keeps the presses under way in a map from the request to its work item and the refusals in a map by work item, in the record's form. A refusal now stands under its own work item's button whichever work item the view draws meanwhile, and a press on one work item no longer drops another's wait. The replaced lines' work is kept: the press under way draws "Merging…" for its own work item, the refusal for its own work item, a new press takes back that work item's refusal, and a change of its stored pull request (`readAt` set aside) takes it back too. The case the record names stands first in `apps/desktop/test/merge-pull-request-view.test.ts`, and its world now holds a second work item with an open pull request. Executed under `OWLERY_BACKGROUND=1 caffeinate -s -i`: `node scripts/test-in-electron.mjs test/merge-pull-request-view.test.ts` against the target's control failed at line 96, "the window never showed GitHub's refusal under the first work item's button", exit 1; with the fix it passed, 2 passed, exit 0. `agentic mutate src/renderer/merge-pull-request.ts` over that file, with `git hash-object` c146b75b4 before and after: the drop of the refusal at any draw, red, and the press read for any work item (`pressed.size > 0`), red. The third mutant, a new press that keeps its work item's refusal, SURVIVED. So commit 368d9b497 extends the case: a second press reads "Merging…" with no refusal under it, then GitHub's refusal again. That mutant run alone was red at line 103, with the refusal still under "Merging…". `pnpm run test:app` ran the extended case green.
```

### 3. No case holds acceptance row 8's refusals of a work item whose pane runs a stage or that has no branch, and taking both guards out leaves every case green

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/daemon-merge-pull-request.test.ts`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts:188`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts:190`
evidence: executed `git grep -n -i "pane\|deleting\|branch: null\|stage stands" -- apps/desktop/test/daemon-merge-pull-request.test.ts` (no line), and `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts` in `apps/desktop` of the round's clone with lines 188 and 190 of `apps/desktop/src/daemon/daemon-merge-pull-request.ts` each prefixed `false &&` (11 passed); read `agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/frame/design.md:92`, `agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/trail/phases/phase-1.md:35`, `agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/trail/phases/phase-1.md:47`
```

Why it matters: acceptance row 8 (`frame/design.md:92`) refuses a press, with the daemon's sentence and no `gh`, for a work item "that lost its folder or has no branch, one whose daemon's chain runs or for which a pane's stage stands", and names `pty` cases of `apps/desktop/test/daemon-merge-pull-request.test.ts` as how it is verified. The refusal while a pane's stage stands keeps a merge from going out while a pane's session may be committing or pushing on the branch; `frame/plan.md` *Alternatives considered* chose it on that ground. Claimed, in `trail/phases/phase-1.md:35`: every unit that adds behaviour was shown to fail without it through `agentic mutate`, each mutant red. Found: `trail/phases/phase-1.md:47` itself says the refusals of a work item being deleted, of one with no branch and of one for which a pane's stage stands are read and not run, and this round's probe took the guards at `daemon-merge-pull-request.ts:188` (no branch) and `:190` (a pane's stage) out together and the file's 11 cases passed. The refusal of a work item being deleted goes through `whyNoRun` at `:184-185`, the guard the cases of an unlisted and an archived work item hold, so it is no part of this finding.

The cases owed, in `apps/desktop/test/daemon-merge-pull-request.test.ts`, each seen red with only its guard taken out:

```ts
  it("refuses, with the daemon's sentence and no gh, a work item for which a pane's stage stands and one with no branch (scenario 8)", async () => {
    // A pane's stage: start one in the work item as `test/daemon-work-items-pane-stage.test.ts` does, then press. // NAME NOT IN TREE: the helper that file uses to make a pane's stage stand is the build's to reuse
    // No branch: `pressing(() => ({}), {}, { branch: null })`, which stores the work item with no branch.
    // Each answer is `{ type: "error", requestId, message }` with the sentence of `daemon-merge-pull-request.ts:188` or `:190`, and `merges(p.gh.calls())` stays `[]`.
  });
```

```iadd
verdict: fixed d2c22fb58
answer: Two cases in `apps/desktop/test/daemon-merge-pull-request.test.ts` hold acceptance row 8's refusals with the daemon's sentence and no call of `gh` after the press: a work item for which a pane's stage stands, told through `stageTold` for a shell pane the case starts, and a work item with no branch, whose worktree the case detaches before the daemon starts. `pressing` takes a fourth parameter that changes the worktree after the store is written. Executed under `OWLERY_BACKGROUND=1 caffeinate -s -i`: `node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts test/pull-request.test.ts` in `apps/desktop` exit 0, 59 passed; `agentic mutate src/daemon/daemon-merge-pull-request.ts --replace 'if (item.branch === null) throw' 'if (false) throw' --replace 'if (this.uses.workItems.paneStageOf(item) !== null) throw' 'if (false) throw' --tests "node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts --bail=1"`: 2 mutants, 2 red, 0 SURVIVED, `git hash-object` c3ee8918a before and after; run one guard at a time, the branch guard's mutant failed the no-branch case alone, with "The branch null is gone, so Owlery does not merge pull request #1.", and the pane guard's mutant failed the pane-stage case alone, with a `pullRequestMerged` answer, so each case is red with only its guard removed.
```

### 4. `mergeStateOf` stores a state where `gh` sent one of the two fields, where H4 says a field `gh` does not send leaves the read with no `mergeState`

```iadd
severity: should
kind: handover mismatch
location: `apps/desktop/src/daemon/github.ts:391-395`, `apps/desktop/test/pull-request.test.ts:197`
evidence: read `apps/desktop/src/daemon/github.ts:391-395`, `apps/desktop/test/pull-request.test.ts:190-203`, `agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/frame/design.md:107`, `agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/trail/phases/phase-1.md:33`
```

Why it matters: H4 (`frame/design.md:107`) reads "A value GitHub sends that is none of these reads as `UNKNOWN`, and a field `gh` does not send leaves the read as it reads today, with no `mergeState`." H4 is read by H2, the window, the phone and a later build that reads the store. Claimed, in `trail/phases/phase-1.md:33`: `mergeStateOf` "reads a field `gh` did not send beside the other as `UNKNOWN`, and both absent as no `mergeState`, as H4 states". Found: `github.ts:393` returns no state only where both fields are absent, and `:394` reads a missing one as `UNKNOWN`, so `{ mergeStateStatus: "BEHIND" }` stores `{ mergeable: "UNKNOWN", status: "BEHIND" }` and the view says "GitHub reports that the head is out of date", and `pull-request.test.ts:197` pins that reading. H4 gives no state for that read. Only a `gh` that sends one of two fields it was asked for reaches the line, which is why this stays a `should`; the handover is still the build's to keep word for word.

```ts
/** What GitHub says of a pull request's merge, from `gh pr view`'s `mergeable` and `mergeStateStatus`: undefined where `gh` did not send either field, and each value that is none GitHub's types name read as `UNKNOWN`. */
export function mergeStateOf(value: { mergeable?: unknown; mergeStateStatus?: unknown }): MergeState | undefined {
  if (value.mergeable === undefined || value.mergeStateStatus === undefined) return undefined;
  return { mergeable: oneOf(MERGEABLE, value.mergeable), status: oneOf(MERGE_STATUSES, value.mergeStateStatus) };
}
```

and in `apps/desktop/test/pull-request.test.ts:197`, with the case's name at `:190` saying "nothing where gh did not send either field":

```ts
    expect(await read({ mergeStateStatus: "BEHIND" })).toBeUndefined();
```

The doc comment of `viewPullRequest`'s type `Viewed` (`github.ts`, "what GitHub says of its merge where `gh` sent it") and `MergeState`'s comment in `apps/desktop/src/shared/protocol-github.ts` stay true under the fix.

```iadd
verdict: fixed 1e3a7937f
location: `apps/desktop/src/shared/protocol-github.ts`, `agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/trail/phases/phase-1.md`
answer: `mergeStateOf` gives no `mergeState` where `gh` left either field out, as H4 states; the case at `apps/desktop/test/pull-request.test.ts:197` now expects nothing for `{ mergeStateStatus: "BEHIND" }`, and a line after it expects nothing for `{ mergeable: "CONFLICTING" }`. Executed: the changed case run against the old read failed at 197:56 with `expected { mergeable: 'UNKNOWN', …(1) } to be undefined`, exit 1, and passed after the fix; `agentic mutate src/daemon/github.ts` turning the `||` of the read's guard into `&&`, with `test/pull-request.test.ts`, was red at the same line, `git hash-object` f856e3ec8 before and after. The fix also went to two paths the finding does not name: the doc comment of `mergeState` in `apps/desktop/src/shared/protocol-github.ts`, which said a missing field reads `UNKNOWN`, and the sentence of `trail/phases/phase-1.md` that claimed the read was H4's, corrected to say that the read at phase 1's commits departed from H4 and that this pass made it H4's.
```

### 5. The rule change that adds the press to `docs/architecture.md` restates item 7's conditions of the press, so after the settle two policy documents keep the same rule

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/frame/design.md:155`, `agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/frame/design.md:160`, `agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/frame/design.md:116`
evidence: executed `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.5.0 --root <the branch worktree> --worktree` (the plugin's), and read `agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/frame/design.md:116`, `agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/frame/design.md:155`, `agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/frame/design.md:160`, `README.md:87`
```

Why it matters: the chain check prints, at the frame's `## Rule changes`:

```text
agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/frame/design.md:116  this `to` repeats a passage of `README.md`: 10 of its runs of 15 words stand there, one of them "the pull request is open and no draft, its head on github is the branch's"
agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/frame/design.md:116  this `to` repeats a passage of `docs/architecture.md`: 10 of its runs of 15 words stand there, one of them "merges only where the pull request is open and no draft, its head on github"
agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/frame/design.md:155  this `to` repeats a passage of `README.md`: 7 of its runs of 15 words stand there, one of them "the pull request is open and no draft, its head on github is the branch's"
agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed/frame/design.md:155  this `to` repeats a passage of `docs/iadd.md`: 10 of its runs of 15 words stand there, one of them "merges only where the pull request is open and no draft, its head on github"
```

The settle writes each `to:` as it stands. The `to:` of `docs/iadd.md` item 7 (line 116) is the press's rule in its home, the clause the frame's *Grounding* and `frame/plan.md`'s first `chosen` row give the rule to. The `to:` that adds a paragraph to `docs/architecture.md` *Code runs the order, the orchestrator judges* (line 155, and its edition at line 160) states the same conditions again: what the daemon reads at the press, that it merges only where the pull request is open and no draft, its head on GitHub is the branch's head and the inspection is cleared there or the branch is a hotfix branch, and that the routing's `Merge` row, the base the person chose and the branches the person merges do not hold it. After the settle, a later change to the press's conditions has two policy documents to rewrite, and the one it misses states the old rule. What the architecture paragraph holds of its own is how the daemon does it: the calls of `gh`, the store before the answer, the refusals while a chain or a pane's stage runs, one press at a time, the read of what GitHub says, and the record of hotfix merges. The README's sentence (`README.md:87`) is *Scope* item 4's, which the frame asked to state the conditions, so whether it keeps them or links to item 7 is the fold's to weigh with this one; the notices at line 116 name it.

The fold rewrites line 155's `to:` so the conditions stand in item 7 alone:

```text
  to: **A person's press of "Merge" in a work item's view merges its pull request outside the chain, through the person's `gh`.** What the press reads again and where it merges is [docs/iadd.md *What holds for every workflow*](iadd.md#what-holds-for-every-workflow) item 7's. The daemon reads the branch's head with git, the inspection at that head, and the pull request with `gh pr view`, then the repository's default method with `gh repo view`, and calls `gh pr merge` with that method and `--match-head-commit` naming the head it read. Where `gh` refuses, the press's answer holds what `gh` printed. Where the merge goes through, the daemon stores the pull request as merged with the work item before it answers, so the line says "Merged" at once. It is refused while the daemon's chain runs or a pane's stage stands, and the presses of one work item run one at a time. Each read of a pull request with `gh pr view`, by the pull request stage, the watch and the press, also reads GitHub's `mergeable` and `mergeStateStatus` and stores them with the pull request, which the window says beside the button and no merge reads. Each merge a press makes on a hotfix branch without a cleared inspection is kept with its repository in the daemon's store, beside the pull requests opened that way, and outlives the work item.
```

and line 160's `to:` in the same way, with the link `[docs/iadd.ko.md *모든 워크플로에 성립하는 것*](iadd.ko.md#모든-워크플로에-성립하는-것)` in place of the sentences that state the conditions and the routing's `Merge` row. The fold reruns the chain check and reads that neither notice prints at lines 155 and 160; a `to:` still printed there owes the same cut. The search is the check's run of 15 words, a sample of the passages a paraphrase would escape.

```iadd
verdict: fixed 655b6ea0f
answer: The `to:` texts at `frame/design.md:155` and `:160` are the record's replacement: the press's conditions are cited from `docs/iadd.md` *What holds for every workflow* item 7 (and `docs/iadd.ko.md` *모든 워크플로에 성립하는 것* in the Korean edition), and the paragraph keeps only how the daemon does it. Executed: `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.5.0 --root <the branch worktree> --worktree` (the plugin's) prints no repetition notice at lines 155 and 160; it still prints the notice at line 116, that item 7's `to:` repeats `README.md`. Judged, and left unchanged: the README sentence of *Scope* item 4 (`README.md:87`, `README.ko.md:87`), and *Scope* item 4 with it. The README's paragraph states Owlery's own merge conditions with a link to `docs/iadd.md`, which is that paragraph's form for a reader outside the policy root; a link in place of the press's conditions would point at item 7, which holds no press until the settle writes line 116, so between the merge and the settle the README would send its reader to a text that does not say it. After the settle the README and item 7 say the same conditions, the first half of the paragraph already does so for Owlery's own merge, and the settle is the step that reads both. The pass's narrow set, at b6d4e776e: `node apps/desktop/scripts/tests-reading.mjs $(cat <scratch>/changed.txt)` over the paths `git diff --name-only 9378d3e35 HEAD -- apps docs README.md README.ko.md` lists, split by each file's `// layer: app` line; under `OWLERY_BACKGROUND=1 caffeinate -s -i`, `node scripts/test-in-electron.mjs $(cat <scratch>/reading-other.txt)` in `apps/desktop`, 99 files, 1530 passed, exit 0, and `pnpm run test:app`, 32 files passed and 3 skipped, 302 passed, exit 0; `pnpm run typecheck`, exit 0; and the screenshot run of finding 1's close. The whole suite and the broad gate stay `unverified`, the orchestrator's. The read of the range: `agentic range agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed --from 9378d3e35586a9a32fa506547178637f35c575aa --fix-pass --out <scratch>/range.txt` wrote 1782 lines over `9378d3e35..b6d4e776e`, eleven hunks cut at its bound of 40 lines and the eight shots not printed as binary, and was read to its last line; then `git grep -n -i "eighteen\|sixteen\|324\|merged work item\|no other work item with a pull request\|merged view\|열여덟" -- apps/desktop/test docs README.md README.ko.md agentory/threads/1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed`, a sample, printed no sentence of the code or the documents that the pass left stale. It printed `frame/plan.md:91`, *Judgments of the run* item (4), which says no shot shows a merged work item and which HEAD contradicts; that row is dated and the orchestrator's to fold. It printed `trail/phases/phase-1.md:37`, which counts the six shots phase 1 committed at its own commits, a claim about that moment.
```

## Confirmations

What matched: the press reads the branch's head with git, the inspection at that head and the pull request with `gh pr view` again, and merges only where `mergeOffer` gives `cleared` at both the stored and the fresh pull request and GitHub's head is the branch's head (`apps/desktop/src/daemon/daemon-merge-pull-request.ts:132-153`), as H2 and acceptance row 2 state. Executed: the 11 cases of `apps/desktop/test/daemon-merge-pull-request.test.ts` passed in the round's clone; read: the calls the first case pins, `pr view`, `repo view`, `pr merge`, `pr view` (`:80`). The press refuses a stored draft and a stored closed pull request before any `gh` call (`:129-131`, `:138`), which acceptance row 3 asks of a press another client sends ("calls no `gh`"), and which the window never sends, since it draws no button for a closed one and a disabled one for a draft.

What matched: `--match-head-commit` names the head the daemon read at the press, the branch's head that it compared with GitHub's (`daemon-merge-pull-request.ts:153`, `:163`), so a commit pushed after that read is GitHub's to refuse. It is not the head the window drew: `frame/plan.md` *Alternatives considered* rejected a request that carries the drawn head, since the stored head lags GitHub by minutes, and chose the head read at the press. Read, and executed through the cases that pin the argument (`apps/desktop/test/daemon-merge-pull-request.test.ts:81`, `:129`).

What matched: a merge GitHub refuses answers with what `gh` printed (`daemon-merge-pull-request.ts:166`), shown under the button in `#pull-request-refused` with `role="alert"`; executed through the case at `daemon-merge-pull-request.test.ts:120-134`. Finding 2 is the one place the sentence is lost.

What matched: what GitHub says of the merge disables nothing. `mergeOffer` gives `cleared` whatever `githubSays` reads (`apps/desktop/src/shared/merge-offer.ts:67`), the press's `refuseOffer` reads `is` and never `github` (`daemon-merge-pull-request.ts:206-211`), and `mergeShown` disables only a refused offer or a press under way (`apps/desktop/src/renderer/view/merge-pull-request.ts:58`, `:62`). Executed: `test/merge-offer.test.ts` and `test/view-merge-pull-request.test.ts`, 15 passed, and the case where the watch stored `CONFLICTING` and the press still called `gh pr merge` (`daemon-merge-pull-request.test.ts:120-129`).

What matched: "Merged" is stored before the answer. `setWorkItem` at `daemon-merge-pull-request.ts:178` writes the store whole and at once (`apps/desktop/src/daemon/repositories.ts:554-562`, `:651-655`), `press` returns after it, and only then does `mergePullRequest` send `pullRequestMerged` and the lists (`:87-89`). Executed through the case at `daemon-merge-pull-request.test.ts:67-89`, which reads the answer before any list carrying the merge.

What matched: a daemon that closes mid-press leaves no wrong state. The close aborts the `gh` calls under way and waits for every press (`daemon-merge-pull-request.ts:103-106`, `apps/desktop/src/daemon/daemon.ts:824`, `:839`); a press the close ended refuses before it stores the merge (`:165`, `:176`), and the read before the merge is stored only while the daemon is open (`:215`). The stored pull request stays `open`, so the watch's next read stores the merge GitHub made, as acceptance row 10 states. The window's "Merging…" does not outlive the daemon either: the renderer reloads at the socket's close (`apps/desktop/src/renderer/renderer.ts:717-721`). The watch cannot write an older read over the press's merge, since it stores only where the work item still holds the pull request it read (`apps/desktop/src/daemon/daemon-pull-request.ts:419`). Executed through the two cases at `daemon-merge-pull-request.test.ts:188-213`.

What matched: each *Done when* of phase 1 has a case on the real path, each through a `Daemon`'s socket on a world of real git with a stand-in `gh`, or the built app: 1 and 5 by `apps/desktop/test/merge-pull-request-view.test.ts:70-96`; 2's refusal by `daemon-merge-pull-request.test.ts:102-111`; 3 by `:67-89`; 4 by `:120-134`; 6 by `:102-111`. The run against GitHub with the person's own `gh` is `frame/questions.md` Q1's, a person's, which the prompt names as #942, and `gaps.md` *Not verified* names that party, so the open row is no finding. Executed for the `pty` file; read for the built-app file, which this round did not run.

What matched: the frame's subjects stand where *Scope* items 1 to 3 place them: the judgment in `apps/desktop/src/shared/merge-offer.ts`, the press in `apps/desktop/src/daemon/daemon-merge-pull-request.ts`, the control in `apps/desktop/src/renderer/merge-pull-request.ts` with its words in `apps/desktop/src/renderer/view/merge-pull-request.ts`. `daemon.ts`, `daemon-handlers.ts`, `column.ts` and `renderer.ts` take wiring alone, and `daemon-pull-request.ts` takes one value of `does` and the strip of `mergeState` in the watch's read, which H4 asks of every read. Read.

What matched: the texts of *Scope* item 4, `README.md` and `README.ko.md` *The verdict is a check*, the head of `apps/desktop/src/daemon/github.ts` and `ghStandIn` of `apps/desktop/test/chain-run.ts`, say the press as the frame asks, for phase 1's cleared arm. The `from:` text of each `## Rule changes` entry this phase can reach stands in its document at the target (`docs/iadd.md`, `docs/iadd.ko.md`, `docs/roadmap.md`, `docs/roadmap.ko.md`); the `check:` lines' `from:` stands on #64's `to:`, which `frame/plan.md` *Overlap with the release* names. Executed: `grep -c` of each `from:` text.

What matched: the six committed shots draw "Merge" with its sentence, the conflict's sentence beside a pressable button, and the disabled button with the lapse's sentence naming the commit `efb935e`, in Night watch's dark and light appearances. Read: the six files under `screenshots/`.

Two notes outside the findings. `frame/plan.md` *Phases* still calls the press's cases `process` cases in phases 1 and 2 (`frame/plan.md:63-64`), where *Judgments of the run* item (1) says the frame's places say `pty`; the cases stand in the `pty` file whose first line names the layer, and a phase 2 case added to it takes that layer, so no reader does otherwise. The case of `mergeStateOf` in `apps/desktop/test/pull-request.test.ts:190` stands under the describe of the merge's calls of `gh`, where the reads of `gh pr view` stand under the describe at `:760`; its name and its place claim nothing the case does not hold. The chain check also prints, at `frame/design.md:126` and `:131`, that `skills/settle/scripts/rules.py` "refuses this check line, which the settle writes into `docs/iadd.md` as it stands: apps/desktop/test/daemon-open-pull-request.test.ts does not exist", and the same of `apps/desktop/test/pr-check-hotfix.test.ts` and of `docs/iadd.ko.md`. Both files are #64's, whose `to:` this `from:` stands on, and `frame/plan.md` *Overlap with the release* names that #64 merges first; the paths name test files, not a rule's wording, so the notices are no finding.

One subject: `apps/desktop/src/daemon/daemon.ts` it is the daemon's root, which builds each subject and wires them, and this work adds only the press's construction, field, handler and close.

One subject: `apps/desktop/src/daemon/github.ts` it holds every call of the person's `gh` and the reading of what each prints, and the read of `mergeable` and `mergeStateStatus` is part of the read of `gh pr view` it already held.

One subject: `apps/desktop/src/renderer/index.html` it is the window's page, its markup and its styles, which `EXCEPTIONS` of `scripts/file-sizes.mjs` names, and this work adds the button's elements and their styles.

One subject: `apps/desktop/src/renderer/renderer.ts` it is the window's root, the table of the daemon's messages and the wiring of its parts, and this work adds one handler and one line of the refusal's routing.

One subject: `apps/desktop/test/pull-request.test.ts` it holds the cases of the pull request's parts that read no daemon, `chain/pull-request.ts` and the calls of `github.ts`, and this work adds one case of the read of `gh pr view`.

One subject: `apps/desktop/test/screenshots-views.ts` it brings each view of the screenshot run's list to the front, and this work adds two views of that list.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The typecheck, the built-app file `apps/desktop/test/merge-pull-request-view.test.ts` and the screenshot run at the target: this round ran neither, by contract rule 2 and the spawn prompt, and read the built-app case's code alone. The suite stays `unverified`. | `apps/desktop/test/merge-pull-request-view.test.ts` | The orchestrator, at its broad gate's run, as `gaps.md` *Not verified* names it |
| Whether the sentence element that carries `data-pull-request-says`, placed inside `#pull-request-merge`, which hides wherever the merge offers nothing, still serves #64's control, which H3 and #64's H7 have share it, once #64's work merges into the release branch. | `apps/desktop/src/renderer/index.html:1077-1081`, `apps/desktop/src/renderer/merge-pull-request.ts:31-33` | The round that reads phase 2 after the release branch's merge brings #64's control |
| The press merges a pull request on GitHub through the person's own `gh`, and GitHub's refusal reaches the button. | `frame/questions.md` Q1 | A person, #942 |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/merge-offer.test.ts test/view-merge-pull-request.test.ts`, in `apps/desktop` of the round's clone at the target | 2 files, 15 passed, exit 0 |
| `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts`, the same clone, after 98 s waiting for the machine's turn | 11 passed, exit 0 |
| The same command with lines 188 and 190 of `apps/desktop/src/daemon/daemon-merge-pull-request.ts` each prefixed `false &&`, through the `Edit` tool; `git hash-object` of the file `c3ee8918af52645d99d90de39f813061778d68ef` before, and after `git checkout` of it | 11 passed, exit 0: both guards survived (finding 3) |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0`, in the worktree | six files past the guide of 800 that the change grew: `daemon.ts` 974, `github.ts` 801, `index.html` 1613, `renderer.ts` 802, `pull-request.test.ts` 807, `screenshots-views.ts` 822 |
| `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.5.0 --root <the branch worktree> --worktree`, the plugin's | exit 0; it refuses the five findings above as open, which is this record's one standing refusal, the absent `trail/gate.md` and `inspection.md`, which are not this round's, and prints the notices finding 5 quotes and the two check-line notices weighed under *Confirmations* |
