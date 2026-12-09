Closes #1053
Part of #1011

- "Which prefix the pull request's title takes, and which issues it closes: `refactor:`, closing #1053 and part of `#1011`" (`frame/plan.md` *Judgments of the run*, Judgment)
- "The diff moves the daemon's decisions on a work item's setting and rename, its archive, restore and delete, and its adoption out of `WorkItemsSubject`, `ArchiveSubject` and `AdoptionsSubject` into `work-item-setting.ts`, `archive-delete.ts` and `adoption.ts`, as functions with `logic` cases, and the subjects keep every read, write, end of a session, removal, commit and message in its order, so what a person sees does not change; `refactor:` is the prefix #1067 and #1075 took for the other parts of the cut. Each *Done when* item of #1053 is met at HEAD: each decision of its rows is a function with `logic` cases or the frame records why it stays (G4, G5 and the phases' H1), and the cases that pin the order of effects ran before and after unchanged" (`frame/plan.md` *Judgments of the run*, Grounds)

🤖 Generated with [Claude Code](https://claude.com/claude-code)
