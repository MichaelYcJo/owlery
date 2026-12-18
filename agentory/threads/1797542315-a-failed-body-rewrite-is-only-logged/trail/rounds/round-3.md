# Review round 3: 1797542315-a-failed-body-rewrite-is-only-logged

```iadd
target: e29c2afe2, fixes 468b72a4e..e29c2afe2
```

This round is a verifying round. It reviewed the fix pass's own commit, `023c143e3`, and the code that commit calls. It also read the records' commits `35ba2ef01`, which closes round 2's finding 1, and `e29c2afe2`, which corrects S3 of `frame/design.md` by a row of `frame/plan.md` *Judgments of the run*. Carried from round 2 and not re-established here: breaks 1 to 5 of round 1's `## Probes` and break 1 of round 2's, which hold seams the fix range does not touch, and the `One subject:` lines of `apps/desktop/src/renderer/index.html`, `apps/desktop/test/screenshots-views.ts` and `apps/desktop/test/view-line.test.ts`, which the fix range does not change. Round 2's `## Not judged` row on a person's push under the local name is carried as round 2 wrote it, and this round did not weigh it again.

## Findings

## Confirmations

```iadd
confirms: round-2#1
```
What holds: `followCleared` keeps an entry unless GitHub marks it cross-repository and its address is not the followed pull request's (`pull-request-send.ts:166`). `openPullRequests` asks for `isCrossRepository` and reads `fromFork` as true only where GitHub sends `true` (`github.ts:365`, `github.ts:369`). `followHead` passes `read.url` (`daemon-pull-request.ts:533`). That address is the one `gh pr view` gave at the same read, in `readPullRequest` (`daemon-pull-request.ts:448-454`) and in `adopt` (`daemon-pull-request.ts:690-694`), and not an address the store kept. So both paths into the unit compare GitHub's own address with GitHub's own address. The look sets the same pull requests aside (`pull-request-find.ts:106`). The close's list of the unit's paths, which the `recurs:` line of round 2's finding owes, holds. An entry of this repository is kept, and the S3 case and the adoption case hold it. A fork's entry at another address is set aside, and the adoption case and the new fork case hold it. A fork's entry at the followed address is kept, and the new fork case holds it. The outcomes of none, one, more than one and a step that throws keep the cases round 2 confirmed. The close's mutants were read as claims. Break 1 under `## Probes` ran one of them again: with `url: ""`, the new fork case failed and stored "GitHub lists no open pull request of the branch `owlery/cleared-work`", as the close says. The ground round 2 left unverified also holds. A read of GitHub, run again by this round, listed five pull requests under `--head patch-1` on a public repository with many forks' pull requests, and each was `isCrossRepository: true`. So `--head` lists a fork's pull request of the name. The `evidence:` command of round 2's finding, run again at the target, printed `github.ts:365` and `chain-pull-request.test.ts:150`, each with the new field. Executed and read.

What matched: whether the change still does what the issue asks. The fix range keeps each outcome's stored sentence and its place in the view. It changes only which listed pull requests count toward the one the watch rewrites. Read.

What matched: whether what worked before still works. `openPullRequests` has two callers, `sendHead` and `followCleared`, listed by `git grep -n "openPullRequests(" -- apps/desktop/src` (executed). `sendHead` reads no new field, so the stage's list, its refusal of more than one and its edit stand as before. Its call asks GitHub for one more field, which the look's list already asks for (`pull-request-find.ts:20`), so no newer `gh` is needed. An answer that carries no `isCrossRepository` reads as no fork, so the existing cases' answers keep their counts. Read and executed.

What matched: whether the tests protect the fix. The seams the fix diff touches are `followHead` into `followCleared` by the address, `followCleared` into `openPullRequests` by `fromFork`, and `openPullRequests` into the answer of `gh pr list`. The close claims a mutant at each, each red. This round read them and ran the first again (break 1). Executed and read.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` printed one line, `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`. It is no case: `VIEWS` was exported at the merge base and is read in its own file, and the change adds only the view `rewrite-failed` to it, as rounds 1 and 2 found. Executed.

What matched: the new case against its group. The case "rewrites the body of the pull request it follows where that pull request's branch stands in a fork ..." of `daemon-open-pull-request.test.ts` is the one case where the followed pull request is a fork's. A filter on the address alone passes it, and the adoption case of `daemon-pull-request.test.ts` fails that filter, since there a second pull request of the repository stands. So the two cases hold the two halves of the filter, and neither repeats the other or the S3 case. Read.

What matched: the suite label. The close names narrow runs and `agentic red` and `agentic mutate` runs alone, says the suite stands unverified, and no record says the whole suite passed. Read.

What matched: the release brief's items 3, 4 and 6. `git grep` over the work item's directory for the words of a path of this machine printed only round 1's quote of its own search words. The close and the commit messages name no repository of another owner, and the diff names no other product. The correction row of `e29c2afe2` rewrote S3 in place and opens with the correction row's words. The script-read parts of the frame still hold: no `to:` line of `## Rule changes` states which pull requests the watch counts, the `why:` of `## Removes` still holds because no case of the watch's rewrite that stood before this work changed what it asserts, and the *Phases* cells name the same runs. Executed and read.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` still holds the one subject of a work item's pull request, and the fix range grew it by two lines of `followHead`'s docstring and the address it passes.

One subject: `apps/desktop/test/daemon-pull-request.test.ts` still holds the cases of the daemon's watch and its look, and the fix range grew it by the held read and the second answer of one case of the watch's rewrite.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the pull request stage should set a fork's pull request aside too. Where the stage pushes a branch for the first time and GitHub lists one open pull request under that name, a stranger's fork's, `sendHead` takes it as the work item's. It edits that pull request's body, which a person with write access to the repository may do, and stores its address, so the watch then follows the stranger's pull request. The code predates this work, and it is outside #1435's ask. `fromFork` now reaches `sendHead` through `openPullRequests`. | `apps/desktop/src/daemon/pull-request-send.ts#sendHead` | the orchestrator, which weighs filing it as an issue |
| The run on the real path of the plan's *Phases* row 1, which `gaps.md` `## Not verified` gives the orchestrator. | `gaps.md` `## Not verified` | the orchestrator |
| The broad gate, which this round did not run (contract rule 2). The suite stands `unverified`. | the work item's branch at the round's target | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2`, from the repository's top | Named `daemon-pull-request.ts` (870 lines, 849 at the merge base), `index.html` (1983, 1982), `daemon-pull-request.test.ts` (860, 829), `screenshots-views.ts` (905, 892) and `view-line.test.ts` (914, 908). Exit 0. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2`, from the repository's top | Printed `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`. Exit 0. |
| Break 1: `url: read.url` replaced with `url: ""` in the call of `followCleared` at `daemon-pull-request.ts:533`, then `node scripts/test-in-electron.mjs test/daemon-open-pull-request.test.ts test/daemon-pull-request.test.ts -t "round 2 finding 1"` in `apps/desktop`, restored after | 1 failed: the new fork case of `daemon-open-pull-request.test.ts`, timed out waiting for `pushed`, with "GitHub lists no open pull request of the branch `owlery/cleared-work`" stored. The adoption case of `daemon-pull-request.test.ts` passed, since its pull requests of the repository are kept whatever the address. Exit 1. |
| `git status --porcelain` after the restore | Printed nothing. |
| `git grep -n "number,url,headRefOid,body" -- apps`, the `evidence:` command of round 2's finding 1 | Printed `github.ts:365` and `chain-pull-request.test.ts:150`, each reading `number,url,headRefOid,body,isCrossRepository`. |
| `git grep -n "openPullRequests(" -- apps/desktop/src` | Printed the definition at `github.ts:364` and the calls at `pull-request-send.ts:106` and `pull-request-send.ts:166`. |
| `gh pr list -R <a public repository with many forks' pull requests> --head patch-1 --state all --limit 5 --json number,url,isCrossRepository,headRefName`, a read of GitHub | Listed five pull requests, each with `headRefName` `patch-1` and `isCrossRepository: true`. Exit 0. |
