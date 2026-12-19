# Review round 2: 1797713714-a-body-edit-leaves-a-cleared-pull-request-unmergeable

```aicd
target: 7306aa77b, fixes 035144906..7306aa77b
```

This is a verifying round. It reviews the range `035144906..7306aa77b`: the record of the run on the real path (`dfb3eae9e`), round 1's record with the corrections of G13 and H3 (`efdb6bd02`), the fix pass (`f04cbdd13`), the gap it dropped (`a94c8b4a1`), the changelog and docstrings (`badea822d`) and the close blocks (`7306aa77b`). The range holds no merge. The round carried from round 1 only coordinates: where the rollup is read (`github.ts#viewPullRequestUpdated`), where the two merges hold (`chain/pull-request.ts#mergeOwed`, `release-close.ts#closeMergeOwed`), and the ruleset's id. It re-established every verdict at the target: the shape `gh pr view` prints, the readers of a rollup entry's description, why the close of a release meets no neutral status, and each close. `<scratch>` below is this round's scratch directory. The round ran no suite and no break; reading settled each seam, as `## Confirmations` says.

## Findings

### 1. Where the read of the head's statuses fails, a draft's or a hotfix branch's `inspection` row says "Passed", which a policy sentence and A4 say it never does

```aicd
severity: must
kind: acted-on record
location: `apps/desktop/src/daemon/github.ts:464-478`, `docs/architecture.md:462`, `docs/architecture.ko.md:462`, `agentory/threads/1797713714-a-body-edit-leaves-a-cleared-pull-request-unmergeable/frame/design.md:70`, `agentory/threads/1797713714-a-body-edit-leaves-a-cleared-pull-request-unmergeable/frame/plan.md`, `agentory/threads/1797713714-a-body-edit-leaves-a-cleared-pull-request-unmergeable/changelog.md:7`
evidence: read `apps/desktop/src/daemon/github.ts:464-479`, `apps/desktop/src/daemon/pull-request-checks.ts#checkOf`, `apps/desktop/src/renderer/view/facts.ts:224`, `apps/desktop/src/renderer/view/facts.ts:301`, `apps/desktop/test/pull-request.test.ts:166-169`; executed `git grep -n -F '"Neutral"' -- agentory/threads/1797713714-a-body-edit-leaves-a-cleared-pull-request-unmergeable README.md README.ko.md docs` and `git grep -n -F 'neutral in Owlery' -- README.md docs`
regression: round-1#1
recurs: round-1#1
```

Why it matters: the unit is the read the fix pass added to `github.ts#viewPullRequestUpdated`, lines 464-478. Where the call of `gh api .../commits/<head>/status` fails, does not parse, or lists no status `inspection`, the code sets no description on the rollup entry, so `checkOf` reads the status `SUCCESS` as `passed`. Then `inspected` is false (line 478). The window's row of `inspection` says "Passed" (`facts.ts:224`), and the merge's hold sentence says that Owlery could not read whether the check judged the work (`facts.ts:301`). `pull-request.test.ts:168` pins that row. The case where this matters is a draft's or a hotfix branch's status. For those, the row now says "Passed" on every read that fails. Before this work, it said "Neutral" on every read.

`docs/architecture.md:462`, a policy document, says: "The view says "Neutral" or "Skipped" on the row of each, never "Passed", since a check that concluded neutral judged neither way, as the check `inspection` of a draft or of a hotfix branch without a cleared inspection does". Its Korean edition says the same at `docs/architecture.ko.md:462`. Row A4 of `frame/design.md` (line 70) promises that the view "says "Neutral" on its row, never "Passed"". `changelog.md:7` says the same without the case of a read that fails. No correction row of `frame/plan.md` *Judgments of the run* touches A4. H3 was corrected in place and says only that a read that fails leaves the head not inspected.

The fix set beside the frame: H3 as corrected tells the build to fail closed on `inspected` and says nothing about the row, while A4 and the policy sentence say "never "Passed"". The fix pass kept "Passed", the word GitHub lists, as round 1's paste-ready fix let it choose. Neither round 1 nor the correction rows weighed the policy sentence. So the defect came from a frame correction that stopped at H3.

The code's choice is sound, and this round judges it the right one. `PullRequestCheck.state` has five values and no value for "not read". "Neutral" would tell a person that a cleared inspection judged nothing. "Running" would hold the merge with "A check on the pull request's head still runs", which is untrue. "Passed" matches what GitHub shows, and the hold sentence beside it names what Owlery could not read. The defect is in the sentences that say "never", which a later builder or the inspector would hold the build to. Acting on them, the inspector would withhold a correct build, or a fix pass would change the row to a word that misleads. A policy document is changed by an operation of `## Rule changes`, so the decision is the orchestrator's, under `skills/implement/decisions-after-the-frame.md`. The searches above printed `design.md:70`, `changelog.md:7`, `docs/architecture.md:462`, `docs/architecture.ko.md:462`, the G16 row of `design.md:33` and the three rows of `README.md:83-85`. G16 is a statement about the tree at `0c0d897c9` and stays. The README rows give each title's result as GitHub and a read that worked give it, and stay true. The searches are a sample: a sentence that says the same in other words escapes them.

```text
1. A correction row of `frame/plan.md` *Judgments of the run*, written by the orchestrator:
   Which frame statement this corrects: row A4's "and the view says "Neutral" on its row, never "Passed"". Where the
   read of the head's statuses fails, does not parse or lists no status `inspection`, the row of a status
   `inspection` that GitHub lists `SUCCESS` says "Passed", as GitHub lists it, whatever its title; the head is not
   inspected, and the delegated merge and the close of a release hold with the sentence that Owlery could not read
   whether the check judged the work (H3).

2. An operation of `## Rule changes`, by the party `skills/implement/decisions-after-the-frame.md` names, on
   `docs/architecture.md` *Code runs the order, the orchestrator judges*, after the sentence that ends "(#1375, #1383).":
   Where Owlery could not read the description of a commit status `inspection` that GitHub lists as `success`, the
   row says "Passed", as GitHub lists it, and Owlery's merge and the close of a release hold until a later read
   gives the description (#1640).
   and on `docs/architecture.ko.md`, the same section, after the sentence that ends "라고 씁니다.":
   GitHub이 `success`로 보이는 커밋 상태 `inspection`의 설명을 Owlery가 읽지 못한 곳에서는 행이 GitHub이 보이는
   대로 "Passed"라고 쓰고, Owlery의 머지와 릴리스의 마감은 다음 읽기가 설명을 줄 때까지 머지하지 않습니다(#1640).

3. `changelog.md:7`, after "where that read fails or lists no such status the head reads as not inspected":
   , and its row says "Passed", as GitHub lists it

The code needs no change. `apps/desktop/test/pull-request.test.ts:168` already pins the row.
```

```aicd
verdict: fixed 8a1d167fa
answer: The code keeps "Passed" on a failed read, as this round judged right, and the sentences that said "never" now say so. The orchestrator wrote the frame's part in `27a3997f8`: A4 and H3 of `frame/design.md` in place, the correction row of `frame/plan.md` *Judgments of the run*, and the two `change` operations at the end of `## Rule changes`. This pass wrote those operations' `to` into `docs/architecture.md` and `docs/architecture.ko.md` *Code runs the order, the orchestrator judges* (line 462, after "(#1375, #1383).", the Korean text after "돌리지 않았기 때문입니다(#1375, #1383)." where the paste-ready fix's anchor "라고 씁니다." is the sentence before it, not the one the operation's `from` names), and to `changelog.md:7` the clause ", and the status's row says "Passed", as GitHub lists it", in its own words: the paste-ready "its row" would have read as the head's row. The paths into and out of `github.ts#viewPullRequestUpdated` at HEAD, each with its case, unchanged by this pass: a rollup with no status `inspection`, or one in `FAILURE` or `PENDING`, makes no call of the statuses (`pull-request.test.ts`, the last loop of the case at line 139); a status `SUCCESS` whose read gives a neutral title reads `neutral` and not inspected (the draft lines of that case); one whose read gives a cleared title reads passed and inspected (the "Cleared at" line); a call that fails, an answer that does not parse and one that lists no status `inspection` read passed on the row and not inspected (the loop at line 167), and the merge and the close then hold with the sentence that Owlery could not read (`pull-request-owed.test.ts`, `release-close.test.ts`); a `gh pr view` that prints no pull request Owlery reads throws (`pull-request.test.ts:90`). No code changed, so no mutation run is owed. The finding's evidence searches, run again at `8a1d167fa`: `git grep -n -F '"Neutral"' -- agentory/threads/1797713714-a-body-edit-leaves-a-cleared-pull-request-unmergeable README.md README.ko.md docs` prints `changelog.md:7`, `design.md:33` (G16, a statement of `0c0d897c9`), `design.md:70` (A4 as corrected), `plan.md:73` (the correction row), `round-1.md:22,40` and `round-2.md` (records of their rounds), and both editions of `architecture.md:462`, each of which now states the failed read beside "Neutral"; `git grep -n -F 'neutral in Owlery' -- README.md docs` prints `README.md:83-85`, which give each title's result where the read works and stand. The searches are a sample: a sentence that says the same in other words escapes them. Runs at `8a1d167fa`: `node scripts/documents-check.mjs` exit 0; `citations`, `tests-reading`, `usage-forecast` and `usage-hold`, the files `tests-reading.mjs` names for the three paths, 43 passed; `pull-request`, `pull-request-owed` and `release-close`, which hold the sentence's row and holds, 76 passed.
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `github.ts#viewPullRequestUpdated` (lines 464-478) reads the description of the status `inspection` from `gh api repos/<owner>/<name>/commits/<head>/status?per_page=100 --hostname <host>` where the rollup lists that status in the state `SUCCESS`. It sets the description on the entry before `readCheckEvents`, `newestRuns`, `checksOf`, `inspectionCheckIn` and `inspectedIn` read it. A call that fails, an answer that does not parse and an answer that lists no such status leave `inspected` false (line 478). The class is every reader of a rollup entry's description. `git grep -n statusCheckRollup -- apps/desktop/src` lists one place that reads the rollup, `VIEW_FIELDS` at `github.ts:108`, read at line 462, so no other path reaches `checkOf` without the description. The cases hold the shape gh prints. `pull-request-checks-titles.test.ts` reads every title through `viewPullRequest` against a stand-in gh whose rollup has no `description`. The new case of `pull-request.test.ts` (lines 139-176) holds the draft's status as neutral and not inspected, the three failed reads as not inspected, the call's arguments, and no call for a head with no status `inspection` or one in `FAILURE` or `PENDING`. The case removed from `pull-request.test.ts:129` read a status with no description as inspected, which the fail-closed rule now refuses. The paths into the unit are its callers, listed by `git grep -n "viewPullRequest"`: `daemon-pull-request.ts`, `daemon-release-close.ts`, `daemon-merge-pull-request.ts` and `pull-request-send.ts`. The last two drop `inspected`. The first two hand `viewed`, with its `inspectionCheck`, to `mergeOwed` and `closeMergeOwed`. The close's mutants and `seen red` claims, read against the cases, each name an assertion that fails under that break. Executed at #1660's head: the rollup prints the status with no `description`, and the call the fix makes prints it with the description "Not judged: no work item is declared" (`## Probes`). Finding 1 is about the row's word on a failed read, which round 1's fix left to the fix pass. It is not about the reading this close fixed.

```aicd
confirms: round-1#2
```
What holds: `chain/pull-request.ts#mergeOwed` (lines 152-156) holds a head whose `inspectionCheck` reads `neutral` with "The check inspection on the pull request's head judged nothing, as a draft's or a hotfix branch's result does, so Owlery does not merge it." It keeps the old sentence for a skipped, failed or pending verdict and for no verdict, and that sentence stays true for each of them. `pull-request-owed.test.ts:156-171` holds each sentence. The readers of `inspected` that hold with a sentence are `mergeOwed` and `closeMergeOwed`, listed by `git grep -n "inspected\b" -- apps/desktop/src`. `closeMergeOwed` (lines 223-226) has no branch for a neutral status. This round re-derived why none is owed. The check declares a work item only where a committed `routing.md` names the pull request's branch (`chain_check.py#declared_for_this_branch`). The release's pull request comes from the release branch, which no work item's `Branch` row names, so its check posts "Not judged: no work item is declared", which reads `passed`. A draft is held at line 219, before that branch.

What matched: whether the change does what the issue asks, for the fixes. The run on the real path, closed in `gaps.md:7`, reads `CLEAN` and a squash merge taken at #1660 after a push whose run was cancelled and an edit of the body. The fix pass changes what Owlery reads of that status and nothing GitHub reads. Read `gh issue view 1640`, `gaps.md:7` and the first row of *Judgments of the run* dated 2026-12-20.

What matched: whether what worked before still works. A head with no status `inspection`, or one whose status is not `SUCCESS`, makes the reads it made before and no more (`github.ts:466`, and the last loop of the new case of `pull-request.test.ts`). A check run's reading is unchanged. A status `SUCCESS` whose read works reads as round 1's frame meant: neutral by title, otherwise passed and inspected. Read at the lines named.

What matched: the cost the orchestrator asked about. The call is made once for each read of a head whose rollup lists the status `inspection` in `SUCCESS`, and for no other head. `readCheckEvents` makes its GraphQL call only where two check runs share a name, so no call already made could carry the description in its place. The watch reads a settled pull request every `PR_REST_POLL_MS` (5 minutes, `github.ts:70`) and one whose checks run every `PR_POLL_MS` (30 seconds, `github.ts:67`), so each such pull request adds 12 REST calls an hour, and 120 while another check runs. The other callers of `viewPullRequest` (send, merge, close) read once for each act. The token's REST budget is 5000 requests an hour. Read at the lines named and in `pull-request-checks.ts#readCheckEvents`.

What matched: the window on a head that failed closed, the orchestrator's other question. The row says "Passed" and the hold under it says "Owlery could not read from GitHub whether the check inspection on the pull request's head judged the work, so it does not merge it until a later read does." (`facts.ts:224`, `facts.ts:301`). The two agree with each other and with GitHub. The hold is recomputed at each read (`pull-request-watch.ts#mergeTurn` keeps no held answer), so "until a later read does" holds. `inspection-apart.ts` shows a sentence only for a failed check, so no other sentence of the window reads the unread status. Where the work item's route leaves the merge to the person, `mergeRead` returns before the hold, so that row says "Passed" with no sentence, as GitHub does. What the policy sentence says of this row is finding 1.

What matched: the axis *Concurrency & atomicity*, for the join of two reads the fix made. A status posted at the same head between `gh pr view` and the call of the statuses gives the older `SUCCESS` entry the newer status's description. The check posts its status near the end of its run. So `mergeReads` reads the run that posted it with `head-runs.ts#readHeadRuns`, after both reads, and holds the merge while that run runs or where it failed (`chain/pull-request.ts:163`, `release-close.ts:232`). The next read of the watch then gives the newer state. Read at the lines named.

What matched: whether the tests protect the fix, and the seams the fix diff touches. The seams are the new call from `github.ts` into `check-output.ts#repositoryOf` and `#statusesOf`, the description handed from `github.ts` to `pull-request-checks.ts#checkOf`, and `Viewed.inspectionCheck` read by `mergeOwed` and `closeMergeOwed`. For each break, reading names the assertion that fails. With no description set, the draft case of `pull-request.test.ts` expects `neutral` and gets `passed`. With no fail-closed, the loop of failed reads expects `false`. With any state asked, the loop of other heads expects one call. With the branch on `passed` taken out of either merge, its sentence's case in `pull-request-owed.test.ts:170` or `release-close.test.ts:169` fails. So the round ran no break. That is reading, not a run.

The new case of `pull-request.test.ts` and `pull-request-checks-titles.test.ts` both read a neutral title through `viewPullRequest`. The first also holds the call's arguments, the failed reads and the heads that make no call, which no other case of the group holds. The second ties every title of the check to the daemon's set. The new case of `pull-request-owed.test.ts` holds the two new sentences, which the existing case of that file does not.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.13.0` printed no line, so no case of the change is a candidate to judge.

One subject: `apps/desktop/src/daemon/github.ts` still holds Owlery's calls of the person's `gh` for a pull request: push, list, open, edit, view and merge, with the body they send, and the fix's read of the head's statuses is one more `gh` call made inside the view of the pull request.

## Nits

| What differs | Location |
|---|---|
| H3 says "where the rollup holds the status, the daemon reads its description from the head's statuses", and the code reads it only where that status is in the state `SUCCESS` (`github.ts:466`). No reader of the rollup reads the description of a status in another state, so the difference changes no behaviour. | `agentory/threads/1797713714-a-body-edit-leaves-a-cleared-pull-request-unmergeable/frame/design.md:87` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Round 1's question still stands: whether GitHub's required check takes a head that carries a failed check run `inspection` from the earlier check beside a status `inspection` in the state `success`. #1660 had no check run of that name, #1658 had check runs alone, and #1659's status failed, so no head of the run carried both. The page of GitHub's documentation on protected branches, read for this round, has no sentence on a check run and a status sharing a name. Such heads appear once this work merges, at the next event without a commit of an open pull request whose head carries the earlier check's run. Where GitHub requires both, the daemon asks a merge that GitHub refuses, and it keeps GitHub's words as the hold. | `apps/desktop/src/daemon/pull-request-checks.ts#newestRuns` | the orchestrator, by a run on the real path or by deferring it to a follow-up issue |
| The broad gate at the target: the full suite, the repository-wide lint and the typecheck. The fix pass's close names its `agentic red` and mutation runs, and no typecheck. This round ran no suite. | `apps/desktop/src/daemon/github.ts` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `gh pr view 1660 --json statusCheckRollup -q '[.statusCheckRollup[] \| select(.__typename=="StatusContext")]'`, then `gh api "repos/{owner}/{repo}/commits/<the head gh pr view 1660 --json headRefOid gives>/status?per_page=100"` | exit 0 both; the rollup's one `StatusContext` held `__typename`, `context` `inspection`, `startedAt`, `state` `SUCCESS` and `targetUrl`, and no `description`; the combined statuses gave `inspection`, `success`, "Not judged: no work item is declared" |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.13.0` at `<root>` | exit 0; "apps/desktop/src/daemon/github.ts: 836 lines, past the guide of 800, and 816 at the merge base with origin/release/v0.13.0.", judged under `## Confirmations` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.13.0` at `<root>` | exit 0; printed nothing |
