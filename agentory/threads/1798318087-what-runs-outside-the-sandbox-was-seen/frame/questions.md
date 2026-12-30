# Questions for the planner: what runs outside the sandbox was seen (#314, #2028)

Judgments the issues left open that the tree answered:

- Which of #314's three ways holds the hooks: `frame/plan.md` *Alternatives considered*, the first row, on `frame/grounding.md` F1 and F2.
- Whether the planted program can start after a Continue whose start is refused (#314's comment of 2026-12-25): `frame/grounding.md` F5.
- Whether the broad gate loads a file a session wrote below `node_modules` (#2028's first *Done when* item): `frame/grounding.md` F6.
- Which of #2028's two ways holds the gate: the first where a setup runs in the repository's new worktrees, and the second elsewhere. `frame/plan.md` *Alternatives considered*, the rows that open "Where a setup runs in the repository's new worktrees" and "Where no setup runs there", on `frame/grounding.md` F6, F10, F15 and F17. It is the frame's own judgment after the orchestrator's reading of 2026-12-27, and no row asks a person. The numbers Q2 and Q3 stay as they were, since the other files cite them.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q2 | How long one checkout and its setup add to a gate of this repository | The time is that of `git worktree add` and `pnpm install` in a new checkout of this repository. `install` is a heavy command that takes its turn on the machine, the machine ran the release's checks while the frame was drawn, and a framer runs no command of the repository's. | a measurement | **Under a tenth of the gate's own time**: nothing changes. **More**: the orchestrator weighs the kept checkout of `frame/design.md` *What the daemon could do beyond the issue*, as an issue of its own. | Phases 4 to 6 as framed; the run on the real path of phase 5 times it. | open |
| Q3 | Whether this repository's listing command runs under a crafter's sandbox | `node apps/desktop/scripts/tests-reading.mjs` has to run with no host but the loopback, no terminal and no read of other processes. Only a sandboxed role session shows it, and a subagent can start none. | a measurement | **It runs**: nothing changes. **It does not**: a crafter of this repository gets no list of test files from the command and says so in its report; the orchestrator files what the script needs as an issue. | Phase 3 as framed; the run on the real path of phase 3 answers it. | answered 2026-12-30: it runs, as `gaps.md` row 4 says |
