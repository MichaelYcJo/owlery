# Phase 1: 1797363383-stage-and-work-item-budget

## What this phase found

**The frame held for this phase.** Each path of `frame/plan.md` *Technical context* that this phase touches stands at the commit the framer read, and `frame/design.md` handovers H1, H2 and H3 were built as stated. `frame/design.md` *Grounding* G4 and G5 were read again on the real CLI through the adapter (below), and the CLI printed what they state. Judged against `frame/design.md` *Data & interfaces* and `docs/architecture.md` *Agent adapters*.

**What was built where the frame left room, and who reads it.** Each choice below stands in the code, and phase 3's builder reads it.

- `RoleLaunch` gains an optional `budgetUsd`, set from `RoleStart.budgetUsd` where the start gives one, so a launch that holds no cap keeps the shape every existing case builds. Judged against H1: the option is passed as `--max-budget-usd` and only for a role launch.
- `eventsForLine` gains an optional fourth parameter, a map of the model calls that opened and have not closed (`OpenCalls`), which the run of one session keeps. The frame says the adapter pairs a call's `message_start` with its `message_delta` by `api_message_id`, and a line-by-line reader needs that state somewhere. Without the map a `stream_event` line gives no event, so every caller that passes none reads what it read before. Judged against H3.
- A `stream_event` line that names no call by `api_message_id` is read as no call, since the probe of G5 showed the id on every such line and a pairing by anything else would be a guess. A `message_start` that names no model gives no `used` event later, and a `message_delta` with no numeric `output_tokens` gives a `used` event whose output count is null. Judged against H3: "one model in `models`".
- The `used` event of a call can arrive after the `text` event of the call's answer and before the turn's `result`, as the real run below shows, because the CLI prints the `assistant` line when the block closes and the `message_delta` after it. Phase 3 counts on the order "before the `result`" alone.
- A `result` ended at the cap carries `text` as `""`, since the CLI prints no `result` text for the subtype `error_max_budget_usd` (G4). The error sentence of such a stage is phase 3's to build from the budget and `usage`, and the CLI's own `errors` line is not read.
- The fake adapter takes its calls from a new option `calls`, each a `FakeCall` of the call's usage and its cost in dollars. It reports each call as a `used` event after the session's work and before the first piece of its answer. Where the start's `budgetUsd` is reached by the sum of the costs, the turn ends at that call: an error result with `budget` set, a usage that adds up the calls made by model with their cost, and exit 1, as the CLI does (G4). The frame left the fake's shape to the build (`frame/design.md` *Scope* item 1). Phase 3's daemon cases read it.
- `apps/desktop/src/daemon/daemon-role-sessions.ts` returns at a `used` event and keeps nothing of it. This is one line of the daemon, which *Scope* item 5 gives to phase 3. It stands here because a `used` event reaching the session's result path would end a session at its first call, since `--include-partial-messages` is now on for every role. Phase 3 replaces the line with the count.
- The `--max-budget-usd` and `--include-partial-messages` rows of `docs/architecture.md` *Options for launching Claude Code* and `docs/architecture.ko.md` *Claude Code를 띄우는 옵션* were written as `frame/design.md` `## Rule changes` gives them. The row of `--max-budget-usd` already says what phase 3 builds, as the frame states the rule once.

**No other departure from the frame, and no `chosen` row or handover the build could not keep.** No statement of `routing.md` or of a frame line HEAD contradicts was found in this phase.

**The real path was run on Claude Code 2.1.347 with a stand-in API and a dummy key.** The adapter of this tree launched the real CLI, through a wrapper the lookup named that set the stand-in's address, as a proofer with a start's `budgetUsd` of 0.01 and a stand-in call of 200,000 input tokens. The CLI ended the turn after one call. The adapter reported one `used` event with output 777, the final count of the call's `message_delta`, and then a `result` with `isError` true, `budget` true, `text` empty and the usage of the turn, then `exit` 1. A run with no cap reported two `used` events whose output counts, 777 and 5, add up to the 782 the `result` carries, and a `result` with no `budget`. `pnpm run role:refusal` in `apps/desktop`, a role launched on the real CLI against a stand-in model through the daemon, passed with the new launch, and its stream held `stream_event` lines. No run held a real login.

**Seen red.** `agentic red` with the four changed source files written back as the commit before the phase held them, over the files of the new cases. Six cases failed there and the run ended red.

```
agentic red --from 40580a6cb --tests "node apps/desktop/scripts/test-in-electron.mjs test/claude-launch.test.ts test/claude-streams.test.ts test/claude-role-launch.test.ts test/fake-adapter.test.ts" <the four changed files of apps/desktop/src/daemon>
agentic red: red (exit 1 with the paths as 40580a6cb holds them, exit 0 at HEAD de91ca232; 0 of 4 paths did not stand at 40580a6cb, and 0 files of HEAD's were taken out; 5.9s)
```

One new case passes against the code before the phase, since it asserts that nothing is read: the case of `test/claude-streams.test.ts` that opens "reads no call's counts without a record of the open calls". It was shown red with only one guard removed at a time, by the batch below: mutant 7 (the check of the event's kind) fails it with `content_block_delta: expected [ { type: 'used', ... } ] to deeply equal []`, and mutant 9 (the check of `api_message_id`) fails it with `expected 2 to be 1`. The case of `test/daemon-role-sessions-ledger.test.ts` that holds `used` events to no state was seen red by deleting the one line that returns at them.

**Mutation claims.** The twelve mutants of `apps/desktop/src/daemon/adapters/claude.ts` each break one unit this phase adds: the always-on option, the cap's option and its amount and its guard, the subtype of the cap, the marking of converted cost, the closing of a call, the check of the event's kind, the check of the model, the check of the id, the reading of a line with no map, the output count and the cache counts. The seven of `apps/desktop/src/daemon/adapters/fake.ts` break the cap's comparison, `budget` and `isError` of its result, its exit code, the summing of output counts, the cost of a model and the `used` event's usage.

```
agentic mutate apps/desktop/src/daemon/adapters/claude.ts <twelve --replace pairs> --tests "node apps/desktop/scripts/test-in-electron.mjs test/claude-launch.test.ts test/claude-streams.test.ts test/claude-role-launch.test.ts --bail 1" --out <scratch>
agentic mutate: 12 mutants, 12 red, 0 SURVIVED, 0 with no verdict (10.9s)
```

```
agentic mutate apps/desktop/src/daemon/adapters/fake.ts <seven --replace pairs> --tests "node apps/desktop/scripts/test-in-electron.mjs test/fake-adapter.test.ts --bail 1" --out <scratch>
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (6.2s)
```

The seam between the adapter and the daemon, where a `used` event reaches the session's handler, was broken by deleting the line that returns at it.

```
agentic mutate apps/desktop/src/daemon/daemon-role-sessions.ts --replace '      if (event.type === "used") return;' '' --tests "node apps/desktop/scripts/test-in-electron.mjs test/daemon-role-sessions-ledger.test.ts --bail 1" --out <scratch>
red: the cases failed against the mutation (exit 1, 7.0s)
```

The other seam of the diff, the CLI's launch and its stream, is held by the cases of `test/claude-role-launch.test.ts` that run a stand-in CLI script, which the mutants of `claude.ts` above broke.

**Suites and census.** The *Phase boundary* set is the 214 files that `node apps/desktop/scripts/tests-reading.mjs` names for the files the phase changed, run under one launcher command, since every file there is a test file of the desktop app's own suite and phase 3 builds on this phase.

```
node scripts/test-in-electron.mjs <the 214 files of the listing> (in apps/desktop)
Test Files  1 failed | 204 passed | 9 skipped (214)
```

The one failure, `test/ready-setup-run-pty.test.ts`, which reads the resident memory of a job at its start, failed in that run while another worktree held slots of the launcher, and passed in a run of its own (`Tests  3 passed (3)`). The nine skipped files each skip themselves where a variable of their own is not set, such as `OWLERY_ROLE_RUN` and `OWLERY_ROLE_REFUSAL` for `test/role-session.test.ts`, a real login or a measuring run for the others, so this run measured none of their cases; the one of them that holds the real CLI, `test/role-session.test.ts`, ran its case that needs no login through `pnpm run role:refusal`. `pnpm run typecheck` in `apps/desktop`: exit 0. The `Fast checks` key of `agentory/config.json` is not declared, so the run it asks for was not taken.
