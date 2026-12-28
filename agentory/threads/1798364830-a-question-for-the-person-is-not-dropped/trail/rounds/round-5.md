# Review round 5: 1798364830-a-question-for-the-person-is-not-dropped

```aicd
target: 0d6530c4f040db310159b42e7121f5216f1939e1, fixes 8aa9be61a6fa7c1f090cdf22e2347d602e7cbb38..0d6530c4f040db310159b42e7121f5216f1939e1
```

## Findings

None.

## Confirmations

```aicd
confirms: round-4#1
```
What holds: the answer of round 4 leaves nothing: its shown `closes:` closes no finding, its `leaves:` and `asks:` hand nothing over, and with the pass's own `closes: 1` beside it the finding is closed once. In 52,049 made-up answers that also show blocks with no closing fence, all else closed, the 418 examples read as real, 4 blocks told in place of read and 8 lost are gone. Three other mixes come out as round 4 measured its change. Each half of the rule is held by a case: without `quotes` the row "one of a block with no closing fence" fails, and without the closer's own test the case `2745de6a4` changed fails.

What matched: the new sentences of `answer-blocks.ts`, `gaps.md`, `changelog.md` and both editions of `docs/architecture.md` on what follows a block that never closes. Below such a block in a list, a block under a bare fence is told, one in tildes is not seen, and an example in a longer bare fence is read as real. The last also holds in a quote, in a paragraph and where the block stands apart from its lines.

What matched: the limit stays as `gaps.md` names it. This round saw no removal that settles it: telling every block below a fence that lost its closer costs far more good blocks, as round 4 measured.

What matched: the record of a round or of an inspection inside an answer. In a list, under a number, in a quote, below `<details>` and below `<p>`, the records' reader takes no block and refuses the fence with its line.

What matched: the forms. The form of the pass on a failed check, in lines indented as code and in `<pre>`, that of a merge pass that makes no merge, indented as code, and that of a merge's account, in a fence no longer than it, are each told as a step. The comments of `answer-forms.ts`, `answers.ts` and `unread-blocks.ts` now name `FORMS`, which holds a step's, a met finding's and three closes' forms.

What matched: a question in a fence without a word, and one behind `- [ ]` or other text on its opener's line, gives nothing and is not told, before the work and now.

What matched: "in six ways, the last in `answerText`": the cut of marks, of runs and of blank lines stands there, and the rest in `parserOf`.

What matched: the merges `59b157104` and `0d6530c4f` resolve nothing by hand and change no reader of an answer.

The lines of `case-candidates.mjs --new`, each of `apps/desktop/test/answer-blocks.test.ts`, are those of round 4, and stand: the `paired` tables hold other places, and the `unasserted` ones assert through `at`.

Cases that drive another program: none in `apps/desktop/test/unread-blocks.test.ts`: texts and values

One subject: `apps/desktop/src/daemon/chain-command-stages.ts` the subcommands of the chain that run a stage, of which `fix-pass` prints one value more.

One subject: `apps/desktop/src/daemon/record-blocks.ts` the kinds of block and their reader, which now also lists its kinds.

One subject: `apps/desktop/test/chain-prompts.test.ts` the prompts' texts.

One subject: `apps/desktop/test/chain.test.ts` what the chain owes next, by its stored stages.

One subject: `apps/desktop/test/role-bundle-texts.test.ts` what the bundle's texts tell each party.

## Nits

| What differs | Location |
|---|---|
| Two rows still speak of any form "that Owlery's own texts show", which the comments no longer do, since the forms of the orchestrator's prompts, of a merge pass and of the pass on a failed check are not passed over. In each, write "a form of `answer-forms.ts#FORMS`" | `frame/design.md` H1 and the row of *Rule changes* on the blocks of a stage's answer |
| The same words, against the row there on the forms of the orchestrator's prompts. Write "unless it is a form of `answer-forms.ts#FORMS`, repeated as it stands" | `gaps.md` *Not done*, the row opening "An example an agent shows in one of the places that quote nothing" |
| "or as the empty form Owlery's instructions show" is wider than the changelog now is. Write "or as the empty form of a step, of a problem met or of a close" | `user-flow.md`, the node `quoted` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the suite whole, the lint and the typecheck hold at the target | `gaps.md` rows 1 to 3 | the orchestrator's broad run |
| What the sessions of the closed row 4 did, which stand outside the repository | `gaps.md` row 4 | the inspector |

## Probes

`<scratch>` is the round's scratch directory. Each command ran in a clone of the target, in `apps/desktop` where it names no other folder.

| Command | Result |
|---|---|
| `node <scratch>/gen.cjs`: four mixes of made-up answers, each block with the result it should have, over round 4's target, its change and this target | this target gives what round 4's change gave in each |
| `node <scratch>/pair4.cjs`: round 4's answer as a close, a step and a question | none is read |
| `node <scratch>/say.cjs`: an answer for each new sentence | as the confirmations give |
| `python3 <scratch>/brk.py`: `quotes`, then the closer's own test, taken out of `shownOf`, over `unread-blocks.test.ts` | one case red each |
| `node scripts/test-in-electron.mjs` over `unread-blocks`, `answer-blocks` and `role-bundle-samples` | all pass |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next`, `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` and `node scripts/documents-check.mjs`, at the clone's root | the lines answered above; the documents pass |
