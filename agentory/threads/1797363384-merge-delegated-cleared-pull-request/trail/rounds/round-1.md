# Review round 1: 1797363384-merge-delegated-cleared-pull-request

```iadd
target: af8bdd8d6 against origin/release/v0.9.0
```

The round read issue #918 with `gh issue view 918 --comments`, the branch's diff against `origin/release/v0.9.0` (its merge base `a8777687`, still the base's tip after `git fetch origin`), and the code the diff calls, before it opened the work item's records. This is the first round, so no fact is carried from an earlier one. The build's mutation and seam-break claims in `trail/phases/phase-1.md` and `trail/phases/phase-2.md` were read as claims. The round ran one of those breaks again (the line of finding 2) and took the others as read. Of those, the break of the press's wait for its turn and of `mergeOrder`'s order were not run again, since each names the case it failed and that case asserts the guard.

## Findings

### 1. A failed run of a workflow that runs for two events on one head is dropped from the checks, the line and the failed-check events

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/github.ts:510`, `apps/desktop/src/daemon/github.ts:512`, `apps/desktop/test/pull-request-checks.test.ts`, `docs/architecture.md:426`, `docs/iadd.md:244`, `docs/architecture.ko.md:426`, `docs/iadd.ko.md:244`, `apps/desktop/src/shared/protocol-github.ts:50`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_918_round1.test.ts` in apps/desktop of the round's clone (see `## Probes`); executed `git grep -n -F "same workflow" -- docs apps/desktop/src agentory/threads/1797363384-merge-delegated-cleared-pull-request`; read `apps/desktop/src/daemon/github.ts:496-536`, `apps/desktop/src/daemon/head-runs.ts:676-679`
```

Why it matters: `newestRuns` (`github.ts:510`) treats two `CheckRun` entries as runs of one check where they share `name` and `workflowName` (`github.ts:512`), and keeps only the one that started last. A repository whose workflow runs on both `push` and `pull_request` gets two workflow runs on one head. Both list the same job names under the same workflow name, and the pull request's checks list shows both. Whichever started later wins, so a `push` run that failed beside a `pull_request` run that passed a few seconds later disappears.

The probe shows it. Given a failed run and a later passing run of one check of one workflow, `checksOf` answers `passed` with one check, `failuresAfter` raises no event, and `headRunsOf` holds the merge with "The workflow CI concluded failure". So the work item's line says the checks passed and no notification comes. At the same time, the pull request carries a hold that names a failed workflow.

Before this change `checksOf` read every entry (`rollup.map(...)` in the diff of `github.ts`), so the failure stood as `failed` and raised its event. That breaks the issue's third line, "A failed check stops the merge and returns to the work item", for such a repository. The merge itself stays held, because H3 keys a run by `workflow_id` and `event` (`head-runs.ts:679`). So this is `should` and not `must`.

The build follows `frame/design.md` H2 word for word: H2 keys a check by `name` and `workflowName` alone. The frame's grounds for H2 (G4, G5) are runs of one event: `inspection` runs cancelled by a later `edited` run. `statusCheckRollup` gives no event field, so the code cannot tell the two cases apart from the rollup alone.

The search for "same workflow" printed the other places that state H2's rule: `docs/architecture.md:426`, `docs/iadd.md:244`, their Korean pages, `protocol-github.ts:50`, and the frame's G5, A3, A5 and its two `to` texts. The search is a sample: a sentence that states the rule in other words escapes it.

```text
The fix keeps a replaced run out only where the two runs are of one workflow for one event, as H3 already keys them:

- Give each CheckRun of the rollup the event of its workflow run. The rollup that `gh pr view` prints holds no event, so the event comes from another read. One way is the run id in the entry's `detailsUrl` (`.../actions/runs/<run id>/job/<job id>`), matched against the `id` and `event` of the runs that H3's call `actions/runs?head_sha=<head>` lists. Another is a `gh api graphql` read of the head's check runs with `checkSuite { workflowRun { event } }`.
- Key a check by name, workflow name and event in `newestRuns`. Where the event cannot be read, keep every entry, as `checksOf` did before this work, so a failure is never dropped on a guess.
- Add a case to `apps/desktop/test/pull-request-checks.test.ts`: a failed run and a later passing run of one check whose workflow runs differ in event read `failed`, and raise one event.
- Rewrite the sentences the search printed so each says "by the same workflow for the same event". The frame's H2 is the orchestrator's, by a correction row.
```

```iadd
verdict: fixed 2d66d8291
answer: `newestRuns` now keys a check's runs by its name, its workflow's name and the event of its workflow run, and `checksOf` and `inspectedIn` take those events from `viewPullRequest`. Where two check runs of the rollup share a name, `viewPullRequest` reads the events with one `gh api graphql` of the head's check suites (each suite's `workflowRun { event }` and its `checkRuns { databaseId }`), and matches each entry by the check run id its `detailsUrl` ends in, an Actions job's `/actions/runs/<run>/job/<id>` or a check run's own `/runs/<id>`. Where the event of any run of a check is not read (no id in the address, no suite, a suite with no workflow run, a call that fails or an answer that does not read), no run of that check is dropped. This reads the event by the GraphQL route and not by the run id against `actions/runs?head_sha`, which H2's correction row names: on #1326's head the posted check `inspection` has the address `.../runs/152603121978`, which holds no Actions run id, so the REST route reads its event only with a second call (`commits/<head>/check-runs` for its suite id, matched to `check_suite_id` of the runs), while the GraphQL read gives every one of the 10 entries of that rollup an event in one call, at a `rateLimit.cost` of 1 (executed, both reads against #1326's head). The read runs only where two check runs share a name, so a read with no such pair makes no new call; where one runs it is one GraphQL call on GraphQL's own budget, at most once per read of the pull request, by the watch, the stage or a press. The replaced comparison handled these inputs, each kept and held by a case that passed against `cb31c5e15` (`agentic red` run below, 36 cases passed there): two runs of one check by one workflow, either order (`pull-request-checks.test.ts` "counts the newest run of a check a later run of its workflow replaced"); a run that has not begun, and two that began together (the case "reads a run that has not begun as newer"); one name by two workflows, absent and empty workflow names as one value, status contexts and unreadable entries as they are (the case "reads runs of one name by two workflows"); places in the list (the case "keeps each entry's place"); failed-check events (the case "gives no failed-check event"); the newest `inspection` (the case "reads the head as inspected only where", now with the posted check's own address form); and the same through `viewPullRequest` (`pull-request.test.ts` "reads the newest run of each check GitHub lists"). One item is dropped: a rerun of a check whose event cannot be read, as a check another app posts with an address that names no check run of a workflow run, was read by its newest run and now keeps every run; H2's correction row asks for that, so a failure is never dropped on a guess. The defect the finding names is the other dropped item. New cases, seen red against `cb31c5e15` with `agentic red --from cb31c5e15 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/pull-request-checks.test.ts test/pull-request.test.ts'" apps/desktop/src/daemon/github.ts` (last line `agentic red: red (exit 1 with the paths as cb31c5e15 holds them, exit 0 at HEAD 81aa11011; ...)`, failing lines `pull-request-checks.test.ts:97` and `:103` on `expected [ 'passed', 1 ] to deeply equal [ 'failed', 2 ]`, and `pull-request.test.ts:170`): "reads a failed run and a later passing run of one check whose workflow runs differ in event" (the round's case, with its one failed-check event), "drops no run of a check where the event of one of its runs is not read", and in `pull-request.test.ts` "reads the events of the head's workflow runs through one gh api graphql" (the call, its arguments, no call where no name repeats, a call that fails, an answer that does not read, and, from `2cb88d952`, a suite whose workflow run names no event). Mutation, `agentic mutate src/daemon/github.ts` with ten `--replace` pairs under those two files, last line `agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (597.7s)`: the event dropped from the key, the unread checks ignored, the read never made, the read always made, the `/runs/<id>` form dropped from the address pattern, the job form dropped, the call's failure thrown, and the `if (typeof event !== "string" ...)` guard loosened, each red; the seams `viewPullRequest` to `checksOf` and to `inspectedIn`, each broken by passing `new Map()`, red in "reads the newest run of each check GitHub lists". The run on the real path, read-only with the person's `gh` through `viewPullRequest` bundled into a probe under the pass's scratch directory, read #1326 `{"checks":"passed","listCount":9,"inspected":true}` of its 10 entries, so the GraphQL read gave the events and the cancelled `records` run is unread; it read #1328 `{"checks":"passed","listCount":9,"inspected":true}` too. Rewritten sentences of H2's rule: `docs/iadd.md` item 7, `docs/iadd.ko.md` item 7, `docs/architecture.md` and `docs/architecture.ko.md` *Code runs the order, the orchestrator judges* (the event sentence, and the list of what the daemon calls `gh` for, which now names the event of the workflow run of each check run of a commit), `protocol-github.ts` `listCount`, and `github.ts`' comments of `newestRuns`, `checksOf`, `inspectedIn`, `viewPullRequest` and its head. The round's command `git grep -n -F "same workflow" -- docs apps/desktop/src agentory/threads/1797363384-merge-delegated-cleared-pull-request`, run again at `e952c23a6`, prints `protocol-github.ts:50`, `docs/architecture.md:426` and `docs/iadd.md:244`, each now saying "for the same event"; `frame/design.md:34`, `:90`, `:92`, `:117` and `:157`, which are the frame's and the orchestrator's (G5 and A5 describe runs of one event and stand; A3, and the `to` texts of lines 117 and 157 with their Korean pair at lines 132 and 182, state the rule without the event); and `trail/rounds/round-1.md`, the finding itself. A gap of the frame filled: H2 gives no route for an entry whose event the run id cannot read, so the build reads the check run id against the check suites, as above; the orchestrator and the next round read it here. The GraphQL read adds a call that G16 and `frame/plan.md` *Operational impact* do not count, to a read of any pull request whose rollup repeats a check name and not only to a read whose merge is owed; the changelog says so.
location: `apps/desktop/test/pull-request.test.ts`
```

### 2. No case holds the end of the turn of the stored base where GitHub names another base

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-pull-request.ts:544`, `apps/desktop/test/watch-merge.test.ts:250`
evidence: executed `node scripts/test-in-electron.mjs test/watch-merge.test.ts test/chain-pull-request.test.ts test/daemon-merge-pull-request.test.ts` in apps/desktop of the round's clone with `if (mine !== turn) turn?.end();` removed (see `## Probes`); read `trail/phases/phase-2.md` *The seams the diff touches*
```

Why it matters: `mergeRead` takes a turn of the base GitHub names where the watch's turn was of the base the store named, and `daemon-pull-request.ts:544` ends the stored base's turn at once. The build changed this behaviour, and the phase record names the line as a seam it broke, with no case that fails. The round removed the line, and all 47 cases of `watch-merge.test.ts`, `chain-pull-request.test.ts` and `daemon-merge-pull-request.test.ts` passed.

Without the line, a merge or a press into the stored base waits until this read's own merge into the other base has ended. Two reads whose stored bases are each other's GitHub base would then wait on each other for good. The phase record says no world of the suite makes such a case. That is a fact of the stand-in and not of the world: `mergeGh` in `watch-merge.test.ts` answers every pull request with `baseRefName` `release/x`, and one line that answers it by the pull request's number gives the case. The phase record states the line's purpose, and a later edit can drop the line with every case green. So the missing case is the *Regression test* row's `should`.

```ts
// apps/desktop/test/watch-merge.test.ts, beside the case at line 250.
// mergeGh's `pr view` answers `baseRefName` from a file `base-<number>` where the case wrote one, and `release/x` otherwise.
// NAME NOT IN TREE: the file `base-<number>` is new to mergeGh.
it("ends the turn of the base the store named once the read takes the base GitHub names, so a press into the stored base does not wait for that read's merge", async () => {
  // The first pull request is stored into release/old and GitHub names release/x; its merge is held.
  // The second pull request merges into release/old on GitHub, and the person presses Merge on it.
  const w = await watching((gh) => { gh.set("merge-held"); gh.set("base-2", "release/old"); }, { 1: "release/old" });
  await w.c.until(() => (w.callsIn(w.first).some((call) => call.startsWith("pr merge")) ? true : undefined));
  // The press into release/old merges while the watch's merge into release/x is still held.
  expect(await w.c.asked({ type: "mergePullRequest", requestId: 1, workItemId: w.second.id })).toMatchObject({ type: "pullRequestMerged" });
  w.gh.set("merge-released");
});
```

This case has to be seen red with the line removed, by contract rule 15. `merge-held` holds only the first `pr merge` (`mkdir merge-taken`), so the press's own merge is not held.

```iadd
verdict: fixed 99eef6456
answer: Added the round's case to `apps/desktop/test/watch-merge.test.ts`, "ends the turn of the base the store named once the read takes the base GitHub names, so a press into the stored base does not wait for that read's merge", with `mergeGh`'s `pr view` answering `baseRefName` from a file `base-<number>`. The case is written in the pass's own words in one place: the second pull request's check `inspection` runs (a file `running-<number>`, new to `mergeGh`), so the watch owes it no merge. In the round's text, the second pull request stored into `release/x` with GitHub naming `release/old` is delegated and cleared too, so the watch's own merge of it races the first's for the one held `pr merge`; whichever wins, the press then reads it merged or waits behind the held merge, so the case would fail with the line in place. With the second's check running, its read ends at `mergeOwed`'s hold and frees `release/x` for the first. The first's merge is then held, and the press into `release/old` goes through only where the line ended the first's turn of `release/old`. The case also asserts the two `pr merge` calls, the first's held one and the press's. Seen red with the line removed: `agentic mutate src/daemon/daemon-pull-request.ts --replace '    if (mine !== turn) turn?.end();' '' --timeout 0 --tests "node scripts/test-in-electron.mjs test/watch-merge.test.ts"`, which printed `red: the cases failed against the mutation (exit 1) (795.0s)`; the one case of the file that failed is this one, at `watch-merge.test.ts:272`, "timed out after 30000 ms waiting for the answer to the request 1, a `mergePullRequest`", the press waiting on the turn the line ends. The eight other cases of the file passed on the break. A first run of that break, with the default bound of 300 s, ended `timed out ... no verdict` while it waited for the machine's slots, and gave no verdict.
```

### 3. The README still states the merge's conditions as they stood before this work, and the rule changes do not reach it

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797363384-merge-delegated-cleared-pull-request/frame/design.md:117`, `README.md:97`, `README.ko.md:97`
evidence: executed `python3 <plugin>/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.9.0 --root <root> --worktree`, `<plugin>` being the AgenticSeal plugin's root; executed `git grep -n -i "every check GitHub lists" -- README.md README.ko.md` and `grep -n "검사가 모두 통과" README.ko.md`; read `README.md:97`, `README.ko.md:97`
```

Why it matters: the chain check printed this notice at the frame: "agentory/threads/1797363384-merge-delegated-cleared-pull-request/frame/design.md:117  this `to` repeats a passage of `README.md`: 1 of its runs of 15 words stand there, one of them "every check github lists on that head has passed, the check inspection having concluded success,"".

The passage stands in `README.md:97`, and its Korean page holds the same sentence at `README.ko.md:97`. Both restate the conditions of Owlery's merge from `docs/iadd.md` item 7 as they read before this work: every check GitHub lists passed, and nothing of the base's tip, of the head's workflow runs, of the newest run of a check, of one merge into a base at a time or of the method. `## Rule changes` rewrites item 7 and leaves the README's copy. A person who reads the README is told a pull request merges once every listed check passed, while the daemon now also holds it on the tip and the runs, and reads only the newest run of each check. Contract rule 19 has the change correct every other sentence that states the amended fact in the same commit. The two searches are a sample, since a sentence that states the conditions in other words escapes them.

The fix keeps one source, item 7, and has the README cite it, so the next change of the conditions has no copy to miss. The orchestrator records the added files in the frame by a correction row, or the fix pass adds them as operations of `## Rule changes`.

```markdown
<!-- README.md:97, the sentence from "Owlery writes no review" up to "judged nothing ([docs/iadd.md](docs/iadd.md#a-work-items-route))." -->
**The verdict is a check, and never an approving review.** Owlery writes no review, and it merges a pull request only under the conditions [docs/iadd.md *What holds for every workflow*](docs/iadd.md#what-holds-for-every-workflow) item 7 gives: among them, the person chose the merge destination for its work item, its base is none of the branches the person merges, the inspection is cleared at the pull request's head, and every check and workflow run on that head has passed. A person's press of "Merge" in a work item's view is that person's own merge, made through their `gh`, so none of those conditions holds it. It merges into whatever base the pull request names, while the inspection is cleared at the branch's head or the branch is a hotfix branch, under the conditions [docs/iadd.md *What holds for every workflow*](docs/iadd.md#what-holds-for-every-workflow) item 7 gives the press, and GitHub's own rules on the base, its required checks among them, decide the rest.
```

```markdown
<!-- README.ko.md:97 -->
**판정은 검사이고, 승인 리뷰가 아닙니다.** Owlery는 리뷰를 쓰지 않으며, PR은 [docs/iadd.ko.md *모든 워크플로에 성립하는 것*](docs/iadd.ko.md#모든-워크플로에-성립하는-것) 항목 7이 정하는 조건 아래에서만 머지합니다. 사람이 그 작업의 목적지로 머지를 골랐고, base가 사람이 머지하는 브랜치가 아니며, PR의 head에서 검수가 합격이고 그 head의 검사와 워크플로 실행이 모두 통과했다는 것이 그 조건에 듭니다. 사람이 작업 화면에서 "Merge"를 누르는 것은 그 사람 자신의 머지이고 그 사람의 `gh`로 하므로, 위의 조건은 그 누름을 막지 않습니다. 누름은 PR이 가리키는 base가 무엇이든 그리로, 브랜치의 head에서 검수가 합격이거나 브랜치가 hotfix 브랜치일 때 [docs/iadd.ko.md *모든 워크플로에 성립하는 것*](docs/iadd.ko.md#모든-워크플로에-성립하는-것) 항목 7이 누름에 주는 조건 아래에서 머지하고, 나머지는 필수 검사를 비롯한 base에 걸린 GitHub의 규칙이 정합니다.
```

```iadd
verdict: fixed 81aa11011
answer: `README.md` and `README.ko.md`, the paragraph that opens **The verdict is a check, and never an approving review**, now cite `docs/iadd.md` *What holds for every workflow* item 7 (and its Korean page) for the conditions of Owlery's merge in place of restating them. The fix is written in the pass's own words, as a paste-ready fix is read before it is applied: the round's text kept a list that names "every check and workflow run on that head has passed", which states the merge's checks as every run passing, while item 7 reads only the newest run of each check and of each workflow, so it would be one more copy that the next change of item 7 must find. The paragraph now names two conditions alone as examples, that the person chose the merge destination for the work item and that the inspection is cleared at the pull request's head, which stand at the paragraph's point that the verdict is a check. The old link to `docs/iadd.md#a-work-items-route` goes, and the rest of the paragraph, on the press, stands as it was. `git grep -n -i "every check GitHub lists" -- README.md README.ko.md` and `grep -n "검사가 모두 통과" README.ko.md`, the round's searches, run again at `e952c23a6`, print nothing.
```

## Confirmations

What matched: whether the change does what the issue asks. The watch's merge of a delegated pull request now takes the method of the base's rules (`merge-method.ts`), holds until every run of the head has ended (`head-runs.ts`) and until the head holds the base's tip (`base-tip.ts`), and asks one merge into a base at a time (`merge-turns.ts`, `daemon-pull-request.ts:356-362`). Read, with `gh repo view` and `gh api .../rules/branches/release/v0.9.0` run against this repository. The person's default reads `MERGE`, and the release branch's rule allows `squash` alone, so the merge into the release branch is a squash. Never into the default branch stands in `mergeOwed`, unchanged. The delegation with the person's words is kept in `releases.ts:50` (`answers.workItemMerges`). "In the order the frames give" is read as a frame's `build-after:` block plus the order of creation, as `frame/plan.md` *Alternatives considered* answers it. Finding 1 is the one part of the issue's third line that does not hold.

What matched: whether what worked before still works, apart from finding 1. Read: the existing merge cases of `chain-pull-request.test.ts`, `daemon-merge-pull-request.test.ts`, `pull-request.test.ts` and `pull-request-owed.test.ts` changed only in what the stand-in of `gh` answers, and each keeps the method it asserted before. Where no rule names a method, the person's default is still asked (`merge-method.ts:800-805`). No message and no stored field changed shape (`protocol.ts` and `protocol-github.ts` changed in comments only). A press now also reads the rules on the base, and is refused where they do not read. `## Not judged` names the one case of that the round could not run.

What matched: whether the tests protect the change. The seams the diff touches are the root's hand-over of the turns, the press's and the watch's turns, `mergeReads`, `repositoryFacts`' fields, and `checksOf` and `inspectedIn` in `viewPullRequest`. The phase records claim a break of each, and each names the case it failed, except the line of finding 2. The round ran that one break again (executed).

One subject: `apps/desktop/src/daemon/github.ts` still holds the person's `gh` for pull requests with the readers of its answers. It grew from 823 to 866 lines by `newestRuns`, `startedAt` and `inspectedIn`, which read the `statusCheckRollup` of one `gh pr view` answer as `checkOf` and `checksOf` do. The map of methods it held moved out to `merge-method.ts`.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` named `github.ts` alone. `apps/desktop/src/daemon/daemon-pull-request.ts` grew from 707 to 751 lines, under the guide of 800, by the watch's own merge turn and its three reads.

The round ran `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0`, which printed three lines:

- `paired bodies` puts `apps/desktop/test/merge-method.test.ts:90` in a group with seven cases of other files. The case stands: it alone pins `branchPath`'s encoding of a branch with a slash and of characters a path reads otherwise. The group shares only the shape of two short assertions.
- `paired titles equal` pairs `apps/desktop/test/base-tip.test.ts:49` with `apps/desktop/test/head-runs.test.ts:86`. Both stand: each holds the failure path of its own module's read, `readBaseTip` and `readHeadRuns`, and neither module's break fails the other's case.
- `unreached export` names `GH_CALLS` in `apps/desktop/test/chain-run.ts:145`. It stands: the export was there at the base, the file's own `callKind`, `answer` and `release` take its type, and the diff only added three kinds to it.

## Nits

| What differs | Location |
|---|---|
| A3's *Verifiable how* names "a daemon case of the watch", and none stands. The cases of `checksOf` and `failuresAfter` in `pull-request-checks.test.ts` and of `viewPullRequest` in `pull-request.test.ts` hold the promise. | `agentory/threads/1797363384-merge-delegated-cleared-pull-request/frame/design.md:90` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether `gh api repos/{owner}/{repo}/rules/branches/<branch>` answers a list, or refuses, for a private repository on a plan that offers no rulesets. Where it refuses, a press of "Merge" that went through before this work is now refused with the sentence of A2. The round read it only for this public repository. | `apps/desktop/src/daemon/merge-method.ts:830`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts:261` | the orchestrator |
| The suite is `unverified` here: the round ran only its probe and its break. The broad gate is owed after the rounds settle. | `agentory/config.json` `Broad gate` | the orchestrator |

## Probes

`<clone>` below is the round's `git clone --no-local` of the worktree at `af8bdd8d6`, under the round's scratch directory, with the worktree's `node_modules` and `apps/desktop/node_modules` copied in.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_918_round1.test.ts` in `<clone>/apps/desktop`, a probe that feeds `checksOf`, `failuresAfter` and `headRunsOf` a failed run at 10:00:00 and a passing run at 10:00:03 of check `test` of workflow `CI`, for the events `push` and `pull_request` | exit 0; printed `{"checks":"passed","listCount":1,"events":[],"runs":{"ended":false,"reason":"failed","why":"The workflow CI concluded failure on the pull request's head, so Owlery does not merge it."}}` |
| `node scripts/test-in-electron.mjs test/watch-merge.test.ts test/chain-pull-request.test.ts test/daemon-merge-pull-request.test.ts` in `<clone>/apps/desktop`, with `if (mine !== turn) turn?.end();` removed from `apps/desktop/src/daemon/daemon-pull-request.ts` through the `Edit` tool and put back after the run | exit 0; 3 files, 47 cases passed: no case failed on the break |
| `gh repo view --json visibility,squashMergeAllowed,mergeCommitAllowed,rebaseMergeAllowed,viewerDefaultMergeMethod,defaultBranchRef` in `<root>` | `PUBLIC`; all three methods allowed; the person's default `MERGE`; default branch `main` |
| `gh api 'repos/{owner}/{repo}/rules/branches/release/v0.9.0'` in `<root>` | one `pull_request` rule with `allowed_merge_methods` `["squash"]` |
| `gh api 'repos/{owner}/{repo}/compare/release/v0.9.0...af8bdd8d6' --jq '{behind_by,ahead_by,status}'` in `<root>` | `behind_by` 0, `ahead_by` 15, `ahead`: the compare path with a slash in the base reads as H4 states |
