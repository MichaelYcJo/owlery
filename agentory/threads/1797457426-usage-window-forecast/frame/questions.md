# Questions for the planner: the usage panel says when an account's window would reach its limit (#1257)

The ticket left these judgments open, and the tree or the documents answered them:

- Where the values since a reset are kept: `frame/plan.md` *Alternatives considered* row 1.
- Which two values the rate reads: `frame/plan.md` *Alternatives considered* row 4.
- What makes the store bounded: `frame/design.md` S4, and `frame/plan.md` *Alternatives considered* row 17.
- What says that a window reset: `frame/plan.md` *Alternatives considered* row 9.
- Whether the daemon or the window reads the forecast, and whether a time past the reset is sent: `frame/plan.md` *Alternatives considered* row 13.
- What "says nothing where that time falls after the reset" covers: `frame/design.md` S12.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | A shortest span between the two values the rate reads | Should a forecast stand only where the first and the newest value of a window's period arrived some minutes apart? How finely Claude Code gives a window's share, and how often a session hands a value over, decide whether two values close in time give a rate worth showing. No recorded run holds a real share, since the recordings' values were replaced, and no value has been kept on the machine the frame was drawn on (`frame/design.md` G5 and G6). The framer cannot start a Claude Code session to read one, since that spends the person's limit and starts an agent's process. Phase 1's run on the real path reads both. | a measurement | **No shortest span**: a forecast stands for any two values whose arrivals differ, and the row names the time the rate was read from, so the person reads how long it spans; a forecast from values a minute apart can fall far too early. **A shortest span**: a forecast stands only where the two values arrived at least a span apart, the span set from the share's step that phase 1's run reads; the panel says nothing for the first minutes of a period. | **No shortest span**, as `frame/plan.md` *Alternatives considered* row 8 chooses. | **No shortest span**, answered 2026-12-17 by the orchestrator's run on the real path (`gaps.md`): Claude Code hands the share in steps of 0.01 (0.62, then 0.63 sixteen minutes later), and the two values joined one period; the default stands, since the row names the time the rate was read from and the rate's error falls as the span grows |
