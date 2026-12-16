# Design: the daemon merges a cleared pull request into the release branch where the person delegated the merges (#918)

## Grounding

The tree as read at `f2c9e03b5`, the work item's routing commit on `a8777687`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/iadd.md` *What holds for every workflow*, item 7 | It states each condition under which Owlery merges a pull request the person delegated, and that a person's press of "Merge" is the person's own merge. This work adds conditions to the first and changes the method of both, so the item changes (`## Rule changes`, *Scope* items 1 to 5). |
| `docs/iadd.md` *What holds for every workflow*, item 2 | An inspection stays cleared across a merge of the base whose resolution git made. A pull request this work holds because its head lacks the base's tip keeps its inspection once the base is merged into it, which the cut to #1081 stands on (*Scope*, out). |
| `docs/iadd.md` *A work item's route* | Owlery merges only where the person's own answer in Owlery's window chose the merge, the dialog "Open a release" among the places of that answer. The merge reads that stored answer as it does today (*Scope*, out). |
| `docs/roadmap.md` *Releases and the tracker*, the bullet that opens **A work item's pull request never merges into `main`** | No merge of this work goes into the default branch (A8). |
| `docs/roadmap.md` *Releases and the tracker*, the bullet that opens **A release's pull requests merge into its branch by squash** | A merge into a release branch is a squash. This work reads the method from the base's rules on GitHub, which enforce it (G3, *Scope* item 1). |
| `docs/roadmap.md` *Releases and the tracker*, the bullet that opens **The orchestrator merges a release's pull request into `main` with `gh pr merge --merge`, only after it has read every check of the pull request's head as passed** | This is the practice the daemon takes over for a work item's merge. The release's own merge into the default branch is #1107's (*Scope*, out; H1, H3, H5). |
| `docs/roadmap.md` *Releases and the tracker*, the bullet that opens **A job of the `check` or the `package` workflow that GitHub cancelled because no hosted runner took it is run again by the repository** | A rerun puts a run of the head back to running, and the merge waits for it (H3, A5). |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraphs that open **After a cleared inspection the daemon pushes the commit** and **A person's press of "Merge" in a work item's view** | They state what the daemon calls `gh` for, the method of each merge and what a failed check is. This work changes each, so they change (`## Rule changes`). |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph that opens **A work item's build waits until the pull request of each work item its frame says it is built after has merged** | The daemon reads a frame's order from its `build-after:` block and no word of *Overlap with the release*. The merge order of this work stands on that block and reads no table (`frame/plan.md` *Alternatives considered*, the rows on the order). |
| `docs/architecture.md` *Overall layout*, the bullets that open **Each subject of the code stands in a module of its own** and **No file under `apps/desktop/src` or `apps/desktop/test` holds more than 1,000 lines** | Each new subject takes a module of its own (*Scope* items 1 and 3 to 5), and the daemon's root takes one line, the order of merges the watch and the press share (G12). |
| `docs/product.md` *The inspection*, the paragraph that opens **A person merges a work item's open pull request from its view** | It names the press's method, which changes (`## Rule changes`). |

What produces what the issue reports. The issue says that the daemon merges nothing for the person who delegated the merges. At the tree read, the daemon does merge such a pull request (G1). What keeps a release's pull request from merging, or lets one merge too early, stands in the repository, in what the merge reads of GitHub, and the issue asks for it to change. So the frame frames that change:

- The merge asks the person's default method. For this repository that reads `MERGE`, while the rules on a release branch allow a squash alone (G2, G3).
- The merge reads a check run that a newer run of the same check replaced as a failed check, and that holds the merge for good (G4, G5).
- The merge reads the checks GitHub has listed so far, and nothing tells it that a workflow run on the head has not yet listed its jobs (G6, G9).
- The merge reads nothing of the base's tip, and the watch reads every due pull request at once. So two merges into one base can go together, each tested against a base the other changed (G8, G10).

| # | Fact | Label | Shown by |
|---|---|---|---|
| G1 | The watch of an open pull request merges it with `gh pr merge` where `chain/pull-request.ts#mergeOwed` owes the merge: the routing at the head answers `Merge` `Owlery`, the person chose the merge in the window, the base is the one chosen and is neither the default branch nor one of the branches the person merges, the head is cleared, and every check GitHub lists passed. The watch reads it whether or not a window is connected, and stores why a merge was held on the pull request, which the work item's view shows. | read | `apps/desktop/src/daemon/daemon-pull-request.ts`, `apps/desktop/src/daemon/chain/pull-request.ts`, `apps/desktop/src/daemon/pull-request-watch.ts`, and the paragraph of `docs/architecture.md` that this table's clauses cite as **After a cleared inspection the daemon pushes the commit** |
| G2 | The method of each merge the daemon asks, the watch's and the press's, is `viewerDefaultMergeMethod` of `gh repo view`. For this repository it reads `MERGE`, and the repository allows squash, merge and rebase. | read and executed | `apps/desktop/src/daemon/github.ts`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts`; `gh repo view --json viewerDefaultMergeMethod,squashMergeAllowed,mergeCommitAllowed,rebaseMergeAllowed,defaultBranchRef` on 2026-12-16 |
| G3 | Two rulesets hold this repository's branches. `refs/heads/release/*` allows the merge method `squash` alone, and `~DEFAULT_BRANCH` allows `merge` alone. Both let the admin role bypass them always. `gh api repos/{owner}/{repo}/rules/branches/<branch>` gives the rules on a branch, a name with `/` among them, with `parameters.allowed_merge_methods` on each `pull_request` rule: `["squash"]` for `release/v0.9.0` and `["merge"]` for `main`. Neither ruleset holds a rule of required status checks. | executed | `gh api repos/{owner}/{repo}/rulesets`, `gh api repos/{owner}/{repo}/rulesets/<id>` for each, and `gh api repos/{owner}/{repo}/rules/branches/release/v0.9.0` and `.../main`, on 2026-12-16 |
| G4 | Of the 40 newest pull requests of the repository, 12 list at their head a run of `records` that concluded `CANCELLED` beside a later run of `records` that concluded `SUCCESS`. `checksOf` in `github.ts` reads every entry of `statusCheckRollup`, and reads `CANCELLED` as failed. So the merge would hold each of those 12 with the sentence that `records` failed, and a failed-check event would stand for it. The workflow `inspection` runs on the event `edited` with `cancel-in-progress`, so an edit of the body while `records` runs cancels that run, and the daemon edits the body of a pull request it pushed. | executed and read | `gh pr list --state all --limit 40 --json number,statusCheckRollup` and `gh pr view 1326 --json statusCheckRollup` on 2026-12-16; `.github/workflows/owlery-inspection.yml`, `apps/desktop/src/daemon/github.ts`, `apps/desktop/src/daemon/pull-request-send.ts` |
| G5 | `statusCheckRollup` lists, for each check, the newest run inside one workflow run: a job rerun in the same workflow run replaces its cancelled run there. It lists the runs of each workflow run of the head apart, so two workflow runs of one workflow give two entries of one check. `GET .../commits/<sha>/check-runs?filter=all` lists every attempt. | executed | `gh pr view 1328 --json headRefOid,statusCheckRollup` against `gh api 'repos/{owner}/{repo}/commits/<head>/check-runs?filter=all&per_page=100'`, `<head>` being the `headRefOid` that call gave, on 2026-12-16 |
| G6 | `gh api 'repos/{owner}/{repo}/actions/runs?head_sha=<sha>'` lists the Actions runs of a commit, each with `workflow_id`, `event`, `status`, `conclusion` and `run_attempt`. For #1326's head it lists the `inspection` workflow's later run as `completed` `success`, its earlier run as `completed` `cancelled`, and the `check` run at its fourth attempt. | executed | that call for #1326's head, the `headRefOid` of `gh pr view 1326`, on 2026-12-16 |
| G7 | `gh api repos/{owner}/{repo}/compare/<base>...<commit>` gives `behind_by`, how many commits of the base the commit does not hold, as GitHub reads it. | executed | `gh api repos/{owner}/{repo}/compare/release/v0.9.0...f2c9e03b5`, and the same call from `release/v0.8.0` to #1328's head, on 2026-12-16 |
| G8 | `mergeOwed` reads nothing of the base's tip. GitHub merges a pull request whose head lacks it, since no rule of the repository asks a branch to be up to date (G3), and GitHub runs no check of a pull request again when its base moves. | read | `apps/desktop/src/daemon/chain/pull-request.ts`; the rulesets of G3; #1081's comment of 2026-12-09, read with `gh issue view 1081 --comments` |
| G9 | The spawn's account says that a wait once answered "passed" while a job was still queued (#1079). #1079's body and comments report a job cancelled with no runner and read as failed, and name no wait that answered "passed". | unverified: the orchestrator answers it; G6 is what this work stands on | `gh issue view 1079 --comments` on 2026-12-16 |
| G10 | Each turn of the watch reads every due pull request at once, and each read that owes a merge asks it in the same turn. | read | `apps/desktop/src/daemon/daemon-pull-request.ts` |
| G11 | A hand-over makes its work items one after the other in the order of the issues it names, so the daemon's ids of a release's work items rise in the person's order. | read | `apps/desktop/src/daemon/daemon-creation.ts`; #919's `frame/design.md` *Scope* item 6, read at `0423514ee`, #1316's merge commit |
| G12 | `apps/desktop/src/daemon/daemon.ts` holds 994 lines against the limit of 1,000. `apps/desktop/src/daemon/github.ts` holds 823, past the guide of 800, and `apps/desktop/src/daemon/daemon-pull-request.ts` 707. Both subjects the work changes, the watch's and the press's, already hold the person's `gh` and the reads they call, so neither needs a new wiring in the root but one: the order of merges into one base, which the watch and the press share, is handed from the watch's subject to the press's by one line of the root. | executed and read | `wc -l` and `node scripts/file-sizes-notice.mjs` at `f2c9e03b5`; `apps/desktop/src/daemon/daemon.ts` |
| G13 | Whether the person delegated a release's merges is kept by #919: `releases.json` holds `answers.workItemMerges` with the person's words and the time, and each work item of the hand-over stores the merge as its route's destination (#919 H1). The first line of the issue's *Done when* stands in the tree. | read | `apps/desktop/src/daemon/releases.ts`, `apps/desktop/src/shared/protocol-release.ts` |
| G14 | A failed check at the head already returns to the work item as an event, which the window notifies of, and a failed check holds the merge. The third line of the issue's *Done when* stands in the tree for the checks the read counts, which G4 shows this work changes. Starting a fix from the event is #72's. | read | `apps/desktop/src/daemon/check-failures.ts`, and the paragraph of `docs/architecture.md` G1 names |
| G15 | The places outside the policy root that state the method or the checks this work changes are comments in `apps/desktop/src/daemon/chain/pull-request.ts`, `apps/desktop/src/daemon/github.ts` and `apps/desktop/src/shared/protocol.ts`, and a docstring and a refusal's sentence in `apps/desktop/src/daemon/daemon-merge-pull-request.ts`. The search is a sample of these wordings. | executed | `git grep -n -i "default method\|default merge method\|merge button offers\|every check GitHub lists\|check GitHub lists" -- apps/desktop/src apps/desktop/role-bundle docs`, and a read of `daemon-merge-pull-request.ts`, at `f2c9e03b5` |
| G16 | The frame sets no number from runs. One limit outside the repository bounds the reads this work adds: GitHub's REST API answers the person's token 5,000 requests an hour. The work adds at most three calls to a read of the watch, and only to a read whose merge is owed on every other condition. Fix pass 1 of round 1 adds one `gh api graphql` call to a read of a pull request whose checks list two runs under one name, at the watch, the stage and the press alike; it spends GitHub's GraphQL budget of 5,000 points an hour, at a cost of 1 point (executed on #1326's head). | executed | `gh api rate_limit` on 2026-12-16 |
| G17 | Whether an account with no admin role on a repository can read `rules/branches/<branch>` was not run: the one account here is the admin. | unverified: the person's run of `frame/questions.md` Q2 answers it; *Scope* item 1 holds a read that fails | none run |

## Scope

In:

1. **The method of each merge the daemon asks.** The watch's merge of a delegated pull request and a person's press of "Merge" each take the method H1 gives for the pull request's base, in place of the person's default method. The method stands in the module `apps/desktop/src/daemon/merge-method.ts`, which holds its decision and its reads through the person's `gh`. Rows A1 and A2.
2. **Which run of a check a read counts.** A read of a pull request's checks counts the newest run of each check (H2). It is a change of `checksOf`, of the read of `inspection` and of `viewPullRequest` in `apps/desktop/src/daemon/github.ts`, where both stand, so every reader of a pull request's checks takes it: the merge, the line of the work item and the failed-check events. Rows A3 and A4.
3. **Every Actions run of the head has ended.** The merge holds while a run of GitHub's Actions on the head has not ended or has not passed (H3). The read stands in the module `apps/desktop/src/daemon/head-runs.ts`. Rows A5 and A6.
4. **The head holds the base's tip.** The merge holds while the head lacks a commit of its base as GitHub holds the base (H4). The read stands in the module `apps/desktop/src/daemon/base-tip.ts`. Row A7.
5. **One merge into a base at a time, in the order the work items were made.** H5, in the module `apps/desktop/src/daemon/merge-turns.ts`. Rows A9 and A10.
6. **Where the conditions join.** Items 3 and 4 are conditions of `chain/pull-request.ts#mergeOwed`. The watch's read in `apps/desktop/src/daemon/daemon-pull-request.ts` reads them for it and keeps H5. The press in `apps/desktop/src/daemon/daemon-merge-pull-request.ts` takes item 1 and H5, and its other conditions stay those that `docs/iadd.md` *What holds for every workflow* item 7 gives a press. The root `apps/desktop/src/daemon/daemon.ts` takes one line of this work, handing the watch's order of merges to the press (G12).
7. **The texts the work makes untrue.** Each place G15 names is rewritten to state H1, H2, H3 or H4, as it states the method or the checks, in the phase that changes what it states.
8. **The stand-ins of `gh` the existing cases use.** Each case that merges today, under no rule of the base, merges as it does, with the method it asserts, once its stand-in answers the reads items 1, 3 and 4 add.
9. **Where the cases of the new modules stand.** The cases of `merge-method.ts`, `head-runs.ts`, `base-tip.ts` and `merge-turns.ts` stand in `apps/desktop/test/merge-method.test.ts`, `apps/desktop/test/head-runs.test.ts`, `apps/desktop/test/base-tip.test.ts` and `apps/desktop/test/merge-turns.test.ts`, which the check lines of `## Rule changes` name. The cases of H2 stand in `apps/desktop/test/pull-request-checks.test.ts`, where the cases of `checksOf` stand.
10. **Where the reading of a pull request's checks stands.** It stands in `apps/desktop/src/daemon/pull-request-checks.ts`: `PASSING_CONCLUSIONS`, `PENDING_CONTEXTS`, `checkOf`, `startedAt`, `newestRuns`, `LISTED_FIRST`, `CHECKS_KEPT`, `checksOf`, `inspectedIn`, and the event read as `readCheckEvents(graphql, url, head, rollup)`, which takes the `gh api graphql` call as its first argument; `isRecord` and `json`, which both modules read, stand in `apps/desktop/src/daemon/json-values.ts`, so neither module imports the other; `viewPullRequest` in `github.ts` wires it, and its cases stay in `apps/desktop/test/pull-request-checks.test.ts`.

Out, with why:

- **Bringing a held pull request up to its base's tip.** Once one pull request of a release merges, each other one lacks the new tip, and this work holds it (A7). Merging the base into the next one, running its checks again and merging it is #1081's *Done when*: "brings only the head of the queue up to the base's tip". Until #1081 lands, a person or a session brings a branch up by merging its base and pushing. `frame/questions.md` Q1 offers the person a merge behind the tip until then.
- **Telling a job no runner took from one that failed, and running it again.** That is #1079's. Such a job's run concludes as failed and holds the merge (A6), as it holds today.
- **Starting a fix from a failed check.** That is #72's. The event exists (G14).
- **The release's settle, its pull request into the default branch, that merge and its tag.** These are #1107's. It takes H1, H3, H4 and H5 for that merge, and adds its own path into the default branch, which this work's merge refuses (A8).
- **Recording the delegation.** #919 records it (G13). This work reads it as the work item's stored route, as today.
- **The hold for the person's look.** A heavy decision the person has not read, or a step left, still holds the merge (`chain/pull-request.ts#mergeOwed`), whatever the delegation.
- **A merge into the same base that another machine, or a person outside Owlery, makes at the same moment.** H5 orders the merges one daemon asks. A merge it does not ask moves the tip, and the next read of the watch reads that move (A7).
- **The window.** No view changes. The sentence of a hold shows where a held merge's sentence shows today.

## What the daemon could do beyond the issue

The daemon outlives the window and sees every work item, pull request, check and cost of the machine. Past the issue's request it could do the following. The first two are cheap and inside the issue's scope, and the orchestrator may take them by a correction row. The rest are follow-up issues.

- **Read the other pull requests into a base at once after a merge into it.** Each would then show its hold of A7 within one turn, and not at its next due read.
- **Say on a release's line how many of its work items merged, and how many wait and on what**, read from the stored pull requests of the release's work items (#919 H2).
- **Bring the first held pull request of a base up to the new tip.** That is #1081, the next part of this work.
- **Run again a job no runner took, where the repository's own rerun did not.** That is #1079, whose comment of 2026-12-15 reports three runs the repository's rerun left standing.
- **Measure the time each merge waited on checks, and the hosted runs a merge sent back**, from the watch's reads, as #1081 asks of the queue.
- **Say where a base's rules allow a method the repository's own documents do not**, such as a release branch that allows merge commits.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1. A release branch takes a squash | Given a delegated work item into a release branch whose rules allow `squash` alone, a person's default method `MERGE`, a cleared head, every check passed, every run of the head ended and the head holding the base's tip. When the watch reads its pull request. Then it calls `gh pr merge <url> --squash --match-head-commit <head>`. A press of "Merge" on such a pull request calls it with `--squash` too. | A daemon case with a stand-in `gh`, for the watch and for the press; phase 1's read of `release/v0.9.0` and `main` against GitHub |
| A2. The method where the rules say less | Where no rule of the base names methods, the person's default method is asked, as today. Where the methods the repository and the rules allow hold the person's default, it is asked; where they do not, the first of `squash`, `merge` and `rebase` they hold is asked. Where they hold none, or a read of H1 fails, the watch merges nothing, holds with a sentence that names the base, and reads again at its next read; a press is refused with that sentence. | Cases of `merge-method.ts`, and a daemon case for a read that fails |
| A3. A run another run replaced | Given the head lists a run of `records` that concluded `CANCELLED` in one workflow run, and a later run of `records` that concluded `SUCCESS` in a later workflow run of the same workflow for the same event. Then the pull request's checks read `passed`, the line says so, no failed-check event stands for `records`, and `records` does not hold the merge. Where the later run is the one that concluded `CANCELLED` or `FAILURE`, the checks read `failed`, the event stands and the merge holds. | Cases of `checksOf` with entries of the form G4 printed, of `failuresAfter` and of `viewPullRequest` |
| A4. The newest `inspection` | Given an earlier run of the check `inspection` concluded `SUCCESS` and a later one concluded `NEUTRAL`, `SKIPPED` or `FAILURE`. Then the head reads not inspected, and the merge holds. | A case of the read of `inspection` |
| A5. A run of the head has not ended | Given every check the head lists passed, and an Actions run of the head reads `queued`, `in_progress`, `waiting`, `pending` or `requested`, a rerun of a job and a run whose jobs have listed no check yet among them. Then the merge holds with a sentence that names the workflow, and it merges at the first read after that run ended and passed. A run of a workflow that a later run of the same workflow, for the same event on the head, replaced is not read. | Cases of `head-runs.ts`, and a daemon case of the watch with a stand-in `gh` |
| A6. A run of the head ended and did not pass | Given the newest run of a workflow on the head concluded other than `success`, `neutral` or `skipped`, a run with a job no runner took among them. Then the merge holds with a sentence that names the workflow and its conclusion. Where the read of the runs says more runs stand than it gave, the merge holds too. | Cases of `head-runs.ts` |
| A7. The head lacks the base's tip | Given a base that GitHub holds at a commit the head does not hold. Then the merge holds with a sentence that names the base and says the head lacks commits of it, and it merges at the first read after the head holds the tip and its checks passed there. A read of H4 that fails holds the merge too. | Cases of `base-tip.ts`, and a daemon case of the watch |
| A8. Never the default branch | The watch never merges a work item's pull request into the default branch, or into a branch the person merges, whatever its method, runs and tip read. | The existing cases of `mergeOwed` |
| A9. Two merges owed into one base at once | Given two delegated work items into one base whose merges are owed in one turn of the watch. Then the merge of the work item made first is asked first. The other's read of the base's tip runs after that merge ended, so it holds as A7 says. Two merges into one base are never asked at once. | Cases of `merge-turns.ts`, and a daemon case of the watch with two work items |
| A10. A press and the watch together | A person's press of "Merge" and a merge of the watch into the same base, or two presses into one base, are asked one after the other, and the watch's read of the tip runs after the press's merge ended. | A daemon case of the press and the watch together |
| A11. The daemon closes, or ends, during a merge | The close ends each `gh` call of a merge under way and waits for it, as today. A next daemon reads the pull request from GitHub, as merged where the merge went through. | The existing cases of the close |
| A12. A daemon or a window of another build | No message and no field of the store changes. A window of an earlier build reads this daemon's lists as before, and an earlier daemon reads the store this one wrote. | The existing cases of the protocol and the store |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The method of a merge into a base.** One of `squash`, `merge` and `rebase`, given to `gh pr merge` as `--<method>`. It is read from two calls of the person's `gh` in the work item's worktree. The first is `gh repo view`, for the methods the repository allows, from `squashMergeAllowed`, `mergeCommitAllowed` and `rebaseMergeAllowed`, and the person's default, `viewerDefaultMergeMethod`. The second is `gh api repos/{owner}/{repo}/rules/branches/<base>`, with the base as GitHub names it. Each rule of `type` `pull_request` that holds `parameters.allowed_merge_methods` keeps the allowed methods to those it lists; a rule without that field, and an answer with no such rule, keep them all. Of the methods that stay, the method is the person's default where it stays, and otherwise the first of `squash`, `merge` and `rebase` that stays. Where none stays, or a call fails or answers what does not read, there is no method, and a sentence says why and names the base. | Phase 2, for the watch's merge and the press; #1107, for the release's merge into the default branch |
| H2 | **The newest run of each check.** Of the entries of `statusCheckRollup` that are a `CheckRun`, two that hold one `name`, one `workflowName` and one event of their workflow run are runs of one check, an empty or absent `workflowName` counting as one value; where two entries hold one `name`, the event of each is read by one `gh api graphql` call that lists each check suite of the head with its workflow run's event and its check runs' ids, matched to an entry by the check run id that ends its `detailsUrl`, and where the event of an entry of a check cannot be read, no entry of that check is dropped, and only the run GitHub created last of them is read. A `StatusContext` is read as today. `checks`, `list` and `listCount` of a stored pull request, are read from those runs alone, and whether the head is inspected is read from the newest run of `inspection` by its name alone, whatever workflow GitHub files it under and whether or not its event was read, by the states they take today: a newest run still running is pending, and one that concluded `CANCELLED` is failed. | Phase 2; the line of a work item and the failed-check events, which read the stored pull request; #1107; #72, which starts a fix from an event |
| H3 | **The runs of a head.** `gh api 'repos/{owner}/{repo}/actions/runs?head_sha=<head>&per_page=100'` in the worktree. Of its runs, two of one `workflow_id` and one `event` are runs of one workflow for that event, and only the one GitHub created last is read. The runs have ended and passed where each run read holds `status` `completed` and `conclusion` `success`, `neutral` or `skipped`. They have not where a run read does not, which gives the workflow's `name`, its `status` and its `conclusion` for the sentence, and where `total_count` is more than the runs given. A call that fails, or an answer that does not read, is no reading, with a sentence. | Phase 2; #1107; #1079, which tells a job no runner took from one that failed |
| H4 | **Whether a head holds its base's tip.** `gh api repos/{owner}/{repo}/compare/<base>...<head>` in the worktree, with the base as GitHub names it. The head holds the tip where `behind_by` reads `0`, and lacks it otherwise, with that count for the sentence. A call that fails, or an answer that does not read, is no reading, with a sentence. | Phase 2; #1107; #1081, which brings a held head up to the tip |
| H5 | **The daemon's merges into one base go one at a time.** A merge the daemon asks of GitHub into a base, the watch's or a press's, starts once every merge it asked into that base before has ended, gone through or not. The watch reads the base's tip (H4) for a merge after the merges into that base before it have ended. Where merges of more than one work item into one base are owed in one turn of the watch, the work item with the lowest id goes first, which is the one the daemon made first. A base is the pull request's base as GitHub names it, in one repository. | Phase 2; #1107, whose merge into the default branch takes its turn the same way |

## Rule changes

- change
  file: docs/iadd.md
  section: What holds for every workflow
  from: and only while the inspection is cleared at the pull request's head and every check GitHub lists on that head has passed, the check `inspection` having concluded `SUCCESS`: an `inspection` concluded `NEUTRAL` or `SKIPPED` judged nothing and does not pass.
  to: and only while the inspection is cleared at the pull request's head, that head holds the tip of the base as GitHub holds it, the newest run of every check GitHub lists on that head has passed, the check `inspection` having concluded `SUCCESS`, and the newest run of each workflow of GitHub's Actions on that head has ended and passed: an `inspection` concluded `NEUTRAL` or `SKIPPED` judged nothing and does not pass, and a run of a check that a later run of the same check by the same workflow for the same event on that head replaced is read nowhere, except where Owlery cannot read the event of a run, where every run of that check is read. Owlery reads the check `inspection` by its newest run under that name alone, whatever workflow and event GitHub files the run under. It merges into one base one pull request at a time, the work item made first going first where the merges of several are owed at once, with the method that both the repository and the base's rules on GitHub allow, the person's default method where it is among them. A pull request whose head lacks the base's tip waits, since GitHub runs no check again when a base moves.
- change
  file: docs/iadd.md
  section: What holds for every workflow
  from: A person's press of "Merge" in a work item's view is the person's own merge, made through their `gh`, and none of the conditions above holds it but these.
  to: A person's press of "Merge" in a work item's view is the person's own merge, made through their `gh` with the method above and one merge into a base at a time, and none of the conditions above holds it but these.
- change
  file: docs/iadd.md
  section: What holds for every workflow
  from: apps/desktop/test/merge-offer.test.ts apps/desktop/test/pull-request-owed.test.ts
  to: apps/desktop/test/merge-offer.test.ts apps/desktop/test/pull-request-owed.test.ts apps/desktop/test/merge-method.test.ts apps/desktop/test/head-runs.test.ts apps/desktop/test/base-tip.test.ts apps/desktop/test/merge-turns.test.ts apps/desktop/test/pull-request-checks.test.ts
- change
  file: docs/iadd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: PR의 head에서 검수가 합격이고 GitHub가 그 head에 늘어놓는 검사가 모두 통과했으며 그중 검사 `inspection`이 `SUCCESS`로 끝난 동안뿐입니다.
  to: PR의 head에서 검수가 합격이고, 그 head가 GitHub에 있는 base의 끝 커밋을 품고, GitHub가 그 head에 늘어놓는 검사마다 가장 새 실행이 통과했으며 그중 검사 `inspection`이 `SUCCESS`로 끝났고, 그 head에서 GitHub Actions의 워크플로마다 가장 새 실행이 끝나 통과한 동안뿐입니다. 같은 head에서 같은 이벤트로 돈 같은 워크플로의 더 늦은 실행이 대신한 검사 실행은 어디에서도 읽지 않습니다. 다만 Owlery가 실행의 이벤트를 읽지 못한 검사는 그 검사의 실행을 모두 읽습니다. 검사 `inspection`은 GitHub가 그 실행을 어느 워크플로와 이벤트 아래에 두든 이름만으로 가장 새 실행을 읽습니다. Owlery는 한 base로 PR을 한 번에 하나씩 머지하고, 여럿의 머지가 한꺼번에 요구되면 먼저 만든 작업이 먼저 가며, 저장소와 base에 걸린 GitHub의 규칙이 함께 허락하는 방식으로, 그 가운데 사람의 기본 방식이 있으면 그것으로 머지합니다. head가 base의 끝 커밋을 품지 않은 PR은 기다립니다. base가 움직여도 GitHub은 검사를 다시 돌리지 않기 때문입니다.
- change
  file: docs/iadd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: 사람이 작업 화면에서 "Merge"를 누르는 것은 사람 자신의 머지이고 사람의 `gh`로 하므로,
  to: 사람이 작업 화면에서 "Merge"를 누르는 것은 사람 자신의 머지이고 사람의 `gh`로 위의 방식에 따라 한 base로 한 번에 하나씩 하므로,
- change
  file: docs/iadd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: apps/desktop/test/merge-offer.test.ts apps/desktop/test/pull-request-owed.test.ts
  to: apps/desktop/test/merge-offer.test.ts apps/desktop/test/pull-request-owed.test.ts apps/desktop/test/merge-method.test.ts apps/desktop/test/head-runs.test.ts apps/desktop/test/base-tip.test.ts apps/desktop/test/merge-turns.test.ts apps/desktop/test/pull-request-checks.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: to read the repository's default branch and merge method,
  to: to read the repository's default branch and the merge methods it allows, to read the rules on a branch, the workflow runs of a commit, the event of the workflow run of each check run of a commit and how a commit compares with a branch,
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: with the repository's default method and with `--match-head-commit` naming the head it read the inspection at
  to: one merge into a base at a time, with the method the base's rules on GitHub allow and with `--match-head-commit` naming the head it read the inspection at
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: A check that failed at the pull request's head is an event of the work item,
  to: A check whose newest run at the pull request's head failed, its runs read as [docs/iadd.md *What holds for every workflow*](iadd.md#what-holds-for-every-workflow) 7 reads them, is an event of the work item,
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: then the repository's default method with `gh repo view`, and calls `gh pr merge` with that method
  to: then the method the base's rules on GitHub allow ([docs/iadd.md *What holds for every workflow*](iadd.md#what-holds-for-every-workflow) 7), and calls `gh pr merge` with that method
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: apps/desktop/test/pull-request-watch.test.ts apps/desktop/test/pull-request-find.test.ts
  to: apps/desktop/test/pull-request-watch.test.ts apps/desktop/test/pull-request-find.test.ts apps/desktop/test/pull-request-checks.test.ts apps/desktop/test/head-runs.test.ts apps/desktop/test/base-tip.test.ts apps/desktop/test/merge-turns.test.ts apps/desktop/test/merge-method.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 저장소의 기본 브랜치와 머지 방식을 읽는 데와,
  to: 저장소의 기본 브랜치와 저장소가 허락하는 머지 방식을 읽는 데와, 브랜치에 걸린 규칙과, 커밋의 워크플로 실행과, 커밋의 검사 실행마다 그것이 속한 워크플로 실행의 이벤트와, 커밋을 브랜치와 비교한 결과를 읽는 데와,
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 저장소의 기본 머지 방식과, 검수를 읽은 head를 가리키는 `--match-head-commit`으로 부르므로
  to: 한 base로는 한 번에 하나씩, base에 걸린 GitHub의 규칙이 허락하는 방식과, 검수를 읽은 head를 가리키는 `--match-head-commit`으로 부르므로
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: PR의 head에서 실패한 검사는 작업의 사건이고,
  to: PR의 head에서 가장 새 실행이 실패한 검사는 작업의 사건이고(검사의 실행은 [docs/iadd.ko.md *모든 워크플로에 성립하는 것*](iadd.ko.md#모든-워크플로에-성립하는-것) 7이 읽는 대로 읽습니다),
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 그다음 `gh repo view`로 저장소의 기본 머지 방식을 읽어, 그 방식과
  to: 그다음 base에 걸린 GitHub의 규칙이 허락하는 머지 방식을 읽어([docs/iadd.ko.md *모든 워크플로에 성립하는 것*](iadd.ko.md#모든-워크플로에-성립하는-것) 7), 그 방식과
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: apps/desktop/test/pull-request-watch.test.ts apps/desktop/test/pull-request-find.test.ts
  to: apps/desktop/test/pull-request-watch.test.ts apps/desktop/test/pull-request-find.test.ts apps/desktop/test/pull-request-checks.test.ts apps/desktop/test/head-runs.test.ts apps/desktop/test/base-tip.test.ts apps/desktop/test/merge-turns.test.ts apps/desktop/test/merge-method.test.ts
- change
  file: docs/product.md
  section: The inspection
  from: merges through the person's `gh`, with the repository's default method,
  to: merges through the person's `gh`, with the method the base's rules on GitHub allow ([docs/iadd.md *What holds for every workflow*](iadd.md#what-holds-for-every-workflow) 7),
- change
  file: docs/product.ko.md
  section: 검수
  from: 저장소의 기본 방식으로 사람의 `gh`를 통해 머지하며
  to: base에 걸린 GitHub의 규칙이 허락하는 방식([docs/iadd.ko.md *모든 워크플로에 성립하는 것*](iadd.ko.md#모든-워크플로에-성립하는-것) 7)으로 사람의 `gh`를 통해 머지하며

## Removes

- nothing
  why: the work adds conditions and reads to the merge and changes which run of a check a read counts; it takes no unit, case or rule out of the tree, and the sentences it rewrites are operations of `## Rule changes` and *Scope* item 7.

Framed 2026-12-16 by framer, before the build.
