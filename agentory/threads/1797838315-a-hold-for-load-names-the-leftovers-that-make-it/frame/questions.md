# Questions for the planner: a hold or a rerun for load names the load that leftovers of an earlier gate make (#603)

The tree answered these judgments that the ticket left open, so none is a row here:

- Whether a hold for load still stands to name the leftovers at: `frame/design.md` G1.
- Which processes count as leftovers of earlier runs: `plan.md` *Alternatives considered*, the rows on what a leftover is and on the run that just failed.
- What the load they make is measured by: `plan.md` *Alternatives considered*, the rows on `%cpu`.
- Which reading of the processes the work takes, and where its code stands: `plan.md` *Alternatives considered*, the rows on #602's one reading and on `gate-leftovers.ts`.
- Which sentences carry the facts: `frame/design.md` *Scope* item 3 and `plan.md` *Alternatives considered*, the rows on the chain's sentence.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | Whether this work also ends the leftovers it names | The issue asks the daemon to name the processes earlier runs left when it reruns a gate for load. Ending them is the change of what makes that load (`frame/design.md` G6), and no open issue holds it. Which processes the daemon may end on a person's machine is a decision about what the product does, which neither the tree nor a probe answers. Should this work end them too? | a person | **Name only**: the frame as written; the second run still meets the leftovers' load, and the sentences let a person and the inspector read it; ending them goes to an issue of its own under #1303 (`frame/design.md` *What the daemon could do beyond the issue* item 1). **Name and end**: before the second run asks for its turn, Owlery ends each leftover of an earlier run and the sentences say it ended them; this adds a phase, and risks ending a detached process of a run that runs beside, or a person's own process whose parent is 1 and whose arguments name a run's folder (`plan.md` *Alternatives considered*). | **Name only** | open |
