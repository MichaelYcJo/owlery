# Review round 1: 1797573800-merge-offered-on-a-head-github-does-not-hold

```iadd
target: 152be98ef against origin/release/v0.10.3
```

This is the work item's first round, so no fact is carried from an earlier round. The range holds one merge of the base, 152be98ef. `git show 152be98ef` prints no resolution, so the merge resolved nothing by hand. The round reviewed the branch's own commits and read this work item's diff and records against the merged tree, which brings in #1493's change to the stand-in for `gh` in `apps/desktop/test/chain-run.ts`. That stand-in is what the built-app case of the way back runs on.

## Findings

### 1. Phase 2 hands back without the slowed run of the screenshot run that its *Verified by* cell and `docs/testing.md` ask for

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/screenshots-views.ts:696`, `apps/desktop/test/screenshots-views.ts:906`, `agentory/threads/1797573800-merge-offered-on-a-head-github-does-not-hold/trail/phases/phase-2.md`
evidence: executed `git grep -n -E "SLOW|slowed" -- agentory/threads/1797573800-merge-offered-on-a-head-github-does-not-hold/trail/phases/phase-2.md agentory/threads/1797573800-merge-offered-on-a-head-github-does-not-hold/gaps.md` (one line, `phase-2.md:18`, which says the run "ran once at full speed and not under `OWLERY_TEST_SLOW=1`"); read `frame/plan.md` *Phases* row 2, `docs/testing.md:188`, `apps/desktop/test/screenshots.test.ts:1`
```

Why it matters: the *Verified by* cell of `frame/plan.md` *Phases* row 2 asks for "each file of the layers `process`, `daemon`, `pty` and `app` the phase adds or changes once more under `OWLERY_TEST_SLOW=1`". `docs/testing.md:188` makes this a rule: a phase that adds or changes a case of the layer `app` runs its file slowed once before it hands back, and the broad gate runs no file slowed. The screenshot run is the file `apps/desktop/test/screenshots.test.ts`, whose first line is `// layer: app`. Its views are the case's steps, and phase 2 changed two of them: the view `merge-hotfix` now presses the sidebar's refresh before it waits (`screenshots-views.ts:696`), and so does its restore (`:906`). The phase record gives its reason for skipping the slowed run: "the phase adds no file and changes the one `app` file's waits, which the run's pass reads". The rule names no such exception. A pass at full speed is the run the rule says does not show this class of defect.

The round read both steps as `skills/code-review/when-a-case-acts.md` asks, and found none of its three forms. Both presses come after synchronous git calls, so the stand-in for `gh` reads the worktree's head after the commit or the reset. Each press is followed by `app.until` on the drawn button. That wait polls the page up to `STATE_MS` (30 s) for a state the daemon sets. The daemon's `readLists` answer sends its `inbox` and then its `done` back to back (`apps/desktop/src/daemon/daemon-clients.ts`, `answerReadLists`). So the restore's press does not fall inside the view's own refresh, which `apps/desktop/src/renderer/refresh.ts` would drop. A watch turn already under way when the press lands ends the press's wait with an older head. The daemon then reads again at once, since `readOutside` clears `pullRequestDue`, and the `inbox` that follows reaches the same wait. So this reading finds no defect in the steps. The slowed run is still owed by the cell and the policy, and the round did not take it: contract rule 2 leaves a run whose only question is whether the build's cases pass to the builder.

```text
In apps/desktop, at HEAD, as the heavy command `screenshots` takes its turn:
  OWLERY_TEST_SLOW=1 pnpm run screenshots
Then one bullet in trail/phases/phase-2.md, labelled executed, naming the command, the commit it ran at
and the count of screenshots it took. Where a view's wait fails, fix the view and say in the bullet which view failed and why.
```

```iadd
verdict: deferred #1209
answer: The fix pass ran `OWLERY_TEST_SLOW=1 pnpm run screenshots` twice at `b85f78add` through the launcher. In both runs the views phase 2 changed, `merge-hotfix`, `merge-conflict` and `merge-lapsed`, were drawn in both appearances of the first theme with their presses and waits; each run then ended at the whole run's limit of 300 s in `test/screenshots.test.ts`, in other views (`#accounts-button`, `#machine-cancel`), after 138 and 144 of 176 shots, while other sessions' runs held the machine. Whether the whole slowed run fits its limit is the limit #1209 holds, and a comment there names these runs. The `gaps.md` row of the run is closed as re-homed to #1209.
```

### 2. The disabled cell of the merge button's row in `docs/design.md` restates the third case that `docs/product.md` *The inspection* now states

```iadd
severity: should
kind: acted-on record
location: `docs/design.md:477`, `docs/design.ko.md:477`, `agentory/threads/1797573800-merge-offered-on-a-head-github-does-not-hold/frame/design.md:100`, `agentory/threads/1797573800-merge-offered-on-a-head-github-does-not-hold/frame/design.md:144`
evidence: executed `python3 <plugin>/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.10.3 --root <root> --worktree`, `<plugin>` being the plugin's root; read `docs/product.md:112`, `docs/design.md:477`, `docs/design.ko.md:477`
```

Why it matters: the chain check printed two notices at the target:

> agentory/threads/1797573800-merge-offered-on-a-head-github-does-not-hold/frame/design.md:100  this `to` repeats a passage of `docs/design.md`: 7 of its runs of 15 words stand there, one of them "the branch's head, as owlery last read it, is not the pull request's head on"
>
> agentory/threads/1797573800-merge-offered-on-a-head-github-does-not-hold/frame/design.md:144  this `to` repeats a passage of `docs/product.md`: 7 of its runs of 15 words stand there, one of them "the branch's head, as owlery last read it, is not the pull request's head on"

Both notices name the same two passages. Phase 1 wrote the third case into `docs/product.md:112`: "the branch's head, as Owlery last read it, is not the pull request's head on GitHub, as Owlery last read it". It also wrote the same condition, in the same words, into the *Disabled* cell of the row "The merge button of a view's pull request" (`docs/design.md:477`), and the Korean editions repeat the pair. So the policy root states one rule twice. The next change to when the button refuses has to find and edit both, or the two documents disagree. The settle reads these two `to:` lines of `## Rule changes` as the text each document holds, so it would keep the repeat. The fix states the condition once, in `docs/product.md` *The inspection*, which says what the button does, and has the design row name that case. The same row already restates an older condition of `docs/product.md` in the same way ("as Owlery last read it, is not the commit the pull request stores as sent"). That repeat is not this work's, and the fix does not touch it. Two clauses this change wrote higher in the same row, the one where "Merge" is said at a cleared head and the one for the hotfix branch, also restate the condition. They are shorter than the check's 15-word runs, and the fix pass owes them the same reading.

The fix is in three parts. In `docs/design.md:477`, the *Disabled* cell's clause becomes:

```text
or, on any branch where it would say "Merge" otherwise, the branch's head is not GitHub's head, the third case of [docs/product.md *The inspection*](product.md#the-inspection),
```

In `docs/design.ko.md:477`, the matching clause becomes:

```text
어느 브랜치에서든 단추가 달리 "Merge"라고 말할 자리에서 [docs/product.ko.md *검수*](product.ko.md#검수)의 셋째 경우처럼 브랜치의 head가 GitHub의 head가 아니면,
```

In `frame/design.md` `## Rule changes`, the `to:` lines of those two operations (`frame/design.md:144` and the last operation, on `docs/design.ko.md`) take the same words through the orchestrator's correction row, so the settle finds each `to` in its document.

```iadd
verdict: fixed b85f78add
answer: The Disabled cell of the row stands as the finding's text in both editions: `docs/design.md:477` says "the third case of [docs/product.md *The inspection*](product.md#the-inspection) holds", and `docs/design.ko.md:477` cites `product.ko.md#검수` as its twin. The two shorter clauses higher in the row, the one for "Merge" at a cleared head and the one for the hotfix branch, sit in the Default cell and say when the button reads "Merge", which is the positive side and a different statement from the refusal, so they stand. `frame/design.md` `## Rule changes` needs its two `to:` lines to follow, both at the change operation whose `from:` ends "so the body does not carry the inspection, with the control that retries": the `to:` of `docs/design.md` (line 144) and the `to:` of `docs/design.ko.md` (line 163) now read the new clause in place of "the branch's head, as Owlery last read it, is not the pull request's head on GitHub, as Owlery last read it," and its Korean twin. Executed `node scripts/test-in-electron.mjs test/citations.test.ts` in `apps/desktop`: passed.
```

## Confirmations

What matched: the change does what #1474 asks. The daemon sends the head of its branch reading, whole, as `branchHead`, beside `inspection` and only where a reading stands (`apps/desktop/src/daemon/daemon-work-items.ts:533`, `apps/desktop/src/shared/protocol-work-item.ts:247`). That head is what `branchHead` in `apps/desktop/src/daemon/branch-since-base.ts:153` returns, or what `readBranches` returns, and `daemon-reads.ts:293` keeps it. At a cleared head, `mergeOffer` refuses where `branchHead` is sent and is not the pull request's `head` (`apps/desktop/src/shared/merge-offer.ts:103`). The refusal comes after the arm of the stopped stage and before the arm of a stale body. On a hotfix branch it refuses before the hotfix offer (`:107`). Its sentence names both heads by seven characters and says "Push the branch, or bring GitHub's head into it." (`:40-42`). `mergeShown` draws every refused offer disabled with its sentence (`apps/desktop/src/renderer/view/merge-pull-request.ts`). The four documents say so, and each operation of `## Rule changes` landed: its `to:` text stands in its file, and each `remove` leaves no copy of its `from:`. The plan's G12 search prints no line. Read and executed (`## Probes`).

What matched: what worked before still works. The press passes no `branchHead`, because `Held["item"]` is the stored item and the store keeps no such field. So both of the press's judgments of the offer run as before, and it still refuses the unpushed branch itself (`apps/desktop/src/daemon/daemon-merge-pull-request.ts:161`, `:176`, `:177`). A daemon of an earlier build sends no field, and `mergeOffer` then refuses nothing for it. Neither the look nor the store keeps the field. A draft, a merged pull request, a lapsed or missing inspection on a branch that is not a hotfix branch, and a route that took no inspection each keep their offer, and `apps/desktop/test/merge-offer.test.ts:112-116` asserts them with `branchHead` set. Owlery's delegated merge (`daemon-pull-request.ts#mergeRead`) reads no merge offer. Read.

What matched: the tests protect the change. The seam the diff touches is `branchHead` leaving `workItemOf`. The build's two `agentic mutate` runs in `trail/phases/phase-1.md` take that exact text out and run both sides: the daemon's case S8 and the built-app case of the way back. The round read that claim against the diff and found that the replaced text is the seam and the commands run the modules on both sides. The units the diff adds, the two arms and `branchNotPushedSays`, are covered by the build's two mutation batches, which the round read against `merge-offer.ts` as claims. The view's new case (`apps/desktop/test/view-merge-pull-request.test.ts:74`) holds the window passing `branchHead` through `mergeShown` to the offer, which no other case of that group holds. The case's assertion `expect(why).not.toContain("Retry")` (`merge-offer.test.ts:85`) checks the sentence's words and not whether "Retry pull request" stands. Whether that control stands rests on `pullRequestRetry`, which the diff does not change. Read.

One subject: `apps/desktop/test/screenshots-views.ts` still holds the views of the screenshot run alone: for each view of `screenshots.ts#VIEWS`, how it is brought to the front and how it is left, and the change adds two presses to one of those views.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` printed no line, so no case of the change is a candidate to judge.

The records name no path, user or host of this machine, and the diff of `apps/` and `docs/` names no other product. The round checked this with `git grep` over the work item's directory for home, scratch and worktree paths, which printed nothing.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The run on the real path of *Phases* row 1: a probe work item under `Destination` "stop before the pull request", brought back to cleared with nothing pushed, shows S1, and after a push from a terminal shows S2. The built-app case holds S1 only through the stand-in for `gh`. | `frame/plan.md` *Phases* row 1; `gaps.md` `## Not verified` row 1 | The orchestrator |
| Whether every test file that reads the change passes at the target. The round ran no case of the build, `test:app` last ran before the way back's case was repaired, and the suite stays labelled `unverified`. | `gaps.md` `## Not verified` row 2 | The orchestrator, at the broad gate |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3` | exit 0; named `apps/desktop/test/screenshots-views.ts: 909 lines, past the guide of 800, and 905 at the merge base with origin/release/v0.10.3.` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` | exit 0; printed nothing |
| `git grep --no-color -n -P -e "does not compare GitHub's head with the branch's head" -e "GitHub의 head와 브랜치의 head를 견주지 않으므로" -- . ':!agentory/threads'` | exit 1; no line |
| `python3 <plugin>/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.10.3 --root <root> --worktree`, `<plugin>` being the plugin's root | exit 0; the two notices at `frame/design.md:100` and `:144` that finding 2 quotes, the open finding 1, and no gate record or inspection yet, which the orchestrator's broad run and the inspector write |
| A script in the round's scratch directory that parses each operation of `frame/design.md` `## Rule changes` and looks for its `to:` text, or for a `remove`, its `from:` text, in the document it names | 13 operations whose `to:` text stands in their file, and 2 `remove` operations whose `from:` text stands nowhere |
