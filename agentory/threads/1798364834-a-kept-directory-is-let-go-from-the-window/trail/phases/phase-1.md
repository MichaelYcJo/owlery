# Phase 1: 1798364834-a-kept-directory-is-let-go-from-the-window

## What this phase found

### Departures from the frame, and gaps filled

- **A press carries the plan's branch beside its commit.** H2 gave the commit alone. A checkout switched to another branch that stands at the same commit would have taken the commit there, while the dialog named the first branch. H2 and S3 of `frame/design.md` are mended. Judged against S3, "a checkout that moved since the plan was read".
- **`docs/aicd.md` *The record blocks* said who writes `taken`, and the frame's search does not find that sentence.** It is rewritten in both languages, and R1 has a row for it.
- **A link in a record's place and a record git could not read have words of their own**, "the directory goes at a settle that reads what is named here", since git can fail once and read the same commit later. S6 of `frame/design.md` says so. Judged against S6, which has the words say what ends the row.
- **The close of a release and the settle's own refusal keep the short reason of a branch's own work** (`settle-removal.ts#UnsettledDirectory`). The longer words stand in the rows of the plan, and so in the dialog, the settle command, the pull request of a settle and the sentence of a release that starts no settle.
- **The sentence of S7 beside an answer names no press yet.** It says that "Settle the records…" lists what keeps the directory, since phase 1 ends no question there.

### What decides whether "Mark taken" is there, and what the act and the settle decide by

| Party | Reads | Compares |
|---|---|---|
| The press in the dialog | The plan of `settle-removal.ts#planSettle` it was last given | It stands on a row whose `ends` names a step with `take`. It is on where the plan is not blocked and the dialog waits on no answer |
| The act, `kept-row-act.ts#endKeptRow` | `planSettle` again, in the queue of the checkout's changes | Blocked, the branch, the commit, then the same `ends` on the same row. Last it reads the step in the file it writes, by the same `kept-row-ends.ts#stepEnds` |
| The settle, `settle-removal.ts#settleRecords` | `planSettle` again | The stamp of the plan the person read |

### Choices taken from `left to the build` rows

- **Words, and where they stand.** The press stands at the end of its row, as the carry's does. What was made is said in `#settle-made` and a refusal in `#settle-error`, or in the status line where the dialog closed first.
- **What `record-in-checkout.ts` took.** `recordIn`, `recordAt`, `recordDiffers`, `knowsIdentity`, `changedInCheckout` and `commitRecord` are there. What compares a carry's draft with the checkout stays in `decision-carry-checkout.ts`.

### What phases 2 and 3 stand on

- `kept-row-ends.ts` holds one function for each question a later kind has to answer: `stepEnds` gives `RowEnds`, `rowNamed` reads a client's row, `rowStands` asks the text, `withRowEnded` writes it, and `rowEndedSubject` names the commit. `rowNamed` refuses each kind but `step`.
- `daemon-settle.ts#endSettleRow` refuses an `answer` until a kind takes one.
- `settle.ts` leaves `ends` out of an open question, a stage's question and an open row of the memo, and `settle-removal.ts` out of the plan's row. Neither adds words of what ends them.
- `settle-removal.ts` takes `ends` off every row of a branch's own work, whichever kind it is.
- `release-settle.ts#endsRowsSays` is written under a settle's kept directories where `kept-row-ends.ts#endedByPress` finds one row with `ends` or `decision`, so a new kind needs nothing there.
- These sentences say that a question, a row of the memo and the plan have no press yet, and the phase that gives one rewrites them: the rule on the settle from the window in `docs/architecture.md`, the row of the settle's dialog in `docs/design.md`, their Korean twins, and `ANSWER_AFTER_MERGE_SAYS` in `apps/desktop/src/renderer/view/questions.ts`.

### Limits of what was built

- A person's edit of the record made while the commit's hook runs is lost where the commit is refused, since the record is put back as it stood before the press. The carry of a decision did so before this work.
- A press on a plan that moved writes nothing, and the person presses again on the plan read since. So of two steps marked from two windows at once, one is marked.

### Mutations

Each was run in a clone of the branch at `6934b4911` with the test files as `0434aeae2` holds them. `<scratch>/t.sh` runs `node scripts/test-in-electron.mjs "$@" --bail 1` in the clone's `apps/desktop`.

Every mutant was `seen red`.

What the press refuses, and the signal of the daemon's close:

```
agentic mutate apps/desktop/src/daemon/kept-row-act.ts --replace 'if (plan.blocked !== null) throw new Error(plan.blocked);' '' --replace 'plan.branch !== branch || ' '' --replace ' || plan.commit !== commit' '' --replace 'sameRow(ends.row, named) && ' '' --replace 'ends !== undefined && sameRow(ends.row, named) && ends.does.includes("take")' 'ends?.does.includes("take") !== false' --replace 'if (!known) throw new Error(NO_IDENTITY_SAYS);' '' --replace 'trailer: SETTLE_TRAILER }, bounds)' 'trailer: SETTLE_TRAILER })' --tests '<scratch>/t.sh test/kept-row-act.test.ts' --out '<scratch>/mutants-act' --timeout 1800
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (107.5s)
```

Which row a press ends, the row a message names, and which rows the sentence of a pull request is said for:

```
agentic mutate apps/desktop/src/daemon/kept-row-ends.ts --replace 'step.state === "left" && filesIssue(step)' 'step.state === "left"' --replace 'return one.is === other.is && ("id" in one ? one.id : null) === ("id" in other ? other.id : null);' 'return one.is === other.is;' --replace 'is !== "step" || typeof id' 'typeof id' --replace 'if (!rowStands(text, row)) throw new Error(ROW_DIFFERS_SAYS);' '' --replace 'ends !== undefined || decision !== undefined' 'ends !== undefined' --replace 'ends !== undefined || decision !== undefined' 'decision !== undefined' --tests '<scratch>/t.sh test/kept-row-act.test.ts test/settle-removal.test.ts test/release-settle.test.ts test/daemon-settle.test.ts' --out '<scratch>/mutants-ends' --timeout 1800
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (412.2s)
```

The commit of one record and what puts it back:

```
agentic mutate apps/desktop/src/daemon/record-in-checkout.ts --replace 'if (!holds(await recordAt(folder, "HEAD", path))) throw new Error(NOT_COMMITTED_SAYS);' '' --replace '      put(before);
' '' --replace '    chmodSync(file, mode);
' '' --replace '      await git(folder, ["add", "--", literal(path)]);
' '' --replace 'if (!isUtf8(readFileSync(file)))' 'if (false)' --replace 'return status.stdout !== "";' 'return false;' --replace ').code !== 0) return false;' ').code !== 0) return true;' --tests '<scratch>/t.sh test/decision-carry-checkout.test.ts test/kept-row-act.test.ts' --out '<scratch>/mutants-record' --timeout 1800
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (118.0s)
```

The rows of a branch's own work, of a link and of an unread memo:

```
agentic mutate apps/desktop/src/daemon/settle-removal.ts --replace 'owns === null ? rows : rows.map(({ ends: _, ...row }) => row)' rows --replace 'untilMerged(ownWork(owns).why, owns.name)' 'ownWork(owns).why' --replace 'untilRead(unread)' unread --replace 'memoUnread ? untilMended(why, CLOSING_MEMO_FILE) : why' why --replace 'memoUnread ? untilMended(why, CLOSING_MEMO_FILE) : why' 'untilMended(why, CLOSING_MEMO_FILE)' --tests '<scratch>/t.sh test/settle-removal.test.ts test/kept-row-act.test.ts' --out '<scratch>/mutants-removal' --timeout 1800
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (60.4s)
```

The row of a step and of a refused block:

```
agentic mutate apps/desktop/src/daemon/settle.ts --replace 'why: untilMended(`the reader refuses the line: ${refusal.why}`, RECORD_FILE)' 'why: `the reader refuses the line: ${refusal.why}`' --replace 'posts: untilMended("the reader refuses the line", RECORD_FILE)' 'posts: "the reader refuses the line"' --replace ' ends, posts: says }' ' posts: says }' --tests '<scratch>/t.sh test/settle.test.ts' --out '<scratch>/mutants-settle' --timeout 1800
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (194.7s)
```

The pull request of a settle the daemon starts:

```
agentic mutate apps/desktop/src/daemon/release-settle.ts --replace 'if (keeps.some(({ rows }) => rows.some(endedByPress))) ' '' --replace 'if (keeps.some(({ rows }) => rows.some(endedByPress))) lines.push("", endsRowsSays(branch));' '' --tests '<scratch>/t.sh test/release-settle.test.ts test/settle-removal.test.ts' --out '<scratch>/mutants-body' --timeout 1800
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (168.1s)
```

The queue, the bounds and the malformed messages:

```
agentic mutate apps/desktop/src/daemon/daemon-settle.ts --replace 'void this.uses.queueChange({ repository: message.id }, end);' 'void end();' --replace 'row: message.row }, this.uses.commitBounds())' 'row: message.row })' --replace 'if (answer !== undefined) throw new Error("a step is marked taken with no answer");' '' --replace 'typeof directory !== "string" || typeof branch' 'typeof branch' --tests '<scratch>/t.sh test/daemon-settle.test.ts test/changes-named.test.ts' --out '<scratch>/mutants-handler' --timeout 1800
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (1763.2s)
```

The press in the dialog and when it is on:

```
agentic mutate apps/desktop/src/renderer/view/settle.ts --replace 'row.ends?.row.is === "step" && row.ends.does.includes("take")' 'row.ends?.row.is === "step"' --replace 'planned.blocked === null && !awaiting' 'planned.blocked === null' --replace 'planned.blocked === null && !awaiting' '!awaiting' --replace 'enabled: marks && planned.removes.length > 0' 'enabled: marks' --replace 'recordsOf(repository)?.root != null' true --tests '<scratch>/t.sh test/view-settle.test.ts' --out '<scratch>/mutants-viewsettle' --timeout 1800
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (23.7s)
```

The sentence beside a step:

```
agentic mutate apps/desktop/src/renderer/view/decisions.ts --replace 'settles && files && mergedWorkItem(workItem)' 'files && mergedWorkItem(workItem)' --replace 'settles && files && mergedWorkItem(workItem)' 'settles && files' --replace 'step.id === stepId && step.state === "left" && filesIssue(step)' 'step.id === stepId && filesIssue(step)' --replace 'step.id === stepId && step.state === "left" && filesIssue(step)' 'step.id === stepId && step.state === "left"' --tests '<scratch>/t.sh test/view-decisions.test.ts' --out '<scratch>/mutants-viewdecisions' --timeout 1800
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (9.3s)
```

The sentence beside an answer:

```
agentic mutate apps/desktop/src/renderer/view/questions.ts --replace 'settles && mergedWorkItem(workItem) && parkedWith(workItem) !== null' 'mergedWorkItem(workItem) && parkedWith(workItem) !== null' --replace 'settles && mergedWorkItem(workItem) && parkedWith(workItem) !== null' 'settles && parkedWith(workItem) !== null' --replace 'settles && mergedWorkItem(workItem) && parkedWith(workItem) !== null' 'settles && mergedWorkItem(workItem)' --tests '<scratch>/t.sh test/view-questions.test.ts' --out '<scratch>/mutants-viewquestions' --timeout 1800
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (7.8s)
```

The wait of the dialog on a mark, and the plan read again after it:

```
agentic mutate apps/desktop/src/renderer/settle.ts --replace 'settleRequest !== undefined || marks() : !words.marks' 'settleRequest !== undefined : !words.marks' --replace 'planRequest !== undefined || settleRequest !== undefined || marks();' 'planRequest !== undefined || settleRequest !== undefined;' --replace '  if (done) made = says;
  else refused = says;
  askSettlePlan();' '  if (done) made = says;
  else refused = says;' --tests '<scratch>/t.sh test/settle-dialog.test.ts test/carry-dialog.test.ts' --out '<scratch>/mutants-dialog' --timeout 1800
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (331.1s)
```

The sentence drawn in the view and not in the preview:

```
agentic mutate apps/desktop/src/renderer/shared.ts --replace 'if (merged !== "") element.append(part("merged", merged));' '' --replace 'const merged = take === undefined ? "" : takenAfterMergeSays' 'const merged = takenAfterMergeSays' --tests '<scratch>/t.sh test/late-reversal-carry.test.ts -t #2023' --out '<scratch>/mutants-shared' --timeout 1800
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (222.1s)
```

The sentence drawn above the answers' press:

```
agentic mutate apps/desktop/src/renderer/column.ts --replace '  questionsMerged.textContent = answerAfterMergeSays(workItem, offersSettle(held.repositories.find(({ id }) => id === workItem.repoId)));
' '' --tests '<scratch>/t.sh test/late-reversal-carry.test.ts -t #2023' --out '<scratch>/mutants-column' --timeout 1800
red: the cases failed against the mutation (exit 1) (18.0s)
```

### The runs

`node apps/desktop/scripts/tests-reading.mjs` prints 366 test files for this phase's paths, since nearly every test file reads `apps/desktop/src/shared/protocol.ts`, the table of the handlers or `apps/desktop/src/renderer/index.html`. The phase ran the files it changed and those that name a changed module, field or sentence, or count the calls of git, and the rest is the broad gate's row of `gaps.md`.

Each stands at `7e1af9859`, the merge of the base, in `apps/desktop`. The files of the layers `process`, `daemon` and `pty`, then those of `logic` with the citations, then the built app's, each with the counts it printed and exit 0:

```
node scripts/test-in-electron.mjs <41 files>
Tests  599 passed (599)
node scripts/test-in-electron.mjs <20 files>
Tests  380 passed (380)
node scripts/test-in-electron.mjs --project app --all
Tests  655 passed | 22 skipped (677)
```

The typecheck and `node scripts/documents-check.mjs` passed at the same commit. The screenshot run passed there too, and its shots of the settle's dialog and of a merged work item's view are the ones in `screenshots/`.

Cases that drive another program:

- `apps/desktop/test/kept-row-act.test.ts` "puts the record back, its permissions among it, and says why": the read of the blocked plan and the end of the commit at lines 196 and 197 stand on the commit's hook running, shown reached by the wait for the process number it writes at line 194; the reads after each on the act's promise, which rejects at lines 183 and 198
- `apps/desktop/test/daemon-settle.test.ts` "marks a step taken at a client's press": the second window's press stands on the first press's hook running, shown reached by the wait for its process number; the read that it is unanswered on two plans the same client asked after it, each waited for; the reads of the commits on the first press's `done` and the second's `error`
- `apps/desktop/test/daemon-settle.test.ts` "ends the commit of a press on a kept directory's row where the daemon closes": the close at line 190 stands on the hook running, shown reached by the wait at line 189; the reads at line 191 on the close, whose promise line 190 waits for
- `apps/desktop/test/settle-dialog.test.ts` "marks each step taken from the row that keeps its directory": each press stands on the plan drawn with its button on, shown reached by the waits at lines 163, 176 and 193; the read of the presses that are off at line 172 on the mark's commit running, shown reached by the hook's mark at line 171; the close at line 184 on the same at line 183; the reads of the record and the repository on the plan read again at lines 176 and 195, and on the status line at line 189
- `apps/desktop/test/carry-dialog.test.ts` "sends the mark of a step with the plan the person saw": the press held at line 327 stands on the button on while the carry waits, shown reached by the wait at line 324; the reads at lines 330 and 331 on the carry's answer in the page, shown reached by the count at line 329; the reads after the button is let go on the refusal with the plan read again, at line 333, and on the plan without the directory, at line 338
- `apps/desktop/test/late-reversal-carry.test.ts` "says in the view of a merged work item": the reads at lines 281 and 282 stand on the view drawn with two steps and its question, shown reached by the wait at line 280; the read at line 285 on the preview's two steps, at line 284
- `apps/desktop/test/screenshots-settle.ts`, a helper: the shot of the dialog stands on the plan drawn with its three directories and "Settle" on, shown reached by the wait at line 68
- none in `apps/desktop/test/settle.test.ts`, `apps/desktop/test/settle-removal.test.ts`, `apps/desktop/test/decision-carry-checkout.test.ts`: git run to its end by the case or by the function it calls; `apps/desktop/test/release-settle.test.ts`, `apps/desktop/test/view-settle.test.ts`, `apps/desktop/test/view-decisions.test.ts`, `apps/desktop/test/view-questions.test.ts`, `apps/desktop/test/screenshots-scene.ts`: values; `apps/desktop/test/changes-named.test.ts`: a stand-in for the queue in the case's own process; `apps/desktop/test/daemon-release-settle.test.ts`: two sentences its cases read, behind the waits they had; `apps/desktop/test/screenshots-app.ts`: the text of one record of the scene, written before the app starts
