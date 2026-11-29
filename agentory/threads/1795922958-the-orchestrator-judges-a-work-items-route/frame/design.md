# Design: the orchestrator judges a work item's route (#51)

## Grounding

The tree as read at `346e62c7`, the routing commit on `e09974ab` of `release/v0.3.0`. This work stands on two branches that have not merged, read with `git show` and never checked out: #372's at `71d01681` (`origin/feat/372-the-window-offers-a-route-for-each-work-item`, fetched 2026-11-29) and #50's at `52414156` (`origin/feat/50-a-work-item-starts-from-a-github-issue`). A coordinate below that names `chain.ts#routingText`, `chain.ts#ROUTES`, `decision-record.ts#routeRows`, `Standing.review`, the step `reviewed`, `RouteAnswer`, `view.ts#ROUTE_OPTIONS`, `OWLERY_ROUTE` or `docs/iadd.md` *A work item's route* is #372's tree at `71d01681`. One that names `issue.md`, `stage-records.ts#recordIssue` or `issues.ts` is #50's tree at `52414156`. Every other coordinate is `346e62c7`.

| Policy clause | What it fixes for this work |
|---|---|
| `gh issue view 51 --json body,comments` (executed, 2026-11-29) | *Re-triaged on 2026-11-28* holds over the text above it. This issue builds what chooses among #372's routes where the person leaves the route to the orchestrator. Every path the orchestrator chooses ends with the broad gate at the head commit and a cleared inspection. A route that leaves IADD, the review alone or the direct route, is the person's choice and never the orchestrator's. *Done when* 2: what the orchestrator weighs is written into `docs/architecture.md` *Code runs the order, the orchestrator judges* beside the row "Which path each work item takes (routing)", and into the orchestrator's definition in the role bundle. *Done when* 3: the daemon runs the recorded path through #372's `owed`, and no second reader of the route is added. *Done when* 4: the judged path and its reason stand in #53's batch, and the work item's view shows them. The one comment, of 2026-11-22, carries #119's batch across work items, which #53's re-triage takes onto its screen; it asks nothing of the judgment. |
| `routing.md` of this work item (read) | `Planning` `framer`, `Implementation` `crafter`, `Review` through the review chain, `Destination` a pull request into `release/v0.3.0`, `Automation` `yes`. The build waits for the work it stands on to merge. |
| `docs/product.md` *What we promise* (read) | Owlery is first a development tool. The Owl Chain is the default and is not forced. Under the routing answer `agentic` the person leaves each work item's route to the orchestrator and walks away, and no question holds the run. So a judgment that fails or cannot be read leaves the whole Owl Chain standing and asks the person nothing. |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the table and the paragraph opening **The role bundle holds one document** (read) | The order is code (`chain.ts#stepOwed`) and the route is the orchestrator's judgment. "The daemon asks the orchestrator agent for two judgments … and the agent starts, orders and skips no stage. A pane's session makes those two judgments itself." So the route's judgment is a step the order owes, and the judgment chooses rows that the order then follows. *Scope* items 9 and 10 change the count and say who judges in a pane. |
| `docs/iadd.md` *A work item's route*, at `71d01681` (read) | The orchestrator "chooses the whole Owl Chain or the inspection alone and writes its grounds. Owlery's code holds no such judgment yet, and issue #51 builds it, so Owlery writes the whole Owl Chain's rows and says so in *Why this way*." The whole Owl Chain is `Review` `through the review chain` with `Inspection` `the inspector`; the inspection alone is `Review` `straight to the PR` with `Inspection` `the inspector`. *Scope* item 11 rewrites the sentence. |
| `docs/iadd.md` *The record blocks* (read) | "A field a script reads stands inside an `iadd` block." The judgment's grounds are read by the window, so they stand in a block. |
| `docs/architecture.md`, the paragraph opening **A decision is `decided`, `reversed`, `applied` or `carried`** (read), and `chain.ts#stepOwed` at `71d01681`, line 513 (read) | A reversed decision of `decisions.md` owes a fix pass that takes it in, after a round. A route recorded there could not be taken in by a fix pass, and under the inspection alone no round follows to read it: *Alternatives considered* row 2. |
| `apps/desktop/role-bundle/agents/orchestrator.md`, and `role-grants.ts:47` (read) | The agent answers in `iadd` blocks, writes no file and runs no command that asks, and the daemon refuses an answer whose block holds another key, a key twice or a blank line. Its grant is `{ writes: "nowhere", runs: false, commands: "nowhere" }`. So every fact a command gives, such as the branch's diff and the ledger's costs, reaches the agent in its prompt, and the agent reads files for the rest. |
| `daemon.ts#runConvergence`, `daemon.ts:4017` (read) | The pattern this work follows: a prompt from `chain.ts`, `runStage` under the role `ORCHESTRATOR`, a reader of the answer's one block, then a commit through the chain's commit. |
| `daemon.ts#whyNoChain` and `#runChain`, at `71d01681`, lines 3793 and 3871 (read) | A chain starts only on a branch with a commit after its base, and runs the step `stepOwed` gives until it rests. A creation from an issue makes such a commit (#50), so a chain started there would owe round 1 on a commit of records alone after the judgment. *Scope* item 6 runs the judgment's stage alone at that moment. |
| `stage-records.ts#recordIssue`, at `52414156`, line 186 (read) | A creation from an issue writes `routing.md` and `issue.md` in one commit before anything else of the work item, and starts no chain. The judgment comes after that commit. |
| `apps/desktop/role-bundle/skills/inspection/SKILL.md` *The loop* and *A role is a subagent of the bundle* at `71d01681`, and `chain-command.ts:571` (read) | In a pane the session builds, then runs `owed` and the step it prints. A role is a subagent of the bundle started with the `agent`, `model`, `rules` and `prompt` that `owed` prints. The chain command reads no ledger: its comment at line 571 says no stage of a pane's chain is in it. |
| `ledger.ts#entryOf` (read) | Each entry holds `workItemId`, `repo`, `branch`, the chain's stage kind and round, and its usage with `costUsd` and `converted`. So the daemon can sum an earlier work item's rounds, and its gate and inspection, apart. |
| `pr-check/lib/routing.py#parse` at `71d01681`, probed (executed: `python3 -I test_tmp_routing_block.py <clone>/pr-check/lib`, on a `git clone --no-local` of the owlery repository checked out at `71d01681` under `<scratchpad>/1795922958-the-orchestrator-judges-a-work-items-route/frame/`) | A routing whose *Why this way* holds an `iadd` block, bare or holding a `grounds:` line with a pipe character in it, parses as the same declaration as without it, under `through the review chain` and `straight to the PR` alike. So the block changes nothing the check reads, and a connected repository pinned to an older check reads the judged rows. |
| The search of phase 4, below (executed) | At `71d01681` it prints 21 lines in 13 files: `orchestrator.md` (3), the bundle's `README.md` (2), `skills/inspection/SKILL.md` (1), `chain.ts` (2), `view.ts` (1), `chain.test.ts` (2), `role-bundle.test.ts` (2), `docs/architecture.md` and its Korean twin (1 each), `docs/iadd.md` and its twin (1 each), and four lines of other work items' records. At `52414156` and at `346e62c7` it prints the 11 of those lines that stand without #372, so #50 adds none. *Removes* names each line the build changes, and *Kept lines* gives the reason for the four it keeps. |
| `docs/testing.md` *The layers*, *A case that only reads an input is a call*, *The runs of a work item* (read) | A reader of an answer or a record is called in the case's process, with one case end to end for each arm. A phase runs the files it changed and the files that read what it changed. |
| `docs/design.md` principle 8 and *A pull request that changes the window carries its screenshots* (read) | The view's new fact gets its row in *Components and their states*, in both editions, and its screenshots. |
| `CLAUDE.md` *Framing and research* (read) | This frame holds *What the daemon could do beyond the issue*, and the flow below was thought through against the tools a developer uses every day. |

The search of phase 4, run from the repository's top at each commit named above:

```
git grep --no-color --no-line-number -P 'no judgment of the route|holds no such judgment|Until it can judge|아직 그런 판단이 없|two judgments|of two judgments|two forms of an answer|판단은 두 가지' <commit> -- . ':!agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route'
```

### The flow, against the tools of every day

A developer picks an issue in the "New work item" form (#50), chooses "Leave it to the orchestrator" (#372) and presses "Create". GitHub's own page and `gh issue view` show the issue and nothing about how much review it needs; a developer judges that in their head, from the issue's words, from what they know of the code, and from how earlier changes of the same kind went. Owlery's orchestrator makes the same judgment and writes it down. Right after the creation, the daemon asks the orchestrator agent while the developer opens a Claude Code pane and starts building, so the view shows the judged route and its grounds before the first edit lands. Where the orchestrator judged from the issue alone that the change is small enough to skip the review rounds, the same judgment is made again on the built diff when the developer runs the chain, because an issue's words can promise a smaller change than the one that was built. A developer who disagrees edits `routing.md`, as #372 states the person stepping in.

## Scope

### In

1. **`routing.md` of a route left to the orchestrator holds one `route` block.** `chain.ts#routingText`, for the answer `left`, keeps the rows #372 writes, the whole Owl Chain's, and ends *Why this way* with the sentences "The orchestrator judges the route, and the block below holds its judgment once it is made. Until then the rows hold the whole Owl Chain." and the block `route: left to the orchestrator`. The judgment, once made, rewrites the `Review` row to the route it chose, writes `Inspection` `the inspector`, and adds to the block the lines `judged:`, `read:`, `by:` and `grounds:` (*Data & interfaces*); a judgment made again replaces those four lines with its own. No other line of the file changes. A routing with no such block is the person's, or Owlery's from before this work, and no judgment is owed on it. The routing that a creation from an issue writes, as #372 and #50 merged it, takes the same text for `left`, with the issue's sentence closing *Why this way* and the block below it.
2. **The one reader of a route reads the block.** `decision-record.ts#routeRows` gains `left`, read from the file's `iadd` blocks through `record-blocks.ts` with a new kind opened by `route:`: null where no block stands, where two stand, or where the one that stands does not read; otherwise the judgment, or none yet. A block that does not read is named by the daemon as a record it cannot read, as `decisions.md`'s are, and owes no judgment. No other reader of the route is added.
3. **The order owes the judgment before the first stage it changes.** `Standing` gains `left`, from `routeRows`, and `built`: whether the tree of the head differs from the tree at the fork from the base at a path outside the work item's directory (`pathsSinceFork`, the reading the prompt's `changedOutside` makes), and true where the base names no commit. `stepOwed` gives the new step `route`, after `parked` and before every other step, where either holds:
   - the block stands with no judgment;
   - the judgment was made with nothing built (`read: nothing built`), it chose the inspection alone (`Review` `straight to the PR`), and the branch now holds a build. A judgment that skips the review rounds stands on the built diff.
   Every other routing owes what it owes today. `inspection-state.ts#owedSays` gains the sentence of `route` (*Data & interfaces*).
4. **The judgment's prompt and its reader.** `chain.ts#routePrompt` gives the orchestrator the work item's worktree and directory; `issue.md` where it stands; what the branch changed against its base, as the paths with their lines added and removed and the diff cut as a round's prompt cuts it (`PROMPT_DIFF_CHARS`), or the sentence that nothing is built yet; the folder of the earlier work items' records; the costs of the repository's earlier work items where the caller gives them; and the form of the answer. `chain.ts#routeJudgmentOf` reads the answer's one block, `route:` with `whole` or `inspection` and `grounds:`, and refuses any other answer with the sentence "The orchestrator chooses the whole Owl Chain or the inspection alone, and the answer named <value>.", or the block reader's sentence where no block reads. The review alone and the direct route are among the refused values. A refused answer fails the stage, and nothing is written.
5. **One module writes the judgment for both chains.** `stage-records.ts#recordRouteJudgment` writes the judged `routing.md` (`chain.ts#judgedRoutingText`) and commits it with the subject `chore: record the orchestrator's judgment of the work item's route` and the `IADD-Routing:` trailer, through `commitRecords`, under the daemon's bounds of a commit. It refuses where the head's records owe no `route` step, so a second judgment that raced the first writes nothing. It also refuses where the worktree's `routing.md` differs from the head's, so a person's uncommitted edit of the route is never written over (`docs/iadd.md` *A work item's route*). Its refusals follow the ChainStop form: lower case, no full stop, values in backticks. `decision-record.ts#withRouteJudgment` rewrites the rows and the block.
6. **The daemon runs the judgment.** `runChain` runs the step `route` as a stage of the new kind `route` (`CHAIN_STAGE_KINDS`), with the role `ORCHESTRATOR`, through `runStage`, `routeJudgmentOf` and `recordRouteJudgment`, as a stage of round 0, and goes on to the next step owed; where nothing is built yet, the chain rests after the judgment (`routeJudgedSays`) until a build stands. After a creation from an issue with "Leave it to the orchestrator", `Daemon#judgeRoute` runs the judgment alone (`beginChain` with `routeOnly`) behind the daemon's queue of changes; the start's refusals of `whyNoChain` hold for it as for any start, and a refused start or a failed stage stops the chain with its sentence and leaves the block unjudged. The prompt carries the repository's costs (*Scope* item 7). Right after a creation from an issue whose route is left to the orchestrator commits its records, the daemon runs that one stage alone, `Daemon#judgeRoute`, and no other: where the person picked a branch that holds a build, a run of the chain would owe a round or the gate, which no person started, and where the branch holds no build yet, a round on records alone. The chain then rests with `routeJudgedSays` (*Data & interfaces*). Where the person picked a branch whose own routing stands with no block, the creation keeps that routing, which owes no judgment, so the run runs no stage and rests with `ROUTE_NOT_OWED_SAYS`. Where the records hold an open question, the run rests parked first, as every run of the chain does. Where that stage fails, the routing keeps the whole Owl Chain's rows and the block with no judgment, the chain's line says why, and the step stays owed at the chain's next start. Nothing else of the work item is stopped.
7. **The daemon gives the judgment what the repository's earlier work items cost.** `chain.ts#routeHistory(entries, repo, workItemId)` gives one line for each earlier work item of the same repository in the ledger, the most recent first, at most `ROUTE_HISTORY_ITEMS` of them: its branch, its number of review rounds, the cost of its rounds, fix passes and judgments, and the cost of its broad gate and inspection, each marked as a converted value where its usage was converted. The chain command gives none, since it reads no ledger, and its prompt says that Owlery read no cost.
8. **A pane's chain command owes and records the judgment through a subagent.** `owed` prints `{"step":"route","built":<bool>}` with `agent` `orchestrator`, `model` null, `rules` the path of the orchestrator's rules and `prompt` the path of `routePrompt`, as it does for a round. A new subcommand `route <file>` reads the answer with `routeJudgmentOf` and records it with `recordRouteJudgment`, and refuses where the records owe another step. A pane's session does not judge its own route, unlike the judgment of convergence it makes itself: the session that builds would otherwise choose whether its own build is reviewed (*Alternatives considered* row 8). `start` under `OWLERY_ROUTE` `left` writes the block through `routingText`.
9. **The orchestrator's definition holds the third judgment.** `apps/desktop/role-bundle/agents/orchestrator.md` says its prompt asks one of three judgments; *The two forms of an answer* becomes *The three forms of an answer*, with the `route:` block; and a rule, **The route is judged by what the review rounds would catch against what they cost**, states what the agent reads and when it chooses the inspection alone (*Data & interfaces*, *The rule the orchestrator judges the route by*), and that it never names a route outside IADD. `skills/inspection/SKILL.md` gains the row `route` in *The loop*'s table, names `route` beside `round`, `fix-pass` and `inspection` in *A role is a subagent of the bundle*, and *What you judge* says that the route's judgment is a subagent's and not the session's. The bundle's `README.md` names the three judgments in both of its sentences.
10. **`docs/architecture.md` *Code runs the order, the orchestrator judges* states what the orchestrator weighs (both editions).** The table's cell "Which path each work item takes (routing)" gains ", where the person leaves it to the orchestrator: the whole Owl Chain or the inspection alone". The paragraph opening **The role bundle holds one document** says the daemon asks for three judgments, the route's among them, and that a pane's session starts the orchestrator's subagent for the route's. A new paragraph after it, **Where the person leaves the route to the orchestrator, the orchestrator judges it before the first stage the route changes, and the judgment stands in `routing.md`.**, states what the judgment reads (the issue's record, the built diff or that nothing is built, the policy documents and earlier work items' records, and the ledger's costs in the daemon), when it is made (after a creation from an issue, at the step `route`, and again on the built diff where a judgment from the issue alone skipped the rounds), which routes it may name, that a failed or unread judgment leaves the whole Owl Chain, and where it is written, with a `check:` line naming the files of *User scenarios* rows 2, 3, 4, 6 and 8. It restates no rule of the orchestrator's definition.
11. **`docs/iadd.md` *A work item's route*, *A work item's directory* and *The record blocks* (both editions).** The sentence "Owlery's code holds no such judgment yet, and issue #51 builds it, so Owlery writes the whole Owl Chain's rows and says so in *Why this way*." becomes: the routing holds the whole Owl Chain's rows and a `route` block until the orchestrator judges; the judgment rewrites `Review` and fills the block; a judgment of the inspection alone made before the build is made again on the built diff; the person steps in by an edit of the rows that removes the block. The row `routing.md` of *A work item's directory* names the block. *The record blocks* gains the `route` block's form.
12. **The window shows the route and its reason.** `WorkItem.route` gains `left`, read from `routing.md` at the head as `WorkItem.route` is. `view.ts#viewFacts` gains the fact "Route", after "Base", where `WorkItem.route` stands, with the words of *Data & interfaces*. The form's hint for "Leave it to the orchestrator" loses "Until it can judge, it takes the whole chain." `docs/design.md` *Components and their states* (both editions) gains the row "The route of a work item's view", and the screenshot run's view work item holds a routing judged by the orchestrator, so the shot of the view shows the fact; *A pull request that changes the window carries its screenshots* (both editions) says so in its sentence on the view's work item.
13. **Cases hold each arm**, as *User scenarios & acceptance* lists, each shown red as contract rule 15 asks, and the fake adapter answers the route's judgment in the end-to-end cases.

### Out, and why

- **The batch (#53).** It shows the judged route and its grounds among the request's questions. This work writes them where #53 reads them: `WorkItem.route.left`.
- **The pane's route question (#220).** #220 puts the route question in a pane where no route came from the window. Where its answer is the route left to the orchestrator, its `start` writes this work's block through `routingText`.
- **The daemon's frame, craft and start at a handover (#52, #54, #55).** A route of `Planning` `framer` or `Implementation` `crafter` is theirs. #55 runs the step `route` as its chain's first stage, as `runChain` does.
- **A control that changes a route after the creation (#393).** The person steps in by editing `routing.md`.
- **A second judgment of a whole Owl Chain on the built diff.** A judgment that kept the rounds stands: lowering it after the build costs one more role session on every such work item, and the rounds it keeps cost what the person left to the orchestrator (*Alternatives considered* row 7).
- **The models of each stage (#129).** The judgment chooses no model.

### Kept lines

Phase 4's search keeps these lines. `frame/keep-4.txt` holds them.

| Kind | Where | Why it stays |
|---|---|---|
| Another work item's records | `agentory/threads/1795908406-the-window-offers-a-route-for-each-work-item/frame/design.md`, three lines | Each states what its work item read or decided at a named round or frame, a moment that stays true (contract rule 19). The settle after the release removes the directories. |
| This work's own sentence | `apps/desktop/src/daemon/chain.ts#ROUTE_NOT_OWED_SAYS`, and the case of `apps/desktop/test/daemon-work-items.test.ts` that holds it word for word | It says the records owe no judgment of the route, so no judgment is owed, and not that Owlery's code holds none. |

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| 1. The routing of a route left to the orchestrator | Given the answer `left`, when `routingText` writes, then the rows are the whole Owl Chain's with `Automation` `yes`, and *Why this way* ends with the sentences of *Scope* item 1 and the block `route: left to the orchestrator`. Given that text and a judgment, when `judgedRoutingText` writes, then `Review` reads the judged route, the block holds the four lines, and every other line is the same. | `apps/desktop/test/chain.test.ts`, calls; the case at line 843 of `71d01681` rewritten |
| 2. The one reader reads the block | Given a routing with no block, with an unjudged block, with a judged one, with two blocks, and with blocks that hold another key, a `read:` that is neither a whole commit nor `nothing built`, a `by:` other than `orchestrator`, or only some of the four lines, when `routeRows` reads it, then `left` is null, none yet, the judgment, null, and null. Given the same texts, `routing.py#parse` gives the declaration it gives without the block. | `apps/desktop/test/decision-record.test.ts`, calls, and its group that runs `routing.py` over the same texts; `apps/desktop/test/record-blocks.test.ts` for the kind |
| 3. The order owes the judgment | Given an unjudged block, when `stepOwed` reads the standing, then it owes `route` before round 1 and before the gate, and `parked` still comes first. Given a judgment of the inspection alone with `read: nothing built` and a branch that holds a build, it owes `route`; with no build, the gate; with `read: <commit>`, the gate. Given a judgment of the whole Owl Chain with `read: nothing built` and a build, it owes round 1. Given no block, it owes what it owes today. | `apps/desktop/test/chain.test.ts`, calls of `stepOwed` |
| 4. The answer is read, and a route outside IADD is refused | Given an answer `route: inspection` with grounds, `routeJudgmentOf` gives it. Given `route: review`, `route: direct`, `route: none`, no `grounds:`, another key, two blocks, or no block, it refuses with its sentence. | `apps/desktop/test/chain.test.ts`, calls |
| 5. The prompt | Given a directory with `issue.md`, a built branch and ledger entries of two earlier work items of the repository and one of another, when `routePrompt` is made (phase 1) and `routeHistory` (phase 2), then the prompt names `issue.md`, the paths with their counts, the diff, and two cost lines, the most recent first. With nothing built it says so and holds no diff. With no entry it says Owlery holds no cost. With `history` null it says the chain runs in a pane. | `apps/desktop/test/chain.test.ts`, calls |
| 6. The daemon judges, end to end on the fake adapter | Given a work item whose route is left and whose branch holds a build, when its chain starts and the fake adapter answers `route: inspection`, then `routing.md` at the head reads `straight to the PR` with the judged block, the next stage is the broad gate, no round runs, and the chain clears. Given the answer `route: review`, the chain stops with the refusal's sentence, and the routing is unchanged. Given `route: whole`, round 1 follows. | `apps/desktop/test/chain-judgments.test.ts`, three cases end to end |
| 7. The judgment after a creation from an issue | Given a repository whose `gh` stand-in lists an issue, when the person creates a work item from it with "Leave it to the orchestrator", then after the creation's commit the daemon runs one stage `route`, the routing's block reads `read: nothing built`, no round runs, and the chain rests with `routeJudgedSays`. Given an adapter that fails that stage, the work item stands, the routing keeps the unjudged block, and the line says why. | `apps/desktop/test/daemon-work-items.test.ts` |
| 8. A pane's command | Given a worktree whose routing holds an unjudged block, when the session runs `owed`, then it prints `route` with `agent` `orchestrator` and a prompt file. `route <file>` with an answer of the inspection alone commits the judged routing, and `owed` then prints `gate`. `route` refuses where the records owe another step, and refuses an answer `routeJudgmentOf` refuses. `start` under `OWLERY_ROUTE` `left` writes the block. | `apps/desktop/test/chain-command.test.ts` |
| 9. The bundle's text | Given the role bundle, when its texts are read, then `orchestrator.md` holds the three forms and the rule of the route, `skills/inspection/SKILL.md` holds the row `route` and says the judgment is a subagent's, and the bundle's `README.md` names three judgments. | `apps/desktop/test/role-bundle.test.ts` (built app) |
| 10. The view shows the route and its reason | Given a work item whose routing holds a judged block, when its view is drawn, then the fact "Route" says the route, who judged it, the day and the grounds. Given an unjudged block, it says the route is left and not judged yet. Given a route the person chose, it names it. Given no route, the fact is absent. The form's hint for "Leave it to the orchestrator" holds no "Until it can judge". | `apps/desktop/test/view.test.ts`; `apps/desktop/test/daemon-inbox.test.ts` for `WorkItem.route.left` |
| 11. The screenshots | When `pnpm run screenshots` runs, then the view's shot shows the fact "Route" with a judgment. | `apps/desktop/test/screenshots.test.ts` (built app) |
| 12. The documents hold | Given the changed documents, when the documents' leg runs, then every twin holds as many `#` and `|` lines, and phase 4's search prints nothing. | `node scripts/documents-check.mjs` from the repository's top; phase 4's search |
| 13. Two issues of Owlery's own repository | Given a small issue and a large one of this repository, each made a work item whose route is left to the orchestrator, when the orchestrator agent judges each on a real login, then the two routings name different routes with their grounds. | `frame/questions.md` Q1, a measurement after the last phase |

## Data & interfaces

### The `route` block

Before the judgment, as `routingText` writes it at the end of *Why this way* (shown indented here, so that no line of this design reads as a block):

    ```iadd
    route: left to the orchestrator
    ```

After it:

    ```iadd
    route: left to the orchestrator
    judged: 2026-11-29
    read: <the head's commit, whole, or the words: nothing built>
    by: orchestrator
    grounds: <the orchestrator's grounds, on one line>
    ```

The block is read on the terms of `decisions.md`'s blocks: each line `name: value`, the first line's key naming the kind, no key twice, no blank line. `route:` reads only `left to the orchestrator`. The four later lines stand together or not at all. `judged:` is a day, `YYYY-MM-DD`, on the person's clock (`chain.ts#dayOf`). `read:` is the commit whose diff the judgment read, or `nothing built`. `by:` reads only `orchestrator`. Any other block reads as none, and the daemon names it.

### Types

```ts
// decision-record.ts
interface RouteJudgment { day: string; read: string | null; by: "orchestrator"; grounds: string }
// RouteRows gains:
//   left: { judged: RouteJudgment | null } | null   // null: no block, two, or one that does not read

// chain.ts
// Standing gains: left: RouteRows["left"]; built: boolean
// Step gains:     { is: "route"; built: boolean }
interface OrchestratorRoute { route: "whole" | "inspection"; grounds: string }
function routeJudgmentOf(answer: string): OrchestratorRoute;   // throws ChainStop with the sentence of Scope item 4
function judgedRoutingText(text: string, judged: OrchestratorRoute, read: string | null, day: string): string;
function routePrompt(given: { worktree: string; directory: string; issue: boolean; base: string; paths: readonly { path: string; added: number; removed: number }[]; diff: string; history: readonly string[] | null }): StagePrompt;
const ROUTE_HISTORY_ITEMS = 20;
function routeHistory(entries: readonly LedgerEntry[], repo: string, workItemId: number): string[];
function routeJudgedSays(route: "whole" | "inspection", built: boolean): string;

// stage-records.ts
function recordRouteJudgment(place: Place, standing: Standing, judged: OrchestratorRoute, now: number, refused?: StageRefusals, inTurn?: InTurn): Promise<void>; // the bounds of a commit come from `Place.bounds`

// shared/protocol.ts
// CHAIN_STAGE_KINDS gains "route"
// WorkItem.route gains: left?: { judged: RouteJudgment | null } | null
```

`history` is null for the chain command, and the prompt then says "Owlery read no cost of this repository's earlier work items: the chain runs in a pane." `routeHistory` sums `costUsd` over each work item's entries whose chain kind is `round`, `fix-pass`, `judgment`, `ruling` or `route`, and over those whose kind is `gate` or `inspection`, apart; counts its rounds as the highest round of a `round` entry; and drops the work item `workItemId` names. A work item with no entry that names a chain stage has no line. A daemon of an earlier build sends no `left`, and a client reads its absence as null.

### The words

| Where | Words |
|---|---|
| `owedSays` for the step `route` | "The route was left to the orchestrator, and its judgment is owed on the branch as it stands." |
| `ROUTE_NOT_OWED_SAYS`, a judgment alone where the records owe another step | "The records owe no judgment of the route, so the chain ran no stage." |
| `routeJudgedSays` | "The orchestrator judged the route: the whole Owl Chain." or "The orchestrator judged the route: the inspection alone.", followed by " The chain goes on once the work is built." where the branch holds no build |
| The view's fact "Route", judged | "<Whole Owl Chain or Inspection only>, judged by the orchestrator on <day>: <grounds>" |
| The view's fact "Route", not judged | "Left to the orchestrator, not judged yet. The whole Owl Chain stands until it judges." |
| The view's fact "Route", the person's | the route's label in `ROUTE_OPTIONS` |
| The form's hint for "Leave it to the orchestrator" | "The orchestrator chooses the whole chain or the inspection only from the issue, the change and this repository's earlier work, and writes why." |
| The stage's name in the chain's stages and the sheet | "The orchestrator's judgment of the route" |

### The rule the orchestrator judges the route by

`orchestrator.md` holds the rule, and no other text restates it. Its content:

- The person left two routes to the agent. Both end at the broad gate and the inspection. The inspection alone gives up the review rounds' reading and the fix passes after it.
- Read what the prompt names: the issue's record, what the branch changed or that nothing is built, the policy documents the change touches, the records of earlier work items under the records root, and the costs the prompt lists.
- Choose the inspection alone only where each of these holds: the change can be read whole in one pass, as the earlier work items show what one pass held; it changes no contract another part or another program reads, such as a protocol, a record form, a check, a hook, a permission, a role's grant, a migration, or a rule of the policy documents; no earlier work item of the same kind whose records stand had a round find a `must` finding; and where nothing is built, the issue names that change and no more.
- Otherwise choose the whole Owl Chain. Where the agent cannot tell whether one holds, it chooses the whole Owl Chain: a round that finds nothing costs one round, and a defect the rounds would have caught costs the inspection's withheld verdict and a rebuild.
- The `grounds:` line names what decided it: the size, the paths or contracts, the earlier work items by directory, and the costs.
- Never a route outside IADD: the answer is `whole` or `inspection`, and Owlery refuses any other.

## Rule changes

- nothing
  why: this work item's subject includes the policy root's own text. *Done when* 2 asks for what the orchestrator weighs to be written into `docs/architecture.md` *Code runs the order, the orchestrator judges*, beside the bundle's definition, which this work writes in its pull request; and #372's sentence in `docs/iadd.md` *A work item's route*, "Owlery's code holds no such judgment yet, and issue #51 builds it", turns false at this work's merge, while #53 and #220 read that subsection as a document that stands. The build starts after #372 and #50 merge, so no other open work item the spawn names rewrites these sentences in the meantime. So *Scope* items 10, 11 and 12 write each change into `docs/` in both editions.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| "A route left to the orchestrator writes the whole Owl Chain's rows, since Owlery's code holds no judgment of the route yet (#51)." | `apps/desktop/src/daemon/chain.ts#ROUTES`, its docstring | the docstring says the rows stand until the judgment, which `judgedRoutingText` writes (*Scope* item 1) |
| "Owlery's code holds no judgment of the route yet (#51), so it wrote the rows of the whole Owl Chain" | `apps/desktop/src/daemon/chain.ts#routingText`, the *Why this way* of `left` | the sentences of *Scope* item 1 and the block |
| The case's name and its pinned sentence "says that Owlery's code holds no judgment of the route yet" | `apps/desktop/test/chain.test.ts`, the case at line 843 of `71d01681` | the case of *User scenarios* row 1 |
| "Until it can judge, it takes the whole chain." | `apps/desktop/src/renderer/view.ts#ROUTE_OPTIONS`, the hint of `left` | the hint of *Data & interfaces* *The words* |
| "Owlery's code holds no such judgment yet, and issue #51 builds it, so Owlery writes the whole Owl Chain's rows and says so in *Why this way*." | `docs/iadd.md` *A work item's route*, both editions | *Scope* item 11 |
| "The daemon asks the orchestrator agent for two judgments …", and "A pane's session makes those two judgments itself." | `docs/architecture.md`, the paragraph opening **The role bundle holds one document**, both editions | *Scope* item 10 |
| "one of two judgments", and "*The two forms of an answer*" in two places | `apps/desktop/role-bundle/agents/orchestrator.md` *Job*, *Order of work* step 4, *Rules* | *Scope* item 9 |
| "You make the two judgments" | `apps/desktop/role-bundle/skills/inspection/SKILL.md` *What you judge* | *Scope* item 9 |
| "two judgments", on two lines | `apps/desktop/role-bundle/README.md`, the lines 12 and 37 of `71d01681` | *Scope* item 9 |
| The pins of "two judgments" | `apps/desktop/test/role-bundle.test.ts`, the lines 241 and 276 of `71d01681` | the case of *User scenarios* row 9 |

This work adds a step, a stage kind, a record block, a subcommand and a fact of the view. What each takes out in return: the block replaces the sentence of *Why this way* that told a reader no judgment was made, which no reader could read; the step `route` replaces nothing of its own, since before it the order owed the whole Owl Chain on every route left to the orchestrator, and it is read through the one reader `routeRows` already is; the stage kind names a stage the sheet would otherwise count among the convergence judgments; the subcommand is the pane's form of the stage, as `round` is a round's; the fact replaces nothing, since the view showed no route. No mark records a blocked step: a judgment that fails leaves the routing as it stood and says why on the chain's line.

## What the daemon could do beyond the issue

The daemon sees every work item of the machine, each stage's cost and each round's findings, so it could weigh more than one repository's ledger. Taken into this work, being cheap and inside the judgment: **the costs of the repository's earlier work items reach the judgment's prompt** (*Scope* item 7). Left for issues the orchestrator files:

- **Keep each earlier work item's findings by severity after the settle.** The records that hold them leave at the settle, and the daemon read them while the chain ran, so the judgment could weigh what the rounds found on work the settle already removed.
- **Read a judgment against what followed it.** A work item judged to take the inspection alone whose inspection was withheld, or one judged to take the whole chain whose rounds found nothing, is the record the guidance improves from (`skills/core/SKILL.md` *A judgment stands on a source document*). The daemon could list both kinds for the settle.
- **Show on the inspection sheet what the judgment saved.** #391 holds the comparison of a route's cost with the whole chain's on the repository's earlier work items.

Framed 2026-11-29 by framer, before the build.
