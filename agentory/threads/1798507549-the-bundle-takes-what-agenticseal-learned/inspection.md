# Inspection: 1798507549-the-bundle-takes-what-agenticseal-learned

## Claims re-run

Each run was taken in a clone at `3c10cecbfb27f3089e8699aad0fc733bf3040443`, against `cd996b0c80cc8421afefa9cafce02aad9fe1df3a`, and the rows that say so at `bbd4876a26003b8aaab62506610634e99716e708`, which the work item's records alone follow. `<launcher>` is `node scripts/test-in-electron.mjs --bail 1` in `apps/desktop`, `<bundle>` is `apps/desktop/role-bundle`, `<as>` a clone of AgenticSeal with the tag `v0.69.7`, and `<out>` a folder of the inspector's scratch directory. Each file a break touched was the committed one again after it.

| Claim | Source | Command | Result |
|---|---|---|---|
| S19: nothing is left to weigh up to 0.69.7, for a text or an added file | `trail/phases/phase-3.md`, S19 | `node scripts/agenticseal-changes.mjs --repo <as> --to 0.69.7` | holds as the command's output: exit 0, "Nothing to weigh up to 0.69.7." for each text, "None stands." for the added files |
| The 57 changes are the ones the command lists | `frame/grounding.md` *The 57 changes*, `trail/rounds/round-1.md` *Confirmations* | the same command with the base's `taken.json`, its commits compared with the table's | holds: the same 57. The four commits the list names besides, by a file each added under `skills/`, are the four rows of *Files added beside the 57* at `bbd4876a2` |
| The new and changed cases were seen red against the bundle before the change | `trail/phases/phase-1.md`, `trail/phases/phase-2.md`, `trail/phases/phase-3.md`, the three `agentic red` blocks | `agentic red --from cd996b0c80cc8421afefa9cafce02aad9fe1df3a --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs <the six files of the claims>'" <bundle>` | holds: exit 1 with the base's bundle, 17 cases failed, and exit 0 at HEAD |
| The last phase alone is told of the search, from the commit the branch left the base at | `trail/phases/phase-1.md`, the call on `prompts.ts` | `agentic mutate apps/desktop/src/daemon/chain/prompts.ts`, the claim's three breaks, over `<launcher> test/changed-facts.test.ts` | holds: 3 red |
| The daemon hands over the fork and not the phase's start | `trail/phases/phase-1.md`, the call on `build-stages.ts` | `agentic mutate apps/desktop/src/daemon/build-stages.ts --replace 'from: before?.commit ?? fork, fork, issue,' 'from: before?.commit ?? fork, fork: before?.commit ?? fork, issue,'` over the one case of `test/build-stages.test.ts` | holds: red at the line that reads the paragraph of the last phase |
| The crafter's search and where it starts are held | `trail/phases/phase-1.md`, the breaks of the texts | `agentic mutate <bundle>/agents/crafter.md`, step 6's sentence and "where the search starts and not its end" taken out, over `<launcher> test/changed-facts.test.ts` | holds: 2 red |
| Who opens the document on a case that acts early, its form and the merge pass's statement are held | `trail/phases/phase-2.md`, the first call; `trail/rounds/round-1.md`, the `answer:` of finding 2 | `agentic mutate <bundle>/skills/code-review/when-a-case-acts.md`, four breaks, over `<launcher> test/role-bundle-review.test.ts` | holds: 4 red |
| `bbd4876a2`, which no round read: the document's opening names the passes on line comments and on a failed check too. The first judged clause of a small change, that a case holds it | the commit's diff | `agentic mutate <bundle>/skills/code-review/when-a-case-acts.md`, the new words taken out, over `<launcher> test/role-bundle-review.test.ts`, at `bbd4876a2` | holds: red at the pin of that sentence, and green as committed |
| `bbd4876a2`, the second judged clause: no format another program reads changes | the same | read | holds: one sentence of a text an agent reads and its pin. It agrees with `skills/implement/SKILL.md` *2. Implement test-first, and let each rule name its test*, which asks it of the party that builds, and with the passes `agents/crafter.md` names apart |
| Where the run of a break stops, and what counts in a shared run, are held | `trail/phases/phase-2.md`, the second call | `agentic mutate <bundle>/skills/verify/SKILL.md`, two breaks, over `<launcher> test/role-bundle-opens.test.ts` | holds: 2 red |
| A round takes no frame's word that a case is out | `trail/phases/phase-3.md`, the call on `skills/code-review/SKILL.md` | the claim's three breaks over `<launcher> test/cases-left-out.test.ts` | holds: 3 red |
| `round-1#1`: the three texts share one wording, and a text that loses one of the three reasons fails | `trail/rounds/round-1.md`, the `answer:` of finding 1 | `agentic mutate` on `<bundle>/agents/framer.md`, the unmet item taken out, and on `<bundle>/agents/inspector.md`, "takes no case out" turned round, over the same file | holds: red in each |
| `round-1#3`: the rule on this machine's paths is held | `trail/rounds/round-1.md`, the `answer:` of finding 3 | `agentic mutate <bundle>/agents/framer.md`, the scratch folder's placeholder taken out, over `<launcher> test/role-bundle-review.test.ts` | holds: red |
| The run on the real path framed, built and reviewed the seeded issue at `0cd30fca6`, in 4.4 minutes | `gaps.md` rows 2, 4 and 6 | read what the run left: its log, its times and its worktree's records | holds: a design with H1 and `### Cases left out`, a question whose default handles the case, a phase record with its search as typed and what it left, and a round that raised the lone CR as a `must`. After that commit the bundle changed in one sentence, of `bbd4876a2`, and the module and the prompt of this work did not. No record of the run holds a path of the machine |
| The broad gate passed at `e848edece`, though its run of every file failed in `apps/desktop/test/daemon-route-commit-panes.test.ts`, which passed when run again | `trail/gate.md`, both runs; `gaps.md` rows 1, 3 and 5 | read `trail/gate.md`, the run's kept failure and the case; then that file at `7a7aa2d36`, with `build-stages.ts#buildStage` and `changed-facts.ts#changedFactsLine` each made to leave a mark where it is called | holds: the work item's records alone follow `e848edece`. The case that failed compares the order of two commits, of a route's change and of a batch's answer. The diff does not reach it: the file is the base's, its 7 cases passed, and neither function was called, while a case of `test/build-stages.test.ts` called both |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| Each listed change is weighed, and is taken, filed as an Owlery issue of its own, or left with its grounds | `frame/grounding.md` *The 57 changes* and *Files added beside the 57*, the diff of the bundle, #2161, #2163, #2006, and the list the command prints with the base's `taken.json` | holds: each of the 57 changes and of the four added files under `skills/` has a verdict with its grounds. The 8 taken ones stand in the bundle, and the places and issues sampled for the others say what their rows say. For `c65fd7a4`, `scripts/gate.mjs#recordsRefused` runs the pull request's check of the records before the tests |
| Each taken text's release in `taken.json` moves to the release it is weighed up to | `apps/desktop/role-bundle/taken.json` | holds: each reads 0.69.7 |
| The files under `docs/experiments/` stay left | the diff | holds: nothing of them is taken |
| The weighing goes up to 0.69.7, and what makes a run cheaper comes first (comment of 2026-12-28) | `frame/plan.md` *Phases*, the three phases' commits | holds |
| Where a change of the settle's text is taken, the sentence of #1146 keeps its citation (first comment) | `c2520eb8` is filed as #2161 | holds: the sentence did not change |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `gaps.md` row 4, "how its breaks were run, the run did not keep" | The phase record the run left says that its breaks ran with `node --test`, one with a single test file, and names no option that stops a run |

```aicd
target: 7a7aa2d36a979621680cbaae043524dcb3eecc82 against cd996b0c80cc8421afefa9cafce02aad9fe1df3a
Verdict: cleared
```
