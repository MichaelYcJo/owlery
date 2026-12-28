# Review round 7: 1798312224-work-merged-by-hand-reads-as-it-is

```aicd
target: 8f4a20a1392ac397d64dc2178f1cef2f91734f2a, fixes 2ab14bcfd13b9ea67cc399996d5f0f0b00b66270..8f4a20a1392ac397d64dc2178f1cef2f91734f2a
```

A verifying round over what answers the inspection's draft: `be468b2df..ac9d36b88`, and the merge `8f4a20a13` of the base, which had no conflict.

## Findings

### 1. A question that a later inspection in a pane answered is still told as a step, since that inspection takes the number of the refused run

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain/inspector-ruling.ts:64`, `apps/desktop/test/unruled-questions.test.ts`
evidence: executed probe T2 of `## Probes`; read `apps/desktop/src/daemon/chain-command-stages.ts:766`, `apps/desktop/src/daemon/stage-records.ts:392`
```

Why it matters: `docs/architecture.md`, the rule that opens "A question of a stage that nothing ruled on", counts an inspector's question only "where that verdict is the newest of the inspection". `askedBefore` tells a later verdict by the count of verdicts alone, `verdicts.length > run`. A run's number comes from the inspection the head holds, and no commit holds the refused run. So the next run takes the same number.

How one comes to it: a hook refuses the commit of an `undecided` verdict and the chain stops. The person goes on in a pane, whose chain command writes run 1 anew over the loose file, `cleared`, and commits it. It does not touch the daemon's kept file. The person merges by hand. Owlery then says "1 step for you" for the question that inspection settled, says that the inspector asked it in place of a verdict in `inspection.md`, which reads `cleared`, and commits that step to the branch (T2).

The case "is a step after those of the stages' questions" holds the defect: it keeps run 1 beside a standing inspection whose own run 1 is `cleared` and expects the step. A kept run always has a higher number than what stood when it was made, so the case takes run 2 below. With the mend, the three files of #2013 and the probe pass, and without it the new row is red.

```ts
/** Whether the inspection holds another verdict in the place of the one that asked the question, or one after it, so the question no longer waits for an answer. A run that comes after a refused commit takes the refused run's number, since no commit holds that run. */
export function askedBefore(inspection: string, { run, question }: InspectorQuestion): boolean {
  const { verdicts, refusals } = readInspection(inspection);
  const same = verdicts[run - 1];
  return verdicts.length > run || (refusals.length === 0 && same !== undefined && !(same.is === "undecided" && same.says === question));
}

// unruled-questions.test.ts, "is a step after those of the stages' questions, …":
    writeKept(w.base, 1, keptInspection(inspection("cleared", `undecided question: ${DOT}`)));

// unruled-questions.test.ts, a row more of "of a kept commit is shown no more once %s, …":
    ["a run that took its number, since no commit held the refused one, gave another verdict", "", inspection("cleared")],

// The comments of `CutStageFilesSubject.keptOf` ("holds a later verdict") and of
// `UnruledQuestionsSubject.shown` ("unless that one took a verdict since") stay true.
```

```aicd
verdict: fixed e96539ee7
answer: By the record's mend: the function, the new row and the corrected case. The new row is red on the code before it. The nit on `phase-3.md` is taken too.
```

## Confirmations

What matched: the inspection's draft is answered. The question of an `undecided` verdict becomes one step, from the commit the daemon keeps and from an inspection that was committed. The kept file stays while a hook refuses the step's commit and goes once the head's record holds the step, the ruling or the mark. `changelog.md` no longer counts a question of the batch among those that become a step, and says where it stays.

What matched: the step is told once. It is found again by its run and its words, and a round trip over 16 questions with tabs, colour codes, control characters, wide spaces and 10,000 characters finds it each time, left and taken (T1). The kept text and the inspection that stands give one question, never two, since the kept one goes first.

What matched: a question the orchestrator ruled on before the merge gives no step and no commit, and the kept file goes (T4).

What matched: a merge Owlery asks for is as before. In `cut-stage-files.ts#tells`, the look at the question, the removal and the other subject stand behind `also`, which `beforeMerge` does not give, and `owes` and `beforeMerge` are unchanged.

What matched: the first start of this build. A merged work item whose newest verdict is `undecided` with no ruling gets its step, in one commit where it stands and shown alone where it is archived. `changelog.md` says so. No inspection in this repository's own records holds an `undecided` verdict.

What matched: the table of `trail/phases/phase-3.md`, each row against the code. The stages given a `keep` are the frame and its later folds, the build, the round, the three crafter's passes, the pass on a merge and the inspection (`daemon-chain-run.ts:502`, `:591`, `:612`, `:639`, `:659`, `:697`, `:897`, `:985`, `daemon-merge-pass.ts:140`). The route, a weighing, a settlement and a ruling are given none. `recordFailed` keeps what a failed stage left, but at the usage limit. Of the texts kept, `inspection.md` alone can hold a question that no block holds. One row's words are a nit.

What matched: both rows of *Cases left out* that the builder decided are outside the issue's words, as I read the issue and its comment. The comment asks that a question a kept commit holds is not lost with no word. The step keeps it with the person whether or not a settle asks it too. The reason of a `withheld` verdict, a finding and a phase's record ask nothing.

What matched: the merge of the base touches no file of this work's code. Both of its texts stand in `docs/architecture.md` and its Korean edition.

`case-candidates.mjs --new` printed no line, so there is none to judge.

Cases that drive another program: none in `apps/desktop/test/daemon-unruled-questions.test.ts`: the daemon in the case's own process, each request awaited, each commit and the kept file's removal read behind a wait for it; `apps/desktop/test/cut-stage-files.test.ts`: the act awaited over git; `apps/desktop/test/unruled-questions.test.ts`, `apps/desktop/test/view-decisions.test.ts`: functions called with values

One subject: `apps/desktop/src/daemon/daemon-word.ts`, `apps/desktop/test/chain-prompts.test.ts` and `apps/desktop/test/daemon-prerequisites.test.ts` stand as rounds 5 and 6 judged them. This range adds no line to them.

## Nits

| What differs | Location |
|---|---|
| "The questions before it went to the person as heavy decisions": the orchestrator rules on the questions up to the ceiling itself, and only the ruling on the next one may carry it to the person (`daemon-ruling.ts#runRuling`). True is: "The orchestrator ruled on the questions before it, or carried one to the person as a heavy decision." | `agentory/threads/1798312224-work-merged-by-hand-reads-as-it-is/trail/phases/phase-3.md` *Where each text of a stage stands, and whether a merge by hand keeps its question in sight* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite and the lint over the merged tree | the branch's head | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `test_tmp_probe7.test.ts` T1: 17 questions through `inspectorQuestion`, the step and its mark | 16 told once and ended by the mark; 1, which opens with a wide space, the reader of a verdict refuses |
| T2, the daemon's own chain with a hook that refuses: run 1 `cleared`, written and committed by the probe in the pane's place, then merged by hand | the step is shown and committed. With the mend: no step, no commit, the kept file gone |
| T3: every commit refused, the step marked taken, then `decisions.md` alone put back while `inspection.md` stays loose | the step is asked again, from the loose inspection; with both put back it is not |
| T4: the inspection and the ruling on it committed, then merged by hand | no step, no commit |
| The mend with `unruled-questions.test.ts`, `cut-stage-files.test.ts` and `daemon-unruled-questions.test.ts` | 1 red, the case the finding names; with that case as written above, `unruled-questions.test.ts` passes, and its new row is red on the code as it stands |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | the three files of the `One subject:` line |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | nothing printed, exit 0 |
