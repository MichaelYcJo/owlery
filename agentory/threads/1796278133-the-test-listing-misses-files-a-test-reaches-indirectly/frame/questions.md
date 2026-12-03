# Questions for the planner: the test listing misses files a test reaches through another script, a folder python runs or a template it opens

The tree answered these judgments the ticket left open. Each points at where its grounds stand:

- Which kinds of reach the listing follows: `frame/design.md` *Scope* items 1, 5 and 6, and `frame/plan.md` *Alternatives considered* A1 to A5.
- How a reach that bypasses the map stops recurring: `frame/plan.md` A6 to A8.
- Whether the guard measures before it refuses: `frame/plan.md` A24 to A26.
- Whether Python's imports are followed: `frame/plan.md` A5.
- Which reaches stay unfollowed: `frame/design.md` *Scope*, the part *Out, with why*.
- Whether the work is split: `frame/plan.md` A15.

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
| Q1 | Does the `screenshots` entry of `Check inputs` take the rest of `apps/desktop/src/daemon/`, beyond `chain/says.ts`? The window draws sentences of other daemon modules too, such as the decisions record's text and the routing's lines. The tree states the rule, which is that the run is owed where the diff changes what the window draws (`CLAUDE.md`), and it gives the cost: 24 more of 111 desktop commits since 2026-11-24 would owe a run (`frame/design.md` G8). It does not give how much of the owner's machine time a shot's freshness is worth, which is the owner's to weigh. | a person | (a) `apps/desktop/src/main/` and `apps/desktop/src/daemon/chain/says.ts` only: a daemon sentence from another module can change with no run owed. (b) `apps/desktop/src/daemon/` whole: about a fifth more desktop commits owe a run, most of which change no shot. | (a) | answered 2026-12-03 by the owner, in this session: "(a) main/ + says.ts만 (Recommended)" |
| Q2 | May the orchestrator take one whole run of the suite, `test` then `test:app`, with `OWLERY_REACHES` set, after phase 2 and before phase 3? `docs/testing.md` *The runs of a work item* gives a work item whole runs only at the broad gate and at `check`, and that rule is the owner's. The run's grounds stand in `frame/plan.md` A24: the run counts the undeclared reaches once, before any refusal, so the broad gate does not discover them one fix pass at a time inside the capped review loop. The tree does not say whether one more whole run of the owner's machine is worth that, which is the owner's to weigh. | a person | (a) Take the run: one whole run more, and phase 3's size is known before it starts. (b) No run: phase 3 turns on the refusing arm over G2's sample, and the broad gate finds the rest, one fix pass at a time. | (a) | answered 2026-12-03 by the owner, in this session, after the run was taken at `0bbe4e12`: "승인, 닫기 (Recommended)" |
