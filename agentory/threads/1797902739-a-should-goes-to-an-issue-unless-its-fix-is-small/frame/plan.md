# Implementation Plan: 1797902739-a-should-goes-to-an-issue-unless-its-fix-is-small

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The orchestrator weighs each open `should` before the fix pass, and Owlery records it | The judgment costs one short session in a round that leaves a `should` outside the records. A wrong `fix` buys the round it would have bought before, and a wrong `follow-up` leaves a small defect in an issue. | chosen: whether a fix is small is a question of meaning, and the party that answers it neither raised the finding nor builds the fix. The session replaces the judgment of convergence where only `should` findings are open. |
| A `should` is weighed `fix` only where its fix is small by the three clauses the bundle already states, and the round's fixes together buy no round for its sake | Several small fixes add up past the bound. | chosen: the prompt names the bound that `Small change` gives, or its default, and asks for the sum with the open `must` findings' fixes. Where those alone pass the bound the round is owed anyway, so each small `should` may ride along. A `regression:` or a `reopens:` finding takes the same rule. |
| Owlery decides alone where the answer is a fact: a `should` in the records alone, and a round of nothing but `should` findings on a route with no inspection | A records fix grows into code. | chosen: the first owes no round and the second always does, so there is nothing to judge. A pass that touches more than the records is counted as today. |
| The weighing answers `fix` or `follow-up` alone, in the settlement's block | An orchestrator that finds a `should` unfounded cannot say so. | chosen: a rejection owes a round. The fix pass can still reject the finding, and its round is then owed. |
| The weighing's decision has a sentence of its own | An older build reads it as an unknown `route` decision. | chosen: read as a settlement it would end the fixing in every later round. An older build ignores the sentence and reads the closes. |
| A finding sent on counts in neither round the judgment of convergence compares | A chain of large `should` findings goes on unseen by the second signal. | chosen: each leaves the rounds as it is sent on, so it makes no loop. The third finding of a chain and the ceiling still end the rounds. |
| The settlement stays as it is | Two judgments of open findings stand in the code. | chosen: they run on opposite conditions, and `CLAUDE.md` *Review*'s rule and #807 stand on the settlement's. The premise was read: the settlement's standing changes what each later round does. |
| A filing step holds no delegated merge, and stays on a merged work item's line until marked | The person never files the issues. | chosen: the issue it files changes nothing of what merges, and the mark costs an inspection. It is the default of Q1, and phase 4 alone carries it. |
| The orchestrator's prompt, the reading of its answer and the record of the weighing stand outside `apps/desktop/src/daemon/daemon-chain-run.ts`, which takes the call alone | The file passes its limit when the work items beside this one merge. | chosen: it stands close to the limit (`frame/grounding.md` *Facts*), and #1792 and #1794 change it too. |
| How the shared parts of the settlement and the weighing are factored | One of the two carries a copy. | left to the build: no other person, program or phase reads the internal split, and the rounds read a copy. |
| The words of the prompts, the grounds Owlery writes for its own decisions and the hold's sentence for a delegated merge | A word reads poorly. | left to the build: each is read by a role or a person as prose, and no program matches it. H2 to H4 state what is matched. |

## Phases

The build starts once #1792 has merged, by a merge of the base. The narrow runs of each phase are `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and each file that `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, run in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>`. The suites are `pnpm --filter @owlery/desktop run test:unit` and `pnpm --filter @owlery/desktop run test:app`.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A finding that leaves the issue unmet is always a `must`, and no reviewer runs again the cases a passed run already answers. *Scope* items 1 and 2; H1; S8. | The narrow runs, files of `test:unit`. For the issue's second and third *Done when* items: cases that read the definitions, the skill and the form in the tree, and a case that reads both prompts as the daemon builds them. | 34b8f5b49 |
| 2 | H1 | Before a fix pass, the orchestrator decides which `should` findings are fixed, and Owlery sends the others to follow-up issues with no further round. *Scope* items 3, 4, 6 and 7, without what Owlery decides alone; H2, H3 and H4; S1 to S4, S6, S7, S11 for a round's records, and S12; of `## Rule changes`, the row of the judgments' table and the items of `docs/aicd.md`, in both editions. | The narrow runs, files of `test:unit`. For the fourth *Done when* item: a case that reads the two openings `CLAUDE.md` *Review* cites in `apps/desktop/role-bundle/agents/orchestrator.md`. The first *Done when* item is run at phase 3, when the whole of it stands. | 67aeead4e |
| 3 | H2, H3 | Owlery decides alone where nothing is to be judged, asks no judgment of convergence over `should` findings alone, and gives the fix pass the grounds of what it is to fix. The rest of *Scope* item 4; item 5; S5; the added rule of `docs/architecture.md`, in both editions. | The narrow runs, files of `test:unit`. For the first *Done when* item, on the real path: the built app, started as `docs/architecture.md` *Measure before building* states, continues the chain of a work item in a temporary repository whose first round record leaves one large and one small `should` open. The run reads the decision, the close and the step in the commit, then the fix pass on the small one, then the step the chain owes. It spawns agents, so the orchestrator takes it. | 6020a2525 |
| 4 | H4 | A merge the person delegated goes out without waiting for the follow-up issues to be filed, and the work item keeps saying they are still to file. *Scope* item 8; S9, S10 and S11 for a filing step; the items of `docs/architecture.md` on a delegated merge and of `docs/product.md`, in both editions; `user-flow.md`. | The narrow runs, files of `test:unit` and of `test:app`. No *Done when* item stands on this phase. The run on the real path for S10: the built window on a temporary repository's merged work item whose record holds a filing step, its line read before and after "Mark taken". The screenshot run follows where the `screenshots` entry of `Check inputs` selects a changed path. | dd0e1b0a1 |

Phase 1 cannot merge without phase 2: its texts say that the daemon's chain sends a `should` to a follow-up issue unless its fix is small, which is so once phase 2 stands. The work item can end at phase 2, 3 or 4. Were it cut, phases 1 to 3 merge first, and phase 4 stands alone after them.

## The reading that shows the change acted

The owner takes it, on a machine whose daemon ran the chain before and after the release that carries this work. No party of the run can take it, because this repository's own work runs under the plugin.

- **Did rounds go?** Over the daemon's repositories, the share of the rounds after a work item's first that stood only to read a `should`'s fix, from the round records as the issue's experiment sorts them. The `rules:` line of each inspection's block splits the work items by Owlery's version.
- **What did it cost?** In the daemon's `ledger.jsonl`, the entries of the chain's kinds `round`, `fix-pass` and `judgment` for each work item, by their tokens, before and after. The weighing pays where the rounds and passes that went cost more than the judgments that came.
- **Did it judge well?** The weighing decisions of `decisions.md`: how many `should` findings went each way, how often a round followed a pass on findings weighed `fix`, and how many filed issues a person later called a `must`.

## Overlap with the release

Read on 2026-12-22: the description of the release's milestone, the issues below, and the local branches of #1791 to #1795. #1791 had a routing record and no frame. #1794 had the start of a design. #1796 had no branch.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1792 | `apps/desktop/role-bundle/docs/forms/the-round-record.md`, `skills/code-review/SKILL.md` and `skills/implement/fix-pass.md` of the bundle, `chain/prompts.ts`, `build-stages.ts` and `daemon-chain-run.ts` of the daemon, and another rule of the same section of `docs/architecture.md` | #1792 | The milestone orders it so, and its last phase was being built. |
| #1793 | `apps/desktop/role-bundle/agents/inspector.md`, one sentence of `agents/proofer.md`, `skills/code-review/SKILL.md` and `chain/prompts.ts` | #1793 | It rewrites the inspector's steps, where this work adds two sentences. It was in its review rounds. |
| #1795 | `chain/step.ts`, `chain/pull-request.ts`, `docs/architecture.md`, `docs/aicd.md` and `docs/product.md`. Its later phases extend S8's rule to a check a repository names. | #1790 | Its frame has those phases wait for this work. Its earlier phases touch the merge's hold in other conditions, and the later branch keeps both. |
| #1791 | `apps/desktop/role-bundle/agents/proofer.md`, `agents/inspector.md` and `skills/code-review/SKILL.md` | either | It names which section a step opens, and this work changes other sentences and no heading. |
| #1794 | `apps/desktop/role-bundle/agents/proofer.md` and `daemon-chain-run.ts` | either | It makes a verifying round cheaper, and this work makes fewer. Its reading of the saving is smaller after this work, which its frame should say. |
| #1796 | The fix pass's prompt | either | It adds a line on a command, and this work adds the weighed findings. |

## Operational impact

The work adds no migration, no environment variable, no configuration key and no dependency. A work item in flight meets the weighing at its next round that leaves a `should` open. A person who delegated a merge now finds it merged while the follow-up issues are still to file. A daemon of an earlier build reads the new records as S11 states. The grammar the pull request check reads does not change.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-22 | H1's sentence on where a `should` goes names the daemon's chain, and says that in a pane the fix pass takes it. | A pane's proofer reads the same definition and form, and *Scope* leaves a pane's chain as it is. | `frame/design.md` H1 and *Scope*; `trail/phases/phase-1.md` |
| 2026-12-22 | Which prefix the pull request's title takes: `perf:` | The work takes a round and a fix pass out of the chain where only a `should` whose fix is not small would have asked for them, and the issue's title is one | `docs/roadmap.md` *Releases and the tracker* |
| 2026-12-22 | A filing step a person marks taken and whose commit does not stand yet holds no delegated merge either. | A mark whose commit fails would else hold a merge the unmarked step does not | `frame/design.md` S9; `trail/phases/phase-4.md` |
