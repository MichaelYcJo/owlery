# Questions for the planner: #1062, R11 of `apps/desktop/test/suite-turn.test.ts` asserts which of two runs starts first

The ticket left these open, and the tree or a probe answered them:

- What decides which of the two stand-ins marks its start first: `frame/design.md` G1, with G2's probe.
- Whether the case asserts only an order the launcher guarantees, or the launcher guarantees the order the case asserts: the two `chosen` rows and the launcher's `rejected` row of `plan.md` *Alternatives considered*.

No question stands open. The only narrowing the owner might want would keep the work to the symptom, by a retry or a rerun of R11, and the frame already changes the case alone, which is the smallest change of what produces the failure (`plan.md` *Alternatives considered*, the row of a wait or a retry).
