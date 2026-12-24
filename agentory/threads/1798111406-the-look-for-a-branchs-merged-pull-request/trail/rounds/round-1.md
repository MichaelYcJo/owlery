# Review round 1: 1798111406-the-look-for-a-branchs-merged-pull-request

```aicd
target: e5069d150 against origin/release/next
```

## Findings

### 1. A build that waits for an archived work item keeps waiting, and says that work has no merged pull request, where the person deleted its local branch after the merge

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/merged-of-branch.ts:217`, `docs/architecture.md:592`, `docs/architecture.ko.md:592`
evidence: executed `node scripts/test-in-electron.mjs test/daemon-prerequisites.test.ts -t "between two looks"` with the edit of `## Probes` row 1; executed `git grep -n -F "open or merged" -- docs apps/desktop/src` and `git grep -n -F "PR이나 머지된" -- docs`; read `apps/desktop/src/daemon/pull-request-find.ts:119`, `apps/desktop/src/daemon/prerequisite-hold.ts:83`
```

Why it matters: an archived work item with its folder removed leaves its local branch behind, and a person who merged its pull request by hand deletes that branch as part of tidying up. The clone still holds the remote-tracking branch until a fetch prunes it, so `pushedAs` gives the branch's name and the look lists the merged pull requests at each turn. `mergedInRepository` then reads the head from the local branch alone (`branchHead`, line 217), gets null, and passes over the pull request that bears the name (line 218).

The probe shows what the person gets. The waiting chain stays at rest with "The build waits for the work it is built after: #7 (First work) was archived without a merged pull request.", while the look keeps listing the open and the merged pull requests, #7 among them. The sentence is false, no log line says why nothing was stored, and the build does not start. The person's way on is a commit that changes the `build-after:` block, which the sentence does not name.

An open pull request of the same work item is found, because that part of the look needs no local head. The sentence this change wrote into `docs/architecture.md`, "the daemon looks for one of its branch, open or merged, as it does for a work item that is not archived, unless another work item of the repository holds a branch of that name", names one exception and not this one, and the Korean edition says the same. The frame's *Scope* lists what the look misses under *Out* and does not list this case.

The first search prints other uses of the words beside line 592, which speak of other subjects; the second prints the Korean line. Both search the words alone, so a statement in other words escapes them.

The fix takes the remote-tracking branch as the head where the local branch is gone. A stranger can push a branch of the same name once the local one is gone, so the pull request then counts only by the work item's record, as one of a pruned upstream's name does.

```text
In merged-of-branch.ts#mergedInRepository, where branchHead(cli.cwd, branch)
gives null, read the head from the remote-tracking branch that made pushedAs
give the name (refs/remotes/<remote>/<name>), and hand ownMerged the work
item's directory for that pull request in place of null, so one of its
commits past the start has to hold the work item's routing.md. Where the
directory is not known, or no remote-tracking branch stands, tell nothing.

LookedBranch gives neither the remote nor the directory for an unpruned name
today, so PullRequestFind.lookMerged has to pass both. The remote-tracking
branch is the clone's own ref, so no further call of gh is made.

Bring up to date: the doc comment of mergedInRepository ("A branch the clone
holds no more has no head to tell by, so nothing is read for it"), and the
case "tells nothing with no read for a branch the clone holds no more" of
apps/desktop/test/merged-of-branch.test.ts. Add a case where the local branch
is gone and the remote-tracking one stands, and one where a stranger's branch
of that name, with no routing.md of the work item, merged.

If the fix is not made in this run, both editions of docs/architecture.md
name the exception beside "unless another work item of the repository holds a
branch of that name": a merged one is not found once the clone holds the
local branch no more.
```

```aicd
verdict: fixed e1b8b57d3
answer: Where the clone holds the local branch no more, the look takes the head from the remote-tracking branch of its name on the remote the daemon pushes to, and counts a pull request only by the work item's `routing.md` in its commits. The paste-ready fix has the remote handed over by `PullRequestFind.lookMerged`; the build hands over the directory alone and takes the remote from `github.ts#pushTarget`, which the look already asks, since `gh` lists that remote's pull requests and `pushedAs` also takes a branch of another remote. Nothing is told where the clone holds no such remote-tracking branch, as after a fetch that prunes, or the work item's directory is not known; line 502 of both editions of `docs/architecture.md` names these states, and line 592 stands, since it says the look goes as for a work item that is not archived. The cases: `apps/desktop/test/daemon-prerequisites.test.ts` has the archive remove the folder and the person delete the local branch, `apps/desktop/test/merged-of-branch.test.ts` holds the branch that is gone, another person's branch of the name and the states that tell nothing, and `apps/desktop/test/pull-request-find.test.ts` holds the directory handed over. One mutant survived, the remote's name fixed as `origin`; the case of the branch that is gone turns it red since 6660819b1, by a remote of another name. The two searches of the finding print the same places after the fix: line 592 of both editions stands as said, the header of `apps/desktop/src/daemon/pull-request-find.ts` stands, since it says where what the look found for an archived work item is stored, and each other place of the first speaks of another subject.
location: `apps/desktop/src/daemon/merged-of-branch.ts`, `apps/desktop/src/daemon/pull-request-find.ts`, `docs/architecture.md:502`, `docs/architecture.ko.md:502`
```

## Confirmations

What matched: whether the change does what the issues ask. The look stores a merge made between two looks (`apps/desktop/src/daemon/pull-request-find.ts:379`), a branch that holds the first part's merge stays looked for (`apps/desktop/src/daemon/merged-of-branch.ts:151`), a pruned upstream's name is asked for before a create (`apps/desktop/src/daemon/pull-request-find.ts:213`), and a merge into another base keeps no pull request from opening (`apps/desktop/src/daemon/merged-of-branch.ts:140`). The round read these with their cases.

What matched: whether what worked before still works. The open pull requests are listed and adopted as before, and come before a merged one (`apps/desktop/src/daemon/pull-request-find.ts:288`). The push goes to the same branch, and no open pull request is adopted under a pruned name.

What matched: whether the tests protect the change. The build's records name a break for the wiring between the look, the test, the two stores and the sending. The round broke the one hand-over they leave out, the names the sending gives the question before a create, and names the result in `## Probes`.

What matched: a pull request that is not the work item's is not taken for its merge. A fork's is left out by `isCrossRepository`. A name used twice is told by the time of the merge and by a commit the head holds past the start. A branch cut again from the base holds none of the earlier commits, or holds the merge with them. One into another base is passed over, and nothing acts on it.

What matched: the cost on GitHub. The list of the 100 newest merged pull requests costs 1 point of an hour's 5000, and one pull request's commits cost 1. A look makes one list more for a repository, whatever the count of its work items, and one read for each passed-over pull request that bears a looked-for name. That is 12 points an hour more for a repository, and 12 for each such pull request.

What matched: the other writers. `stands` is asked before and after the read that is stored (`apps/desktop/src/daemon/pull-request-find.ts:389`, `apps/desktop/src/daemon/merged-meanwhile.ts:209`). A press that stored another pull request, a chain that started, an archive and a delete each keep the merge out. A rename during the look leaves no branch of the old name to read, so nothing is stored until the next look.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` still holds the pull request's stage, watch and wiring; the change adds one import there and wires the look's two new calls in place, and the look and the test of a merge stand in their own modules.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so no case is left to judge by it.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck over the merged tree | `agentory/threads/1798111406-the-look-for-a-branchs-merged-pull-request/gaps.md` | the broad run |

## Probes

`<scratch>` is the round's scratch directory, and each command ran in `apps/desktop` of a clone there at the target.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/daemon-prerequisites.test.ts -t "between two looks"`, with the case of #1943 edited: the archive removes the folder, `git worktree prune` and `git branch -D <branch>` run before `gh` lists the merged pull request, and the case prints the waiting chain after 4 s | The chain rests with "#7 (First work) was archived without a merged pull request.", the archived work item stores its closed pull request, the calls of `gh` are the two lists again and again with no `pr view`, and the wait for the build ends at its limit of 30 s |
| `gh api graphql` with `rateLimit{cost}`, for the 100 newest merged pull requests of this repository with the fields of `NEWEST_MERGED_ARGS`, and for one pull request with its first 100 commits | cost 1 each, of a limit of 5000 |
| `node scripts/test-in-electron.mjs test/pull-request-send-head.test.ts test/chain-merged-by-hand.test.ts`, with `names: [...new Set([sentTo, upstream])]` of `src/daemon/pull-request-send.ts#sendHead` broken to `names: [sentTo]` | 2 failed and 34 passed: "asks before a create, and before no tie, with the head and the branch pushed to" of the first file, and "finds the merged pull request of the branch the upstream names" of the second, in its row of a branch that stands |
