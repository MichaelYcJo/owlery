# Implementation Plan: the role bundle's texts (#529, #541)

## Technical context

The tree as read at `34cc00aa`.

The work changes four texts of the role bundle and one test file:

- `apps/desktop/role-bundle/skills/implement/fix-pass.md` *implement, the fix pass*, whose opening paragraph the crafter reads at a fix pass (G1 and G7 of `frame/design.md`).
- `apps/desktop/role-bundle/templates/records/sdd-gaps.md` *Scope confirmation*, which no program reads (G5, G6).
- `apps/desktop/role-bundle/skills/agent-contract/SKILL.md` *2 Narrow and often; the broad gate is the orchestrator's*, and `apps/desktop/role-bundle/agents/proofer.md` *Rules* (G2, G3).
- `apps/desktop/test/role-bundle.test.ts`, which reads the bundle in the tree and pins these texts (G8, G9).

The daemon's code does not change: `apps/desktop/src/daemon/chain/prompts.ts` already states the merge's exception and names no owner of the broad gate (G1, G2).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A1. `fix-pass.md` cites `agents/crafter.md` step 4 for the heavy runs the pass owes, and keeps naming what the prompt ends with | A reader of `fix-pass.md` opens a second file to learn which runs are owed. The crafter holds that file as its own definition (G7). A pane's session that makes the pass itself is given no prompt with a block of heavy runs, so the clause does not describe its pass in either wording. | chosen: `crafter.md` step 9 already cites step 4 for the same runs, and step 4 is in the definition that the fix-pass session runs as (G7). The rule is then stated where the prompt is described for a build, and nowhere again in `fix-pass.md`. |
| A2. `fix-pass.md` keeps its own statement and adds the merge's exception, in the words of step 4 | The next change of the rule has to find this statement as well. #472's review round 1 brought three statements to one rule and left this one, which is how #529 arose. | rejected |
| A3. `fix-pass.md` cites `skills/verify/SKILL.md` *Scope: cheap and often, broad and once* | That section states which runs a merge owes, for every party, and not what a crafter's prompt ends with. The paragraph describes the prompt, which step 4 describes. | rejected |
| A4. Keep the statements of the heavy-runs rule in `crafter.md` step 4, the verify skill and the prompt's block, each as it stands | Three texts state one rule, so a later change can again leave one behind. The premise that keeps them, checked: each serves another reader at another step. The prompt is what the crafter acts on, step 4 tells the crafter what the prompt holds, and the verify skill states the rule for the proofer, the inspector and a pane's session. Each is pinned by a case: `role-bundle.test.ts` for step 4 and the verify skill, and `chain-prompts.test.ts` for the prompt (G8). | chosen: no reader loses a statement it needs, and the pins catch a change to one of them. |
| A5. Replace those statements with one home, such as the verify skill, that the others cite | The prompt is sent to a session that may never open the verify skill, so the prompt would have to state the rule anyway. Step 4 would send the crafter to a file its rules file does not hold (G7). | rejected |
| A6. Name Owlery as the owner of the broad gate in rule 2's heading and in `proofer.md` | None found: the verify skill, the inspector's definition, the inspection's form and the core already name Owlery, and the bundle's `README.md` defines Owlery as the daemon in a chain it runs and the chain command in a pane (G2). | chosen: it is the owner #541's *Done when* asks for, and the policy's (`docs/architecture.md` *Code runs the order, the orchestrator judges*). |
| A7. Name the daemon as the owner | In a pane the chain command runs the gate (`skills/inspection/SKILL.md`, the `gate` row), so the heading would be wrong in one of the two launches. | rejected |
| A8. Keep the orchestrator as the owner, and change the verify skill to match | The bundle's orchestrator agent runs no command that asks for permission, and Owlery's code runs the order (G3). The heading would name a party that does not run the gate in either launch. | rejected |
| A9. Give rule 2's heading no owner, as "the broad gate is no agent's" | #541's *Done when* asks that the heading and the verify skill name one owner. A heading that names none leaves a role session to look for one. | rejected |
| A10. The template's placeholder takes the case from `skills/implement/SKILL.md` *4. The closing memo — only what the diff cannot show* | None found: no program reads the placeholder (G6). | chosen: those are the bundle's own words for the case, so the template and the skill read the same (G5). |
| A11. Define the ladder and its rungs in the bundle again | The bundle holds no ladder (G5), as #541 reports #489 left it, and no stage of Owlery's chain chooses a rung. The template would bring back a term for one line. | rejected |
| A12. The full sentences of `fix-pass.md`, the template, rule 2's heading and `proofer.md` | None: no program reads them (G6), and each sentence holds its result under *Scope* items 1 to 4 of `frame/design.md`. | left to the build: the agents that read them break on neither wording while it holds that result, and the case of *Scope* item 5 pins the wording the build writes. |
| A13. Whether the cases of *Scope* item 5 join an existing `it` of `role-bundle.test.ts` or form a new one, whether the pin of `proofer.md` stands there or in `role-bundle-review.test.ts`, and whether one case reads every file of the bundle for the orchestrator's ownership of the gate | None: no other program or phase reads a test's layout. The size rule of `docs/architecture.md` *Overall layout* names `role-bundle.test.ts` once it passes 800 lines (G9), for the proofer to judge. | left to the build: the case holds the same facts in any of these layouts, and #541's *Done when* asks only that `role-bundle.test.ts` hold the template's case and the owner's. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | *Scope* items 1 to 5 of `frame/design.md` | The unit suite, `pnpm --filter @owlery/desktop run test` with `test/role-bundle.test.ts`, each other test file the phase changes, and the files that `node apps/desktop/scripts/tests-reading.mjs <paths>` lists for the paths the phase changes; run as `"$OWLERY_RUN" test -- <words>` where the environment names `OWLERY_RUN`. The built-app suite, `pnpm --filter @owlery/desktop run test:app`, owed because `apps/desktop/role-bundle/` changes (G12). The typecheck contract rule 2 owes, `pnpm run typecheck` in `apps/desktop`, since a `.ts` test file changes. The search `git grep --no-color --no-line-number -P -e 'second-rung' -e '\brung\b' -e "orchestrator's broad" -e "broad gate is the orchestrator's" -- apps/desktop/role-bundle apps/desktop/src/daemon/chain/prompts.ts ':!agentory/threads/1796129246-the-role-bundles-texts'`, run from the repository's top, prints no line and exits 1 (G11 shows it can fail). The run on the real path for each promise: #541's three *Done when* items, and S1 for #529, which lists none, are each a case of `role-bundle.test.ts` that reads the file under `apps/desktop/role-bundle` in the tree, seen red against the text at `34cc00aa`. No run spawns an agent or needs another platform. | a06bcabc |

## Overlap with the release

Read on 2026-12-01: #564's branch at `6c80f565`, with its frame; #570's branch at `9a244f98`, with its frame and phase 1; the branches of #546, #535, #441/#443/#444/#448, #491, #496 and #553, which held only their routing; and the issues of each, with #572, which has no branch.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #564 | `apps/desktop/test/role-bundle.test.ts`: #564 re-points its imports of `chain-command` and `shared/protocol`, and this work adds and rewrites expectations inside its cases. #564's citations case also reads every text under `apps/desktop/role-bundle` (G10). | #564 | #564 comes earlier in the milestone's order and its build is under way. Its change to the file is the import lines and this work's is inside cases, so taking the base is a merge git makes alone. This work's texts cite no unit of code, so the citations case finds nothing in them either way. |

No other item of the release meets this work. #570 changes `apps/desktop/src/shared/protocol-work-item.ts`, the version files and the view, and no text of the bundle. #444 names cases that now stand in `apps/desktop/test/role-bundle-app.test.ts`, which this work runs under `test:app` and does not change.

## Operational impact

None. The texts ship inside the app's role bundle at the next build. A role session of an older build keeps the old texts (S4 of `frame/design.md`).

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-01 | What did the reading at the spawn propose? 0 proposals: 0 agree, 0 agree with a change, 0 reject. *Scope* items 2 and 4 with S2 and S3 hold #541's first and second *Done when* items, item 5 its third, and item 1 with S1 holds #529's fix. | The frame at `477231ce`, read against `gh issue view 529` and `gh issue view 541` on 2026-12-01 | `skills/implement/orchestration.md` *The frame is read against the issue at the spawn*, of the AgenticSeal plugin 0.45.0 |
| 2026-12-01 | Which prefix the pull request's title takes: `fix:`, since the role bundle's texts stated the fix pass's heavy runs without the merge's exception and named two owners of the broad gate and a rung the bundle no longer defines, and the work corrects those texts; `docs:` came closest, but the texts are what an agent reads at work, not documentation of the repository. | `frame/design.md` *Scope* | `skills/commit-pr-convention/SKILL.md` of the AgenticSeal plugin 0.45.0 |
