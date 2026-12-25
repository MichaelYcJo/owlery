# Review round 1: 1798136117-a-stages-questions-outlive-the-daemon

```aicd
target: d4bdf9a20d6d57afc617dabc2ddcfdd23e5916df against origin/release/next
```

## Findings

### 1. A build that asks and leaves a draft in the worktree never gets its ruling: after the daemon's end, or a usage limit's rest, every start is refused

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/chain-start-refusal.ts:173`, `apps/desktop/src/daemon/daemon-chain-stage.ts:263`, `apps/desktop/test/chain-start-refusal.test.ts:204`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts`, the first row of `## Probes`
```

Why it matters: `whyNoStart` lets a start pass over uncommitted files outside the work item's directory only where the chain's newest stage left a draft. For a build that asked, it reads that from the ruling listed after it: `newest.kind === "ruling" && newest.round === 0`. A build that asks and leaves no phase record is listed `finished`, and the state this work was written for is the one where no ruling is listed yet. The start is then refused with "The worktree holds a change no commit holds ... commit the change or remove it first", although the next build of the phase is meant to be given those files.

The probe met it at both ends the frame promises:

- **The daemon's end (Q4 and the issue's *Done when*).** With the question committed, the build `finished` and the chain stored as running, the next daemon left the chain `stopped` with "The chain did not start again after the daemon's end. The worktree holds a change no commit holds, at src/draft.ts." It started no session and recorded no ruling.
- **The usage limit (Q7).** This one is new. At the base a ruling was read past the hold, so it ran at once and its listing let the next start through. Now the chain rests before the ruling, and "Start now" and a plain start are both refused with the same sentence. By reading, the reset asks the same `whyNoStart` (`apps/desktop/src/daemon/daemon-usage-hold.ts`, `turn`), so the chain stops there instead of going on.

The way on that the sentence offers is to commit or remove the crafter's unread draft by hand. A build that stops at a question halfway is the build most likely to leave one, and `apps/desktop/test/chain-judgments.test.ts:360` holds the same state inside one run. No case holds it across a start.

The fix below was run in a clone: the probe's starts then answered `done`, and `chain-start-refusal`, `chain-stage-questions`, `chain-judgments` and `build-stages` passed. The refusal after a finished build with no question stays. The fix pass owes three things beside it: the doc comment of `whyNoStart` ("unless the newest stage of its stored chain is ..."), the wider type of the record in `apps/desktop/test/chain-start-refusal.test.ts:99`, and a case for each of the two ends with a draft in the worktree.

```ts
// apps/desktop/src/daemon/chain-start-refusal.ts
import { unruledQuestions } from "./chain/stage-questions";

// StartReads
record: (directory: string) => Pick<DecisionRecord, "noBatch" | "questions" | "stageQuestions" | "decisions" | "steps"> | null;

// whyNoStart, in place of the line `if (loose.length > 0 && !drafted) return ...`
// A build that asked and whose question has no ruling yet left its draft as well: the ruling the order owes first reads no such file, and the next build of the phase is given it.
const asked = (): boolean => newest?.kind === "build" && directory !== undefined && unruledQuestions(reads.record(directory) ?? { stageQuestions: [], decisions: [], steps: [] }).some(({ at }) => at.stage === "build" && at.number === newest.round);
if (loose.length > 0 && !drafted && !asked()) return `The worktree holds a change no commit holds, at ${loose[0] ?? ""}${loose.length > 1 ? ` and ${String(loose.length - 1)} more` : ""}. A round reads a committed tree: commit the change or remove it first.`;
```

```aicd
verdict: fixed c998df66b
answer: A start passes over loose files after a finished build whose phase is still open in the worktree's plan and which has a question with no ruling. The round's fix is not taken as written: it would also have let a start over a person's own change after a build that asked and closed its phase, whose record was committed over a clean tree. That start stays refused, with a case. The cases hold the start itself, the next daemon after the end of the last one, and "Start now" past the usage hold (Q20). A person's own change made while the phase is open and its question unruled cannot be told from the build's draft, so the start passes over it, as it does after a failed build today.
```

### 2. A build that asks again only what was ruled on already is built again without end

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/build-stages.ts:346`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts`, the second row of `## Probes`
```

Why it matters: where a build leaves no phase record and asks a question the record holds in the same words, `withStageQuestions` adds nothing, nothing is committed, and `recordBuild` gives the stage as finished. The order then finds no question without a ruling and owes the same phase again, on the same records and with the same prompt. The probe's chain ran crafter, orchestrator and then crafter after crafter, and stood `running` at the sixth build. Each turn is a whole crafter session, no sentence tells the person, and only the budget or the usage limit ends it.

At the base the same build got a new ruling each time, so the orchestrator could see the repeat and answer it otherwise. This work takes that turn out (Q9), and puts no stop in its place. A fix pass has one: a second pass on a record that leaves a finding open fails, whatever it asks (`apps/desktop/src/daemon/chain/answers.ts`, `passFails`).

`trail/phases/phase-3.md` names the rule on the same words and does not say that a build then loops. The fix below was run in a clone: the chain stopped after the second build with its sentence, and the files finding 1 names passed. The stage is then listed `failed`, so its draft stays the next build's. The fix pass owes the doc comment of `recordBuild` and a case.

```ts
// apps/desktop/src/daemon/build-stages.ts, recordBuild
// `unruledQuestions` comes from "./chain/stage-questions" and `readDecisionRecord` from "./decision-record-text".
if (text === null && asks.length > 0) {
  if (place.left) {
    await commitRecords(place, [join(directory, RECORD_FILE)], STAGE_QUESTIONS_SUBJECT, {}, inTurn);
    // Each question has its ruling already, so no ruling is owed and the same build would run again on the same records.
    if (unruledQuestions(readDecisionRecord(repositoryFileText(join(directory, RECORD_FILE)) ?? "")).length === 0) throw new ChainStop(`it left no phase record and asked again only what the orchestrator ruled on already: ${asks.map(({ asks: words }) => words).join(" ")}`);
  }
  return { asks };
}
```

```aicd
verdict: fixed 1bd3e7299
answer: The cause was the prompt: the ruling reached the next build only as the path of `decisions.md`, and nothing said that an earlier build of the phase had asked. The prompt now gives each such question with its ruling, and the person's words where they reversed it. A build that still leaves no phase record and asks only what its phase was ruled on, in the same words, fails, and the chain stops with a sentence that names the questions and where the rulings stand (Q21). The round's fix is not taken as written: it ends a repeat only where the grounds are the same too, so with finding 3 fixed a build that rewords its grounds would loop on. `184b3b0c5` removes a filter whose mutant survived.
```

### 3. A question of one pass is dropped without a word where another pass entered under the same round asked in the same words

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain/stage-questions.ts:38`, `apps/desktop/test/stage-questions.test.ts:71`, `apps/desktop/test/chain-stage-questions.test.ts:148`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round1b.test.ts`, the third row of `## Probes`; executed `git grep -n -F "same words" -- apps/desktop/src/daemon apps/desktop/test docs agentory/threads/1798136117-a-stages-questions-outlive-the-daemon`
```

Why it matters: `withStageQuestions` takes a question as held where the words of `asks:` and the stage `at:` are equal, whatever its grounds and its options. Q9 states that for a stage that runs again. But H1 enters the fix pass of a round, the pass of each batch of line comments, the pass on each failed check and the pass on a merge of the base all as `fix-pass <N>`, so `at:` does not say that it is the same stage. "Is the failing case in this work item's scope?", asked by the pass on failure 1 and then by the pass on failure 2 of the same round, are two questions told apart by their grounds. The second gets no block, no ruling and no line anywhere, and the later pass has the ruling on the other case standing for it. That is the loss the issue is about, and at the base each of the two was ruled on. In the probe the record kept one question and owed no ruling.

Comparing the whole question, its grounds and its options too, keeps what Q9 is for: a stage that runs again and hands back the same block adds none. A stage that asks again on other grounds is then ruled on again, as at the base, which costs one session where the present rule can lose a question. Run in a clone, the fix gave the second pass its question and its ruling owed, and the same block given again added nothing.

The search printed these statements of the fact, which the fix pass owes with the code: the doc comment of `withStageQuestions`, the one of `cut-commit.ts#commitsQuestions` ("in the same words at the same stage"), the titles and the asserts of the two cases above, `frame/design.md` Q9 and `trail/phases/phase-3.md`. The last is a record of the run and stays. The search is a sample, since a statement in other words escapes it.

```ts
// apps/desktop/src/daemon/chain/stage-questions.ts, with `oneLine` out of the import
/**
 * The text with each question given at its end, but for one the record
 * already holds at the same stage with the same words, grounds, options and
 * default. So a stage that runs again and hands back the same question adds
 * no second block. The passes entered under one round share their stage's
 * name, so a question asked on other grounds is another question.
 */
export function withStageQuestions(text: string, questions: readonly NewStageQuestion[]): string {
  return questions.reduce((next, question) => {
    // The question as the record would hold it, but for the id and the line its block takes.
    const words = ({ id: _id, line: _line, ...rest }: StageQuestion): string => JSON.stringify(rest);
    const [given] = readDecisionRecord(withStageQuestion("", question)).stageQuestions;
    const held = given !== undefined && readDecisionRecord(next).stageQuestions.some((each) => words(each) === words(given));
    return held ? next : withStageQuestion(next, question);
  }, text);
}
```

```aicd
verdict: fixed 8866abe62
answer: The round's comparison is taken: words, stage, grounds, options and default, each as the record writes and reads it. The same question on other line breaks is held, another stage or number is another question, and a question given twice adds one block, each with a case. Q9 and both of its cases are rewritten. `trail/phases/phase-3.md` keeps the old rule as the record of its run.
```

## Confirmations

What matched: whether what worked before still works, but for findings 1 to 3. The order was read with the ruling first (`apps/desktop/src/daemon/chain/step.ts:500`), and so was each reader of it: the skeletons, `chain-turn.ts#stepAct`, the inspection read at the head and the chain command. So were the finishing and the take-back of a kept commit of `form` 1 and of `form` 2 (`apps/desktop/src/daemon/cut-commit.ts`), and the merge pass. A ruling found in the worktree alone is committed and its question is not asked again, and a ruling that a commit holds ends the step, so the step itself does not loop.

What matched: whether the tests protect the change, but for what findings 1 to 3 name. The builder's mutants cover the seams of the order, the record and the kept commit. This round broke the seam that no claim names, the stop a stage hands to its kept commit in place of `then`, at the fix pass and at the inspection, and a case failed on each.

What matched: the items of `## Rule changes` stand in both editions of `docs/aicd.md` and `docs/architecture.md`, and the two editions say one thing.

The choices the phases list were judged as follows. One id may stand on a stage's question and on another block: this holds, since a ruling's opening names a stage's question alone, and a step an earlier build wrote still reads. The rulings that stand are committed before the rest are asked for, and what a judgment of the route owes is written before the ruling: both hold. The commit of questions alone carries the answer's steps and its `.env` decision: this holds. A stage whose answer is refused keeps no question: this holds, since the stage runs again. The rule on the same words is findings 2 and 3.

One subject: `apps/desktop/src/daemon/record-blocks.ts` still holds the grammar of the record blocks, and the change adds one more kind.

One subject: `apps/desktop/test/chain-judgments.test.ts` still holds the chain where its rounds and passes are judged, and the change rewrites what three of its cases expect.

One subject: `apps/desktop/test/chain.test.ts` still holds the order's steps from values, and the change adds the new first step.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line.

## Nits

| What differs | Location |
|---|---|
| Q12 and Q19 name `apps/desktop/test/chain-command-stages.test.ts`; their cases stand in `apps/desktop/test/chain-command-ruling.test.ts`, as the phase records say | `agentory/threads/1798136117-a-stages-questions-outlive-the-daemon/frame/design.md` *User scenarios & acceptance* |
| The *Verified by* cells of phases 2 and 3 name the same file for those cases | `agentory/threads/1798136117-a-stages-questions-outlive-the-daemon/frame/plan.md` *Phases* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The promise with a real agent in the running app, whose row is open | `gaps.md` *Not verified*, row 4 | the orchestrator, before the preflight |

## Probes

`<suite>` is `node scripts/test-in-electron.mjs` in `apps/desktop` of a clone at the target.

| Command | Result |
|---|---|
| `<suite> test/test_tmp_round1.test.ts`, a build that asks one question and leaves no phase record, its account at 95% of the 5-hour limit from then on, with and without an uncommitted `src/draft.ts` | Without the draft, "Start now" answers `done`. With it, "Start now" and a plain start are refused, naming `src/draft.ts`. With the same chain stored as running, the next daemon leaves it `stopped` on the same refusal, with no session started and no ruling recorded |
| the same file, a crafter whose every answer is the same `asks:` block | The sessions were crafter, orchestrator, then crafter five times, until the probe ended the daemon. The chain stood `running`, with one question and one ruling in the record |
| `<suite> test/test_tmp_round1b.test.ts`, two questions at `fix-pass 1` with the same words and other grounds, the first ruled on | At the target, one question and no ruling owed. With the fix of finding 3, two questions and one ruling owed, and the second given again adds none. `test/stage-questions.test.ts` then fails on its Q9 case alone |
| `<suite>` with the fixes of findings 1 and 2, on the first probe and `chain-start-refusal`, `chain-stage-questions`, `chain-judgments` and `build-stages` | 91 cases passed. With the draft, "Start now" answers `done`, and the next daemon starts the chain, which rests on the limit. The loop stops at its second build |
| `agentic mutate apps/desktop/src/daemon/build-stages.ts --replace 'stops: given.fails?.(open, asks) ?? null' 'stops: null'`, on `test/chain-stage-cut.test.ts` | red: the case "gets one ruling on the question it asked, and stops the chain with its own sentence where it left a finding open" |
| `agentic mutate apps/desktop/src/daemon/stage-records.ts --replace 'stops: newest.is === "withheld" ? withheldSays(newest.says ?? "") : null' 'stops: null'`, on `test/chain-inspection-cut.test.ts` | red: the case "stops the chain with the sentence of its `withheld` verdict and lists the inspection as finished" |
