# Review round 4: 1797232017-a-failed-broad-gate-stops-the-chain-for-a-person

```iadd
target: e9c08e9c6, fixes 1f756face..e9c08e9c6
```

This is a verifying round. Round 3 closed no finding, so no close is owed a `confirms:`, `reopens:` or `regression:` line. Stage 1 read issue #147 and its two comments through `gh issue view 147`, `routing.md`, and the fix diff with the code it calls. The fix diff is `2683cc5ad`, `3bac70e24`, `bc4ab59ea` and `e9c08e9c6`. The code it calls is `apps/desktop/src/daemon/markdown-walk.ts#walk`, its Python twin `pr-check/lib/blocks.py#walk`, and every reader of the two walks. Those readers are `record-blocks.ts#read` and its callers (`chain/answers.ts#blocksOf`, `gate-failure-stages.ts#failureCloseOf`, `round-record.ts`, `inspection-records.ts`, `decision-record-text.ts`, `issue-record.ts`, `gate-failure-record.ts`, `comment-batch.ts`, `routing-declaration.ts`, `records-migration.ts`), the readers of `kinds` alone (`plan-record.ts`, `frame-questions.ts`, `build-stages.ts`), and the pull request check's readers `pr-check/lib/fields.py`, `pr-check/lib/tables.py`, `pr-check/lib/routing.py` and `pr-check/skills/code-review/scripts/chain_check.py`. Stage 2 then read the correction rows of `frame/plan.md` *Judgments of the run*, then `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, the phase records and rounds 1 to 3, all at the target. `agentory/parity.json` is not declared.

The range also holds `b381a4d63`, which records round 3; `3b4f2ab1d`, a merge of the base; and `725e13b2b`, which records the runs on the real path. `git show --remerge-diff --name-only 3b4f2ab1d` printed no path, so the merge's resolution changed nothing. The commits the merge brought in, `671c95094..219834f92`, touch neither walk and none of the readers named above. The round held the fix diff against the merged tree.

The orchestrator handed this round a second input during its work, from the run on the real path at `e9c08e9c6`. That input is the evidence in the scratch folder of that run: `greet-four.log`, `greet-four-threads/`, `greet-three.status` and `chain-watch-run4.log`. It asks whether #147's pass on a failure leaves the records it corrects uncommitted. That pass is outside the fix diff, in code phase 2 added. Finding 4 answers it.

Carried from rounds 1 to 3 as coordinates, and not re-established: where the `paired` group of `apps/desktop/scripts/case-candidates.mjs` stands. Every verdict below was reached at `e9c08e9c6`. The orchestrator committed `53dc77c9f` after the target, a records-only commit that closes the *Done when* 1 row of `gaps.md`. This round read `gaps.md` at the target.

The walk's new step was compared with two CommonMark parsers on generated texts (`## Probes`). The step makes no wrong claim of its own in about 1.45 million texts. The two walks agree on every text compared. The one kind of text where the new walk claims a block a renderer hides is a fence that a list item holds below an opener that never closes: a fence opener or a `<!--` with no `-->`. That is the old walk's own rule, "A construct that never closes is not a construct" in `pr-check/lib/blocks.py`, which pairs fences below such a line at the top level too. The step lets that rule reach past a list item's fence. Only readers that ignore the refusal of an unclosed fence, the answers' reader `chain/answers.ts#blocksOf` among them, act on it. This round opens no finding for it, and `## Not judged` names it.

## Findings

### 1. The refusal of a fence line the walk cannot place still says no block below it is read, and the reader now reads blocks below it

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/record-blocks.ts:565-566`, `pr-check/lib/fields.py:366-371`, `pr-check/lib/fields.py:26-30`
evidence: executed `node test_tmp_unsure_sentence.mts` and a `fields.read` call in `<clone>/pr-check/lib` (`## Probes`); executed `git grep -n -F 'from there on is read' e9c08e9c6`; read `apps/desktop/src/daemon/decision-record-text.ts:211-221`, `apps/desktop/src/daemon/github.ts:519-530`
```

Why it matters: the `UNSURE` refusal is the sentence both readers give for a fence line the walk cannot place. It ends "so no `iadd` block from there on is read; write each fence at the start of its line". Before `2683cc5ad` that was true. The walk called every line below such a fence uncertain and paired nothing there. Now it steps over a list item's fence and pairs the fences below it. Both readers refuse the fence's opener and closer with this sentence and return the block below in the same answer. The probe on a `trail/gate.md`-shaped text gave `{"blocks":[8],"refusals":[[4,"UNSURE"],[6,"UNSURE"]]}`. A round record read through `fields.read` gave blocks at lines 3 and 16, with refusals at 12 and 14.

A person reads this sentence where a record of Owlery's is refused, and a reader that ignores the refusal acts on the block below. `readDecisionRecord` returns the decisions and the refusals together (`decision-record-text.ts:211-221`). `bodyRecords` composes a pull request's body from `readInspection(...).verdicts` and `readGate(...).runs` without the refusals (`github.ts:519-530`). So a person is told no block below the line is read, while Owlery reads it. The docstring of `pr-check/lib/fields.py`, lines 26 to 30, states the same consequence for `read`. A later editor of that reader would take it as the rule. The round readers `round-record.ts:276` and `chain_check.py:861` still read no block below such a line, by a rule of their own, so their comments stay true.

`git grep -n -F 'from there on is read' e9c08e9c6` printed `record-blocks.ts:566` and `fields.py:369`. The search for "no block from there on" found `fields.py:30`. A search on these words is a sample (contract rules 12 and 19), and a statement of the consequence in other words escapes it. The two sentences are compared word for word by the readers' shared fixtures, so the fix changes both alike.

```ts
// apps/desktop/src/daemon/record-blocks.ts:565-566
export const UNSURE =
  "the walk cannot place this fence line: a line above it opens an HTML block, or a fence stands in a list item, a block quote or an indent, so it opens no `iadd` block; write each fence at the start of its line";
```

```python
# pr-check/lib/fields.py:366-371
UNSURE = (
    "the walk cannot place this fence line: a line above it opens an HTML "
    "block, or a fence stands in a list item, a block quote or an indent, so "
    "it opens no `iadd` block; write each fence at the start of its line"
)

# pr-check/lib/fields.py:26-30, the docstring's account of `read`'s refusals
#   comment; and a fence line the walk cannot place, because a line
#   above it opens an HTML block or a fence stands in a list item, a
#   block quote or an indent: it opens no block, and `lib/blocks.py#walk`
#   says below which of them the fences are still paired
```

```iadd
verdict: fixed bcb68e84c
answer: The finding holds, and the round's wording is taken. `record-blocks.ts#UNSURE` and `pr-check/lib/fields.py#UNSURE` now end "so it opens no `iadd` block; write each fence at the start of its line". The account of `read`'s refusals in the `fields.py` docstring now says the line opens no block, and that `lib/blocks.py#walk` says below which such lines the fences are still paired. The refusal itself stands, so a record that holds such a fence is still refused at the fence's lines. The class was listed with `git grep -n -i -e 'from there on' -e 'no block below' -e 'below it is read' -e 'cannot place' -- apps/desktop/src pr-check docs apps/desktop/role-bundle`, a sample over those words. At HEAD it prints the two sentences, the docstring and `chain/answers.ts:43`, which says only that `blocksOf` does not read such a fence and stands. The cases that pin the sentence's start, `inspection-records.test.ts:119` and `:321`, are unchanged. A new case in `apps/desktop/test/record-blocks.test.ts`, with its fixture "a run block below a command fenced in a list item", pins the whole sentence on both fence lines and the block below. The fixture comparison holds the Python reader to the same words. The case was red against the old sentence before the change. Mutation: the old sentence written back into `record-blocks.ts` was red, and the same into `fields.py` was red, through `test/record-blocks.test.ts`.
```

### 2. The changelog says a record the pull request check reads may now hold a fenced command in a list item, and the check still refuses that record

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/changelog.md:10`
evidence: executed a `fields.read` call on a round record holding a list item's fence in `<clone>/pr-check/lib` (`## Probes`); read `pr-check/skills/code-review/scripts/chain_check.py:854-866`, `pr-check/skills/code-review/scripts/chain_check.py:2228-2230`, `pr-check/skills/code-review/scripts/chain_check.py:2310-2312`
```

Why it matters: the bullet at `changelog.md:10` says that "A stage's answer, and a record the pull request check reads, may hold a fenced command in a list item", and that Owlery and the check "now step over" such a fence "and read the blocks below it". `agentic pr-body` copies the changelog into the pull request's body, and the settle writes the release notes from it.

For a stage's answer this holds. For a record of `iadd` blocks the check reads, it does not. `fields.read` still refuses the fence's opener and closer with `UNSURE` (finding 1). The records arm then reads no block below the first such line (`chain_check.py:861-866`). The gate's arm and the inspection's arm return the refusals and read nothing else (`chain_check.py:2228-2230`, `:2310-2312`). So a round record, a `trail/gate.md` or an `inspection.md` that holds a fenced command in a list item fails the check, as it did before the fix. A person or an agent who takes the bullet at its word writes such a record and has it refused at the pull request. The check's table readers, `lib/tables.py` and `lib/routing.py`, do read the rows below such a fence now. The bullet is right about those.

```markdown
- **A block below a fence in a list item is read in a stage's answer.** A stage's answer may hold a fenced command in a list item, such as `    pnpm test` between two fences under a bullet. Owlery stopped placing fences at the first such fence, so a close block, a judgment or a settlement below it was never read, and a fix pass that handed one back stopped the chain as one that handed back none. Owlery and the pull request check now step over a fence behind spaces alone whose closer stands behind the same spaces, and place the fences below it. A record of `iadd` blocks that holds such a fence is still refused at the fence's lines, so each fence of a record still starts its line.
```

```iadd
verdict: fixed b4df6894e
answer: The bullet at `changelog.md:10` now says the step-over holds for a stage's answer, and that a record of `iadd` blocks holding such a fence is still refused at the fence's lines, the text the round gave. The change touches the work item's records alone.
```

### 3. The frame says the work changes no file under `pr-check/`, and the target changes the pull request check's walk, which connected repositories fetch

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/frame/design.md:44`, `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/frame/plan.md:76`
evidence: executed `git diff --stat 725e13b2b e9c08e9c6 -- pr-check` (one file, `pr-check/lib/blocks.py`); read `pr-check/README.md` (the paragraph opening "The app does not ship this folder"), `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/frame/plan.md:78-87`
```

Why it matters: `frame/design.md:44` says "The work changes no file under `pr-check/`." That sentence says what the work does, so it is read against the target, and `2683cc5ad` changes `pr-check/lib/blocks.py#walk`. `frame/plan.md` *Operational impact*, line 76, names the folder `trail/gate-failures/`, which the check does not read, and names no change to the check. `agentic pr-body` copies *Operational impact* into the pull request's body.

The walk is the one every reader of the check reads its fences through: `lib/fields.py`, `lib/tables.py` and `lib/routing.py`. `pr-check/README.md` says the workflow of a connected repository fetches this folder from Owlery's repository and runs it. So the change reaches the check of every pull request of this repository and of each connected repository. The person who merges reads *Operational impact* for what the merge changes beyond the app, and here it tells them the check is untouched. No correction row of `frame/plan.md` *Judgments of the run* (lines 82 to 87) names the change. *Scope* names no change to the walk either, since the walk's defect came to light only on the real path.

The orchestrator corrects these by a correction row. The text below is what the row states.

```markdown
| 2026-12-15 | Which frame statement this corrects: `frame/design.md` *Grounding*, the sentence "The work changes no file under `pr-check/`.", and `frame/plan.md` *Operational impact*, which names no change to the pull request check. In their place: the work changes `pr-check/lib/blocks.py#walk` and its port `apps/desktop/src/daemon/markdown-walk.ts#walk`, which now step over a fence behind spaces alone whose closer stands below behind the same spaces and pair the fences below it (`2683cc5ad`). Every reader of the pull request check reads its fences through that walk, and a connected repository's workflow fetches the folder from Owlery's repository, so the check of each of their pull requests reads the same way. A record of `iadd` blocks that holds such a fence is refused at its lines as before. | The run on the real path recorded in `gaps.md`, *Done when* 1; round 4, finding 3. | The plugin's `skills/implement/orchestration.md`, on correction rows. |
```

```iadd
verdict: fixed b4df6894e
answer: A correction row of `frame/plan.md` *Judgments of the run* now names the change of `pr-check/lib/blocks.py#walk` and its port, that every reader of the pull request check reads its fences through it, and that connected repositories fetch the folder, in place of `frame/design.md` *Grounding*'s "The work changes no file under `pr-check/`" and *Operational impact*'s silence, the text the round gave. The change touches the work item's records alone.
```

### 4. The pass on a failure corrects the work item's records and leaves them uncommitted, so the round after it reads them stale

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/gate-failure-stages.ts:229`, `apps/desktop/src/daemon/gate-failure-stages.ts:252`, `apps/desktop/src/daemon/gate-failure-stages.ts:158`
evidence: read the run on the real path at `e9c08e9c6`: `<evidence>/greet-four-threads/1797303740-add-a-greeting-function/trail/gate-failures/failure-1.md:15`, its `trail/rounds/round-2.md` finding 1, `<evidence>/greet-four.log`, `<evidence>/chain-watch-run4.log`, `<evidence>/greet-three.status`; read `apps/desktop/src/daemon/gate-failure-stages.ts:134-166`, `:223-264`, `apps/desktop/src/daemon/build-stages.ts:302-313`, `apps/desktop/src/daemon/stage-commit.ts:87-91`, `apps/desktop/role-bundle/agents/crafter.md:14-35`, `:69-72`, `:312-322`; executed `git grep -n "noChangeOutside(" e9c08e9c6 -- apps/desktop/src/daemon`
```

Why it matters: in both runs that reached a pass on a failure, the pass corrected `gaps.md` and `frame/questions.md` and left the edits uncommitted. Run 3's worktree ends with ` M` on `changelog.md`, `frame/questions.md` and `gaps.md` (`greet-three.status`). Run 4's close says so in its own words: "Records corrected, uncommitted for Owlery: gaps.md:7 and Q1's Status in frame/questions.md" (`failure-1.md:15`). The daemon committed the close alone. Round 2 read the records at its target, found the stale `!` ending, and opened a `should` of the kind `acted-on record`. Round 2's fix pass then committed the draft (`a9fcf80`). The chain spent one more judgment and one more fix pass on it (`chain-watch-run4.log`, stages `judgment#2` and `fix-pass#2`).

Both of the orchestrator's questions are answered from #147's code.

**The cause is the stage, and the prompt gives the pass no rule to stop it.** The crafter's definition gives a fix pass `gaps.md`, `changelog.md` and the frame lines a correction touches as its writes (`crafter.md:14-35`). It also has the pass correct every record HEAD contradicts (`:312-322`). The one sentence it has on who commits the work item's records is a build's: "commit no file of the work item's directory: Owlery commits those after your session" (`:69-72`). For a build that is true, because `build-stages.ts#recordBuild` commits each loose record of the directory with the phase's Status cell (`build-stages.ts:302-313`). The pass's prompt says only that Owlery commits the failure record (`gate-failure-stages.ts:158`). The pass took Owlery to commit the other records too. `recordFailure` lets them stand: `noChangeOutside` refuses only a change outside the work item's directory (`stage-commit.ts:87-91`, called at `gate-failure-stages.ts:229`), and the commit takes the failure record alone (`:252`). No refusal and no notice tells anyone a record was left. The next stage is a verifying round, whose prompt lists no draft, and it reads the records at its target.

**The daemon should commit what the pass leaves in the records its definition gives it, with the close, and not refuse it.** A refusal stops the chain for a person, which is the costliest step. That stop would answer an act the pass's definition asks of it. Committing follows what `recordBuild` already does for a build. A `fixed` close owes a verifying round, and that round reads what was committed. After a `rejected` close the check runs again, and the inspector reads the records before any pull request. The person's record of decisions stays out, as `failureStage` already keeps it out of the drafts (`gate-failure-stages.ts:193-195`).
A stage that commits text no party has read before the round may look riskier, but the round reads it at its target either way. Today it reads the text stale.

The class is each stage that commits a crafter's pass's record after its session. `git grep -n "noChangeOutside(" e9c08e9c6 -- apps/desktop/src/daemon` lists them. `build-stages.ts:498`, `recordFixPass`, and `comment-stages.ts:117`, `recordComments`, commit the round record and the batch's record alone, the same way. `build-stages.ts:311` is `recordBuild`, which commits the loose records. `build-stages.ts:388` and `stage-records.ts:284` are the round's and the inspector's stages, whose sessions write no file. The two older passes are not #147's code, so a fix of them goes with this one or to a follow-up issue, as the orchestrator weighs it. Run 4's round 2 fix pass committed the draft itself, so the older pass shows no such run in this evidence.

The fix is a mechanism added to `recordFailure` and a sentence of its prompt. The case the fix owes is a pass on a failure whose session edits `gaps.md` and leaves it uncommitted. The record's commit then holds that edit, and `decisions.md` stays out of it.

```ts
// apps/desktop/src/daemon/gate-failure-stages.ts, recordFailure, before the commit at :250
// The records the pass corrects, which the crafter's definition gives a fix pass to write, are committed with its close, as `build-stages.ts#recordBuild` commits a build's. The person's record of decisions is not a pass's.
const inside = relative(worktree, directory);
const record = relative(worktree, join(directory, RECORD_FILE));
const own = relative(worktree, file);
const corrected = (await uncommittedPaths(worktree)).filter((path) => inFolder(path, inside) && path !== record && path !== own).sort().map((path) => join(worktree, path));
// ... and at :252:
await commitRecords(place, [file, ...corrected], failurePassSubject(failure.number), { write: () => writeRecordFile(worktree, file, text), refused: given.refused, trailers });
// `inFolder` is `chain/step.ts#inFolder`, which `build-stages.ts` imports; `RECORD_FILE` and `uncommittedPaths` are imported here already.
```

```ts
// apps/desktop/src/daemon/gate-failure-stages.ts:158, the prompt's sentence
"Edit no line of the failure record and commit none of it: Owlery writes your close block under the record's block and commits it after the pass, with each other record of the work item's directory you corrected and left uncommitted, and a review round then reads your fix against the failure.",
```

The docstrings of `failurePrompt` (`gate-failure-stages.ts:110-133`) and `recordFailure` (`:199-222`) state what the prompt says and what the commit holds, so the fix brings both along.

```iadd
verdict: fixed 2ad682717
answer: The finding holds, and the round's rule is taken: commit what the pass leaves in the work item's directory, and refuse nothing. It takes one place, not a helper the frame does not name: `stage-commit.ts#commitRecords` takes `corrected`, which adds each path of the work item's directory no commit holds to the stage's commit, beside the files given. The pass on a failure (`recordFailure`), the fix pass of a round (`recordFixPass`) and the pass of a batch of line comments (`recordComments`) give it, as `recordBuild` already commits a build's loose records. The class is the stages `git grep -n "noChangeOutside(" -- apps/desktop/src/daemon` lists. Those three commit a crafter's pass's record after its session. `recordBuild` already commits the loose records, and the round's and the inspector's stages write no file. The record of decisions is not taken in by `corrected` as a pass's. `commitRecords` already commits it, with the refusals file, wherever it stands, for every stage, as its docstring says, and that is unchanged. The three prompts' sentences on what Owlery commits (`gate-failure-stages.ts:158`, `chain/prompts.ts:261`, `chain/comments-prompt.ts:65`) now name the corrected records. So does the crafter's definition, in step 9 and in its rule on a failed check. The docstrings of `commitRecords`, `failurePrompt`, `recordFailure`, `recordFixPass` and `recordComments` are brought along, with a `changelog.md` bullet and a row of its `### Process changes`. Cases: in `gate-failure-stages.test.ts`, `build-stages.test.ts` and `chain-command-comments.test.ts`, the commit of each pass now holds the `gaps.md` the pass left. Each was red against the code before the fix, missing that path. A case of `commitRecords` alone takes a path inside the directory and leaves one outside it loose. Mutation: `corrected` inverted was red. Each of the three callers without `corrected: true` was red. The filter to the directory, taken out, first SURVIVED, because each caller refuses a change outside the directory before it commits. The case of `commitRecords` alone (`63f456296`) then turned it red.
```

## Confirmations

What matched: whether the fix diff does what issue #147 asks. *Done when* 1 asks that a failed gate becomes a fix pass's input, a round reads the fix, and the gate runs again. Before the fix, the answers' reader read no close block below a fence that a list item holds, and the chain stopped there. At the target `failureCloseOf` takes that close, which the new case of `apps/desktop/test/gate-failure-pass.test.ts:95-102` holds, and the round's own probe of the walk agrees. The run on the real path at `e9c08e9c6` reached the whole end. Its failure record is closed `fixed`, round 2's target follows the fix, and the gate's run block is followed by the inspector's verdict (read: `greet-four.log`, `failure-1.md`, `round-2.md` and `chain-watch-run4.log` of that run's evidence).

What matched: whether what worked before still works. Executed: the six reader files of `## Probes` passed 74 cases at the target. Executed: on generated texts the walk at the target claims no line or pair that the walk at `725e13b2b` did not, where commonmark.js disagrees, outside the class below an unclosed construct named above. Read: each reader that refused a record before still refuses it. A stepped-over fence's opener and closer are uncertain fence lines, so `record-blocks.ts#read` and `fields.read` refuse them with `UNSURE`. `round-record.ts:277` and `chain_check.py:862` still read no block below the first. The gate's and the inspection's arms still refuse any record with a refusal. The readers that act on blocks and ignore those refusals now read blocks below such a fence: the answers' reader, `bodyRecords`, `readDecisionRecord` and `records-migration.ts#fencesMoved`. A renderer shows each of those blocks. The readers of `kinds` alone now hide the lines of a top-level fence below such a fence, which a renderer hides too.

What matched: whether the tests protect the fix. The fix diff splits no module and moves no wiring. It narrows one behaviour, that every fence behind a container ends what the walk claims. The texts of `apps/desktop/test/markdown-walk.test.ts:37-47` and the case at `:101-113` hold the narrowed form: a fence behind a list marker, behind a tab, closed at another indentation, with a less indented line before its closer, and with a vertical tab after its closer each still end the claim. The block quote's text at `:47` holds a fence behind `>`. Each text also runs through the Python walk, so the two are held to agree. Read: `agentic red --from 725e13b2b` turned both new cases red, at `gate-failure-pass.test.ts:98` and `markdown-walk.test.ts:101` (the build's `red.log`). The build's mutation claims, 10 of 10 on `markdown-walk.ts` and 11 of 11 on `blocks.py`, were read as claims and not run again. A mutation score shows the cases are tested, not that the walk is safe.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` holds the daemon's run of a chain, the loop over the steps from a start to a rest and the stage each step runs. The fix range does not change it. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` printed "apps/desktop/src/daemon/daemon-chain-run.ts: 884 lines, past the guide of 800, and 858 at the merge base with origin/release/v0.8.0."

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed one line: the `paired` group of five cases, whose member of this work is `apps/desktop/test/gate-stage.test.ts:78`. The case stands, as round 3 gave its grounds. It is the one case that pins the words of `gate-stage.ts#rejectedNoteSays`, and the group shares a shape and not a fact. The fix range does not change the file. The command printed no line for the cases the fix range adds.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate at the target: the whole suite, the repository's lint and the typecheck. The suite is `unverified` (contract rule 2). The round ran six narrow files and no typecheck. The build's claim of 55 files and 1088 cases, then 19 files, was read as a claim and not run again. | `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/gaps.md` *Not verified* | the orchestrator, at the broad run |
| Whether the repository should hold a case that compares the walk with a CommonMark parser. The docstring of `pr-check/lib/blocks.py` (lines 79 to 83) has a context taken off its list of uncertain contexts "only with that case green", and names `tests/lib/test_blocks.py`, which this repository does not hold. The fix took a context off the list on the build's scratch probe and this round's. A case needs a parser this repository does not depend on. | `pr-check/lib/blocks.py:79-83` | the orchestrator |
| Whether the answers' reader should read a block that a renderer hides inside a fence or a comment that never closes. The walk pairs fences below such a line by its own rule, and `chain/answers.ts#blocksOf` ignores the refusal of an unclosed fence. This was already so before the fix. The fix lets it reach past a list item's fence. | `apps/desktop/src/daemon/chain/answers.ts:47-56`, `pr-check/lib/blocks.py:31-34` | the orchestrator, for a follow-up issue |
| `frame/questions.md` Q1 and Q2 stay `open` with their defaults, which the build follows. `gaps.md` holds Q2's count at the target. | `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/frame/questions.md` | the owner for Q1; the orchestrator for Q2 |

The round leaves findings 1 to 4 open for a fix pass. Findings 2 and 3 stand in the records: the fix pass owns the changelog, and the orchestrator answers the frame with a correction row. After the round that verifies the fixes, what comes due is the orchestrator's broad run, then the inspector's spawn.

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/markdown-walk.test.ts test/gate-failure-pass.test.ts test/record-blocks.test.ts test/record-blocks-text.test.ts test/round-record.test.ts test/chain-answers.test.ts` in `apps/desktop` of `<root>` at `e9c08e9c6` | exit 0: 6 files, 74 cases passed |
| `node test_tmp_walk_against_commonmark.mts <seed> <count> structured` in `<scratch>`, for seeds 1, 2, 3 and 4 with 250000 texts each, and seed 101 with 150000. Each text is two to five pieces: a list item's fence at an indentation of 0 to 8 spaces or behind a tab, with content and a closer at nearby indentations, or a top-level `iadd` block, a tilde fence, a comment, a paragraph, a block quote, a `100.  x` item, a `<div>` or an open tag. The walk at `e9c08e9c6` and at `725e13b2b` is held to commonmark.js 0.31 on each line it is sure of and each fence it pairs, by extent and start. | 0 texts where only the new walk is wrong outside a line below an unclosed fence or `<!--`; 115, 97, 112, 90 and 56 texts where only the new walk is wrong below one (the class in the opening). A text the walk passed was held to markdown-it 14 too, and none passed for the old walk and failed for the new one. |
| `node test_tmp_walk_against_commonmark.mts 202 300000` in `<scratch>`: random lines of a container run and a content each | 204 texts wrong for both walks and 0 for the new walk alone. Every wrong text sampled was a pairing below an unclosed construct. |
| `node test_tmp_one.mts` in `<scratch>` on a four-backtick fence that never closes, a list item's fence, then an `iadd` block; and on `<!--` with no `-->` and a tilde fence below it | The first: commonmark.js holds one fenced block over every line, the new walk pairs the `iadd` block at line 5 and the old walk pairs none. The second: both walks pair the fence below the unclosed comment. |
| `node test_tmp_ts_against_py.mts` in `<scratch>`, over 30000 texts of the structured corpus and of the random corpus each, and 14 texts aimed at the step's branches: a closer followed by U+00A0, U+001C, U+0085 or U+3000, a line of U+00A0 or a vertical tab inside, a blank line of spaces and a tab, a closer behind a tab, an info string with U+2028, a tilde closer with spaces and a tab, a backtick in the opener's info string, and CRLF and CR ends | 0 texts where `markdown-walk.ts#walk` and `blocks.py#walk` differ in lines, kinds, uncertain lines, unclosed openers or paired fences. The aimed texts pair below the fence only where the closer is a CommonMark closer at the opener's indentation. |
| `node test_tmp_unsure_sentence.mts` in `<scratch>`: `record-blocks.ts#read` with `RUN_BLOCK` on a gate record holding a list item's fence above a run block | `{"blocks":[8],"refusals":[[4,"UNSURE"],[6,"UNSURE"]]}`: the run block below is read, and both fence lines are refused with the sentence that no block from there on is read |
| `python3 -B -c` calling `fields.read(text, fields.ROUND_RECORD)` in `<clone>/pr-check/lib` on a round record holding a list item's fence in a finding, then a finding block | blocks at lines 3 and 16, refusals `UNSURE` at lines 12 and 14 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` in `<root>` | exit 0; one line, quoted under `## Confirmations` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` in `<root>` | exit 0; one `paired` line, read under `## Confirmations` |

`<root>` is the branch's worktree. `<clone>` is a `git clone --no-local` of it at `e9c08e9c6` in the round's scratch folder. `<scratch>` is the probe folder in the round's scratch folder, holding `walk-new.ts` and `walk-old.ts`, the walk at `e9c08e9c6` and at `725e13b2b`; `pynew/blocks.py`, the Python walk at `e9c08e9c6`; a copy of `record-blocks.ts`; and commonmark.js 0.31 and markdown-it 14, installed there. `<evidence>` is the evidence folder of the orchestrator's run on the real path in its scratch folder.
