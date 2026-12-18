# Review round 2: 1797602925-a-strangers-fork-pull-request-taken-for-the-work-items

```aicd
target: e368dc564, fixes 4d65e0777..e368dc564
```

This round verifies the fix pass over round 1. Its range runs from `4d65e0777`, the commit of round 1's record, to `e368dc564`. It holds the fix pass's commits `ac0bfd994`, `31b56fe75`, `172daa3f1` and `eea1e37f4`, and the orchestrator's `e368dc564`, and no merge of the base. The branch's merge base with `origin/release/v0.10.4` is that branch's tip, `cdf1f319c`. The round read the code in the branch's worktree at `e368dc564` and ran no break, so it made no clone. In the commands below, `<root>` is the repository's path.

Carried from round 1 and from the frame, not re-established: where the release close's reach to GitHub lives (`apps/desktop/src/daemon/release-close-github.ts`) and where the close calls it (`apps/desktop/src/daemon/daemon-release-close.ts#openClose`). Also carried is `frame/design.md` G2's reading of `gh`'s source: `gh pr create --head <name>` names a branch of the base repository, and an open pull request from a fork of that name does not refuse it.

## Findings

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `findReleasePullRequest` asks `gh pr list` for `isCrossRepository` (`apps/desktop/src/daemon/release-close-github.ts:107`). `releasePullRequestOf` leaves out each listed pull request whose `isCrossRepository` is true before it picks (`apps/desktop/src/daemon/release-close-github.ts:98`), so the close at `apps/desktop/src/daemon/daemon-release-close.ts:231` stores no stranger's fork pull request. Where only a fork's is listed, the close opens the release's own, and by G2 that pull request does not refuse the create. The fix adds a guard to the reading and replaces no mechanism. Its race list is empty, and the finding's block holds no `recurs:` line. Of the lists the fix owes by `skills/implement/fix-pass.md` *A fix covers the class, not the coordinate*, only the survivors of a mutation run remain, and the close's `answer:` reports 3 mutants, 3 red, 0 survived. The class is every call of `gh` filtered by a head branch's name. The round listed it again at the target with `git grep -n -F '"--head"' HEAD -- apps/desktop/src` (executed). That printed `github.ts:369`, whose callers read `fromFork` (round 1); `github.ts:379`, the create, which lists nothing; and `release-close-github.ts:107`, the fix. The round also ran `git grep -n -E -e "--head['\" ]|head=" HEAD -- scripts apps/desktop/scripts .github apps/desktop/role-bundle` (executed), which printed no line. That search is a sample. Each new or changed case can fail: at `4d65e0777` the case at `apps/desktop/test/release-close-github.test.ts:131` would get number 4, the fork's open pull request, in place of 8. The case at line 138 asserts the call's whole words, `isCrossRepository` among them. Read.

```aicd
confirms: round-1#2
```
What holds: the last sentence of the paragraph at line 447 of `docs/architecture.md` now reads "where no open pull request of the work item's stands on the branch". Its Korean edition reads "브랜치에 작업의 열린 PR이 없으면". This matches `apps/desktop/src/daemon/pull-request-send.ts#workItemsOwn`, which keeps the stored fork pull request as the work item's. The round ran the finding's searches again at the target, `git grep -n -F "where no open pull request of this repository stands on the branch" HEAD -- .` and `git grep -n -F "브랜치에 이 저장소의 열린 PR이 없으면" HEAD -- .` (executed). They print only round 1's own quotes in `trail/rounds/round-1.md`. Both `to` lines of `frame/design.md` `## Rule changes` at lines 83 and 88 now stand word for word in their documents (executed: `grep -c -F` of each `to` over its file printed 1). Those two `to` lines are what the orchestrator's correction row names. Read and executed.

What matched: whether the fix pass does what round 1's findings ask, and whether the work still does what #1510 asks. Finding 1's fix changes only the release close's reading of the release's pull request. Finding 2's fix changes the words of two documents. Neither touches the sending (`apps/desktop/src/daemon/pull-request-send.ts`), its callers or the watch, which round 1 found to do what #1510 asks. Read.

What matched: whether what the release close did before still works. A list with no fork's pull request picks as it did before. The open one with the lowest number comes first, then the merged one with the highest number, then none. An entry with no `isCrossRepository` counts as this repository's, so the earlier case at `apps/desktop/test/release-close-github.test.ts:123` keeps its picks. The re-take after a cut (A10, A11) finds the release's own pull request, which `gh` now lists with `isCrossRepository` false. The round read this on the real path. `gh pr list` of this repository's `release/v0.10.3` into `main` with `--json number,state,isCrossRepository` printed `isCrossRepository` false for #1550 (executed). The stand-in for `gh` in `apps/desktop/test/daemon-release-close.test.ts:70` answers `pr list` by the head's name alone, so the call's longer `--json` reaches it unchanged. A `closing` release does not reach the list (`apps/desktop/src/daemon/daemon-release-close.ts:230`), and `merge` goes through `openClose`, which returns there.

One case changes behaviour: the person opened the release's pull request themselves from their own fork, and Owlery stores no pull request for the release. The close no longer takes that pull request. The close was never built for that flow. It reads the pull requests into the release branch in `gh`'s repository (`readPullRequestsInto`). It opens the release's pull request with a `--head` that names a branch of that same repository. It tags on the release's remote, the one the release branch was pushed to. So a release branch that stands only in a fork never had a close that held. Read.

What matched: whether the tests protect the fix, with the seams the fix diff touches broken. The diff touches one seam, the call from `findReleasePullRequest` to `gh`. The case at `apps/desktop/test/release-close-github.test.ts:138` asserts that call's whole words. The close's `answer:` claims a mutant that drops `isCrossRepository` from `--json` and fails that case, and reading the case settles the claim. The diff does not change the close's call of `findReleasePullRequest` at `apps/desktop/src/daemon/daemon-release-close.ts:231`. The filter is the logic of a unit the fix changed, so the build's mutation run covers it, and the round broke nothing. Read.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` The fix pass did not change the file. It stands at 880 lines only through phase 1's docstring of the stage, and it still holds the one subject its head comment names, the daemon's pull request: the stage, the watch and the merge.

The command `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.4` printed no line and exited 0, so no case the change adds or changes is a candidate to judge.

The case the fix pass added to `apps/desktop/test/release-close-github.test.ts` was read against its group, the cases under "the release's pull request". It is the only case there that lists an entry with `isCrossRepository`. It covers nothing the case that opens "takes an open one first" already covers.

The orchestrator's `e368dc564` was read against the target. The correction row at the foot of `frame/plan.md` *Judgments of the run* opens with the correction row's words. It adds the release close's reading to *Scope*, and the target does as it says. The row of `gaps.md` on the release close's run on the real path is closed with the orchestrator's judgment. That judgment rests on a read of `gh pr list` with `isCrossRepository`, which this round ran again with the same result (above).

## Nits

| What differs | Location |
|---|---|
| *Operational impact* names the change in the pull request stage and the "Open pull request" press only. It says nothing of the release close, which the correction row of 2026-12-19 adds to *Scope*. The release close now opens the release's own pull request where a stranger's fork lists one under the release branch's name, and it used to take the fork's. `agentic pr-body` copies this section into the pull request's body, so a reader of the body would not learn of the close's change there. `changelog.md` names it. | `agentory/threads/1797602925-a-strangers-fork-pull-request-taken-for-the-work-items/frame/plan.md` *Operational impact* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite at `e368dc564`. The round ran no case: the fix pass's narrow runs of `apps/desktop/test/release-close-github.test.ts` and `apps/desktop/test/daemon-release-close.test.ts` are its own claims, and the label is `unverified` until the broad run. | `apps/desktop` | the orchestrator, by its broad run after the runs on the real path |
| The run on the real path of *Done when*'s first item, whose row of `gaps.md` `## Not verified` stays open for the person by `frame/questions.md` Q1's default. The round did not reach it. | `agentory/threads/1797602925-a-strangers-fork-pull-request-taken-for-the-work-items/gaps.md` | a person, then the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.4`, from `<root>` | exit 0, one line: `apps/desktop/src/daemon/daemon-pull-request.ts: 880 lines, past the guide of 800, and 876 at the merge base with origin/release/v0.10.4.` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.4`, from `<root>` | exit 0, no line printed |
| `git grep -n -F '"--head"' HEAD -- apps/desktop/src`, from `<root>` | three lines: `github.ts:369`, `github.ts:379`, `release-close-github.ts:107` |
| `gh pr list --head release/v0.10.3 --base main --state all --json number,state,isCrossRepository` against this repository | `[{"isCrossRepository":false,"number":1550,"state":"MERGED"}]` |
