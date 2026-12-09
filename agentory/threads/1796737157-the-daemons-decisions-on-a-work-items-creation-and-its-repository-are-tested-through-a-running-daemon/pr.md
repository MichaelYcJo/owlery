Closes #1052
Part of #1011

- "Which prefix the pull request's title takes, and which issues it closes: `refactor:`, closing #1052 and part of `#1011`" (`frame/plan.md` *Judgments of the run*, Judgment)
- "The diff moves the daemon's decisions on a work item's creation and its repository out of `CreationSubject`, `RepositoriesSubject`, `WorkItemsSubject.whyNoRun` and `PanesSubject.start` into `creation-checks.ts`, `repository-settings.ts`, `merge-into-base.ts` and `work-item-start.ts`, as functions with `logic` cases, and the subjects keep every read, write, commit and message in its order, so what a person sees does not change; `refactor:` is the prefix #1067 took for the first part of the cut. Each *Done when* item of #1052 is met at HEAD: each decision of its rows is a function with `logic` cases or the frame records why it stays (G4, G5 and the phases' H1), and the cases that pin the order of effects ran before and after unchanged" (`frame/plan.md` *Judgments of the run*, Grounds)

🤖 Generated with [Claude Code](https://claude.com/claude-code)
