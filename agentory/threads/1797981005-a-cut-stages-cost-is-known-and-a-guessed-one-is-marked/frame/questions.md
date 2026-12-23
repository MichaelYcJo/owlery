# Questions for the planner: a cut stage's cost is known, and a guessed one is marked

The judgments the issue left open, and where their grounds stand:

- Where the dollars of a cut stage come from, and whether Owlery computes any: the first row of `frame/plan.md` *Alternatives considered*, and the first row of `frame/grounding.md` *Alternatives dropped*.
- What each end of a session leaves to read, and whether the usage by message adds up: `frame/grounding.md` *Facts*, F8 to F14.
- Whether an agent reports what it used after a stop, the row release 0.0.2's settle carried here: `frame/grounding.md` *Facts*, F8.
- Whether the call the stop cut is counted: the fourth row of `frame/plan.md` *Alternatives considered*.
- Whether a guess counts in a budget and in the expected spend: the sixth row of `frame/plan.md` *Alternatives considered*.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | How often a stopped CLI is killed before it wrote its total | A stop kills the CLI 2 s after its signal. The framer's stops took 0.8 s at most while the parent read the output, with short conversations, and about 2.1 s where the parent had been killed, an end after which the next daemon waits 10 s. A long conversation on a machine under load may take longer, and its stage then keeps tokens and no cost. No probe could show it: a long conversation on a real login costs the owner money, and a load on the machine would disturb the agents that share it. | a measurement | **Keep 2 s**: such a stage says "No cost reported". **Wait longer**: fewer stages lose their cost, and a stop, a delete of a work item and the daemon's close each may take that much longer. | **Keep 2 s**. The ledger answers it by itself after the release: count the entries with `stopped` set, a session and tokens but no cost. | open |
