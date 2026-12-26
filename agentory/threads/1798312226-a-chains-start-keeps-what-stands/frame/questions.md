# Questions for the planner: a start of the chain keeps what stands

What the issues left open and the tree answered, so that nobody opens it again:

- Whether the start refuses or commits a loose verdict (#2054): `plan.md` *Alternatives considered*, "A start is refused over a loose record".
- Which other records are lost in the same way (#2054): `grounding.md` *Facts*, "The records a stage writes whole".
- Which reading the window and the start share (#2054): `plan.md` *Alternatives considered*, "The daemon gives the head's verdict".
- What is read after round 1's record names a commit (#2055): `plan.md` *Alternatives considered*, "After round 1, a recorded commit gives way".
- Whether the check on GitHub takes the verdict's new word (#2055): `grounding.md` *Facts*, "The check on GitHub reads the base".
- What keeps the hold on a start from lasting for good (#2050): `plan.md` *Alternatives considered*, "The daemon keeps, for each live pane".

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | What Claude Code tells its hooks when a background agent is stopped | Which events come when an agent in the background ends, when the session stops it, when the person stops it in the pane, and when a turn is interrupted; and whether an entry of `background_tasks` carries the agent's `agent_id`. The hooks reference does not say, and a run that shows it starts agents, which the framer may not. The orchestrator takes the run before phase 3's spawn, as `plan.md` *Phases* gives it | a measurement | **An event or a turn comes at every end, with one id**: phase 3 builds the set as decided and reads no log. **No event and no turn comes where the person stops an agent**: phase 3 also reads that end from the session's log. **The ids differ**: the list at a turn's end decides by whether it holds an agent at all. The last two can hold at once | **An event or a turn comes at every end, with one id** | open |
