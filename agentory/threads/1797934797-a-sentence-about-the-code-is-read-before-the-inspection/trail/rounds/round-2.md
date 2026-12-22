# Review round 2: 1797934797-a-sentence-about-the-code-is-read-before-the-inspection

```aicd
target: 191dadb48, fixes 06032e3a1..191dadb48
```

## Findings

None.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `changelog.md:3` now limits the first half to a sentence written in a phase's build, and the second to the read of each added sentence of a document, a comment or a message. The base's `apps/desktop/role-bundle/agents/crafter.md` and `apps/desktop/role-bundle/agents/proofer.md` say both.

```aicd
confirms: round-1#2
```
What holds: the changelog's row names the four stages. Both editions of `docs/architecture.md:508` say that the pass on a merge of the base is not one of them, which `apps/desktop/src/daemon/merge-pass-stages.ts:88` bears out, and that a round reads its resolution against its account, which the prompt of that pass says too. The paragraph of each edition stands word for word in the frame's *Rule changes*. "A prompt that names the read lists no sentence" holds for each of the four prompts.

```aicd
confirms: round-1#3
```
What holds: `addedSentencesLine` for a pass covers "the commits of this pass, whichever session of the pass made them", and `apps/desktop/role-bundle/agents/crafter.md:403` says from which commit they are counted. The record of a round, a batch and a failure is each committed before its pass, so that commit is there to count from. The docstring, the changelog's first bullet, both editions of the architecture document, and S3 and H1 of `frame/design.md` say the same. The cases pin the prompt's words and the definition's sentence.

What matched: whether the new sentences of the fixes say more than the code does. Each was read against the four prompts, `mergePrompt` and the definition, and none does.

What matched: whether the tests protect the fix. The seam is the text the three passes' prompts carry, and the close of round-1#3 claims a red run of its cases against the text before the fix. The replaced text is the seam, so this round broke it no second time.

A build's prompt is unchanged since the real crafter's run at `06032e3a1`. The paragraph for a build is the same string at both commits, and `added-sentences.ts` is the one file under `apps/desktop/src` that the range changed. The definition the session loads gained one sentence, which is on a pass alone. The closed row of `gaps.md` stands on that run.

The merge `191dadb48` has no resolution of its own: it brings the version's move in `apps/desktop/package.json` and `.github/workflows/owlery-inspection.yml`, and no sentence of this work item names a version it contradicts.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line for the two cases the fix changed.

The files `node scripts/file-sizes-notice.mjs --grew origin/release/next` names are the two of round 1 at the same line counts. The fix range changed neither, so round 1's lines on them are carried.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, unverified in this round | `agentory/threads/1797934797-a-sentence-about-the-code-is-read-before-the-inspection/gaps.md`, the first row | the broad run |
| The second count of the sentences, 19 to 1,232 with 231 at the middle, which this round did not repeat | `agentory/threads/1797934797-a-sentence-about-the-code-is-read-before-the-inspection/frame/plan.md`, *Judgments of the run* | the orchestrator, who took it with the framer's script |
| What the real crafter's transcript shows, which this round did not open | `agentory/threads/1797934797-a-sentence-about-the-code-is-read-before-the-inspection/gaps.md`, the second row | the orchestrator, who took the run |

## Probes

| Command | Result |
|---|---|
| `node --experimental-strip-types test_tmp_prompt.mjs`, which calls `addedSentencesLine` of `added-sentences.ts` as `06032e3a1` and as `191dadb48` hold it | the paragraph for a build and `WITHHELD_REPAIR` are equal; the paragraph for a pass differs |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | exit 0; `prompts.ts` 812 lines and `chain-prompts.test.ts` 855, as in round 1 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, no line |
| `node scripts/documents-check.mjs` | passed, each document with its Korean twin |
