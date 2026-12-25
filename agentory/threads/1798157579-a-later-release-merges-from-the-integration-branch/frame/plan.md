# Implementation Plan: a later release merges from the integration branch

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The merge goes on where the tip's tree is the tree of the one newest commit the head and the tip share | A hotfix that was written again on the release's branch holds one release, though its merge would be clean | chosen: the merge then leaves the head's tree under any merge algorithm, two ids tell it, and it refuses each case the issue names. The held release's sentence gives the way on, and the release after it goes by itself |
| GitHub's comparison is read first, and git only where it says commits are lacking | GitHub and the fetch may see two tips, where the default branch moved between them | chosen: a head that holds the tip needs no fetch. GitHub merges into its own tip, and a fetch can read a mirror that lags, so git judges only the tip GitHub names in the comparison, and the merge is held to the next read where the fetch brings another |
| The clone's tip is held to GitHub's by the count `behind_by` | Two tips can lack the same number of commits, so a count lets a wrong tip through | rejected: the comparison also names its tip, `base_commit.sha`, and equal names are one commit |
| The judgment applies to the release's pull request alone | A settle's or a work item's merge stays held behind a base that changed nothing | chosen: their bases move by changes, and the bring-up of a work item's branch already answers its hold |
| The judgment stands in `apps/desktop/src/daemon/base-adds-nothing.ts` | One more module beside the merge's reads | chosen: it is a subject of its own, which runs git where its neighbours read GitHub |
| How the caller hands the judgment to the merge, and whether git's reads run beside GitHub's others or after them | The turn is longer by one fetch where they run one after the other | left to the build: the caller and the merge are both of this phase, and no reader sees the order. A read begun in the turn is waited for before the turn ends, as today |
| The words of the sentences, and how many files one names | A long list fills the row | left to the build: S3 to S7 state what each sentence tells, and no program reads the words |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | Owlery merges and tags a later release from `release/next`, and holds one whose default branch changed something, with a sentence that says what and how it goes on. *Scope* items 1 to 3, S1 to S10, R1, the items of `## Rule changes`. | `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and `pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs <files>`, the files being those `node apps/desktop/scripts/tests-reading.mjs <paths>` prints for the change. The issue's third item is S1's case in `apps/desktop/test/daemon-release-close.test.ts`: a real daemon, real git and a bare remote, with the file's stand-in for `gh`. It is shown red against the code before the change. For the issue's first and second items, on the real path, the crafter's run: in a clone of this repository from GitHub in its scratch directory, with the person's `gh`, it runs the branch's own reads, writing nothing on GitHub, for the head `origin/release/next` and the default branch `main`, and records `behind_by`, git's count and the judgment beside each other. Where the count is 0, it says so and judges the newest release merge's two parents instead. The merge on GitHub itself is Q1. | 63246ac82 |

## Overlap with the release

Read on 2026-12-25. The frames of #1094, #285, #469 and #1258 stood as skeletons, and #703 with #735 had none, so the rows stand on their issues and on the branches of release 0.19.7.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1977, #1969, #705 | `docs/architecture.md` and its Korean edition, *Code runs the order, the orchestrator judges*, each in a rule of its own | each of them | they close the release before this one. #705 changes what a work item's merge asks, and no file of a release's merge |
| #1094, #285, #469, #1258 | those two documents, where their frames add a rule there | #1696 | this work is one phase and is likely cleared first, and no rule or code of theirs reads the condition it changes, so the later one merges the base with nothing to decide |

#1981, #703 and #735 meet no file or rule of this work. No order between this work and the release's others is needed for either to be right.

## Operational impact

No migration, no new dependency, no new setting and no field of the protocol. A release an earlier build left closing, held on the default branch's tip, is judged by the new condition at the first read of a daemon of this build, so Owlery may merge and tag it with no press. The person gave Owlery that merge at the opening. The version's move is not carried here.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-25 | What the reading of the frame against the issue proposed: 0 proposals. Each item of the issue is held by the one phase. A tip whose tree is the one shared commit's tree brings nothing to a merge, so the merged tree stays the tested one. The notice at a release's opening, which a comment offers and no item asks for, stays out and goes into the orchestrator's report. Question 1 takes its default, the owner's walk of a release, since the issue asks for a case on a bare remote. | The frame as it stands in this work item's first commit, read against the issue | The plugin's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-25 | Which prefix the pull request's title takes: `fix:` | Owlery refuses a merge it was given; no feature is added. | `docs/roadmap.md` *Releases and the tracker*; the AgenticSeal plugin's `skills/commit-pr-convention/SKILL.md` |
| 2026-12-25 | Which chain of findings stops the fixes: `round-1#1`, `round-2#1`, `round-3#1`. From here the fix passes take `must` findings alone and this `should` is put off. The mechanism stays as round 3 read it; only the comment and S5, which said that such a cut hides nothing, now say what it does. | A shallow clone cut at or below the shared commit can be held with a sentence that names another reason. No merge goes wrong, and both ways the sentence gives end the hold. 225 clones with a depth gave no wrong merge. | The repository's `CLAUDE.md` *Review*; `trail/rounds/round-3.md` |
