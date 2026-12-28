# Phase 2: 1798364834-a-kept-directory-is-let-go-from-the-window

## What this phase found

### Gaps of the frame filled

- **What the dialog says of an answer that turns over what the merged work was built on.** S9 to S11 say nothing of it. The dialog says before the press that the answer changes nothing that has merged, that what the person wants built needs an issue of its own, and that the settle then removes the directory, so the repository's history alone holds the answer. It does so for every row, since no code can tell such an answer from another. Judged against `frame/design.md` *Scope*, "Out", and H4.
- **An answer is one line of the record.** H4 gives the line and not what becomes of an answer of several lines. Each run of line breaks and other control characters becomes one space, half a character becomes the character that stands for one, and nothing is cut. The dialog says so beside the field (`apps/desktop/src/shared/answer-line.ts`). Judged against `docs/aicd.md` *The record blocks*, where a value is one line.
- **A question whose options set a route or a model takes the person's own words at a settle**, where the form in a work item's view does not. No chain reads that record any more.
- **A person's closing words are no opening of `memo-openings.ts#CLOSURE_OPENINGS`.** `PERSON_CLOSES` stands beside that list, so `closureOpening` reads such a closure as none of a stage's, whatever the person typed.

### What decides whether an answer is offered, and what the act decides by

| Party | Reads | Compares |
|---|---|---|
| "Answer…" on a row | The plan of `settle-removal.ts#planSettle` the settle's dialog was last given | The row's `ends` holds `answer` and the text it asks. It is on where the plan is not blocked and the dialog waits on no answer of the daemon |
| "Send the answer", "Close the row" | The plan the dialog was opened from, or the one read after a refusal | The plan is not blocked, names a branch and holds the row, and the answer chosen has words by `answer-line.ts#answerLine` |
| The act, `kept-row-act.ts#endKeptRow` | `planSettle` again, in the queue of the checkout's changes | Words by the same `answerLine`; blocked, the branch, the commit, then a row whose `ends` names the same row. Last it reads the row in the file it writes, by the functions that gave `ends` |
| The settle | `planSettle` again | The stamp of the plan the person read |

The dialog reads no plan as it opens. So a checkout that moved since is met at the press, which is refused, and the plan is read then.

### Choices taken from `left to the build` rows

- **The dialog of an answer is one of its own** and takes the form of a question from a work item's view, so the carry's dialog stands as it did. A default is chosen as it is there.
- **The order of the presses.** A row has one press, at its end.

### Departures from what phase 1 wrote

- **A record the person changed while a commit's hook ran is no longer put back where the commit is refused.** Phase 1 named it as a limit. `record-in-checkout.ts#commitRecord` puts back only a file that holds what the act wrote. It leaves every other one as it stands, takes the change out of the index and says so, for a press and for the carry of a decision.
- **The act no longer asks which press the row takes.** Each kind of row has one press, so the check held nothing back: its mutant survived, and it is gone.

### What phase 3 stands on

- `kept-row-ends.ts#rowEndNamed` reads a client's row with its answer, and `RowEnd` holds what `withRowEnded`, `rowStands`, `fileOf` and `rowEndedSubject` need. A carry adds a kind of end and not a kind of row.
- A row takes one press today. With a second one, "Answer…" and "Carry to an issue…" stand on one row, and the settle's dialog finds the press the keyboard goes back to by `data-answers` or `data-decision`.
- These sentences say that a carry or the plan's row has no press yet: the rule on the settle from the window in `docs/architecture.md`, with its Korean twin, and the comment of `RowEnds` in `apps/desktop/src/shared/protocol-settle.ts`.

### Limits of what was built

- **Words typed and not sent are lost where the window loads again**, as at the daemon's restart. S12 asks for a close and a refusal alone.
- **The two reads of `commitRecord` around a put-back are two reads.** An edit that lands between the read that finds the act's own text and the write that puts the record back is lost. No lock of the file system closes that.

### Mutations

Each was run in a clone of the branch in the scratch directory, with the test files the branch held at the run. `<scratch>/t.sh` runs `node scripts/test-in-electron.mjs "$@" --bail 1` in the clone's `apps/desktop`. Every mutant below was `seen red`. What survived a first run has a case or a removed line that answers it since: the check of the act named above, the words let go with their row, the settle's presses that are off while an answer waits, and two seams of the window, the refusal of a plan and the draw that closes the dialog with its repository.

A record edited while its commit runs. The first mutant puts the record back whatever stands there, as the code did before this phase, and the second never puts it back:

```
agentic mutate apps/desktop/src/daemon/record-in-checkout.ts --replace 'if (stands === after) put(before);' 'put(before);' --replace 'if (stands === after) put(before);' '' --replace 'edited ? ["reset", "--quiet", "--", literal(path)] : ["add", "--", literal(path)]' '["add", "--", literal(path)]' --replace 'stands !== after && stands !== before' 'stands !== after' --replace 'stands !== after && stands !== before' 'false' --tests '<scratch>/t.sh test/kept-row-act.test.ts test/decision-carry-checkout.test.ts' --out '<scratch>/mutants-record' --timeout 1800
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (55.4s)
```

Which rows of a question, a stage's question and the memo a press ends, and what it writes:

```
agentic mutate apps/desktop/src/daemon/kept-row-ends.ts --replace 'return state.is === "open" ? { row: { is: "question"' 'return true ? { row: { is: "question"' --replace 'return state === "open" ? { row: { is: "memo"' 'return true ? { row: { is: "memo"' --replace 'if (answer !== undefined) throw new Error("A step is marked taken with no answer.");' '' --replace 'if (line === null) throw new Error(NO_ANSWER_SAYS);' 'if (line === null) return { is, id, answer: "" };' --replace 'return is === "memo" ? CLOSING_MEMO_FILE : RECORD_FILE;' 'return RECORD_FILE;' --replace '`${PERSON_CLOSES}${row.answer}`' 'row.answer' --replace 'grounds: stageRulingGrounds(row.id, `the' 'grounds: ((_: number, text: string) => text)(row.id, `the' --replace 'unruledQuestions(record).map(askEnds)' 'record.stageQuestions.map(askEnds)' --tests '<scratch>/t.sh test/kept-row-act.test.ts test/settle.test.ts test/settle-removal.test.ts' --out '<scratch>/mutants-ends' --timeout 1800
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (149.8s)
```

The press on a row:

```
agentic mutate apps/desktop/src/daemon/kept-row-act.ts --replace 'withRowEnded(text, end)' 'withRowEnded(text, end.is === "step" ? end : { ...end, answer: "x" })' --replace 'ends !== undefined && sameRow(ends.row, end)' 'ends !== undefined' --tests '<scratch>/t.sh test/kept-row-act.test.ts' --out '<scratch>/mutants-act2' --timeout 1800
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (33.5s)
```

The answer in the client's message:

```
agentic mutate apps/desktop/src/daemon/daemon-settle.ts --replace 'row: message.row, answer }' 'row: message.row }' --tests '<scratch>/t.sh test/daemon-settle.test.ts' --out '<scratch>/mutants-wire' --timeout 1800
red: the cases failed against the mutation (exit 1) (51.3s)
```

Which question a person's answer rules:

```
agentic mutate apps/desktop/src/daemon/chain/stage-rulings.ts --replace '...questions.filter(({ state }) => state.is === "answered")' '' --replace 'questions.filter(({ state }) => state.is === "answered")' 'questions' --tests '<scratch>/t.sh test/stage-questions.test.ts' --out '<scratch>/mutants-rulings' --timeout 1800
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.4s)
```

The start of a chain over such an answer:

```
agentic mutate apps/desktop/src/daemon/chain-start-refusal.ts --replace 'unruledQuestions({ stageQuestions, decisions, steps, questions })' 'unruledQuestions({ stageQuestions, decisions, steps, questions: [] })' --tests '<scratch>/t.sh test/chain-start-refusal.test.ts' --out '<scratch>/mutants-start' --timeout 1800
red: the cases failed against the mutation (exit 1) (3.7s)
```

The rulings a build is told:

```
agentic mutate apps/desktop/src/daemon/build-stages.ts --replace '...questions.filter(opens).flatMap(' '...([] as typeof questions).flatMap(' --tests '<scratch>/t.sh test/build-stages.test.ts' --out '<scratch>/mutants-build' --timeout 1800
red: the cases failed against the mutation (exit 1) (32.8s)
```

The row of the memo that is closed:

```
agentic mutate apps/desktop/src/daemon/closing-memo.ts --replace 'each.id === id && each.state === "open"' 'each.id === id' --replace 'each.id === id && each.state === "open"' 'each.state === "open"' --tests '<scratch>/t.sh test/closing-memo.test.ts' --out '<scratch>/mutants-memo' --timeout 1800
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.9s)
```

The rows of the settle's reader:

```
agentic mutate apps/desktop/src/daemon/settle.ts --replace 'asks: ${question.asks}`, ends: askEnds(question) }' 'asks: ${question.asks}` }' --replace 'asks: ${question.asks}`, ends });' 'asks: ${question.asks}` });' --replace 'why: openRowSays(row), ends }]' 'why: openRowSays(row) }]' --replace '({ line: null, why: untilMended(why, CLOSING_MEMO_FILE) })' '({ line: null, why })' --replace '...memoRows({ is: "rows", rows: laterPartRows(' '...((_: unknown) => [])({ is: "rows", rows: laterPartRows(' --tests '<scratch>/t.sh test/settle.test.ts test/settle-removal.test.ts' --out '<scratch>/mutants-settle' --timeout 1800
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (49.1s)
```

The rows of a branch's own work, and the memo's of a directory with a part to merge:

```
agentic mutate apps/desktop/src/daemon/settle-removal.ts --replace 'owns === null && ends !== undefined' 'ends !== undefined' --replace '...(memo === null ? [] : memoRows(memo))' '' --tests '<scratch>/t.sh test/settle-removal.test.ts' --out '<scratch>/mutants-removal' --timeout 1800
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (19.9s)
```

The one line of an answer:

```
agentic mutate apps/desktop/src/shared/answer-line.ts --replace '(?:(?!\t)[\p{Cc}\u2028\u2029])+' '[\p{Cc}\u2028\u2029]+' --replace '(?:(?!\t)[\p{Cc}\u2028\u2029])+' '(?:(?!\t)\p{Cc})+' --replace '(?:(?!\t)[\p{Cc}\u2028\u2029])+' '[\r\n\u2028\u2029]+' --replace '    .replace(/\p{Cs}/gu, "\ufffd")
' '' --replace '    .trim();' '    ;' --replace 'line === "" ? null : line' 'line' --tests '<scratch>/t.sh test/answer-line.test.ts' --out '<scratch>/mutants-line' --timeout 1800
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (11.6s)
```

What the dialog shows, and when its button is on:

```
agentic mutate apps/desktop/src/renderer/view/answer-row.ts --replace '!ends.does.includes("answer") || ' '' --replace ' || ends.asks === undefined) return null' ') return null' --replace 'found?.row.is === row.is && found.row.id === row.id' 'found?.row.id === row.id' --replace 'found?.row.is === row.is && found.row.id === row.id' 'found?.row.is === row.is' --replace 'kept.directory === directory' 'true' --replace 'kept === undefined && holds(asked.default)' 'kept === undefined && asked.default !== null' --replace 'kept === undefined && holds(asked.default)' 'holds(asked.default)' --replace 'chosen !== null && holds(chosen.option)' 'chosen !== null' --replace 'answerLine(answer) === null ? null : answer' 'answer' --replace 'planned.blocked === null && planned.branch' 'planned.branch' --replace ' && askedIn(planned, target) !== null;' ';' --replace '!answering && sendsOn(planned, target)' 'sendsOn(planned, target)' --replace 'askedIn(planned, target) === null ? ROW_ENDED_SAYS : changed' 'changed' --tests '<scratch>/t.sh test/view-answer-row.test.ts test/view-settle.test.ts' --out '<scratch>/mutants-viewrow' --timeout 1800
agentic mutate: 13 mutants, 13 red, 0 SURVIVED, 0 with no verdict (18.3s)
```

The press at the end of a row:

```
agentic mutate apps/desktop/src/renderer/view/settle.ts --replace 'answerable(row.ends)?.row ?? null' 'null' --tests '<scratch>/t.sh test/view-settle.test.ts' --out '<scratch>/mutants-viewsettle' --timeout 1800
red: the cases failed against the mutation (exit 1) (2.6s)
```

The dialog itself:

```
agentic mutate apps/desktop/src/renderer/answer-row.ts --replace 'fields: fieldsOf(before, asked), answering: false' 'fields: fieldsOf(undefined, asked), answering: false' --replace '  field.value = state.fields.words;
' '' --replace '    if (event.key === "Enter") event.preventDefault();
' '' --replace 'radio.checked = radio.value === "own";' '' --replace '  if (refusal === null) kept.delete(keyOf(target));
' '' --replace '    planRequest = request();
    send({ type: "planSettle", requestId: planRequest, id: target.repositoryId });
' '' --replace 'refused: refusal, planned: null' 'refused: "", planned: null' --replace '  field.readOnly = !words.takes;
' '' --replace '    radio.disabled = !takes;
' '' --replace '    ends.tell(target, refusal === null' '    if (refusal === null) ends.tell(target, refusal === null' --tests '<scratch>/t.sh test/answer-dialog.test.ts' --out '<scratch>/mutants-dialog' --timeout 1800
agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (200.9s)
```

The settle's dialog under and after it:

```
agentic mutate apps/desktop/src/renderer/settle.ts --replace ' || answersWait(settleRepository);' ';' --replace 'press.dataset.decision === undefined ? !words.marks : settleRequest' 'press.dataset.step !== undefined ? !words.marks : settleRequest' --replace '  returns = "row" in target ? answerKey(target) : carryKey(target);
' '' --replace '  giveBack();
}

/** Asks' '}

/** Asks' --tests '<scratch>/t.sh test/answer-dialog.test.ts test/settle-dialog.test.ts test/carry-dialog.test.ts' --out '<scratch>/mutants-settledialog' --timeout 1800
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (156.0s)
```

What the window hands the dialog:

```
agentic mutate apps/desktop/src/renderer/renderer.ts --replace 'if (!takeSettlePlan(message.requestId, message.plan)) takeAnswerPlan(message.requestId, message.plan);' 'takeSettlePlan(message.requestId, message.plan);' --replace ' || takeAnswered(message.requestId, null)) return;' ') return;' --replace ' || takeAnswered(message.requestId, said)) return;' ') return;' --replace ' || takeAnswerPlan(message.requestId, { refusal: message })' '' --replace '  showAnswerRow();
' '' --replace 'tell: ({ repositoryId }, says, written) => tellEnded(repositoryId, says, written)' 'tell: () => undefined' --tests '<scratch>/t.sh test/answer-dialog.test.ts' --out '<scratch>/mutants-seams' --timeout 1800
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (240.5s)
```

### The runs

On the real path, for "the question is ruled": the case "takes the person's own words for a stage's question" of `apps/desktop/test/answer-dialog.test.ts` answers a stage's question in the built app on a repository git made, and "Settle" then removes the directory. It has no stand-in but the hook that refuses the first press. It is one of the cases of the built-app run below.

`node apps/desktop/scripts/tests-reading.mjs` prints nearly every test file for this phase's paths, since `apps/desktop/src/shared/protocol-settle.ts` and `apps/desktop/src/renderer/index.html` are among them. The phase ran the files it changed and those of the layers `logic` and `process` that name a changed module, with the daemon's files that rule or start a chain, and the rest is the broad gate's row of `gaps.md`. One of those files, `apps/desktop/test/themes.test.ts`, failed on the form's selector, which now names the new dialog too, and passes since.

The built app's files and the screenshots stand at `f3b35fb88`, and so do the phase's changed files of the other layers with the citations and the sizes of files, each with the counts it printed and exit 0:

```
node scripts/test-in-electron.mjs --project app --all
Tests  659 passed | 22 skipped (681)
node scripts/test-in-electron.mjs <25 files>
Tests  469 passed (469)
```

The changed files of the layers `process`, `daemon` and `app` passed once with `OWLERY_TEST_SLOW=1`. The two dialogs' files passed in the clone with each plan, each press on a row and each `done` of the daemon 2 s late. The typecheck and `node scripts/documents-check.mjs` passed.

The shots of the settle's dialog and of the new dialog are the ones in `screenshots/`. No sentence this phase changed stands in the shots of the merged work item's view, so those stay as phase 1 took them.

Cases that drive another program:

- `apps/desktop/test/answer-dialog.test.ts` "takes the person's own words for a stage's question": the presses at lines 119 and 120 stand on the row's press on, shown reached by the wait at line 118; the reads at lines 122 to 126 and what is typed after them on the dialog open, at line 121; the read at line 134 on the commit's hook running, at line 133; the reads at lines 137 and 138 and the press at line 141 on the refusal with the plan read again, at line 136; the read at line 144 and the press at line 145 on the settle's dialog with the plan that removes the directory, at line 142; the reads at line 148 on the plan after the settle, at line 147
- `apps/desktop/test/answer-dialog.test.ts` "keeps the words past a close": each opening through the helper at line 74, which waits for the row's press on and then for the dialog; the opening again on the settle's dialog with its plan read, at line 160; the reads at line 168 on the refusal with the plan read again, at line 167; the closes at lines 174 and 186 on the commit's hook running, at lines 173 and 185; the read of the presses that are off at line 176 on the plan read while the commit runs, at line 175; the opening at line 179 on the refusal in the settle's dialog, at line 178, and its press on again, in the helper; the reads at line 190 on the plan that removes the directory, at line 189
- `apps/desktop/test/answer-dialog.test.ts` "closes a memo's row for a later part": the reads at line 207 on the row said to be ended, at line 206; the commit that opens the row again on the plan that keeps nothing, at line 209; the reads at line 220 on the settle's dialog that says the row is closed, at line 219; the read at line 228 on the dialog opened on the plan read since, through the helper at line 74
- `apps/desktop/test/answer-dialog.test.ts` "says why the plan it reads again after a refusal was not given": the read at line 248 on the plan's refusal, at line 247; the removal of the repository on the other client's `ready`, at line 255; the end on both dialogs closed, at line 257
- `apps/desktop/test/kept-row-act.test.ts` "leaves the record as the person left it": the edit at line 295 stands on the commit's hook running, shown reached by the wait at line 292; the reads at lines 298 and 299 on the act's promise, at line 297
- `apps/desktop/test/kept-row-act.test.ts` "says nothing of an edit where the person put the record back": the write at line 307 on the hook running, at line 306; the reads at line 310 on the act's promise, at line 309
- `apps/desktop/test/settle-dialog.test.ts` "opens from Settle the records…": the read of the presses that are off at line 131 on the settle's hook running, at line 129; the read that they are on at line 138 on the plan read again, at line 137
- `apps/desktop/test/settle-dialog.test.ts` "marks each step taken": the read of the presses that are off at line 173 on the mark's hook running, at line 172
- `apps/desktop/test/carry-dialog.test.ts` "opens from the row of a reversed decision alone": the read of the rows on the plan with each directory, waited for by `keeps` in the line before it. The press each case of the file sends goes through the changed selector of the carry's press, behind the waits the cases had
- `apps/desktop/test/screenshots-settle.ts`, a helper: the press of "Answer…" at line 83 stands on the plan drawn with "Settle" on, at line 70; what is typed on the dialog open, at line 84; the shot on the button that sends on, at line 89; the leave on the settle's dialog open again, at line 102
- none in `apps/desktop/test/daemon-settle.test.ts`: messages the handler refuses, each waited for by its own answer; `apps/desktop/test/daemon-release-settle.test.ts`, `apps/desktop/test/daemon-release-settle-judgment.test.ts`: the text of a pull request the cases read already, behind the waits they had; `apps/desktop/test/settle.test.ts`, `apps/desktop/test/settle-removal.test.ts`, `apps/desktop/test/build-stages.test.ts`: git run to its end by the case or by the function it calls; `apps/desktop/test/answer-line.test.ts`, `apps/desktop/test/view-answer-row.test.ts`, `apps/desktop/test/view-settle.test.ts`, `apps/desktop/test/view-questions.test.ts`, `apps/desktop/test/stage-questions.test.ts`, `apps/desktop/test/chain-prompts.test.ts`, `apps/desktop/test/chain-start-refusal.test.ts`, `apps/desktop/test/closing-memo.test.ts`, `apps/desktop/test/memo-openings.test.ts`, `apps/desktop/test/part-records.ts`, `apps/desktop/test/role-bundle-frame.test.ts`, `apps/desktop/test/screenshot-command.test.ts`, `apps/desktop/test/themes.test.ts`, `apps/desktop/test/screenshots.ts`: values and files of the tree; `apps/desktop/test/chain-stage-questions.test.ts`: one sentence a case reads of a session's prompt, behind the wait it had
