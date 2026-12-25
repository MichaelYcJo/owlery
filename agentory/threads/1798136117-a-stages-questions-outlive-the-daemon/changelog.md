# Changelog: a question an agent asked is not lost when Owlery ends

Issue #1969: an agent that builds, reviews or fixes a work item can end its stage with a question, which the orchestrator then decides so that the work goes on. Owlery kept such a question in memory until the decision was committed. Where Owlery quit, crashed or was updated in between, the question was gone, and the work went on without its decision.

- **An agent's question is kept with the work.** Owlery writes each question into the work item's `decisions.md`, in the same commit as what the agent handed back. The next time the chain runs, it has the orchestrator decide the questions that have no decision yet, before anything else runs.
- **A decision that failed is asked for again.** Where the orchestrator's session failed, was stopped or gave no answer to one of the questions, the chain stops as before. Starting it again now asks for that decision again, where it went on without it.
- **A decision waits for your usage limit too.** Near the limit of the account, Owlery ran this one session anyway, since the question would have been lost. It now waits for the reset like every other session, and "Start now" still starts it at once.
- **You can read which decision answers which question.** The grounds of each decision and each step made for a question open with "On question", followed by the question's number.
- **A question asked halfway through a build goes on from the build's draft.** Where the agent left files that no commit holds, the chain starts over them, has the question decided and builds the same part again from there. A change of your own there can end up in the agent's commit, so commit it yourself first.
- **A build that keeps asking the same thing stops.** The next build is told what was decided. If it asks only that again and finishes nothing, the chain stops, names the question and says what you can do, so it does not run build after build.

## What to know

- You are asked nothing new: these are the agents' questions to the orchestrator, and the app shows its decisions where it did before.
- A question asked after an inspection cleared the work lapses that inspection, as a later decision, answer or reversal does, and the work is inspected again.
- In a pane, a review round's questions are still handed to the session you work in, and Owlery keeps none of them. On a branch that holds an undecided question of Owlery's own chain, the pane's chain command says so and hands out no step. Start the work item's chain in Owlery, and run the command again in the pane once the question is decided.
- Two passes that ask the same words for different reasons ask two questions, and each gets its decision.
- An earlier version of Owlery does not read these questions. If you go back to one, it decides none of them.
