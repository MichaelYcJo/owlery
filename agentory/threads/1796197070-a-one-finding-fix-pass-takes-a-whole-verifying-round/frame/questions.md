# Questions for the planner: a small last fix pass is confirmed by the inspection, not by a verifying round (#544)

The judgments the issue left open that the tree and #579's frame answered, each with where its grounds stand:

- What counts as small: #579's count, read alike by the daemon and the check (`frame/design.md` H1; `frame/plan.md` *Alternatives considered*, the rows on the bound).
- What a reopened finding does: the verdict withholds, and the next step is the verifying round (`frame/design.md` H2; `frame/plan.md` *Alternatives considered*, the rows on an unconfirmed finding).
- Where the issue's `chain.ts#gateBefore` stands: the order in `apps/desktop/src/daemon/chain/step.ts` owes the round, and the gate before a fix pass stays as it is (`frame/design.md` *Grounding*, "The order owes a verifying round after every fix pass").
- That `pr-check` accepts the daemon's confirmation: #579's H3, which this work's records are held to by the cases of *Scope* item 7 (`frame/design.md` *Scope*).
- Whether an inspection stands in for a round over a merge's resolution, which #536's frame left here: it does not (`frame/plan.md` *Alternatives considered*).
- Whether this item is split further under the release's brief: it is not (`frame/design.md` *Scope*, the last item out).

No question stays open.
