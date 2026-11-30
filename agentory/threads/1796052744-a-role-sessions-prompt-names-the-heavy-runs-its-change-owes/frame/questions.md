# Questions for the planner: a role session's prompt names the heavy runs its change owes (#472)

The judgments the issue left open that the tree answered, each with its grounds where it stands:

- What "since the command's last run" reads: `frame/plan.md` Alternatives rows A1, A2 and A4, and `frame/design.md` G7 and G8.
- Where "the views whose shots the work item commits" are read: `frame/plan.md` Alternatives row A6, and `frame/design.md` G11.
- The listing's shape, and Owlery's own listing: `frame/plan.md` Alternatives rows A7, A8 and A9, and `frame/design.md` G12 and G13.
- The key's name, `Tests reading paths`: `frame/plan.md` Alternatives row A10.
- Owlery's own entries of `Check inputs`: `frame/design.md` G3, G10 and G15.
- Whether the prompts' block reaches a pane: `frame/design.md` G5.

No row needs a person.

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
| Q1 | How many changed paths of one command, and how many listed test files, does the block name before its line that counts the rest, and how long may the listing run before the daemon ends it? A prompt's length and a stage's wait meet in it, and both show only once the block is built over a real merge's diff. | the work | A smaller cut keeps the prompt short and sends the crafter to git for the rest; a larger one names more and costs the prompt's length. A shorter limit fails a slow listing sooner, and the block then names no file | 20 paths and 20 files, and `LISTING_LIMIT_MS` of 120 s; phase 1 records in `trail/phases/phase-1.md` what it set and why | answered 2026-12-01 by the work, phase 1, on its default: 20 changed paths of one command, 20 listed test files, and `LISTING_LIMIT_MS` 120 s (`trail/phases/phase-1.md`; `chain.ts#HEAVY_RUNS_NAMED`, pinned by its cases) |
| Q2 | What do Owlery's `tests-reading.mjs` take in time and memory through the script, and does it run in a crafter's role session, under the operating system's sandbox, for the paths the crafter changed? The probe of `frame/design.md` G12 timed the Node API call outside any sandbox; no subagent here can start a role session of Owlery's daemon. | a measurement | Where it runs in the sandbox, the crafter lists its own paths as the prompt says. Where the sandbox refuses it, the crafter writes the refusal as one row of `gaps.md` *Not verified* naming the broad gate, as `agents/crafter.md` *A test the sandbox refuses is left to the broad gate, and named* says of a test | Phase 2 timed the script, and ran it under a `sandbox-exec` profile that refuses writes outside the temporary folders and the network (`trail/phases/phase-2.md` *`frame/questions.md` Q2, measured*). A run under Claude Code's own sandbox of a role session waits for the first build stage that meets it, which records the result in its phase record | open |
