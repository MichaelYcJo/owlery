Closes #397. Closes #399.

- "#397's "Assigned to me" stands already in #50's picker (the owner's answer to #50's Q1); this work adds the search alone, and the pull request names it so." (`frame/plan.md` *Judgments of the run* row 1)
- "#50's cases: `test/view.test.ts:5454`, "lists the issues assigned to the person first, under Assigned to you…", and `test/work-item-form.test.ts:355`, "lists the open issues once the Issue field has the focus…". Phase 1 (`ca4cf897`) changes only how the view case writes a row's group, `row.assigned` to `row.group`, in two of its assertions; the order the case holds is #50's, and phase 1 runs both files" (`frame/design.md` *User scenarios & acceptance* row 1)
- "The daemon searches a repository's open issues through the person's `gh`." (`frame/design.md` *Scope* item 1)
- "The list shows what the search found after the listed issues." (`frame/design.md` *Scope* item 4)
- "A Claude Code pane of a work item made from an issue is told where the issue's record is, at each launch." (`frame/design.md` *Scope* item 8)
- "The pull request's title takes `feat:`: the picker gains a search, and a pane of a work item made from an issue is told where the issue's record is." (`frame/plan.md` *Judgments of the run* row 6)

🤖 Generated with [Claude Code](https://claude.com/claude-code)
