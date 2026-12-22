# Questions for the planner: 1797902740-a-crafter-opens-the-section-each-step-names

What the issue left open and the tree answered:

- Whether a crafter opens the file at its first step or starts with it: `frame/grounding.md` F1.
- Whether the verify skill leaves a build's launch too: the second row of `frame/plan.md` *Alternatives considered*.
- Where each role's form of a search stands: the third row there.
- Whether `a77887e2` is taken: `frame/grounding.md` F9.
- Whether a release in `taken.json` moves: `frame/grounding.md` F10.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | Whether a build that opens parts costs less than one that carries both skills | Does a build of one fixture use fewer cache-read and cache-write tokens with phase 2 than without it, by more than the spread between two runs of one tree? The tree gives the bytes (`frame/grounding.md` F3) and an estimate near 5 % (F4). No probe of the framer's could run it, because `role:run:crafter` starts agent sessions on a person's login. The orchestrator runs it with a tree of phase 1 and with the head of phase 2, twice each, and sums `usage.models` for each kept entry | a measurement | **Keep the cut**: the head's sums stand below, or inside the spread with the parts opened as the steps say. Nothing more is built. **Carry the two skills again**: the head's sums stand above by more than the spread. The two lines of H1, the two items of `## Rule changes` and the openings of H3 and H4 go back, and the crafter's steps stay, since rule 24 reads a carried part in place | **Keep the cut**. The build does not wait for the runs | answered 2026-12-22 by the orchestrator's measurement: **Keep the cut**. Both phases of the fixture's build cost 1.15 and 1.05 US dollars with the two skills carried (ae201d823) and 1.12 and 1.14 with the parts opened (e9a2a524c). Cache reads were 706,100 and 739,929 tokens against 674,680 and 779,832, and cache writes 95,741 and 83,554 against 91,748 and 91,274. The means of the two trees stand within the spread of the runs, and by run the head's second stands above both of the carried tree in tokens and between them in dollars, so no saving is shown and none is claimed. The four sessions with nothing carried listed both files' headings, then opened the parts of every step in one or two calls at the start, which is most of the implement skill and over half of the verify skill |
