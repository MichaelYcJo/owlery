# Phase 1: 1796016630-the-role-bundles-texts-hold-what-it-ships

## What this phase found

**The frame holds for *Scope* items 1 to 3 on the merged tree.** `agents/framer.md` still holds **Replacing a structure is weighed with keeping it.**, and the paragraph went in after it, in the words of `frame/design.md` *Data & interfaces*, *The framer's rule*. `chain.ts#framePrompt` and its case in `test/chain.test.ts` stand at other lines than the ones `frame/design.md` *Grounding* gives, which are dated to `7c78de56`. Nothing else the three items name moved.

**The prompt's sentence is a paragraph of its own, after the paragraph that names the files to write.** *Scope* item 2 puts it "after the sentence that names the files to write". That sentence opens a paragraph whose next sentence, "Owlery reads them once your session ends", reads the files as "them". A sentence set between the two would leave "them" pointing at the kinds. So the sentence follows the whole paragraph, still after the sentence it names and before the drafts' paragraph. Judged against `frame/design.md` *Scope* item 2.

**S1 to S4 are one new case, beside the framer's case in `test/role-bundle.test.ts`.** It pins the paragraph sentence by sentence, each with the scenario it holds in a comment, so a failing line names the sentence that went. S5 is the existing frame-prompt case of `test/chain.test.ts`: the full prompt with an issue holds the sentence at its place, and the prompt with none holds it between two blank lines.

**Seen red.** Both cases ran against the tree before the code changed and failed: the bundle's case on the paragraph's first sentence, and the prompt's case on its line count, 19 lines against 21.

**Mutation.** `agentic mutate` over `agents/framer.md` at `3e0aa89b`, five mutants in one batch, each breaking one pinned sentence: the clause "or changes one that stands" removed (S2), "A kind the rule does not read is a kind too" cut (S4), "Where the design" made "The design" (S3), "and not from the cases the issue names" made "or from …" (S1), and the last sentence cut. 5 red, 0 survived, against `test/role-bundle.test.ts -t 'sorts its inputs'`. `agentic mutate` over `src/daemon/chain.ts`, three mutants: the sentence removed, the sentence given only where an issue is named, and "and a scenario for each" cut. 3 red, 0 survived, against `test/chain.test.ts -t 'gives the frame stage'`. The second mutant was also run by hand, and failed at `test/chain.test.ts:603`, the assertion on the prompt with no issue, so that assertion holds the "without an issue" half of S5.
