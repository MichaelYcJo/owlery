Closes #1807. Closes #660. While a work item's chain runs, Owlery writes each decision into the work item's `decisions.md` and then commits the file. Where its background process ended between the two, as in a crash, the next run made some of these decisions again. The work item then held two decisions for one question, and could hold two steps that file the same follow-up issues. A person's word on the first, such as a reversal, did not count for the second.

The next run now looks in the worktree before it asks. It does so for three kinds of decision: how the open findings of a review round are settled, which of a round's `should` findings are fixed and which go to a follow-up issue, and the orchestrator's answer to a question of the inspector. Where it finds the decision, it commits it with what the person wrote on it and starts no session. Where the filing step is missing, it writes the step. Where another commit already carried the decision to the branch, the chain goes on from there.

A settlement is recognised by its round, its findings, and a text that reads as Owlery writes one. An answer to the inspector is recognised by its grounds, which now open with the inspection's run that asked, as in `On the inspector's question of run 1: `. That opening shows wherever the grounds are read.

Where the commit fails, Owlery takes back only what this run wrote. A decision it found, and a person's word on it, stay in the worktree.

An answer to the inspector that an earlier version wrote and did not commit is asked again, since its grounds name no run. A decision a person rewrote by hand before the commit is asked again only where its text can no longer be Owlery's own.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
