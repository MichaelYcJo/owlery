# Review round 1: 1798364833-a-reversal-reads-applied-once-it-is

```aicd
target: f47c5112b294ea14f5f68bdf053fc18b5d1392ff against release/next
```

The round reviews the first of the work item's two pull requests, which holds phase 4 of `agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/frame/plan.md` alone. That phases 1 to 3 are not built is no finding here.

## Findings

### 1. The case of S14 passes with no reversal at all, so nothing holds that promise

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/test/reversal-merge.test.ts:51`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_s14.test.ts` in `apps/desktop`, and `agentic mutate apps/desktop/src/daemon/chain/record-names.ts` against `test/reversal-merge.test.ts`, both as `## Probes` gives them
```

Why it matters: S14 promises that the merge waits because the commit of the reversal lapsed a cleared inspection, on a route with a review. The case turns the routing to a route with a review over a world that holds no round record. That route owes round 1, so the inspection reads `lapsed` from the daemon's first lists on, before the case reverses anything. Every read of line 63 then holds without the reversal. A probe that ran the same world with no reversal gave the same hold and the same state, with the reason "Review round 1 is owed after the cleared commit".

The case therefore stays green where the promise breaks. With `decisions.md` counted as a closing record and with no fix pass owed for a reversal, both at once, the case still passed. `docs/testing.md` *The layers* calls such a case `useless`. `agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/trail/phases/phase-4.md` says that the case was not seen red because "that merge already waited, since the commit of a reversal lapses the inspection". The merge waited in that world for the round no record held.

The code keeps the promise. Over a record of round 1 the inspection read `cleared` before the reversal and `lapsed` after its commit, by the path of `decisions.md`.

The fix gives the world that record and reads the inspection cleared before the reversal. The round ran it: it passes at the target, and it fails with the two breaks above together, where the old case passes. Either break alone leaves the promise kept, since the path of the commit and the fix pass owed each lapse the inspection.

```ts
// The imports that change:
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { roundRecord } from "./chain-roles";
import { head } from "./chain-work-item";
import { BASE, cleanups } from "./watch-merge-cases";

// In the case of S14, in place of the lines from `git(dirname(record), "add", "--", routing);` to `const c = await w.window();`:
      // The route owes a round, so the inspection stands cleared only over a record of one.
      const rounds = join(dirname(record), "trail", "rounds");
      mkdirSync(rounds, { recursive: true });
      writeFileSync(join(rounds, "round-1.md"), roundRecord(`# Review round 1: ${basename(dirname(record))}`, `${head(dirname(record))} against ${BASE}`));
      git(dirname(record), "add", "--", routing, rounds);
      writeFileSync(record, MADE);
    });
    const c = await w.window();
    expect(c.workItem(w.first.id)?.inspection?.state).toBe("cleared");
```

```aicd
verdict: fixed 5957306f6
answer: The case's world now holds a record of round 1, and the case reads the inspection cleared before the reversal, as the round's fix has it. It passes at the commit. That it fails where both guards are broken is the round's own run of the same text. The false reason in trail/phases/phase-4.md is corrected in 6c50d98bf.
```

### 2. The pull request's body will say that this pull request removes the false `applied`, and will speak of a state it does not add

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/frame/design.md:175`, `agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/frame/design.md:176`, `agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/frame/plan.md:47`
evidence: executed `git grep -n -E "withApplied\(next, reversal\.id, head\)" f47c5112b -- apps/desktop/src/daemon/build-stages.ts` and `git grep -n -w "returned" f47c5112b -- apps/desktop/src/daemon/record-blocks.ts apps/desktop/src/daemon/decision-record-text.ts`
```

Why it matters: the body copies `## Removes` of the design and *Operational impact* of the plan, and both speak for the whole work item. The first row of *Removes* says that the write of every reversal as `applied` at the branch's head goes. The second says that the pins of that write go. Neither goes in this pull request: the first command prints the write, which stands in `apps/desktop/src/daemon/build-stages.ts` at line 667, and the diff changes none of the three test files the second row names. *Operational impact* says that a record that holds `returned` is refused by an earlier build. The second command prints no line that gives a decision that state, so no build of this pull request writes such a record.

A person who merges or later reads this pull request learns that the main defect of #2048 is fixed. `gaps.md` of the work item says the opposite, that each reversal is still written `applied` whether or not the pass carried it out.

The search over the fact is a sample. The two parts named are the ones the body copies. The rest of the frame states the whole work and names its phases, and `changelog.md` speaks of phase 4 alone.

The texts below take the place of the last cell of each of the two rows, and of the second sentence of *Operational impact*. The later pull request turns them back.

```markdown
Row 1, last cell:
Not in the pull request of phase 4, which leaves this write as it is. The later pull request, of phases 1 to 3, removes it: *Scope* item 2 writes what the pass said

Row 2, last cell:
Not in the pull request of phase 4, which leaves these pins as they are. The later pull request, of phases 1 to 3, removes them: S1 and S6 hold them with a block in the answer

Operational impact, second sentence:
The later pull request, of phases 1 to 3, adds the state `returned` to a record, which an earlier build of Owlery refuses, naming its line and holding a merge given to it. The pull request of phase 4 adds no state to a record.
```

```aicd
verdict: fixed 6c50d98bf
answer: The two rows of Removes and the sentence of Operational impact say which of the two pull requests they are about, in the round's words. Both nits are corrected in the same commit. Of the evidence's commands, the first still prints the write in build-stages.ts, which stands until the later pull request, and the second prints none that gives a decision the state.
location: `agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/frame/design.md`, `agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/frame/plan.md`
```

## Confirmations

What matched: whether the change does what the issue asks, for the one ask this pull request takes, the comment of 2026-12-26 on a merge given to Owlery. The round took these cases from its words: a reversal of a decision that is not heavy and of a heavy one; a reversal in the worktree alone, one the head holds, and one of each at once; a reversed decision that no commit held before; git refusing the commit; a route with a review and one without; and the fix pass that answers. `apps/desktop/src/daemon/pull-request-watch.ts#unreadBeforeMerge` counts each once, and no merge went out in any that ran. The two ways on that the hold names lead on: "Route…" to the whole chain lapsed the inspection, and "New inspection" was then offered.

What matched: whether what worked before still works. The hold on a heavy decision, on a step, on a line not read and on the head's record keep their order and words but for "heavy" in the count of reversals. A store of an earlier build reads as before, since `apps/desktop/src/daemon/github.ts#isPullRequest` takes a missing `unanswered`. A merge the person makes by hand waits for nothing new.

What matched: whether the tests protect the change, in each case above but the one finding 1 names. The seams of the diff are the two counts from the record to `apps/desktop/src/daemon/chain/pull-request.ts#mergeOwed`, its stored fields, the end of a hold on this Mac, and the notice. The build's breaks hold them, and the round ran again only the one `## Probes` names, over the daemon's own notices.

What matched: the documents. The English and the Korean text of the four changed paragraphs say the same, and no sentence of the documents, of `changelog.md` or of the window speaks of what phases 1 to 3 build.

The command `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line and ended with 0, so no candidate is left to judge.

Carried from the frame and not derived again: that the store and a window of an earlier build drop a value of `PersonHold` they do not know.

Cases that drive another program:

- `apps/desktop/test/reversal-merge.test.ts` "waits while no commit holds the reversal": the reads of the merges and the hold at lines 43 and 44 and the removal of the hook at line 45 stand on the refused commit, shown reached by the wait at line 42; the reads at line 48 stand on a judgment after the commit, shown reached by the waits at lines 46 and 47
- `apps/desktop/test/reversal-merge.test.ts` "waits for a new inspection where the branch's head": the reversal at line 59 stands on the daemon's first lists, shown reached by the `ready` that `apps/desktop/test/heavy-merge-cases.ts` waits for; the end of the running check at line 61 stands on the commit of the reversal, shown reached by the wait at line 60; the reads at line 63 stand on a judgment of that head, shown reached by the wait at line 62
- `apps/desktop/test/reversal-merge.test.ts` "waits for the person where the inspection cleared": the end of the running check at line 80 stands on the first whole read and on no window connected, shown reached by the answer at line 76 and the close at line 79; the read of the merges at line 82 stands on the notice, shown reached by the wait at line 81; the close at line 86 stands on further reads, shown reached by the wait at line 85; the reads at lines 89 and 90 stand on the hold in the lists, shown reached by the wait at line 88; the read of the notices at line 92 stands on a span, at line 91, since a notice that must not come sets no state
- `apps/desktop/test/watch-merge-waits.test.ts` "is told by the daemon once where the commit of", its row on a decision that is not heavy: the reversal stands on the decision in the lists, shown reached by the wait at line 169; the end of the running check at line 176 stands on the reversal in the lists, shown reached by the wait at line 171; the case's next act stands on a judgment that stored the hold, shown reached by the reads at line 178
- none in `apps/desktop/test/heavy-merge-mended.test.ts`: one expected sentence, with no act or wait changed; `apps/desktop/test/chain-store.test.ts`, `apps/desktop/test/daemon-notices.test.ts`, `apps/desktop/test/heavy-reads.test.ts`, `apps/desktop/test/line-state.test.ts`, `apps/desktop/test/merge-holds.test.ts`, `apps/desktop/test/merge-left.test.ts`, `apps/desktop/test/merge-waits.test.ts`, `apps/desktop/test/pull-request-owed.test.ts`, `apps/desktop/test/pull-request-watch.test.ts`, `apps/desktop/test/repositories.test.ts`, `apps/desktop/test/view-line-state.test.ts`: functions on values, and a store's file in a folder of the case's own

## Nits

| What differs | Location |
|---|---|
| S12 gives its real session to phase 2, and the plan's *Phases* gives it to phase 3 | `agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/frame/design.md` *User scenarios & acceptance* |
| The row on a second reversal says that the person is told once more while the hold stands. `apps/desktop/src/shared/merge-left.ts#mergeLeftNotifications` tells nobody while a hold of one kind goes on: the second notice comes once the hold went, as at the commit of the second reversal, and came again | `agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/gaps.md` *Not done* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether this pull request owes a run of the screenshots. `CLAUDE.md` *Work items across sessions and machines* asks for one where the diff touches a path the `screenshots` entry selects, and the diff touches `apps/desktop/src/renderer/`, `apps/desktop/src/shared/` and `apps/desktop/src/daemon/chain/says.ts`. The plan asks for one only where a shot shows the hold's sentence, and the phase record found none | `agentory/config.json`, `agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/frame/plan.md` *Phases* | the orchestrator |
| The whole suite, the lint and the typecheck at the target | the row in `agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/gaps.md`, whose label `unverified` holds | the broad run |

## Probes

Each ran in the round's clone at the target, through `node scripts/test-in-electron.mjs` in `apps/desktop`. `<scratch>` is the round's scratch folder.

| Command | Result |
|---|---|
| `test/test_tmp_s14.test.ts`, the world and the reads of the case of S14, with no reversal | The inspection read `lapsed` in the first lists, "Review round 1 is owed after the cleared commit", and the hold was the one the case expects |
| `agentic mutate apps/desktop/src/daemon/chain/record-names.ts --replace 'return CLOSING_RECORDS.some(' 'return name === "decisions.md" \|\| CLOSING_RECORDS.some(' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/reversal-merge.test.ts'" --out <scratch>` | The case of S13 failed. Those of S14 and S15 passed |
| The case of S14 as finding 1's fix writes it, at the target | Passed: `cleared` before the reversal, then `lapsed` by the path of `decisions.md` |
| The fixed case and the case as it stands, over that break and `if (open.length > 0) return` in place of the fix pass's condition in `apps/desktop/src/daemon/chain/step.ts` | The fixed case failed, and the case as it stands passed |
| `test/test_tmp_reversal.test.ts`, the world of S15, then `changeRoute` to the whole chain with the destination "Open the pull request", the merge being refused in that world, whose base is its repository's default branch | The hold named the two ways on. After the change its commit stood, the inspection read `lapsed`, the work item offered a new inspection, and no merge was asked |
| The same file, a decision written into the worktree's record alone and reversed there, beside a cleared head | Owlery committed the record with the reversal, the hold read that no inspection is cleared, and no merge was asked |
| `agentic mutate apps/desktop/src/shared/merge-left.ts --replace ', ...decisions.filter(isReversed).slice(0, 1)]' ']' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/reversal-merge.test.ts test/daemon-notices.test.ts --bail 1'" --out <scratch>` | Survived. No finding: the build's break holds it in `test/merge-left.test.ts`, whose case reads `tellsApart` itself |
