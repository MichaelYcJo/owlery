# Phase 3: 1795922958-the-orchestrator-judges-a-work-items-route

## What this phase found

**The frame holds for the pane's command and the bundle's text, and phase 3 departs from it at the places below.** Each is judged against the document named with it.

1. **`owed` at the step `route` tells the daemon that the worktree's stage ended, and no stage.** *Scope* item 8 says `owed` prints the step "as it does for a round", and a round's `owed` tells the daemon the stage it hands, which the window shows as a working place of the approval line. The orchestrator holds no place of that line (`view.ts#STAGES`, whose row `route` marks none), and `turn-socket.ts#STAGE_KINDS` and `PaneStage.kind` name the three stages that do. Telling the stage would widen both for a mark nothing draws.
2. **The orchestrator's subagent at the step `route` is launched as the workflow's stage `judgment`.** `chain-command.ts#ROLE_OF` maps `route` to `{ role: "orchestrator", stage: "judgment" }`, the one stage of `role-bundle/workflows/owl-chain.json` that names the orchestrator, so the rules file holds the same documents as the daemon's judgments. `protocol.ts#ROLE_STAGES` gains no pair.
3. **`route <file>` prints `recorded`, `route`, `commit` and `says`, the sentence `chain.ts#routeJudgedSays` gives.** *Scope* item 8 names no printed fields. The pane's session reads `says` and goes on with `owed`.
4. **`start` under `OWLERY_ROUTE` `left` needed no change.** Phase 1's `routingText` writes the block, and `start` writes the routing through it. The case of phase 3 reads the block `start` wrote.
5. **The orchestrator's definition says the route is judged by the subagent in a pane, and the pane's session judges the other two.** *Scope* item 9 names the three forms and the rule. Its *Job* said that in a pane "Owlery spawns no agent for these judgments", which held no longer, and the paragraph now says which judgment is whose. The rule's example names no real work item's directory, so that no settle makes it stale.
6. **Two pins of `test/role-bundle.test.ts` held sentences the rewrap split or the change rewrote.** "You write no file and run no command" stands on two lines now and is read with the line breaks taken out, and the pin of the pane's paragraph names its new words. The new pins that say the old words are gone read `\btwo judg` and `\btwo (?:forms|judg)`, so that phase 4's search, whose pattern holds "two judgments" and "two forms of an answer", prints no line of the test.

**Seen red, executed in `apps/desktop` with `ELECTRON_OVERRIDE_DIST_PATH` set to the main checkout's Electron 45.3.3.** Each case was shown red by `agentic mutate`, one mutant to a call, each run's failing case read from its output (`<scratch>/phase-3/mutant-<label>.txt`).

- `chain-command.ts`, against `test/chain-command.test.ts -t 'left to the orchestrator to the'`: the step owed not asked; the answer not read; the prompt and the rules not handed; the refusal's words of `owes` for `route`; the route's role named as the proofer. 5 red.
- The bundle's texts, against `OWLERY_BACKGROUND=1` with `test/role-bundle.test.ts`: the rule's contract item reworded in `orchestrator.md`; "the orchestrator's subagent's to judge, at the step `route`, and never yours" cut in `skills/inspection/SKILL.md`; "and the route never" cut in `README.md`. 3 red.

**The phase boundary.** At `6c2701c2`, `test/chain-command.test.ts test/pane-chain.test.ts` in one command: 2 files, 41 cases passed. On the tree `6c2701c2` holds, before its commit, `OWLERY_BACKGROUND=1` with `test/role-bundle.test.ts` alone: 26 passed. The built-app batch the cell names is in `gaps.md` *Not verified*.
