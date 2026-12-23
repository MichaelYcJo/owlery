# Questions for the planner: fixed waits whose fact is an arrival

What the issue left open and the tree or a probe answered:

- Which waits stand for an arrival: `frame/design.md` *The waits that change*, by the criterion of the first row of `frame/plan.md` *Alternatives considered*.
- Whether the work is cut: `frame/plan.md` *Alternatives considered*, the row on one pull request.
- Whether a check keeps a new one out: `frame/plan.md` *Alternatives considered*, the row on the check.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| 1 | Whether the nine waits on a real Claude Code session stand | Nine waits in `pane-session.test.ts`, `pane-memory.test.ts` and `pane-status-line.test.ts` give a real Claude Code session time to draw or to take a line. Only a person's command starts these files, on the person's own login. No probe can run here, since it would spend that person's usage and need their sign-in | a person | **They stand**: a slow start of the CLI can fail such a run, and the person starts it again. **They wait on the CLI's screen**: a run ends sooner, a new release of the CLI that words its screen otherwise breaks the files, and the person has to start each file to see the change hold | They stand | **They stand**, the default taken 2026-12-23: the owner asked that the run go to its end with no stop |
