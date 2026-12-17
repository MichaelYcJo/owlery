# Review round 1: 1797483324-a-reopened-pull-request-starts-its-failed-checks-over

```iadd
target: ba5f4f96e against origin/release/v0.10.1
```

This is the work item's first round, so no fact is carried from an earlier one. The round read issue #1346 through `gh issue view`, `routing.md`, and the diff from the merge base `59a1f079e` to `ba5f4f96e`, with the code the diff calls, before it opened the frame and the phase record. Its clone is a `git clone --no-local` of the worktree at `ba5f4f96e`, with the worktree's two `node_modules` folders copied in, written `<clone>` below, and the branch's worktree is written `<root>`.

## Findings

### 1. The rule that picks which stored failed-check events a store carries, by the pull request's address, stands in the pull request subject's file and not in `check-failures.ts`, where the frame placed it

```iadd
severity: should
kind: decision changed
location: `apps/desktop/src/daemon/daemon-pull-request.ts:687`, `apps/desktop/src/daemon/check-failures.ts:54`, `apps/desktop/src/daemon/comment-events.ts:50`, `apps/desktop/test/check-failures.test.ts`
evidence: read `apps/desktop/src/daemon/daemon-pull-request.ts:685-692`, `apps/desktop/src/daemon/check-failures.ts:35-66`, `apps/desktop/src/daemon/comment-events.ts:50-53`, `agentory/threads/1797483324-a-reopened-pull-request-starts-its-failed-checks-over/frame/plan.md:23`, `agentory/threads/1797483324-a-reopened-pull-request-starts-its-failed-checks-over/frame/design.md:29`
```

Why it matters: `frame/plan.md` *Alternatives considered* row A6 is `chosen`. It reads "The judgment of which stored failed-check events a store keeps stands in `check-failures.ts`". *Scope* item 1 gives that judgment two parts. At one address, the stored events are judged against the read. At another address, or with nothing stored, every failed check is a new event. Row A5 adds that "the judgment stays in `check-failures.ts` (A6), so the file grows by the store path alone", because `daemon-pull-request.ts` already stood past the guide of 800 lines. Row A7 rejected a split in which a carry rule stands apart from its kind's own file, since "a change of one misses the other".

The build put the second part in the store path. At `daemon-pull-request.ts:687`, `storeRead` decides `stored?.url === read.url ? stored.failedChecks : undefined` before it calls the unchanged `failuresAfter`. That expression is the rule of which stored events a store keeps, and `check-failures.ts` holds no part of it. The comment events' twin of the same rule, `commentsCarried`, stands with its kind in `comment-events.ts:51`. So the two kinds' address rules now stand in two files, which is the split A7 rejected. A later change of what counts as the same pull request must find both. The phase record claims "Built as chosen: A1, A5 and A6", and that `check-failures.ts` "gained no unit". The second half holds, but the code does not build A6 as chosen: `daemon-pull-request.ts:687` holds the judgment's address test. The `left to the build` row leaves the judgment's "names and arguments" open, and not the file it stands in. The behaviour is right, and the round found no output that differs. The finding stands on `agents/proofer.md` *A round reads where the diff put each subject the frame placed*, which holds logic of a subject added to another subject's file to be a finding whatever behaviour it changes.

The fix moves the address test into `check-failures.ts` beside the judgment, has `storeRead` call it, and repoints the comment of `commentsCarried`. It also adds a case of the new unit to `apps/desktop/test/check-failures.test.ts`, as `comment-events.test.ts` holds one of `commentsCarried`. Each statement the snippet reaches was listed with `git grep -n -e "storeRead" -e "stored?.url === read.url" -- apps/desktop/src`. That search printed `daemon-pull-request.ts` (the docstrings at 248, 627 and 671-684, and the code at 282, 665, 685 and 687), `daemon-open-pull-request.ts:56,180-181` and `comment-events.ts:50`. Only line 687, the docstring at 671-684 and `comment-events.ts:50` state where the address test stands. A search on the words is a sample, so the fix pass reads the header of `check-failures.ts` too, which names what the file holds.

```ts
// apps/desktop/src/daemon/check-failures.ts, beside `failuresAfter`
/** The failed-check events a store of a newly read pull request at the address `url` judges against (`failuresAfter`): those of the pull request stored where it is at that address, as one a person reopened on GitHub, and none where the addresses differ or nothing was stored, so each check failed at the read's head is then a new event (`frame/design.md` *Scope* item 1 of #1346). */
export function failuresCarried(stored: PullRequest | null | undefined, url: string): readonly FailedCheck[] | undefined {
  return stored?.url === url ? stored.failedChecks : undefined;
}

// apps/desktop/src/daemon/daemon-pull-request.ts, in `storeRead`, replacing line 687
const { read: judged, owed } = this.judgeFailures(workItemId, failuresCarried(stored, read.url), read);
// and the import at line 27 adds `failuresCarried`; the docstring of `storeRead`
// cites `check-failures.ts#failuresCarried` where it says the events of another
// address are not judged against.

// apps/desktop/src/daemon/comment-events.ts:50, the parenthesis
// (`check-failures.ts#failuresCarried` carries the failed-check events beside them, through `daemon-pull-request.ts#PullRequestSubject.storeRead`)

// apps/desktop/test/check-failures.test.ts, a case beside those of `failuresAfter`
it("carries the stored events where the store is at the read's address, and none at another address or with nothing stored", () => {
  const held = { ...pullRequest, failedChecks: [event] }; // NAME NOT IN TREE: the file's own fixture of a stored pull request and an event, named as the file names them
  expect(failuresCarried(held, held.url)).toEqual([event]);
  expect(failuresCarried(held, "https://github.com/owner/project/pull/2")).toBeUndefined();
  expect(failuresCarried(null, held.url)).toBeUndefined();
  expect(failuresCarried(undefined, held.url)).toBeUndefined();
});
```

The fix pass may instead say why the address test belongs to the store path. In that case the orchestrator writes a correction row of `frame/plan.md` *Judgments of the run* that moves row A6's placement of the address test.

```iadd
verdict: fixed b7691e6e5
answer: The address test moved into `check-failures.ts#failuresCarried` (841ba5ff4), `storeRead` calls it at `daemon-pull-request.ts:688`, and the docs of `storeRead`, `failuresAfter` and `comment-events.ts#commentsCarried` name it (b7691e6e5). The unit is the one the round's paste-ready fix names and the orchestrator's prompt ordered built, as row A6 chose; no `Scope` item of the frame holds its name. The paste-ready fix was read against the frame before it was applied and taken as written, its test fixture named as `check-failures.test.ts` names its own. Nothing replaced a mechanism, so no list of replaced inputs is owed: the expression moved as it stood. A case `check-failures.test.ts` "gives the events of the stored pull request where it is at the read's address, and none at another address or with nothing stored (#1346)" holds the unit, and `agentic mutate` over `check-failures.ts` with two mutants in one call, the address test dropped and the unit returning `undefined` always, ended `2 mutants, 2 red, 0 SURVIVED`. The seam, `storeRead` calling the unit, was broken once, `failuresCarried(stored, read.url)` replaced by `undefined`, and the look's `#1346` case failed on the event's `since` 7 for 3 (`red: the cases failed against the mutation`); no mutant survived. The run of the set `tests-reading.mjs` prints for the changed paths, 232 files, ended `225 passed | 7 skipped`, at 841ba5ff4, before the two comment-only edits of b7691e6e5; `check-failures.test.ts` and `pnpm run typecheck` ran after them and passed (14 of 14). `agentory/config.json` holds no `Fast checks` key. The evidence command, `git grep -n -e "storeRead" -e "stored?.url === read.url" -- apps/desktop/src`, prints `storeRead` at `comment-events.ts:50` (a comment that names it as the caller), `daemon-open-pull-request.ts:56,180,181`, `daemon-pull-request.ts:248,281,282,627,664,665,686`, which call it or describe it, and no `stored?.url === read.url` at all. Two sentences of `trail/phases/phase-1.md` are false of HEAD and stay as written: "`check-failures.ts` gained no unit, only its header and the doc of `failuresAfter` said what now calls it" (it gained `failuresCarried`), and the paragraph "The run on the real path is not taken" (finding 2 took it). The read of the range after the last fix commit, `agentic range agentory/threads/1797483324-a-reopened-pull-request-starts-its-failed-checks-over --from ba5f4f96e --out <scratch>/range.txt`, ran at 2178b99aa and its 313 lines were read to the last; it printed no further statement of the address rule, and the two commits after it changed a doc comment in `check-failures.ts` and the third row of `gaps.md`, which a `git diff 2178b99aa HEAD` shows alone.
```

### 2. The look's run on the real path, which the plan gives to the build, was not taken, and the build looked for a pull request only in this repository, where the frame allows any the person's `gh` can read

```iadd
severity: should
kind: promise not shown
location: `agentory/threads/1797483324-a-reopened-pull-request-starts-its-failed-checks-over/frame/plan.md:33`, `agentory/threads/1797483324-a-reopened-pull-request-starts-its-failed-checks-over/gaps.md:7`, `agentory/threads/1797483324-a-reopened-pull-request-starts-its-failed-checks-over/trail/phases/phase-1.md:13`
evidence: read `agentory/threads/1797483324-a-reopened-pull-request-starts-its-failed-checks-over/frame/plan.md:27`, `agentory/threads/1797483324-a-reopened-pull-request-starts-its-failed-checks-over/frame/plan.md:33`, `agentory/threads/1797483324-a-reopened-pull-request-starts-its-failed-checks-over/frame/questions.md`, `agentory/threads/1797483324-a-reopened-pull-request-starts-its-failed-checks-over/gaps.md:7`; executed `gh pr list --repo MichaelYcJo/owlery --state open --json number,headRefName,statusCheckRollup`
```

Why it matters: the *Verified by* cell of phase 1 gives the issue's first *Done when* item, on the real path, to the build. The run is a daemon built from the branch, with a run folder whose store holds a work item for the branch of an open pull request with a check failed at its head. That pull request is stored `closed` with the check's event `kept`, and the look must store it open with the event's `since` and `output` kept and no read of the failure. The run reads GitHub and writes nothing to it. The cell leaves the stage's and the press's runs to Q1, and leaves the look's run outside Q1. The `left to the build` row at `frame/plan.md:27` names what the run needs: "an open pull request with a check failed at its head that the person's `gh` can read". It does not limit that pull request to this repository.

The phase record claims the run could not be taken because "no open pull request of this repository had a check failed at its head when the build looked". It also claims a probe pull request "is an act that leaves the machine, which `frame/questions.md` Q1 leaves to a person". The first claim holds for this repository: the round's `gh pr list` also lists one open pull request, #1417, with no check failed. But the frame's condition reaches any repository the person's `gh` reads, and a clone of such a repository with an open same-repository pull request whose check failed needs no write to GitHub. The second claim joins the look's run to Q1, which asks only about the stage and the press. `gaps.md:7` follows it and gives the look's run to the orchestrator only if the person answers Q1 with the probe, and to the person otherwise. So a promise whose run the build owed does not show. An inspector that reads the phase's status `a2ab81efc` against its cell finds the run missing and the reason narrower than the frame's condition.

The fix is one of two acts. Either the build takes the run as the cell gives it, on an open pull request with a check failed at its head of a repository the person's `gh` reads, and names that pull request, the commit and what the run printed in `trail/phases/phase-1.md` under `## What this phase found`, as the `left to the build` row asks. Or the orchestrator writes a correction row that gives the look's run to the party `gaps.md:7` names, saying why the build cannot take it. With that row the open row of `gaps.md` is no finding.

```markdown
| 2026-12-17 | A correction row: the look's run on the real path in phase 1's *Verified by* cell is taken by <the orchestrator, or the person>, not by the build, because <the reason, which reaches the frame's condition of any pull request the person's `gh` can read>. | round 1 finding 2 | `skills/implement/SKILL.md` *Document layout* |
```

The placeholders inside the row above are the orchestrator's to fill, and the row's opening words follow the form the paragraph opening **A correction row is what the frame states.** of `skills/implement/SKILL.md` *Document layout* gives.

```iadd
verdict: fixed b7691e6e5
answer: The run was taken, as phase 1's *Verified by* cell and the `left to the build` row of `frame/plan.md` give it, on any pull request the person's `gh` reads. The search: `gh pr list --state open` of this repository listed #1417 with no failed check; `gh api search/issues` with `is:pr is:open status:failure` listed open pull requests with a failed check across GitHub, and `gh pr view` of nine of them kept three same-repository ones of other owners with a failed check. The run on the first found its head had moved between the search and the run, so the look stored a pull request whose events did not match and showed nothing; it is not counted. The run on the pull request is in `gaps.md`, whose row of the look is now closed with what it showed: the real `Daemon` of the branch's tree, the person's `gh` behind a wrapper that refuses every write (3 calls, 0 `REFUSED-WRITE`), the stored closed the pull request with the event of `Pages changed` at `since` 3, `taken` 2, output `kept`, and after the look the store held the pull request `open` with that event unchanged and its text file unchanged, and one `gh api …/check-runs` call, for the new event `Header rules`, none for the carried one. The probe file `test_tmp_1346_real_look.test.ts` ran once there (the first run aside) and is removed from the tree; its copy and the clones stand in the crafter's scratch directory. The row of the stage's and the press's runs stays open under Q1. `gaps.md` row 1 no longer waits on Q1. The sentence of `trail/phases/phase-1.md`, "The run on the real path is not taken", is false of HEAD for the look, and stays as written.
```

## Confirmations

What matched: whether the change does what the issue asks. The first *Done when* item is decided: a pull request stored again at its own address keeps its failed-check events, judged against the read. The chain's stage (`daemon-pull-request.ts:282`), the look's adoption (`daemon-pull-request.ts:665`) and the person's open press (`daemon-open-pull-request.ts:181`) all store through `storeRead` (`daemon-pull-request.ts:685-692`). That path judges the stored events through the unchanged `check-failures.ts#failuresAfter` and carries the comment events through `commentsCarried`, as before. The second item holds: the adoption's comment that a pull request found "is another than any the work item stored" is gone. The docstrings of `runPullRequest`, `adopt` and the press, the header of `check-failures.ts`, the doc of `failuresAfter`, `check-output.ts#KeptOutputs.keepOnly` and `comment-events.ts#commentsCarried` say what the code does. A `git grep` on "reopen", "another than any", "is a new event" and "commentsCarried" under `apps/desktop/src` and `docs` found no other sentence that states the old behaviour. `docs/architecture.md:444` ("when the daemon first read it failed") reads truer after the change. Read.

What matched: whether what worked before still works. The comment carry is the same expression at each place (`commentsCarried(stored, read.url)`), with the stored pull request read at the write as before. At another address the events start over, as at the base (`failuresAfter` given `undefined`). A watch read under way while a stage or a press stores still finds `unread(current) !== unread(before)` at `daemon-pull-request.ts:465` and stores nothing, because `readAt` and `pushed` differ. A read of an output under way when `storeRead` carries its event `unread` lands on the carried event through `withOutput`, as on a watch read's event. Nothing else was found on that read. `judgeFailures` reads `outputTries`, so a carried `unread` event whose read began within `prRestPollMs` is not owed twice. The store's format and the messages are unchanged (row R12). `git merge-tree --write-tree HEAD origin/release/v0.10.1` exits 0 against the base's #1383. Read, and executed for the merge.

What matched: whether the tests protect the change. The round broke the three seams where each place reaches `storeRead`. The stage stored `viewed` with the comment carry alone, the press stored `sent.viewed` with no carry, and the adoption judged against no stored event and stored directly. The `#1346` cases of the three files ran against those breaks and failed: the stage's (R2) and the press's (R3) on `failedChecks`, and the look's (R1 and R4, R9) on the carried event. The look's cases of R5 and R7 also failed. They hold the unit `storeRead`, since the adoption's break also skipped `settleFailures`, and not the seam. The build's mutation claim for that unit stands as read. See `## Probes`.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` still holds the one subject of a work item's pull request as the daemon keeps it: its stage, the watch's reads, the look's adoption, the merge read and the failed checks' outputs. The 20 lines the change added are `storeRead`, the store of that same pull request. The one line of another subject's logic it took in is finding 1's to move.

One subject: `apps/desktop/test/chain-pull-request.test.ts` holds the cases of the chain's pull request stage, and the 23 lines added are one more case of that stage's store.

The one line that `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1` printed pairs the press's case at `apps/desktop/test/daemon-open-pull-request.test.ts:274` (R3) with the look's case at `apps/desktop/test/daemon-pull-request.test.ts:265` (R1, R4) by their titles (27/35 words). Both cases stand. Each drives a different place that stores through `storeRead`, the person's open press and the look's adoption. The round's breaks show each case red only under its own place's break, so no case fails under every mutant the other fails under.

## Nits

| What differs | Location |
|---|---|
| Row R6's "Verifiable how" names a case of the stage or the press with the stand-in `gh` that moves the head. The build holds R6 through the stage's and the press's cases of their call into `storeRead` and the existing head-moved cases of `failuresAfter` in `check-failures.test.ts`, which the path calls unchanged. | `agentory/threads/1797483324-a-reopened-pull-request-starts-its-failed-checks-over/frame/design.md:58` |
| Row R10's "Verifiable how" names a case whose stand-in `gh` answers only after another write stored. The build holds R10 by its structure instead: `storeRead` reads the stored pull request in the same synchronous call that writes it, and its input exists only after `gh` answered, so no case can make the read come before another write. | `agentory/threads/1797483324-a-reopened-pull-request-starts-its-failed-checks-over/frame/design.md:62` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite is labelled `unverified` for the work item's change: the round ran only the `#1346` cases against its breaks. The broad run, and the two cases `gaps.md` names as failing in one run of two, are the orchestrator's. | `agentory/threads/1797483324-a-reopened-pull-request-starts-its-failed-checks-over/gaps.md` | the orchestrator's broad run |
| The build has not merged the base, which took #1383 (`b4f105bb0`) after the frame's commit. `git merge-tree` reports no conflict, and whether the cases pass after the merge is the merge's own run. | `apps/desktop/src/daemon/pull-request-checks.ts` | the orchestrator |
| The stage's and the press's runs on the real path, on a reopened probe pull request. | `agentory/threads/1797483324-a-reopened-pull-request-starts-its-failed-checks-over/frame/questions.md` | the person, who answers Q1 |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1` at `<root>` | Exit 0, two lines: `apps/desktop/src/daemon/daemon-pull-request.ts: 826 lines, past the guide of 800, and 806 at the merge base with origin/release/v0.10.1.` and `apps/desktop/test/chain-pull-request.test.ts: 859 lines, past the guide of 800, and 836 at the merge base with origin/release/v0.10.1.` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1` at `<root>` | Exit 0, one line: `paired titles 27/35` between `apps/desktop/test/daemon-open-pull-request.test.ts:274` and `apps/desktop/test/daemon-pull-request.test.ts:265`. |
| Three breaks in `<clone>`, one at each place: the stage's `storeRead` call replaced by a store of `viewed` with `commentsCarried` alone, the press's by a store of `sent.viewed` with no carry, and the adoption's by `judgeFailures(item.id, undefined, found)` and a direct store. Then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain-pull-request.test.ts test/daemon-open-pull-request.test.ts test/daemon-pull-request.test.ts -t "#1346"` in `<clone>/apps/desktop`, with `<clone>` restored with `git checkout -- apps/desktop/src` after it. | Six failed, 69 skipped. The stage's R2 case failed on `failedChecks` missing from the stored pull request. The press's R3 case failed with `failedChecks` undefined. The look's R1 and R4 case failed with the event lacking its `taken`. The look's R5 case failed on the text left in the run folder. R7 and R9 failed when their 30 s wait ended with no output read. The three breaks stood together, and each file's `#1346` cases drive one place only. |
| `gh pr list --repo MichaelYcJo/owlery --state open --json number,headRefName,statusCheckRollup` | One open pull request, #1417, with no check failed. |
| `git merge-tree --write-tree HEAD origin/release/v0.10.1` at `<root>` | Exit 0, no conflict. |
| `git grep -n -i "reopen" -- docs apps/desktop/src` and `git grep -n "another than any\|is a new event\|commentsCarried" -- apps/desktop/src docs` at `<root>` | The reopen sentences stand only in the rewritten comments of `daemon-pull-request.ts`, `daemon-open-pull-request.ts` and `daemon-pull-request-comments.ts:40`, and the old adoption comment is gone. |
