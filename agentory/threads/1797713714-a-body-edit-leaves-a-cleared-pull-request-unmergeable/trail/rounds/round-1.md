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

```aicd
verdict: fixed f04cbdd13
answer: Fixed as H3 now reads. `github.ts#viewPullRequestUpdated` asks for the head's statuses only where the rollup lists the status `inspection` in the state `SUCCESS`, with one `gh api repos/<owner>/<name>/commits/<head>/status?per_page=100 --hostname <host>`, the call `check-output.ts#readCheckOutput` makes, parses it with `check-output.ts#statusesOf`, and sets that status's description on the rollup entry before `readCheckEvents`, `newestRuns`, `checksOf`, `inspectionCheckIn` and `inspectedIn` read it. A read that fails, one that does not parse, and one that lists no status `inspection` leave the head not inspected, and the row keeps "Passed", which is what GitHub lists; the code is written into the body of `viewPullRequestUpdated`, so the fix adds no unit. Cost: one REST call for each read of a head whose rollup lists that status in `SUCCESS` and none for any other head; at the watch's waits, `PR_REST_POLL_MS` of 5 minutes for a settled pull request and `PR_POLL_MS` of 30 seconds while checks run, that is 12 calls an hour for each such pull request, and up to 120 while another check still runs, against the token's 5000 REST requests an hour. A head that reads passed and is not inspected would have held both merges with "GitHub lists no check inspection that concluded SUCCESS", which GitHub contradicts, so `chain/pull-request.ts#mergeOwed` and `release-close.ts#closeMergeOwed`, the two readers of `inspected` that hold with a sentence (listed by `git grep -n "inspected\b" -- apps/desktop/src`), now say "Owlery could not read from GitHub whether the check inspection on ... judged the work, so it does not merge it until a later read does." there; H3's "no message but one" does not name that sentence, which the hand-back names for a correction row. The fixtures take the shape gh prints: `context` in `pull-request-checks.test.ts` has no `description`, and a helper `described` builds the entry as the view hands it on; `pull-request-checks-titles.test.ts` now reads each title through `viewPullRequest` against a stand-in gh that prints the status with no description and answers the statuses read; a new case of `pull-request.test.ts` reads a draft's status as neutral and not inspected, a cleared one as inspected, the failed, unparsed and missing reads as not inspected, the call's arguments, and no call for a head with no status `inspection` or one in `FAILURE` or `PENDING`; the line of the old case of `pull-request.test.ts` that read a status with no description as inspected was removed, since that read now asks for the statuses. Seen red with `agentic red --from efdb6bd02` over the five source paths: the titles case, the new view case, and the close's case failed at `efdb6bd02` and passed at `f04cbdd13`. Mutants: 8 of `github.ts` (no fail-closed on `inspected`, a missing status read as described, a failed read as described, any context in `SUCCESS` asked, any state asked, the first status taken, no description set, another endpoint), 3 of `chain/pull-request.ts`, 2 of `release-close.ts`, and 2 of `pull-request-checks.ts` on the new fixtures; each was red on its own case, and none survived. Phase 2's record says the case of A4 and `pull-request-checks-titles.test.ts` were seen red on the draft's status read `passed`; that stood on the description gh never prints, and at HEAD the titles case holds the reading through `viewPullRequest`. `changelog.md` line 7 says the description is read from the head's statuses and what a read that fails leaves.
location: `apps/desktop/src/daemon/chain/pull-request.ts`, `apps/desktop/src/daemon/release-close.ts`, `apps/desktop/src/shared/protocol-github.ts`, `apps/desktop/test/pull-request.test.ts`, `apps/desktop/test/pull-request-owed.test.ts`, `apps/desktop/test/release-close.test.ts`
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

```aicd
verdict: fixed f04cbdd13
answer: Fixed as H3's corrected sentence keeps it, in place of the paste-ready one. `chain/pull-request.ts#mergeOwed` now holds a head whose `inspectionCheck` reads `neutral` with "The check inspection on the pull request's head judged nothing, as a draft's or a hotfix branch's result does, so Owlery does not merge it.", which names what holds the merge. It keeps "GitHub lists no check inspection that concluded SUCCESS on the pull request's head" for every other head that is not inspected: no check `inspection`, a `SKIPPED` run, a failed or a pending one, each of which that sentence still states truly; the paste-ready sentence would have said "a result that judged the work, as a draft's or a hotfix branch's result does not" of those too, which is why the pass did not apply it. The type of `mergeOwed`'s `pullRequest` now picks `inspectionCheck`, which `github.ts#Viewed` already carries. `pull-request-owed.test.ts` keeps the constant `none` for the old sentence, holds it for the `skipped`, `failed` and `pending` verdicts, and a new case holds the hotfix branch's neutral status with the new sentence and a passed verdict on a head not inspected with finding 1's sentence; seen red with `agentic red --from efdb6bd02`, failing on the neutral sentence, and the mutants that take each branch out, or read every verdict as the unread one, each failed on that case. The evidence commands, run again at `badea822d`, print `chain/pull-request.ts:155` and `release-close.ts:225`, the sentence kept for a head with no passed `inspection`, `pull-request-owed.test.ts:156` and `release-close.test.ts:165`, the cases that pin it; `release-close.ts` holds no neutral sentence, since the round's grounds stand: the release's pull request declares no work item and a draft is held before.
```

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
