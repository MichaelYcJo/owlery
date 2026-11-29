# Questions for the planner: a Claude Code pane of a work item made from an issue is told where the issue's record is

The issue left these judgments open, and the tree answered each:

- How the pane is told, and on which panes: `frame/plan.md` *Alternatives considered*, the chosen row, and `frame/design.md` *Grounding*, the probe of the two append options (executed).
- Whether the path is relative or absolute: `frame/plan.md` *Alternatives considered*, the last row.
- Whether a pane that carries no head is told too: `frame/design.md` *Grounding*, the first policy row.
- Whether the record's text is trusted as instructions: `frame/design.md` *Grounding*, the row on `agents/framer.md` and `agents/inspector.md`.

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
| Q1 | Which work item builds #399: phase 2 of #397's work item (`origin/feat/397-an-issue-made-work-item-is-easier-to-start-and-to-read`, framed with #399 and waiting for #220), or this one? The tree says another branch holds the issue, and `CLAUDE.md` says that line of work stops and is reported. Neither says which branch is to keep it: that is a choice about the release's pull requests, and no probe can make it | a person | **#397 keeps it**: this work item closes without a build, and its frame stands as a second reading of the same design. **This item takes it**: #397's phase 2 and its *Scope* items 8 and 9 leave its frame by a fold, its pull request closes #397 alone, and #397 can go out without waiting on #220 for this part | #397 keeps it. This work item starts no build, and its orchestrator reports the duplicate | open |
| Q2 | Does an interactive pane, and Claude Code 2.1.329 (the minimum version), take `--append-system-prompt` beside `--append-system-prompt-file` as 2.1.332's `claude -p` did? This session runs no interactive terminal (the sandbox refuses it a terminal device) and holds only 2.1.332 | a measurement | **Yes**: nothing changes. **No on 2.1.329**: the minimum version rises, or the build takes *One file per launch* | The build probes an interactive pane once on the installed version, records it in its phase record, and keeps the minimum version | open |
