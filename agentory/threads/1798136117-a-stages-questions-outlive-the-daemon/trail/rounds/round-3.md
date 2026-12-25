# Review round 3: 1798136117-a-stages-questions-outlive-the-daemon

```aicd
target: c1bbaa0b341ce4018ce708d7f790f597da36989b, fixes ae623193c63f5bb641bc06d46aba360f934804e5..c1bbaa0b341ce4018ce708d7f790f597da36989b
```

## Findings

### 1. The changelog says that every later change of the decisions lapses an inspection, which the merged base ended for a step marked taken

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798136117-a-stages-questions-outlive-the-daemon/changelog.md:15`
evidence: executed `git grep -n -i -E "every later change|later change of the decisions" -- agentory/threads/1798136117-a-stages-questions-outlive-the-daemon docs apps/desktop/src pr-check`, which printed this line alone; executed `<suite> test/test_tmp_round3.test.ts`, the first row of `## Probes`; read `pr-check/lib/left_steps.py:20`
```

Why it matters: the release note is built from this file. The line reads "A question asked after an inspection cleared the work lapses that inspection, as every later change of the decisions does". Since the merge `e1a0b7793`, a commit that only marks steps taken keeps the inspection, and so does the inspector's own step in its verdict's commit. The changelog of #1977 says so for the same release: "'Mark taken' keeps the inspection." A person who reads both is told two things about one press, and the false one makes them expect a second inspection from "Mark taken". The line is right about the question itself: the probe read a question added to a record as another change in both readers.

The finding stands in a record alone and in no function. It is on no chain, names no earlier finding, and counts toward neither signal of the rounds. The search is a sample: a statement in other words escapes it.

```md
- A question asked after an inspection cleared the work lapses that inspection, as a later decision, answer or reversal does, and the work is inspected again.
```

```aicd
verdict: fixed eb9b94ceb
answer: The round's text is taken word for word. It names a later decision, answer or reversal, and no longer every change, so a commit that only marks steps taken is not among them.
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: the next build is told `which the person has taken` for such a step (`apps/desktop/src/daemon/build-stages.ts:299`), and the stop names three acts, of which the third, a commit of what the build lacks, is left where the step is taken already (`apps/desktop/src/daemon/build-stages.ts:371`). The case in `apps/desktop/test/build-stages.test.ts` holds the words for a reversed decision, a step left and a step taken side by side. The search of the finding's `evidence:` prints Q21, the sentence itself and the cases that pin it, all in the new words.

```aicd
confirms: round-2#2
```
What holds: the prompts of a build, of a fix pass and of the passes on line comments and on a failed check all take `apps/desktop/src/daemon/chain/prompts.ts#draftLines`, and each has a case that gives it a path. The words are true of each of the four. `recordBuild`, `recordFixPass`, `recordComments` and `recordFailure` each ask `noChangeOutside` before they commit the stage's record, so a file the crafter left stops the chain with its path. After a fix pass the next start is refused until the file is committed or removed. After a build the start goes on, and the stop has named the file. No text of the bundle still tells a crafter to keep or undo every such path. `crafter.md` step 4 says the same as the prompt for a build, and step 9 leaves the paths of a fix pass to its prompt. The merge pass keeps words of its own that ask for the same care.

```aicd
confirms: round-2#3
```
What holds: both breaks of round 2 now fail on the line that names them, the third row of `## Probes`.

What matched: whether the change does what the issue asks, which the range does not alter. The commit of a question, its kept form and the ruling's place in the order stand as round 2 read them.

What matched: whether what worked before still works. The merge's three resolutions keep both sides. In `build-stages.ts` the import of `closingRecord` goes, as the base has it, and both new imports stand. In both editions of `docs/aicd` the first half is the base's sentence and the second half this work's, as `frame/design.md` *Rule changes* gives it, and the two editions say one thing.

What matched: whether a record opened in any of the wordings reads the same. The daemon and the check gave one answer for each text of the probe, in the new words, in those of #1977 and in those with `iadd`. An inspector's step and a mark keep the inspection over a record that holds a stage's question, and a new question or its ruling does not.

What matched: whether an older pinned check refuses a pull request over the new words. It does not: no released check knows any opening. `chain_check.py` at `v0.19.6` names `decisions.md` nowhere, so it lapses an inspection at every later change of that file, whatever words the file opens with. The list and the new words ship in the same release, and the check of that release also knows the words an older Owlery writes. So the words change no verdict of any released pair.

What matched: whether the tests protect the change. Each of the three places that hold the new words was broken alone, and a case failed each time.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed one pair, `apps/desktop/test/chain-judgments.test.ts:100` with `apps/desktop/test/comment-stages.test.ts:161`. Both stand: one holds the write-back of a round record around a fix pass, the other that of a batch's record around a pass on line comments, which are two writers.

One subject: `apps/desktop/src/daemon/chain/prompts.ts` still holds the prompts of a work item's stages, and `draftLines` is a part four of them share.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` still holds the start of a chain.

One subject: `apps/desktop/src/daemon/record-blocks.ts` still holds the grammar of the record blocks.

One subject: `apps/desktop/test/build-stages.test.ts` still holds the stages of a build and its passes.

One subject: `apps/desktop/test/chain-judgments.test.ts` still holds the chain where its rounds and passes are judged.

One subject: `apps/desktop/test/chain-prompts.test.ts` still holds the prompts a chain gives a stage.

One subject: `apps/desktop/test/chain.test.ts` still holds the order's steps from values.

## Nits

| What differs | Location |
|---|---|
| The close of each finding with a `recurs:` line names the cases of its fix and not each path into and out of the unit. The paths the fixes touched were read here and each has its case, so nothing is left to fix | `agentory/threads/1798136117-a-stages-questions-outlive-the-daemon/trail/rounds/round-2.md` *Findings* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The promise with a real agent in the running app, whose row is open | `gaps.md` *Not verified*, row 4 | the orchestrator, before the preflight |

## Probes

`<suite>` is `node scripts/test-in-electron.mjs` in `apps/desktop` of a clone at the target.

| Command | Result |
|---|---|
| `<suite> test/test_tmp_round3.test.ts`, 22 changes of a record that holds a stage's question and its ruling, opened in the new words, in those of #1977 and in those with `iadd`, each given to `left-steps.ts#stepsChange` and to `left_steps.py#change` | One answer from both for each. The inspector's step added and a mark are taken in all three wordings, as is a record opened with that step. A question or a ruling added, a record opened with a question, and an opening rewritten beside a mark are not |
| `agentic mutate` on `left-steps.ts` without `LATEST`, on `left_steps.py` without `_LATEST`, and on `decision-record.ts#head` without the new words, each on `test/left-steps.test.ts` | each red, the first two in the case that gives each text to both readers, the third as the file's own texts no longer hold the words |
| `agentic mutate apps/desktop/src/daemon/build-stages.ts`, the two replacements of round 2, on the Q21 cases of `build-stages` and `chain-stage-questions` | `2 mutants, 2 red, 0 SURVIVED`: without the stop the chain ran on to two more sessions, and without the turn the case noted none |
