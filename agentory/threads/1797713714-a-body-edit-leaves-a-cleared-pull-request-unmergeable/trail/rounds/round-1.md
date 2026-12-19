# Review round 1: 1797713714-a-body-edit-leaves-a-cleared-pull-request-unmergeable

```aicd
target: 035144906 against release/v0.13.0
```

This is the first round. It reviews `origin/release/v0.13.0...035144906`, whose merge base is `0c0d897c9`: the frame (`4671ab037`), the merge of the release branch before the build (`7fb2d9c77`), phase 1 (`43089e722`, recorded in `d8142104c`) and phase 2 (`8065b5f23`, recorded in `035144906`). No earlier round stands, so the round carries no fact and re-derived every verdict at the target. `<scratch>` below is this round's scratch directory. The round ran no suite and no break of its own; its runs are reads of GitHub and the two commands the spawn prompt names, each a row of `## Probes`.

## Findings

### 1. The daemon reads a draft's or a hotfix branch's status `inspection` as passed, since `gh pr view` prints no description of a commit status

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/pull-request-checks.ts:65`, `apps/desktop/src/daemon/github.ts:452-463`, `apps/desktop/test/pull-request-checks-titles.test.ts:50-51`, `apps/desktop/test/pull-request-checks.test.ts:16`, `agentory/threads/1797713714-a-body-edit-leaves-a-cleared-pull-request-unmergeable/changelog.md:7`
evidence: executed `gh pr view <n> --repo <public repository> --json statusCheckRollup -q '[.statusCheckRollup[] | select(.__typename=="StatusContext")] | map(keys)'` with gh 2.100.0 on three merged pull requests of public repositories whose heads carry commit statuses; read `apps/desktop/src/daemon/pull-request-checks.ts:65`, `apps/desktop/src/daemon/github.ts:107`, `apps/desktop/src/daemon/github.ts:452-463`, `apps/desktop/src/daemon/chain/pull-request.ts:141-148`, `apps/desktop/test/pull-request-checks-titles.test.ts:50-51`
```

Why it matters: A4 and H3 promise that a status `inspection` in the state `SUCCESS` whose description is one of the three neutral titles reads `neutral`, and that the head is then not inspected. `checkOf` decides that from `entry.description` of the rollup entry (`pull-request-checks.ts:65`). The rollup is what `gh pr view --json statusCheckRollup` prints (`github.ts:453`, `VIEW_FIELDS` at `github.ts:107`). gh 2.100.0 prints a `StatusContext` entry with five keys alone: `__typename`, `context`, `startedAt`, `state` and `targetUrl` (`## Probes`). So `String(entry.description)` is `"undefined"` at every real read. No title ever matches `NEUTRAL_TITLES`, and each neutral result of the check reads `passed`.

What follows at the target, wherever this work's check posts: the row of a draft's or a hotfix branch's `inspection` says "Passed" and not "Neutral", the line counts it with the passed checks, `inspectionCheck` reads `passed`, and `inspected` reads true. `chain/pull-request.ts#mergeOwed` holds a draft at line 141 and a head with no cleared inspection at line 143, before it reads `inspected`. A hotfix branch whose head holds a cleared inspection while another arm of the check refuses it is not held there. Its check posts `success` titled "Skipped for a hotfix branch: cleared at the head commit, with other refusals", and the job `records` exits 0, so the line reads `passed` and the head reads inspected. The merge passes line 148 and goes on to its reads of GitHub. Before this work, the check posted that result as a check run concluded `NEUTRAL`, which held the merge at line 148. So Owlery's merge now passes an `inspection` that judged nothing. `docs/aicd.md` *What holds for every workflow* item 7 forbids that.

Claimed: `frame/design.md` G13 says "gh's rollup gives a status's description", read from `strings` of the gh binary. The GraphQL query gh sends asks for `description`, but the JSON gh prints for `--json statusCheckRollup` leaves it out. The cases of A4 build a rollup entry with a `description` gh never prints: `context` at `pull-request-checks.test.ts:16` and `status` at `pull-request-checks-titles.test.ts:51`. The comment at `pull-request-checks-titles.test.ts:50` says that entry is the status "as `gh pr view`'s `statusCheckRollup` gives it". So A4's cases hold the reading on a shape the real read never has, and no case can fail for this defect. Phase 2's `seen red` for the draft's status read `passed` stands on the same shape.

The sentences that state this reading hold once the fix lands, and none of them changes: `changelog.md:7`, the three rows "Passed on GitHub, neutral in Owlery" of `README.md:83-85` and of `README.ko.md:83-85`, and the `to` of `## Rule changes` in `docs/aicd.md` *What holds for every workflow* and in `docs/architecture.md` *Records are committed to the repository*. G13, and the words "in the rollup `gh pr view` gives" of H3 (`frame/design.md:87`), need a correction row of `frame/plan.md` *Judgments of the run*, which is the orchestrator's.

```text
The fix, described in sentences, since the read it adds has no name in the tree:

1. In `apps/desktop/src/daemon/github.ts#viewPullRequestUpdated`, after `gh pr view`, where the rollup lists a
   `StatusContext` whose `context` is `inspection` and whose `state` is `SUCCESS`, read the head's statuses with
   one `gh api repos/<owner>/<name>/commits/<head>/status?per_page=100 --hostname <host>`. That is the call
   `check-output.ts#readCheckOutput` already makes; parse it with `check-output.ts#statusesOf`, which is
   exported. Its entry for `inspection` gives the description. Set that description on the rollup entry, and
   hand the rollup with it to `readCheckEvents`, `newestRuns`, `checksOf`, `inspectionCheckIn` and
   `inspectedIn`. The combined status endpoint gives the newest status of each context, which is the entry
   the rollup lists.
2. Where that read fails or gives no status `inspection`, fail closed: the head reads not inspected, so
   `mergeOwed` holds at line 148. Whether the row then says "Neutral" or keeps "Passed" is the fix pass's
   choice; `inspected` must not read true on a description Owlery could not read.
3. Give the fixtures of A4's cases the shape gh prints, with no `description` key: `context` in
   `apps/desktop/test/pull-request-checks.test.ts:16` and `status` in
   `apps/desktop/test/pull-request-checks-titles.test.ts:51`, with its comment at line 50. Add a case of
   `viewPullRequestUpdated` with a stand-in gh that answers `pr view` in that shape and the status read with
   each neutral title, which reads `neutral` and `inspected: false`, and one where the status read fails,
   which reads `inspected: false`. Show the first red against the target with `agentic red`.
4. Precondition at the OS boundary: none; the read goes through the person's `gh`, as every other read of
   the watch does.
```

### 2. With the status read as neutral, the hold of a hotfix branch's merge says GitHub lists no `inspection` that concluded SUCCESS while GitHub lists it `success`

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797713714-a-body-edit-leaves-a-cleared-pull-request-unmergeable/frame/design.md:87`, `apps/desktop/src/daemon/chain/pull-request.ts:148`, `apps/desktop/test/pull-request-owed.test.ts:156`
evidence: read `apps/desktop/src/daemon/chain/pull-request.ts:141-148`, `apps/desktop/src/daemon/release-close.ts:215-219`, `pr-check/skills/code-review/scripts/chain_check.py`, the hotfix titles and `STATES`; executed `git grep -n -F "that concluded SUCCESS" -- apps docs README.md README.ko.md` and `git grep -n -F "concluded SUCCESS on the pull request" -- . ':!agentory'`
```

Why it matters: this answers the orchestrator's question (c). Under H3 as intended, which finding 1's fix gives, a hotfix branch whose head holds a cleared inspection while another arm refuses it reads `neutral` and not inspected. `mergeOwed` then holds at line 148 with "GitHub lists no check inspection that concluded SUCCESS on the pull request's head, so Owlery does not merge it." In that case GitHub lists the status `inspection` in the state `success`, so a person who opens the pull request sees it passed, and the window tells them GitHub lists none. Before this work the check posted that result as a check run concluded `NEUTRAL`, and the sentence held. Now it is untrue, and it points the person at GitHub's checks and not at what holds the merge: a result of the check that judged nothing. A draft and a hotfix branch with no cleared inspection are held earlier, at lines 141 and 143, by sentences of their own. The searches found the same words in one other place, `release-close.ts:219`. The release's pull request declares no work item, so its check posts "Not judged: no work item is declared", which reads passed, and a draft is held at line 215, so no neutral status reaches that sentence and it stays true. H3 says "No message and no stored field changes", and `gaps.md` *Not done* hands the weighing to the orchestrator. The build kept the sentence because H3 tells it to, so the finding is located in H3 as well as in the code.

```text
1. The orchestrator writes a correction row of `frame/plan.md` *Judgments of the run*, its Judgment cell opening
   with `Which frame statement this corrects:`, naming H3's sentence "No message and no stored field changes."
   and stating: the sentence of `chain/pull-request.ts#mergeOwed` for a head that is not inspected also names a
   result of the check that judged nothing; no stored field changes.
2. The fix pass then rewrites line 148 and its case together, for example:
```

```ts
  if (pullRequest.checks !== "passed" || !pullRequest.inspected) return held(`GitHub lists no check ${INSPECTION_CHECK} on the pull request's head that passed with a result that judged the work, as a draft's or a hotfix branch's result does not, so Owlery does not merge it.`);
```

The constant `none` at `apps/desktop/test/pull-request-owed.test.ts:156` takes the same words, and that test file gains a case of a head whose `inspected` is false beside a passed list, with the comment of line 160 naming the hotfix branch's status.

## Confirmations

What matched: whether the change does what the issue asks, as far as code can show it. The issue asks that the refusal's cause be named from a run and that a body edit no longer leave a cleared pull request unmergeable. The check now posts one commit status `inspection` at the end of a run, to `/repos/<repository>/statuses/<head>` (`chain_check.py#post`), and a status stands under no check suite, so a run that a later event cancels leaves no verdict under a cancelled suite. The release ruleset requires the context `inspection` from any source (`## Probes`, which agrees with G6), so a status satisfies it. Whether GitHub takes the merge after a push and an edit is the run on the real path, a row of `## Not judged`. Read `gh issue view 1640`, the diff of `pr-check/skills/code-review/scripts/chain_check.py` and of `.github/workflows/owlery-inspection.yml`.

What matched: whether what worked before still works, apart from finding 1. A head with no status `inspection` reads as before: `inspectionCheckIn` takes the newest check run, and `newestRuns` drops no run (`pull-request-checks.ts:110-112`, `:179-186`). A repository whose workflow pins an earlier release keeps its check runs. The refusal lines the check run's summary carried no longer reach the daemon through the event `inspection`, whose text is now the status's description. They still reach it through the job `records`, which exits 1 on a refusal and prints each refused line, and whose failed steps' log `readCheckOutput` reads. Read `chain_check.py#main` and `check-output.ts#readCheckOutput`.

What matched: the orchestrator's question (a). Where a status `inspection` stands, `newestRuns` drops every check run `inspection` from the list and from `listCount` (`pull-request-checks.ts:110-112`, `:127`). That is H3's "read before any check run of that name" and the `to` of `docs/aicd.md` *What holds for every workflow* item 7, which reads the check by its status where one stands. Kept, an earlier check's failed run would fail the line and hold the merge beside the verdict that passed. A head carries a status only from this work's check, which is the later one, so the dropped run is never the newer verdict. Whether GitHub's own rule reads such a head as the daemon does is a row of `## Not judged`. Read at the lines named and in the case of A7 (`apps/desktop/test/pull-request-checks.test.ts`).

What matched: the orchestrator's question (b). For the event `inspection` alone, `readCheckOutput` takes a check run only where its address matches the event's. Otherwise it reads the statuses first and takes the check run of the name only where no status matches (`check-output.ts:154-163`). A status's address is a workflow run's page and never a check run's, so without this order the earlier check's run would give the title of a status's failure. That is *Scope* item 3's "a status before any check run of that name" in `check-output.ts`, and H3's failed status's description as the title. Every other check keeps its order. Read at the lines named, and the case of A6 in `apps/desktop/test/check-output.test.ts`.

What matched: whether the tests protect the change, outside finding 1. The seams the diff touches are these. The workflow's permissions and its comment, read against the token's right to post. The check's `main` and its call of `write_summary`. The check's titles and the daemon's `NEUTRAL_TITLES`. `readCheckOutput` and the statuses. `newestRuns` and the list. The mutation runs of phase 1 and phase 2 break each of those and name the case that failed. The round read each `--replace` as the seam's own text and each tests command as running the modules on both sides, so it ran no break again. The seam between `gh pr view` and `checkOf` is held by no claim. Its break is the shape gh prints, which finding 1 reads from gh itself.

The new file `apps/desktop/test/pull-request-checks-titles.test.ts` and the case of A4 in `apps/desktop/test/pull-request-checks.test.ts` each cover something the other does not. The first ties every neutral title of the check to the daemon's set. The second holds the row's state beside another check, the line's result, and that another context and a failed status keep their state.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.13.0` printed no line, so no case of the change is a candidate to judge.

One subject: `apps/desktop/src/daemon/github.ts` still holds Owlery's calls of the person's `gh` for a pull request: push, list, open, edit, view and merge, with the body they send. The change adds one line to the docstring of `Viewed`.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Both of the issue's *Done when* items on GitHub: a push followed by a body edit under the release ruleset, then the merge. These are arms A and B of phase 1's run on the real path, which run beside this round. The row of `gaps.md` `## Not verified` names the orchestrator, as phase 1's *Verified by* cell does. | `agentory/threads/1797713714-a-body-edit-leaves-a-cleared-pull-request-unmergeable/gaps.md:7` | the orchestrator |
| Whether GitHub's required check takes a head that carries a failed check run `inspection` of the earlier check beside a status `inspection` in the state `success`. The daemon now lists the status alone there (question (a)). The plan's row on posting both says that what GitHub's rules read then was not measured. This release reaches such a head itself: once this work merges, the workflow clones the release branch's check, so an open pull request whose head already carries the earlier check's run gets a status at that head at its next event that makes no commit, such as an edit of its body. Where GitHub reads the failed run, the daemon asks a merge GitHub refuses. | `apps/desktop/src/daemon/pull-request-checks.ts:110-112` | the orchestrator |
| The broad gate at the target: the full suite, the repository-wide lint and the typecheck. Phase 2's record leaves the rest of the 606 files that `tests-reading.mjs` names to the broad run, and that label is honest. This round ran no suite. | `agentory/threads/1797713714-a-body-edit-leaves-a-cleared-pull-request-unmergeable/trail/phases/phase-2.md:50` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `gh pr view <n> --repo <public repository> --json statusCheckRollup -q '[.statusCheckRollup[] \| select(.__typename=="StatusContext")][0]'`, then the same with `map(keys)`, with gh 2.100.0, on three merged pull requests of three public repositories whose heads carry commit statuses | exit 0 each; each `StatusContext` entry held the keys `__typename`, `context`, `startedAt`, `state` and `targetUrl`, and none held `description` |
| `gh api repos/{owner}/{repo}/rulesets/27686857` | exit 0; `required_status_checks` lists `{"context": "inspection"}` with no `integration_id` |
| `gh api "repos/{owner}/{repo}/commits/db5e6877a366ac9092d8dbee38cfc1b598503a34/check-runs?per_page=100"`, and `gh api graphql` of that commit's `statusCheckRollup` with each check run's `checkSuite.workflowRun.event` | exit 0; the two runs of `records` stand as two entries, both of the event `pull_request`, so `newestRuns` keeps the later one alone; no status `inspection` stands at that head |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.13.0` at `<root>` | exit 0; "apps/desktop/src/daemon/github.ts: 817 lines, past the guide of 800, and 816 at the merge base with origin/release/v0.13.0.", judged under `## Confirmations` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.13.0` at `<root>` | exit 0; printed nothing |
