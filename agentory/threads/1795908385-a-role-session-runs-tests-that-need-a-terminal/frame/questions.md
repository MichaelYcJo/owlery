# Questions for the planner: a role session runs a repository's tests that need a terminal

The judgments the issue left open that the tree and the probes answered, each with its grounds where they stand:

- Whether `sandbox.allowPty` given through `--settings` reaches the sandbox: `frame/design.md` *What was measured, and how*, the rows on a pseudo-terminal with `allowPty`, on `node-pty`, and on Claude Code 2.1.329.
- Whether a role is granted a terminal device: `frame/plan.md` *Alternatives considered*, the rows on `allowPty` and on `excludedCommands`.
- Which Unix sockets a role's commands bind, and where: `frame/design.md` *What was measured, and how*, the rows on `allowUnixSockets`, on a connection outside the granted folder and on `TMPDIR`; `frame/plan.md` *Alternatives considered*, the rows on `allowAllUnixSockets`, on `/tmp/claude-<uid>`, on the worktree, and on keeping no socket grant.
- Which tests a crafter leaves to the broad gate, and how it reports them: `frame/design.md` *Scope* item 6 and `## Rule changes` on `docs/testing.md`; `frame/plan.md` *Alternatives considered*, the row on leaving a test only where its output names a refusal.
- Whether the work item's subject is the code or the policy root: the code, so the rules go to `## Rule changes` (`frame/design.md` *Grounding*, the rows on `docs/architecture.md` and `docs/testing.md`).

No row needs a person.

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
| Q1 | Why does `apps/desktop/test/chain-pull-request.test.ts` fail at its world's build inside a crafter's sandbox, with the socket grant and `TMPDIR` in the granted folder, and pass outside it? The probe printed no refusal and `log show` held none. `ps` and `sysctl` are refused in the sandbox and `heavy-runs.ts` runs `/bin/ps` (`frame/design.md` *What was measured, and how*), but which call stopped the chain was not shown. Finding it means changing the test run to print the daemon's error, which a framer's probe does not do to the repository's code | the work: phase 1, which runs the crafter's refusal case and can run one more file in the same stand-in harness | The cause is a refusal the definition already names (`ps`, `sysctl`): nothing changes, and phase 1's record names it. Another cause the sandbox holds: the phase record names it, and the framer folds it into *Scope* item 6's list of refusals. A cause outside the sandbox: an issue of its own | `docs/testing.md`'s rule leaves the layer `pty` to the broad gate whatever the cause, so the build does not wait on the answer | answered by phase 1: `/bin/ps` cannot be spawned in the sandbox, and `heavy-runs.ts#watchMemory` throws its `EPERM` at the call, which stops the chain after round 1; the default holds (`trail/phases/phase-1.md`) |
