# Questions for the planner: the daemon reads only the Owl Chain's inspector module (#348)

The issue left these judgments open, and the tree or a document answered each. Nobody reopens them here.

- What form a repository's module holds, and where its own documents and template stand: `frame/design.md` *Data & interfaces* H1 and H2.
- How a workflow names a module, and when the module is read: `frame/design.md` *Data & interfaces* H3 and H4.
- How the module's stage and record template reach the inspector: `frame/plan.md` *Alternatives considered*, the rows on the template.
- How Zero Self-Approval holds whatever a module says: `frame/plan.md` *Alternatives considered*, the rows on the commit the module is read at and on a module's stage.
- Whether #147's part (b) is kept as a stage, kept as a check, or dropped: `frame/plan.md` *Alternatives considered*, the rows on the original-against-new comparison.
- Where a check a module names runs, and under what sandbox: `frame/plan.md` *Alternatives considered*, the rows on where a check runs.
- Whether the checks beyond the broad gate stay in this work item: `frame/plan.md` *Alternatives considered*, the rows on the split.
- Whether the pull request check changes: `frame/design.md` *Grounding*, the fact on `inspector:`.

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
| Q1 | Does a work item whose workflow names a repository's own inspector module run its inspection through the daemon's chain on a real `claude` login, with the inspector's role session carrying the module's documents and record template and running on the module's model, and do the gate and the inspection stop where the branch changed the module? The tree and a probe cannot answer it: the run starts a role session of a real `claude`, and the owner's batch for release 0.4.0 of 2026-12-04 ("15개, real은 내가") keeps every run on a real login out of the agents' hands. | a person | Run it on a build of this branch: a repository whose workflow names a module with a document and a template of its own folder and another model than the Owl Chain's inspector's, and one work item run to its inspection; then a commit of the branch that changes the module's document, and the work item run again to the gate. A run that shows the inspection with the document, the template and the model, and the stop at the gate naming the path, closes the row. A run that shows an inspector without the document or the template, or on another model, sends the work back to phase 2. Not run: the promise stands on the cases through the fake adapter and on the case of the launch's arguments, and `gaps.md` names the owner as its answerer. | The build goes on. Phase 2 is verified by its suites, and this work changes no option a role session is launched with but the rules file's documents and the model, which reach Claude Code as they do under the Owl Chain. | open |
