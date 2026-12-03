# Questions for the planner: the inbox tells each work item's state on one line (#56)

The issue left these judgments open, and the tree answered each. The grounds stand where each line points, and are not restated here.

- Whether the daemon or the window composes the state: the daemon, through a rule the window also runs where the state is absent. `frame/plan.md` *Alternatives considered*, the first five rows.
- Whether an inspection lapsed is a state of its own: yes. *Alternatives considered*, the row "Inspection lapsed" as a moment of "Needs you".
- Whether a heavy decision, a carried question or a step left makes a line wait: no. *Alternatives considered*, the row on a heavy decision unread.
- What a line under the cap on agents shows: `working`, `stage`, with the machine's wait in its words. `frame/design.md` *Scope* item 3, and *Alternatives considered*, the row on the queue.
- What a route that never reaches `cleared` shows: `finished`, `reviewed`, or what a direct work item's pane gives. *Scope* item 3.
- Which state wins where a pane and a chain disagree: H1's order. `frame/design.md` *Data & interfaces*.
- Whether the look keeps the state: yes. *Alternatives considered*, the rows on the look.
- What the bell counts, the groups' order and the keys between states. *Alternatives considered*, the rows on the bell, the order and the keys.

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
| Q1 | Done when 1 says "exactly one of the four states", and the re-triage adds routes that never reach `cleared` and lines a person drives with no chain. The frame builds six: the four, with "Finished" and "Asleep". The tree cannot say whether the owner's "four" meant the hand-over's states or every line's, and no probe answers what a person wants to read. | a person | Six: every line has a state that says what it is, and *Foundation* is rewritten to six (`frame/design.md` *Rule changes*). Four: a finished pane and a route with no inspector must take one of the four, which shows `cleared` without an inspection or spends the signal on a person who owes nothing | Six | open |
| Q2 | Whether the screenshot run's scene already holds a line in each of the six groups, as *Scope* item 10 takes it to: the finished work item under "Cleared", the reviewed and the judged-direct ones under "Finished". Only the run, which builds the scene, shows which group each line takes. | a measurement | They do: the inbox's shot shows the six groups and the scene is unchanged. One is missing: the scene gains a work item in that group, and since `docs/design.md` *A pull request that changes the window carries its screenshots* names the scene's work items, phase 4 records it as a gap for the framer to fold as a rule change | They do | answered 2026-12-03 by a measurement, phase 4's screenshot run (`trail/phases/phase-4.md`): the scene holds a line in each of the six groups, so the default held and the scene is unchanged |
