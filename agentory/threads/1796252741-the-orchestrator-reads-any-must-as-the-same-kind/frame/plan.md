# Implementation Plan: the orchestrator reads any `must` as the same kind (#673)

## Technical context

The tree as read at `a26008a7`.

The work builds on `apps/desktop/role-bundle/agents/orchestrator.md` *The route is judged by who decides ...* (the third ground), `apps/desktop/test/role-bundle.test.ts` (the case that holds the orchestrator's definition for its five judgments) and `apps/desktop/role-bundle/docs/forms/the-round-record.md` (the fields the rule reads). The structural assumptions of the plan are the *Grounding* rows of `frame/design.md`: that no other place states the third condition, that two work items hold a `must` today, and that the prompt (`apps/desktop/src/daemon/chain/judgments.ts#routePrompt`) restates none of the grounds.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The kind is the files: an earlier work item is of the same kind where a `must` finding of its rounds names, on a `location:` line, a file the change changes or, with nothing built, a file the issue names | A file that every change touches, such as a test file of broad reach, makes two unlike work items of one kind, and the judgment then comes out `whole`, which is the answer the agent gives where it cannot tell. The error costs a round the work might not have needed, and never a missed one. | chosen: it is the one fact the records carry that the agent reads as a field and compares exactly, a path against a path, in a block of the round-record form it already opens; the premise was checked on the two `must` work items that stand (*Grounding*): `1796195986-...` names `pr-check/skills/code-review/scripts/chain_check.py`, the very file a change of the check (#579) changes, and no file of a view (#662). |
| The kind is the contract class: the second ground's list (a protocol, a record form, a check, a hook, a permission, a role's grant, a migration, a rule) | The agent classes each earlier work item by reading its frame, and two readings of one work item differ: a change of `chain/step.ts` is the chain's order or a record form depending on the reader. A rule that asks for a classification returns the disagreement the issue reports, as a new one. | rejected |
| The kind is the issue's prefix or its branch's: `fix/`, `feat/`, `test/` | `fix/536` and `fix/579` change the check, and a `fix/` for the tab strip (#662) changes a view: one prefix holds both kinds, so #662 stays `whole` (*Grounding*, the branch rows read). A prefix is the commit convention's word for what a change does to the product, and the issue's labels are the tracker's, which the daemon's records do not carry. | rejected |
| The kind is the route the earlier work item took | Every route in the release is `whole`, as the run showed, so the route names no kind and the rule would say nothing | rejected |
| The kind is a folder: the earlier `must` finding and the change share a folder of the tree | A folder holds everything of its kind or nothing of it: `apps/desktop/test/` shares a folder with every case and `apps/desktop/src/daemon/` with the chain, the ledger and the panes; the depth that separates a check from a view cannot be named once for the repository | rejected |
| Keep the sentence and add nothing: the agent reads "same kind" in its own words | The three real-login judgments of #51's comment: the agent read it as any earlier work item, in two of three | rejected |
| `routePrompt` lists each earlier work item with a `must` finding and its `location:` paths | The daemon then reads the round-record form to build a line of every judgment's prompt, with a case for it, and the prompt grows for the work items that hold no `must` at all; the agent reads two records today, and the rule is the decision that the issue owes whether the line is there or not. It also cannot name the files of the change, which the agent compares against | rejected: left for a later issue (*What the daemon could do beyond the issue*) |
| A case that runs the agent against a fixture of earlier work items | No case of the repository spawns a real session: the suite's cases read files and fake the launch, so a case of the agent's reading would hold the fake. The promise is the agent's, and a real run is the only thing that holds it (`docs/testing.md`, which keeps real sessions out of the suites) | rejected: row 3 of *User scenarios* is the real-login run |
| The first ground's reading of a look joins this work item | The two bullets are separate sentences of one section, a build of either needs no part of the other, and the issue's *Done when* names the third ground only; one pull request on both makes a round on the first read what the third needs | rejected: the orchestrator files it (*Scope*, out) |
| The pull request check or the daemon reads what a `grounds:` line names | A script comparing a directory name and a file in free text is the grammar rule `skills/core/SKILL.md` *Judgment is spent where meaning is the question* refuses; a script that answers "these differ" where the meaning is the same is the worst result the process can give | rejected |
| The exact wording of the sentences, and where in the third condition's bullet they stand | A person who reads the definition and an agent that reads it read the same sentences as they ship, and the case holds those; no other program or phase reads the wording | left to the build: no other person, program or later phase breaks on either way, since the daemon reads the answer's blocks and not the definition's sentences, and the case of *User scenarios* row 1 holds whatever sentences the build writes, as the build writes the case |
| Whether a `must` finding located in the work item's own records counts | An earlier work item's `must` that names only its own directory under `agentory/threads/` names no file the change changes, so by the rule it is another kind | left to the build: no other person, program or later phase breaks on either way, since the rule as chosen already answers it and the build restates it or not |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | *Scope* items 1 and 2: the sentences that say the kind in `apps/desktop/role-bundle/agents/orchestrator.md`, and the case that pins them in `apps/desktop/test/role-bundle.test.ts`. No handover. | `pnpm --filter @owlery/desktop run test` (the one suite that holds `role-bundle.test.ts`; its narrow run is the file `apps/desktop/test/role-bundle.test.ts`) and `pnpm --filter @owlery/desktop run test:app`, since the built-app files read `role-bundle/` (`agentory/config.json` *Check inputs*, `test:app`), which `apps/desktop/test/role-bundle-app.test.ts` reads. The real-path run of *User scenarios* rows 1 and 4: the case reads `apps/desktop/role-bundle/agents/orchestrator.md` in the tree, with no copy. Row 3, the real-login judgment, spawns an agent and needs a login, so the build does not take it: **the orchestrator takes it after the build**, as `skills/implement/orchestration.md` places it. | f6c7602c |

## Overlap with the release

The other open items read are #671 and #672 (`gh issue view`, 2026-12-03), each a change of a case of the built-app files (`built-app-navigation` and `terminal-basics`, which the issues' titles name), and no open pull request stands for either (`gh pr list --state open`, 2026-12-03).

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #671, #672 | None: this work changes `apps/desktop/role-bundle/agents/orchestrator.md` and `apps/desktop/test/role-bundle.test.ts`, and each of those changes a built-app test file of its own. Neither reads the definition's third condition, and this work adds no content a check of the tree reads from them. | No order is owed: any of the three may merge first | The one place they meet is the `test:app` suite's run, whose inputs include `apps/desktop/role-bundle/` (`agentory/config.json` *Check inputs*): a merge of this work into a branch that holds either of the others reruns it, and neither of the others changes what the definition says. |

## Operational impact

None: no migration, environment variable or dependency, and no break for a repository that runs Owlery. A route judged after the build reads the sentences as written; a judgment already recorded stands as it was made. This work item does not carry the release's version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
