# Review round 1: 1798364834-a-kept-directory-is-let-go-from-the-window

```aicd
target: 911fe5979eb63675ffe478ee9e3c207d522e93ab against origin/release/next
```

## Findings

### 1. A merged work item's view sends the person to "Settle the records…" where that dialog holds no such row

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/decisions.ts:104`, `apps/desktop/src/renderer/view/questions.ts:78`, `apps/desktop/test/view-decisions.test.ts:84`, `apps/desktop/test/view-questions.test.ts:89`, `docs/design.md:498`, `docs/design.ko.md:498`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_probe.test.ts` (P4) and `git grep -n "TAKEN_AFTER_MERGE_SAYS\|ANSWER_AFTER_MERGE_SAYS" -- apps`; read `apps/desktop/src/renderer/view/decisions.ts:107`, `apps/desktop/src/renderer/view/questions.ts:81`, `apps/desktop/test/kept-row-act.test.ts:129`
```

Why it matters: the view says without a condition that "Settle the records…" of the repository's menu marks the step taken "there", and that it lists what keeps the directory and takes the answer. `takenAfterMergeSays` and `answerAfterMergeSays` read the work item alone and whether the menu holds the entry. They read nothing of the settle's plan. The sentence is false in two states a person meets in ordinary use:

- **The main checkout is behind the merge.** The pull request merged on GitHub, and nobody has pulled yet. The settle reads the commit the main checkout stands at. Probe P4 ran that state: the plan gave no directory to remove, none to keep and no block. The person follows the sentence to an empty dialog that gives no reason.
- **The row was ended at the settle already.** The mark, the answer or the carry lands in the main checkout, and the work item's own worktree keeps its record as it was (`kept-row-act.test.ts:129` pins that). So the view still says `left`, still offers "Mark taken" and still sends the person to the dialog, which holds the row no more, or whose settle removed the directory.

The fix states the condition. The search above printed the two constants, their two uses and the four test files that read them. The two view tests pin the text word for word. `docs/design.md` and its Korean edition state the same fact in their own words, on the row of the steps of a work item's view. The shots `night-watch-dark-merged.png` and `night-watch-light-merged.png` show the first sentence, so they are taken again.

```ts
// apps/desktop/src/renderer/view/decisions.ts, and the same text in view-decisions.test.ts:84
export const TAKEN_AFTER_MERGE_SAYS = "The work item has merged, and a settle reads the records the repository's main checkout holds, so this mark lets the settle remove no directory. Where that checkout holds these records and the step still keeps their directory, \"Settle the records…\" of the repository's menu marks the step taken there.";

// apps/desktop/src/renderer/view/questions.ts, and the same text in view-questions.test.ts:89
export const ANSWER_AFTER_MERGE_SAYS = "The work item has merged, and a settle reads the records the repository's main checkout holds, so an answer here lets the settle remove no directory. Where that checkout holds these records and the question still keeps their directory, \"Settle the records…\" of the repository's menu takes the answer the settle reads.";

// docs/design.md:498, in place of the clause on the step
// "that no settle reads a mark made in the view and that, where the main checkout holds the records and the step still keeps their directory, "Settle the records…" of the repository's menu marks the step there"
// and in place of the clause on the questions
// "that no settle reads it and that, where the main checkout holds the records and the question still keeps their directory, "Settle the records…" takes the one the settle reads"
// docs/design.ko.md:498 takes the same condition in both clauses.
```

```aicd
verdict: fixed 31883197e
answer: The finding holds, and the fix is in words of its own. The drafted text says that a settle reads the main checkout, which is false of the settle the daemon starts for a release: that one reads the tip of the release's branch. Both sentences now say that no settle reads a mark or an answer given there, that a step or a question that still keeps a directory is ended in "Settle the records…", and that this dialog reads the commit the main checkout stands at. That holds with the checkout behind the merge, with it on another branch, with the row ended already, and with a plan that is blocked, since the sentence names the place and promises no row. Both editions of `docs/design.md` say the same. The search for each other sentence that names the dialog as the place an act ends in (`git grep -n -i "settle the records"`, a sample) found one of the same class: the body of a release's settle promised a press beside each row to a checkout that can stand behind the branch. Commit a9d8f5d01 has it ask for a checkout level with the remote and speak of the rows that still keep their directory, and has `docs/architecture.md` in both editions say "level with the remote" of the close's sentence, whose code said it already. S7 and S8 of `frame/design.md` follow both sentences (d2388357b), and the two shots of the merged view are taken again. The three changed cases are red against the sentences before (`agentic red --from 2040d9ffc`, 3 failed, 70 passed) and green after. The finding's search prints the two constants, their two uses and the cases that read them, which all hold the new text. `trail/phases/phase-1.md` still says that the sentence beside an answer says that the dialog lists what keeps the directory, which was so at its commit. Cases that drive another program: none in `apps/desktop/test/view-decisions.test.ts`, `apps/desktop/test/view-questions.test.ts`, `apps/desktop/test/release-settle.test.ts`: values alone
location: `apps/desktop/src/daemon/release-settle.ts`, `apps/desktop/test/release-settle.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798364834-a-kept-directory-is-let-go-from-the-window/frame/design.md`, `agentory/threads/1798364834-a-kept-directory-is-let-go-from-the-window/screenshots/`
```

### 2. The rule on a carry says that no issue is opened twice, and a press in a window that loaded again opens a second one

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:488`, `docs/architecture.md:491`, `docs/architecture.ko.md:488`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_probe.test.ts` (P5) and `git grep -n -i "opened twice" -- docs/architecture.md docs/design.md docs/aicd.md docs/roadmap.md`; read `apps/desktop/src/renderer/renderer.ts:880`, `apps/desktop/src/renderer/carry.ts:56`
```

Why it matters: the new rule at line 491 hands "what becomes of an issue whose commit was not made" to line 488, so this change makes line 488 speak for questions, memo rows and the plan's phases too. Line 488 says "the person carries to that issue and none is opened twice". It also says that after a daemon that ended between the issue and the commit "the person carries to that issue the same way". Neither holds once the window that pressed is gone:

- Only the page keeps the number (`carry.ts:56`), and the page loads again one second after the daemon's connection closes (`renderer.ts:880`). So a daemon that ended between the two leaves no number anywhere, and no answer that names the issue reaches the person.
- Probe P5 had a hook refuse the commit of a question's carry, then read the draft and pressed from another client. The draft was not blocked and its form holds no field for the issue. The press opened a second issue: `issue create` ran twice for one question.

`changelog.md` tells both states truly ("It forgets the number when the window loads again, and another window does not know it unless its own carry was waiting behind"). The policy document is what a later builder reads, and it says otherwise. The search printed line 488 alone in the English edition. `docs/architecture.ko.md:488` holds the same two statements. A search on these words is a sample: the fix pass owes any other wording it meets.

```text
docs/architecture.md:488, in place of "the answer names the issue, so the person carries to that issue and none is opened twice.":

the answer names the issue, whose number the window that pressed puts into the dialog's field, so its next press carries to that issue and opens no second one.

docs/architecture.md:488, in place of its last sentence, "The daemon keeps nothing of a carry between the issue and the commit, so after a daemon that ended between the two the person carries to that issue the same way.":

The daemon keeps nothing of a carry between the issue and the commit, and the window forgets the number when it loads again, as it does once its daemon ended. After either, and in another window none of whose carries waited behind the first, nothing names the issue: the person finds it on GitHub and carries to its number, and a press that opens an issue opens a second one.

docs/architecture.ko.md:488 takes both changes. Line 491 stands, since it refers to line 488.
```

```aicd
verdict: fixed 19ee0fd5f
answer: The finding holds. The rule now says that the window puts the issue's number into the dialog's field, so the next press there opens no second issue. It says that the daemon keeps nothing between the issue and the commit, and that a window forgets the number when it loads again, as it does once its daemon ended. From then on, and in a window that was never told the number, a press that opens an issue opens a second one, so the person finds the first on GitHub and carries to its number. This is shorter than the drafted text and claims the same. The Korean edition says it too, and the rule on the carry of a row stands, since it refers to this one. The finding's search prints no line now. A wider one over `docs`, `apps` and the work item's records leaves `NEXT_PRESS_SAYS`, `changelog.md`, S15 of `frame/design.md`, `user-flow.md` and the title of the case A8, A4 in `apps/desktop/test/carry-dialog.test.ts`, each of which speaks of the next press in the window that holds the number
```

## Confirmations

What matched: the change does what the issue asks. Each row under "Keeps" that a person can end holds its press, and the settle removes the directory in the same run, at `apps/desktop/src/daemon/kept-row-ends.ts:22` to `:46` and `apps/desktop/src/daemon/kept-row-act.ts:69`. A row of a later part that is given up closes by the person's words (`kept-row-ends.ts:35`). Probe P1 ended a question, a stage's question of the same number, the plan's open phases and a memo row, in files with CRLF line ends. The plan then removed the directory, and no line end changed.

What matched: a directory kept for a reason only the records can end says so. `untilMended`, `untilRead` and `untilMerged` of `kept-row-ends.ts` give the words, and the dialog, the settle command and the pull request of a release show them.

What matched: the press and the act decide by one reading. The plan's `ends` and the act's check come from the same functions of `kept-row-ends.ts`. The act reads `planSettle` again and compares the block, the branch, the commit, the row and git's identity, then reads the row again in the file it writes. A switched branch at the same commit, a moved commit, a merge, rebase, cherry-pick or revert under way, a changed record and a hook that refuses are each held by a case of `apps/desktop/test/kept-row-act.test.ts`. The second press of one plan, from another window, waits in the checkout's queue and is refused by the commit (`apps/desktop/test/daemon-settle.test.ts:144`).

What matched: a record's words do nothing on GitHub. Each text stands in a fence longer than its own runs of backticks, or in such a code span in the title (`apps/desktop/src/daemon/kept-row-draft.ts`). Probe P1 drafted a question that holds a closing keyword and an at sign: both stood inside a span and fences. The commits' subjects hold a kind, a number and an issue, with no closing keyword before the number.

What matched: rows of merged work whose code changed since still end. Probe P2 marked a finding's step of a stage, a filing step by `owlery` and a step for a block Owlery did not read, two of them by the press and one marked before, under a `routing.md` that names a branch renamed since. The directory was then removed.

What matched: the merge's resolutions hold. The imports of `apps/desktop/test/build-stages.test.ts` name what its cases use, the list of views holds the two new ones beside the base's, and 678, 659 and 660 are 666, 647 and 648 with two views in three themes and two appearances.

What matched: the seams the diff touches fail where they are broken. The two breaks this round made in the writer of a person's ruling were red (`## Probes`). The breaks the phase records list were read and not run again.

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`:

- `apps/desktop/test/answer-line.test.ts:9` stands: it holds the one line an answer becomes, and the two cases it is paired with hold Korean key names and a pane's settings.
- `apps/desktop/test/kept-row-act.test.ts:274` stands beside `:344`: the first holds the carry's check, write and next draft, and the second the mark and the answer. Each calls other functions, which share only `whyNot`.
- `VIEWS` of `apps/desktop/test/screenshots.ts:13` stands: `apps/desktop/test/screenshots.ts` itself and the screenshot run read it, and `apps/desktop/test/screenshot-command.test.ts` holds its shots by count and by name.

One subject: `apps/desktop/src/daemon/record-blocks.ts` holds the grammar of the record's blocks alone, and the change is a line of comment on what rules a stage's question.

One subject: `apps/desktop/src/renderer/index.html` is the window's one page, and the change adds the new dialog's markup and its styles.

One subject: `apps/desktop/src/renderer/renderer.ts` routes the daemon's answers to the window's parts, and the change adds the new dialog's routes.

One subject: `apps/desktop/test/build-stages.test.ts` holds the build stage alone, and the change widens one case by the person's ruling.

One subject: `apps/desktop/test/screenshots-app.ts` starts the app of the screenshot scene, and the change adds one record text to the scene.

One subject: `apps/desktop/test/settle.test.ts` holds the settle's reader, and the change adds what ends each row it reads.

Cases that drive another program:

- `apps/desktop/test/answer-dialog.test.ts` "takes the person's own words for a stage's question": the first press stands on the row's press on, shown reached by the wait at line 118; the reads of the dialog and what is typed on the dialog open, at line 121; the read of the fields that are off on the commit's hook running, at line 133; the reads after the refusal and the second press on the refusal with the plan read again, at line 136; the read of the record and "Settle" on the plan that removes the directory, at line 142; the read of git's log on the directory gone and the plan read again, at lines 146 and 147
- `apps/desktop/test/answer-dialog.test.ts` "keeps the words past a close": each opening on the row's press on and then the dialog open, at lines 74 and 76; the read after the moved checkout on the refusal with the plan read again; each close under a running commit on the hook's run, through the helper at line 84; the reads of the record on the sentence of the answer's end in the settle's dialog
- `apps/desktop/test/answer-dialog.test.ts` "closes a memo's row for a later part": the reads over the words on the row said to be ended; the commits that open the row again on the plan that keeps nothing, and on the close said in the settle's dialog; the last read on the dialog opened through the helper at line 74
- `apps/desktop/test/answer-dialog.test.ts` "says why the plan it reads again after a refusal was not given": the read of the fields on the plan's refusal drawn; the removal of the repository on the other client's `ready`; the end on both dialogs closed
- `apps/desktop/test/carry-dialog.test.ts` "sends the mark of a step with the plan the person saw": the held press on the mark's button on, shown reached by the wait at line 327; the reads under the press on the carry's answer in the page, at line 332; the reads after it on the refusal with the plan read again, at line 336, and on the plan without the directory
- `apps/desktop/test/carry-dialog.test.ts` "carries a question and the plan's open phases from their rows": each opening on the row's press on, at line 357, and on the draft drawn, at line 359; the reads of the refusal at line 374; the read of git on the keyboard back on the row, at line 378; the read of the plan's file on the sentence of the carry, at line 388; "Settle" on the button on, at line 395; the reads of git's log on the plan read after the settle, at line 398
- `apps/desktop/test/carry-dialog.test.ts` "opens from the row of a reversed decision, by the keyboard": the read of the rows' presses on the plan drawn, waited for by the helper `keeps` at line 94
- `apps/desktop/test/carry-dialog.test.ts` "says in the settle's dialog how a carry ended whose own dialog was closed before": the reads of the sentence on the carry's answer, at line 419; the held plan on the ask in the page, at line 435; the release of the press on the plan come, at line 438; the later reads on the waits at lines 440, 446, 458 and 461
- `apps/desktop/test/settle-dialog.test.ts` "opens from Settle the records…": the read of the presses that are off on the settle's hook running, at line 129; the read that they are on, and of git, on the plan read again, at line 137
- `apps/desktop/test/settle-dialog.test.ts` "marks each step taken": the presses on the plan drawn with their button on, at lines 164 and 177; the read of the presses that are off on the hook running, at line 172; the close on the second hook running, at line 184; the read of the record on the status line, at line 190; "Settle" on the button on, at line 194; the reads of git on the plan after the settle, at line 196
- `apps/desktop/test/late-reversal-carry.test.ts` "says in the view of a merged work item": the reads of the view on its two steps and its question drawn, at line 280; the read of the preview on its two steps, at line 284
- `apps/desktop/test/daemon-carry.test.ts` "answers the draft with the branch": each read of git, a file or the calls of `gh` on the daemon's answer to the message before it, the last at line 462
- `apps/desktop/test/daemon-carry.test.ts` "calls no gh and writes nothing where the message names a decision and a row": the reads on each message's refusal, at lines 484, 487 and 490
- `apps/desktop/test/daemon-carry.test.ts` "opens no issue where the checkout moved to another branch": the switch on the press's read of the repository under way, at line 501; the read of the calls on the refusal, at line 504
- `apps/desktop/test/daemon-carry.test.ts` "opens one issue for a question whose commit a hook refused": the messages behind the first on its `gh` running, at line 514; the go on a draft answered after them; the reads on the four answers, the last at line 525
- `apps/desktop/test/daemon-settle.test.ts` "marks a step taken at a client's press": the second window's press on the first press's hook running, at line 162; the read that it is unanswered on two plans the same client asked after it; the reads of git on the answers at lines 169, 170 and 175
- `apps/desktop/test/daemon-settle.test.ts` "ends the commit of a press on a kept directory's row where the daemon closes": the close on the hook running, at line 190; the reads of git on the close's end, at line 191
- `apps/desktop/test/daemon-settle.test.ts` "answers an error and writes nothing for a press that names no repository": the read of git on each refusal, at line 215
- `apps/desktop/test/kept-row-act.test.ts` "puts the record back, its permissions among it": the read of the blocked plan and the end of the commit on the hook running, at line 382; the reads after it on the act's own promise
- `apps/desktop/test/kept-row-act.test.ts` "leaves the record as the person left it": the edit on the hook running, at line 408; the reads on the act's promise, at line 413
- `apps/desktop/test/kept-row-act.test.ts` "says nothing of an edit where the person put the record back": the write on the hook running, at line 422; the reads on the act's promise, at line 425
- `apps/desktop/test/screenshots-settle.ts`, a helper: each press of a row on the plan drawn with "Settle" on; each shot on the button of the opened dialog on; each leave on the settle's dialog open again
- none in `apps/desktop/test/settle.test.ts`, `apps/desktop/test/settle-removal.test.ts`, `apps/desktop/test/decision-carry-checkout.test.ts`, `apps/desktop/test/build-stages.test.ts`: git run to its end by the case or by the function it calls; `apps/desktop/test/answer-line.test.ts`, `apps/desktop/test/chain-prompts.test.ts`, `apps/desktop/test/chain-start-refusal.test.ts`, `apps/desktop/test/closing-memo.test.ts`, `apps/desktop/test/kept-row-draft.test.ts`, `apps/desktop/test/memo-openings.test.ts`, `apps/desktop/test/part-records.ts`, `apps/desktop/test/plan-parts.test.ts`, `apps/desktop/test/release-settle.test.ts`, `apps/desktop/test/role-bundle-frame.test.ts`, `apps/desktop/test/screenshot-command.test.ts`, `apps/desktop/test/screenshots-app.ts`, `apps/desktop/test/screenshots-scene.ts`, `apps/desktop/test/screenshots.ts`, `apps/desktop/test/stage-questions.test.ts`, `apps/desktop/test/themes.test.ts`, `apps/desktop/test/view-answer-row.test.ts`, `apps/desktop/test/view-carry.test.ts`, `apps/desktop/test/view-decisions.test.ts`, `apps/desktop/test/view-questions.test.ts`, `apps/desktop/test/view-settle.test.ts`: values and files of the tree; `apps/desktop/test/changes-named.test.ts`: a stand-in for the queue in the case's own process; `apps/desktop/test/chain-stage-questions.test.ts`, `apps/desktop/test/daemon-release-settle-judgment.test.ts`, `apps/desktop/test/daemon-release-settle.test.ts`, `apps/desktop/test/issues.test.ts`, `apps/desktop/test/origin-repository.test.ts`: the words of a text the case read already, behind the wait it had

## Nits

| What differs | Location |
|---|---|
| The title says that what keeps a work item's records can be ended from the dialog. A record that does not read and a branch's own work cannot, as the fifth bullet says. Replacement: `# Changelog: most of what keeps a work item's records can be ended from "Settle the records…"` | `agentory/threads/1798364834-a-kept-directory-is-let-go-from-the-window/changelog.md:1` |
| *What to know* does not say that ending a row at the settle leaves the merged work item's own view as it was. Addition: `- Ending a row at the settle changes the main checkout's record alone. The merged work item's own view still shows its step or question until you end it there too, or archive the work item.` | `agentory/threads/1798364834-a-kept-directory-is-let-go-from-the-window/changelog.md` *What to know* |
| R3 marks the opening words of `decision-carry-checkout.ts` `rewritten`, and the build left them, since that module holds the carry of a decision alone. R3 marks `decision-carry.ts`, `carry-place.ts` and `daemon-wiring-work-items.ts` `stands`, and the build changed a comment of each and one refusal | `agentory/threads/1798364834-a-kept-directory-is-let-go-from-the-window/frame/design.md` *R3 what the dialog of a carry carries* |
| The table names a decision that stands `returned`. No record of the target holds that state, which #2048 brings | `agentory/threads/1798364834-a-kept-directory-is-let-go-from-the-window/frame/design.md` *Scope* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the whole suite passes. The crafter hands it over `unverified`, which is honest: each phase record names the files it ran, and the rest is an open row | `agentory/threads/1798364834-a-kept-directory-is-let-go-from-the-window/gaps.md`, rows 1, 2 and 4 | the orchestrator, by the broad run |
| The carry through the person's own `gh`, the run on the real path | `agentory/threads/1798364834-a-kept-directory-is-let-go-from-the-window/gaps.md`, row 5 | the orchestrator |
| The screenshot run. This round opened two committed shots, the settle's dialog in the dark appearance and the merged view in the light one, and took none | `agentory/threads/1798364834-a-kept-directory-is-let-go-from-the-window/screenshots/` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_probe.test.ts`, P1: CRLF records, a question and a stage's question both numbered 6, a plan and a memo | exit 0. Each row ended, no line end changed, and the plan removed the directory. The drafted title and body held the closing keyword and the at sign inside a code span and fences |
| The same run, P2: three steps of three writers, one of them marked before, under a renamed branch | Both steps left ended by the press, and the directory was removed |
| The same run, P3: a plan with CR line ends, with U+2028 and a form feed in its prose, with an indented row, and with a pipe a cell does not escape | Each open phase was written `deferred #12`, and no phase was read as open after it |
| The same run, P4: the main checkout one commit behind the merged records | The plan gave no directory to remove, none to keep and no block: finding 1 |
| The same run, P5: a carry whose commit a hook refused, then a press from another client | The first answer named the issue. The second press opened another: `issue create` ran twice, finding 2 |
| The same run, P6: a hook that adds a line to the record and then refuses | The refusal said that the record was changed while the commit ran, the file stood modified, and the next press was refused by the blocked plan |
| `agentic mutate apps/desktop/src/daemon/decision-record-text.ts --replace 'const id = nextId(text);' 'const id = 1;' --replace '["answer:", oneLine(answer)]' '["answer:", oneLine(question.asks)]' --tests '<scratch>/t.sh test/kept-row-act.test.ts'`, each pattern given with the lines of `withAnsweredQuestion` around it, so that it matches there alone | 2 mutants, 2 red, 0 survived. The failing case is "is offered with what is asked, and is written into the one record as one line that breaks no block" of `apps/desktop/test/kept-row-act.test.ts`, where each run stopped |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, three lines, judged under `## Confirmations` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | exit 0, six files, judged under `## Confirmations` |
