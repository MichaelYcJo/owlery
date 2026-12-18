# Review round 1: 1797542330-an-answer-in-the-batch-leaves-its-row-open

```iadd
target: 0564abaa1 against origin/release/v0.10.2
```

This is the work item's first round, so it carries no fact from an earlier round. It read issue #1034 (no comments), `routing.md`, the diff against `origin/release/v0.10.2` at `90c6132ee` and the code the diff calls, and then the frame, `gaps.md`, `changelog.md` and `trail/phases/phase-1.md`. `frame/plan.md` *Judgments of the run* holds no correction row.

## Findings

### 1. A retry after a failed commit writes a second row, or leaves the written row out of the commit, where the file also changed between the tries

```iadd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/frame-answers.ts:140-147`, `apps/desktop/test/frame-answers.test.ts:125`
evidence: executed probe P1 and P2 of `## Probes`, `node scripts/test-in-electron.mjs test/test_tmp_frame_answers.test.ts` in `apps/desktop`; read `apps/desktop/src/daemon/frame-answers.ts:138-147`
```

Why it matters: S7 of `frame/design.md` promises that a retried commit does not write the row a second time, and that the next commit carries the file beside the record. `writeFrameAnswers` holds that promise only where the worktree's `questions.md` is HEAD's file or the result of an earlier try. Where the file also changed in any other way between the tries, line 142 takes the rows from the worktree's text. That text already holds the row the first try wrote, and the row no longer reads `open`. The probe ran both outcomes:

- P1, two rows that read alike: the first try wrote row L1 with the answer `No` to question 1, and its commit did not run. A line of the file then changed. The second try wrote `No` into row L2 as well and returned `true`. The commit would then carry two answered rows for one answer, while `decisions.md` holds question 2 open. When the person answers question 2, no open row is left for it.
- P2, one row: the second try found no open row and logged `no open row of questions.md asks question 1 as the batch asked it`, which is false, since the row stands written in the worktree. It returned `false`. The commit then carries `decisions.md` alone, and the written row stays uncommitted. After that commit the record at HEAD holds the answer, so no later commit owes the row (finding 2, probe P4). HEAD's two files then disagree for good, which is the issue's symptom.

The file changes between tries where the person edits it, where a pane session edits it while the word waits, or where a crafter's pass corrects it before a stage's commit carries the record. The case at `apps/desktop/test/frame-answers.test.ts:125` retries only with the file the first try left, so no case reaches this branch with a row already written. `trail/phases/phase-1.md` describes the branch ("A file the worktree changed in another way takes the rows as it stands") and does not name this outcome.

```text
In writeFrameAnswers (apps/desktop/src/daemon/frame-answers.ts), where HEAD holds the file and the
worktree's file differs from HEAD's other than by the days of written rows (the branch of line 142
that calls framerAnswersWritten on the worktree's text):

1. For each owed answer, look for the line that `fresh` writes for that answer's row (read from
   HEAD's text) in the worktree's text, comparing the days as sameButDays does. Where that line
   stands, the answer is written already. It takes no other row, the log says nothing for it, and
   the file is carried (the function returns true where the kept text differs from HEAD's).
2. Only an answer whose written line is not there is looked for among the open rows of the
   worktree's text, as line 142 does now.

The lines being replaced (140-147) also handle the cases below, and the fix keeps each one:
- the worktree's file equals HEAD's: the rows come from HEAD's text, the file is written and carried;
- the worktree's file is the earlier try's result except for days: the worktree's file and its days
  are kept and carried;
- the file changed elsewhere and the row is still open: the row is written onto the worktree's
  text, and the file is carried;
- a row changed by hand: a line in the log, and the file is left as it stood;
- a table the batch's reading refuses: the throw is caught and logged;
- HEAD holds no file: the rows come from the worktree's text and the file is not carried.

Cases to add to apps/desktop/test/frame-answers.test.ts, in the describe block of the act:
- two rows that read alike, a first try, the title line of the file changed, a second try:
  the statuses read [`answered <day> by the person: **No**`, "open"], the second try returns
  true, and the log is empty;
- one row, the same steps: the second try returns true, the row stays written, and the log is empty.
```

```iadd
verdict: fixed b494624da
answer: Fixed as the record says, in the fix's own shape: `framerAnswersWritten` takes the text HEAD holds as an optional fifth argument, and where it is another text than the worktree's, it first writes each owed answer onto HEAD's text, and where the line that write gives stands, but for its day, among the worktree's lines that HEAD does not hold (each taken once), the answer counts as written and takes no other row; `writeFrameAnswers` passes HEAD's text in the branch that reads the worktree's text, and says to carry the file where it differs from HEAD's and holds the row of at least one owed answer (`says.length < owed.length`), so a retry whose rows all stand written carries the file. Commits 05dec5abc (the fix and the record's two cases), 6a31598c6 and b494624da (three cases that hold the units the fix adds; 6a31598c6 also drops a `trimEnd` no case could hold). The record's two cases, shown red against the code before the fix with `agentic red --from 16b246fc2 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/frame-answers.test.ts'" apps/desktop/src/daemon/frame-answers.ts`, last line `agentic red: red (exit 1 with the paths as 16b246fc2 holds them, exit 0 at HEAD 05dec5abc; ...)`: the case of two rows failed on its statuses line, the second row read `answered 2026-12-19 by the person: **No**` in place of `open`, and the case of one row failed on `{ result: false, ... }` in place of `{ result: true, lines: [] }`. What the replaced lines (the old 140-147) handled, read from them, each kept: the worktree's file equal to HEAD's, held by the case opening "writes the file and says to carry it"; the earlier try's result but for days, held by the same case's third call; a file changed elsewhere with the row still open, held by the case opening "writes the row onto the worktree's file where that file changed in another way" (16b246fc2, green before the change, red on the mutant that takes HEAD's rows in that branch, `agentic mutate` 2 mutants 2 red); a row changed by hand and a table the reading refuses, held by the case opening "leaves the file as it stood"; HEAD holding no file, held by the case opening "writes the row onto the worktree's file and says not to carry it where HEAD holds no such file" (16b246fc2, red on the mutant that drops `head !== null` from the return). None is dropped. The mutation run over the fix, `agentic mutate src/daemon/frame-answers.ts` with seven `--replace` pairs and `--tests "node scripts/test-in-electron.mjs test/frame-answers.test.ts"`, last line `agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (107.9s)`: the HEAD check disabled, the found line not taken out of the pool, the day-blind comparison made exact, HEAD's text not advanced, the fifth argument left out, `<` made `<=`, and HEAD's lines left in the pool; each is red on a case named for it. A sentence of `trail/phases/phase-1.md` is false of HEAD now and stays as written: "A file the worktree changed in another way takes the rows as it stands" — HEAD takes the rows as the file stands but for each row an earlier try wrote there, which it keeps.
```

### 2. The docs and the changelog say that every commit carrying an answer carries its row, but an answer that reaches HEAD in another commit leaves its row open for good

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797542330-an-answer-in-the-batch-leaves-its-row-open/changelog.md:7`, `agentory/threads/1797542330-an-answer-in-the-batch-leaves-its-row-open/frame/design.md:98`, `agentory/threads/1797542330-an-answer-in-the-batch-leaves-its-row-open/frame/design.md:115`, `agentory/threads/1797542330-an-answer-in-the-batch-leaves-its-row-open/frame/plan.md:18`, `docs/architecture.md:392`, `docs/architecture.ko.md:392`
evidence: executed probe P4 of `## Probes`; executed `git grep -n -F "whichever commit carries the answer" -- .`, `git grep -n -F "어느 커밋이 답을 싣든" -- .`, `git grep -n -F "Every commit that carries an answer carries its row" -- .`; read `apps/desktop/src/daemon/frame-answers.ts:42-45`, `docs/architecture.md:392`
```

Why it matters: `docs/architecture.md:392` now says "So, wherever the row can be written, whichever commit carries the answer holds the row answered too". The Korean edition at `docs/architecture.ko.md:392` says the same. `changelog.md:7` says "Every commit that carries an answer carries its row", and the `chosen` row at `frame/plan.md:18` says "one writer serves every commit that carries an answer". Only the two commits Owlery's code makes write the row: the commit of the person's word and a stage's commit. The same paragraph of `docs/architecture.md:392` names a third commit that carries a word: "A word written while one works waits, and the daemon commits it once that has ended, unless a commit made there carried it". That is a commit a session or the person makes. Finding 3 names a window in which a stage's own commit carries the answer without its row. After any of these commits, the record at HEAD holds the answer. `owedFramerAnswers` (`frame-answers.ts:42-45`) then owes nothing, so no later commit writes the row. Probe P4 committed the answered record with plain git: `writeFrameAnswers` returned `false`, and the row stayed `open`.

These sentences are read by people who act on them. A framer who reads the rule will take a row that is open at HEAD with its answer in `decisions.md` as a record an earlier build left. That is how `frame/design.md` *What the daemon could do beyond the issue* item 2 reads such rows. The release notes copy `changelog.md` and promise the person the same thing. The three searches above found these places, and each is a sample: a sentence that states the claim in other words escapes them. The protocol comment on `answerBatch` (`apps/desktop/src/shared/protocol.ts:133`) names only the two commits and holds. The text below is the fix where finding 3 is fixed by ordering the writes. Where finding 3 is fixed by writing rows that are open at HEAD, the sentences need rewording again, and S10 with them.

```text
docs/architecture.md:392, the sentence "So, wherever the row can be written, whichever commit carries
the answer holds the row answered too, and a daemon that ended before the commit has the next one
write the row." becomes:
So, wherever the row can be written, the commit of the person's word and a stage's commit that carry
such an answer hold its row answered too, and a daemon that ended before the commit has the next one
write the row. An answer that reaches HEAD in a commit Owlery's code did not make, such as one a
session or the person made, owes no row after it, and its row stays as that commit left it.

docs/architecture.ko.md:392, the sentence "그래서 행을 적을 수 있는 한, 어느 커밋이 답을 싣든 그 커밋에는
답한 행도 함께 있습니다." becomes:
그래서 행을 적을 수 있는 한, 사람의 말을 담는 커밋이나 단계의 커밋이 그런 답을 실으면 그 커밋에는 답한
행도 함께 있습니다. 세션이나 사람이 직접 만든 커밋처럼 Owlery의 코드가 만들지 않은 커밋이 답을 HEAD에
실으면, 그 뒤로 그 답에는 적을 행이 없고 행은 그 커밋이 남긴 대로 있습니다.

changelog.md:7 becomes:
- **The commits Owlery makes that carry an answer carry its row.** The commit of the person's word
  does, and so does a stage's commit that carries an answer which waited for the chain or whose own
  commit failed. A daemon that ended before the commit has the next commit write the row. An answer
  that reaches the branch in a commit Owlery did not make, such as a session's own or the person's,
  leaves its row as that commit left it, and so does an answer a daemon of an earlier build committed.

frame/design.md:98 and :115, the `to:` lines of `## Rule changes`, take the same two sentences as the
docs, and frame/plan.md:18 reads "both commits Owlery's code makes that carry an answer" in place of
"every commit that carries an answer". Each change is made through a correction row of *Judgments of the run*,
with the `to:` lines rewritten to match the docs, as the release's proofer brief item 6 asks.
```

```iadd
verdict: fixed 15459806c
answer: The sentences of `docs/architecture.md`, `docs/architecture.ko.md` and `changelog.md` are narrowed in commits 81c6da0fd and 15459806c, in the pass's own words where the record's text failed the reading against the code: the record's "a commit Owlery's code did not make, such as one a session or the person made" is false of a commit the person makes in the work item's Changes tab, which Owlery's code makes (`apps/desktop/src/daemon/daemon-hand-git.ts#commitStaged`), so the docs name "any other commit, such as one a session made or one the person made, in the work item's Changes tab among them". The docs also gain the order finding 3's fix gives (a word is written only once a commit the daemon has under way has ended), and a sentence that a stage's commit of a pane's chain command runs outside that order and can still carry an answer without its row, the instance of finding 3's class the fix does not reach (`gaps.md` `## Not done`). The rule's `check:` line in both editions gains `apps/desktop/test/daemon-word-questions.test.ts` (7369ac3ec), which holds that order. `frame/design.md` and `frame/plan.md` are left to the orchestrator's correction row, as its decision gives. The evidence's three searches, run again at 15459806c: `git grep -n -F "whichever commit carries the answer" -- .` prints `frame/design.md:98` and `frame/plan.md:18`, `git grep -n -F "어느 커밋이 답을 싣든" -- .` prints `frame/design.md:115`, and `git grep -n -F "Every commit that carries an answer carries its row" -- .` prints none outside this round record; each also prints `trail/rounds/round-1.md`, the finding itself. The frame's three lines stand until the orchestrator's correction row.
```

### 3. A batch answer the person writes while a stage's commit is under way can be committed without its row

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/stage-commit.ts:85`, `apps/desktop/src/daemon/stage-commit.ts:92`, `apps/desktop/src/daemon/daemon-word.ts:319`, `apps/desktop/src/daemon/daemon-word.ts:629`
evidence: read `apps/desktop/src/daemon/stage-commit.ts:70-92`, `apps/desktop/src/daemon/daemon-word.ts:296-321`, `apps/desktop/src/daemon/daemon-word.ts:628-636`, `apps/desktop/src/daemon/worktree-stands.ts:266-285`
```

Why it matters: `commitRecords` runs in the worktree's commit turn, `inWorktree`, which queues on `wordCommits` (`daemon-word.ts:629`). It reads the record and writes the rows at `stage-commit.ts:85`, then runs `commitPaths` at `stage-commit.ts:92`. `commitPaths` stages the record as the file stands at its `git add`. The person's answer is written by `personWrote`, which queues on a separate map, `this.words` (`daemon-word.ts:319`), and does not wait for that commit turn. An answer written between line 85 and the `git add` therefore reaches HEAD inside the stage's commit, without its row. The commit of the person's word then queued by `tryWord` finds that HEAD's record holds the answer, so it owes nothing, and the row stays `open` for good, as in finding 2. The window holds the git processes between the two lines (`fileAt`, `uncommittedPaths` for a corrected pass, and `whyNoCommit` before the `git add`). S8 of `frame/design.md` gives the case where this can happen: an answer written while the work item's chain runs. The word's own commit has no such window, because the batch answers each work item once and that write is what queues the commit. No case was written for the window, so this finding rests on reading the code.

```text
Choose one, and name the choice in the close:

(a) Order the person's write after a commit turn under way: personWrote's write (daemon-word.ts:300-318)
    runs inside inWorktree(worktree, ...) as well as after the worktree's earlier words in this.words,
    so a write waits for a stage's commit and the next stage's commit carries it with its row. The
    answer's `done` then waits for that commit, which the commit's five-minute bound limits.
(b) Make the rows owed from HEAD's own two files: an answer of a framer's question of the batch that
    HEAD's record holds while HEAD's row of it still reads `open` owes its row at the next commit Owlery
    makes. This also writes the rows that finding 2 and S10 leave open, rows an earlier build left
    among them, so it changes S10 and *Scope* Out of frame/design.md, and the orchestrator decides it
    by a correction row before the fix.

Either way, a case in apps/desktop/test/chain-start.test.ts or frame-answers.test.ts writes the answer
between the row's write and the commit's `git add`, for example with heldGit holding `git add`, and
reads both files at the commit.
```

```iadd
verdict: fixed ad68ab95f
answer: Path (a), as the orchestrator chose: `personWrote` runs its write inside `inWorktree(worktree, ...)` after the worktree's earlier words (deaf964aa), so a commit the daemon has under way in the worktree, a stage's or the commit of an earlier word, ends before the word is written, and the next commit writes the row with the answer. The window also stood in the commit of an earlier word of the person's (a reversal, a park's answer or a step marked taken), which writes the rows and then stages the record as a stage's commit does; the same line closes it. The case, in `apps/desktop/test/daemon-word-questions.test.ts`, opening "writes an answer of the batch only once a commit under way in the worktree has ended", holds the commit of the answer to a park inside the window with `heldGit` holding its `git add`, after it wrote the rows its record owed, while the person answers the batch, waits 300 ms, releases, and reads `frame/questions.md` at HEAD once HEAD's record holds the answer. It opens the window in the word's commit and not in a stage's, since a chain of the daemon's parks while its record holds an open question of the batch (the case of `chain-start.test.ts` opening "parks a running chain", read). Shown red against the code before the fix with `agentic red --from b494624da --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-word-questions.test.ts -t \"writes an answer of the batch only once a commit under way\"'" apps/desktop/src/daemon/daemon-word.ts`, last line `agentic red: red (exit 1 with the paths as b494624da holds them, exit 0 at HEAD 21d8558c0; ...)`, failing on the race's line: HEAD's row read `| **main** | open |` where `answered 2026-11-30 by the person: **release**` was expected. A first red run failed on a line that was not the race's (`git show HEAD:...decisions.md` before any commit held the file), and 21d8558c0 makes the wait read the record only once HEAD holds it. The one mutant of the change, the write taken out of the turn, is the code before the fix, which that red run ran. The `done` of a word now waits for that commit, which the commit's five-minute bound limits, and the protocol's comment on `reverseDecision` says so. The narrow set found two cases of `apps/desktop/test/daemon-word.test.ts` that pinned the old order, each sending a word while a hook held an earlier commit and waiting for its `done` there; no document stated that order (`docs/architecture.md` searched for it). ad68ab95f rewrites them: the case opening "commits nothing where the worktree leaves its branch after a word was written" now holds the word's own commit with `heldGit` at its read of `HEAD:<record>` and detaches HEAD there, which keeps its subject (the word written, `done`, no commit, the branch unmoved, the log line); the case opening "makes the commits of one worktree one after another" now holds that two reversals sent while a hook holds a commit get no `done` within 300 ms, and are each committed in a turn of their own once it ends (three commits of one reversal each, in place of one commit of both). Run with `agentic red --from b494624da` over `apps/desktop/src/daemon/daemon-word.ts` and both cases, last line `agentic red: red (exit 1 with the paths as b494624da holds them, exit 0 at HEAD ad68ab95f; ...)`: the second case fails against the code before the fix on its line `expect(c.messages.some((m) => m.type === "done" && m.requestId !== 1)).toBe(false)`, and the first passes there, since its subject, a commit refused off the branch, is not what the fix changed. Not closed by this fix: a stage's commit of a pane's chain command runs in its own process with no turn (`stage-commit.ts#AT_ONCE`), so the daemon's order does not reach it; `gaps.md` `## Not done` and the docs name it, and closing it needs an order across two processes that no unit of the frame names.
location: `apps/desktop/src/daemon/daemon-word.ts:297-327`, `apps/desktop/test/daemon-word-questions.test.ts`, `apps/desktop/test/daemon-word.test.ts`, `apps/desktop/src/shared/protocol.ts`, `docs/architecture.md`, `docs/architecture.ko.md`
```

## Confirmations

What matched: the change does what the issue asks on the path the issue names. Read `apps/desktop/src/daemon/daemon-word.ts:526-530`, `apps/desktop/src/daemon/frame-answers.ts:77-108`, and the case at `apps/desktop/test/daemon-word-questions.test.ts:262-294`, which sends `answerBatch` to a daemon and reads both files at the commit the daemon made. An option chosen and an answer the person typed both end with the row's `Status` naming the block's answer, in the same commit as `decisions.md`. Findings 1 to 3 name where the answer reaches HEAD without its row.

What matched: what worked before still works. `framerQuestions` reads the rows as before the refactor: `openRows` at `apps/desktop/src/daemon/frame-questions.ts:71-73` keeps only open rows a person answers (fixed in `eebacb29b`), `rowQuestion` at `frame-questions.ts:178-185` is the old mapping moved unchanged, and the throws of `tableRows` for a row a person answers are the old ones, in the old order. Read. `apps/desktop/test/decision-record-text.test.ts:405-406` holds the rows a measurement and the work answer out of the batch.

What matched: the seams the diff touches are held by the build's mutation claims in `trail/phases/phase-1.md`, read as claims. Each replaced text is the seam itself, and each command runs the modules on both sides. They are the carry flag forced false and the write removed in `daemon-word.ts`, red on `test/daemon-word-questions.test.ts -t 1034`; `framed` left out of the files in `stage-commit.ts`, red on `test/chain-start.test.ts -t 1034`; and the `questions.md` path removed in `word-commit.ts`, red on `test/word-commit.test.ts`. The round ran no break of its own.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2` named no file: no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` printed no line, so no case stands to be judged. The diff names no path of a machine and no other product.

## Nits

| What differs | Location |
|---|---|
| S6's *Verifiable how* cell names "one of `apps/desktop/test/daemon-word-questions.test.ts` for a row changed by hand", and the build added no such case. The promise is held at the unit level by `apps/desktop/test/frame-answers.test.ts:138` (file left as it stood, the log line, no throw) and by `apps/desktop/test/word-commit.test.ts:70` (the commit's paths without the file). | `agentory/threads/1797542330-an-answer-in-the-batch-leaves-its-row-open/frame/design.md:69` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck at the target: the round ran none of them (contract rule 2), and the build's runs in `trail/phases/phase-1.md` are its claims. The suite is `unverified`. | the broad gate | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_frame_answers.test.ts` in `apps/desktop`, a probe file of four cases on a temporary repository whose frame and batch are committed and whose record holds the answer `No` to question 1, deleted after the run | `Tests  4 passed (4)`; each case printed what it saw. P1, two rows that read alike, a first try, the title line changed, a second try: `{"first":true,"second":true,"statuses":["answered 2026-12-18 by the person: **No**","answered 2026-12-18 by the person: **No**"],"lines":[]}`. P2, one row, the same steps: `{"first":true,"second":false,"statuses":["answered 2026-12-18 by the person: **No**"],"lines":["work item 1-b: the row of a framer's answer was not written: no open row of questions.md asks question 1 as the batch asked it"]}`. P3, a first try with the title line changed by hand and not committed: `{"first":true,"edited":true,...}`, so the commit carries the hand edit too, as *Scope* item 2 of `frame/design.md` states. P4, the answered record committed with plain git, then a try: `{"after":false,"statuses":["open"]}` |

The `## Not verified` row of `gaps.md` names the proofer, and it holds. `owedFramerAnswers` (`apps/desktop/src/daemon/frame-answers.ts:42-45`) takes only an answer that the record at HEAD lacks, so an answer an earlier build committed owes no row. Probe P4 ran that path at the act level: `false`, and the row stayed `open`. The case at `apps/desktop/test/frame-answers.test.ts:67` holds it at the text level. Finding 2 names the same mechanism, because it also leaves open the row of an answer that this build's own commits did not carry.
