# Questions for the planner: 1796198833-a-role-sessions-file-tool-read-waits-for-a-real-run

Judged from the tree, with grounds in `frame/design.md` *Grounding* and `frame/plan.md` *Alternatives considered*, so not asked again: where the stand-in stands (the existing `role:refusal` case, not a new file); that `denyRead` holds the run folder alone and no worktree; that the rule refuses a `read` as `other`.

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
| Q1 | Does Claude Code ask the daemon before a file tool's read of a file inside the session's worktree? The daemon's rule would refuse such a request, so a proofer's `Read` of the worktree would fail; the framer did not run the case, a repository check. | the orchestrator, at the build's run of `role:refusal` | Not asked, the case is green and `docs/architecture.md` gets its added sentence. Asked and refused, the case is red: the build reports it per Scope 3, and the owner decides whether the grant lets the worktree be read by file tools | The case is written to the result "not refused"; where it is red, the build changes no source and reports | open |
