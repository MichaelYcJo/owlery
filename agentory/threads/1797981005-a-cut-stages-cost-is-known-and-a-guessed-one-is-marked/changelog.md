# Changelog: a stopped stage shows what it cost, and a cost that is a guess says so

Issue #141: a stage that was stopped, or that ended because Owlery's background process did, showed "No cost reported", though the money was spent. A cost could also be a guess with nothing to say so. The agent reports an amount even for a model whose price it does not know.

## What a stopped stage cost

- **A stage you stop, or that reaches its limit, shows what it cost up to the stop.** The inspection sheet shows the cost on the stage's own line, apart from the stage that replaced it. The cost enters the sheet's sum, the pull request's body and the export of the costs. The same holds for a stage that was at work when Owlery's background process closed.
- **A stage at work when that process crashed is no longer lost from the costs.** Before, it was listed with no cost and no account. When Owlery starts again, it ends the agent that was left running, reads what the stage used, and lists it with its cost and its account. Where the agent finished its turn alone after the crash, the cost holds the whole turn. Where you went on with the stage's conversation yourself before Owlery started again, as with `claude --continue` in its folder, what you used is counted in the stage's cost too, since Claude Code's total covers the whole conversation.
- **The amount is Claude Code's own.** Claude Code writes the total to its log of the conversation as it ends, and Owlery copies it. Owlery computes no price.
- **One sentence on the sheet says what such a cost leaves out.** The answer the agent was still writing at the stop is not in it.
- **A stage's cost can come a moment later.** Owlery waits until the agent has ended, 3 seconds at most after a stop, before it lists the stage's cost.

Two cases still show no cost. Where the agent was killed before it could write its total, as when the Mac restarts, the stage shows its tokens and "No cost reported". Where the crash came before the agent had begun its conversation, the stage shows neither.

## A cost that is a guess

- **A cost the agent had no price for now reads "(a guess)".** A sum that holds one says how much of it is a guess, such as `$4.10 converted ($0.30 of it a guess)`. One sentence under the sheet's costs says what a guess is.
- **The same words stand wherever Owlery says a cost**: on the inspection sheet, in the pull request's body, in the export of the costs, after a refresh of an account's usage, and in the sentence that says a budget was reached. The agents that judge a route or a release read them too.
- **The spend Owlery expects of a work item counts no guess.** An earlier work item whose cost holds a guess is left out of the expected dollars and still counts in tokens.

## What changes for your budgets

- **A budget now counts the stages that were stopped or that a crash cut.** A work item can reach its budget sooner than before.
- **A guess counts in full**, because the agent holds its own limit in dollars by the same amount.

## After a crash

- **Owlery ends a process only where it can tell that it is the stage's own.** The system can give a process's number to another program later. Owlery compares when the process started with when the stage did. It now leaves the process alone where the system does not say when it started, which it used to end.

Stages that ended before this release keep what they showed.
