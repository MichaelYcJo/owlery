# Review round 1: 1798157579-a-later-release-merges-from-the-integration-branch

```aicd
target: 688384761 against origin/release/next
```

## Findings

### 1. Owlery merges a release over a change of the default branch that GitHub counted and the clone's fetch did not bring

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/base-adds-nothing.ts:46`, `apps/desktop/src/daemon/release-merge.ts:64`, `apps/desktop/src/daemon/daemon-release-close.ts:539`, `apps/desktop/test/base-adds-nothing.test.ts`, `apps/desktop/test/release-merge.test.ts`
evidence: executed the probe of `## Probes` row 1, its cases "fetch url is a mirror that lags" and "tip replaced in the clone"
```

Why it matters: this is the one way the round found in which the merge gives a tree that no check ran on. GitHub's comparison says how many commits the head lacks, and `release-merge.ts:64` calls `lacked()` without that number. `baseChangeSays` then judges whatever tip the clone's `git fetch` gives, and nothing compares that tip with the one GitHub will merge into. The two part where the remote's fetch address is a mirror that lags, by `url` beside `pushurl` or by `url.<base>.insteadOf`, and where a replacement ref in the clone stands over the tip.

In the probe `main` took a hotfix that the mirror did not hold yet. GitHub's side counted 2 commits, git in the clone counted 1, `baseChangeSays` gave `null`, and the merge's tree was not the head's. The hotfix is not lost, since GitHub merges its own tip, but the release is merged and tagged on an untested tree. Before this change the comparison alone held that merge, so this is a new failure that lets the merge go. `frame/plan.md` *Alternatives considered*, second row, takes the fetched tip for the newer of the two, which holds only where the fetch reads GitHub itself.

The setup is rare, so this is no `must`. The guard costs one git call: the tip judged must lack at least as many commits as GitHub counted. A tip that moved on between the two reads has more and is judged as today. The guard reaches the lagging mirror and a replacement that hides a commit. It does not reach a replacement that keeps the commit's parents and changes its tree alone, which only a deliberate act in the clone makes.

```ts
// release-merge.ts, DelegatedMerge: the read is given GitHub's count
lacked?: (behind: number) => Promise<string | null>;
// release-merge.ts, readTip
const why = await lacked(tip.behind);

// daemon-release-close.ts, merge
const lacked = (behind: number) => baseChangeSays(git, { remote: release.remote, base: release.defaultBranch, branch: release.branch, head: viewed.head, behind });

// base-adds-nothing.ts, baseChangeSays: `behind: number` joins the given fields, and after fetchTip
const counted = Number((await git(["rev-list", "--count", `${head}..${tip}`])).trim());
// The fetch may read another tip than GitHub merges into, as from a mirror that lags, and that tip says nothing of the commits it lacks.
if (counted < behind) return `GitHub counts ${String(behind)} commits of \`${base}\` that \`${branch}\` lacks, and the fetch from \`${remote}\` brought ${String(counted)}, so Owlery cannot tell what they change, does not merge the release's pull request, and reads it again.`;
```

The docstring of `baseChangeSays`, the header of `release-merge.ts` and the description of `lacked` state what the read is given and need the count too. A case with a remote whose `url` is a stale mirror in `base-adds-nothing.test.ts`, and the number handed over in the `behind` case of `release-merge.test.ts`, hold it.

```aicd
verdict: fixed ef0e08cd5
answer: The round's count is not taken, since two tips can lack the same number of commits. GitHub's comparison names its tip (`base_commit.sha`), `baseTipOf` gives that name, and `baseChangeSays` judges only where the clone's fetch brings that commit. Another tip, or none named, holds the merge with a sentence, and the next read of the close asks again. The judgment's git runs with no replacement ref and no grafts file. The case "is held where the clone fetches another tip than GitHub names" holds the lagging mirror and the missing name, and "is read from the commits as they were made" holds `git replace` and grafts. `agentic mutate` turned each red with its own guard removed. *Scope*, S10, the `to:` texts of `## Rule changes` and the second row of *Alternatives considered* are rewritten with it.
```

### 2. A release held after a squashed one reads that main holds changes the branch was not checked with, though the branch holds them

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/base-adds-nothing.ts:54`, `apps/desktop/src/daemon/base-adds-nothing.ts:50`, `apps/desktop/test/base-adds-nothing.test.ts:88`, `apps/desktop/test/daemon-release-close.test.ts:495`, `apps/desktop/test/daemon-release-close.test.ts:669`
evidence: executed `git grep -n -F 'was not checked with'` and the probe of `## Probes` row 1, its cases "squashed release" and "shallow clone, S1"
```

Why it matters: the row is all a person reads of why their release stands still, and for a squashed release (S4) its first statement is false. The probe squashed release 2 into `main` and held release 3 with "`main` holds changes `release/next` was not checked with: it changed `r2`". The branch holds `r2` with the same content, its checks ran on it, `git diff main release/next` names only release 3's own file, and the merge's tree is the head's. A person who looks for the change the sentence names finds nothing missing. The same holds for a hotfix written again on the release's branch. Where a repository squashes its releases, each later release says it. What git read is that `main` changed the files since the shared commit, so the sentence should say that alone. The way on that it gives is right and does release the hold.

The sentence at line 50 has the same fault in a shallow clone. In the probe an ordinary second release in a clone of depth 1 read "the two share no commit", where they share one that the clone does not hold. Two commits of one pull request on GitHub always share a commit, so there the clone's depth is the usual cause.

The grep printed the four places of the first sentence named above; the other statements of the fact in other words are the docstrings of the module, which are right.

```ts
// line 54
return `\`${base}\` holds commits \`${branch}\` lacks, and they changed ${filesNamed(changed)} since the last commit the two share, so Owlery does not merge the release's pull request. ${ways}`;
// line 50, in place of "no commit"
from === undefined ? "no commit this clone holds" : "more than one newest commit"
```

The three expected sentences of the first and the `untold("no commit")` case at `apps/desktop/test/base-adds-nothing.test.ts:112` take the new words.

```aicd
verdict: fixed 9660fe033
answer: The first sentence takes the round's statement: `main` holds commits the branch lacks, which changed the named files since the last commit the two share, with the two ways on unchanged. A case holds it for a squashed release and one for a fix written again on the branch. For the shallow clone the round's text is not taken, since it tells the person nothing to do and a shallow clone can also show an older shared commit as the newest. A shallow clone is asked for first and held with a sentence of its own that gives `git fetch --unshallow <remote>`; its case runs that command and the merge then goes on. The cases are red against `ef0e08cd5`.
```

## Confirmations

What matched: whether the change does what the issue asks. The condition that replaces the old one, what refuses a change of `main`'s own and a squashed release, and how `behind_by` counts are answered in `frame/design.md` *Scope* and `frame/grounding.md`, and the case at `apps/desktop/test/daemon-release-close.test.ts:656` merges and tags a second release from `release/next` on a bare remote.

What matched: whether the judgment and GitHub's merge give one tree, where both read the same two commits. With one newest shared commit whose tree is the tip's, a merge commit and a squash take the head's tree with no rename, attribute or merge driver to ask. The probe held a reverted release, a file's mode, a rename, a submodule's pointer under `ignore = all`, and a merge commit that also changed a file, and let go the plain second release and a change taken back on `main`. By `rebase`, `git rebase` would drop a change that `main` took and took back and the head holds, but GitHub says it rebases with `git replay` ("Scaling merge-ort across GitHub"), which gave the head's tree in the probe.

What matched: whether what worked before still works. A head that holds the tip and a comparison that did not read never ask git (`apps/desktop/src/daemon/release-merge.ts:63`), and the settle's merge and a work item's merge are given no such read, so both are held as before. The head stays pinned by `--match-head-commit`. The default branch can still move between the reads and the merge, as it could before.

What matched: whether what the row tells the person to do releases the hold. After `main` was merged into the branch by a merge commit, the head lacked no commit and nothing held the merge, also where `main` had reverted the earlier release.

What matched: whether the tests protect the change. The build's breaks in `trail/phases/phase-1.md` replace the seams themselves, in the judgment, in `delegatedMerge` and in the close, and run the modules on both sides, so the round broke none again.

What matched: the policy documents. The exception in `docs/aicd.md` *What holds for every workflow* 7 is needed, since the sentence would otherwise be false for a release's pull request, and it leaves the settle's pull request out as the code does. The Korean edition says the same. The merge of the base keeps #705's sentence whole in both editions: against the base, each paragraph differs by the exception alone.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no case.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The merge of a second release on GitHub itself, with no stand-in for `gh` | `frame/questions.md` Q1 | a person |
| The whole suite and the repository's lint | `gaps.md` *Not verified* 1 | the broad run |

## Probes

| Command | Result |
|---|---|
| `node test_tmp_probe.mjs`, which bundles the target's `baseChangeSays` and `releaseGit` and asks them in new repositories, each with a bare remote that stands for GitHub and one earlier release merged into `main`, beside `git rev-list --count` and `git merge-tree --write-tree` on that remote | Held: release 1 reverted on `main`, a mode, a rename, a submodule's pointer under `ignore = all`, a merge commit with a file of its own, a squashed release (merge tree the head's), a clone of depth 1 (merge tree the head's). Let go with the head's tree: a plain second release, a change taken back on `main`, `main` merged into the branch. Let go with another tree: a fetch address that is a mirror without `main`'s last commit (2 commits on the remote, 1 in the clone), and `git replace` of the tip by its parent |
| in the same run, a change that `main` took and reverted, cherry-picked onto the head, then `git rebase main` and `git replay --onto main main..<head>` | `git rebase` dropped the change; `git replay` gave the head's tree |
