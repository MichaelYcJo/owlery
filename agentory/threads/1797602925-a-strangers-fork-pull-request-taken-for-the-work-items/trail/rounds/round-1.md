# Review round 1: 1797602925-a-strangers-fork-pull-request-taken-for-the-work-items

```aicd
target: 18527c9 against origin/release/v0.10.4
```

The round read the branch against `origin/release/v0.10.4` at `cdf1f319c`, which `18527c9` merges as its second parent, so the diff of the two trees is the work item's own change. It held the work against the merged tree, which carries #1509's `push-name.ts` and #547's refusal before the push. No earlier round stands, so the round carried no fact from one. In the commands below, `<root>` is the repository's path and `<clone>` the round's clone of `18527c9`, made in its scratch directory with `git clone --no-local`, with the two `node_modules` directories copied in from the worktree.

## Findings

### 1. The release close takes a stranger's fork pull request of the release branch's name for the release's own, as the sending did before this work

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/release-close-github.ts:89-101`, `apps/desktop/src/daemon/daemon-release-close.ts:229`, `apps/desktop/test/release-close-github.test.ts:123-136`
evidence: executed `git grep -n -F '"--head"' 18527c9 -- apps/desktop/src`; read `apps/desktop/src/daemon/release-close-github.ts:81-102`, `apps/desktop/src/daemon/daemon-release-close.ts:228-231`, `apps/desktop/src/daemon/daemon-release-close.ts:244-265`, `apps/desktop/src/daemon/release-close.ts:203-218`
```

Why it matters: #1510's cause is that GitHub lists a fork's pull request under the head branch's name, and Owlery takes what that list holds as its own without reading `isCrossRepository` (`frame/design.md` G1, G2). Contract rule 12 owes the fix to every instance that cause produces. The round listed the instances with a command that prints every call of `gh` filtered by `--head` in `apps/desktop/src`, the search above. It printed three lines:

- `github.ts:369`, `openPullRequests`. Every caller now reads its `fromFork`: `push-name.ts:69` counts only those that are not a fork's, and `pull-request-send.ts:133` and `pull-request-send.ts:193` keep the work item's through `workItemsOwn`.
- `github.ts:379`, `createPullRequest`, which lists nothing.
- `release-close-github.ts:101`, `findReleasePullRequest`. It lists `gh pr list --head <release branch> --base <default branch> --state all --json number,url,state`. It does not ask for `isCrossRepository`, and `releasePullRequestOf` (`release-close-github.ts:89-96`) takes the lowest-numbered open pull request, or else the newest merged one, whoever's branch it is.

A fork of a public repository copies its branches, the release branch among them. So a stranger's fork that has an open pull request from its copy of `release/v<version>` into the default branch is listed here. `daemon-release-close.ts:229` then stores that pull request as the release's pull request and never opens the release's own. `followClose` (`daemon-release-close.ts:244-265`) follows the stored address. Where the person kept the merge, the close tells them that the stranger's pull request waits for their merge into the default branch. Where the person gave Owlery the merge, `closeMergeOwed` (`release-close.ts:203-218`) holds it back unless the inspection check concluded `SUCCESS` on the stranger's head, so the close stays stuck on a pull request that is not the release's. No case of `apps/desktop/test/release-close-github.test.ts` lists a fork's pull request: its case at line 123 builds each entry with no `isCrossRepository`.

This stands outside #1510's ask, which names the pull request stage, and before this work. The frame's G6 search was by the words of statements and did not reach it. The fix is small, and the fix pass either makes it here or closes this finding `deferred` to a new issue of the release's milestone, since it is a defect.

```ts
// apps/desktop/src/daemon/release-close-github.ts
/**
 * The release's pull request among those from the release's branch into the
 * default branch, as `gh pr list --json number,url,state,isCrossRepository`
 * printed them, leaving out each whose branch stands in another repository's
 * fork, as GitHub lists a stranger's fork pull request of the release
 * branch's name beside the release's own (#1510): an open one, the lowest
 * number first, and otherwise one that merged, the highest number first, so
 * a close the daemon's end cut after the pull request opened or merged takes
 * it again (A10, A11). One closed without a merge is none. It throws a
 * sentence where the text is no list of such.
 */
export function releasePullRequestOf(text: string): ReleasePullRequest | null {
  const value = json(text);
  if (!Array.isArray(value) || !value.every((entry) => isRecord(entry) && Number.isSafeInteger(entry.number) && typeof entry.url === "string" && typeof entry.state === "string")) throw new Error("gh pr list printed no list of pull requests Owlery reads");
  const listed = (value as { number: number; url: string; state: string; isCrossRepository?: unknown }[]).filter((each) => each.isCrossRepository !== true);
  // ... the open and merged picks stay as they are
}

export async function findReleasePullRequest(cli: GitHubCli, branch: string, base: string): Promise<ReleasePullRequest | null> {
  return releasePullRequestOf(await ghCall(cli, "pr", "list", ["--head", branch, "--base", base, "--state", "all", "--json", "number,url,state,isCrossRepository", "--limit", "100"]));
}

// apps/desktop/test/release-close-github.test.ts: the call's words at line 135 take
// `number,url,state,isCrossRepository`, and a case lists a fork's open pull request
// with a lower number beside the release's own and a fork's newer merged one, and
// reads that the release's own is taken, and that a list of a fork's alone gives null.
```

The fix has no precondition at an OS boundary. The release close's paragraph of `docs/architecture.md`, at line 510, names no list of the branch's pull requests, so no sentence of a policy document states the fact; the fix pass reads that paragraph and its Korean edition for it all the same.

```aicd
verdict: fixed ac0bfd994
answer: Taken here, as the orchestrator chose. `findReleasePullRequest` now asks `gh pr list` for `number,url,state,isCrossRepository`, and `releasePullRequestOf` leaves out each listed pull request whose `isCrossRepository` is true before it picks, so a stranger's fork pull request of the release branch's name is never taken for the release's, which the close opens from this repository's branch; one listed with no `isCrossRepository` reads as this repository's, as the sending reads it (`frame/design.md` S5). The fix adds a guard to the reading that stands and replaces no mechanism; what the reading handled before is still held by the case of `apps/desktop/test/release-close-github.test.ts` that opens "takes an open one first, the lowest number": an open one first by the lowest number, a merged one by the highest, none for a list that holds only one closed without a merge, a sentence for a list it does not read, and entries with no `isCrossRepository`, which that case lists. New case "takes no pull request GitHub lists from another repository's fork of the release branch's name (#1510)" and the changed case "is looked for from the release's branch into the default branch, with whether each stands in a fork" were shown red with `agentic red --from 4d65e0777 --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-close-github.test.ts'" apps/desktop/src/daemon/release-close-github.ts` (executed: `agentic red: red`, the first failing at line 133 with number 4, the fork's, taken in place of 8, the second at line 142 on the call's words). `agentic mutate` over `apps/desktop/src/daemon/release-close-github.ts` with the same command (executed: 3 mutants, 3 red, 0 SURVIVED): the filter removed failed the new case at line 133; `isCrossRepository !== true` turned to `=== false` failed the case "takes an open one first" at line 125; `isCrossRepository` dropped from `--json` failed the call's words at line 142. The seam the fix touches is the close's call of `findReleasePullRequest` at `apps/desktop/src/daemon/daemon-release-close.ts:229`, which the fix does not change; `apps/desktop/test/daemon-release-close.test.ts` passed 13 of 13 (executed). The narrow set, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-close-github.test.ts` in `apps/desktop`, passed 12 of 12, and again under `OWLERY_TEST_SLOW=1` (executed); `pnpm run typecheck` in `apps/desktop` exited 0 (executed); the repository declares no `Fast checks` key, so none ran. The finding's evidence command run again at HEAD, `git grep -n -F '"--head"' HEAD -- apps/desktop/src`, prints three lines: `github.ts:369`, whose every caller reads `fromFork`; `github.ts:379`, the create, which lists nothing; and `release-close-github.ts:107`, which now asks for `isCrossRepository`. `readPullRequestsInto` lists by the base and not by the head, so a name a fork shares reaches it never; it stands. The sentences that state the close's reading, rewritten in place: the docstrings of `releasePullRequestOf` and `findReleasePullRequest` in `apps/desktop/src/daemon/release-close-github.ts`, and of `openClose` in `apps/desktop/src/daemon/daemon-release-close.ts` (rewrapped in eea1e37f4). The release close's paragraph of `docs/architecture.md` and of `docs/architecture.ko.md` at line 510 says the daemon opens the release's pull request and names no list of the branch's pull requests, so neither edition was changed and `## Rule changes` owes no operation. `frame/design.md` *Scope* holds no item for the change, which the orchestrator's correction row names. A row of `gaps.md` `## Not verified` names the release close's run on the real path, which no run reached, and `changelog.md` holds the change (172daa3f1).
location: `agentory/threads/1797602925-a-strangers-fork-pull-request-taken-for-the-work-items/changelog.md`, `agentory/threads/1797602925-a-strangers-fork-pull-request-taken-for-the-work-items/gaps.md`
```

### 2. The rule the work wrote says the stage opens a pull request where the work item stores an open fork's one, which the code ties

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797602925-a-strangers-fork-pull-request-taken-for-the-work-items/frame/design.md:83`, `agentory/threads/1797602925-a-strangers-fork-pull-request-taken-for-the-work-items/frame/design.md:88`, `docs/architecture.md:447`, `docs/architecture.ko.md:447`
evidence: executed `git grep -n -F "where no open pull request of this repository stands on the branch" 18527c9 -- docs agentory` and `git grep -n -F "브랜치에 이 저장소의 열린 PR이 없으면" 18527c9 -- docs agentory`; read `apps/desktop/src/daemon/pull-request-send.ts:52-54`, `apps/desktop/src/daemon/pull-request-send.ts:133-150`
```

Why it matters: the `to` of `## Rule changes`, written by phase 1 into `docs/architecture.md` *Code runs the order, the orchestrator judges*, says: "The stage neither edits nor stores such a pull request, and where no open pull request of this repository stands on the branch, it opens the work item's own beside it." The code does otherwise where the work item stores a pull request that GitHub lists from a fork and that is open, which is S4 of `frame/design.md` and the case of `apps/desktop/test/chain-pull-request-fork.test.ts` that opens "is told from the pull request the work item stores". There no open pull request of this repository stands on the branch. `workItemsOwn` (`pull-request-send.ts:52-54`) keeps the stored one, and `sendHead` ties it with `gh pr edit` (`pull-request-send.ts:148`) and opens none. A policy document outranks the code. So a later builder who reads that sentence would read the tie of S4 as a defect and change the code to open a second pull request, which the frame's rejected row "Set aside every fork's pull request" says makes the stage and the watch disagree on one work item. The sentence before it already says the stored one is the work item's, so the fix names the work item's pull request in place of this repository's. The searches above are a sample, under contract rules 12 and 19, since a statement of the fact in other words escapes them. They printed the frame's two `to` lines and the two documents' paragraphs at line 447, and the fix covers each. `changelog.md` already says it rightly ("Where none of the work item's stands open").

```markdown
docs/architecture.md:447 and the English `to` at frame/design.md:83, the last sentence:
The stage neither edits nor stores such a pull request, and where no open pull request of the work item's stands on the branch, it opens the work item's own beside it.

docs/architecture.ko.md:447 and the Korean `to` at frame/design.md:88, the last sentence:
이 단계는 그런 PR의 본문을 고치지도 저장하지도 않고, 브랜치에 작업의 열린 PR이 없으면 그 곁에 작업의 PR을 새로 엽니다.
```

```aicd
verdict: fixed 31b56fe75
answer: The round's wording, read against `workItemsOwn` and `sendHead` in `apps/desktop/src/daemon/pull-request-send.ts`, holds: the stage opens a pull request only where it keeps none of the work item's, this repository's or the stored fork's. Both editions of `docs/architecture.md` *Code runs the order, the orchestrator judges* at line 447 now read "where no open pull request of the work item's stands on the branch" and "브랜치에 작업의 열린 PR이 없으면". The sentence before it, "A branch that already has an open pull request of this repository gets its inspection section replaced", stays: it is true, and the next sentence keeps the stored fork's. The evidence commands run again at HEAD, `git grep -n -F "where no open pull request of this repository stands on the branch" HEAD -- docs agentory` and `git grep -n -F "브랜치에 이 저장소의 열린 PR이 없으면" HEAD -- docs agentory`, print no line of `docs`. They still print `frame/design.md:83` and `frame/design.md:88`, the `to` lines of `## Rule changes`, which the fix pass does not write: the crafter's definition names no write of `frame/design.md`, so they wait for the orchestrator's correction row; and `trail/rounds/round-1.md:68` and `:71`, the finding's own quotes, which stand. The code is unchanged, so the narrow set holds no file for this fix.
```

## Confirmations

What matched: whether the change does what #1510 asks. The sending keeps of the branch's list each pull request of this repository and, of a fork's, only the stored one (`apps/desktop/src/daemon/pull-request-send.ts:52-54`, `apps/desktop/src/daemon/pull-request-send.ts:133`). Both callers give it the stored address (`apps/desktop/src/daemon/daemon-pull-request.ts:290`, `apps/desktop/src/daemon/daemon-open-pull-request.ts:171`). Where it keeps none it opens the work item's own with `gh pr create` (`apps/desktop/src/daemon/pull-request-send.ts:137-146`). The case of the layer `daemon` that *Done when* asks for lists a stranger's fork pull request and reads that no call of `gh` names its address (`apps/desktop/test/chain-pull-request-fork.test.ts:46-58`). Read.

What matched: whether what worked before still works. The watch's rewrite keeps the predicate it held, now through `workItemsOwn` (`apps/desktop/src/daemon/pull-request-send.ts:193`). #1509's choice of the branch to push to is untouched (`apps/desktop/src/daemon/push-name.ts:69`), and #547's refusal before the push runs before any list (`apps/desktop/src/daemon/pull-request-send.ts:124-126`). The one behaviour that changes beyond the ask's words is that a person who pushes to their own fork and whose work item stores no pull request no longer has their fork's pull request tied. #1510's first *Done when* item asks for that, and the frame's chosen row and *Scope* *Out* item 4 decide it. Read.

What matched: whether the tests protect the change, with the seams the diff touches broken. The seams are the stage's and the press's hand-over of `follows` to `sendHead` and the watch's rewrite's call of `workItemsOwn`. Each break failed a case (`## Probes`). Executed.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` The file grew from 876 to 880 lines only in the stage's docstring, which now says which listed pull requests the stage keeps, and it still holds the one subject its head comment names, the daemon's pull request: the stage, the watch and the merge.

The command `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.4` printed no line and exited 0, so no case the change adds or changes is a candidate to judge.

Each case the diff adds was read against its group. The three cases of `apps/desktop/test/chain-pull-request-fork.test.ts` read the stage, the press at a cleared head and on a hotfix branch, and both callers' hand-over of the stored address. The two cases added to `apps/desktop/test/pull-request-send-head.test.ts` read the sending alone, with no daemon. No case covers only what another already covers.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite at `18527c9`. The phase record's runs stand at `3212c6b3c`, before the merge that brought #1223 and #547, and the round ran only its breaks. The label is `unverified` until the broad run. | `apps/desktop` | the orchestrator, by its broad run after the runs on the real path |

## Probes

| Command | Result |
|---|---|
| In `<clone>/apps/desktop`, `follows: item.pullRequest?.url ?? null` replaced by `follows: null` at `src/daemon/daemon-pull-request.ts:290` with the `Edit` tool, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain-pull-request-fork.test.ts`, then the edit restored | exit 1: the case that opens "is told from the pull request the work item stores" failed at `test/chain-pull-request-fork.test.ts:107`, the stage's calls not being `pr list`, `pr edit` and `pr view` of the stored address; the other two cases passed |
| The same break at `src/daemon/daemon-open-pull-request.ts:171`, the same run, then the edit restored | exit 1: the same case failed at `test/chain-pull-request-fork.test.ts:105`, the press answering `opened: true` where `opened: false` was expected; the other two cases passed |
| `workItemsOwn(await openPullRequests(given.cli, given.branch), given.url)` replaced by `workItemsOwn(await openPullRequests(given.cli, given.branch), null)` at `src/daemon/pull-request-send.ts:193`, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-pull-request.test.ts`, then the same break with `test/daemon-open-pull-request.test.ts`, then the edit restored | `test/daemon-pull-request.test.ts`: exit 0, 43 of 43 passed, so no case of that file holds the watch's rewrite of a followed fork's pull request; `test/daemon-open-pull-request.test.ts`: exit 1, the case that opens "rewrites the body of the pull request it follows where that pull request's branch stands in a fork" failed at line 521, so the seam is held there |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.4`, from `<root>` | exit 0, one line: `apps/desktop/src/daemon/daemon-pull-request.ts: 880 lines, past the guide of 800, and 876 at the merge base with origin/release/v0.10.4.` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.4`, from `<root>` | exit 0, no line printed |
