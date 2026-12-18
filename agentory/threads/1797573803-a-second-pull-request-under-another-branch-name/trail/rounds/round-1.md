# Review round 1: 1797573803-a-second-pull-request-under-another-branch-name

```iadd
target: 9ed51fb62 against origin/release/v0.10.3
```

This round is the work item's first, so it carried no fact from an earlier round and re-derived each verdict at the target. `<root>` below is the worktree of the branch under review, and `<scratch>` is the round's scratch directory outside the repository.

## Findings

### 1. The pull request stage pushes the cleared head onto a shared branch, such as `main`, that the work item's branch only tracks, and opens a pull request from it

```iadd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/pull-request-send.ts:109-124`, `apps/desktop/src/daemon/pull-request-find.ts:67-79`, `docs/architecture.md:444`, `docs/architecture.ko.md:444`, `agentory/threads/1797573803-a-second-pull-request-under-another-branch-name/frame/design.md:76-77`, `agentory/threads/1797573803-a-second-pull-request-under-another-branch-name/frame/plan.md:17`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_1473.test.ts` in `<root>/apps/desktop` (the probe of `## Probes`); executed `git switch -c fix-x origin/main` then `git push` in a scratch clone, which git refused with exit 128; executed `git grep -n -F "not the work item's base" -- apps docs agentory/threads/1797573803-a-second-pull-request-under-another-branch-name` at the target; read `apps/desktop/src/daemon/pull-request-find.ts:76-88`, `apps/desktop/src/daemon/worktrees.ts:224-245`
```

Why it matters: a branch made with `git switch -c fix-x origin/main` gets `origin/main` as its upstream from git's default `branch.autoSetupMerge`. Where that work item's base is another branch, such as the release branch, `pushedTo` returns `main`, because `upstreamOf` excludes only the work item's base (`apps/desktop/src/daemon/pull-request-find.ts:86`). `sendHead` then pushes the cleared head to `refs/heads/main` (`apps/desktop/src/daemon/pull-request-send.ts:110`). That push does not force, but it is a fast-forward and the remote takes it. The stage then lists the open pull requests of `main` and, where none is open, opens one with `--head main` into the base (`:111`, `:124`). The probe ran exactly this case through `sendHead`. The bare remote's `main` moved from the base commit to the cleared head, and the `gh` stand-in recorded `pr list --head main` and `pr create --head main`. Before this change the stage pushed to `refs/heads/<local name>` in this case, so the change makes it worse. The work item's commits land on the shared default branch with no pull request merged and no review. `pickedBranch` checks out a local branch that a person picks just as it stands, with whatever upstream it has (`apps/desktop/src/daemon/worktrees.ts:233-245`), so Owlery reaches this case with no unusual step.

The build does what the frame said. *User scenarios & acceptance* S4 (`frame/design.md:77`) pushes to any upstream on the push remote that is not the base. S3 (`:76`) pushes to it and opens a pull request from it where none is open. The `chosen` row at `frame/plan.md:17` names the failure ("gets the cleared head pushed there, and where no pull request of it is open, a pull request opened from it") and accepts it on the grounds that "their `git pull` and `git push` read it the same way". The scratch clone shows that git's default `push.default` (`simple`) refuses a plain `git push` from such a branch: "The upstream branch of your current branch does not match the name of your current branch". So the person's own push does not go where the stage now pushes. The issue asks the stage to reach the pull request the look found under the remote's name. An upstream that names a branch with no pull request of the work item is not that pull request.

The search on the rule's words prints `docs/architecture.md:444` and `docs/architecture.ko.md:444`, which the build wrote from `## Rule changes`, and the docstrings of `pushedTo` and `upstreamOf` (`apps/desktop/src/daemon/pull-request-find.ts:71`, `:81`). It also prints `changelog.md:5`, `frame/design.md:77` and `frame/design.md:99`. The docstrings of `sendHead` and of `runPullRequest` (`apps/desktop/src/daemon/daemon-pull-request.ts:213-219`) state the same rule in other words. The search is a sample, since a statement in other words escapes it. The fix pass owes each place in the code, the tests, the two documents and the changelog. The orchestrator corrects S3, S4, S8 and the `chosen` row with a correction row, because the fix below adds a call of `gh` before the push, which S8 says the sending does not make.

The fix: the stage takes an upstream of another name only where the person's pull request stands on it, and never takes the remote's default branch. Otherwise it uses the local name. This drops S3's push to a branch that holds no open pull request.

```ts
// apps/desktop/src/daemon/pull-request-send.ts, sendHead, in place of lines 108-109.
// An upstream of another name is taken only where an open pull request of the same repository stands on it, which is the one the look adopts, and never where it is the remote's default branch: a branch cut from `origin/main` tracks `main` by git's defaults, and nothing of the work item stands there.
const named = await pushName(worktree, branch, sending.baseBranch, target.remote);
let sentTo = branch;
if (named !== branch) {
  const standing = (await openPullRequests(cli, named)).filter((each) => !each.fromFork);
  if (standing.length === 1 && named !== (await remoteDefaultBranch(worktree, target.remote))) sentTo = named; // NAME NOT IN TREE: remoteDefaultBranch
}
```

`remoteDefaultBranch` does not stand in the tree. It reads `git symbolic-ref --quiet --short refs/remotes/<remote>/HEAD` in the worktree and gives the name after `<remote>/`, or null where the clone holds no such ref. This assumes a clone made by `git clone`, which writes that ref. Where the ref is missing, the pull-request condition above still holds the case of the probe, since no pull request of `main` is open. One case of `apps/desktop/test/pull-request-send-head.test.ts` holds the probe's case: a branch whose upstream is `origin/main` and whose work item's base is another branch, after which the remote's `main` stays at the base commit and `gh` lists and opens under the local name. The second case of the file opens a pull request under `person-named` where none is open there (S3). That case is rewritten to the local name, or removed with S3.

```iadd
verdict: fixed b15f47fe0
answer: Built to the orchestrator's correction row of `frame/plan.md` *Judgments of the run* and not to the round's paste-ready fix, whose `remoteDefaultBranch` is a unit the frame does not hold: `sendHead` in `apps/desktop/src/daemon/pull-request-send.ts` now lists the open pull requests of the branch `pushedTo` names once before its push, only where that branch is not the local name, and pushes, ties and writes the upstream to it only where exactly one of them is of this repository (`!fromFork`), reusing that list for the tie; otherwise it pushes, lists and opens under the local name and leaves the upstream's branch where it stood. The probe's scenario is the case "pushes to the local name where the branch tracks a shared branch it was cut from" of `apps/desktop/test/pull-request-send-head.test.ts` (upstream `origin/main`, base `release`), seen red against the code before the fix with `agentic red --from 96fc8ab3d --tests "node scripts/test-in-electron.mjs test/pull-request-send-head.test.ts -t 'tracks a shared branch it was cut from'" src/daemon/pull-request-send.ts`, which ended `agentic red: red (exit 1 with the paths as 96fc8ab3d holds them, exit 0 at HEAD b15f47fe0 ...)` on the line where the remote's `main` stood at the cleared head. The case that opened a pull request under `person-named` where none was open there (S3) is rewritten to the corrected S3: it pushes to and opens under the local name, leaves `person-named` at the base commit, and also holds a fork's lone pull request and two of this repository's on that branch, each pushed under the local name. The fix adds a guard to the way the name is decided and replaces no mechanism. Mutation of the fix, `agentic mutate src/daemon/pull-request-send.ts` under `node scripts/test-in-electron.mjs test/pull-request-send-head.test.ts --bail 1`: listing the upstream's branch where it is the local name, dropping the fork filter, `=== 1` to `>= 1`, always taking the upstream's name, listing again after the push in place of the list read before it, the base passed to `pushName` replaced by `null`, and listing the local name in place of the upstream's before the push; the first run ended `agentic mutate: 7 mutants, 5 red, 0 SURVIVED, 2 with no verdict (1257.2s)`, the two with no verdict (`>= 1` and the second list) timed out waiting for the machine's slots, and their rerun with `--timeout 0` ended `agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (183.3s)`; no mutant survived. The finding's search, `git grep -n -F "not the work item's base" -- apps docs agentory/threads/1797573803-a-second-pull-request-under-another-branch-name`, run again at b15f47fe0, prints `changelog.md:5`, `frame/design.md:77` and `:99` and `docs/architecture.md:444`, each now stating the corrected rule with its open-pull-request condition, the `evidence:` line of this finding in `trail/rounds/round-1.md:17`, which quotes the search, and `apps/desktop/src/daemon/pull-request-find.ts:71` and `:84`, the docstrings of `pushedTo` and `upstreamOf`, which state the base exclusion those units still make; `pushedTo`'s docstring now says the sending takes a name other than the local one only where one open pull request stands on it. The docstrings of `sendHead`, `pushName` and `runPullRequest` (`apps/desktop/src/daemon/daemon-pull-request.ts`) and the head comment of `pull-request-find.ts` are rewritten to the corrected rule, the two `to:` lines are written into `docs/architecture.md` and `docs/architecture.ko.md` as `frame/design.md` now reads them (each found once there by `grep -c -F`), and `changelog.md` states the corrected rule.
```

### 2. No case holds the work item's base the send gives `pushedTo`, and a break that drops it leaves every case green

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/pull-request-send.ts:109`, `apps/desktop/test/pull-request-send-head.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/pull-request-send-head.test.ts test/pull-request-find.test.ts` in `<root>/apps/desktop` with `sending.baseBranch` replaced by `null` at `apps/desktop/src/daemon/pull-request-send.ts:109`, which passed 26 of 26 cases; read `apps/desktop/test/chain-command-run.ts:75`
```

Why it matters: the send passes `sending.baseBranch` to `pushName`, which hands it to `pushedTo` so that an upstream that is the work item's base is not pushed to. A branch cut from `origin/<base>`, as git's defaults leave it, has the base as its upstream. Without the base, `pushedTo` returns the base's name, and the stage pushes the cleared head onto the base branch and opens a pull request from it. The cases of `pushedTo` in `apps/desktop/test/pull-request-find.test.ts` hold that rule for the unit alone. No case holds that the send gives it the base: the round's break passed `null` in its place, and every case of both files stayed green. The world of the send's cases cuts the branch from the local `main` with no upstream (`apps/desktop/test/chain-command-run.ts:75`), so no send there meets an upstream that is the base. The phase record's seam mutants left this argument unbroken.

The fix: one case of the send whose branch tracks its base on the push remote, placed in the `#1473` group of the file.

```ts
// apps/desktop/test/pull-request-send-head.test.ts, in describe("the sending of a cleared head").
it("pushes to the local name where the branch's upstream is the work item's base, as a branch cut from the base's remote-tracking branch has, and leaves the base where it stood (#1473)", async () => {
  const on = await cleared();
  git(on.repo, "config", `branch.${BRANCH}.remote`, "origin");
  git(on.repo, "config", `branch.${BRANCH}.merge`, "refs/heads/main");
  expect(await on.send()).toBe("sent");
  expect(branchesOf(on.remote)).toEqual([`${BRANCH} ${head(on.repo)}`, `main ${on.main}`]);
  expect(on.gh.calls().map((call) => call.join(" ")).filter((call) => call.startsWith("pr create")).map((call) => /--head (\S+)/u.exec(call)?.[1])).toEqual([BRANCH]);
});
```

The case is shown red by `agentic mutate` with `sending.baseBranch` replaced by `null` at `apps/desktop/src/daemon/pull-request-send.ts:109`.

```iadd
verdict: fixed b15f47fe0
answer: Added the case "lists no pull request of the base and pushes to the local name where the branch's upstream is the work item's base" to `apps/desktop/test/pull-request-send-head.test.ts`: the branch tracks `origin/main`, its base is `main`, and the case reads that the remote's `main` stays at the base commit and that `gh` is called as for a branch with no upstream, `pr list --head <local name>`, `pr create --head <local name>`, `pr view`, with no list of `main`. The paste-ready assertion on the created head alone would stay green under the break after finding 1's fix, since `main` lists no open pull request there and the sending then pushes under the local name anyway, so the case reads the calls of `gh` as corrected S8 states them. It passes against the code before the fix, which already excluded the base, so its red is the break the finding names: `agentic mutate src/daemon/pull-request-send.ts` with `sending.baseBranch` replaced by `null` in the call of `pushName`, mutant 6 of the run closing finding 1, turned red at `test/pull-request-send-head.test.ts:146` in this case, in a run that ended with no mutant surviving.
```

## Confirmations

What matched: whether the change does what the issue asks, for the case the issue names. A branch pushed with an upstream of another name on the push remote, whose pull request is open there, takes the cleared head on that branch. No branch of the local name and no second pull request opens, and the upstream keeps the remote's name. Read at `apps/desktop/src/daemon/pull-request-send.ts:105-131` and `apps/desktop/src/daemon/github.ts:320-334`, and the case at `apps/desktop/test/pull-request-send-head.test.ts:85-94`. The watch's rewrite, the second half of the issue's ask, already listed under `pushedAs` at the base (`apps/desktop/src/daemon/daemon-pull-request.ts:533-535`), and the diff leaves it as it was. Both the stage and the press reach `sendHead` (`apps/desktop/src/daemon/daemon-pull-request.ts:283`, `apps/desktop/src/daemon/daemon-open-pull-request.ts:171`).

What matched: the seams from the send to `pushBranch`'s `as`, to `openPullRequests`, to `createPullRequest`, the read of git before the push, and `pushBranch`'s refspec and upstream write. The phase record's `agentic mutate` runs hold these, and the round read those runs as claims against the cases at `apps/desktop/test/pull-request-send-head.test.ts:85-134` and `apps/desktop/test/pull-request.test.ts:349-356`, which assert each name a break would change. The one seam no claim held is the base the send gives `pushedTo`, which is finding 2.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` still holds the watch's subject of a work item's pull request. The change grew it by two lines of the `runPullRequest` docstring, which states where the stage pushes, and it gained no logic.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` printed no line at the target, so no case of the change is a candidate to judge. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3` named `apps/desktop/src/daemon/daemon-pull-request.ts` alone, at 872 lines against 870 at the merge base, which the `One subject:` line above answers.

The Changes tab's push still pushes under the local name (`apps/desktop/src/daemon/hand-push.ts:73`). After this change, a work item whose upstream names another branch has its stage push go to that branch, while the Changes tab's push goes to a branch of the local name that holds no pull request. `frame/design.md` G6 and *Scope* *Out* item 1 leave that push to #1509, which the issue does not ask for, so this round opens no finding on it.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate: the suite, the lint and the typecheck at the target. The phase record states the files `tests-reading.mjs` listed at `785085ff8` and labels no broad run as passed, so the suite stands `unverified`. | `agentory/config.json` `Broad gate` | the orchestrator, by its broad run after the rounds |
| The *Done when* run on the real path with a probe pull request on GitHub, which the `gaps.md` row names | `agentory/threads/1797573803-a-second-pull-request-under-another-branch-name/gaps.md` `## Not verified` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_1473.test.ts` in `<root>/apps/desktop`. The probe file, deleted after the run, built the cleared world of `apps/desktop/test/pull-request-send-head.test.ts` with a bare remote holding `main` and `release` at the base commit. It set the branch's upstream to `origin/main`, as `git switch -c <branch> origin/main` writes it, and called `sendHead` with `baseBranch: "release"`. | 1 case passed. `sendHead` returned with no error. The remote held `main` at the cleared head and `release` at the base commit, and the `gh` stand-in recorded `pr list --head main`, `pr create --head main` and `pr view`. Finding 1. |
| In a scratch clone of a bare remote: `git switch -c fix-x origin/main`, an empty commit, then `git push` with no `push.default` set | `branch.fix-x.merge` read `refs/heads/main`. `git push` exited 128 with "The upstream branch of your current branch does not match the name of your current branch". Finding 1. |
| `node scripts/test-in-electron.mjs test/pull-request-send-head.test.ts test/pull-request-find.test.ts` in `<root>/apps/desktop`, with `sending.baseBranch` replaced by `null` in the call of `pushName` at `apps/desktop/src/daemon/pull-request-send.ts:109` through the `Edit` tool, and restored after the run | 26 of 26 cases passed, so no case failed against the break. Finding 2. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3` at `<root>` | Exit 0. It named `apps/desktop/src/daemon/daemon-pull-request.ts`, 872 lines, past the guide of 800, against 870 at the merge base. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` at `<root>` | Exit 0, no line printed. |
