# Questions for the planner: a test file run alone waits for the machine's turn (#474)

The judgments the issue left open that the tree answered, each with where its grounds stand:

- How a run outside an Owlery pane takes the machine's turn: `frame/plan.md` *Alternatives considered* rows 1 to 4.
- What a run does where the holder of the turn has died: `frame/design.md` *Grounding*, the probe, and the rows H4 and H5.
- What the turn is made of: `frame/plan.md` *Alternatives considered* rows 5 and 6.
- Which runs wait: `frame/design.md` *Data & interfaces*, *The sort*, and `frame/plan.md` *Alternatives considered* row 7.
- Whether a machine whose limit lets several heavy commands run lets several heavy runs of the suite run: `frame/plan.md` *Alternatives considered* row 8.
- Whether the daemon's keeper of turns stays: `frame/plan.md` *Alternatives considered* row 9.
- Which prompt of a role session named a `ps` read: `frame/design.md` *Grounding*, the search.
- Where this work meets issue #472: `frame/plan.md` *Overlap with the release*.

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
| Q1 | How does the case of E6 make a bind fail with a code other than `EADDRINUSE`? The tree holds no case that does, and which bind a system refuses differs between a person's Mac and a runner of `check`, so no probe on one machine answers for both. | the work | (a) `OWLERY_TEST_TURN_PORT` holding a value that is no port number, which reaches E6 through `turnPort` and binds nothing. (b) A listen function the case hands `takeTurn`, which fails with a code the case chooses. (c) A port the system refuses, which holds on one system and not on another. | (a) for the launcher's own run, and (b) for the code's arm in `takeTurn`. Not (c). | answered by the work: phase 1 builds (a) and (b) (`trail/phases/phase-1.md`) |
| Q2 | Does a command in a role session's sandbox bind and reach the loopback port? `claude.ts#sandboxOf` sets `allowLocalBinding: true`, and only a real role session shows what Claude Code's sandbox does with it, which no subagent can start. | a measurement | Bound: a heavy run in a role session waits as anywhere (H1, H2). Refused: it says the sentence of E6 and starts. Either is built by phase 1, and such a session leaves `pty` and `app` files to the broad gate in any case. | Build both arms, as the design does. The orchestrator reads which one holds at the next real run of a role session. | open |
