# Review round 4: 1797573803-a-second-pull-request-under-another-branch-name

```iadd
target: 0b6401a1b, fixes 89c1a0db0..0b6401a1b
```

This round is a verifying round. Its range holds the record of round 3 (`99abcce7e`), the orchestrator's correction of the frame (`d2769e307`), the judgment row on round 3's `should` (`d0f3c6732`), the fix pass (`9ea60544b`, `dd1502827`, `d503d5def` and `c40edadac`), the close of round 3 (`97d8bd9b9`), the correction row on the order and cost of the records read (`56450fc73`) and a merge of the release branch (`0b6401a1b`). The round reviewed the branch's own commits as `git log --no-merges -p 89c1a0db0..0b6401a1b ^origin/release/v0.10.3` prints them. The merge had no conflict: `git merge-tree --write-tree` of its two parents gives the merge's own tree, and `git show` of the merge prints no resolved hunk. The round carried from rounds 2 and 3 the coordinates of `sendHead`, `pushName`, `pushedAs`, `pushedTo`, `upstreamOf` and `branchRefs`, the world of `apps/desktop/test/pull-request-send-head.test.ts` its probes are built on, and round 3's git facts about `branch.autoSetupMerge=inherit` (the upstream it copies and the `branch: Created from HEAD` entry). It re-derived each verdict at the target. `<root>` below is the worktree of the branch under review.

The chain: round 1's finding 1, round 2's finding 1 and round 3's finding 1 form one chain. This round's finding 1 stands in two units that round 3's finding 1 named, and the fix pass of that finding made its defect, so it is the fourth finding of that chain. It is a `should`, so under `CLAUDE.md` *Review* the orchestrator defers it to an issue.

## Findings

### 1. No case holds the base that the look and the watch's rewrite hand `branchRefs`, so a break that drops it leaves every case green, though the base is what picks the remote that the records proof compares with

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/pull-request-find.ts:251`, `apps/desktop/src/daemon/daemon-pull-request.ts:537`, `apps/desktop/test/pull-request-find.test.ts`, `apps/desktop/test/daemon-pull-request.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/pull-request-find.test.ts test/daemon-pull-request.test.ts` in `<root>/apps/desktop` with the look's hand-over at `apps/desktop/src/daemon/pull-request-find.ts:251` changed to give `baseBranch: null`, and `node scripts/test-in-electron.mjs test/daemon-pull-request.test.ts` with the rewrite's hand-over at `apps/desktop/src/daemon/daemon-pull-request.ts:537` changed the same way, each restored after its run (`## Probes`); read `apps/desktop/src/daemon/pull-request-find.ts:138-156`, `apps/desktop/src/daemon/github.ts:275-287`, `apps/desktop/test/pull-request-find.test.ts:147-158`, `apps/desktop/test/pull-request-send-head.test.ts:146-157`
regression: round-3#1
recurs: round-3#1
```

Why it matters: the units are `PullRequestFind.lookIn` in `apps/desktop/src/daemon/pull-request-find.ts` and `PullRequestSubject.followHead` in `apps/desktop/src/daemon/daemon-pull-request.ts`. Round 3's finding 1 named both, at `pull-request-find.ts:227` and `daemon-pull-request.ts:536` of its target. Since `dd1502827`, each hands `branchRefs` the stored work item whole, and `branchRefs` passes its `baseBranch` to `pushTarget`. `pushTarget` names the remote the daemon pushes to, and an upstream of another name is taken only where that remote is the upstream's (`pull-request-find.ts:153`). So the base decides the look and the rewrite in a clone of several remotes. In a clone whose remotes are `upstream` and `fork`, with the base `upstream/main`, `pushTarget` gives `upstream`. Dropped, the base gives no remote, since `pushTarget` throws where no remote is named `origin` (`github.ts:286`). The look then reads a branch that the person pushed under another name to `upstream` as never pushed. The rewrite lists by the local name. With a single remote, `pushTarget` gives that remote whatever the base (`github.ts:282`), and so a break of the base is invisible in every case world the two files build. Both breaks stayed green: 62 cases of `pull-request-find.test.ts` and `daemon-pull-request.test.ts` under the look's break, and 42 of `daemon-pull-request.test.ts` under the rewrite's. The look's cases stub `refs` and note only each item's branch (`pull-request-find.test.ts:153`). The send-head case at `pull-request-send-head.test.ts:146` reads `branchRefs` with a base among several remotes, but it calls `branchRefs` directly and not through the look or the rewrite.

The frame's S4 says that the look and the watch's rewrite read the same upstream with the same proof, and G4 lists the case of an upstream on another remote than the push remote. The correction row at `frame/plan.md:64` says that the push remote follows the records read. The fix pass handed the look and the rewrite the stored item, and the close of round 3's finding 1 says that `daemon-pull-request.test.ts` holds that hand-over "red with the worktree handed as empty, for each". So the case holds the worktree half of the hand-over and not the base half, which the fix pass added in the same commits. That is the path the close's own list lacks.

The look's half goes in `apps/desktop/test/pull-request-find.test.ts`, whose stub of `refs` can note what it is handed:

```ts
// In `look`, the stub notes each item as `branchRefs` is handed it.
const look = (items: Held[], given: { pushed?: readonly string[]; refs?: BranchRefs; listed?: string; listFails?: boolean; restMs?: number } = {}) => {
  const asked: string[] = [];
  const handed: { branch: string; baseBranch: string | null; worktree: string }[] = []; // NAME NOT IN TREE: a new list the stub fills
  const uses: FindUses = {
    // ...
    refs: (folder, items) => (handed.push(...items.map(({ branch, baseBranch, worktree }) => ({ branch, baseBranch, worktree }))), asked.push(`refs ${folder} ${items.map(({ branch }) => branch).join(" ")}`), Promise.resolve(given.refs ?? pushed(given.pushed ?? []))),
    // ...
  };
  return { find: new PullRequestFind(uses), asked, handed };
};

it("hands `branchRefs` each work item's base and worktree as the store holds them, so the records proof compares the upstream's remote with the remote the base names (#1473, round 4)", async () => {
  const { find, handed } = look([held(1, { baseBranch: "upstream/main", worktree: "/worktrees/one" })]);
  await find.look();
  expect(handed).toEqual([{ branch: "owlery/1", baseBranch: "upstream/main", worktree: "/worktrees/one" }]);
});
```

The rewrite's half needs a case in `apps/desktop/test/daemon-pull-request.test.ts`. Its world has two remotes, none named `origin`, and a stored base that names one of them. The person pushes the branch, records and all, under another name to that remote. The case reads that the rewrite lists under that name. The file stands at 920 lines, past the guide of 800, so the fix pass may place the case where `scripts/file-sizes.mjs` allows it.

```iadd
verdict: deferred #1533
answer: The finding stands at the fourth of its chain (round-1#1 to round-4#1), so under CLAUDE.md Review the fix passes from round 3 take the open must findings alone; #1533 carries both cases the round wrote, each shown red with the base set to null.
```

## Confirmations

```iadd
confirms: round-3#1
```
What holds: the round ran round 3's probe again, written from its row of `## Probes`. The probe cut the branch with `git -c branch.autoSetupMerge=inherit switch -c` from a local `release` that tracks `origin/release`. `pushedAs` gave null, `sendHead` pushed to the local name, the remote's `release` stayed at the base commit, and `gh` was asked `pr list`, `pr create` and `pr view` under the local name (executed, `## Probes`). Round 2's world, an upstream set to `origin/release` by configuration, gave the same. The records read is what refuses both: with it forced true, both probes and four cases of `apps/desktop/test/pull-request-send-head.test.ts` failed, the probes with `pushedAs` reading `release` and #9 edited. The push remote's check is held too: with it forced true, the fork part of the case at `pull-request-send-head.test.ts:114` and the case at `:146` failed. `git grep -n -E "reflog|cutFrom|Created from" -- apps/desktop/src apps/desktop/test` printed no line of this work's subject, as `## Removes` asks. The class lists of the close were read against the fix diff. The item "a start point of `HEAD` or of any other name, taken", which the close calls dropped, is now taken where the upstream's branch holds the records, as the case at `pull-request-send-head.test.ts:103` shows. It is no longer taken where the branch was pushed before its records, as the probe's fourth world showed, and as S4 and *Operational impact* state. One path into `branchRefs` that the close's list does not hold by a case is finding 1.

```iadd
confirms: round-3#2
```
What holds: the finding's two searches, `git grep -n -F "nor the branch it was cut from"` and `git grep -n -F "잘라 온 브랜치도"` over the paths it names, printed nothing at the target. The look's sentence at `docs/architecture.md:444` and `docs/architecture.ko.md:444` names no reflog. It says what `upstreamOf` and `branchRefs` decide, and each `to:` line of `## Rule changes` stands once in its document (executed: `grep -c -F` of each `to:` line).

What matched: whether the change does what the issue asks, for the branch the issue names, pushed under another name after the work item's records were on it. The case at `apps/desktop/test/pull-request-send-head.test.ts:103` pushes to that name, ties #4 and keeps the upstream (read). The case at `apps/desktop/test/daemon-pull-request.test.ts:897` pushes `HEAD` with its records under another name, and the look and the rewrite reach the pull request there (read). The records read is the guard that decides it, since the break of it failed the cases above (executed).

What matched: the merge of the release branch. It brought #1480's and #1474's commits, among others, and none of them touches `pull-request-find.ts`, `pull-request-send.ts`, `github.ts#pushTarget`, `decision-record.ts#workItemDirectory` or `records-place.ts#rootOf`. Each `from:` of `## Rule changes` still stands once in its document at the release branch's tip `11e63369b` (executed: `grep -c -F`), so the settle still finds each.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` still holds the watch's subject of a work item's pull request. The work item grows it from 870 to 875 lines with the docstring of `runPullRequest` and the stored item handed to `branchRefs`, and adds no logic of another subject.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` printed no line, so no case of the change is a candidate to judge.

The round tried a world in which another branch holds this work item's `routing.md`. The branch was cut from a person's branch `P`, and the person merged it back into `P` with a merge commit and pushed `P`, whose one pull request stands open. The look adopts `P`'s pull request, and the send lists `P` and pushes to it. GitHub refuses the push as a non-fast-forward, and the stage stops with git's line (executed, `## Probes`). S4 names this world ("A remote branch other than the base that merged the work item's branch holds its records and passes this proof"), and S7 names the refusal. The push sentence's clause "which a branch the work item's branch was cut from does not hold" is false of that branch once it merged the work item's. The round opens nothing on the clause, since no reader that acts on it does anything wrong: the push is refused, and where the person fast-forwarded `P` to the branch, `P` holds what the inspection read.

## Nits

| What differs | Location |
|---|---|
| The paragraph says that none of the release's other items "changes a file or a rule this work changes". #1480, merged as #1531 and brought in by the merge `0b6401a1b`, changed `docs/architecture.md` and `docs/architecture.ko.md`, which this work changes. | `agentory/threads/1797573803-a-second-pull-request-under-another-branch-name/frame/plan.md` *Overlap with the release* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate: the suite, the lint and the typecheck at the target. The round ran three test files against breaks and one probe file. No record labels a broad run at the target as passed, so the suite stands `unverified`. | `agentory/config.json` `Broad gate` | the orchestrator, by its broad run after the rounds |
| The *Done when* run on the real path, with a probe pull request on GitHub, which the `gaps.md` row names | `agentory/threads/1797573803-a-second-pull-request-under-another-branch-name/gaps.md` `## Not verified` | the orchestrator |
| Whether the issue accepts the narrowing the frame took. A branch pushed under another name before the work item's records were committed on it still gets the second pull request the issue names. This is a work item made with no issue whose branch was pushed before its chain started. The probe's fourth world showed it. The look also no longer finds a pull request under another name for a work item with no records, as on the direct route, which it found at `d0c815568`. S4, S8 and *Operational impact* name both as the cost of a proof that never moves a shared branch. The issue asks for the name the remote holds the branch under, and does not say which worlds may keep the symptom. | `agentory/threads/1797573803-a-second-pull-request-under-another-branch-name/frame/design.md` S4 and S8, `agentory/threads/1797573803-a-second-pull-request-under-another-branch-name/frame/plan.md` *Operational impact* | the orchestrator, which may keep the narrowing and file the remaining world as an issue |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_1473_r4.test.ts` in `<root>/apps/desktop`. The probe file, deleted after the run, built the cleared world of `apps/desktop/test/pull-request-send-head.test.ts` and, in each of four worlds, read `pushedAs` through `branchRefs` with the base `main` and then called `sendHead`, with the stand-in for `gh` listing the pull request given only for the branch named. The worlds: round 3's (`git -c branch.autoSetupMerge=inherit switch -c` from a local `release` tracking `origin/release` at the base commit, #9 on `release`); round 2's (upstream set to `origin/release` by configuration, #9 on `release`); a branch `P` at the branch's first commit, with the branch's upstream set to it and `P` then pushed as a merge commit of `P` and the branch's commit before its inspection, #7 on `P`; and a branch pushed under `person-named` at its first commit, before the commit that declares its routing, #4 on `person-named`. It also printed the branch's log. | 5 cases passed. Round 3's and round 2's worlds: `pushedAs` null, `sendHead` sent, the remote held `release` at the base commit, and `gh` was asked `pr list --head feat/greet`, `pr create --head feat/greet` and `pr view`. The world of `P`: `pushedAs` gave `P`, and `sendHead` failed with "git push to origin failed: ! [rejected] ... -> P (non-fast-forward)" after `pr list --head P`. The early push: `pushedAs` null, and `sendHead` pushed and opened under `feat/greet`, leaving `person-named` where it stood. The log showed `feat: greet` committed before `chore: declare the work item's routing`. |
| `node scripts/test-in-electron.mjs test/pull-request-send-head.test.ts test/test_tmp_1473_r4.test.ts` in `<root>/apps/desktop`, with `if (record.failed) return false;` at `apps/desktop/src/daemon/pull-request-find.ts:152` changed through the `Edit` tool to never return, restored after the run | Exit 1: 6 failed, 12 passed. The cases at `pull-request-send-head.test.ts:161` (round 2's world), `:177` (the `inherit` world), `:198` (an early push, a pruned remote-tracking branch, two directories) and `:224` (a records read that fails) failed. Round 3's and round 2's probes failed with `pushedAs` reading `release` and #9 edited. |
| `node scripts/test-in-electron.mjs test/pull-request-send-head.test.ts` in `<root>/apps/desktop`, with the compare with `pushTarget`'s remote at `apps/desktop/src/daemon/pull-request-find.ts:153` changed through the `Edit` tool to hold always, restored after the run | Exit 1: 2 failed, 11 passed. The case at `:114` failed at its fork part, and the case at `:146` failed with `pushedAs` reading `person-named` for the base `main`. |
| `node scripts/test-in-electron.mjs test/pull-request-find.test.ts test/daemon-pull-request.test.ts` in `<root>/apps/desktop`, with the look's hand-over at `apps/desktop/src/daemon/pull-request-find.ts:251` changed through the `Edit` tool to give `baseBranch: null`, restored after the run | Exit 0: 62 passed. Finding 1. |
| `node scripts/test-in-electron.mjs test/daemon-pull-request.test.ts` in `<root>/apps/desktop`, with the rewrite's hand-over at `apps/desktop/src/daemon/daemon-pull-request.ts:537` changed through the `Edit` tool to give `baseBranch: null`, restored after the run | Exit 0: 42 passed. Finding 1. |
| At `<root>`: `git grep -n -F "nor the branch it was cut from"`, `git grep -n -F "잘라 온 브랜치도"`, `git grep -n -F "cut from"` and `git grep -n -F "잘라 온"` over the paths round 3's findings name, and `git grep -n -E "reflog\|cutFrom\|Created from" -- apps/desktop/src apps/desktop/test` | The first two printed nothing. The third printed the sentences of the records proof in `pull-request-find.ts` and `pull-request-send.ts`, line 444 and line 504 of `docs/architecture.md`, frame lines and `changelog.md:5` and `:6`, and lines of other subjects. The last printed the release's `cutFrom`, the reflog reads of `worktree-bases.ts`, `worktrees.ts` and `worktree-archive.test.ts`, and the `inherit` case's own read at `pull-request-send-head.test.ts:189`. |
| At `<root>`: `grep -c -F` of each `from:` of `## Rule changes` over its document at `origin/release/v0.10.3`, and of each `to:` over its document at the target | Each printed 1. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3` at `<root>` | Exit 0. It named `apps/desktop/src/daemon/daemon-pull-request.ts`: 875 lines, past the guide of 800, against 870 at the merge base. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` at `<root>` | Exit 0, no line printed. |
