# Questions for the planner: the daemon starts a work item when a place frees and the work it stands on has merged (#917)

Judgments the issue left open that the tree or a probe answered, so no row asks them:

- Which side reads *Overlap with the release*, and in what form: `frame/plan.md` *Alternatives considered* rows 1a to 1e, on `frame/design.md` *Grounding* G3, G4 and G10.
- How a prerequisite is named: rows 2a and 2b, on G5.
- What says that a prerequisite has merged into the base: rows 3a to 3d, on G8 and G9.
- Who brings the merged work into the waiting branch: rows 4a to 4d, on G12 and G13.
- Whether the request's hold is kept or replaced: rows 5a to 5c, on G2 and G7.
- Which steps of a chain wait: rows 6a and 6b.
- What an issue with no work item on the machine does to a build: rows 7a and 7b, on G9.
- Whether this work's build waits for #919's merge: `frame/plan.md` *Overlap with the release*, the row of #919.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | Whether the window offers a way to start a build past its hold | A work item that waits for a prerequisite is freed by that work's merge, or by a commit that changes the block of its plan. A person who wants the build now, for a prerequisite that stopped or that another machine runs, has no control in the window for it. The tree cannot say whether the owner wants that control in this work: it adds a message of the protocol, a control in the work item's view and its screenshots. | a person | **A commit frees it, and a control follows**: this pull request holds the build until the merge or a commit that changes the block, the hold's sentence names what it waits for, and a follow-up issue adds a control in the work item's view. **A control in this work**: the frame gains a fourth phase, with the message, the control, its cases and its screenshots, and the pull request grows by a view. | **A commit frees it, and a control follows**, with the follow-up issue's text written for the orchestrator to file. | open |
| Q2 | The run of a build that starts after a merge on GitHub itself | The first *Done when* item owes one run on the real path of its last clause: a work item's build that starts once the pull request it waits for has merged into the base. That merge is made on GitHub, which leaves the machine, and the run starts framers and crafters. No party of the run takes an act that leaves the machine, and no probe can make it without merging a pull request of a repository on GitHub. The case of `frame/design.md` P20 holds the mechanism with a stand-in `gh` and a bare remote. | a person | **The owner runs it after the merge**: the owner hands over two issues where the second is built after the first, in the run that opens a release by hand (the question of #919's frame on its own real run), merges the first's pull request, and reads that the second's build starts on a branch that holds it; an issue in the milestone `owner: by hand` holds the run until then. **The owner runs it before the pull request merges**: this work's pull request waits for the owner's run on a repository the owner names. | **The owner runs it after the merge**, with the issue's text written for the orchestrator to file. | open |
