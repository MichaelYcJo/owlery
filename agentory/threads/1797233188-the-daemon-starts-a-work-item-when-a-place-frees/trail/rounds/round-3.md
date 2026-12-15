# Review round 3: 1797233188-the-daemon-starts-a-work-item-when-a-place-frees

```iadd
target: ca6c9c8c9, fixes 0dab2bcb4..ca6c9c8c9
```

This is a verifying round. It read round 2's record first, then issue #917 through `gh issue view` and `routing.md`, then the fix range with the code it calls, and only then the work item's records. The range holds no merge (`git log --merges 0dab2bcb4..ca6c9c8c9` printed nothing). It changes one docstring of `apps/desktop/src/daemon/daemon-prerequisites.ts`, adds one case to `apps/desktop/test/daemon-prerequisites.test.ts`, and adds a row to `gaps.md` and the close block to `trail/rounds/round-2.md`. No path of the range is one the `screenshots` entry of `Check inputs` selects, so the range owes no screenshot run.

Carried from rounds 1 and 2, and not established again: where each subject of the work lives (`daemon-prerequisites.ts`, `prerequisite-hold.ts`, `take-base.ts`, `prerequisites-record.ts`). Re-established at the target: what fills `recordsRead` and when an archived work item's record is read again (`apps/desktop/src/daemon/daemon-record.ts:66-68`, `:178-203`, `apps/desktop/src/daemon/daemon-archive.ts:235-236`, `apps/desktop/src/daemon/daemon-reads.ts:199-201`). Every verdict below was reached at the target. Each break and each probe ran in a clone of the branch at the target under the round's scratch directory, written `<clone>` below, through the repository's launcher `apps/desktop/scripts/test-in-electron.mjs`, and each break was restored after its run.

## Findings

### 1. Two ways into `issueOf` that end at the fallback to the record last read have no case: a work item with no branch, and a worktree whose `issue.md` gives no issue

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-prerequisites.ts:309-319`, `apps/desktop/src/daemon/daemon-prerequisites.ts:330`, `apps/desktop/src/daemon/daemon-prerequisites.ts:44`, `apps/desktop/test/daemon-prerequisites.test.ts`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-prerequisites.test.ts` in `<clone>/apps/desktop` with `issueOf` giving issue #7 for a work item whose branch is null, which passed 11 of 11 and printed that path reached five times in two cases, each with `record=null`; `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_branch_null.test.ts -t PROBE` with the same break, which failed, and at the target, which passed; `grep -n "issue.md\|ISSUE_FILE" apps/desktop/test/daemon-prerequisites.test.ts`, which printed nothing; read `apps/desktop/src/daemon/decision-record.ts:44-45`, `apps/desktop/src/daemon/daemon-record.ts:178-203`, `apps/desktop/src/daemon/daemon-archive.ts:235-236`, `apps/desktop/src/daemon/daemon-reads.ts:343-354`, `apps/desktop/src/shared/protocol.ts:62`
reopens: round-2#1
recurs: round-2#1
```

Why it matters: the close of round 2's finding 1 does not hold whole. That finding carries `recurs: round-1#1`, so its fix owes every path into and out of `PrerequisitesSubject.issueOf`, the method both findings name, each held by one case (the plugin's `skills/implement/fix-pass.md` *A finding with a `recurs:` line is owed the whole class of its unit*). The close lists four paths. For the third, "the worktree's `issue.md` cannot be read or git finds no single directory", it says the new case holds "the latter". For the fourth, a branch that is null, it says the path has no case of its own. So two paths the code tells apart reach the fallback at `:330` with no case: the `branch === null` entry at `:310` and `:320`, and the `try` at `:313-319` where the worktree holds the directory and its `issue.md` gives no issue. A path that no case holds is a finding by the plugin's `skills/code-review/SKILL.md` *A close is confirmed only where the fix covered its class*.

The first path is a common state, not a corner. A work item a person creates with no `branch` stands detached and has no branch until its first commit (`apps/desktop/src/shared/protocol.ts:62`, `apps/desktop/src/daemon/daemon-reads.ts:343-354`). Every turn of the hold reads each such work item of the base through `issueOf`. Two cases reach the path, the one that opens "builds the second once the first's pull request merged with a merge commit the base holds" and the one that opens "answers a person's creation and archive". With `issueOf` changed to take such a work item for #7's work item, all 11 cases of the file passed, so no case reads what the path gives. Today it gives null, since `readRecord` stores no issue for a work item with no branch (`decision-record.ts:45` lists no directory for it), and that is what H1 of `frame/design.md` gives: the work item of an issue is one whose `issue.md` names it. The probe case below failed on the break with "#7 (Probe) has not merged into `main`" and passed at the target.

The second path gives a person a result only the record holds. An archive that keeps the folder reads the record once, at the archive (`daemon-archive.ts:235-236`), and no pass reads an archived work item again until the next start (`daemon-reads.ts:199-201`, `daemon-record.ts:66-68`). So a first work item archived with its folder kept, whose `issue.md` a person later breaks or removes, is still found by the issue the record last read until the daemon ends. No case of the file writes or breaks an `issue.md`.

The release ships the right result on both paths today, read and probed. What it lacks is the case that keeps each, which is the *Regression test* row of `skills/code-review/SKILL.md` *Probes and regression tests*. This finding stands in `issueOf`, the method round-1#1 and round-2#1 name, so it is that chain's third finding.

The rest of the close holds. The case it added fails on the break round 2 ran, at `daemon-prerequisites.test.ts:414` with `expected [ true, false ] to deeply equal [ false, true ]`, and only that case fails, so it covers what the archived case at `:323` does not. The surviving mutant, the record read before the disk, is equivalent for every write the tree makes: the two reads differ only where both give an issue and the issues differ, and `stages-before-build.ts#recordIssue` refuses to write a second `issue.md` (`stages-before-build.ts:199`). A person's hand edit of an `issue.md` is the one input that tells them apart, and it shows only in a sentence's title until the next read of the record.

The docstring of `PrerequisitesUses.recordsRead` (`daemon-prerequisites.ts:44`) says the record's issue stands "for a work item whose records neither its worktree nor its branch holds". The second path above reaches it where the worktree does hold the records, so the fix rewrites that docstring too. `git grep -n -F 'whose records neither its worktree nor its branch holds' -- apps` printed that one line; the search is a sample of the fact's words.

```ts
// apps/desktop/test/daemon-prerequisites.test.ts, in the describe of #917's Scope items 5 and 6.
// Run as a probe at the target (green) and with `issueOf` taking a work item with no branch for #7's (red).
it("says that Owlery holds no work item for #7 where the one work item beside the second on `main` stands with no branch yet, since its record names no issue (H1, P6)", async () => {
  const { adapter } = noted(framesAfterFirst());
  const { c, made, handMany } = await handing(adapter);
  c().send({ type: "createWorkItem", requestId: 900, repo: made.repo, title: "Another work", cols: 80, rows: 24, base: "main" });
  const created = await c().message("workItemCreated", (m) => m.requestId === 900);
  const [second = 0] = await handMany("inspection", "stop", [SECOND.number]);
  const said = await c().until(() => {
    const chain = c().workItem(second)?.chain;
    return chain?.state === "rested" && chain.waits === "prerequisites" ? chain.says : undefined;
  });
  expect([said, c().workItem(created.workItem.id)?.branch]).toEqual(["The build waits for the work it is built after: Owlery holds no work item for #7 on `main`.", null]);
});

// A second case, in the same describe, for the worktree whose `issue.md` gives no issue. Written in sentences,
// since the file holds no constant of the first's directory:
// hand FIRST and SECOND over on "pull-request"; land the first's merge on `main` and answer `mergedView(merge)`,
// as the case at :391 does; archive the first with no `removeFolder`; overwrite `issue.md` in the first's
// directory of its kept worktree with text `readIssueRecord` refuses; start the second's chain; expect a build
// and no sentence "Owlery holds no work item". Seen red with `?? this.recordsRead.get(item.id)?.issue` removed.

// apps/desktop/src/daemon/daemon-prerequisites.ts:44
/** What was last read of each work item's record, whose issue stands, until the daemon ends, for a work item whose worktree and branch give no issue. */
```

```iadd
verdict: deferred #1322
answer: This finding is the third of the chain round-1#1, round-2#1, round-3#1, so under CLAUDE.md *Review* the fix passes from this round take the open `must` findings alone, and a `should` goes to a follow-up issue. The two paths into `issueOf`'s fallback that no case holds, a work item with no branch and one whose `issue.md` gives no issue while its records directory stands, give the result H1 states at this commit, as the round read and probed; issue #1322 holds both cases, the round's branch-null case run red and green among them, and the docstring of `recordsRead`.
```

## Confirmations

What matched: the fix range keeps what the issue asks. It changes no line of code that runs: the one change under `apps/desktop/src` is the docstring at `apps/desktop/src/daemon/daemon-prerequisites.ts:44`; read in `git diff 0dab2bcb4..ca6c9c8c9`.

What matched: what worked before still works, since the range changes no behaviour; read in the same diff. The new case at `apps/desktop/test/daemon-prerequisites.test.ts:391` takes the file's helpers as the archived case at `:323` takes them, and adds no helper or fixture another case reads; read.

What matched: the tests protect the fix range. The new case fails on the break of the fallback at `daemon-prerequisites.ts:330` and no other case does (`## Probes`). The range adds, moves or removes no call, so it touches no seam the plugin's `skills/verify/SKILL.md` *The narrow command still has to be able to fail* names, and owes no other break.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` stands at 905 lines, which this range did not change, and still holds the chain's run alone, since this work adds to its loop one act, the merge of the base the hold owes, which calls `take-base.ts#mergeBase`.

One subject: `apps/desktop/src/daemon/daemon.ts` stands at 992 lines, which this range did not change, and still holds the root's wiring alone, since this work adds the hold's subject to its wiring and its turn to the close's list of reads.

One subject: `apps/desktop/src/daemon/github.ts` stands at 810 lines, which this range did not change, and still holds the reads and writes of `gh` alone, since this work adds the merge commit to the read of a pull request and to its keep.

The case that `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` names, `apps/desktop/test/prerequisite-hold.test.ts:114`, stands. It is the one case of `notStartedSays` and pins its whole sentence, and the cases the line pairs it with pin other functions' sentences in a one-line body of the same shape.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop suite, the typecheck and the documents' leg at the target. The fix pass labels them `unverified`, and `gaps.md` `## Not verified` names the orchestrator for the pass's tree, which is honest. | `gaps.md` `## Not verified` | the orchestrator, at the broad run |
| The runs on the real path the plan's *Verified by* cells give to the orchestrator and to the owner, which come after the last round. | `gaps.md` `## Not verified` | the orchestrator, and the owner for `frame/questions.md` Q2 |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` at the worktree's top | Exit 0. It named `daemon-chain-run.ts` at 905 lines, `daemon.ts` at 992 and `github.ts` at 810, each past the guide of 800. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` at the worktree's top | Exit 0. It printed one `paired` line, of `apps/desktop/test/prerequisite-hold.test.ts:114` among sixteen one-line cases of other files. |
| The break of `daemon-prerequisites.ts:330` to `issue ?? null`, round 2's break run again, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-prerequisites.test.ts` in `<clone>/apps/desktop` | Exit 1: 1 of 11 failed, the case at `:391`, at `:414` with `expected [ true, false ] to deeply equal [ false, true ]`. |
| The break of `issueOf` to log and return issue #7 for a work item whose branch is null, then the same command | Exit 0: 11 of 11 passed. The path was reached five times, in the cases that open "builds the second once the first's pull request merged with a merge commit the base holds" and "answers a person's creation and archive", each with `record=null`. |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_branch_null.test.ts -t PROBE` in `<clone>/apps/desktop`, the file a copy of `daemon-prerequisites.test.ts` with the finding's first case added, with the break above | Exit 1: the case failed, and the sentence read "The build waits for the work it is built after: #7 (Probe) has not merged into `main`." |
| The same command at the target | Exit 0: the case passed, with the sentence "The build waits for the work it is built after: Owlery holds no work item for #7 on `main`." and the work item's branch null. |
