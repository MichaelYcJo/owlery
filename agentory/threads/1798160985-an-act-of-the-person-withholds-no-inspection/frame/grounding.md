# Grounding: 1798160985-an-act-of-the-person-withholds-no-inspection

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/aicd.md` *The inspection and its check*, "The inspector withholds on the change" | It says what holds an item only a run can show, and names rows alone. *Scope* item 3 changes it |
| `docs/aicd.md` *A work item's directory*, "A step left for the person" | Each action that leaves the machine becomes a step, whose one writer is Owlery and whose state is the person's mark. H1 reads that block |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "Under the routing answer `agentic`" | No stage takes an action that leaves the machine, and the work goes on past it. An inspection withheld for such an action stops the work the clause sends on |

## Facts

- What produces the symptom is the inspector's definition. `apps/desktop/role-bundle/agents/inspector.md` *Order of work* lists what holds an item only a run can show, and the list holds rows of `gaps.md` alone, so an item with a step and no row is a reason of ground (a). It stands in this repository, and the issue asks to change it.
- The withheld inspection of #1977's second real run, read in the records that run kept, gives that reason: no row holds the item, and the step "holds nothing for it in place of a row". It read the step's `how:` line against the code in the same run and found that it held.
- The crafter's definition asks for a row beside the `leaves:` block only for a run the plan gives to the person because it starts an agent or needs another platform. For an action that leaves the machine it asks for the block alone. The kept `decisions.md` holds that step, and the kept `gaps.md` holds a row for the phone look alone.
- `apps/desktop/role-bundle/skills/implement/framing.md` gives a run to the person for those two causes and says nothing of an act that leaves the machine. The framer of the kept run wrote the act into the cell on its own judgment.
- The inspector already has the step. The daemon commits it with the phase's record before the inspection, and the inspection's prompt names `decisions.md` wherever the file stands (`apps/desktop/src/daemon/chain/prompts.ts`). So the inspector lacks a rule and no input.
- "Mark taken" writes the step's state and touches no row of `gaps.md` (`apps/desktop/src/daemon/decision-record-text.ts`).
- The settle keeps a work item's directory while its memo holds an open row (`apps/desktop/src/daemon/closing-memo.ts`). A step keeps none (`apps/desktop/src/daemon/settle.ts`). So a row written beside a step would outlive the person's mark.
- The person reads a step that stands `left` in three places, and a row of `gaps.md` in none of them: "Steps for you" in the work item's view (`apps/desktop/src/renderer/view/decisions.ts`), "Steps left for you" in the part of the pull request's body to read before merging (`apps/desktop/src/daemon/github.ts`), and the hold of a merge the person delegated (`apps/desktop/src/daemon/pull-request-watch.ts`).
- The pull request check of this tree reads the rows of no `gaps.md`: `git grep -n -i "gaps\|not verified" -- pr-check` prints the file's name as a mark of a records folder and in comments. `executed`
- #1977's branch, read on 2026-12-25, leaves an inspection standing when a commit only marks a step taken or adds the inspector's own step. It changes `apps/desktop/role-bundle/agents/inspector.md` in the rule on what a later run audits, and no line on what holds an item. With it, an inspection cleared under H1 stands after the person's mark, so the act costs no second inspector.
- Where the newest verdict reads `withheld`, the chain owes an inspection at its next start (`apps/desktop/src/daemon/chain/step.ts`), so S5 needs no code.
- In the kept run, handing the issue over to the verdict took 8 minutes, the inspector's session 72 seconds of them. The kept clock of the run gives both.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| The crafter writes a row under `the person` beside the step | The person marks the step taken and the row stays open. The settle then keeps the directory, or a settler has to decide the row. Where a crafter forgets the row, the inspection is withheld again | One act would stand in two records, and the person's mark reaches one of them. The person sees the row nowhere |
| The daemon writes the row when it writes the step | The two come apart at the mark as above, unless every act on a step also rewrites the memo | It is the same second statement, with code to keep the pair in step |
| The daemon names each step in the inspection's prompt as what holds an item | A step that names another act would be handed over as holding the item | The inspector already has `decisions.md`, and whether a step's act is the item's is meaning, which is the inspector's to judge |
| The inspector leaves out every item that only the person can do | An act nobody recorded reaches the merge with nothing that tells the person | The second item of *Done when* asks that such an item stay a reason |
| Only the words "in place of a row" change, with no text for the framer, the crafter and the proofer | A crafter who reads the rule for a run writes the row anyway, or a round asks for it | The act would again stand in two places on some runs and in one on others |
