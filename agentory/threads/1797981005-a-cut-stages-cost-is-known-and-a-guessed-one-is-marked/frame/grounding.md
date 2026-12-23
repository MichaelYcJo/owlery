# Grounding: a cut stage's cost is known, and a guessed one is marked

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Agent adapters* | An adapter's shape names no vendor, and no cost crosses the protocol without its mark. So the mark of a guess and the read of the log are neutral (H1, H3). |
| `docs/architecture.md` *State lives in three places* | Nothing rewrites a line of the ledger, and a line is written when a stage ends. So the entry waits for the process and is not amended later (H4). |
| `docs/architecture.md` *Overall layout*, with `scripts/file-sizes.mjs` | A new subject stands in its own module. So *Scope* items 2, 5 and 6 name modules. |
| `docs/product.md` *The inspection* | A converted cost is never added to a charged one. So a guess is a second mark and no third kind of sum (S5). |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | Phase 1 changes the inspection sheet, so the scene holds a guess and the phase commits the shots. |

## Facts

What the tree already meets of the issue, read at the commit `frame/design.md` names:

- F1. A stage stopped by its limit, its budget in tokens, a request or the daemon's close already has an entry with its tokens by model: `apps/desktop/src/daemon/daemon-role-sessions.ts` adds up the model calls the stream reports as each ends. Its cost is null, so *Done when* item 1 lacks only the dollars there. The entry stands apart from the stage that replaced it, by its own kind, round and start.
- F2. A session that ends at its budget in dollars ends with a `result`, so its cost is already known.
- F3. A stage a crash cut has an entry with no usage, no session and no account (`apps/desktop/src/daemon/chain-restart.ts`). The chain's stage stores its process id and no session.
- F4. No file of `apps/desktop/src` reads `costBasis` (executed: `git grep -n -i costBasis` prints one line of a test, two fixtures and one line of `docs/architecture.md` in each edition).
- F5. #1101 is closed and built, and #1098 is built and open for runs only a person can take (executed: `gh issue view`, 2026-12-23).

What produces each symptom:

- F6. The lost dollars are produced in the repository, in two places. The Claude adapter takes a cost from the `result` line alone, and the CLI prints none after `SIGTERM` (F8). The daemon writes the entry at the moment of the stop, before the CLI has written its own total to its log.
- F7. The unmarked guess is produced by the adapter, which reads the amounts of `modelUsage` and drops `costBasis` beside them.

What a cut session leaves, measured on 2026-12-23 with the installed Claude Code 2.1.356 against a stand-in model on the loopback address, with the options the adapter launches with that bear on it. No login was used and nothing was spent. Each session made one call that ended and was cut in its second, or in its tool. All are executed, by `node test_tmp_cut.mjs`, `node test_tmp_cut2.mjs` and `node test_tmp_orphan.mjs` in the framer's scratch directory. The crash's two rows were run twice:

- F8. What each end leaves:

| End | `result` on the stream | The log's `cost-state` | What it holds |
|---|---|---|---|
| The turn ends by itself | yes, with cost and `costBasis` | yes, the same amounts | both calls |
| `SIGTERM` during a model call | none | yes | the call that ended, priced; the cut call is missing |
| `SIGTERM` during a tool's command | none | yes | the call that ended, priced |
| `SIGTERM` before any call ended | none | yes, with a cost of 0 and no model | nothing |
| `SIGKILL` | none | none | only the `usage` of the call that ended, on its `assistant` line |
| The daemon's process killed, the CLI left alone | nobody reads it | yes, after the CLI finished the turn by itself | both calls |
| The daemon's process killed, then `SIGTERM` to the CLI 1 s later | nobody reads it | yes, about 2.1 s after the signal | the call that ended |

- F9. An interrupt sent on the CLI's input during a model call gave a `result` 3 ms later, and 21 ms later during a tool's command. It held the cut call's input and 6 tokens of output for five words, which is the CLI's estimate. The process exited 0.1 s to 0.5 s after the interrupt.
- F10. The time from `SIGTERM` to the exit was 0.04 s to 0.8 s in 13 runs whose output was still being read, on a machine other agents used. In 2 runs whose reader had been killed, as after a crash, it was about 2.1 s, and why was not measured. The daemon kills a CLI 2 s after a stop's signal (`apps/desktop/src/daemon/adapters/claude.ts`), and a crash's CLI 10 s after it (`apps/desktop/src/daemon/daemon-chain-start.ts`). This work sets neither number.
- F11. A conversation gone on with writes a `cost-state` that holds the whole conversation, earlier starts among it. A resumed session killed by `SIGKILL` leaves the earlier start's `cost-state` as the newest, with its own `assistant` lines after it, and one line of the CLI's own model `<synthetic>` with no tokens.
- F12. For a model it does not know, the CLI reported `costBasis` `unknown`, a cost at rates that fit no price the framer knows for the model, and `hasUnknownModelCost` true in the log. The lines of a stopped session said the same.

What ended sessions on this machine hold, their usage fields alone read (executed: `node test_tmp_types.mjs`, `node test_tmp_cs.mjs` and `node test_tmp_sum.mjs`):

- F13. `cost-state` stood in 311 of 315 logs, 271 of 273 headless ones, of 19 versions from 2.1.325 to 2.1.356. The minimum supported version is 2.1.329. Its fields are `totalCostUSD`, `modelUsage` by model with four counts and `costUSD`, and `hasUnknownModelCost`. It holds no `costBasis`.
- F14. The usage by message adds up to the CLI's total. In 218 of the 220 headless sessions that had one total and no subagent, the sums of the `assistant` lines by message equalled the total on all four counts, for every model. In the other 2 the CLI counted more than the log holds. Every line of one message carried the same counts, so a message is counted once.
- F15. A role's session holds no tool that starts a subagent (`apps/desktop/src/daemon/adapters/claude-roles.ts`), so the 50 sessions that had subagents are no sample of a role's.

Structural assumptions of the plan:

- F16. A conversation's log is found by its config folder and its id: `apps/desktop/src/daemon/adapters/claude-conversations.ts` already finds one by both.
- F17. The daemon can name the config folder of an account and of the default login, the second once the adapter has looked for its agent (`apps/desktop/src/daemon/daemon-role-sessions.ts`, where a session goes on with a conversation).
- F18. A stage of a chain waits for its session's end and then for its run's stop before the next stage starts (`apps/desktop/src/daemon/daemon-chain-stage.ts`). So a chain's next launch reads the ledger after the entry of H4 stands.
- F19. The window asks for the ledger again when the work item's chain changes (`apps/desktop/src/renderer/view/inspection.ts`), which a stage's end does after H4's entry stands.
- F20. A stage goes on only with a conversation whose newest entry finished (`apps/desktop/src/daemon/session-resume.ts`). It reads a crash's entry with no session as one that may have used the conversation, so an entry that names its session answers that (S17).
- F21. The daemon's close has no time limit of its own (`apps/desktop/src/daemon/main.ts`), and it already waits for each session's stop.
- F22. `apps/desktop/src/daemon/daemon-role-sessions.ts` holds 800 lines and `apps/desktop/src/daemon/adapters/claude.ts` 809, at a guide of 800 and a limit of 1,000 in `scripts/file-sizes.mjs` (executed: `wc -l`). The new modules take the new subjects, and both files keep only the calls.
- F23. The suite holds a stand-in model and one run of the installed CLI against it (`apps/desktop/test/model-stand-in.ts`, `apps/desktop/test/role-session-resume.test.ts`), and a daemon in a process of its own that a case kills (`apps/desktop/test/cut-daemon.ts`). The stand-in answers each request whole, so H7 needs an answer that stays open.
- F24. The table of `docs/architecture.md` that sets the daemon beside the plugin says that the daemon records the `result` events as they arrive. It stays true and is not changed.
- F25. The surfaces that say a cost were listed from every use of `costUsd` in `apps/desktop/src` (executed: `git grep -n costUsd`). They are *Scope* items 3 and 4. No other message and no other view words one. The list of sessions sent to a window carries a usage that no view reads.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Compute dollars from tokens with a price table in Owlery | A price changes, or an organization has rates of its own, and the ledger shows an amount nobody charges, in the words of a known cost | The CLI's total holds the amount already, at the price table the CLI uses. The table would serve only a CLI killed before it wrote its total |
| Ask the CLI for a `result` by an interrupt before each stop, and read no log | A crash leaves nobody to ask, so a second way is needed anyway. Each stop also gains a wait before its signal | It covers three of the four ends. Its one gain, the cut call, is an estimate |
| Write the entry at the stop, and a second line once the log is read | An earlier build reads two entries of one stage and counts it twice | It breaks "one entry for each stage that ended" |
| Add up the log's `assistant` lines alone and never read its total | Every stopped stage stays without a cost, as today | It answers the issue in tokens only, which the entry holds already |
| Read a total whatever stands after it | A resumed stage that was killed would take the earlier start's total and show a cost of 0 | F11 |
| Mark a guess on each model alone | Each display would work it out from the models, and a stopped stage's log names no model for it | The log says it of the whole (F13) |
| Show a guess as no cost | A person on a model the CLI does not know sees that nothing was reported, and a budget in dollars holds nothing | The issue asks for the mark and not for silence |
| Count a guess in the expected spend, and mark it there | The line of the inbox compares a median with a budget, and a median of guesses would stand as a warning | Leaving it out keeps the line free of guesses, as it is free of entries with no usage |
| Put the log's reader into `apps/desktop/src/daemon/adapters/claude.ts` or `claude-conversations.ts` | The first answers for the launch and the stream and stands past the guide. The second answers for which conversations stand and run | A new subject takes a module of its own |
| Fix the symptom alone, by a note on the sheet that a stopped stage's cost is unknown | The cost stays lost | The producer stands in the repository (F6) |
