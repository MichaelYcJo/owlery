# Phase 3: 1798364834-a-kept-directory-is-let-go-from-the-window

## What this phase found

### Gaps of the frame filled

- **A carry of a row carries the draft's branch beside its commit.** H3 gives `row` in the place of `decision` and says nothing of the branch. The dialog names the branch the commit lands on, so a checkout switched since to another branch at the same commit is refused, as a press on a row is (`kept-row-act.ts#ROW_MOVED_SAYS`). A carry of a row whose message names no branch is refused too. Judged against S3 and against H2 as phase 1 mended it.
- **What tells a second press that an issue stands.** The record does not: after a commit that was refused it stands as the commit before held it. The window tells. It keeps the number of the issue in the field with the sentence that names it, for the row it was opened for, so the next press carries to that number. A carry of the same row that waited behind the first in the daemon's queue opens nothing and is told the number, which its window keeps too. The daemon keeps nothing between the issue and the commit. *Limits* below says where nothing tells. Judged against S15 and the rule on the carry in `docs/architecture.md`.
- **What stands in an issue that exists.** Owlery adds nothing to it, so the dialog of a row does not say that the issue holds the row. It says that the issue's own text and the repository's history are then what holds it.
- **How a plan's row that ends before its Status cell is written.** `plan-parts.ts` reads such a row as an open phase. `withPhasesDeferred` gives it the cells up to that one. Every other cell, line and line end stays as it stood. Judged against H4.
- **The rule on the settle in `docs/architecture.md` said that no row of a branch's own work offers a press.** A reversed decision's row there offers its carry, as before this work (`settle-removal.ts#readRemoval`), and the rule says so now.

### Departures from the frame

- **`decision-carry-checkout.ts` keeps its opening words**, which R3 marks `rewritten`. The check and the commit of a row's carry stand in `kept-row-act.ts`, beside the mark and the answer, since they decide by the settle's plan. So that module still holds the carry of a reversed decision alone, and the words are true.
- **`carry-place.ts`, `decision-carry.ts` and `daemon-wiring-work-items.ts` are changed, which R3 marks `stands`.** The first refuses a row's carry that names a work item, and its comment says that a row is carried in the main checkout. The other two name the row's carry in a comment.

### What decides whether a carry is offered, and what the act decides by

| Party | Reads | Compares |
|---|---|---|
| "Carry to an issue…" on a row that is no decision | The plan of `settle-removal.ts#planSettle` the settle's dialog was last given | The row's `ends` names a row that is no step, and holds `carry`. It is on where the plan is not blocked and the dialog waits on no answer, as "Mark taken" and "Answer…" are |
| "Open the issue and carry", "Carry to this issue" | The draft, `kept-row-act.ts#readRowDraft`, asked as the dialog opens | The draft is not blocked, and a title or an issue's number stands in the fields |
| The draft, `readRowDraft` | `planSettle` again | `kept-row-act.ts#whyNot`: blocked, no identity. Then whether the file in the checkout takes the change. A row that keeps the directory no longer has no draft |
| The act before GitHub is reached, `checkRowCarry` | `planSettle` again, in the queue of the checkout's changes, twice: before the repository is read and after it | The same `whyNot`, with the branch and the commit of the draft, then the same read of the file |
| The act after the issue stands, `writeRowCarried` | The same read a third time | The same. Then `commitRecord` reads the row in the file it writes, by the functions that gave `ends` |
| The settle | `planSettle` again | The stamp of the plan the person read |

The mark, the answer and the carry of a row share `readRow` and `whyNot`. `readRow` asks git for the identity first and for the plan last, so the plan is the last read before the write.

### Choices taken from `left to the build` rows

- **The order of the presses.** "Answer…" stands before "Carry to an issue…". The carry stands last on each row that has it.
- **A view of the screenshots for the carry of open phases**, `carry-phases`, since its sentence under the heading is the longest.

### Limits of what was built

- **Nothing tells of an issue that was opened for a row whose commit was refused, once the window has loaded again**, and no other window knows of it but one whose carry was waiting behind. A press there opens a second issue. A decision's carry has the same limit.
- **The carry of a reversed decision does not compare the branch.** A checkout switched to another branch at the draft's commit takes that commit, and the dialog of a decision names no branch. This work leaves it as it was.
- **Two rows that go to one new issue need the number typed for the second.** The dialog does not offer the first one's number.

### Mutations

Each was run in a clone of the branch in the scratch directory. `<scratch>/t.sh` runs `node scripts/test-in-electron.mjs "$@" --bail 1` in the clone's `apps/desktop`.

The plan's rows, and what a carry writes in them:

```
agentic mutate apps/desktop/src/daemon/plan-parts.ts --replace 'start: cell.start + indent, end: cell.end + indent' 'start: cell.start, end: cell.end' --replace 'status + Math.max(0, cells.length - head.length);' 'status;' --replace '"  |".repeat(row.lacks)' '""' --replace '/(?<!\\)\|$/u.test(cells) ? "" : " |"' '""' --replace 'flatMap((head) => [head, head + 1, ...' 'flatMap((head) => [...' --replace 'phases.some(({ status }) => status !== "") ? ' 'true ? ' --replace 'const rows = new Map(openRows(plan)' 'const rows = new Map(phaseRows(plan)' --tests '<scratch>/t.sh test/plan-parts.test.ts' --out <scratch>/mutants-plan --timeout 1800
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (17.7s)
```

The draft of a row's issue:

```
agentic mutate apps/desktop/src/daemon/kept-row-draft.ts --replace 'asCode(cutTo(named, TITLE_CHARS))' 'cutTo(named, TITLE_CHARS)' --replace 'fenced(held, "text")' held --replace '...part("Who can answer it", held.answerer)' '' --replace '...part("Its grounds", held.grounds)' '' --replace '(row.is === "ask" ? record.stageQuestions : record.questions)' record.questions --replace 'if (phases.length === 0) throw gone();' '' --tests '<scratch>/t.sh test/kept-row-draft.test.ts' --out <scratch>/mutants-draft --timeout 1800
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (16.2s)
```

Which rows a carry ends, and what it writes:

```
agentic mutate apps/desktop/src/daemon/kept-row-ends.ts --replace '{ row: { is: "question", id }, does: ["answer", "carry"]' '{ row: { is: "question", id }, does: ["answer"]' --replace '{ row: { is: "ask", id }, does: ["answer", "carry"]' '{ row: { is: "ask", id }, does: ["answer"]' --replace '{ row: { is: "memo", id }, does: ["answer", "carry"]' '{ row: { is: "memo", id }, does: ["answer"]' --replace 'openPhases(plan).length > 0 ? { row' 'true ? { row' --replace '"issue" in row ? carriedTo(row.issue) : `${PERSON_CLOSES}' '"issue" in row ? `${PERSON_CLOSES}${carriedTo(row.issue)}` : `${PERSON_CLOSES}' --replace '"issue" in row ? "carried it to an issue" : "answered it"' '"answered it"' --replace 'is === "plan" ? PLAN_PATH : is === "memo"' 'is === "memo"' --replace 'if ("issue" in row) return `chore: carry ${what} to #${String(row.issue)}`;' '' --tests '<scratch>/t.sh test/kept-row-act.test.ts test/settle.test.ts test/settle-removal.test.ts' --out <scratch>/mutants-ends --timeout 1800
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (127.7s)
```

The row a carry's message names:

```
agentic mutate apps/desktop/src/daemon/kept-row-ends.ts --replace 'if ((is === "question" || is === "ask" || is === "memo") && id !== null) return { is, id };' 'if (id !== null) return { is: "question", id };' --tests '<scratch>/t.sh test/daemon-carry.test.ts' --out <scratch>/mutants-names --timeout 1800
red: the cases failed against the mutation (exit 1) (76.7s)
```

What ends the row of a plan, in the settle's reader:

```
agentic mutate apps/desktop/src/daemon/settle.ts --replace '[{ line: null, why, ends }]' '[{ line: null, why }]' --tests '<scratch>/t.sh test/settle.test.ts test/settle-removal.test.ts' --out <scratch>/mutants-settle --timeout 1800
red: the cases failed against the mutation (exit 1) (44.5s)
```

The check of a row's carry, and its write:

```
agentic mutate apps/desktop/src/daemon/kept-row-act.ts --replace 'if (plan.blocked !== null) return plan.blocked;' '' --replace 'plan.branch !== person.branch || ' '' --replace ' || plan.commit !== person.commit' '' --replace 'if (!stands) return ROW_GONE_SAYS;' '' --replace 'return known ? null : NO_IDENTITY_SAYS;' 'return null;' --replace 'if (!read.stands) throw new Error(blocked ?? ROW_GONE_SAYS);' '' --replace 'throw new Error(blocked ?? ROW_GONE_SAYS)' 'throw new Error(ROW_GONE_SAYS)' --replace 'whyNot(read, { branch, commit }, ROW_MOVED_SAYS) ?? whyUnwritable(folder, directory, row) };' 'whyNot(read, { branch, commit }, ROW_MOVED_SAYS) };' --replace 'whyNot(read, { branch, commit }, ROW_MOVED_SAYS) ?? whyUnwritable(folder, directory, row);' 'whyNot(read, { branch, commit }, ROW_MOVED_SAYS);' --replace '  const branch = await checkRowCarry(folder, carry, row);' '  const branch = carry.branch ?? "";' --tests '<scratch>/t.sh test/kept-row-act.test.ts' --out <scratch>/mutants-act --timeout 1800
agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (405.5s)
```

A row's carry that names a work item:

```
agentic mutate apps/desktop/src/daemon/carry-place.ts --replace 'if (decision === undefined) throw' 'if (false) throw' --tests '<scratch>/t.sh test/daemon-carry.test.ts' --out <scratch>/mutants-place --timeout 1800
red: the cases failed against the mutation (exit 1) (74.5s)
```

The daemon's handling of a carry of a row:

```
agentic mutate apps/desktop/src/daemon/daemon-carry.ts --replace 'decision === undefined && row !== undefined) return' 'row !== undefined) return' --replace 'typeof directory !== "string" || row !== undefined || ' 'typeof directory !== "string" || ' --replace 'message.decision, is, id]' 'message.decision]' --replace 'message.decision, is, id]' 'message.decision, is]' --replace 'if (carried.row !== undefined && typeof branch !== "string") throw' 'if (false) throw' --replace 'row === undefined ? "decision" : "row"' '"decision"' --replace 'checkCarry(folder, carry, worktree) : checkRowCarry(folder, carry, carry.row)' 'checkCarry(folder, carry, worktree) : Promise.resolve()' --replace '    // The checkout can have moved while `gh` answered, so it is read again, and nothing waits between this read and the `gh` that opens the issue.
    await check();' '' --replace 'carry.row, number, bounds);' 'carry.row, number + 1, bounds);' --replace 'await readRowDraft(folder, carried.directory, carried.row)' 'await readRowDraft(folder, carried.directory, { is: "plan" })' --tests '<scratch>/t.sh test/daemon-carry.test.ts' --out <scratch>/mutants-carry --timeout 7200
agentic mutate: 10 mutants, 9 red, 1 SURVIVED, 0 with no verdict (1380.8s)
```

The number of the row two carries are told apart by, which survived in the run above, since no second question waited in the case. The case has one since:

```
agentic mutate apps/desktop/src/daemon/daemon-carry.ts --replace 'message.decision, is, id]' 'message.decision, is]' --tests '<scratch>/t.sh test/daemon-carry.test.ts' --out <scratch>/mutants-key --timeout 7200
red: the cases failed against the mutation (exit 1) (46.7s)
```

What the dialog of a carry says of a row, and where the press is offered:

```
agentic mutate apps/desktop/src/renderer/view/carry.ts --replace 'ends.row.is === "step" || ' '' --replace ' || !ends.does.includes("carry")' '' --replace 'is === "plan" ? "A later part of the work is built from the directory'"'"'s records. " : ""' '""' --replace 'draft?.branch == null ? "the branch the main checkout stands on" : `the branch ${draft.branch}`' '"the branch the main checkout stands on"' --replace 'row === undefined ? `decision ${String(decision)}` : rowName(row)' '`decision ${String(decision)}`' --tests '<scratch>/t.sh test/view-carry.test.ts test/view-settle.test.ts' --out <scratch>/mutants-viewcarry --timeout 1800
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (10.6s)
```

The carry on a row of the settle's dialog:

```
agentic mutate apps/desktop/src/renderer/view/settle.ts --replace 'const carried = carriable(row.ends);' 'const carried = null as ReturnType<typeof carriable>;' --tests '<scratch>/t.sh test/view-settle.test.ts' --out <scratch>/mutants-viewsettle --timeout 1800
red: the cases failed against the mutation (exit 1) (3.7s)
```

The presses of the settle's dialog, and the way back to them:

```
agentic mutate apps/desktop/src/renderer/settle.ts --replace '...(carries === null ? [] : [carryPress(directory, carries)])' '...(carries === null || carries.row !== undefined ? [] : [carryPress(directory, carries)])' --replace '...(answers === null ? [] : [answerPress(directory, answers)])' '' --replace 'returns = "carry" in from ? carryKey(from.carry) : answerKey(from.answer);' '' --replace 'openCarry({ repositoryId, directory, ...carried });' 'openCarry({ repositoryId, directory, row: { is: "plan" } });' --tests '<scratch>/t.sh test/carry-dialog.test.ts test/answer-dialog.test.ts test/settle-dialog.test.ts' --out <scratch>/mutants-seams --timeout 7200
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (979.5s)
```

What the dialog of a carry sends, and what it keeps for each row:

```
agentic mutate apps/desktop/src/renderer/carry.ts --replace '...(target.row === undefined ? {} : { branch: drafted.branch }), ' '' --replace 'target.directory, carryName(target)]' 'target.directory]' --replace '...(row === undefined ? { decision } : { row })' '...(row === undefined ? { decision } : { row: { is: "plan" as const } })' --tests '<scratch>/t.sh test/carry-dialog.test.ts' --out <scratch>/mutants-dialog --timeout 7200
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (158.2s)
```

### The account of the search

The facts this work changed: what the dialog of a carry carries; that no press ends the plan's row; which presses a row holds; what rules on a stage's question and how a person's `closure:` opens, now with a carry; and the words a carry's refusals name a decision by.

```
git grep -nE "[Cc]arr(y|ies|ied|ying) (a|the) (reversed )?decision|carry of (a|the) (reversed )?decision|a reversed decision gives" -- docs apps/desktop/src apps/desktop/role-bundle ':!docs/*.ko.md'
git grep -nEi "no press does|no press ends|no press (yet|closes)|one press, at its end|a row has one press" -- docs apps/desktop/src apps/desktop/role-bundle apps/desktop/test
git grep -nE "in a commit of (their|one's|your) own|carry (a|the) decision|carried decision" -- docs apps/desktop/src apps/desktop/test apps/desktop/role-bundle
git grep -nE "takes neither opening|closes the row once|settler closes|the person, at a settle" -- docs apps/desktop/src apps/desktop/role-bundle
```

Left standing:

- `apps/desktop/src/daemon/decision-carry-checkout.ts`, `apps/desktop/src/daemon/decision-carry.ts`, `apps/desktop/src/daemon/record-in-checkout.ts` and `apps/desktop/src/daemon/carry-place.ts#CarryPlaces.of`: each speaks of the carry of a decision, which is what it holds.
- `docs/architecture.md`, the rule that opens "A person carries a reversed decision": it states the carry of a decision, and the new rule after it states a row's and refers to it.
- `docs/architecture.md` *Code runs the order, the orchestrator judges*, "carries the decision", and `apps/desktop/src/renderer/work-item-dialogs.ts`: a commit and a message hold a decision there.
- `docs/roadmap.md`, the row of a published release: it says what that release shipped.
- `apps/desktop/src/daemon/kept-row-ends.ts`, `apps/desktop/src/daemon/settle.ts` and `apps/desktop/src/shared/protocol-settle.ts`, "no press does": each speaks of a record that does not read or of a branch's own work.
- `apps/desktop/role-bundle/skills/implement/SKILL.md`, "The builder of the later part closes the row once" and "row the settler closes takes neither opening": both hold as they stood.

### The runs

The built app's files at `fb43dc813`, and at `472df3b94` the changed files of the layers `logic`, `process` and `daemon` with the files of `logic` and `process` that name a changed module, the citations, the sizes of files, the themes and nine files of `daemon`. Each ended with exit 0:

```
OWLERY_BACKGROUND=1 pnpm run test:app
Tests  661 passed | 22 skipped (683)
node scripts/test-in-electron.mjs <104 files>
Tests  2045 passed (2045)
```

`472df3b94` changes one case of `apps/desktop/test/carry-dialog.test.ts` after the run of the built app's files. That file passed at it under `OWLERY_TEST_SLOW=1`, as did each other changed file of the layers `process`, `daemon` and `app`. The files of the three dialogs and `apps/desktop/test/daemon-carry.test.ts` also ran in the clone with each plan, draft, `carried` and `done` of the daemon 2 s late. One case failed there and only there, "says in the settle's dialog how a carry ended whose own dialog was closed before": it read the sentence of a carry before the carry's answer had come. It waits for that answer since, and passes so.

`node apps/desktop/scripts/tests-reading.mjs` prints nearly every test file for this phase's paths. What the phase did not run is the broad run's row of `gaps.md`. The typecheck and `node scripts/documents-check.mjs` passed.

No case and no run of this phase reached GitHub: each `gh` is a stand-in. The run on the real path is the orchestrator's, in the row of `gaps.md` that opens "On the real path, for "goes to an issue"".

The shots of the settle's dialog and of the carry of open phases are in `screenshots/`. The dialog of an answer did not change.

Cases that drive another program:

- `apps/desktop/test/carry-dialog.test.ts` "carries a question and the plan's open phases from their rows": each opening, at lines 369, 381, 384 and 391, stands on the row's press on, shown reached by the wait at line 357, and the reads and presses after it on the dialog open with its draft, at line 359; the reads at lines 375 and 376 on the refusal, at line 374; the read at line 379 on the settle's dialog with the keyboard on the row's press, at line 378, which the daemon's answer to the refused carry came before; the reads at line 389 on the settle's dialog that names the issue, at line 388; the reads at line 396 and the press at line 397 on the plan that keeps the directory no longer with "Settle" on, at lines 394 and 395; the reads at lines 400 and 401 on the plan read after the settle, at line 398
- `apps/desktop/test/carry-dialog.test.ts` "opens from the row of a reversed decision, by the keyboard": the read of the rows with their presses on the plan with each directory, waited for by `keeps` in the line before it
- `apps/desktop/test/carry-dialog.test.ts` "says in the settle's dialog how a carry ended whose own dialog was closed before": the reads at lines 420 and 421 on the carry's answer said, at line 419, a wait this phase added. Its other acts stand behind the waits the case had
- `apps/desktop/test/answer-dialog.test.ts` "keeps the words past a close": the read of the presses that are off at line 176 on the plan read while the commit runs, at line 175
- `apps/desktop/test/settle-dialog.test.ts` "opens from Settle the records…": the read of the presses that are off at line 131 on the settle's hook running, at line 129; the read that they are on at line 138 on the plan read again, at line 137
- `apps/desktop/test/settle-dialog.test.ts` "marks each step taken": the read of the presses that are off at line 173 on the mark's hook running, at line 172
- `apps/desktop/test/daemon-carry.test.ts` "answers the draft with the branch": each read of git, a file or the calls of `gh` stands on the daemon's answer to the message before it, at lines 449, 453, 457 and 462
- `apps/desktop/test/daemon-carry.test.ts` "calls no gh and writes nothing": the reads at line 491 on the refusal of each message, at lines 484, 487 and 490
- `apps/desktop/test/daemon-carry.test.ts` "opens no issue where the checkout moved to another branch": the switch at line 502 on the press's read of the repository under way in the stand-in, at line 501; the read of the calls at line 504 on the refusal, in the same line before it
- `apps/desktop/test/daemon-carry.test.ts` "opens one issue for a question whose commit a hook refused": the messages at lines 515, 516 and 518 on the first carry's `gh` running, at line 514; the go at line 521 on the draft answered after the three, at line 520; the reads at line 526 on the four answers, at lines 522 to 525; the read at line 530 on the answer at line 529
- `apps/desktop/test/screenshots-settle.ts`, a helper: the press of a carry at line 78 stands on the plan drawn with "Settle" on, waited for by `settle`; the shot on the draft with its button on, at line 79; the leave on the settle's dialog open again, at line 84
- none in `apps/desktop/test/kept-row-act.test.ts`, `apps/desktop/test/settle.test.ts`, `apps/desktop/test/settle-removal.test.ts`, `apps/desktop/test/decision-carry-checkout.test.ts`: git run to its end by the case or by the function it calls; `apps/desktop/test/kept-row-draft.test.ts`, `apps/desktop/test/plan-parts.test.ts`, `apps/desktop/test/part-records.ts`, `apps/desktop/test/view-carry.test.ts`, `apps/desktop/test/view-settle.test.ts`, `apps/desktop/test/role-bundle-frame.test.ts`, `apps/desktop/test/screenshot-command.test.ts`, `apps/desktop/test/screenshots.ts`: values and files of the tree; `apps/desktop/test/issues.test.ts`, `apps/desktop/test/origin-repository.test.ts`: the words of a refusal the case read already, behind the end of the stand-in it had
