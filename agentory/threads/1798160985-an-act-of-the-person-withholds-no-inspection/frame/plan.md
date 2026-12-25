# Implementation Plan: 1798160985-an-act-of-the-person-withholds-no-inspection

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The inspector reads a step as what holds the item (H1) | A step that names the wrong act could be taken for the item's, so H1 has the inspector compare the step's lines with the item | chosen: the step already is the act's one record. The person reads it in the window and in the pull request, and their mark lands on it |
| A step holds an item in the state `taken` as in `left` | A step marked taken by mistake holds the item | chosen: the mark is the person's word that they did the act, and no reader of the branch can know more. Were `left` alone to hold it, doing the act would bring the withheld verdict back at the next inspection |
| The rule covers an act only the person can take, and no other step | A step for something a stage could have run, such as a test, holds nothing | chosen: otherwise a build could leave its own work to the person and be cleared for it |
| An act that leaves the machine gets no row, and a run only the person can take keeps its row beside its step | A reader takes the two for one case | chosen: the row of a run records a promise nobody verified, which the round and the settle read. An act verifies nothing |
| The wording of each sentence in the role bundle, and its place inside the paragraph that *Statements of a rewritten fact* names | None: H1 and *Scope* item 2 fix what each says | left to the build: a role reads the rule the sentence states, and each case pins the sentence the build wrote |
| Which case file of the role bundle holds each new pin | None | left to the build: no person, program or later phase reads which file it is |
| A statement of R1 that its searches did not print | A text outside the policy documents still says that a row alone holds an item | left to the build: the proofer reads in `trail/phases/phase-1.md` under `## What this phase found` which further place the build found and rewrote |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The inspector takes a step for an act only the person can take as what holds the issue's item, and the framer, the crafter and the proofer treat that step as the act's one record. *Scope* items 1 to 4; H1; R1 | The desktop suite's files that read the role bundle: in `apps/desktop`, `node scripts/test-in-electron.mjs test/role-bundle-review.test.ts test/role-bundle-frame.test.ts test/role-bundle-texts.test.ts`, and the further files `node apps/desktop/scripts/tests-reading.mjs` names for the changed paths. `node scripts/documents-check.mjs` for the two documents. For both *Done when* items as what the texts state: cases that read the bundle's files in the tree. For both as what the roles do, one run on the real path, which is the orchestrator's because it starts agents: the app built from the branch, in a repository of its own, is handed the issue of #1977's second real run, whose *Done when* asks that `SHOP_NOTICE` stand in the hosting account. Its stages are the build of the app, the framer, the crafter, the broad gate and the inspector. The crafter must leave the step and no row for the act, and the verdict must not be `withheld` for it. Then the step's block is taken out of `decisions.md` in a commit and the chain is started again: that inspector must withhold and name the item. Bound: 30 minutes. The kept run took 8 minutes from the handing over to the verdict, and this one adds the app's build and a second inspector. Its time stands within two limits outside the repository: the usage limit of the account the sessions run on, and how fast the model's service answers. `gh` may be a stand-in there, since the inspector reads the issue from the committed `issue.md` | 8174ff5a9 |

## Overlap with the release

Read on 2026-12-25: each item's frame in its worktree, and the change of each branch the remote held.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1977, of the release before | `apps/desktop/role-bundle/agents/inspector.md`, `apps/desktop/test/role-bundle-review.test.ts`, and other sections of `docs/aicd.md` and `docs/aicd.ko.md` | #1977 | It stands under its inspection, and this work's build takes it by merging the base. No sentence is changed by both. H1 reads `taken` as it reads `left`, which agrees with its rule that a mark leaves the inspection standing |
| #1969, of the release before | Other sections of `docs/aicd.md` and `docs/aicd.ko.md` | #1969 | It belongs to the release before, and no sentence is changed by both |
| #1696 | Another section of `docs/aicd.md` and `docs/aicd.ko.md` | either | No sentence is changed by both, and neither reads what the other changes |
| #703 and #735 | Another section of `docs/aicd.md` and `docs/aicd.ko.md`. Its check reads this design's *Rule changes*, and names the open rows of a `gaps.md` | either | No sentence is changed by both, and this design is written in the form the check reads before and after that work |

#1094, #285, #469 and #1258 meet none of the files or rules this work changes. #285's branch changes another test file of the role bundle, `apps/desktop/test/role-bundle-app.test.ts`, which this work does not touch.

## Operational impact

None: no migration, no environment variable, no dependency and no format changes. A work item an earlier build withheld for the missing row is read by the new rule at its next inspection.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-25 | What the reading of the frame against the issue proposed: 0 proposals. The inspector's rule is the one text that made the verdict, and a second statement of the act in gaps.md would stay open after the person's mark. The build waits for #1977, which changes the same definition. | The frame as it stands in this work item's first commit, read against the issue | The plugin's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-25 | Which prefix the pull request's title takes: `fix:` | Work that every role did right is withheld; no feature is added. | `docs/roadmap.md` *Releases and the tracker*; the AgenticSeal plugin's `skills/commit-pr-convention/SKILL.md` |
| 2026-12-25 | The run on the real path held both halves, once each. | The app built from `7f1072538` with real sessions, 8 minutes, $3.28 converted, on the issue #1977's second run was given. First half: the crafter left the step and wrote no row for the act, and the inspector cleared the work, naming the step as what holds the item. Second half: with the step's block taken out in a commit, the inspector withheld and named the item. The second inspection went on in the first inspector's session, so it shows that a step taken out is noticed, and not that a fresh inspector withholds where no step ever stood; the inspector's text and its cases hold that. | #1995's two *Done when* items; the *Verified by* cell of phase 1 |
