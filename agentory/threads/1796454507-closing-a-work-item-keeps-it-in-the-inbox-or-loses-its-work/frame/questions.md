# Questions for the planner: closing a work item keeps it in the inbox or loses its work (#60)

The judgments #60 left open that the tree and the probes answered, each with its grounds where it stands:

- Whether an archive removes the worktree's folder: `plan.md` *Alternatives considered*, the rows of the two choices.
- Where an archived work item's uncommitted and ignored files are kept: `plan.md` *Alternatives considered*, the row of the store in the daemon's run folder, and `frame/design.md` *Grounding*, the stash probe.
- Which ignored files an archive keeps and which it leaves out: `plan.md` *Alternatives considered*, the row of ignored folders and ignored files, and `frame/design.md` *Grounding*, the measures of the ignored entries.
- Where the restored worktree stands: `plan.md` *Alternatives considered*, the row of the same path.

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
| Q1 | After a work item with a Claude Code pane is archived with its folder removed and then restored, does `claude --resume` from a pane of the restored folder find the conversation the pane held before the archive? No agent of this release runs a real `claude` login session, so neither a probe nor the suite's stand-in adapter can answer it. | a person | Yes: the same path is enough, and #61's resume works on a restored work item. No: Claude Code keys the conversation on something the archive did not keep, and a restore needs more than the path, which is a follow-up issue | The restore puts the worktree back at the same path (`plan.md` *Alternatives considered*), and the conversation is taken to be found by that path, as `docs/architecture.md` *What a session survives* reads a conversation back by its session id and folder | open |
