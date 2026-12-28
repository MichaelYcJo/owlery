# Inspection: 1798312224-work-merged-by-hand-reads-as-it-is

## Claims re-run

`<scratch>` is the inspector's scratch directory, which holds clones at the audited commit. Each break was written and restored in a clone's `apps/desktop` by `agentic mutate`, with `--tests "node scripts/test-in-electron.mjs <file> --bail 1"`; the probes ran in another clone.

| Claim | Source | Command | Result |
|---|---|---|---|
| How the person's git shows a merge hides no merge by hand | `trail/rounds/round-3.md`, the `answer:` of finding 1 | in `merged-of-branch.ts` `leftRecords`, `-m --first-parent` put back, and the option taken out; `test/merged-of-branch.test.ts -t #2013` | holds: green at HEAD and both red, after a merge commit, at "the merge commit alone" |
| The first judged clause, for `30203dce6`: a case fails with the change taken out | the same | the first of these breaks | holds: red |
| The second judged clause, for `30203dce6`: no format another program reads changes | the same | the commit's diff, one option of a `log` whose paths are asked alone for whether there are any | holds. The merge of the real run, `c54d084c3`, prints its records under the new option |
| With neither branch left, a merged pull request counts only by its own change of the work item's directory | `trail/phases/phase-1.md`, the breaks of `merged-of-branch.ts` | two more breaks of `leftRecords`: any path counted, and a commit with no parent counted | holds: both red |
| The look asks by the branch's own name only for a work item something waits for, and takes no merged one beside an open one of that name | `trail/phases/phase-1.md`, the breaks of `pull-request-find.ts` | two breaks: the wait not asked in `unsigned`, the pruned name dropped from `noneOpen`; `test/pull-request-find.test.ts -t #2013` | holds: both red, each on the list of calls |
| Who waits: the builds and the closes, and of a release only its work items that are not archived | `trail/phases/phase-1.md`, the breaks of the wiring and of `daemon-release-close.ts` | the builds taken out of `daemon-wiring-pull-request.ts`, by `test/daemon-prerequisites.test.ts -t #2013`; the archived counted, by `test/daemon-release-close.test.ts -t are.each.that.is.not.archived` | holds: both red |
| The count takes the base from the remotes whose address names the pull request's repository, and from every remote where none does | `trail/phases/phase-2.md` *Gaps of the frame filled* | three breaks of `since-merge.ts`: any GitHub address taken, no reading of every remote, the named remotes' bases dropped; `test/since-merge.test.ts` | holds: three red |
| A push of the branch to another remote's branch of the base's name hides no commit since the merge | `changelog.md`, *A merged work item says when its branch goes on* | a probe of `sinceMerge` over a real git, with that push made under an `https` and a `git@` address of `origin`, and for a base named `release/next` | holds: 1 before and after, with the stored base at `origin/main` and at the local `main`. Under an address no form of `daemon-publish-draft.ts` `gitHubRepositoryOf` reads, 1 and then 0, as the changelog's limit has it |
| The count counts a push past the merged head, is unknown where the clone lacks that head, and is the same after a restart | `trail/phases/phase-2.md`, the breaks of `since-merge.ts`; `trail/rounds/round-1.md`, the `answer:` of finding 1 | three breaks: the late push left out, the unknown count given as a number, no folder of records; `test/since-merge.test.ts`, and the last also by `test/daemon-since-merge.test.ts` | holds: each red |
| The line and the view say the count, and the view alone that Owlery cannot tell | `trail/phases/phase-2.md`, the breaks of the two words | an unknown count drawn in `line.ts`, not told apart in `merge-pull-request.ts`, by the two files' cases | holds: both red |
| The suite and the typecheck pass, by which rows 2 and 3 of `gaps.md` close | `gaps.md`, rows 2 and 3 | `trail/gate.md`, read; `git log --no-merges --name-only 8f5c0256b..6c3f631f1 ^43211a03a` | holds: the run passed at `8f5c0256b`, no file failed in one run of two, and only `gaps.md` and `trail/gate.md` follow it. The record names the 18 files it skipped whole, and both rows cite it for them |
| Phase 1 on the real path | `gaps.md`, row 1 | the run's `evidence.log` and driver, read and not run again | holds: #2135 stored as merged 5 min after the start, the wait ended, only reads by `gh`. Of phase 1's look, hold and closes, the later commits change the options of `leftRecords`' log alone, which the first rows re-run |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| The archived work item whose pull request was merged by hand and whose tracking branch was pruned reads as it is, or the window says that it does not know, with a case | `apps/desktop/src/daemon/merged-of-branch.ts` `leftRecords`, `pull-request-find.ts` `unsigned`, `prerequisite-hold.ts` `heldSays`; `apps/desktop/test/daemon-prerequisites.test.ts`, the case of S1, S4 and S27 | holds: the merge is found where the clone can tell it, and otherwise the wait says that Owlery knows of none |
| The branch that goes on after its first part was squash-merged by hand reads as it is, or the window says that it does not know, with a case | `apps/desktop/src/daemon/since-merge.ts`, `apps/desktop/src/renderer/view/line.ts`, `view/merge-pull-request.ts`; `apps/desktop/test/merged-work-app.test.ts` | holds |
| Excepted: an archived work item keeps "Merged" where its branch goes on, deferred 2026-12-27 04:31 KST | `bbcd93591`, the branch's first commit of its own outside `agentory/`, of 2026-12-28 09:48 KST | the exception stands: it is older. `since-merge.ts` `of` sends no count of an archived one |
| A question a kept commit holds stays with the person | `changelog.md` *What this part leaves*, `frame/plan.md` *Judgments of the run* | not in this part, which closes nothing: `docs/roadmap.md`, the bullet that opens *Where one work item merges in more than one pull request*, lets one work item merge so, and the issue stays open for it |

## Notes

No note.

```aicd
target: 6c3f631f14ee64be7a6951a8bc7c2a61e49d3e1f against 43211a03a173f0125ff49031e4652e8e1ad8bb15
confirms: round-3#1
Verdict: cleared
```
