# Phase 2: 1797756601-a-release-branch-carries-its-number-from-the-cut

## What this phase found

`<root>` below is the repository's top, and `<scratch>` the crafter's scratch directory for this phase, outside the repository.

**The frame holds against the tree.** `frame/plan.md` *Judgments of the run* holds no correction row. At `54927f50b`, the commit phase 2 started from, each `from` of the operations of `frame/design.md` *Rule changes* on `docs/roadmap.md` and `docs/roadmap.ko.md` stood exactly once in its document, and no `to` stood. A script in `<scratch>` read the operations from `frame/design.md` and counted each `from` and each `to` in its file. The same count at `e03120e69` printed 0 for each `from` and 1 for each `to`, for the operations on the two editions of the roadmap and for phase 1's on the two editions of `docs/architecture.md`.

**Where the check line stands.** The operations on the bullet that opens **Every release is built on one integration branch** carry the line `check: apps/desktop/test/records-place-workflow-text.test.ts` under their `to`. The build wrote it as a line of its own under the bullet, indented two spaces, as the section's other check lines stand under their bullets. Judged against `skills/implement/SKILL.md` *2. Implement test-first, and let each rule name its test*, which has the builder write the `to` with its `check:` line into the policy document.

**The other sentences of the section that state the old fact.** The build searched both editions for `#279`, `until the tag exists`, `Until issue`, `태그가 생기기 전까지`, `first pull request`, `첫 PR`, `branch is cut` and `브랜치를 딸`. After the change `#279` stands once in each edition, in the `to` that says when the owner set the rule. Of the other hits, each in the section is a `to` of *Rule changes*. The two outside it, `첫 PR` at lines 44 and 83 of `docs/roadmap.ko.md`, name the first pull request of the project's own work and the first pull request a work item's stage found, and state nothing of a release's version. The section still says "the release branch" in sentences that name no number and no cut, such as the settle's pull request merging into the release branch. The new bullet says that where another rule says the release branch, it is the integration branch, so those sentences stand as they are. The same words in `docs/aicd.md`, `docs/testing.md`, `docs/design.md` and the paragraphs of `docs/architecture.md` *Code runs the order, the orchestrator judges* on a release's opening name either the release branch with no number or the branch the daemon cuts for a connected repository's release, which `frame/design.md` *Scope*, *Out, and why* leaves to the issues of Q1. The search is a sample of the fact's spellings.

**No case new, and no mutation run.** The phase changes prose alone: two documents, which no case of the suite opens. `node apps/desktop/scripts/tests-reading.mjs docs/roadmap.md docs/roadmap.ko.md` printed no file. By the *Prose only* row of `skills/verify/SKILL.md` *The narrow command still has to be able to fail*, what can fail is what parses the files, the documents' leg, which reads both editions and holds each twin to the same count of lines that open with `#` and with `|`. No unit adds behaviour and no seam is touched.

**The runs of the phase boundary**, at `e03120e69`. This is the plan's last phase, so the set is the cases its row names and the files it changed. The repository declares no `Fast checks` key, so no such run was made.

```
node scripts/documents-check.mjs
The documents' leg passed: 8 documents, each with its Korean twin.
```

The row also names the case of the check line, which reads the branch the rule names in the workflow and in the app's text. It ran in `apps/desktop`:

```
node scripts/test-in-electron.mjs test/records-place-workflow-text.test.ts
      Tests  7 passed (7)
```

*Done when* items 1 and 2 are first applied by acts after the merge, by the row of phase 2. They stand in `gaps.md` `## Not verified` as rows of `a later act, phase 2`.
