# Review round 2: 1797778107-the-daemon-opens-a-release-on-the-integration-branch

```aicd
target: 54c2423de, fixes 8455d3692..54c2423de
```

This is a verifying round. It opened round 1's record first, then read issue #1672 and `routing.md`, then the diff `8455d3692..54c2423de` with the code it calls, and reached each answer of stage 1 before it opened the frame and the other records. `origin/release/next...54c2423de` was read as context only. The range holds no merge of the base. The round carried from round 1 where the close's readers stand: `daemon-release-close.ts#openClose`, `release-close-github.ts#unreleasedOf` and `#findReleasePullRequest`, `daemon-releases.ts#ReleasesSubject.releaseOf`, and the one caller of each. It also carried round 1's merge read of `c95d3a07f`. Every verdict below was reached at `54c2423de`. Round 1's *Not judged* row on "a sentence phase 2 left to `role-grants`-like tests" is dropped: the orchestrator says it was its own mistake in round 1's spawn prompt.

## Findings

### 1. Where an earlier release was squashed and `release/next` was removed and cut again, the close of every later release fails at the body's list and never opens its pull request

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/release-close-github.ts:84-101` (`unreleasedOf`), `apps/desktop/src/daemon/daemon-release-close.ts:237-238` and `:262-264` (`openClose`), `apps/desktop/src/daemon/daemon-release-close.ts:222-225` (the `openClose` docstring), `apps/desktop/test/release-close-github.test.ts:121-140`, `apps/desktop/test/daemon-release-close.test.ts:568-577`, `docs/architecture.md:528`, `docs/architecture.ko.md:528`, `agentory/threads/1797778107-the-daemon-opens-a-release-on-the-integration-branch/changelog.md:9`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_recut.test.ts` in apps/desktop at `<root>` at 54c2423de, which printed `PROBE findReleasePullRequest after the cut again: null`, `PROBE unreleasedOf in a clone made after the deletion: threw: git rev-list exited with code 128: fatal: bad object ea841a1...` and `PROBE unreleasedOf in the clone that fetched the old branch: [1,2]`; executed `git grep -n -F "whose merge commit the default branch" 54c2423de -- .` and `git grep -n -F "머지 커밋을 기본 브랜치가 품지 않는" 54c2423de -- .` at `<root>`; read `apps/desktop/src/daemon/release-close-github.ts:36-40`, `:84-106`, `apps/desktop/src/daemon/daemon-release-close.ts:239-268`, `agentory/threads/1797778107-the-daemon-opens-a-release-on-the-integration-branch/frame/plan.md:94`, `frame/design.md:93` and `:109`
recurs: round-1#1
```

Why it matters: the fix pass chose "is" over "holds" for one input, which the second correction row of `frame/plan.md` *Judgments of the run* (line 94) names as its grounds. GitHub's setting that deletes a merged pull request's head branch removes `release/next` when a release's pull request merges, and H1 cuts it again from the default branch at the next opening. An earlier head is then reachable from no fetched ref, "so a read of 'holds' fails at every later close and opens no pull request". The same input still stops the close in `openClose`, the method round 1's finding 1 also named, one call later. Where `findReleasePullRequest` finds none, `openClose` calls `unreleasedOf` with every pull request merged into `release/next` that GitHub lists by the base's name, those of the removed branch among them. `unreleasedOf` runs `git rev-list ^<default branch's tip> <each merge commit>`. Where the earlier release was squashed or rebased into the default branch, those merge commits stand only on the removed branch. A clone made after the removal, or one whose reflog and unreachable objects git has since pruned, does not hold them. The read then throws git's sentence (C4), the release keeps "Owlery could not read the close", and every later read throws the same. The release's pull request never opens, and that holds for each later release on the repository. The probe built that history and ran the close's three reads in a clone made after the removal. `findReleasePullRequest` gave null without throwing, as the fix pass meant. `unreleasedOf` then threw `git rev-list exited with code 128: fatal: bad object`, naming the merge commit of release 0.7.0's work on the removed branch. In the clone that had fetched the old branch, the same read listed `[1,2]`: 0.7.0's pull request again in 0.8.0's body, though the branch 0.8.0 closes from does not hold it.

The docs and the record now say the opposite in that case. `docs/architecture.md:528` and its Korean edition say that "where they were squashed or rebased into the default branch, it lists theirs too". The second correction row says "The body also lists the pull requests of earlier releases on the branch that closed by a squash or a rebase". After a removal the close lists nothing and stops. The frame told the build to throw there: C4 at `frame/design.md:93` names "for the body's list, a merge commit the clone does not hold after the fetch". The fix pass kept that clause ("C4 still held where the body's list reads the clone") while its own grounds call the same outcome a failure.

Where the earlier releases merged by a merge commit, the default branch holds their commits and the read holds. Where `release/next` was never removed, the clone holds them from the branch's own history. So the failure needs three things at once: a squash or a rebase, the head branch's removal, and a clone without the old objects. The fix pass named the first two as real for this repository's design. The third is a second machine, a fresh clone, or a `git fetch --prune` followed by git's pruning.

What the replaced lines handle, and what the fix below does with each:

- A merge commit the default branch's tip holds is not listed. The fix keeps this.
- A merge commit on the branch that the default branch's tip does not hold is listed. The fix keeps this.
- A pull request GitHub names no merge commit for is listed. The fix keeps this.
- Where GitHub names no merge commit at all, git is not called. The fix keeps this.
- A named merge commit the clone does not hold after the fetch is thrown and read again (C4). Two inputs produce it. The first is a pull request merged into the branch after the read's fetch of the tip. The fix moves the fetch after the list, so each merge commit the list names that stands on the branch is in the fetched tip. A pull request that merges after the list was open in it, so `closeOwed` waits for it (C7). The second is a pull request merged into the branch before a removal. The fix lists it no longer, since it is not on the branch the release closes from.
- A merge commit the clone holds that neither tip reaches, which is a pull request into the branch before a removal in a long-lived clone, was listed. The fix lists it no longer, for the same reason.

The two searches on the `evidence:` line list the statements of the rule. They are a sample of its spellings. They printed `apps/desktop/src/daemon/daemon-release-close.ts:224`, `apps/desktop/test/release-close-github.test.ts:121`, `docs/architecture.md:528` with its Korean edition, `changelog.md:9`, and the frame's H4, C5, *Rule changes* `to` at lines 191 and 196 and the plan's row at line 34. The fix pass owes the code, the tests, the two documents and `changelog.md`. The frame's H4, C4 and C5 and the two `to`s are the orchestrator's, by a correction row. The `unreleasedOf` docstring says the same in other words, and the fix pass owes it too.

```ts
// apps/desktop/src/daemon/daemon-release-close.ts, openClose: the list is read before the fetch, so the fetched tip holds each merge into the branch the list names.
  private async openClose(release: Release, { folder, cli, git, settles }: Reach, personMerges: string | null = null): Promise<Release | null> {
    const pulls = await readPullRequestsInto(cli, release.branch);
    const tip = await fetchTip(git, release.remote, release.branch);
    // ... unchanged to the pull request's opening
    if (found === null) {
      // The default branch's tip: the body lists the pull requests whose merge commit the release branch's tip holds and that tip does not (#1672's H4).
      const base = await fetchTip(git, release.remote, release.defaultBranch);
      const own = await unreleasedOf(git, { base, tip }, pulls.merged);
      // ... unchanged
    }

// apps/desktop/src/daemon/release-close-github.ts

/**
 * The release's own of the pull requests merged into its branch, in their
 * order (#1672's H4): each whose merge commit the commit `tip`, the release
 * branch's tip, holds and the commit `base`, the default branch's tip, does
 * not, both as the read's fetches gave them, and each whose merge commit
 * GitHub does not name. On a branch earlier releases closed from by a merge
 * commit, the default branch holds their merge commits; where they were
 * squashed or rebased into it and the branch still stands, it holds none of
 * them and they are listed again; and where the branch was removed and cut
 * again, the tip holds none of them and they are not. The list is read before
 * the fetch of `tip`, so the tip holds each merge into the branch it names.
 * One call of git reads them all, and it throws git's sentence where git
 * fails.
 */
export async function unreleasedOf(git: ReleaseGit, given: { base: string; tip: string }, merged: readonly MergedPullRequest[]): Promise<MergedPullRequest[]> {
  if (merged.every(({ mergeCommit }) => mergeCommit === null)) return [...merged];
  // The commits the release branch's tip reaches and the default branch's tip does not: a merge commit outside them is held by the default branch, or stands on no branch the release closes from.
  const outside = new Set((await git(["rev-list", given.tip, `^${given.base}`, "--"])).split("\n"));
  return merged.filter(({ mergeCommit }) => mergeCommit === null || outside.has(mergeCommit));
}
```

```text
apps/desktop/src/daemon/daemon-release-close.ts:222-225, the openClose docstring, read as:
"... or fetches the default branch and opens it with the title and the body
of `release-close.ts`, the body listing the pull requests merged into the
branch whose merge commit the branch's tip holds and the default branch's tip
does not (`release-close-github.ts#unreleasedOf`) ..." and, where it names the
reads, that the pull requests into the branch are read before its tip.

docs/architecture.md:528, the sentences that open "Its body lists":
Its body lists the pull requests merged into the release branch whose merge commit the release branch's tip holds and the default branch's tip does not, as the fetches at that read give the two tips, so a release on a branch that earlier releases closed from by a merge commit lists its own; where they were squashed or rebased into the default branch and the branch still stands, it lists theirs too, and where the branch was removed and cut again, it lists none of theirs.

docs/architecture.ko.md:528, the three sentences that open "본문은 릴리스 브랜치로 머지된 PR 가운데":
본문은 릴리스 브랜치로 머지된 PR 가운데 그 머지 커밋을 릴리스 브랜치의 끝 커밋은 품고 기본 브랜치의 끝 커밋은 품지 않는 것을 늘어놓습니다. 두 끝 커밋은 그 읽기에서 fetch한 것입니다. 그래서 앞선 릴리스들이 머지 커밋으로 닫힌 브랜치 위의 릴리스는 자기 PR만 늘어놓고, 앞선 릴리스들이 기본 브랜치에 squash나 rebase로 들어갔으면 브랜치가 그대로 있는 동안 그 PR도 늘어놓으며, 브랜치가 지워졌다가 다시 끊겼으면 그 PR은 늘어놓지 않습니다.

changelog.md:9, the clause that opens "where earlier releases on the branch were squashed or rebased": "... it lists their pull requests too while the branch stands, and none of them once the branch was removed and cut again."

apps/desktop/test/release-close-github.test.ts:121-140: the case takes { base, tip }, and its last line asserts that a merge commit the clone does not hold is not listed, in place of the throw. A new case there builds the probe's history: a branch squashed into main, removed and cut again from main, read from a clone made after the removal. It asserts that the earlier release's pull request is not listed and the later one's is.

apps/desktop/test/daemon-release-close.test.ts:568-577, the C4 case of a merge commit the clone does not hold: it becomes a case that the close opens #90 and its body lists no pull request whose merge commit the branch's tip does not hold. A fetch that fails stays C4's other input.
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `findReleasePullRequest` (`apps/desktop/src/daemon/release-close-github.ts:163-168`) takes, where none is open, the highest-numbered merged pull request whose `headRefOid` is the fetched tip, and asks the clone nothing. The case that opens "takes the release's own pull request merged by a squash" (`apps/desktop/test/release-close-github.test.ts:201-210`) holds the defect, read. GitHub keeps a merged pull request's head at the commit it merged even after its branch moves on: executed `gh pr list --head release/next --base main --state merged --json number,headRefOid,mergeCommit` on this repository, which gave #1702 the head `36d7a6de0`, three commits behind `origin/release/next` at `981dbb11e` (`git rev-list --count 36d7a6de05..origin/release/next` printed 3). The close's `answer:` lists what the replaced reading handled, the class its `location:` owed. It keeps each item but two, and says why for each of those two: a merge commit the clone does not hold, which this read no longer asks for, and a tip moved back, which H1 rules out. Read against the diff, the list is whole.

The question of "is" against "holds", read. `holds` asks whether the head reaches the fetched tip, and `is` whether the two are equal. They differ only where the fetched tip is an ancestor of the head and not the head. That needs the branch moved back, which H1 rules out for the daemon. Or it needs a pull request merged, with a head that a push made after the read's fetch, inside the few seconds between that fetch and `gh pr list`. A push to `release/next` after the release's pull request merged leaves a tip the head does not reach, so `is`, `holds` and the merge commit's reading at `8455d3692` all miss the merged pull request, and the close opens a second one for the work after it. H4's `chosen` row (`frame/plan.md:31`) names that outcome as accepted. No input was found where `is` takes another release's pull request: a release's own work moves the tip past an earlier release's head before its close is owed, since `closeOwed` waits for a work item that is not archived (`apps/desktop/src/daemon/release-close.ts:64`).

```aicd
confirms: round-1#2
```
What holds: `ReleasesSubject.releaseOf` (`apps/desktop/src/daemon/daemon-releases.ts:147-150`) gives null for a release that reads `closed`, and its one caller is the frame stage at `apps/desktop/src/daemon/daemon-chain-run.ts:521` (executed `git grep -n "releaseOf(" -- apps/desktop/src`). The hand-over and the close read `release-members.ts` directly and are not changed. The case of `apps/desktop/test/daemon-releases.test.ts` named for M4 and round 1's finding 2 asserts that the work item made after 0.7.0 closed gets neither the version line nor the release's paragraph, and that 0.8.0's still gets both. Its `seen red` with `agentic red --from 415abdd47` and its two mutants are read as claims. A guard added to one unit replaces no mechanism.

What matched: whether what worked before still works after the fix diff, read. The default branch's fetch moved under `found === null` in `openClose` (`apps/desktop/src/daemon/daemon-release-close.ts:262-264`), and its one reader is `unreleasedOf`. `tagRelease` fetches the default branch itself (`apps/desktop/src/daemon/release-close-github.ts:212`). `findReleasePullRequest` has one caller, and `holdsCommit` of `release-close-github.ts` had none but its case. The `holdsCommit` that other files import is `commit-reads.ts`'s, which the diff does not touch.

What matched: whether the tests protect the fix, read. The fix diff touches two seams: `openClose` to `findReleasePullRequest`, and `daemon-chain-run.ts#runFrame` to `ReleasesSubject.releaseOf`. The close of round 1's finding 1 breaks the first under `daemon-release-close.test.ts`, which runs both sides, red at `:555` and `:557`. The close of finding 2 breaks the guard under `daemon-releases.test.ts`, which runs the frame stage through the daemon, red at `:230`. The round ran neither break again.

What matched: each `to` of `frame/design.md` *Rule changes* stands in its document after the fix diff (D1). Executed a fixed-string search of each `to` line in its `file:`, which found all fourteen.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/next` at `<root>` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so it names no file to judge.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` at `<root>` printed one line round 1 did not judge, `paired titles 12/17` between `apps/desktop/test/release-close-github.test.ts:172` and `apps/desktop/test/release-settle-github.test.ts:211`. The fix pass renamed the first case. The case stands: it holds the call `findReleasePullRequest` makes for the release's pull request into the default branch, with `headRefOid`. The other holds the call `findSettlePullRequest` makes for the settle's pull request into the release branch, with no head. Those are two functions and two facts.

## Nits

| What differs | Location |
|---|---|
| The `chosen` row says "the store names no release for a work item whose release reads `closed`", and the correction row says "the store's `releaseOf`". The store (`releases.ts`) and `release-members.ts#releaseOfWorkItem` still name the closed release. It is `daemon-releases.ts#ReleasesSubject.releaseOf` that names none. | `agentory/threads/1797778107-the-daemon-opens-a-release-on-the-integration-branch/frame/plan.md:27` and `:93` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the whole desktop suite, the typecheck and the built-app batch pass at the target. The round ran its probe and no case of the build, as the label `unverified` in `gaps.md` hands it on. | `agentory/threads/1797778107-the-daemon-opens-a-release-on-the-integration-branch/gaps.md` | the orchestrator, by the broad run `node scripts/gate.mjs` |
| Whether GitHub keeps `headRefOid` at the merged head for a pull request merged by a squash or a rebase. The round read it on GitHub for a merge commit alone (#1702), and the cases read it as the stand-in prints it. | `apps/desktop/src/daemon/release-close-github.ts:163-168` | a person, Q2: the owner, in the run on GitHub that issue #1239 holds |

## Probes

| Command | Result |
|---|---|
| `gh pr list --head release/next --base main --state merged --json number,headRefOid,mergeCommit,mergedAt --limit 5`, at `<root>`, with `git rev-list --count 36d7a6de05..origin/release/next` after a fetch | #1702's `headRefOid` is `36d7a6de0`, its merge commit's second parent. `origin/release/next` at `981dbb11e` is 3 commits past it. |
| `node scripts/test-in-electron.mjs test/test_tmp_recut.test.ts`, in apps/desktop at `<root>` at 54c2423de, the probe file removed after the run | exit 0, 1 passed. A bare remote whose `release/next` held 0.7.0's work was squashed into `main`, removed, and cut again from `main` with 0.8.0's work. In a clone made after that, `findReleasePullRequest` gave null and `unreleasedOf` threw `git rev-list exited with code 128: fatal: bad object`. In the clone that had fetched the old branch, `unreleasedOf` listed `[1,2]` (finding 1). |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next`, at `<root>` | exit 0; no file grew past the guide |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, at `<root>` | exit 0; printed the one `paired titles` line judged under `## Confirmations` |
