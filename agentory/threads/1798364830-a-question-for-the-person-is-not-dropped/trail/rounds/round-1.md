# Review round 1: 1798364830-a-question-for-the-person-is-not-dropped

```aicd
target: 649142b535e00ce5265788046f537c6975ef7552 against origin/release/next
```

## Findings

### 1. A question or an act whose values the agent wrote between the form's `<` and `>` is lost with no word

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain/answer-blocks.ts:261`, `apps/desktop/src/daemon/chain/answer-blocks.ts:270`, `apps/desktop/src/daemon/chain/unread-blocks.ts:52`, `apps/desktop/src/daemon/chain/met-findings.ts:147`, `docs/architecture.md:540`, `docs/architecture.ko.md:540`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_a.test.ts` (case "forms"); executed `git grep -n -i -E "placeholder|isForm" -- docs/architecture.md apps/desktop/src/daemon/chain agentory/threads/1798364830-a-question-for-the-person-is-not-dropped`
```

Why it matters: `isForm` asks only that each value stands between `<` and `>`, and not whose words stand there. An agent that fills a form in and leaves its marks standing writes exactly that. Five blocks were run, each with an agent's own words:

- `leaves: <Deploy the site to production.>`, `how: <Run ... after the merge.>`, `grounds: <A deployment leaves the machine.>` gives no step and no refusal. The base's reader took it as an act.
- `asks:` with a whole Korean question between the marks, and `asks: <details>, <dialog>` with `grounds: <summary>`, each give no question and no step. The base's reader took each.
- `met: <Archiving a work item loses ...>` with `costs: <loses>` gives nothing, where the base files it as a finding Owlery could not read.
- `closes: <1>`, `verdict: <fixed ...>` gives no close and no refusal, where the base names the line.

The first *Done when* item of #2059 says that nothing is dropped with no word, and here the target drops what the base read. Phase 3 also turned the bundle's two samples into forms with these marks, so an agent now copies them and fills them in. `frame/design.md` H1 and the first row of *Rule changes* tell the build to do this, and *Cases left out* does not name it. That is no ground that passes the case.

The loss phase 3 wanted to end is an agent that repeats a form as it stands. The bundle and the prompts show four such forms, and each is told by its first line. With the change below, applied in the clone, each block above is read, or refused with its line, as at the base, and `role-bundle-samples.test.ts` passes: it fails once a text shows a form the list lacks.

```ts
// apps/desktop/src/daemon/chain/answer-blocks.ts
/** The first line of each form Owlery's texts show. In any other block, what stands between `<` and `>` is an agent's own words. */
const FORMS: readonly string[] = ["leaves: <what the action is>", "met: <what happens, and to whom>", "closes: <the finding's number>", "closes: <the comment's number>"];

/** Whether a block's lines are a form Owlery's texts show, repeated with its placeholders in place, which hands nothing over. */
export const isForm = (lines: readonly string[]): boolean => FORMS.includes(lines[0] ?? "") && lines.every(holdsPlace);

// docs/architecture.md, in place of "A block whose every value is a placeholder between `<` and `>` is the form of one, and Owlery takes nothing from it and tells nothing of it.":
//   A form that Owlery's own texts show, repeated with its placeholders still in place, hands nothing over, and nothing is told of it. A block whose values an agent wrote between `<` and `>` is read as any other.
// docs/architecture.ko.md, in place of the sentence that opens "값이 모두 `<`와 `>` 사이의 자리 표시인 블록은":
//   Owlery의 글이 보여 주는 형식을 자리 표시까지 그대로 되풀이한 블록에서는 아무것도 가져오지 않고 아무것도 알리지 않습니다. 에이전트가 `<`와 `>` 사이에 자기 말을 쓴 블록은 다른 블록처럼 읽습니다.
// changelog.md, in place of "and nor does one that shows only placeholders in place of its words":
//   and nor does a form that Owlery's own instructions show, repeated as it stands
// user-flow.md, the node `quoted`, in place of "or with placeholders in place of its words":
//   or as the empty form Owlery's instructions show
// Tests: answer-blocks.test.ts and unread-blocks.test.ts hold `asks: <the question>` as a form, and no text of Owlery's shows it. Put the four forms there, and hold each of the five blocks above as read or refused.
```

The fix also owes the other statements of the fact that the second command prints: the head of `answer-blocks.ts` (lines 20 to 23), the comments of `answers.ts:47`, `unread-blocks.ts:14` and `met-findings.ts:15`, and in the frame H1 and the first row of *Rule changes*, which the orchestrator rewrites. The search is a sample: a statement in other words escapes it.

```aicd
verdict: fixed 7cfd26ef5
answer: a block is a form only where its first line is one of a form Owlery's own texts show and each other line is one of that form's, whole or cut short; any other block is read with its marks, or refused with its line, as the base did. The forms stand line for line in `answer-forms.ts#FORMS`, from which the prompts of the two passes are built, and `role-bundle-samples.test.ts` fails where the bundle shows a form of a kind Owlery takes that the list lacks, and where the list holds one no text shows. The five blocks of the finding are held in `answer-blocks.test.ts` and `met-findings.test.ts`. The old rule also passed over a form of the orchestrator's prompts repeated as it stands, which its own reader refuses again, as at the base (`gaps.md` *Not done*). Rewritten with it: the heads and comments the finding names, H1, S7, H2 and the first row of *Rule changes*, both editions of `docs/architecture.md`, `changelog.md`, `gaps.md` and `user-flow.md`. Left standing: `trail/phases/phase-2.md` and `phase-3.md`, which say what those phases found. A mutant that took the trim of a line out survived, so the trim went, and a case holds a form with a blank line in it. The nit is mended. Cases that drive another program: none in `apps/desktop/test/answer-blocks.test.ts`, `apps/desktop/test/unread-blocks.test.ts`, `apps/desktop/test/met-findings.test.ts`, `apps/desktop/test/role-bundle-samples.test.ts`, `apps/desktop/test/decision-record-text.test.ts`, texts and values
location: `apps/desktop/src/daemon/chain/answer-forms.ts`, `apps/desktop/src/daemon/chain/prompts.ts`, `apps/desktop/src/daemon/chain/comments-prompt.ts`, `apps/desktop/src/daemon/chain/answers.ts`, `agentory/threads/1798364830-a-question-for-the-person-is-not-dropped/frame/design.md`, `agentory/threads/1798364830-a-question-for-the-person-is-not-dropped/changelog.md`, `agentory/threads/1798364830-a-question-for-the-person-is-not-dropped/user-flow.md`
```

### 2. A block that never closes swallows the question below it, and nobody is told

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain/answer-blocks.ts:132`, `apps/desktop/src/daemon/chain/answer-blocks.ts:193`, `apps/desktop/src/daemon/chain/unread-blocks.ts:57`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_a.test.ts` (case "swallow")
```

Why it matters: a fence that never closes is one of the issue's places. Where a block of another kind lost its closer, Markdown takes the next block's lines as its own. `collect` marks each of those lines as held, and `whyUnread` then tells nothing of the outer block, since its kind asks nothing. So the well-formed question under it reaches nobody.

Run in a crafter's answer: an unclosed copy of `decision: 3 chosen`, of `unverified: 1`, of `severity: must`, of a question that reads `state: answered`, or, in a build, of `closes: 1`, each above one well-formed `asks:` block. Each gives no question, no step and no refusal. A `leaves:` block under an unclosed `route:` gives none either.

The base dropped those with three backticks as well. Two are worse than the base, which passes over an opener that never closes: under an unclosed `~~~aicd` it read both questions, and under an unclosed `aicd` fence of six backticks it read the one. The target reads none of the three.

A block's own lines never hold the opener of another, since the reader refuses such a line. So the opener of the next block shows that this one was never closed, as the scanner of `met:` blocks already has it (`met-findings.ts#extentOf`). With the change below, applied in the clone, each question and act above is read, and the cases of `answer-blocks`, `unread-blocks`, `answer-steps`, `met-findings`, `prerequisites-record` and `chain-answers` pass but for the two that pin finding 1. The texts of 400,000 characters and more were read in 0.24 s at most.

```ts
// answer-blocks.ts, first in `code_block.continue`:
// A block that meets the opener of another before its closer was never closed, and ends above it. One a longer closed fence of the block's own word holds is a quotation, as below.
const inner = block._isFenced ? opens(lines[parser.lineNumber - 1] ?? "") : null;
if (inner !== null && opens(lines[block.sourcepos[0][0] - 1] ?? "") !== null) {
  const outer: Fence = { character: block._fenceChar ?? "", length: block._fenceLength };
  const closes = block.parent?.type !== "document" || (closers[block._fenceChar === "~" ? "~" : "`"][parser.lineNumber - 1] ?? 0) >= block._fenceLength;
  if (!quotes(outer, inner) || !closes) return 1;
}
// Cases for answer-blocks.test.ts: `asks:` and `leaves:` below an unclosed block of another kind, behind three backticks, behind a longer run and behind tildes.
```

```aicd
verdict: fixed 7cfd26ef5
answer: a block that never closes ends above the opener of the next, unless a longer fence or one of the other character that does close holds both, which is a quotation as before. The rule stands in `answer-blocks.ts#answerText`, so the plan's reader has it too. `answer-blocks.test.ts` holds a question and an act below an unclosed block behind three backticks, a longer run, a shorter run than the block's own and tildes, two unclosed ones above each other, and each of a longer run and tildes in a list and in a quote; `prerequisites-record.test.ts` holds a `build-after:` below one. Four mutants survived the first run and are red now: the condition on a fence that closes nowhere below (a case on 194 openers nested in one another), the lines and the numbers of what stands below such a block in a list, and the empty line right under an opener (`unread-blocks.test.ts`). Cases that drive another program: none in `apps/desktop/test/answer-blocks.test.ts`, `apps/desktop/test/unread-blocks.test.ts`, `apps/desktop/test/prerequisites-record.test.ts`, texts and values
```

### 3. The step of a block whose lines are not indented under its list says that no line stands under it

```aicd
severity: should
kind: handover mismatch
location: `apps/desktop/src/daemon/chain/answer-blocks.ts:192`, `apps/desktop/src/daemon/chain/unread-blocks.ts:79`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_a.test.ts` (case "swallow", the texts "no closing indentation" and "lazy quote")
```

Why it matters: an agent that numbers its questions often puts the opener after the list's mark and starts the block's own lines at the left edge. Markdown then ends the list, and the fence with it, at the opener. The person is told `No line stands under it.` and `the block holds no line`, though the question stands on the very next line. Both sentences are false, and the step does not hold what was asked. H2 says that `how:` holds the lines under the opening, and `changelog.md` says that the step holds the lines that stand there. The same comes of `> ` before the opener alone.

With the change below, applied in the clone, the step holds `asks: Which store? / grounds: none.` and says where the lines stand.

```ts
// answer-blocks.ts
export type UnreadPlace = "code" | "html" | "fence" | "paragraph" | "apart"; // its comment gains: "or apart from its lines, where the list or the quote it stands in ends at it"
// in `collect`, after the empty lines at the end of an unclosed block are popped, and before its lines are marked held:
if (!closed && content.length === 0) {
  // The list or the quote ended at the opener, so its lines stand below it.
  found.places.set(numbers[first - 1] ?? 0, "apart");
  continue;
}
// unread-blocks.ts, in PLACE_SAYS:
apart: "its lines do not stand in the list or the quote its first line stands in",
// Cases for unread-blocks.test.ts: the opener behind `- ` and behind `> `, its lines at the left edge.
```

```aicd
verdict: fixed 7cfd26ef5
answer: such an opener is told in the place `apart`, with the lines below it, also past an empty line; one the answer ends at still holds no line, and is told so. A fence that closes it opens one of its own, so a well-formed block below it can be told and not read (`gaps.md` *Not done*). Beside the finding: a step for the same lines at another line of the answer is not left again, its lines are cut at 2,000 characters, a copied `ask:` beside its own ruling is not told, and no value of `decisions.md` holds a control character but a tab. Cases that drive another program: none in `apps/desktop/test/unread-blocks.test.ts`, texts and values
location: `apps/desktop/src/daemon/stage-outcome.ts`, `apps/desktop/src/daemon/chain-command-left.ts`, `apps/desktop/src/daemon/decision-record-text.ts`
```

## Confirmations

What matched: the change does what the issues ask, but for findings 1 to 3. Answered for an `asks:` and a `leaves:` block in plain text, in a list, a numbered list, a quote, a list in a quote, `<details>` with and without an empty line, an unclosed fence, a comment, a longer closed fence, `<pre>`, `<script>`, an unknown tag, a paragraph's continuation, with carriage returns and tabs, and for an answer cut in its middle, which fails its stage with the line. For #2079: `fix-pass` and `comments` print `asks` whole and in order, and a refused call prints none (`apps/desktop/src/daemon/chain-command-stages.ts:548`, `apps/desktop/src/daemon/chain-command-comments.ts:48`). The issue's comment on the line's number holds by `met-findings.ts:148`.

What matched: what worked before still works, but for findings 1 and 2. The records' own reader is unchanged in what it takes: `blockOf` is the code that stood in `record-blocks.ts`, called with the same lines and numbers. A plan a daemon already holds stops at its next build only where its block names work and stands where no reader took it, and the sentence names the line and what to do. The plan of another work item that does not read is passed over in `daemon-prerequisites.ts#prerequisiteOf`, as before.

What matched: the tests protect the change. Each seam of the diff has a break the build ran: what `answerStepsOf` hands on, the two printed lists, the reason each frame prompt is given, the lines `met-findings.ts` leaves, the check `record-blocks.ts#read` calls, the reason of a merge pass and the plan's refusal. Reading settled each claim, so the round ran no break of its own. No case holds the inputs of findings 1 to 3.

What matched: the reason a framer is told is the newest frame stage's of that round alone, so a later success leaves none (`chain/step.ts:601`), and it is the stored sentence without the place of a merge's copy, as a fix pass is told it.

What matched: the package. `commonmark` 0.31.2 is BSD-2-Clause and its three packages are permissive too. The lockfile holds the four, pinned. The four folders take 1.1 MB in the app, each with its licence file, beside the code bundled into `dist/daemon.js` and `dist/chain.js`. The repository keeps no list of third parties' notices that the change would have to join.

What matched: the pane's three sentences read one way: settle, then `owed`. #2019's two changes of `apps/desktop/role-bundle/skills/inspection/SKILL.md` stand beside them, and git merges that file.

What matched: both editions of the changed rules in `docs/architecture.md` and `docs/aicd.md` say one thing, and the rows of *Rule changes* stand there. `changelog.md` and `user-flow.md` hold no false sentence at the target beyond those of findings 1 and 3.

The lines of `case-candidates.mjs --new`, each of `apps/desktop/test/answer-blocks.test.ts`:

- `paired`, the three tables of S2, S10 and S3: each holds other places, and the last asserts that nothing is read. They stand.
- `unasserted`, the tables at lines 43, 68, 82 and 93: each asserts through `at`, which compares the questions, the acts and what is told. They stand.

Cases that drive another program:

- `apps/desktop/test/daemon-prerequisites.test.ts` "writes the second's sentence again when the first rests": the read of the stopped sentence at line 349 stands on the next daemon's run having stopped, shown reached by the wait for `stopped` at line 348; the read at line 357 stands on the run of the person's start having stopped at the new line, shown reached by the wait for the sentence that names that line, at line 355; the last start stands on that stop
- `apps/desktop/test/chain-frame.test.ts` "commits nothing where the design ends with no framer's mark": the read of both prompts at line 123 stands on the second framer having started, shown reached by the wait for two entries of `started` at line 121
- `apps/desktop/test/chain-handover.test.ts` "asks no second fold for the round where a reframe": the read of the prompts at line 596 stands on the chain at its route's end, shown reached by the wait for `atEnd` at line 591
- none in `apps/desktop/test/chain-command-ruling.test.ts`, `apps/desktop/test/chain-command-comments.test.ts`, `apps/desktop/test/chain-command-left.test.ts`, `apps/desktop/test/stages-before-build.test.ts`: the chain command or the frame's commit, called in the case's own process and awaited; `apps/desktop/test/answer-blocks.test.ts`, `apps/desktop/test/unread-blocks.test.ts`, `apps/desktop/test/answer-steps.test.ts`, `apps/desktop/test/met-findings.test.ts`, `apps/desktop/test/merge-record.test.ts`, `apps/desktop/test/prerequisites-record.test.ts`, `apps/desktop/test/put-off-costs.test.ts`, `apps/desktop/test/chain.test.ts`, `apps/desktop/test/chain-prompts.test.ts`, `apps/desktop/test/role-bundle-findings.test.ts`, `apps/desktop/test/role-bundle-samples.test.ts`, `apps/desktop/test/role-bundle-texts.test.ts`: texts and values

One subject: `apps/desktop/src/daemon/chain-command-stages.ts` the subcommands of the chain that run a stage, of which `fix-pass` prints one value more.

One subject: `apps/desktop/src/daemon/chain/prompts.ts` the prompts of the stages, of which the two of a framer gain a line.

One subject: `apps/desktop/src/daemon/record-blocks.ts` the kinds of block and their reader, which now also lists its kinds.

One subject: `apps/desktop/test/chain-prompts.test.ts` the prompts' texts.

One subject: `apps/desktop/test/chain.test.ts` what the chain owes next, by its stored stages.

One subject: `apps/desktop/test/role-bundle-texts.test.ts` what the bundle's texts tell each party.

## Nits

| What differs | Location |
|---|---|
| The opening rows of *Judgments of the run* hold an empty row above the first judgment | `agentory/threads/1798364830-a-question-for-the-person-is-not-dropped/frame/plan.md` *Judgments of the run* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the suite whole, the lint and the typecheck hold at the target | `gaps.md` rows 1 to 3 | the orchestrator's broad run |
| Whether the packager copies the four folders with their licence files: `trail/phases/phase-1.md` says a package was built and verified, and the round built none | `apps/desktop/src/package/package.ts` | the release's own package run |

## Probes

`<scratch>` is the round's scratch directory. `test_tmp_a.test.ts` stood in the clone's `apps/desktop/test/`.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_a.test.ts`, in the clone's `apps/desktop`: 27 texts through `answerStepsOf`, `asksOf` and `closesOf`, each beside the reading of `record-blocks.ts#read` that the base used | the results findings 1 to 3 give; every other place read, was told once, or quoted as the frame has it |
| the same file: the time of `answerText` over nine texts of 400,000 to 600,000 characters, openings in `<pre>`, deep lists, quotes, unclosed fences, HTML and comments among them | 0.31 s at most |
| the same file: an answer run again whose unread block stands two lines lower | two steps for one block, since the step's words name the line |
| the target's readers bundled with esbuild, *Cases left out*, first row: a closed `decision:` and a closed `unverified:` block in a crafter's answer, and a question below the first | nothing of either, and the question is read |
| the same bundle, *Cases left out*, second row: a `closes:` block in a build's answer | nothing, but for finding 2 where it never closes |
| `node scripts/test-in-electron.mjs` with that file and `answer-blocks`, `unread-blocks`, `answer-steps`, `met-findings`, `role-bundle-samples`, `role-bundle-findings`, `prerequisites-record`, `chain-answers`, with the three fixes applied | the lost questions and acts read or told; two cases fail, each on `asks: <the question>` taken as a form, which finding 1 changes |
| the same bundle over the 10,951 versions of a Markdown file that a commit of the clone holds, each as an answer of the five roles, as a plan, and for every kind of block beside `record-blocks.ts#read` | no block the old reader took is lost; the new one also reads the sample of `agents/crafter.md` and the plan template's `build-after: none`; no plan is refused; two lines of one old frame are told, in an orchestrator's answer alone; 0.23 s at most for one file under the five roles |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | six files, each answered above |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | the five lines answered above |
| `git merge-tree --write-tree HEAD fix/2019-a-submodules-files-are-seen` | `inspection/SKILL.md` merges; `chain/step.ts` and `stages-before-build.ts` conflict |
