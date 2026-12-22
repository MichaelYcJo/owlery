# Review round 3: 1797934796-a-delegated-merge-waits-while-its-release-closes

```aicd
target: 156bbdc54, fixes 785820017..43ef67486
```

The range since round 2's target also holds 0f93e1d5b, the fix of round 2's finding, and a merge of the base.

## Findings

### 1. A release waits for delegated work that has no branch yet, and names nothing a person can find it by

```aicd
severity: must
kind: handover mismatch
regression: round-2#1
location: `apps/desktop/src/daemon/daemon-release-close.ts:143`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r3.test.ts`, the probe N; read `apps/desktop/src/daemon/daemon-creation.ts:238`, `apps/desktop/src/daemon/daemon-reads.ts:330`
```

`readsAsOwlerys` is the unit, and a17c31188 made it. H2 leaves out a delegated work item that commits no routing yet; the fix asks git for `refs/heads/` with an empty name where the work item has no branch, takes git's refusal for a failed read, and keeps the work in. Before that commit such a work item was left out.

Why it matters: this is an ordinary state. A work item made in the window with no issue and with the merge given to Owlery has no branch until its first commit or a rename. No routing can name it, and nothing failed. A closing release then waits for work that has just begun, which is the wait H2 exists to avoid. In the probe a `closing` release with a settled tip stood still and said "Waits for the work to merge: a work item with no issue holds no pull request." The sentence names neither the work item nor a branch.

The wait ends at the work item's first commit, at a rename that makes its branch, or once the person archives it. An idle work item gives none of the three, so the release waits until a person guesses which one it is.

The first line of the snippet under finding 2 is the whole fix: `if (branch === null) return true;`. With it the probe's release shipped with `merged 92`. The fix owes a case beside "ships beside the delegated work whose committed routing gives Owlery the merge" in `daemon-release-settle.test.ts`.

```ts
// daemon-release-close.ts#readsAsOwlerys, before `try`; `refs/heads/${branch ?? ""}` then reads `refs/heads/${branch}`
// A work item with no branch yet commits no routing, so nothing of it failed to read.
if (branch === null) return true;
```

```aicd
verdict: fixed 921c1d18f
answer: `readsAsOwlerys` answers that work with no branch yet may be left out, before it asks git, as proposed. A branch the store names and git does not have still keeps the work in. The case "ships beside the delegated work that has no branch yet" of `daemon-release-settle.test.ts` is red without the fix. The two comments, `changelog.md` and the row of `frame/plan.md` say so too.
location: `apps/desktop/src/daemon/daemon-release-close.ts`, `apps/desktop/src/daemon/release-hold.ts`
```

### 2. After a rename in the window whose commit was held or refused, the close leaves out work whose committed routing keeps its merge with the person

```aicd
severity: should
kind: handover mismatch
reopens: round-2#1
location: `apps/desktop/src/daemon/daemon-release-close.ts:143`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r3.test.ts`, the probe A; read `apps/desktop/src/daemon/daemon-work-items.ts:303-311`, `apps/desktop/src/daemon/daemon-work-items.ts:682`
```

Why it matters: the release is merged and tagged without work the person kept, the outcome of round 2's finding.

A rename of the branch in the window renames it in git, writes the new name into `routing.md` in the worktree, and commits that file in a later turn. `commitWord` makes no commit while a session of the work item works, and only logs one that a hook refuses. Until a commit follows, the head's routing names the old branch. `readsAsOwlerys` finds none for the new name and answers that the work may be left out. In the probe the close waited for `feat/work-2`. After the rename, with a hook refusing the commit, it merged #92 and read `closed`.

It is a `should` because three things must meet: the stored route gives Owlery the merge while the committed row does not, the branch was never pushed, since the window refuses to rename one with an upstream, and the commit of the rename did not happen.

The worktree already holds the row under the new name, so the close can ask it as well. That only ever keeps more work in. With the snippet the probe waits and names the new branch, the types check, and the 46 cases of `daemon-release-settle.test.ts` and `daemon-release-hold.test.ts` pass. The fix owes a case with a rename whose commit a hook refuses.

```ts
// daemon-release-close.ts#readsAsOwlerys takes `{ branch, worktree }: { branch: string | null; worktree: string }`; the call passes `item`
// in the place of `return true;` after the loop over the committed routings:
// A rename in the window writes the new name into the worktree's routing before it commits it.
const written = workItemDirectory(worktree, branch);
return written === null || routeRows(repositoryFileText(join(written, ROUTING_FILE)) ?? "")?.merge === "Owlery";
```

```aicd
verdict: deferred #1837
answer: This is the third finding of its chain, so this pass takes the open `must` alone, and #1837 holds this one with its case.
```

### 3. The test file of the settle now holds a second subject, the work a closing release leaves out

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/daemon-release-settle.test.ts:428-545`
evidence: executed `node scripts/file-sizes-notice.mjs --grew origin/release/next`; read `apps/desktop/test/daemon-release-settle.test.ts:1-20`
```

Why it matters: the file grew from 455 to 806 lines, past the guide of 800, and the limit is 1000. Its header says it holds the settle the daemon starts. The cases from "leaves out, while the release holds" to the end of the block "on a closing release whose own pull request is open and whose tip is settled" ask which delegated work the close waits for. The second block has a tip with nothing to settle. Findings 1 and 2 add cases to that group. The cases that begin and lift the hold through the settle's pull request stay, since they are the settle's.

```text
Move lines 428 to 545 into a new file `apps/desktop/test/daemon-release-left-out.test.ts`, with
its own header and `// layer: daemon`, and with `besideWork` and `WAITS_2`. Move `addWork`, `addRouting`
and `openInto`, which both files then use, into `release-settle-world.ts`.
```

```aicd
verdict: deferred #1838
answer: The pass takes the open `must` alone, and #1838 holds the split of the test file.
```

## Confirmations

Chains: finding 1 is a regression of the repair and reopens nothing. Finding 2 reopens `round-2#1`, which reopened `round-1#4`, so it is the third finding of that chain. Finding 3 is new.

What matched: the claim on failed reads. With a `closing` release, the four git calls of `readsAsOwlerys` were refused one at a time and in pairs, with broader patterns that also refuse other calls of the close, each healed before the next. Nothing was merged, and the release waited or kept git's words. No read that fails as an empty success was found:

- `git ls-tree` exits 1 where the tree of `agentory`, of `threads` or of the work item's directory is missing from the store.
- `declaredAt` throws where `git cat-file --batch` prints less than one whole answer for each object. The helper it runs git through rejects a git that was killed or could not start.
- An empty text of the routing reads as no row, which keeps the work in.

Making the `catch` answer `true` failed seven cases.

What matched: "merged" from GitHub's list says merged only where it is. The list is asked by base in the repository `gh` resolves, a pull request's number is one in a repository, and `merged_at` marks it. The base of a merged pull request does not change and it cannot be opened again, so one merged into another base is not in the list. A second pull request of the same branch has its own number, and an open one holds the close by itself. The list is read before the tip is fetched, so the tip holds the merge. Taking the list for every work item, and not for delegated work alone, failed two cases.

What matched, beside finding 1: each wait the repair adds has an end, and the person is told of it by the work item's branch and pull request.

- A branch that is gone with a pull request ends at its merge on GitHub, or once the person archives the work item. Where that pull request is closed without a merge and the worktree is gone, the sentence goes on saying that it is open, since the watch no longer reads it. Work that is not delegated has always read so. Follow-up, since no release ships wrongly by it.
- A read that fails ends at the next read that succeeds.
- A routing that keeps the merge ends at the person's merge, or once they archive the work item.

The builder's two left cases:

- A hand-made `git branch -m` ships nothing. The store keeps the old name, that branch is then gone, and the close waits and names it (M). The case that does ship is the rename in the window, finding 2.
- A failed read that lifts the hold of an `open` release beside a closed settle: a follow-up, and no finding. Two shapes with a settled tip did not lift it (L). By the code it needs a tip where the settle still has something to do that the close does not wait for. The next reads then hold no release, so the close counts the delegated work, waits for its merge and holds again once it goes on. No work is left out. The follow-up owes the clause of `docs/architecture.md` that a read that fails does not end the hold.

What matched: both editions of `docs/architecture.md`, `docs/aicd.md`, `changelog.md`, H2 and the new row of `frame/plan.md` on kept work say what the code does, outside findings 1 and 2. `docs/aicd.md` states the wait alone and nothing of kept work. The comments of `release-hold.ts` hold.

What matched: the hold's other cases of rounds 1 and 2 pass in the two files run with the snippets. The merge of the base touches no line of the fixes.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` and `apps/desktop/test/view-line.test.ts` are named by `file-sizes-notice.mjs --grew` at the counts of round 2, and were judged there. `case-candidates.mjs --new` prints only the pair judged there.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the files of the layer `app` and the screenshot run, which this round did not run | `agentory/threads/1797934796-a-delegated-merge-waits-while-its-release-closes/gaps.md` | the broad run |

## Probes

Each command ran in `apps/desktop` of a clone at the target. The probe file `test_tmp_r3.test.ts` took `besideWork` of `daemon-release-settle.test.ts`: a `closing` release with a settled tip that Owlery merges, the delegated work item 2 with #1002 open, and a `git` before the real one that refuses the calls a file names.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_r3.test.ts`, F: `rev-parse` of the branch, `ls-tree` of its head, `cat-file --batch`, `cat-file blob`, and every `ls-tree`, `rev-parse` and `cat-file`, each alone and in pairs | nothing merged |
| the same, N: work item 2 with no branch and no pull request | `closing`, "a work item with no issue holds no pull request", nothing merged |
| the same, M: `git branch -m` in the worktree | waits for `feat/work-2` and #1002, nothing merged |
| the same, A: no pull request, `renameWorkItem` with the branch, a `pre-commit` hook that exits 1 | waits before it; after it `merged 92`, `closed` |
| the same with `-t 'L a failed'`, L: an `open` release, the settle's pull request of the tip closed, `rev-parse` of the branch refused, with work of the release and then with work of none | the hold stays, waits for the work, and goes on once git answers |
| `git ls-tree -r -z HEAD -- agentory/threads/` in a scratch repository, with each of the three trees removed from the store | exit 1 each time |
| break: `merged` taken from the list for any work item, with `daemon-release-settle.test.ts`, `daemon-release-close.test.ts` and `daemon-release-hold.test.ts` | 2 failed, 67 passed |
| break: the `catch` answers `true`, with `daemon-release-settle.test.ts -t 1739` | 7 failed |
| the snippets of findings 1 and 2, with N, A and M, and with `daemon-release-settle.test.ts` and `daemon-release-hold.test.ts` | N ships, A and M wait; 46 passed |
