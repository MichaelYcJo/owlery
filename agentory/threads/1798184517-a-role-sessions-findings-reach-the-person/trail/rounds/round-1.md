# Review round 1: 1798184517-a-role-sessions-findings-reach-the-person

```aicd
target: 92a96a27d against release/next
```

The round reviewed the first part, phases 1 to 4 of `frame/plan.md`. `<clone>` below is the round's own clone at the target, and `<scratch>` is the round's scratch directory.

## Findings

### 1. An action a role leaves for the person lets the delegated merge go where its text opens as a finding's does

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain/answers.ts:82`, `apps/desktop/src/daemon/chain/judgments.ts:379`, `apps/desktop/src/shared/finding-step.ts:19-32`, `apps/desktop/test/chain-answers.test.ts`
evidence: executed `node <scratch>/test_tmp_probe.cjs`, the two rows `spoof`
```

Why it matters: `docs/architecture.md` *Code runs the order, the orchestrator judges* says that a delegated merge waits until no step is left "but one that files an issue or keeps a finding in the work item's list". A stage's `leaves:` block whose text is `Kept in the list, run the migration on production before this merges.` is neither. Owlery writes it as a step in the role's own words, and `isKeptFinding` reads the first 18 characters of it alone. The probe gave `steps: 0` for the merge's count, no mark on the work item's line, and no row under "Steps for you". So the merge goes out, and the action stands only in a list that opens closed. A settle then removes it with the directory. `File an issue for a finding outside this work: and drop the table first.` lets the merge go too, though the line counts it.

A role reads `decisions.md`, where such steps stand, so it can copy the opening without meaning to, and a stranger's text that a role read can ask for it. The step of the orchestrator's ruling (`does:`) goes the same way. `filing-step.ts#isFilingStep` was held against this: it asks for `by: owlery`, "whatever it says". The new predicate dropped that guard. H4 of `frame/design.md` told the build to do so ("whoever left it"), since a finding's step is written by the role. The steps of a `met:` block and those of a `leaves:` block then differ in no line that a reader can trust. The place that knows which is which is where Owlery reads the answer.

The fix leaves H4 as it is and keeps an action from taking a finding's opening. The value is trimmed first, since `decision-record-text.ts#oneLine` trims it on the write: a U+FEFF before the opening is gone in the record.

```ts
// apps/desktop/src/shared/finding-step.ts
/** What an action left for the person does, as its step says it: its own words, behind words of Owlery's where they open as a finding's step does, which would hold no merge and stand in the list of findings. */
export function actionDoes(does: string): string {
  const said = does.trim();
  return isFindingStep({ does: said, by: null }) ? `Take this action: ${said}` : said;
}

// apps/desktop/src/daemon/chain/answers.ts, leftStepsOf
  return blocksOf(answer, LEAVES_BLOCK, "its answer's step").map((block) => ({ does: actionDoes(field(block, "leaves:")?.value ?? ""), how: field(block, "how:")?.value ?? "", grounds: field(block, "grounds:")?.value ?? "" }));

// apps/desktop/src/daemon/chain/judgments.ts, the ruling `step`
        ? { question, is: "step", does: actionDoes(value("does:")), how: value("how:"), grounds: value("grounds:") }

// The cases: a `leaves:` block and a ruling `step` with each of the two openings, one of them behind a U+FEFF.
// Each gives a step for which `isFindingStep` is false once `withStep` wrote it and `readDecisionRecord` read it.
```

```aicd
verdict: fixed 4db868851
answer: An action whose words open as a finding's step does stands behind "Take this action: ", in a stage's `leaves:` block and in the orchestrator's ruling `step`, read as trimmed. The proposed `actionDoes` is a name the frame does not hold, so the guard stands inside `leftStepsOf` and `rulingsOf` in its place. The daemon writes a step in a role's words at no other place: a finding's step is its own form, and the follow-up step and the step to look at a change are Owlery's words. The chain command in a pane writes none.
location: `apps/desktop/src/daemon/chain/answers.ts:84-90`, `apps/desktop/src/daemon/chain/judgments.ts:377-383`, `apps/desktop/test/finding-step.test.ts`
```

### 2. "Copy issue" writes a machine's path as an HTML tag, so the posted issue shows nothing where the path stood

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/kept-findings.ts:46-51`, `apps/desktop/test/kept-findings.test.ts:63`
evidence: executed `node <scratch>/test_tmp_tag.cjs`; executed `git grep -n -F 'a path of this machine' -- apps docs`
```

Why it matters: `<a path of this machine>` is a whole open tag in Markdown: the tag `a` with the attributes `path`, `of`, `this` and `machine` (CommonMark, *Raw HTML*). Outside a code span an issue's body shows it as nothing. The probe ran the specification's pattern over the body of a finding. `The log at /tmp/run.log is never removed.` reads "The log at  is never removed.", and `Shown: run node /private/tmp/s/go.mjs --all` reads "Shown: run node  --all". The link that the tag opens is never closed. The person pastes an issue whose command and place are missing, and nothing says that something was taken out. The title shows it, since a title is no Markdown. The probe did not send the text to GitHub.

The search printed the comment, the code and the case, and no document quotes the words.

```ts
  // In parentheses: between `<` and `>` it is a tag of HTML, which an issue shows as nothing.
  return from.replace(HOME, "~").replace(ELSEWHERE, "(a path of this machine)");
```

The comment above `posted` and the expectation of the case take the same words.

```aicd
verdict: fixed 4db868851
answer: "Copy issue" writes `(a path of this machine)`, and the comment, the code and the case take the words. The search of `evidence:`, run again, prints those three places alone. `trail/phases/phase-2.md` still quotes the words between angle brackets, as what that phase built.
```

### 3. A finding in an `aicd` block that opens with any other line than a key is dropped without a word

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain/met-findings.ts:36`, `apps/desktop/src/daemon/chain/met-findings.ts:66-71`, `apps/desktop/test/met-findings.test.ts`
evidence: executed `node <scratch>/test_tmp_probe.cjs`, the rows `title`, `heading`, `blockword`, `finding`, `bold` and `nul`
```

Why it matters: in a fence that opens as a block does, `handsOver` asks that the first line that is not blank bear a key of the kind. These blocks hold a whole finding and gave no step, no notice and no failure:

- one with a line `title: x`, `# One finding` or `met` above its `met:` line;
- one whose first key is `finding:` in place of `met:`, with the four other lines right;
- one whose keys are bold, as `**met:**`;
- one whose `met:` text holds a U+2028, which `.` of the pattern does not take, so the line bears no key.

A block under the word `text` with a line above its `met:` is read, so the block closest to the form is held to more than the one furthest from it. The head of the module says that "no block of a finding is dropped without a word", `frame/plan.md` *Alternatives considered* row 4 that "what nobody could read is not dropped", and `changelog.md` that a finding "Owlery could not read" becomes a step. The limits that `gaps.md` names are prose, a comment and a longer fence, and none of these. The first-line rule keeps the orchestrator's blocks out, and one of its cases holds that: `settles:` with `grounds:` and `costs:`. No kind but this one holds a `met:` line, nor `costs:` beside `where:` or `shown:`, so the rule below keeps that case.

```ts
/** A line of a block that bears one of the kind's keys, however the key is spelt around its colon, in bold too. */
const KEYED = new RegExp(`^[*_]*(${[...MET_BLOCK.keys.keys()].map((key) => key.slice(0, -1)).join("|")})[*_]*\\s*:[*_]*\\s*(.*)$`, "isu");

// in handsOver, in place of its last line; the sentence above the function says the same:
  // No other kind of block holds a `met:` line, or a cost beside a place or what showed it.
  const opens = KEYED.test(content.find((line) => stripped(line) !== "") ?? "");
  return keys.includes("met") || (keys.includes("costs") && (opens || keys.includes("where") || keys.includes("shown")));

// Four rows of the table of S3 in met-findings.test.ts: a line above `met:`, `finding:` in place of `met:`,
// keys in bold, and a U+2028 in the text. Each gives one step that files an issue.
```

```aicd
verdict: fixed 86c954185
answer: Each form the finding lists is a step that files an issue, but for the U+2028, which is read as a space, so the finding is read whole and keeps its cost: the record's reader refuses a value that holds one. Written differently from the paste in three more places. Keys as code are taken beside bold ones. A block whose first line opens another kind that Owlery reads in that role's answer is left to its reader, so a question or an action with a stray `met:` line is not lost to a finding, while `severity:` above a finding in a crafter's answer is no such block. A block inside a longer `aicd` fence is a quotation. `gaps.md` names what stays unseen: such a block of another kind outside a proofer's record.
location: `apps/desktop/src/daemon/chain/met-findings.ts`, `apps/desktop/test/met-findings.test.ts`, `agentory/threads/1798184517-a-role-sessions-findings-reach-the-person/gaps.md`
```

### 4. No case holds that a stage's questions and actions are read from the answer without its findings

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-chain-stage.ts:409-411`, `apps/desktop/test/chain-met-findings.test.ts`
evidence: executed `agentic mutate apps/desktop/src/daemon/daemon-chain-stage.ts --replace 'leftStepsOf(met.rest)' 'leftStepsOf(session.info.answer)' --replace 'questionsOfStage(kind, round, met.rest)' 'questionsOfStage(kind, round, session.info.answer)' --cwd apps/desktop --timeout 1500 --tests "node scripts/test-in-electron.mjs --bail 1 test/chain-met-findings.test.ts test/chain-stage-questions.test.ts"`
```

Why it matters: the wiring is right today, and both breaks of it survived. They are not equal to the code. Below a `met:` block that never closes, the whole answer gives no question and no `leaves:` step, and the answer without the finding gives one of each, as the round's probe showed. So an edit that passes the wrong text here loses a stage's question or its action with no word, and the suite stays green. `met-findings.test.ts` holds what `rest` is, and the breaks of `trail/phases/phase-1.md` cover the steps not handed on, the answer handed to the record and the role's name, and not these two reads.

```ts
// chain-met-findings.test.ts, in the first case: the build's finding never closes, and an action stands under it.
// NAME TO ADD TO THE FILE'S IMPORT from ./chain-roles: leavesBlock
        crafter: (cwd, prompt) => `${builds(cwd, prompt) ?? ""}\n${metBlock("The build's finding.", "convenience").replace(/```\n$/u, "")}\n${leavesBlock("Publish the page.", "`make`", "It leaves the machine.")}`,
// ...
    expect(added(worktree, "chore: record phase 1 of the build")).toEqual([["Publish the page.", "crafter"], [`${KEPT}The build's finding.`, "crafter"]]);
    expect(recorded(worktree).steps).toHaveLength(3);
// A question under such a block takes a case the same way, on a build that asks (chain-stage-questions.test.ts
// holds how a world with a question runs): the record of decisions holds the question after the stage.
```

```aicd
verdict: fixed 86c954185
answer: The first case of `chain-met-findings.test.ts` now hands over two findings whose fences never close, with an action under the first and a question under the second, and the phase's commit holds both. Each of the two breaks of `evidence:`, made alone, turns it red. One finding above both did not hold the question's read, since the action's block closed the fence.
```

## Confirmations

What matched: whether the change does what the issue asks, for the first part. A block of each role becomes a step of the stage's commit, sorted by its cost (`apps/desktop/src/daemon/daemon-chain-stage.ts:409-416`, `apps/desktop/src/daemon/chain/met-findings.ts`), but for findings 3 and 1. The view lists both kinds and the person files. The put-off `should` of a round is the second pull request's.

What matched: whether what worked before still works. An answer with no such block is handed on as it stood, `codeSpan` is the function that stood inside `proposedIssue`, and a heavy decision, a reversal, a step of another kind and a line that was not read are each counted for the merge as before, at the head and in the worktree (`apps/desktop/src/daemon/pull-request-watch.ts:219-242`). No text of a finding's step can carry a decision or a reversal, since each value is one line of one block.

What matched: the inspection after a finding's step. `pr-check/lib/left_steps.py#change` reads an added step by `by: inspector` and `state: left` beside a verdict, and a mark by its one line, and neither reads what a step says. A step by any other role after the verdict lapses it, as before.

What matched: the settle. A row of a step that files an issue keeps the directory, and `readSettledAt` passes over a directory with a row, so the close goes on (`apps/desktop/src/daemon/settle.ts:183-198`, `apps/desktop/test/settle-removal.test.ts`).

What matched: rule 25 and the reader. The words of `costs:`, the order of the lines, the shape of `where:` and of `shown:` are one in `apps/desktop/role-bundle/skills/agent-contract/SKILL.md` and `record-blocks.ts#MET_BLOCK`, and the reader takes the rule's example. The rule asks for more than the reader does on where the block stands, which loses nothing.

What matched: the departures of the phase records. Taking a block out of a record, the hold of a head's step whose number the worktree gives a finding, the list after the decisions, the paths taken out of a copy, and the record note in rule 25 each hold against the code. Finding 2 stands on how one of those paths is written.

What matched: both editions of each changed policy document say one thing, and the sentences of `## Rule changes` for the first part stand in them.

One subject: `apps/desktop/src/daemon/record-blocks.ts` The added lines define one more kind of block beside the others, and the file holds the kinds and their one reader.

One subject: `apps/desktop/src/renderer/index.html` The two added lines are the form of a button in a step's row and of the new section's head, in the sheet that holds the window's styles.

One subject: `apps/desktop/test/screenshots-views.ts` The added lines are one more view of the list of views a screenshot run captures.

The lines of `case-candidates.mjs --new`:

- `left-steps.test.ts:180`, `:285` and `:395`, paired with each other, with `included-paths.test.ts:75` and with `cut-files-merge.test.ts:204`: the pairs are tables whose titles are `%s` alone. The change adds one row, a finding beside a verdict, which no other row holds.
- `finding-step-merge.test.ts:16`, `unasserted`: it ends on a wait for exactly one merge call of the stand-in, which never comes where a finding holds the merge.
- `screenshots.ts:13`, `VIEWS` unreached: the run of the screenshots reads the export, which the change only lengthens.

The cases the work adds were read for one that acts before its state or ends by a short deadline. `finding-step-merge.test.ts` reads the hold after a `readLists` whose bound is the case's own (`heavy-merge-cases.ts`), and the others wait on what they assert.

## Nits

| What differs | Location |
|---|---|
| The row says that "Copy issue" takes out a home folder under `/home`, and the code takes out one under `/Users` alone. In its place: "of a home folder under `/Users`" | `agentory/threads/1798184517-a-role-sessions-findings-reach-the-person/gaps.md` *Not done* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether GitHub shows the tag of finding 2 as the specification has it, since the round sent nothing to GitHub | `apps/desktop/src/renderer/view/kept-findings.ts:51` | the orchestrator, by the preview of an issue nobody files |
| The suite whole and the lint | `gaps.md` row 1 | the broad run |

## Probes

| Command | Result |
|---|---|
| `node <scratch>/test_tmp_probe.cjs`, over the target's sources bundled with esbuild | Of 24 forms of a block, the six rows of finding 3 gave no step inside an `aicd` fence. A block with no fence, in JSON, under another word with `costs:` misspelt or absent, with a wide colon, or under an opener whose info string holds a backtick gave none either, which the first bears no form for and the others are far from it. Each other form gave its step, and none threw. The two `spoof` rows gave the merge no step to wait for |
| `node <scratch>/test_tmp_tag.cjs` | Both paths of a body are open tags by the specification's pattern, and the text without them reads as finding 2 quotes |
| a script of one line over the same bundle: an unclosed `met:` block above an `asks:` block, and above a `leaves:` block | The whole answer gives 0 questions and 0 steps, and `rest` gives 1 of each |
| `agentic mutate apps/desktop/src/daemon/daemon-chain-stage.ts` with the two breaks of finding 4 | 2 mutants, 0 red, 2 survived; the baseline passed |
| `agentic mutate apps/desktop/src/renderer/failing-case-issue.ts --replace 'const span = codeSpan;' 'const span = (text: string): string => text;'` under `test/failing-case-issue.test.ts` | red, by the case that names the title of the proposed issue |
| the two edits of finding 3's fix in `<clone>`, then `test_tmp_probe.cjs` over a new bundle and `node scripts/test-in-electron.mjs test/met-findings.test.ts` | each of the six rows gives one step that files an issue, and the 34 cases of the file pass; the edits were taken back |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | the lines judged under *Confirmations* |
