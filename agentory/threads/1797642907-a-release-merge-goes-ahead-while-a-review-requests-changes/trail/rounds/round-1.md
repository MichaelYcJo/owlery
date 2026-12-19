# Review round 1: 1797642907-a-release-merge-goes-ahead-while-a-review-requests-changes

```aicd
target: 2c2b641e5 against origin/release/v0.11.0
```

This is the work item's first round, so no fact is carried from an earlier round: each fact below was read or run at the target. No `agentory/parity.json` is declared, so no parity comparison applies. In this record `<root>` stands for the top of the work item's worktree, and `<clone>` for this round's clone of the branch at the target, made in the proofer's scratch folder with `git clone --no-local`, with the worktree's two dependency folders, `node_modules` and `apps/desktop/node_modules`, copied in.

## Findings

### 1. The row of *Judgments of the run* that moves A9 to the new case is no correction row, so A9 still names a case that never reaches the reviews read

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797642907-a-release-merge-goes-ahead-while-a-review-requests-changes/frame/plan.md:55`, `agentory/threads/1797642907-a-release-merge-goes-ahead-while-a-review-requests-changes/frame/design.md:69`
evidence: executed `grep -c -F "Which frame statement this corrects:" agentory/threads/1797642907-a-release-merge-goes-ahead-while-a-review-requests-changes/frame/plan.md` printed 0; read `frame/plan.md:55`, `frame/design.md:69`, `apps/desktop/test/daemon-release-close.test.ts:364-372` and `:421-431`
```

Why it matters: the row at `frame/plan.md:55` says that A9's *Verifiable how* cell no longer holds, and it opens with the words "Correction of". The plugin's `skills/implement/SKILL.md` *Document layout*, in the paragraph that opens **A correction row is what the frame states.**, says that a row whose `Judgment` cell does not open with `Which frame statement this corrects:` corrects nothing. So A9's cell at `frame/design.md:69` stays the frame's statement. That cell gives A9 to "the standing `daemon` case of a call ended at the daemon's close". The case at `apps/desktop/test/daemon-release-close.test.ts:364` sets `hold` before the daemon starts, so the first call of the close is the one held and ended. It asserts at `:371` that `w.gh.calls()` has length 1, so the reviews read is never reached. The inspector and the settle read A9 from the frame and not from the row. A reader that follows the frame looks for A9 in a case that cannot fail on it. The case that does hold A9 is the new one at `:421`, which the row names in words that no reader of the frame takes as the statement.

```markdown
| 2026-12-19 | Which frame statement this corrects: `frame/design.md` *User scenarios & acceptance*, row A9, its *Verifiable how* cell. In its place: a `daemon` case of `apps/desktop/test/daemon-release-close.test.ts` whose stand-in for `gh` holds the reviews read alone (`hold-reviews`), closes the daemon while that read stands, and reads the process ended, the stored close as the read before it left it, one reviews call and no `pr merge`: the case that opens "ends the reviews read under way at the daemon's close". The standing case "ends the call of gh under way at the daemon's close" holds the close's first call of `gh` and never reaches the reviews read. | A mutant that left the reviews read running at the daemon's close stayed green under the standing case and turned the new case red (`trail/phases/phase-1.md`, mutant 5). | The plugin's `skills/implement/SKILL.md` *Document layout*, the paragraph opening **A correction row is what the frame states.** |
```

The row above takes the place of the row at `frame/plan.md:55`. No other part of the frame that a script reads states A9's case: `## Rule changes`, `## Removes`, *Phases* and *Operational impact* do not name it. So the row is the one edit the fix owes.


```aicd
verdict: fixed b59f121d6
answer: The finding holds. `frame/plan.md` *Judgments of the run* now carries the round's paste-ready row in place of the row that opened "Correction of", so A9's *Verifiable how* cell names the case that holds the reviews read alone. The change is to the work item's records alone.
```

### 2. G8 says the work touches no path of the screenshot run's input, and the diff changes `apps/desktop/src/shared/changes-requested.ts`, which that input selects

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797642907-a-release-merge-goes-ahead-while-a-review-requests-changes/frame/design.md:25`, `agentory/threads/1797642907-a-release-merge-goes-ahead-while-a-review-requests-changes/gaps.md`
evidence: executed `git diff --name-only origin/release/v0.11.0...HEAD --` over each path of the `screenshots` entry of `Check inputs` in `agentory/config.json`, which printed `apps/desktop/src/shared/changes-requested.ts`; executed `grep -n -i screenshot` over `trail/phases/phase-1.md` and `gaps.md`, which printed nothing (exit 1); read `CLAUDE.md:22`, `docs/architecture.md:477`, `frame/design.md:25` and `:39`
```

Why it matters: G8 at `frame/design.md:25` ends with "*Scope* names no path the `screenshots` entry of `Check inputs` in `agentory/config.json` selects, so the work owes no screenshot run". *Scope* item 3, at `frame/design.md:39`, names `apps/desktop/src/shared/changes-requested.ts`. The entry selects `apps/desktop/src/shared/`, and the diff changes that file's header comment. `CLAUDE.md` *Work items across sessions and machines* defines the work items in which the screenshot run runs as those whose diff changes a path that entry selects. `docs/architecture.md` says that "A building stage runs at its end each heavy command whose input its own change touched". The phase record and `gaps.md` name no screenshot run, so the build followed G8. The orchestrator reads G8 too, and on it takes no screenshot run before the broad run. The change in that path is a comment, so the run is likely to draw nothing different. That is the orchestrator's judgment to state with its grounds. A frame premise that the target contradicts does not settle it.

```markdown
| 2026-12-19 | Which frame statement this corrects: `frame/design.md` *Grounding* G8, its last sentence, "The close makes no reviews read there (A7), and *Scope* names no path ... so the work owes no screenshot run." In its place: the close makes no reviews read in the screenshot scene (A7). *Scope* item 3 names `apps/desktop/src/shared/changes-requested.ts`, which the `screenshots` entry of `Check inputs` selects, and the diff changes its header comment. So the screenshot run is owed by `CLAUDE.md` *Work items across sessions and machines*, and the orchestrator takes it before the broad run. The work commits a shot only where a view differs from the one the release branch draws. | The diff changes `apps/desktop/src/shared/changes-requested.ts`, a path of that entry (round 1, finding 2). | `CLAUDE.md` *Work items across sessions and machines*, the rule opening **A heavy check runs where its input changed** |
```

And in `gaps.md` `## Not verified`:

```markdown
| The screenshot run, which the diff's change of `apps/desktop/src/shared/changes-requested.ts`, a path the `screenshots` entry of `Check inputs` selects, owes. | the orchestrator, before the broad run |
```

Where the orchestrator judges that a change of a comment alone owes no run, the correction row states that judgment and its ground in place of the run, and the `gaps.md` row is not written.


```aicd
verdict: fixed b59f121d6
location: `agentory/threads/1797642907-a-release-merge-goes-ahead-while-a-review-requests-changes/frame/plan.md`
answer: The finding holds. `frame/plan.md` *Judgments of the run* carries the round's row correcting G8, and the orchestrator takes the screenshot run before the broad run and records its result in `pr.md`, where the report of a run the orchestrator took stands, in place of a `gaps.md` row. The change is to the work item's records alone.
```

## Confirmations

What matched: the change does what issue #1436 asks. Its first *Done when* item is that the close of a release waits while a request for changes stands, by the rule #1359 adds, and says so where the close says why it waits. `apps/desktop/src/daemon/daemon-release-close.ts:313-314` reads the reviews through `merge-reviews.ts#readMergeReviews`, which judges them by `shared/changes-requested.ts#changesRequested`, in the merge's turn beside the method, the runs and the base's tip. `apps/desktop/src/daemon/release-close.ts:222` holds the merge where that read holds, before the other three reads, with `closeSays.changesHeld` where a request stands and with the read's own sentence where it failed. The close keeps that sentence as `close.says` (`daemon-release-close.ts:316`), and `apps/desktop/src/renderer/view/release.ts:90` appends it to the release's row. Its second *Done when* item, a case of the wait and of its release by an approval, is the case at `apps/desktop/test/daemon-release-close.test.ts:389`, read.

What matched: what worked before still works. The work item's sentence is unchanged: `changesHeldSays` composes "Owlery holds the merge " with `changesStandSays` and the same ending, which spells the text the base's function spelt, and the standing cases of `apps/desktop/test/merge-reviews.test.ts:59-61` pin it, read. `WatchMergeReads` became `MergeReads` with the same fields, and `git grep -n "WatchMergeReads"` over `apps` and `docs` prints nothing, executed. The close of a release whose merge the person kept makes no reviews read, since `followClose` returns before `merge` where the merge is the person's (`daemon-release-close.ts:258`), read. A close that a condition judged before the reads holds makes no reviews read either, since `closeMergeOwed` answers `read` only past those conditions (`release-close.ts:221`) and `merge` returns at any other answer (`daemon-release-close.ts:302-306`), read.

What matched: the tests protect the change. The round broke the seam between the close's merge and its reviews read, the reviews the read gives to `closeMergeOwed`, in `<clone>`. Two cases of `apps/desktop/test/daemon-release-close.test.ts` failed on it (`## Probes`), executed. The other seams, the call of `readMergeReviews`, the order of that read after the first decision, the merge the person kept and the end of the read at the daemon's close, are held by the phase record's mutation runs, and the round read those claims as claims.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.11.0` named no file: it printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines since the merge base, executed. No `One subject:` line is owed.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0`, run from `<root>`, printed no line and exited 0, so no case candidate is owed a line, executed.

The three new cases of `apps/desktop/test/daemon-release-close.test.ts` drive a daemon they do not own, so the round read them by `skills/code-review/when-a-case-acts.md`. Each act and each read that follows one waits for its state through `w.release`, which scans every list the client received, and through `w.c.until` for the held process. So a state the close passed through between two polls is still found. None of the three stands on a span of time or on a deadline of its own, read at `apps/desktop/test/daemon-release-close.test.ts:214-221`, `:389-431`.

## Nits

| What differs | Location |
|---|---|
| `## Removes` says that the work takes no unit out of the tree, and the build removed the exported type `WatchMergeReads` of `apps/desktop/src/daemon/chain/pull-request.ts` by the `left to the build` row on the reads' type. Its fields live on in `MergeReads`, so no reader of the pull request's body acts on the difference. | `agentory/threads/1797642907-a-release-merge-goes-ahead-while-a-review-requests-changes/frame/design.md` *Removes* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the typecheck and the repository-wide lint at the target. The crafter's hand-back leaves them to the broad gate, and the suite stays `unverified` here. | the target as a whole | the orchestrator, by its broad run |
| The issue's first *Done when* item on GitHub with a second login, and the two rows of #1359 the comment on the issue re-homed here. `gaps.md` `## Not verified` names that run and gives it to a person, as `frame/questions.md` Q2 does on its default. | `agentory/threads/1797642907-a-release-merge-goes-ahead-while-a-review-requests-changes/gaps.md` | a person with a second GitHub login |
| Whether the sentence's words "your own merge of the pull request on GitHub goes over it" hold on a default branch whose rules require an approving review. There GitHub refuses a merge while a request for changes stands, unless the person may bypass the rule. The close already reads the base's rules for the method (`merge-method.ts#readMergeMethod`). `docs/aicd.md` item 7 states the same words as the rule, so the round does not judge them a defect. | `apps/desktop/src/daemon/release-close.ts:232` | the orchestrator, to weigh an issue for the rule's words |

## Probes

| Command | Result |
|---|---|
| In `<clone>`, `reads: { reviews, method, runs, tip }` at `apps/desktop/src/daemon/daemon-release-close.ts:314` replaced through the `Edit` tool by reviews that never hold (a hold with a `changes` field given as `{ holds: false, why: null }`), then from `<clone>/apps/desktop`: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-release-close.test.ts` | Exit 1: `Tests 2 failed \| 14 passed (16)`. The two cases that failed open "holds the merge where the reviews do not read and while dana's request for changes stands" and "asks for no merge over dana's request". The line was restored through the `Edit` tool, and `git -C <clone> status --porcelain` printed nothing. |
