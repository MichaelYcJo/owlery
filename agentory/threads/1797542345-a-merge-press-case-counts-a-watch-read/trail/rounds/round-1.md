# Review round 1: 1797542345-a-merge-press-case-counts-a-watch-read

```iadd
target: 7c1474123 against origin/release/v0.10.2
```

This is the work item's first round, so it carries no fact from an earlier round. The round worked in the branch's worktree, written `<root>` below. `<scratch>` is the round's scratch directory outside the repository. The one break the round ran was an edit of `apps/desktop/test/merge-pull-request-cases.ts` in `<root>`, restored after its run, and `git -C <root> status --porcelain` printed nothing after the restore.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2` named no file: it printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` printed no line, since the change adds and changes no case. So neither command leaves a file or a case for this record to judge.

## Findings

### 1. The work ties one helper's timer to the case limit, and leaves the same coincidence in the other helpers that hold a daemon's timer past a case's span

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/watch-merge.test.ts:162-182`, `apps/desktop/test/chain-pull-request.test.ts:233-234`, `apps/desktop/test/daemon-run.ts:517`, `agentory/threads/1797542345-a-merge-press-case-counts-a-watch-read/frame/design.md`
evidence: executed `git -C <root> grep -n -E "(prPollMs|prRestPollMs|commitPollMs): 60_000" -- apps/desktop/test` at 7c1474123, which printed 44 lines; read `apps/desktop/test/watch-merge.test.ts:162-182`, `apps/desktop/test/chain-pull-request.test.ts:233-234`, `apps/desktop/test/daemon-run.ts:517`, `apps/desktop/scripts/state-bound.mjs`, `frame/design.md` G7 and *Scope*, `frame/plan.md` *Alternatives considered*
```

Why it matters: the frame's reason to build anything is G7 and the `rejected` row "Close #1335 with no build". A helper that holds a daemon's timer past a case's span with a literal 60 s holds it only while `CASE_MS` of `apps/desktop/scripts/state-bound.mjs` stays at 60 s. G7 also says that a later measurement can raise that limit. The change fixes that defect in `pressing` alone, and the same defect stands in other helpers at the target:

- `watching` in `apps/desktop/test/watch-merge.test.ts:182` starts its daemon with `prPollMs: 60_000, prRestPollMs: 60_000`. Its doc comment at `:162-169` says the watch "reads every pull request at its start and again only after a minute". That is the wording `pressing` carried before this change.
- The case at `apps/desktop/test/chain-pull-request.test.ts:233-234` states its reliance in a comment: "Every read of the watch is the case's own, through a readLists, so no read of the daemon's timer comes between its steps". It gets that by `prPollMs: 60_000, prRestPollMs: 60_000`.
- `apps/desktop/test/daemon-run.ts:517` tells a case that counts the lists after a commit to hold "the interval off (`commitPollMs: 60_000`)". A case that follows it holds the commit read past its span by the same coincidence.

If `CASE_MS` rises, each of these can count a timed read in a long case and fail as #1335 reports. No sentence would name why, which is the failure the frame's `rejected` row gives for closing the issue with no build. Contract rule 12 asks for the fix of the whole class. The grep above is a sample: it lists the literal's spellings on three options and finds no other way of writing the bond. Of the 44 lines it printed, the three sites above say in a comment that they hold the timer for the case's span. Whether each other line relies on it is the fix's own reading.

The fix keeps this work item one phase, as `CLAUDE.md` *Work items across sessions and machines* asks of a unit of work. The orchestrator files a follow-up issue for the class, and the frame names it as out of scope. Where the orchestrator takes the class into this work, the fix replaces the literals at the three sites above with `CASE_MS` from `./waits`, rewrites `watching`'s doc comment as `pressing`'s now reads, and reads each other line the grep printed. The text below covers the follow-up path:

```markdown
6. **Out of scope: the other helpers that hold a daemon's timer past a case's span with a literal 60 s.** `watching` in `apps/desktop/test/watch-merge.test.ts`, the cases of `apps/desktop/test/chain-pull-request.test.ts` that start from `prPollMs: 60_000`, and the advice of `apps/desktop/test/daemon-run.ts` to hold `commitPollMs` at 60 s rest on the coincidence G7 names, as `pressing` did. #<follow-up> holds them, with the lines `git grep -n -E "(prPollMs|prRestPollMs|commitPollMs): 60_000" -- apps/desktop/test` prints.
```

The follow-up issue's body, for the orchestrator to post:

```markdown
test: helpers hold a daemon's timer past a case's span with a literal 60 s, which holds only while the case limit stays at 60 s

`pressing` of `apps/desktop/test/merge-pull-request-cases.ts` now takes `CASE_MS` for the watch's intervals (#1335). Other helpers still write the bond as a literal: `watching` in `apps/desktop/test/watch-merge.test.ts` ("again only after a minute"), the cases of `apps/desktop/test/chain-pull-request.test.ts` that start from `prPollMs: 60_000` ("no read of the daemon's timer comes between its steps"), and `apps/desktop/test/daemon-run.ts`, which tells a case to hold `commitPollMs` at 60 s. A rise of `CASE_MS` would let a timed read land inside a long case.

Done when: each helper or case that holds a daemon's timer past its own span takes the interval from `CASE_MS`, and the other uses of the literal are read and left as they are, with a reason.
```

```iadd
verdict: fixed 657df40f9
answer: Followed the orchestrator's decision on the follow-up path. Commit 657df40f9 adds Scope item 6 to frame/design.md as the finding drafts it, with `#1489` for the follow-up, and changes no code. The finding holds: `git grep -n -E "(prPollMs|prRestPollMs|commitPollMs): 60_000" -- apps/desktop/test` lists the three sites it names, and the frame now names them as out of scope, so the literals stand by decision and G7's coincidence is no longer unstated. The class is held by #1489, which reads each other line the grep prints; this pass did not read those lines and calls the grep a sample of the literal's spellings. No unit is added and no mutation run applies, as no code changed.
```

## Confirmations

What matched: the change does what the issue asks. Since #1452 (`dbb2d7616`, in the base), `pressing` returns only on the daemon's `done` to its `readLists` 900, which comes once the watch's turn it made due has ended (`apps/desktop/src/daemon/daemon-clients.ts`, `answerReadLists` and `readOutside`). The watch then sets the next read at the read's end plus `prPollMs` or `prRestPollMs` (`apps/desktop/src/daemon/daemon-pull-request.ts`, `readPullRequest`, the line after the comment opening "The read asked GitHub"). With both at `CASE_MS`, the next timed read falls after the end of the case that called the helper, since Vitest's limit for that case is the same `CASE_MS` (`apps/desktop/vitest.config.mts`, `testTimeout`). The other reads of the watch that no turn waits for, the comments reads and the drafts reads, are left out of `calls()` by the stand-in (`apps/desktop/test/chain-run.ts`, `listed`). Read.

What matched: what worked before still works. `CASE_MS` is `STATE_MS * CASE_LIMIT_RATIO`, 30 000 times 2, in `apps/desktop/scripts/state-bound.mjs`. So the three options keep the 60 000 they held at the base, and no case of either press file changed (`git diff --stat origin/release/v0.10.2...HEAD`). The helper's wait for `done`, `c.asked`, runs out at `STATE_MS` (`apps/desktop/test/chain-run.ts:81`), before the daemon's `listsWaitMs`. That matches the doc comment's last sentence. Read and executed.

What matched: the tests protect the seam the diff touches, from the helper's options to the daemon's watch. With the helper's intervals broken to 200 ms, 6 cases of `daemon-merge-pull-request.test.ts` failed (`## Probes`). Five failed on calls of `gh` they counted, and one on a press's answer that the watch's extra reads changed. G1's case of the frame, scenario 8 with no branch, passed under that break, because its press refuses before a 200 ms timer fires. The cases that failed hold the seam in its place, and the frame's `rejected` row for a new case that pins H1 gives the reason for adding none. Executed.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck at the target are `unverified` by this round (contract rule 2). The issue's second *Done when* item, a wide run under load, is that broad run. | `agentory/threads/1797542345-a-merge-press-case-counts-a-watch-read/gaps.md` *Not verified* | the orchestrator |
| Whether `daemon-merge-pull-request.test.ts` fails in the release's later broad gates (A4). | `agentory/threads/1797542345-a-merge-press-case-counts-a-watch-read/frame/design.md` *User scenarios & acceptance* | the orchestrator |

## Probes

| Command | Result |
|---|---|
| In `<root>/apps/desktop`, with `pressing`'s `prPollMs` and `prRestPollMs` edited to 200: `node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts test/daemon-merge-pull-request-pane.test.ts`, output in `<scratch>/break.txt`; the edit was restored after the run | exit 1: 6 failed and 18 passed. The failing cases were scenario 2, S6 of #1342, scenarios 3 and 4 (the lapse), S1 and S8 (the stopped stage), the case of the watch's wait after a press's read, and scenarios 3 and 8 (draft, closed or merged). Five failed on a count of `gh` calls that held more calls than the case expected, and S6 on a `pullRequestMerged` answer where it expected a refusal. Scenario 8 with no branch and the pane file's case passed. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2` in `<root>` | exit 0, no file named |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` in `<root>` | exit 0, no line printed |
