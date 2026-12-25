# Inspection: 1798160985-an-act-of-the-person-withholds-no-inspection

`<scratch>` is the inspector's scratch directory, `<clone>` its own clone there at the audited commit, `<keep>` the folder the real run's files were kept in, and `<three files>` stands for `test/role-bundle-review.test.ts test/role-bundle-frame.test.ts test/role-bundle-texts.test.ts`, run by `pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs`.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| Five cases are red against the texts before the change | `trail/phases/phase-1.md` *Seen red* | in `<clone>`: `agentic red --from c982f30bc --tests "<three files>" apps/desktop/role-bundle` | holds: 5 failed and 88 passed with the old texts, exit 0 at `fcb95ee9f` |
| The turned rules of the inspector's text each turn a case red (four sampled: a step for another act, the item nothing holds, a step `taken` in a run after `withheld`, `taken` asked for proof) | `trail/phases/phase-1.md` *Seen red* | in `<clone>`: `agentic mutate apps/desktop/role-bundle/agents/inspector.md` with four `--replace` pairs | holds: 4 mutants, 4 red |
| The turned rule of the crafter's text, that a run left as a block keeps its row, turns a case red | `trail/phases/phase-1.md` *Seen red* | in `<clone>`: `agentic mutate apps/desktop/role-bundle/agents/crafter.md`, one pair | holds: red, on the crafter's pin in `role-bundle-texts.test.ts` |
| The turned rule of the round's text, that the missing row is no finding, turns a case red | `trail/phases/phase-1.md` *Seen red* | in `<clone>`: `agentic mutate apps/desktop/role-bundle/skills/code-review/SKILL.md`, one pair | holds: red, on that sentence's pin |
| `node scripts/documents-check.mjs` exits 0 | `trail/phases/phase-1.md` *What the runs showed* | the same command in `<clone>` | holds: exit 0, each document with its Korean twin |
| round-1#1: the template names the act in place of a run, and a case holds it | `trail/rounds/round-1.md` finding 1 | in `<clone>`: `agentic red --from 07297349c --tests "<three files>" apps/desktop/role-bundle/templates/records/sdd-plan.md`; the bundle's templates, forms, agents and skills searched for the *Verified by* cell, a later act and `leaves:` | holds: the S6 case alone fails, on the template's sentence, and passes at `fcb95ee9f`. The sentence agrees with `skills/implement/framing.md` *A phase is verified by its suites, and each promise by a run on the real path*. The search, a sample, found no other text of the framer's cell that states the old rule |
| round-1#2: the changelog no longer says that the roles stopped writing a second record | `trail/rounds/round-1.md` finding 2 | `changelog.md` read against the issue and against `agents/crafter.md` step 10 at the base | holds: the sentence is replaced, and its words "Where Owlery runs the chain itself" agree with the file's last paragraph |
| First judged clause of a small change, on `92db1b71f`: a case fails with the change taken out | `92db1b71f` | the `agentic red` of round-1#1 above | holds: the one change outside the records is the template's sentence |
| Second judged clause, on `92db1b71f`: no format another program reads changes | `92db1b71f` | `git show 92db1b71f` read | holds: the template's guidance is prose between `<` and `>`, and its headings, columns and blocks stand as they were |
| First half of the real run: with the step and no row for the act, the inspection cleared | `gaps.md` row 1 | `<keep>/agentory-half1` and `<keep>/watch-half1.log` read | holds: `decisions.md` step 1 names `SHOP_NOTICE`, its value and the hosting account, `gaps.md` has rows for the suite and the look on a phone alone, and the verdict is `cleared` with item 5 held by step 1 |
| Second half: with the step taken out, the inspection withheld and named the item | `gaps.md` row 1 | `<keep>/agentory-half2` and `<keep>/watch.log` read, and the two halves compared with `diff -r` | holds: `decisions.md` lost step 1 alone, and the verdict is `withheld` on ground (a), naming *Done when* item 5 |
| The second inspection went on in the first one's session, so it was no fresh reader | `gaps.md` row 1 | `<keep>/ledger-1.json` read | holds: the second inspection's `resumed` names the first one's session |
| The run was of the app built from `7f1072538` with real sessions | `gaps.md` row 1; `frame/plan.md` *Judgments of the run* | the bundle in the built app compared with the tree's by `diff`, for each text the change touches | holds as far as the kept files show: each text is the tree's, with the `model:` line the build adds to the two agents, and the ledger names a model and a cost for each role's session. No kept file names the commit the app was built from |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| Done when 1: an item that holds an act only a person can take, where the crafter left the step, is not withheld for a missing row of `gaps.md` | `apps/desktop/role-bundle/agents/inspector.md` *Order of work* step 3, the item on a step of `decisions.md`, and *Rules*, the reading after a `withheld` verdict; the first half of the real run | holds: a step `left` or `taken` holds the item where its lines name the act and only the person can take it, and a verdict withheld earlier for the missing row is read again by the steps |
| Done when 1, second sentence: the frame says which text or code changes, the crafter's, the inspector's or the daemon's | `frame/design.md` *Scope* | holds: the inspector's text changes what holds an item, the framer's, the crafter's and the round's texts follow it, and the daemon's code is out |
| Done when 2: an item that no step and no row holds is still withheld | `apps/desktop/role-bundle/agents/inspector.md` *Order of work* step 3, its last item; `docs/aicd.md` and `docs/aicd.ko.md`, the paragraph on what the inspector withholds on; the second half of the real run | holds: it is a reason of ground (a) that names the item and the part nothing holds, and a step for another act, or for one a stage could take, holds nothing |
| The release note: each sentence of `changelog.md` | the issue; the bundle's texts; `apps/desktop/src/daemon/chain/step.ts`, which owes a new inspection after a `withheld` verdict; `apps/desktop/src/daemon/daemon-chain-stage.ts`, the one caller of `leftStepsOf` | holds |
| Removals: `## Removes` of `frame/design.md` | `frame/design.md` | holds: it reads `nothing`, and the changelog names none |

## Notes

No note.

```aicd
target: fcb95ee9f19305861320e38b6af683b8e08bbfc9 against 94d1aa6d4f58e724f10e8884a6b876a5a6a6ec91
confirms: round-1#1
confirms: round-1#2
Verdict: cleared
```
