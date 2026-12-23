# Questions for the planner: the screenshot run ends with every shot (#1209)

The ticket left these open, and the tree or a probe answered them:

- What makes the wait fail, and whether the daemon loses its answer: `frame/grounding.md` F1 to F4.
- Whether the build collision is this issue's: `frame/grounding.md` F17.
- Which form the limit takes: `frame/plan.md` *Alternatives considered*, the rows on each theme's case and on the limit.
- Whether the slowed run fits: `frame/grounding.md` F6, and H1 of `frame/design.md`.

No row needs a person's answer.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | The time of a whole run on a calm machine | How long does each case of a run of all three themes take with nothing beside it? The framer's runs shared the machine with other agents, and a measuring run takes every slot and would have held those agents up. The orchestrator takes it after phase 2, with `sysctl -n vm.loadavg` before and after: `OWLERY_TEST_ALONE=1 OWLERY_CASE_TIMES=<file> OWLERY_SCREENSHOT_THEMES=all pnpm --filter @owlery/desktop run screenshots`. | a measurement | **At most half of each limit**: the 5,000 ms stands, and its comment gains this run's date, commit and times. **More than half of a limit**: the constant is raised until the run is at most half, and both editions of the rule in `docs/design.md` follow. | At most half of each limit: the framer's run gives 188 s for a theme against a limit of 1,000 s. | answered 2026-12-23 by the orchestrator's run at `e436d3f13`, with a load of 5.8 before and 6.5 after: 154.1 s, 150.9 s and 163.5 s for the three themes of 1,000 s each, and 17.9 s of 150 s for the proposal's case. **At most half of each limit**, so the 5,000 ms stands |
| Q2 | The time of a whole slowed theme | Does a whole slowed run of Night watch stay at or under half of its case's limit? The framer measured eleven shots of it, since the whole takes about eight minutes and the machine was shared. Each phase's crafter reads it from the slowed run its phase takes. | a measurement | **At or under half**: the 5,000 ms stands. **Over half and it ends**: the constant is raised until the run is at most half, and both editions of the rule in `docs/design.md` follow. | At or under half: about 455 s against 1,000 s. | answered 2026-12-23 by phase 2's slowed run at `dd352bd5f`: 468.6 s of 1,000 s. **At or under half**, so the 5,000 ms stands |
