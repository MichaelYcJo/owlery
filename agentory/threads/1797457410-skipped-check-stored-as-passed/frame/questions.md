# Questions for the planner: the daemon stores a check GitHub skipped as passed (#1375)

The issue left these judgments open, and the tree or a command answered each. They are not reopened here:

- What GitHub gives for a job it skipped, and whether a reading by status alone tells it apart: `frame/design.md` G2.
- Whether a skipped check still lets Owlery's merges through, since a pull request into a release branch skips jobs by design: `frame/plan.md` *Alternatives considered*, the rows opening "The pull request's one result keeps its four values" and "The result reads a skipped check as no pass".
- Whether the store keeps `passed` with a mark beside it, which an earlier build would still read: `frame/plan.md` *Alternatives considered*, the row opening "The state stays `passed`".
- Whether a check that concluded `NEUTRAL` belongs to the same fix: `frame/design.md` *Scope*, Out, and `frame/plan.md` *Alternatives considered*, the row opening "A check that concluded `NEUTRAL`".
- What "its line" says of a skipped job: `frame/design.md` S6.

No question stands open for a person, a measurement or the work. The issue's two *Done when* items are shown by phase 2's runs, which spawn no agent and need no platform the build's machine lacks.
