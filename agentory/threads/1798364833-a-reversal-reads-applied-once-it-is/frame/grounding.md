# Grounding: a reversal reads applied once a pass says it is (#2048)

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges* | Code runs the order and an agent judges meaning, so a pass says whether it carried a reversal out and no script guesses it |
| `docs/architecture.md` *Records are committed to the repository*, the rule on who writes each stage's record | The crafter hands a block back and Owlery writes the record, for the daemon's chain and a pane by the same modules. H1 goes that way |
| `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, the rule on a work item's line | A person reverses a decision with a message, and the record keeps it. H2 keeps the words in every state but `decided` |
| `docs/architecture.md` *Overall layout*, the rules on a subject's module and on a file's length | The module of *Scope*, and that phase 1's cases of the command stand outside `apps/desktop/test/chain-command-stages.test.ts` |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | Phase 2's shots |

## Facts

What produces the symptom:

- The recorder of a fix pass writes every reversal the pass got as `applied` with the branch's head, and reads nothing of the answer for it (`apps/desktop/src/daemon/build-stages.ts`). Neither the prompt nor the role text asks the crafter to say what became of one (`apps/desktop/src/daemon/chain/prompts.ts`, `apps/desktop/role-bundle/agents/crafter.md` *Order of work*). The producer stands in the repository, and it is what the issue asks to change.
- `executed`, a probe that bundled the tree's code and ran `recordFixPass` on a scratch repository whose round 1 holds no finding, with a decision that stands `reversed` by "Sign them with my key." and the answer "I signed nothing: this session holds no key.": the record read `applied` with the commit the branch stood at before the pass, and nothing else told of the answer.
- That write is the one place that sets `applied` from a pass. The write that replays a kept commit takes its marks from it (`apps/desktop/src/daemon/cut-commit.ts`, `apps/desktop/src/daemon/stage-commit-kept.ts`). Found with the search of `frame/design.md` R1 and by following each caller of the record's writer of `applied`. The passes on a person's comments, on a failed check and on a merge get no reversal.

What the plan stands on:

- `executed`, in the same probe, on what holds a merge given to Owlery (`apps/desktop/src/daemon/pull-request-watch.ts`): a reversal of a decision that is not heavy holds nothing, whether or not a commit holds it. One of a heavy decision holds the merge until a commit holds it, and holds nothing after that.
- `executed`, in the same probe, on the order (`apps/desktop/src/daemon/chain/step.ts`): with a standing reversal, a cleared inspection and the route with no review, the order answers `cleared` and owes no pass. With a review and no round yet it owes round 1, after which the pass is owed. `apps/desktop/test/chain.test.ts` pins that a reversal is no step of the route without a review.
- `executed`, in the same probe: this build refuses `state: returned` and names its line, as an earlier build will.
- A person's reversal is committed to `decisions.md`, which is no closing record, so its commit lapses the inspection, and "New inspection" starts the chain, which owes the pass (`docs/aicd.md` *The three states, as Owlery reads them*, `apps/desktop/src/daemon/chain/step.ts`).
- A commit that marks a step taken does not lapse the inspection (`apps/desktop/src/daemon/left-steps.ts`, `pr-check/lib/left_steps.py`). So "Mark taken" costs the person no new inspection.
- The pull request check reads the steps of `decisions.md` and spells no state of a decision, so H2 does not reach it.
- "Route…" takes a work item that is built and not merged from a route without a review to one with it (`apps/desktop/src/daemon/route-change.ts`). S15's sentence stands on that.
- The inspector already holds each `applied` decision to the tree and withholds where the tree does not do it (`apps/desktop/role-bundle/agents/inspector.md` *Order of work*). It is the second reader of what the pass said.
- A step that is no finding's holds a merge given to Owlery, stands in the line's count and in the pull request's body (`apps/desktop/src/shared/finding-step.ts`, `apps/desktop/src/daemon/github.ts`). H3 needs no reader of its own for these.
- Files near the bound on a file's length: `apps/desktop/src/daemon/daemon-chain-run.ts` and `apps/desktop/test/chain-command-stages.test.ts` (`scripts/file-sizes.mjs`).

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| The row says "Handed to a pass" in place of "Applied in", and the record stays | The next round, the inspection and the person still learn from nobody whether it was done | It changes the symptom's words. The producer is the write |
| A script reads the diff, or counts the pass's commits, to say whether it was carried out | A pass that fixes a finding and leaves the reversal reads as having carried it out, as in #2008's first round | Whether a commit does what a person asked is meaning |
| The proofer's round alone says it | A reversal waits a round more to be told apart, and the pass that knows it could not is not asked | The round and the inspection read the result, as they read a finding's close |
| A pass that says nothing fails the stage | A finished pass with its fixes is thrown away and paid for again over one missing block | The person is told by S4 and loses nothing |
| A pass that says nothing leaves the decision `reversed` | The next pass gets the same words, and the chain may pay for it at each start | It never ends by itself, and nobody is told why |
| The decision stays `reversed` and the step alone tells the reason | The order owes a pass on it for ever, and the settle, the merge and the row each have to look at a step to know what `reversed` means | One word for two states |
| A state of its own for "the person lets it be" | Its commit lapses the inspection for a word that changes nothing of the work | "Mark taken" does it and lapses nothing |
| A returned reversal holds the merge by the daemon's own mark of what the person read | Another machine, the pull request's body and the settle never hear of it | A step is in the record |
| The step's place in each file that writes steps, with no module of the reversal's own | The recorder, the settle and the word's writer each spell the opening | `docs/architecture.md` *Overall layout* gives a subject a module |
