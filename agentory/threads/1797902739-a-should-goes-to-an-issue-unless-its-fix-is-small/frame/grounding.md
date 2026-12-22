# Grounding: 1797902739-a-should-goes-to-an-issue-unless-its-fix-is-small

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges* | Code decides what it reads exactly, and the orchestrator judges meaning. So the order, the count and the record are the daemon's, and whether a fix is small in meaning is the orchestrator's. An action that leaves the machine is the person's, so Owlery files no issue. |
| `docs/architecture.md` *Overall layout* | A new subject takes a module of its own: *Scope* items 3 and 8. |
| `docs/aicd.md` *The record blocks* | The grammar of a round record is read by the pull request check of each repository, at the version that repository pinned. So the finding's block gains no field. |
| `apps/desktop/role-bundle/README.md` | The bundle takes a later AgenticSeal change only as a work item weighs it: the weighings under *Facts*. |
| `CLAUDE.md` *Review* | The rule on a chain's third finding binds sessions under the plugin from round 3 on and cites two rules of `apps/desktop/role-bundle/agents/orchestrator.md` by their opening words. It still holds beside the weighing, so it is not rewritten, and those openings keep their words. |
| `CLAUDE.md` *Framing and research* | The producer of the symptom is named before a fix is framed, and a number set from runs names the outside limits that bound it. This frame sets no number. |

## Facts

**What produces the symptom.** The daemon's own order does. `apps/desktop/src/daemon/chain/step.ts` owes a fix pass on every open finding without reading its severity, until the rounds stop. It then owes a verifying round for each `fixed` finding outside the records whose pass is not small by count. Severity decides something only in `apps/desktop/src/daemon/chain/settlement.ts`, once the rounds have stopped. The issue asks to change this order, so the frame changes the producer.

**The measurements.** They were taken on 2026-12-22 over this repository's records, which are runs of the plugin and not of the daemon's chain.

| Fact | Label |
|---|---|
| Of 295 rounds over 112 work items, 111 were a first round. Of the other 184, 93 stood only to read the fix of a `should`. This is the issue's figure. | `executed`: AgenticSeal's experiment script at its `v0.67.0`, run again over this repository with its own window, 2026-12-15 to 2026-12-21, exit 0 |
| In 77 of those 93 rounds the range the round read was not small by the count, and in 16 it was. | `executed`: a script in the framer's scratch folder that ran `git diff --numstat` over each round's `fixes` range |
| 91 of the 112 work items had a `should` located outside the records, in 166 rounds. In 136 of these no `must` stood beside it, and in 30 one did. | `executed`: a script in the framer's scratch folder over the findings of the same rounds |
| How many rounds the daemon's chain itself spends on a `should` | `unverified`: the ledger of a daemon that ran the chain stands outside this repository. The owner can answer it, by the reading `frame/plan.md` names. |

The 77 rounds are the ones the weighing can remove. The 16 show that the count alone does not end a round today where a party ran one anyway, which the plugin's sessions do and the daemon does not.

**Structural assumptions of the plan.**

- A judgment before the fix pass, with its decision, its closes and one commit, exists: the settlement. The weighing uses the same session, the same block and the same record writer, and stands in `gateBefore`'s order.
- A finding closed `deferred` is closed for every reader of the order, so nothing owes a round after it. A finding closed `rejected` owes one, which is why the weighing offers no `reject`.
- A fix located in the work item's records alone owes no round and no confirmation where the route holds an inspection. On a route with none, every `fixed` finding owes a round, whatever its size.
- The daemon commits a person's "Mark taken" in `decisions.md`. That commit follows the inspection and is no closing record, so the inspection lapses and is owed again.
- A merged work item's line shows no decision and no step: `apps/desktop/src/renderer/view/decisions.ts` returns before it counts either. So a filing step that no longer holds the merge would leave the line at the merge, which S10 prevents.
- The settle keeps a work item's directory for a reversal, a question or a memo row still open, and not for a step still left. The pull request's body and the history of the base keep the step's text after it.
- `apps/desktop/src/daemon/daemon-chain-run.ts` holds 940 lines at the commit read, and `scripts/file-sizes.mjs` limits a file to 1,000 (`executed`: `wc -l`).

**What each AgenticSeal change comes to.**

| Change | Weighed |
|---|---|
| `01d551c6` (AgenticSeal#2077) | Taken, fitted. Its rule is a session's: the fix pass's caller defers a `should` before the pass. Here code owes the judgment and records it. Taken too: that an unmet *Done when* item is a `must`. Not taken: one issue for a whole round, since a finding with an issue of its own is closed and searched on its own, and the daemon's step already asks for that. |
| `55ed6437` (AgenticSeal#2059) | Its refusal of a `should`'s fix past the third finding is already the daemon's code: Owlery sends each open `should` to a follow-up there. Only its correction of the sentence on who decides on the word is taken. |
| `e58f1b5a` (AgenticSeal#1972) | The rule that no party reruns a green case at unchanged code is taken for the proofer and stated for the inspector, whose definition already forbids a second run of a command that passed. `agentic mutate --out` is left: it is an option of a plugin command that Owlery does not have. |

- The three commits change `templates/records/sdd-plan.md` only in the row of a table for the plugin's session, *Judgments of the run*, which Owlery's chain does not write. None of them changes `sdd-round.md`. So neither template changes (`executed`: `git show --stat` of each in a clone).
- No release in `apps/desktop/role-bundle/taken.json` moves to 0.67.0. Each text this work changes has further listed commits that this work does not weigh (`executed`: `node scripts/agenticseal-changes.mjs --repo <a clone of AgenticSeal> --to 0.67.0`, exit 0).
- Neither the round's prompt nor the inspection's orders a run of the build's cases (`executed`: a `grep` of `apps/desktop/src/daemon/chain/prompts.ts`), so the third *Done when* item is mostly held already, and the proofer's definition is what lacks the rule.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Go on fixing every finding and raise the bound of a small change | A larger fix then reaches the inspection with no round, a `must`'s among them. | It buys the saving with less review of the riskiest fixes. |
| Owlery sends every `should` on by code, with no exception | A one-line fix becomes an issue, a person's step and a later work item. | The issue asks for the exception, and the detour costs more than the fix. |
| The proofer writes the fix's size in the finding's block | The pull request check a repository pinned refuses the unknown field. The party that found the defect also grades what it costs. | The grammar has outside readers, and the judgment belongs to a party that did not raise the finding. |
| The crafter decides inside the fix pass | The builder defers findings on its own work, and a session starts even where nothing is left to fix. | A party does not judge what is owed on its own target. |
| Owlery guesses the size from a finding's `location:` lines | The lines name every place the defect shows, and not what the fix changes. | A guess would decide, where code decides only on what it reads exactly. |
| The settlement itself runs from the first round | Its standing ends the fixing for each later round, so a `must` of round 2 would be settled and not fixed. | The two decide different things. The weighing keeps the rounds running. |
| The weighing stands inside `apps/desktop/src/daemon/chain/settlement.ts` | One file answers for two judgments that run on opposite conditions. | A new subject takes a module of its own. |
| The weighing offers `reject` too | A rejection owes a verifying round, which is the cost the work removes. | A `should` that does not hold is rejected by the fix pass, or by the person who reads its issue. |
| One issue for each round's findings | Unrelated defects share one issue, which closes only when the last is fixed. | See the weighing of `01d551c6`. |
| A filing step holds a delegated merge as today | Most work items would then wait for a person, and the mark would lapse the inspection and buy another. | Q1 of `frame/questions.md` holds it for the person. |
| The mark of a filing step does not lapse the inspection | The pull request check would have to except a line of `decisions.md` by its meaning, in every repository's pinned version. | It is a change of an invariant's check for one step's sake. |
| The merge goes out and the step leaves the line, as every step does at a merge today | Nobody sees the unfiled findings again but in the pull request's body. | S10 costs little beside a lost finding. |
| Make each verifying round cheaper instead | The round still runs, its gate and its session with it. | It fixes the symptom. #1794 does it for the rounds that stay. |
