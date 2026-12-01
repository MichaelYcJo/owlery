# Review round 2: 1796016630-the-role-bundles-texts-hold-what-it-ships

```iadd
target: f43891d8, fixes 32026be1..f43891d8
```

This is a verifying round. It answers the two findings round 1 closed, and it reads the code and the bundle's texts that the fix commits `9b8c265c`, `6b613448` and `55296808` changed. The caller narrowed the round to that, and asked in particular whether any text of the bundle still gives a role session a second instruction on what is asked before the first edit or on the typecheck. The round read the range's changes to the work item's records (`changelog.md`, `frame/design.md`, `frame/plan.md`, `gaps.md`) and searched every record of the work item for the two facts. It did not read each record whole again, since the caller left the rest to round 1 and the settle.

Carried from round 1 and not searched for again: the coordinates of its two findings, and its two search commands, which this round ran again at `f43891d8`. Re-derived: every verdict below.

## Findings

None.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the batch rule has one statement, in core, and it no longer sends the reader to a section that says something else. `apps/desktop/role-bundle/skills/core/SKILL.md:92-100` says that whatever needs a person is asked once, in the work item's batch that Owlery asks before the first edit, for every work item the request hands over. It says that a pane's session asks at its start only what `skills/inspection/SKILL.md` *The route, before the first edit* names, and that a later question is first decided from the code and the policy. The cited section (`skills/inspection/SKILL.md:28-57`) agrees. It has the pane's session ask the route only where `stands` is null, with one question of the models, and "Ask nothing else at the start but the one question of the models" (`:51`). Core's "only what ... names" defers to the section, so core's shorter "with it the question of the stages' models" leaves no second reading of the condition "where you recommend a model". The cited bold rule stands at `agents/orchestrator.md:267`. The section `skills/inspection/SKILL.md` *A run under `Automation` `yes`* (`:207-213`) agrees with the new `questions.md` paragraph at `skills/implement/SKILL.md:241-245`. `skills/implement/SKILL.md:150-151` cites core and does not restate the rule. The `frame/questions.md` row at `:269` reads "with the frame, then as they arise". The fix pass's claim of the code holds: `src/shared/batch.ts:1-2` says the batch holds the questions of the work items one creation hands over, asked once before the first work item's first edit. Read.

Second instructions. `git grep -n -F 'batch' f43891d8 -- apps/desktop/role-bundle` prints 10 lines. `git grep -n -F 'first edit' f43891d8 -- apps/desktop/role-bundle` prints 9, some of them the same. Apart from core's paragraph, they are: Owlery's batch and its model recommendations (`README.md:37`, `agents/orchestrator.md:29`, `:94`, `:96`, `:213`), the crafter's *Never* item that the routing was asked before it was spawned (`agents/crafter.md:133`), batched reads (rule 10, `skills/agent-contract/SKILL.md:133`), the `routing.md` row and the line that routing is written before the first edit (`skills/implement/SKILL.md:100`, `:266`), the implement citation (`:150`), and the inspection skill's own route section and description (`:6`, `:15`, `:28`, `:30`). None of them states what is asked before the first edit differently from core. Executed. The search is a sample under contract rules 12 and 19, because a statement in other words escapes it.

The pin fails without the fix. In the round's clone at `f43891d8`, the three texts were set back to `32026be1` with `test/role-bundle.test.ts` left at HEAD. The case at `test/role-bundle.test.ts:183-198` then failed at `:185`, on the core sentence. Executed, see `## Probes`.

```iadd
confirms: round-1#2
```
What holds: the prompts and the scope table now state the typecheck by rule 2's two kinds of checker, in the order and with the bounds rule 2 gives. Rule 2 (`skills/agent-contract/SKILL.md:37-41`) says: over the files a commit changes, before that commit, where the checker takes files; once before a phase or a fix pass hands back, over each project a file you changed belongs to, where it reads a project. `chain.ts:1857` (`buildPrompt`) and `chain.ts:1428` (`fixPassPrompt`) say the same. They name each kind with its bound, and say "Fix what it finds in this phase" or "in this pass". The fix pass prompt bounds the project run "before you append a close block". That is earlier than rule 2's "before you hand back a fix pass" and falls inside it, so it adds no second rule. The docstrings at `chain.ts:1411-1416` and `:1828-1832` name both kinds. The verify row at `skills/verify/SKILL.md:212` names both kinds under rule 2. `skills/implement/SKILL.md:201` sends the typecheck to rule 2 in the same two kinds. Read.

Second instructions. `git grep -n -i 'typecheck\|type-check\|type check' f43891d8 -- apps/desktop/role-bundle apps/desktop/src` prints the lines above, rule 2's own lines and the framer's *Never* item (`agents/framer.md:105`). The framer commits no code, so rule 2 owes it no typecheck, and the item agrees. A second search for `tsc`, "type error" and `mypy` over the bundle and `src/daemon/` printed nothing more. `git grep -n -F 'typecheck of each project' f43891d8 -- apps/desktop <the work item's directory>`, round 1's evidence command, now prints only round 1's own record. Executed. Both searches are samples under contract rules 12 and 19.

The pins fail without the fix. With `chain.ts` and `skills/verify/SKILL.md` set back to `32026be1` in the clone, the build case failed at `test/chain.test.ts:625` and the fix pass case at `:698`, each on its prompt line, which the old sentence "Before you hand back, run the typecheck of each project a file you changed belongs to, as contract rule 2 states" filled. The rule 2 case failed at `test/role-bundle.test.ts:176`, on the verify row. Executed.

What matched: the orchestrator's fold at `f43891d8`. `frame/design.md` *Scope* item 14 (`:66`), the prompt rows 2 and 3 (`:141-142`), the verify row (`:168`) and *What each citation becomes*, the row for `skills/implement/orchestration.md` (`:184`), say what the target holds. So do `frame/plan.md:79` and `changelog.md:9` and `:17`. The `## Rule changes` sentence for `docs/testing.md` (`frame/design.md:222`, and its Korean edition at `:226`) names only the project's typecheck. It is about this repository, whose checker in `apps/desktop` reads a project (`frame/design.md:31`), so it names the one kind that applies there. The fix pass's `gaps.md:10` row labels its own typecheck and broad gate `unverified` and names the broad gate, which is honest under the rules this build runs by (`frame/plan.md:46`). Read.

What matched: the new case at `test/role-bundle.test.ts:183-198`, read against the other cases of the file. It pins the core sentence and the three implement sentences that no other case pins. It refuses the four old clauses in every Markdown file of the bundle. The citation case (`:257` and after) checks only that the cited section stands, so it covers none of this. Read, and executed in the run at HEAD.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository's typecheck and the broad gate at `f43891d8`: `unverified`. The round ran none of them, under contract rule 2 and the caller's instruction | `gaps.md` *Not verified*, the row of the fix pass of round 1 | the orchestrator's broad run, and the inspector's spawn after it |
| Each record of the work item read whole at the target. The caller narrowed the round to the fix diff and to the two facts. Round 1 read the rest at `32026be1`, and this round read only the range's changes to the records and the two searches | `agentory/threads/1796016630-the-role-bundles-texts-hold-what-it-ships/` | the inspector, which reads every party's account against the tree |

## Probes

| Command | Result |
|---|---|
| In `apps/desktop` of a clone of the branch at `f43891d8` in the round's scratch folder: `OWLERY_BACKGROUND=1 sh <scratchpad>/heavy.sh node scripts/test-in-electron.mjs test/role-bundle.test.ts test/chain.test.ts` | exit 0; 2 files, 227 passed |
| In the same clone, `git checkout 32026be1 -- apps/desktop/role-bundle/skills/core/SKILL.md apps/desktop/role-bundle/skills/implement/SKILL.md apps/desktop/role-bundle/skills/verify/SKILL.md apps/desktop/src/daemon/chain.ts`, then the same command with `-t 'typecheck\|before the first edit'`, then `git checkout HEAD -- apps` | exit 1; 4 failed, 223 skipped: `test/chain.test.ts:625` and `:698`, `test/role-bundle.test.ts:176` and `:185` |
| `git grep -n -F 'batch' f43891d8 -- apps/desktop/role-bundle` and `git grep -n -F 'first edit' f43891d8 -- apps/desktop/role-bundle` | 10 lines and 9 lines, listed under the first confirmation |
| `git grep -n -i 'typecheck\|type-check\|type check' f43891d8 -- apps/desktop/role-bundle apps/desktop/src`, and `git grep -n -i -E '\btsc\b\|type error\|types? ?check\|mypy' f43891d8 -- apps/desktop/role-bundle apps/desktop/src/daemon` | the lines listed under the second confirmation, and no other |
| `git grep -n -F 'typecheck of each project' f43891d8 -- apps/desktop agentory/threads/1796016630-the-role-bundles-texts-hold-what-it-ships` | 4 lines, all in `trail/rounds/round-1.md` |
