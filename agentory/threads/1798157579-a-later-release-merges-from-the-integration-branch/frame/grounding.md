# Grounding: a later release merges from the integration branch

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/roadmap.md` *Releases and the tracker*, "Every release is built on one integration branch" | The branch takes no merge of `main` back, so the head of a later release never holds the tip, and Owlery makes no such merge |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "Once every work item of a release" | The conditions of Owlery's merge of a release, of which this work changes one |
| `docs/architecture.md` *Overall layout* | The judgment is a new subject, so it stands in a module of its own |

## Facts

What produces the symptom:

- The condition stands in this repository. `apps/desktop/src/daemon/base-tip.ts` holds a merge wherever `behind_by` is not 0, and `apps/desktop/src/daemon/release-merge.ts` asks it for a release's merge. The issue asks to change that condition, so the frame changes the producer.
- `git rev-list --count origin/release/next..origin/main` printed 13 on 2026-12-25, one merge commit for each release since `release/next` began. `executed`

What those commits change:

- For each commit of `git rev-list origin/release/next..origin/main`, its tree is the tree of its second parent, and `origin/release/next` holds that parent. `executed`, with `git rev-parse <commit>^{tree} <commit>^2^{tree}` and `git merge-base --is-ancestor`
- At the merge of each of those releases, `git merge-base --all` printed one commit, its tree was the tip's tree, and `git merge-tree --write-tree` gave the head's tree. So the condition would have let each of them go. `executed`

GitHub's comparison, the issue's question:

- The REST documentation of "Compare two commits" says the endpoint is equivalent to `git log BASE..HEAD`. It lists `behind_by`, `ahead_by` and `merge_base_commit` in the answer's schema with no sentence on how they are counted. It limits the list of commits to 250 and the files to 300, and states no limit on the counts. Read on 2026-12-25 at docs.github.com, *REST API endpoints for commits*.
- `gh api repos/MichaelYcJo/owlery/compare/main...release/next` answered `behind_by` 13, `ahead_by` 5 and `status` `diverged`, and git counted 13 and 5. `executed`
- For the first parent and the second parent of each of the 13 release merges, `behind_by`, `ahead_by` and the merge base were git's: 0 to 12 behind and 3 to 13 ahead. For the first commit of `main` against its tip, `behind_by` was 907 and git counted 907, so the limit on the list does not cut the count. `executed`

The condition against each case, in repositories made by a probe with git 2.54.0. `executed`

| Case | Commits the head lacks | The condition | What git's merge gives |
|---|---|---|---|
| two earlier releases closed by merge commits | 2 | goes on | the head's tree |
| a hotfix on `main` alone | 2 | holds | another tree |
| that hotfix, `main` then merged into the release's branch | 0 | goes on | the head's tree |
| the same hotfix written again on the release's branch | 2 | holds | the head's tree |
| the release after that one, once a person merged that one | 3 | goes on | the head's tree |
| a hotfix taken back on `main` | 3 | goes on | the head's tree |
| a squashed release, the next one changing other lines | 1 | holds | the head's tree |
| a squashed release, the next one changing the same line | 1 | holds | a conflict |
| a release's merge commit that also changed a file | 1 | holds | another tree |
| two newest shared commits, one of which `main` merged and dropped | 2 | holds | another tree; `git merge-base` without `--all` printed one of the two alone, and the other's tree was `main`'s |

Structural assumptions of the plan:

- The clone holds the head when the merge is judged. `apps/desktop/src/daemon/daemon-release-close.ts` fetches the release's branch just before the merge and already reads the head's files with git there.
- The close's git ends with the daemon's close and carries git's words where it fails. `apps/desktop/src/daemon/release-close-github.ts` holds that git and the fetch of a branch's tip.
- One caller asks the merge of a release's pull request and another the settle's, through one function: `apps/desktop/src/daemon/daemon-release-close.ts` and `apps/desktop/src/daemon/daemon-release-settle.ts` call `apps/desktop/src/daemon/release-merge.ts`. So the new judgment is given by the caller.
- The stand-in `gh` of `apps/desktop/test/daemon-release-close.test.ts` makes the merge commit on the bare remote and counts `behind_by` there, and the file holds a world of two releases on `release/next`.
- `scripts/file-sizes.mjs` guides a file to 800 lines and refuses one past 1000. `apps/desktop/test/daemon-release-close.test.ts` holds 704, `apps/desktop/src/daemon/daemon-release-close.ts` 582 and `apps/desktop/src/daemon/release-merge.ts` 76. `executed`, with `wc -l`

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Let the merge go wherever `git merge-tree --write-tree` gives the head's tree | It lets some squashed releases go and holds others, by which lines the next release touched. Where both sides changed a file, the answer also depends on the machine's git, its version, its settings and its merge drivers, and GitHub's merge may differ | the issue asks what refuses a squashed release, and the promise should not rest on two programs merging alike |
| Judge from the trees GitHub's comparison names for the base and for the merge base | GitHub names one merge base where there may be two, and the probe's last row would then go on and drop a tested change | it cannot tell that case apart; git's `--all` can |
| Walk the lacked commits and require each to be a merge commit with the tree of a parent the head holds | A change taken back on the default branch holds every later release for good, though nothing is left of it | it judges the history, and the merge reads only the trees at its ends |
| Compare the commits by their patches, as `git cherry` does | A squash of many commits matches none of them, and a merge commit has no patch | it does not answer the question for either case |
| Merge the default branch into the release's branch before the close | `docs/roadmap.md` rules it out, and a rule that allows squash merges alone loses the parent the merge was made for | it changes the branch and lapses its checks, to bring in nothing |
| Drop the condition and rely on GitHub finding the pull request mergeable | A hotfix on `main` merges into a tree nobody tested | it breaks the promise the condition protects |
| Keep the condition, and only say in the sentence that the person merges | Every release after the first stays the person's to merge, though the person gave it to Owlery | it answers the symptom, and the issue's third *Done when* item fails |
| Put the judgment into `base-tip.ts` | That file answers for every merge from GitHub's answer alone and runs no git | a second subject in it would let a work item's merge take the wider condition by accident |
