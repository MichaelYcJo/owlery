# Questions for the planner: a pull request opens without its shots' links (#553)

The issue left these open, and the tree answered each:

- Where a body the daemon composes gets its links: the daemon writes them, `frame/plan.md` A1, on `frame/design.md` G1.
- Which lines of a body the check reads for the links: every line, `frame/plan.md` A2, on `frame/design.md` G3.
- What "a commit that holds that file" means: one whose object for the path equals the head commit's, `frame/plan.md` A3, on `frame/design.md` G4.
- Which title a ready pull request the count refuses gets: `frame/plan.md` A6.
- What Owlery takes from AgenticSeal#1730: `frame/design.md` G10.

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
| Q1 | Does the check, as the workflow runs it on GitHub, refuse a ready pull request whose body lacks a link of a committed shot? No probe here can start a workflow run with GitHub's own event, and the workflow clones the check from the release it pins, which holds this work only after it merges (`frame/design.md` G5). | a measurement | Yes: nothing more. No: the payload GitHub sends differs from the one phase 1's run gives the check, and the count's reading of it is a defect to file. | Phase 1's run on the real path, with the body GitHub holds for #518 and #537, stands for it; the first run of the check on a ready pull request with committed shots after the merge is read for the count's lines | open |
| Q2 | Does the pull request the daemon's stage opens for a work item that committed shots show each one? The stage pushes and opens a pull request on GitHub, an act that leaves the machine, which no build of this work takes. | a person | Yes: nothing more. No: what GitHub draws of the section differs from what the body file holds, which phase 2's run reads. | Phase 2's run of the built chain command's `body` and the stage's cases with the `gh` stand-in stand for it; the first such pull request the daemon opens is looked at for its shots | open |
