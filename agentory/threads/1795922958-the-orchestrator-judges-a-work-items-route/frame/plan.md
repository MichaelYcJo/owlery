# Implementation Plan: the orchestrator judges a work item's route (#51)

## Technical context

The tree as read at `346e62c7`, with #372's branch at `71d01681` and #50's at `52414156`, as `frame/design.md` *Grounding* names them. The build starts from `release/v0.3.0` once both have merged into it, and the phase that meets a coordinate the merges moved reads it there.

The work builds on these, each read:

- **The order.** `chain.ts#stepOwed` (`71d01681`, line 506) reads a `Standing` and gives a `Step`. #372 added `review` and `inspection` to `Standing`, read through `decision-record.ts#routeRows` (line 158), and the step `reviewed`. This work adds `left` and `built` to `Standing`, and the step `route`, read through the same reader.
- **The routing a first start writes.** `chain.ts#routingText` (line 713) writes the whole Owl Chain's rows for `left`, with `Automation` `yes` and a *Why this way* that says no judgment exists yet. `stage-records.ts#declaredDirectory` (line 138) writes it at a chain's first start, and #50's `stage-records.ts#recordIssue` writes the routing of a creation from an issue, which the merge of #372 and #50 joins with the route the person chose.
- **The orchestrator's judgments.** `daemon.ts#runConvergence` (`346e62c7`, line 4017) and `#runRuling` are the two stages the daemon runs under `ORCHESTRATOR` today. Each makes a prompt in `chain.ts`, runs `runStage`, reads one kind of block from the answer (`record-blocks.ts`, line 519) and commits through `chainCommit`. `role-grants.ts:47` lets the orchestrator write nowhere and run no command that asks.
- **The chain's loop.** `daemon.ts#runChain` (`71d01681`, line 3871) branches on `step.is`. The step `route` is one more branch, before `round`.
- **The pane.** `chain-command.ts#owed` (`71d01681`, line 358) writes a stage's prompt and prints `agent`, `model`, `rules` and `prompt` for a round, a fix pass and an inspection. `round <file>` reads and records the answer. `route <file>` takes the same shape.
- **The ledger.** `ledger.ts#entryOf` gives entries by work item, repository, branch and chain stage, with their cost. The chain command reads none (`chain-command.ts:571`).
- **The bundle's text** that a pane's session and a role session read: `role-bundle/agents/orchestrator.md`, `skills/inspection/SKILL.md` and `README.md`, pinned by `test/role-bundle.test.ts`, a file of the `app` layer.

The machine is shared with other agents: a phase runs at most three files of the `logic` or `process` layers in one command, and a file of the `pty` layer alone, each as `cd apps/desktop && ELECTRON_OVERRIDE_DIST_PATH=/Users/yc/Documents/GitHub/owlery/node_modules/.pnpm/electron@45.3.3/node_modules/electron/dist/Electron.app/Contents/MacOS node scripts/test-in-electron.mjs <files>`, and a built-app file alone with `OWLERY_BACKGROUND=1` in front (the orchestrator's spawn of 2026-11-29). The whole suite and the broad gate are the orchestrator's (contract rule 2).

**The failure scenario of the chosen approach, six months on.** The orchestrator's rule is guidance, so its judgments drift with the model: a model that reads "small" loosely sends a change of a record form through the inspection alone, and only the inspector reads it. The inspection still runs, so no invariant is skipped, but a defect the rounds would have caught comes back as a withheld verdict after the gate, which costs more than the rounds it saved. Nothing in this work counts such judgments, so the drift is seen only by a person who reads the `route` blocks. *What the daemon could do beyond the issue* names the listing that would show it, for an issue. A second risk: a repository whose `routing.md` a person edits by hand and leaves the unjudged block in has the judgment overwrite the `Review` row the person wrote. `docs/iadd.md` *A work item's route* says that the person steps in by removing the block, and that sentence is the only guard.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| 1. Judge at the creation, and make the form wait for the orchestrator's answer before the creation's commit | The form waits a role session's minute, a failed session fails the creation and runs #50's undo of the branch and the worktree, and a person who chose "Leave it to the orchestrator" cannot start building until a model answers | Rejected. The creation commits the unjudged block, and the judgment runs after it (*Scope* item 6). |
| 2. Record the judgment as a `decisions.md` decision of the kind `route`, which the view already lists and the person can reverse | A reversal owes a fix pass that takes it in after a round (`stepOwed`, line 513), and no fix pass can take in a route; under the inspection alone no round follows, so the reversal does nothing while the view says it stands. The order would also read the route from two files, against *Done when* 3 | Rejected. The judgment stands in `routing.md`, the one record of the route. |
| 3. Judge only at the chain's first start, on the built diff | *Done when* 1 asks for the judgment after the pick, and #53 shows it in the batch before the first edit, so a judgment after the build reaches the person after the work it decides | Rejected as the only moment. It is kept where the first judgment chose the inspection alone with nothing built (*Scope* item 3). |
| 4. Write the grounds in *Why this way* as prose, with no block | No reader can tell a judged routing from an unjudged one, so the order cannot owe the step, and the window would show prose a script read by its heading (`docs/iadd.md` *The record blocks*) | Rejected. |
| 5. A script chooses the route from the diff's size, such as fewer than a number of lines changed | A count cannot tell a one-line change of the protocol from a one-line typo, and a script that re-encodes a judgment of meaning answers "these differ" where they do not (`skills/core/SKILL.md` *Judgment is spent where meaning is the question*) | Rejected. The script gives the judgment its numbers: the paths and their counts, the diff, the costs. |
| 6. Replace the structure: a new file `route.md` for the judgment beside `routing.md` | Every reader of a route, the daemon's `routeRows` and the check's `routing.py#parse`, would read two files, and a route could stand in one and be contradicted in the other; the check would need a release to read the new file, and a connected repository pinned to an older check would read the unjudged rows | Rejected. The premise that keeps `routing.md` was checked: the check reads a routing with the block as the same declaration (*Grounding*, the probe of `routing.py#parse`). |
| 7. Judge every left route again on the built diff, the whole Owl Chain's too, so a judgment can also lower the route after the build | One more role session for every such work item, to save rounds the person already left to the orchestrator's first judgment; and a lowering after the build is the judgment the issue's words could not support | Rejected. Only a judgment that skips the rounds is made again (*Scope* item 3). |
| 8. In a pane, the session judges the route itself, as it judges convergence | The session that builds would choose whether its own build is reviewed, which `skills/core/SKILL.md` *Each agent judges its own target, independently of the others* and Zero Self-Approval (`docs/product.md` *What we promise*) rule out. The judgment of convergence reads round records another party wrote, and the route's reads the session's own work | Rejected. The pane starts the orchestrator's subagent (*Scope* item 8). |
| 9. Reuse the stage kind `judgment` with round 0 for the route | The sheet and the ledger count the route's cost among the convergence judgments, and a stage list that says "The judgment after review round 0" says nothing a person can act on | Rejected. The kind `route` is added. |
| 10. Run the after-creation judgment through `Daemon#startChain`, as a whole chain | `whyNoChain` lets a branch with the creation's commit through, and after the judgment the order owes round 1 on a commit of records alone, against the invariant "No review without a build" | Rejected. `Daemon#judgeRoute` runs the one stage. |

## Phases

| Phase | Delivers | Verified by | Status |
|---|---|---|---|
| 1 | *Scope* items 1, 2, 3, 4 and 5: the block, its one reader, the step `route`, the prompt, the answer's reader and the module that writes the judgment | In `apps/desktop`, with the command of *Technical context*: `test/decision-record.test.ts test/record-blocks.test.ts test/inspection-state.test.ts` in one command (`process`, the last for `owedSays`); then `test/chain.test.ts` alone and `test/chain-judgments.test.ts` alone (`pty`). *User scenarios* rows 1 to 5, each case shown red. | `9b8a1f21` |
| 2 | *Scope* items 6 and 7, and of item 12 the daemon's `WorkItem.route.left`: the daemon's stage, the stage kind, the judgment after a creation from an issue, the costs | `test/chain-judgments.test.ts` alone; `test/daemon-work-items.test.ts` alone; `test/daemon-inbox.test.ts` alone; `test/chain.test.ts` alone; `test/ledger.test.ts test/inspection-sheet.test.ts test/view.test.ts` in one command (`logic`), for the new kind's row; then `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop` once at the phase's end, since the daemon the built app runs changed. *User scenarios* rows 6 and 7. | |
| 3 | *Scope* items 8 and 9: the pane's `owed` and `route`, `start` under `left`, and the bundle's text | `test/chain-command.test.ts test/pane-chain.test.ts` in one command (`process`); `OWLERY_BACKGROUND=1` with `test/role-bundle.test.ts` alone (`app`); then `OWLERY_BACKGROUND=1 pnpm run test:app` once at the phase's end. *User scenarios* rows 8 and 9. | |
| 4 | *Scope* items 10, 11, 12 and 13: the view's fact, the form's hint, the screenshots and the documents in both editions | `test/view.test.ts` (`logic`); `OWLERY_BACKGROUND=1` with `test/screenshots.test.ts` alone, and `pnpm run screenshots` for the shots the pull request carries; `node scripts/documents-check.mjs` from the repository's top; *Phase 4's search* below prints nothing; then `OWLERY_BACKGROUND=1 pnpm run test:app` once at the phase's end. *User scenarios* rows 10, 11 and 12. | |

**Phase 4's search**, run from the repository's top. It is to print nothing:

```
git grep --no-color --no-line-number -P 'no judgment of the route|holds no such judgment|Until it can judge|아직 그런 판단이 없|two judgments|of two judgments|two forms of an answer|판단은 두 가지' -- . ':!agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route' | LC_ALL=C sort | diff - agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/frame/keep-4.txt
```

It can fail: at `71d01681` it exits 1 and prints 17 lines that open with `<`, the lines *Removes* names (executed). The four lines of `frame/keep-4.txt` are the kept kind of `frame/design.md` *Kept lines*. Where #372's records change before this work's build, the builder writes their lines into `keep-4.txt` as `skills/verify/SKILL.md` *An absence claim is only as good as the search behind it* states.

After phase 4, the orchestrator answers `frame/questions.md` Q1, the measurement of *User scenarios* row 13, before the first review round.

## Overlap with the release

Read on 2026-11-29: #372's branch at `71d01681` and #50's at `52414156`, both open and unmerged, each with its frame committed. The spawn names no other open work item of the release.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #372, the window offers a route for each work item | `chain.ts#routingText`, `#ROUTES`, `Standing`, `Step` and `stepOwed`; `decision-record.ts#routeRows`; `chain-command.ts#owed` and `#start`; `view.ts#ROUTE_OPTIONS`; `shared/protocol.ts#WorkItem.route`; `role-bundle/skills/inspection/SKILL.md` *The loop*; `docs/iadd.md` *A work item's route*; `test/chain.test.ts` at its line 843 | #372 | This work extends each of them and rewrites #372's sentences that say no judgment exists. Built on #372's merged text, it meets no conflict; built first, it would write the route rows and the reader #372 is still changing in review. |
| #50, a work item starts from a GitHub issue | `stage-records.ts#recordIssue` and the routing of a creation from an issue, which *Scope* item 1 gives the block; the daemon's creation, after whose commit *Scope* item 6 runs the judgment; `issue.md`, which `routePrompt` names | #50 | The judgment after the pick needs #50's creation and its record. #50 and #372 meet each other at the routing of a creation from an issue, and this work builds on the text their merge leaves. |

## Operational impact

No migration, no new environment variable and no new dependency. A routing written before this work holds no block and runs as it ran. A daemon of an earlier build reads the rows of a judged routing and ignores the block, so it runs the route the orchestrator chose. A connected repository's check pinned to an older release reads the same declaration, as the probe of `routing.py#parse` showed. The judgment after a creation from an issue spends one role session of the orchestrator, under the cap on agents, on each work item whose route is left to it; a judgment of the inspection alone made before the build spends one more once the build exists. This pull request carries no version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
| 2026-11-29 | **The merge order of milestone 3's wave is #372, #50, #51, #52, #53, then #129's phase 3, #54 and #55.** The frames of #52 and #53 each proposed to merge first. #52's framer writes the table `frame/questions.md` holds today and reads #51's step `route`, so it stands on #51 alone; #53 then reads #52's table into its batch (`batchAtFrame` reads the rows a person answers), so #52 builds no second copy and #53 adapts to a format that exists. #51's judgment stands in `routing.md`, which #53's route question reads as its default | the frames of #51, #52 and #53, *Overlap with the release* | `CLAUDE.md` *Work items across sessions and machines* |
