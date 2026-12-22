# Grounding: a sentence about the code is read before the inspection

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `CLAUDE.md` *Work items across sessions and machines*, the rule on a unit of work, which has a mechanism's saving measured before it is built | The cuts of *Scope*, and that the work adds text and no stage |
| `docs/roadmap.md` *Releases and the tracker*, the bullet that opens "A sentence a work item writes about what its code does" | The writer reads before it hands back, which *Scope* item 1 brings into the bundle |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule on `Fast checks`, which says the prompts ending with the heavy runs name that command last | H1 stands above the heavy runs, and the four prompts are the ones that rule lists |
| `docs/architecture.md` *Overall layout*, on a new subject's module | *Scope* item 4 |

## Facts

What is left to save, from each `inspection.md` at `daec1d5c5` (release 0.16.0) and `ac8d619ef` (release 0.17.0), executed with `git show <commit>:<path> | grep '^Verdict:'` for each file `git ls-tree -r --name-only <commit> agentory/threads` lists:

- Release 0.16.0 held seven `withheld` verdicts in six of its work items. Six of them, in five work items (#1698, #603 twice, #615, #1620, #1777), stood on a sentence the code contradicts.
- Release 0.17.0 held two, over eight work items. #1792's stood on an exception the issue did not state, and on no sentence. #1795's stood on an unmet decision of the issue, and on sentences beside it. With every sentence right, #1795 would still have been withheld, so in that release a read of the sentences would have saved no inspection.
- A verdict on a sentence cost, from the commit that records it to the commit that records the cleared one, 10 minutes for #1698, 10 and then 1 for #603, 7 for #615, 20 for #1620, whose repair took a round, and 5 for #1777. Executed: `git log --format='%cd %s'` over the heads of pull requests #1783, #1782, #1771, #1776 and #1784. Tokens are in no record.
- So the read has to cost close to nothing for each stage, or it costs more than it saves at release 0.17.0's rate.

What produces the symptom:

- **The issue's account that no step reads such a sentence before the inspection does not hold for the records.** In each of the six work items, a review round read a tree that already held a sentence the first verdict then named: the round's `target:` is later than the commit that wrote the sentence. Executed with `git log -S'<the sentence>'` over the pull requests' heads against the `target:` lines. Three were written after the last round and read first by the inspector: a test helper's docstring of #1620, the note of #1795, and the repair of #603's first verdict.
- **The writer does not read it.** `apps/desktop/role-bundle/agents/crafter.md` says that a phase closes with no read of its range, because the round reads the phase's diff. In each of the six, a contradicted sentence was written by the build's last phase or by a fix pass, so a read of the stage's own commits reaches one in each.
- **The round is not asked to.** `apps/desktop/role-bundle/agents/proofer.md` has it read `changelog.md` as a record a later step acts on, and nothing in it or in `apps/desktop/role-bundle/skills/code-review/SKILL.md` asks for each added sentence of a document or a comment against the code. The inspector's definition asks for exactly that. #615's round even left the very question of its docstring in `## Not judged`, and called it no finding.
- These work items ran under the plugin the bundle was taken from. That the plugin's texts held the same two sentences then is unverified, and the orchestrator can read it. The bundle's own texts, which this work changes, are read.
- One of the seven verdicts of release 0.16.0 stood on a clause that a repair of an earlier verdict added (#603's second). #1777's comment, which went past its finding, came from a fix pass of a round and not from a repair.

What a list of the sentences would hold:

- Executed: a script over `git show -U0` of each commit of `v0.15.0..daec1d5c5` and `daec1d5c5..ac8d619ef`, which counted the sentences of more than three words on added lines of comments, Markdown files and `changelog.md`, settles and version moves aside. A rewritten paragraph counts whole, and both editions count, so the figures are upper bounds. The 17 changes give 19 to 1,232 sentences each, 231 at the middle, and 3,107 to 166,493 characters. The words `only`, `each`, `every` and `any` mark 5 to 182 of them.
- Those words mark some of the contradicted sentences and miss others: #615's docstring, and #1777's sentence that both documents state a reading, hold none of the four.
- The daemon runs over repositories in any language, and a comment or a docstring is told from code by that language's own parser. The daemon has none, so a list would be a guess.

What release 0.17.0's settle corrected, executed with `git log -S` over `ac8d619ef` and read in pull request #1825:

- Of the five sentences left by the release's own work items, two were wrong where their writer put them (#1790's, on a `should` in the records alone and on where the chain stops). The read of S1, with the paragraph around the sentence, covers both.
- Three were older than the work that made them untrue: #1795 did it to a sentence of release 0.3.0, #1793 to one of #1792, and #1794 to one of release 0.5.0. No read of a stage's own sentences finds those. None stood behind a `withheld` verdict.

Structural assumptions, each read in the tree:

- The prompts of a build, a fix pass, a pass on line comments and a pass on a failed check each end with the heavy runs through one shared function (`apps/desktop/src/daemon/chain/prompts.ts`, `apps/desktop/src/daemon/chain/comments-prompt.ts`, `apps/desktop/src/daemon/gate-failure-stages.ts`). Executed: `git grep -n 'heavyRunsLines('`.
- A build's prompt already names the commit the phase starts after (`apps/desktop/src/daemon/chain/prompts.ts`).
- The daemon's chain stops at a `withheld` verdict and starts no stage after it (`apps/desktop/src/daemon/daemon-chain-run.ts`), so no repair prompt exists there.
- `inspect` prints an object with the verdict's word and the reason whole (`apps/desktop/src/daemon/chain-command-stages.ts`), and `apps/desktop/role-bundle/skills/inspection/SKILL.md` does not hold the word `withheld`. Executed: `grep`.
- No document names the keys of that object. Executed: `git grep` for the command over `docs`.
- `apps/desktop/role-bundle/agents/inspector.md` has the run after a `withheld` verdict read each sentence the later commits added or rewrote.
- The sentence that a phase closes with no read of its range stands in the crafter's definition and in one case with its comment. Executed: `git grep -n -F 'closes with no read'`.

Limits a check of the tree holds, in `scripts/file-sizes.mjs`: 1,000 lines for a file under `apps/desktop/src` and `apps/desktop/test`, with a guide of 800. Executed at the commit read: `apps/desktop/src/daemon/chain/prompts.ts` 803 lines, `apps/desktop/src/daemon/chain-command-stages.ts` 726, `apps/desktop/test/chain-prompts.test.ts` 850, `apps/desktop/test/role-bundle-review.test.ts` 781. So the words and the new cases stand in the files of *Scope* item 4.

`node scripts/documents-check.mjs` holds each document to its Korean twin, so the two operations of `## Rule changes` are built in one commit.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| The prompt lists each sentence the change adds, as the issue's *Done when* says | A crafter gets up to 166,493 characters that its own diff holds already, picked out by a guess at what a comment is. | The numbers above. A build's prompt is also written before the build writes its sentences. |
| The daemon marks the sentences that say `only`, `each`, `every` or `any` | A crafter reads the marked ones, and #615's docstring goes to the inspector as before. | A list of words stands in for a judgment of meaning. |
| A stage of its own before the inspection, in which a crafter reads the branch's sentences | Each work item pays a session that loads the whole change. A correction in several files owes a verifying round and a gate. | At release 0.17.0's rate it saves no inspection and costs one session for each work item. |
| The last phase reads every phase's sentences | A fresh session opens the code of phases it did not build. | In the six work items a read of the stage's own commits reaches a contradicted sentence each time, for less. |
| The proofer reads each added sentence against the code, as the inspector does | A round that would have ended with no finding leaves one, which buys a fix pass, and a round where the fix touches several documents. | The inspector is that independent reader already. It comes next if verdicts on such sentences go on after this work. |
| The rule stands in the crafter's definition alone, and no prompt names it | The issue asks for the daemon's prompt, and the read is one of many rules of a long definition. | One paragraph in a prompt costs little, and names the commits, which the definition cannot. |
| The words of H1 and H2 stand in `apps/desktop/src/daemon/chain/prompts.ts` | The file is past the guide, and the chain command would import the prompts for one sentence. | They are a subject of their own. |
| H2's sentence also ends the sentence a stopped chain of the daemon shows | The window shows an order to a person where no party of Owlery repairs, and the chain's sentence is defined as the inspector's reason. | #778's stage is where that chain gets a repair to instruct. |
| The daemon compares a repair's diff with the reason's quotes and names the words outside them | A reason quotes code, paths and commands beside the sentence, so the daemon guesses which quote is the sentence. | The next inspection reads each added sentence already, and one verdict in two releases stood on such a clause. |
