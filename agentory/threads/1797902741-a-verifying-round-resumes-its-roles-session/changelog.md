# Changelog: a later inspection goes on from the session of the newest one

Issue #1794, its second part: each inspection of the Owl Chain started a new session, which loaded again the rules, the issue and the work its role had just read. An inspection after the first now goes on from the session of the newest one where that costs less, as a verifying round goes on from the round before it.

- **An inspection after the first resumes the session of the newest one, whatever its verdict.** The bound and the conditions are a verifying round's: a context of 200,000 tokens or under that the provider still keeps in its cache, the same account, model and rules text, Owlery's own definition, and a conversation nobody took up since. The session is handed the paths and the diff since the commit that inspection read, in place of the branch's whole diff.
- **An inspection starts a new session where it cannot go on from an earlier one, or should not.** A first inspection always does. So does one after a review round that read the branch since the newest verdict, and one on a branch that no longer holds the inspected commit. Owlery looks for the conversation among the work item's inspections alone, so no session that built or reviewed the work inspects it.
- **A resumed inspection carries no verdict and no result.** The inspector's definition says what such a run reads: what a later inspection on a new session reads, each part again at the new commit.
- **The documents say it.** `docs/architecture.md` *Code runs the order, the orchestrator judges* and *Options for launching Claude Code*, and `docs/product.md`, each with its Korean edition.

## The first part, merged as #1813

A verifying round goes on from the session of the round before it.

- **A verifying round resumes the session of the round before it where that costs less.** Owlery resumes it where the session's context stands at 200,000 tokens or under, the provider still keeps that context in its cache, the account, the model and the rules text are the same, and the frame was not reframed since. In the runs that measured it a resumed round cost 0.85 and 0.86 US dollars, and a new one 1.45 and 1.41. Round 1 always starts a new session.
- **A conversation somebody took up is not resumed.** Where a person or another process wrote to the conversation after the round ended, where a process runs it now, or where Owlery cannot tell, the round starts a new session. So does a round that runs an agent definition of the repository's own workflow.
- **A resumed round carries no verdict.** The proofer's definition says what such a round reads: the record of the round before, the fix with the code it calls and the records that changed, and what it read earlier held against the fix. It answers each close at the new commit.
- **The cost ledger says how a session stood.** An entry names how large the session's context came to stand, until when the provider keeps it, a digest of the rules it ran under, and the conversation it went on with. The cost of a resumed session is its own part and not the whole conversation's. A line an earlier build wrote reads with these empty, so the first verifying round after an update starts a new session.
- **The documents say it.** `docs/architecture.md` *State lives in three places*, *Code runs the order, the orchestrator judges* and *Options for launching Claude Code*, and `docs/product.md`, each with its Korean edition.
