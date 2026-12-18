# Review round 3: 1797573803-a-second-pull-request-under-another-branch-name

```iadd
target: 89c1a0db0, fixes 62340728e..89c1a0db0
```

This round is a verifying round. Its range holds the orchestrator's corrections of the frame (`e85227217`, `1b08e7d02` and `139a10f08`), the fix pass (`911bc6534`, `98ac57c2d` and `ab10d2f72`), the close of round 2 (`a9c6643e3`) and a merge of the release branch (`89c1a0db0`). The merge's conflict stood in `docs/architecture.md` and `docs/architecture.ko.md`. The round compared the word changes of each file at three points: from the merge base `76940a4fa` to the base's side `a8d9c5b9a`, from the merge base to the branch's side `139a10f08`, and from the base's side to the merge. The last comparison printed exactly the branch's own changes, so the resolution keeps #1475's sentences and applies this work item's operations. `git merge-tree --write-tree` of the two parents differs from the merge only in those two files. The round carried from round 2 the coordinates of `sendHead`, `pushName`, `pushedTo`, `upstreamOf` and `branchRefs`, the world of `apps/desktop/test/pull-request-send-head.test.ts` its probes are built on, and round 2's reading that `<branch>@{push}` and the remote-tracking branch's reflog do not tell a cut branch from a pushed one. It re-derived each verdict at the target. `<root>` below is the worktree of the branch under review, and `<scratch>` is the round's scratch directory outside the repository.

## Findings

### 1. The stage still pushes the cleared head onto a shared branch the work item's branch was cut from, where git's `inherit` tracking gave the branch that branch's upstream, because the reflog then names `HEAD` as the start point

```iadd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/pull-request-find.ts:105-114`, `apps/desktop/src/daemon/pull-request-find.ts:117-131`, `apps/desktop/src/daemon/pull-request-find.ts:227`, `apps/desktop/src/daemon/daemon-pull-request.ts:536`, `apps/desktop/src/daemon/pull-request-send.ts:145-147`, `apps/desktop/test/pull-request-find.test.ts`, `apps/desktop/test/pull-request-send-head.test.ts`, `docs/architecture.md:444`, `docs/architecture.ko.md:444`, `agentory/threads/1797573803-a-second-pull-request-under-another-branch-name/frame/design.md:80`, `agentory/threads/1797573803-a-second-pull-request-under-another-branch-name/frame/plan.md:17`, `agentory/threads/1797573803-a-second-pull-request-under-another-branch-name/changelog.md:5-6`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_1473_r3.test.ts` in `<root>/apps/desktop` (the probe of `## Probes`); executed in `<scratch>/gitfacts`, a clone of a bare remote holding `main` and `release`, `git -c branch.autoSetupMerge=inherit switch -c L1` from a local `release` that tracks `origin/release`, the same for `git worktree add -b L2 <folder>` and `git checkout -b L3`, and `git switch -c L4 --track=inherit`, each read with `git for-each-ref --format='%(upstream:remotename) %(upstream:remoteref)'` and `git reflog show --format=%gs`; executed `git merge-base --is-ancestor` of each branch's creation commit against `main` there; executed `git grep -n -F "cut from" -- apps/desktop/src docs/architecture.md docs/architecture.ko.md agentory/threads/1797573803-a-second-pull-request-under-another-branch-name/frame agentory/threads/1797573803-a-second-pull-request-under-another-branch-name/changelog.md` and `git grep -n -F "잘라 온" -- docs agentory/threads/1797573803-a-second-pull-request-under-another-branch-name` at the target; read `apps/desktop/src/daemon/pull-request-find.ts:93-131`
reopens: round-2#1
recurs: round-2#1
```

Why the close does not hold: round 2's finding 1 named a class, a shared branch that the work item's branch was cut from and that holds one open pull request of its own. The fix tells a cut branch by the start point that the oldest entry of the branch's reflog names. Git names the start point as the person typed it. Where the person cuts from the local branch they stand on, with no start point, the entry reads `branch: Created from HEAD`. Under git's `branch.autoSetupMerge=inherit`, or `--track=inherit` on the command, the new branch copies the upstream of the branch it was cut from. So a branch cut from a local `release` that tracks `origin/release` tracks `origin/release` itself, and its reflog names `HEAD`. `HEAD` is none of the five forms `upstreamOf` matches at `apps/desktop/src/daemon/pull-request-find.ts:112`, so the upstream is taken. The defect stands in `upstreamOf` and `branchRefs`, the functions round 2's finding 1 named at `pull-request-find.ts:85-91` and `:93-100` of its target. This is the third finding of the chain that round 1's finding 1 opened, after round 2's finding 1.

Why it matters: the probe cut the branch with `git -c branch.autoSetupMerge=inherit switch -c <branch>` from a local `release` that tracks `origin/release`. It gave the work item the base `main`, and had the stand-in for `gh` list one open pull request of this repository, #9, for `release`. `branchRefs` read the start point `HEAD`, and `pushedAs` gave `release`, so the look adopts the release's pull request as the work item's. `sendHead` returned with no error. The remote's `release` moved from the base commit to the cleared head. The stand-in recorded `pr list --head release`, `pr edit https://github.com/owner/project/pull/9 --body-file` and `pr view`. This is the same outcome round 2's finding 1 named. The work item's commits land on the shared branch with no pull request of the work item merged, and the shared branch's pull request body gets this work item's inspection section. The scratch clone shows that `git worktree add -b`, `git checkout -b` and `git switch -c --track=inherit` leave the same upstream and the same `HEAD` entry. `inherit` is git's setting for branches stacked on one another. A person who stacks branch B on their own branch A, whose pull request is open, has Owlery push B's cleared head onto A and write B's inspection into A's pull request. The case needs a work item whose base is not the shared branch, as round 2's finding 1 described, and the push must be a fast-forward. A cut branch holds the shared branch's tip, so the push is a fast-forward until the shared branch moves. The finding stays `must` for that reason. The setting is not git's default, but a wrong guess moves another branch and rewrites another pull request's body. A missed guess only leaves the second pull request the issue names. The round did not run `chain/pull-request.ts#mergeOwed` on the adopted pull request (`## Not judged`).

The frame tells the build to do this. S4 (`frame/design.md:80`) takes the upstream wherever the entry names a start point other than the upstream. The `chosen` row at `frame/plan.md:17` says that "a shared branch the work item was cut from, which may hold one open pull request of its own, is not pushed to". The correction row of `frame/plan.md:57` says that the narrowed upstream "never moves a shared branch". The probe contradicts all three. The changelog's first two bullets say that a branch cut from the release branch keeps the release's pull request as it stood and is not adopted (`changelog.md:5-6`).

What tells the two cases apart is the commit the entry stands at, not its words. Owlery cuts a work item's branch at its base commit. A person who cuts a branch from the base and pushes it under another name cuts it at a commit the base holds. A branch cut from a shared branch that carries work beyond the base is cut at a commit the base does not hold. In the scratch clone, `git merge-base --is-ancestor <creation commit> main` exited 1 for a branch cut under `inherit` from a `release` one commit past `main`. It exited 0 for a branch cut at `main` and pushed with `--set-upstream` under another name. Where the creation commit stands in the base, every commit the branch carries beyond the base was made on the branch or merged into it. So a fast-forward push to the upstream moves that branch only by the branch's own work. This adds a guard and replaces no mechanism. The guard has two limits. A branch cut at a commit of the base that later merged the shared branch is still taken. A branch cut at the shared branch's tip while that tip was a commit of the base, as a release branch is just after it is cut, is still taken. In both, the shared branch must hold no commit the work item's branch lacks, or the push is refused as a non-fast-forward. Round 2's probe world, written again at this target, is the second limit. Its `release` stands at `main` and the branch's upstream was set by configuration. The probe still pushed onto `release`. That world is the same as a person's `git push --set-upstream origin <branch>:release`, and GitHub opens no pull request whose head holds no commit past its base. A branch a person cut from their own pull request's branch, as `gh pr checkout` with another local name does, stays pushed under its own name, as S4 already has it.

The two searches on the rule's words printed `changelog.md:5` and `:6`, `frame/design.md:25`, `:26`, `:79`, `:80`, `:102`, `:112`, `:123` and `:129`, `frame/plan.md:17`, `:56` and `:57`, `apps/desktop/src/daemon/daemon-pull-request.ts:217`, `apps/desktop/src/daemon/pull-request-find.ts:82` and `:110`, `apps/desktop/src/daemon/pull-request-send.ts:87`, `:116` and `:144`, and `docs/architecture.md:444` and `docs/architecture.ko.md:444`, the push's sentence and the look's in each. They also printed lines of `index-acts.ts`, `release-opening.ts`, `protocol-release.ts`, `decisions.ts`, `file-edit.ts`, `index.html` and `docs/architecture.md:504` that hold other subjects. The rule also stands in other words in the docstrings of `BranchRefs`, `upstreamOf` and `branchRefs` (`apps/desktop/src/daemon/pull-request-find.ts:44-52`, `:93-103`, `:116`) and of `sendHead` (`apps/desktop/src/daemon/pull-request-send.ts:85-92`). The searches are a sample, since a statement in other words escapes them. The fix pass owes each place in the code, the tests, the two documents and the changelog. The orchestrator owes the frame's places by a correction row: S4, G4's list, the `to:` lines at `frame/design.md:102`, `:112`, `:123` and `:129`, and the `chosen` row's cost at `frame/plan.md:17`.

The fix, in `apps/desktop/src/daemon/pull-request-find.ts` and its three callers. The precondition is a base as `repositories.ts#StoredWorkItem.baseBranch` holds it, a local branch's name or `<remote>/<branch>`, each a revision git reads in the clone. A base that is null, or that git cannot read, reads as not held, and the upstream is then not taken.

```ts
// BranchRefs gains the branches whose creation commit the work item's base holds.
export interface BranchRefs {
  remotes: readonly string[];
  lines: readonly string[];
  cutFrom: ReadonlyMap<string, string>;
  cutInBase: ReadonlySet<string>; // NAME NOT IN TREE
}

// In upstreamOf, in place of the line that sets isCut: an upstream of another name is taken only where the reflog names a start point that is not the upstream and the branch was cut at a commit its base holds.
const isCut = upstream !== branch && (cut === undefined || !refs.cutInBase.has(branch) || [`${remote}/${upstream}`, `remotes/${remote}/${upstream}`, `refs/remotes/${remote}/${upstream}`, upstream, `refs/heads/${upstream}`].includes(cut));

// branchRefs takes each branch with its work item's base.
export async function branchRefs(folder: string, items: readonly { branch: string; base: string | null }[]): Promise<BranchRefs> {
  // ... `remotes`, `lines` and `named` as now, over items.map(({ branch }) => branch) ...
  // The oldest entry as `<commit> <words>`: the commit the branch was cut at, then git's words.
  const oldest = await Promise.all(named.map(async (branch) => (await git(folder, ["reflog", "show", "--format=%H %gs", `refs/heads/${branch}`, "--"], BRANCH_OUTPUT_BYTES)).split("\n").filter((line) => line !== "").at(-1) ?? ""));
  // `cutFrom` as now, from the text after the first space of each entry.
  // A branch cut at a commit its base holds carries beyond the base only what was made on it or merged into it. A branch cut from a shared branch that carries others' work beyond the base, as `git switch -c` under `branch.autoSetupMerge=inherit` cuts one with `HEAD` named, does not. Any exit but 0 reads as not held, a base git cannot read among them.
  const held = await Promise.all(named.map(async (branch, index) => {
    const base = items.find((item) => item.branch === branch)?.base ?? null;
    const at = (oldest[index] ?? "").split(" ")[0] ?? "";
    return base !== null && at !== "" && !(await gitIn(folder, ["merge-base", "--is-ancestor", at, base])).failed;
  }));
  const cutInBase = new Set(named.filter((_, index) => held[index]));
  return { remotes, lines, cutFrom, cutInBase };
}

// The callers pass each branch with its base:
// pull-request-find.ts:227, the look: this.uses.refs(folder, held.map(({ item }) => ({ branch: item.branch ?? "", base: item.baseBranch })))
// daemon-pull-request.ts:536, the rewrite: branchRefs(repository.folder, [{ branch, base: item.baseBranch }])
// pull-request-send.ts:147, the send: branchRefs(worktree, [{ branch, base }])
```

`gitIn` stands in `apps/desktop/src/daemon/worktree-git.ts` and reports a non-zero exit as `failed`. `FindUses.refs` and the `refs` of the cases in `apps/desktop/test/pull-request-find.test.ts` take the new argument and the new field. The docstring of `branchRefs` adds one call of git for each branch read for its reflog. The case at `apps/desktop/test/pull-request-find.test.ts:96`, which takes the upstream for a start point of `HEAD`, takes it only where `cutInBase` holds the branch. A new case there gives null from `pushedAs` and the local name from `pushedTo` where the start point is `HEAD` and `cutInBase` does not hold the branch. A case of `apps/desktop/test/pull-request-send-head.test.ts` builds the probe's world with `release` pushed one commit past `main`, at a commit the cleared branch holds, and the branch cut from a local `release` under `-c branch.autoSetupMerge=inherit` and reset to the cleared head. It reads that the remote's `release` stays where it stood, and that `gh` lists and opens under the local name. That case shows red against the code at this target. The case at `:98`, a branch cut at `main` and pushed with `--set-upstream` under another name, stays green.

S4 of `frame/design.md`, corrected, for the orchestrator's correction row. Its sentence on the start point gains one condition: "and the commit that entry stands at is one the work item's base holds (`git merge-base --is-ancestor`), so a branch cut from a shared branch that carries work beyond the base, as one cut under git's `branch.autoSetupMerge=inherit` from a local branch that tracks it, is not taken, whatever start point the entry names". The English push `to:` line's condition "is not the branch the local branch was cut from as the oldest entry of its reflog names it, which must stand" becomes "is not the branch the local branch was cut from as the oldest entry of its reflog names it, which must stand at a commit the work item's base holds". The Korean one's "로컬 브랜치 reflog의 가장 오래된 항목이 있고 그 항목이 이 브랜치를 잘라 온 브랜치로 가리키지 않으며" becomes "로컬 브랜치 reflog의 가장 오래된 항목이 있고, 그 항목이 이 브랜치를 잘라 온 브랜치로 가리키지 않으며, 그 항목의 커밋이 작업의 base에 들어 있으며". The look's sentences take the same condition, with finding 2's words.

### 2. The look's sentence in `## Rule changes` and in both editions of `docs/architecture.md` says a branch whose reflog names no start point is looked for by its upstream, which the code does not do

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797573803-a-second-pull-request-under-another-branch-name/frame/design.md:123`, `agentory/threads/1797573803-a-second-pull-request-under-another-branch-name/frame/design.md:129`, `docs/architecture.md:444`, `docs/architecture.ko.md:444`
evidence: executed `git grep -n -F "nor the branch it was cut from" -- docs apps agentory/threads/1797573803-a-second-pull-request-under-another-branch-name/frame agentory/threads/1797573803-a-second-pull-request-under-another-branch-name/changelog.md` and `git grep -n -F "잘라 온 브랜치도" -- docs agentory/threads/1797573803-a-second-pull-request-under-another-branch-name/frame` at the target; read `apps/desktop/src/daemon/pull-request-find.ts:110-113`, `apps/desktop/test/pull-request-find.test.ts:102-105`
regression: round-2#1
```

Why it matters: the look's sentence says a work item is looked for where "its upstream is a remote's branch that is neither the work item's base nor the branch it was cut from, as the oldest entry of its reflog names it". A branch whose reflog git pruned or never wrote has no entry, so the sentence names no branch it was cut from, and its upstream passes. The code refuses such an upstream: `upstreamOf` reads a missing start point as cut (`cut === undefined`, `apps/desktop/src/daemon/pull-request-find.ts:112`). The case at `apps/desktop/test/pull-request-find.test.ts:102` holds that `pushedAs` gives null there. The push's sentence beside it, in the same paragraph, says "which must stand". A person reading the look's sentence expects Owlery to find their pull request on a branch whose creation entry has expired, as `gc.reflogExpire` drops it after 90 days by default. A later framer takes the policy document as the rule. The Korean sentence says the same.

Round 2's finding 1 proposed the look's sentence at a time when a missing entry left the upstream read as before. The orchestrator's correction of S4 narrowed that case, so that a missing entry is not taken (`frame/plan.md:57`). The orchestrator then wrote the look's operation from the proposal and added only "as the oldest entry of its reflog names it". The fix pass wrote it into both documents in `911bc6534`. The searches printed `frame/design.md:123` and `:129` and the two documents' line 444, and no other place. They are a sample. The fix pass corrects the two documents, and the orchestrator corrects the two `to:` lines by a correction row. Where finding 1's fix rewrites the same sentences, it keeps this condition.

```markdown
  to: so that its upstream is a remote's branch that is not the work item's base and that the oldest entry of its reflog, which must stand, does not name as the branch it was cut from
```

```markdown
  to: upstream이 작업의 base가 아니고, 반드시 있어야 하는 reflog의 가장 오래된 항목이 잘라 온 브랜치로 가리키지도 않는 리모트의 브랜치이거나
```

## Confirmations

What matched: whether the change still does what the issue asks for the case the issue names. A branch cut at its base and pushed with `--set-upstream` under another name, whose one pull request of this repository is open there, takes the cleared head on that branch. The pull request is tied and edited, and the upstream keeps the remote's name (read at `apps/desktop/test/pull-request-send-head.test.ts:98-107`). The look and the watch's rewrite reach the same pull request through `branchRefs`, since the case at `apps/desktop/test/daemon-pull-request.test.ts:897` failed when the round broke that seam (executed, `## Probes`).

What matched: whether the tests protect the change. The fix diff's seam is what `branchRefs` returns, read by the send (`pushName`), the look (`FindUses.refs`) and the watch's rewrite (`followHead`). The fix pass's mutation run, read as a claim, broke `branchRefs` and `upstreamOf` under `apps/desktop/test/pull-request-find.test.ts` and `apps/desktop/test/pull-request-send-head.test.ts`. That run did not cover the daemon's side. The round broke it there, by giving `branchRefs` an empty `cutFrom`. The case of the rewrite at `apps/desktop/test/daemon-pull-request.test.ts:897` failed, and the round restored the line after the run.

What matched: the merge's resolution of `docs/architecture.md` and `docs/architecture.ko.md`, read as the opening paragraph states.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` still holds the watch's subject of a work item's pull request. The work item grows it from 870 to 874 lines with the docstring of `runPullRequest`, which states where the stage pushes, and one clause of the stage's failures. It adds no logic.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3` named only `apps/desktop/src/daemon/daemon-pull-request.ts`, which the `One subject:` line above answers. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` printed no line, so no case of the change is a candidate to judge.

A branch a person cuts from their own pull request's branch under another local name tracks that branch, and its reflog names the branch, so the stage pushes it under its own name and opens a second pull request. The look agrees and adopts none. Nothing git holds tells that branch from one cut from the release branch, which round 2's finding 1 showed, so the issue leaves the choice open. S4 and the correction row at `frame/plan.md:57` take the narrowing, and the round opens no finding on it.

## Nits

| What differs | Location |
|---|---|
| The paragraph says none of the release's other items "changes a file or a rule this work changes". #1475 changed the paragraph of `docs/architecture.md` and `docs/architecture.ko.md` that this work changes, and the merge `89c1a0db0` resolved a conflict there. | `agentory/threads/1797573803-a-second-pull-request-under-another-branch-name/frame/plan.md` *Overlap with the release* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate: the suite, the lint and the typecheck at the target. The round ran one test file against a break and two probes. No record labels a broad run at the target as passed, so the suite stands `unverified`. | `agentory/config.json` `Broad gate` | the orchestrator, by its broad run after the rounds |
| The *Done when* run on the real path, with a probe pull request on GitHub, which the `gaps.md` row names | `agentory/threads/1797573803-a-second-pull-request-under-another-branch-name/gaps.md` `## Not verified` | the orchestrator |
| Whether a delegated merge would merge the shared branch's pull request that the look adopts in finding 1's case, once the stage has sent a cleared head to it. The round did not run `mergeOwed` on that pull request. | `apps/desktop/src/daemon/chain/pull-request.ts#mergeOwed` | the fix pass of finding 1, whose fix keeps the look from adopting that pull request |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_1473_r3.test.ts` in `<root>/apps/desktop`. The probe file, deleted after the run, built the cleared world of `apps/desktop/test/pull-request-send-head.test.ts` with a bare remote holding `main` and `release` at the base commit. It cut the branch again with `git -c branch.autoSetupMerge=inherit switch -c <branch>` from a local `release` that tracks `origin/release`, reset it to the cleared head, and had the stand-in for `gh` list #9 for every list. It read `branchRefs` and `pushedAs` with the base `main`, then called `sendHead` with `baseBranch: "main"`. | 1 case passed. `cutFrom` read `HEAD` and `pushedAs` gave `release`. `sendHead` returned with no error. The remote held `main` at the base commit and `release` at the cleared head. The stand-in recorded `pr list --head release`, `pr edit https://github.com/owner/project/pull/9 --body-file` and `pr view`. The upstream read `refs/heads/release`. Finding 1. |
| `node scripts/test-in-electron.mjs test/test_tmp_1473_r2.test.ts` in `<root>/apps/desktop`: round 2's probe, written again from its row of round 2's `## Probes` and deleted after the run. The branch's upstream was set to `origin/release` by configuration, with `release` at `main`, and the stand-in listed #9 for every list. | 1 case passed. `cutFrom` read `HEAD`, `pushedAs` gave `release` and `belonging` gave #9. The remote held `release` at the cleared head, and the stand-in recorded `pr list --head release`, `pr edit` of #9 and `pr view`. The world is the same as a person's `git push --set-upstream origin <branch>:release`. The close's own case at `apps/desktop/test/pull-request-send-head.test.ts:138` cuts the branch from `origin/release` instead. Finding 1 names this world as a limit of its fix. |
| `node scripts/test-in-electron.mjs test/daemon-pull-request.test.ts -t "under the name the remote holds the branch under"` in `<root>/apps/desktop`, with the return of `branchRefs` at `apps/desktop/src/daemon/pull-request-find.ts:131` changed through the `Edit` tool to give an empty `cutFrom`, restored after the run | Exit 1: 1 failed, 41 skipped. The case at `test/daemon-pull-request.test.ts:897` timed out at `:909`, waiting for the look's `gh pr view`. |
| In `<scratch>/gitfacts`, a clone of a bare remote holding `main` and `release`, under git 2.54.0: from a local `release` that tracks `origin/release`, `git -c branch.autoSetupMerge=inherit switch -c L1`, `git -c branch.autoSetupMerge=inherit worktree add -b L2 <folder>`, `git -c branch.autoSetupMerge=inherit checkout -b L3` and `git switch -c L4 --track=inherit`, each read with `git for-each-ref --format='%(upstream:remotename) %(upstream:remoteref)'` and the last line of `git reflog show --format=%gs` | Each of the four read `origin refs/heads/release` and `branch: Created from HEAD`. Finding 1. |
| In the same clone, after one commit on `release` pushed past `main`: `git -c branch.autoSetupMerge=inherit switch -c S1` from `release`; and `git switch -c O1` from a detached `main`, one commit, `git push origin O1:person-named` and `git branch -u origin/person-named`; then `git merge-base --is-ancestor <creation commit> main` for each, the creation commit read from the last line of `git reflog show --format=%H`, and once with a base that does not stand | Exit 1 for `S1`, exit 0 for `O1`, and exit 128 with "Not a valid object name" for the missing base. Finding 1. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3` at `<root>` | Exit 0. It named `apps/desktop/src/daemon/daemon-pull-request.ts`: 874 lines, past the guide of 800, against 870 at the merge base. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` at `<root>` | Exit 0, no line printed. |
