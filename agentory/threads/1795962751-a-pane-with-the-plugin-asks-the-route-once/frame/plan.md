# Implementation Plan: a pane with the AgenticSeal plugin enabled asks the route once

## Technical context

The tree as read at `8f585231`.

The work changes text a pane's session reads before its first edit. `apps/desktop/src/daemon/pane-chain.ts#paneHead` returns the head that `writePaneChain` writes to `pane-head.md` of the run folder at each daemon start, and `hooks.ts#claudePaneCommand` passes it with `--append-system-prompt-file` to a Claude Code pane of a folder on the Owl Chain. `#directHead` is written to `pane-direct-head.md` beside it, for a pane of a work item on the direct route, which carries nothing else of the bundle. `#DIRECT_SAYS` is also printed by `chain-command.ts#chooseRoute` where the person answers the direct route in a pane, whose system prompt already holds the chain head. No code path, store or protocol changes: what the session does with the route stays `choose-route`'s and `start`'s, as #220 built them (`frame/design.md` *Grounding*, the row of `chain-command.ts`).

The constraint is the plugin's text. Its `SessionStart` hook prints, into the same session, a last line that makes the session the plugin's orchestrator before its first edit (`frame/design.md` *Grounding*, the row of `lib/core.py#START`). Owlery's heads cannot remove that line, and Owlery reads none of the person's plugins for a pane, so the heads' sentences hold in every pane, with or without the plugin.

**Failure scenario, six months on.** A model in a pane follows the plugin's line over the head anyway, or a later plugin release makes its line stronger, and the pane asks the route twice or commits a `routing.md` before `start` with another route than the stored one. The signal is a work item whose committed routing names a route the daemon's store does not hold, or a pane transcript with two route questions. Then *Alternatives considered* row 3 is weighed again with that record, and the daemon's comparison of *What the daemon could do beyond the issue* becomes the structure that catches it.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| 1. (b), with no product named: each of Owlery's two heads says that the route the person answered in Owlery is the work item's route, and that the session takes no routing step another text names at the start, a plugin's among them | The model weighs two texts in one context, and nothing but the text decides: a run can still follow the plugin's line (*Technical context*). | **Chosen.** It holds with every release of the plugin, since Owlery follows none (`docs/architecture.md` *Where Owlery started*), it reaches the direct route's pane, and it reads none of the person's plugins. The behaviour is `frame/questions.md` Q1. |
| 2. (a), nothing in Owlery: the person disables one product per repository | The person uses both products in one repository (this one), and the pane asks twice until the person finds the cause. | Rejected. It answers a gap with a workaround (`CLAUDE.md` *Framing and research*), and the issue's *Done when* 1 is a pane with the plugin enabled. |
| 3. (c), the plugin steps aside where `OWLERY_CHAIN` stands in its hooks' environment | A person on a plugin release before the change, such as 0.42.1 on this machine, is still asked twice. A pane on the direct route holds none of `OWLERY_CHAIN`, `OWLERY_BASE` and `OWLERY_ROUTE`, so the plugin would still route there, unless Owlery adds a variable to that pane for the plugin's sake. The variable's name becomes an interface another product reads. | Rejected for this work. It is the plugin's change, and MichaelYcJo/AgenticSeal#1691 holds it for the plugin to decide. Where the plugin builds it, row 1's sentences stay true and cost one clause each. |
| 4. Keep the heads as they stand: the chain head already says the session asks nothing else at the start | The plugin's order asks its routing batch and writes `routing.md` before `start`, and `choose-route` then prints the route of that routing over the stored one (`chain-command.ts#chooseRoute`, read). | Rejected. The premise that would keep the head, that it already rules out another text's routing step, does not hold: the sentence names three questions (`Automation`, the branch, the base) and says nothing of a route question or a `routing.md` another text leads to, and the direct head says nothing of the start. |
| 5. (b), naming AgenticSeal in the heads | A head that names a product tells every pane of the plugin, where most panes load none, and a rename of the plugin's step makes the head false with no commit of Owlery's. | Rejected. A generic sentence says the same where the plugin loads and stays true where it does not. The docs paragraph names the plugin, since it states the grounds. |
| 6. The sentence in the bundle's `skills/inspection/SKILL.md` *The route, before the first edit*, not in the heads | The session opens that document after it has taken a first step, and the plugin's line has sent it to the plugin's order before then. The direct route's pane carries no bundle. | Rejected. The sentence that decides between two texts stands where both stand before the first step, the system prompt. The section stays as it is, and #129 and #453 change other parts of that file. |
| 7. Owlery turns the plugin off for its panes, with `--settings` naming the plugin in `enabledPlugins` | It names the person's plugin and reads which one is enabled, which #322 removed, and overrides the person's own setting in a pane of their Claude Code. | Rejected. |
| 8. Owlery's `ask` hook refuses every `AskUserQuestion` before a route stands but the call `choose-route` printed | A conversation that edits nothing, in a pane whose work item stores no route, is refused every question and sent to `choose-route`. Whether another question is a route question is a meaning, which a hook does not judge (`skills/core/SKILL.md` *The first value*). | Rejected. |
| 9. The direct head's sentence in `DIRECT_SAYS` | `choose-route` prints `DIRECT_SAYS` to a session that already holds the chain head's sentence, so it would say it twice there. | Rejected. `directHead` gains its own paragraph. |

## Phases

| Phase | Delivers | Verified by | Status |
|---|---|---|---|
| 1 | `frame/design.md` *Scope* items 1, 2, 3 and 4, and the cases of *User scenarios & acceptance* rows 1 and 2 | Unit suite, in `apps/desktop`: `node scripts/test-in-electron.mjs test/pane-chain.test.ts` (process), then `node scripts/test-in-electron.mjs test/daemon-word.test.ts` alone (pty), which writes `paneHead()` into a run folder and reads it back. Built-app suite: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle.test.ts`, which reads `paneHead()` from the built app's run folder; `test/pane-session.test.ts` runs its case only under `OWLERY_PANE_RUN=1`, which `pnpm run pane:run` sets. Each new case shown red against the old head | `b01496e8` |

*Scope* item 5 is this frame's `## Rule changes`, which no phase builds. Row 3 of *User scenarios & acceptance* is held by a case this work does not change, which the broad gate runs, and row 4 is `frame/questions.md` Q1.

## Overlap with the release

Read on 2026-11-29 after `git fetch --all --prune`: each branch's diff from `origin/release/v0.3.0` at `76fef6bf` (`git diff --name-only`), and each committed frame by `git show origin/<branch>:<path>`, at the tips `918919ca` (#454), `09f67d4c` (#453), `2e4e0f50` (#53), `8018372a` (#54), `529ead61` (#55), `154871a4` (#56), `0eb166a4` (#129), `fb04f900` (#239), `ef3a0ce7` (#393) and `8eee8843` (#425). #456, #457 and #460 had committed their `routing.md` alone at `efd66f9f`, `c565955c` and `c85132e6`, and #463 no branch. No branch changes `pane-chain.ts` or `pane-chain.test.ts`.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #129 | The rule of what a pane's session asks at the start. #129's `skills/inspection/SKILL.md` gains *The models of the stages*, which has the session recommend models "in the one question you ask before `start`", while the chain head this work rewrites says the session asks nothing else at the start. Both state `## Rule changes` of `docs/architecture.md` *What each session loads* and *세션마다 싣는 것*, on other sentences. #129's branch was cut at `5467eda3`, before #220's merge `f8111b09` (executed: `git merge-base --is-ancestor`). | #455 | #129 has to merge #220's head and route section before it can clear, and it reconciles its model question with "asks nothing else at the start" in those rounds whichever merges first. Merging this two-file change first puts that reconciliation in the same rounds and leaves #455 nothing to integrate. The settle applies the two items' operations on the section in merge order, and their `from` sentences differ. |
| #54 | `## Rule changes` of `docs/architecture.md` *What each session loads* and *세션마다 싣는 것*: #54 changes the sentence of a crafter's documents in the paragraph opening **A role session's system prompt ends with one file**, and this work two sentences of the pane's paragraph and one paragraph added. No file of the code. | #455 | The operations name different sentences, so either order settles the same text. #54 has its frame alone and this work is smaller, so it is likelier cleared first. |
| #239 | A premise. #239's frame reads the person's plugin list (`claude plugin list --json`) before a settle starts, while this work's added paragraph says Owlery reads none of the person's plugins for a pane. No shared file. | #455 | The paragraph says "for a pane", which stays true after #239 merges, so no order changes a sentence. This work is smaller. |
| #393 | The route after the start. #393 lets the person change a work item's route from the view and commits `routing.md` from it, while this work's sentences say which route stands at the start. No shared file. | #455 | The heads speak of the start alone (`frame/design.md` *Scope* item 1), so #393's later change stays true under them in either order. This work is smaller. |
| #453 | The route `choose-route` prints. #453 changes `chain.ts#routeChoiceOf`, which `chain-command.ts#routingStands` reads, and two rows of *The loop* in `skills/inspection/SKILL.md`. The heads say the session takes the route `choose-route` prints, whatever it prints. | #453 | No sentence of either reads the other's text. #453 is built through its four phases, and is likelier cleared first. |

#454, #53, #55, #56, #425, #456, #457, #460 and #463, as their diffs and frames stand at the commits above, change no file this work changes and no rule its sentences read.

## Operational impact

None for a deployer. The daemon writes both heads at each start, so a daemon of the new build gives a pane launched after its start the new text. A pane opened before keeps the head it was launched with. No environment variable, dependency or store changes, and this pull request carries no version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
