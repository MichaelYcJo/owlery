# Questions for the planner: the phone reaches the desk through an opt-in Cloudflare relay (#715)

The judgments #715 left open that the sources answered, each with its grounds where they stand:

- Whether Cloudflare's paid plan has a spending stop: it has one since its pages of 2026-11-13, which does not stop messages on open connections (`frame/design.md` *Grounding*, the weighing's row on a spending stop).
- The free plan's daily limits besides requests, duration and CPU (`frame/design.md` *Grounding*, the weighing's rows on what the plan gives, duration and CPU).
- Whether each pairing's cap waits for stage 2 (`plan.md` *Alternatives considered*, the rows on a daily share).
- Who records a cap-hit day (`plan.md` *Alternatives considered*, the rows on the relay's record, the daemons and Cloudflare's analytics).
- What *Measure before building* owes (`frame/design.md` *Scope* item 4).

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
| Q1 | Does the Workers Free plan's limit of 100,000 Durable Objects requests a day count incoming WebSocket messages twenty to one, as Cloudflare bills them, or one to one? No Cloudflare page says (`frame/design.md` *Grounding*, the weighing's row on incoming messages). A probe needs a Cloudflare account and a deployed Durable Object, an act that leaves the machine, which no framer takes | a person | Twenty to one: a free day holds about 2,000,000 incoming messages, about 555 phone-hours at one message a second. One to one: about 100,000, about 28 phone-hours. Either can be asked of Cloudflare, or read by the measurement of `docs/architecture.md` *Measure before building* that this design adds | Every figure and share stands on one to one; the documents leave the answer to the measurement before milestone 6 builds the relay | open |
| Q2 | Does upgrading the account to Workers Paid lift the free daily limit the same UTC day? No Cloudflare page says; one community thread reports a re-upgrade that cleared Error 1027 (`frame/design.md` *Grounding*, the weighing's row on upgrading). Finding out needs an account at its limit | a person | Yes: stage 2's paid plan can also end a cap-hit day early. No: an upgrade helps from the next day | The documents promise no same-day return of the relay, and stage 2 starts from the cap-hit count, not as a same-day switch | open |
| Q3 | How many cap-hit days start the weighing of stage 2? It is a value the owner is accountable for, since it sets when Owlery starts to weigh paying or running a server | a person | Three in any seven days in a row: reads a growing trend within a week. Any one day: starts on a single spike. A count a month: sees the trend weeks late | Three in any seven days in a row, as the documents state (`plan.md` *Alternatives considered*) | open |
