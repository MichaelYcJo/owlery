# Review round 2: 1796707074-the-role-bundle-has-weighed-none-of-agenticseal-0-51-1-to-0-52-0

```iadd
target: 377d3f19, fixes 62ac9858..377d3f19
```

This is a verifying round. It read the whole range since round 1's target, `62ac9858..377d3f19`. The range holds the framer's fold `5581299b`, the fix pass `559503a4`, `21cd31f8` and `dc00daa7`, the close blocks `377d3f19`, round 1's record `f1a45255`, and `133e6c67`, which takes a machine path out of phase 3's record. The fix pass says it did not read the fold's hunks of `frame/design.md` and `frame/plan.md` or its own test hunks in its `agentic range` output. This round read each of them: the fold with `git diff --word-diff=plain 62ac9858..377d3f19` over the frame, and the code and test hunks with `git diff 62ac9858..377d3f19 -- apps/`. Then it read `frame-questions.ts` and `frame-batch.test.ts` whole at HEAD.

Carried from round 1 without being established again: the AgenticSeal commits each row of *The changes weighed* weighs, and S14's run of `node scripts/agenticseal-changes.mjs`. No path of `taken.json`, `scripts/` or the version's files changed in the range, so no check of those facts fails. Every verdict below was reached again at HEAD.

## Findings

### 1. H2 and a `chosen` row still say every word of a named row reaches the person, and a default cell's words before its bold name reach nobody

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796707074-the-role-bundle-has-weighed-none-of-agenticseal-0-51-1-to-0-52-0/frame/design.md:128`, `agentory/threads/1796707074-the-role-bundle-has-weighed-none-of-agenticseal-0-51-1-to-0-52-0/frame/plan.md:29`, `apps/desktop/src/daemon/frame-questions.ts:111-115`, `apps/desktop/test/frame-batch.test.ts:91-100`
evidence: executed `pnpm --filter @owlery/desktop run test test/test_tmp_round2_frame_questions.test.ts` (probe, case "default cell with words before its first name"); executed `git grep -n -F "reaches the person" -- agentory/threads/1796707074-the-role-bundle-has-weighed-none-of-agenticseal-0-51-1-to-0-52-0 apps/desktop/src` and `git grep -n -F "before the person" -- agentory/threads/1796707074-the-role-bundle-has-weighed-none-of-agenticseal-0-51-1-to-0-52-0/frame agentory/threads/1796707074-the-role-bundle-has-weighed-none-of-agenticseal-0-51-1-to-0-52-0/changelog.md apps/desktop/src`; read `apps/desktop/src/daemon/frame-questions.ts:106-124`
reopens: round-1#2
recurs: round-1#2
```

Why the close of round 1's finding 2 does not hold: that finding said H2 claims every word of a row reaches the person, and a named row drops some of them. The fix carried the two texts the finding named. It did not carry a third text of the same row. So the claim is still false, now in the fold's new words.

The unit both findings share is `namedOptions` in `apps/desktop/src/daemon/frame-questions.ts`. Round 1 named `frame-questions.ts:97-111`, which was `namedOptions` at `62ac9858`.

What the frame says at HEAD:

- H2 ends "So the text of a row's `Summary`, `Question`, options and default cells reaches the person in either form, but for the `Summary` cell of a row asked in the older form by its `Question` cell." (`frame/design.md:128`).
- The `chosen` row on a named row's other words ends "the older reading keeps each of those cells before the person, and the named reading now does too" (`frame/plan.md:29`).
- The next row, "Narrow H2 to name the words of a named row that reach no person", is `rejected` (`frame/plan.md:30`). So the frame decided that no word of a named row is lost.

What the code does: `namedOptions` takes the default from the first bold span of the `Default until answered` cell, wherever that span stands in the cell (`frame-questions.ts:111-115`). It carries only the text after that span (`:121`). The text before it is read by nothing. H2's test for a named row agrees: "the first bold span of the `Default until answered` cell names one of them". It does not ask the cell to open with that span.

The probe wrote the batch for the row `| Q1 | Which pass? | How many passes? | a person | **Fast**: one pass. **Slow**: two passes. | We go with **Slow** for now | open |`. The record read with no refusal. It held `default: Slow` and `Slow` implying "two passes. for now". The words "We go with" stood nowhere in it.

H1 says the default cell opens with the bold name, so this row is outside H1's form. But the frame's own rows argue that such a slip must not lose words. `frame/plan.md:31` rejects having the framer's text bar extra words, because "a framer that writes them anyway loses them unseen, since a slip of the form is refused nowhere". A default cell that opens with words is that slip. The inspector withholds on a frame sentence that HEAD contradicts, and H2's last sentence and `plan.md:29` are both such sentences.

The searches printed `design.md:128` and `plan.md:29` as the statements of the claim. They also printed `plan.md:25` and `:28`, which state the older reading and are true. Lines in round 1's record and in `plan.md:80` and `:83` quote earlier wording. The searches use two wordings, so they are a sample under contract rule 12. A statement of the claim in other words would escape them.

Fix: hold the default cell to H1's form. A default cell that does not open with its bold name makes the row unnamed. The older reading then offers `Default` implying the whole cell, so every word reaches the person, and H2's sentence and `plan.md:29` become true as written. This narrows which rows count as named. The framer folds H2's test for a named row and S10's given, and the fix pass changes the code and adds the case. One alternative keeps such a row named and carries the default cell's words before the name into what the default implies. The framer chooses between the two. The snippet below is the first.

```ts
// apps/desktop/src/daemon/frame-questions.ts, namedOptions, in place of the two lines that read `first` and `named`:
  const first = fallback.matchAll(BOLD).next().value;
  // The default cell opens with the bold name of its option (the template's form); a cell with words before that name is asked in the older form, which puts the whole cell before the person.
  const named = first?.index === 0 ? first[1] : undefined;
```

```text
apps/desktop/src/daemon/frame-questions.ts, the docstring of namedOptions:
"and the first span in bold of the default cell names one of them" becomes
"and the default cell opens with a span in bold that names one of them".

apps/desktop/test/frame-batch.test.ts, the it.each of S10 (lines 91-96), one entry more:
["a default cell with words before its name", OPTIONS, "We go with **Slow** for now"],

frame/design.md H2:
"and the first bold span of the `Default until answered` cell names one of them"
becomes "and the `Default until answered` cell opens with a bold span that names one of them".

frame/design.md S10:
"or whose default cell holds no bold name or names none of the options first"
becomes "or whose default cell does not open with the bold name of one of the options".
```

The S10 entry is the case of the new guard. A mutant that drops `first?.index === 0` fails on it, because the row is then named.

```iadd
verdict: fixed 5d4f861d
answer: The framer folded H2, S10 and the plan's rows at a710bca1; this pass holds the code to that fold. namedOptions in frame-questions.ts names the default only where the default cell's first bold span stands at index 0 of the trimmed cell, so a cell with words before its name makes the row unnamed and asked in the older form, with the whole cell as what `Default` implies; the tail after the name stays. The renamed entry "a default cell that opens with a name that is none of the options" and the new entry "a default cell that holds words before its name" ("We go with **Slow** for now") are in S10's it.each; the new one was seen red against frame-questions.ts at a710bca1 by the scratch index of rule 22 (1 failed, 12 passed), and agentic mutate ran 2 mutants of the guard, both red. The class is the unit's paths, listed by the parts of a row's cells that reach namedOptions (the list of frame/design.md, the paragraph opening **The parts of a row H2 reads, and where each reaches the person.**) and by each result it gives framerQuestions, each with the case that holds it at HEAD, all in apps/desktop/test/frame-batch.test.ts unless named. Into it: (a) the options cell with an empty bold name, S10 entry "a name that is empty"; (b) a name that holds a backtick, entry "a name that holds a backtick"; (c) two names that are the same, entry "two names that are the same"; (d) an options cell with no bold name, the unnamed rows of the S11 case "asks a row whose `Summary` cell is empty ..." and of the S11 case on an empty `Question` cell, and the older-form rows of decision-record-text.test.ts, the case at line 408 "writes a question of the batch for each open row a person answers ... one option `Default` ... where the row names no options in bold"; (e) a default cell with no bold name, entry "a default cell that holds no name"; (f) a default cell that opens with a name that is none of the options, entry "a default cell that opens with a name that is none of the options"; (g) a default cell with words before its name, entry "a default cell that holds words before its name"; (h) a default cell that opens with a name of an option, the tail after it, and the options cell's words before its first name, the S8 case ("Two ways stand." before the first option, "an issue is filed in the milestone." after the default's name). The Summary, Question, Who can answer, Status and # cells do not reach namedOptions; they reach framerQuestions and openRows, held by the S11 cases (an empty Summary, an empty Question asked by its summary in both forms, neither refused with its line, a closed row asked nothing) and by the S13 case (a table in each form in one file). Out of it, the results framerQuestions takes from namedOptions: null gives the older form, one option `Default` implying the default cell, held by S10's entries (a) to (g) (and by the older-form rows of (d)); the named result with words before the first name and after the default's name, held by S8; the named result with neither, held by the named rows of S11 and S13. No path of the list lacks a case, and the fix drops none. The read of the range ran at 0f0f1f23: `agentic range agentory/threads/1796707074-the-role-bundle-has-weighed-none-of-agenticseal-0-51-1-to-0-52-0 --from d64803d0 --out <scratch>/range.md --fix-pass` printed "wrote: <scratch>/range.md, 370 lines" and "bound: 40 lines, printed hunks cut at it: 2". I read lines 1 to 17 (the changelog's hunk) and 140 to 251 (frame-questions.ts), and gaps.md and changelog.md whole at HEAD with the same file's tail; I did not read lines 18 to 139 (the fold's hunks of frame/design.md, frame/plan.md, frame/questions.md, which I do not write) or lines 251 to 339 (the test hunk I wrote, read through the red run). The read found no statement HEAD contradicts in a file I write. The sentence of phase-2.md that the S10 given of a row's default is "the first name" states its commit and stands. The runs: tests-reading over frame-questions.ts and frame-batch.test.ts printed 151 files; `pnpm --filter @owlery/desktop run test` over the 106 outside the app layer passed (106 files, 1429 cases), `OWLERY_BACKGROUND=1 pnpm --filter @owlery/desktop run test:app` passed (40 files, 5 skipped, 284 cases), and `pnpm --filter @owlery/desktop run typecheck` exited 0. The broad gate was not run.
location: `agentory/threads/1796707074-the-role-bundle-has-weighed-none-of-agenticseal-0-51-1-to-0-52-0/changelog.md`
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `apps/desktop/role-bundle/agents/proofer.md:161-164` names the inspector's step by its opening words, "the step opening **The parties against each other**". In Owlery's inspector that is step 3 (`apps/desktop/role-bundle/agents/inspector.md:81`), and it holds the paragraph "Read the frame against itself too." (`:91`). The case at `apps/desktop/test/role-bundle-review.test.ts:358` pins the new sentence and passed in this round's run (executed). The fold rewrote `frame/design.md` *Scope* item 2 and fact 5 to the same words. Round 1's search, run again over the proofer, the review test and the frame, printed only `frame/plan.md:83`, the orchestrator's row that quotes round 1's finding (executed). The answer's list of the other step 4 lines names other agents' step 4, which round 1 found correct. Phase 1's record now says what the proofer's text holds (`trail/phases/phase-1.md:9`, read).

```iadd
confirms: round-1#3
```
What holds: `openRows` throws "line N holds no question", naming the 1-based line, only for an open row a person answers whose `Question` cell is empty and whose `Summary` cell is empty or missing from the head (`frame-questions.ts:79-81`). `framerQuestions` asks such a row by its `Summary` cell in both forms (`:143-148`). The frame stage wraps the throw as "does not give the batch its questions" (`stages-before-build.ts:522-527`, read), which is how H2 and S11 say the frame is refused. The fold's English and Korean `to` of `## Rule changes`, S11, H2 and the changelog's batch bullet state that reading. The new case of `frame-batch.test.ts:120-143` holds each given of S11 as *Scope* item 12 asks: a named row and two older-form rows with only a summary, a row with neither cell under each head, and a closed row with both cells empty. It passed in this round's run (executed). The fix added a fallback to the summary and a guard; it replaced no mechanism and is no race. The case covers each path into the guard: a row a person answers that is not open, and a row that is open and holds a question in one cell or in neither. The fix pass says the case was seen red at `5581299b` and that the three mutants were all red. This round read those claims and did not run them again. By reading, removing the guard makes the "neither" row write `asks:` empty, and the writer then throws a message the case does not expect, so the case fails.

```iadd
confirms: round-1#4
```
What holds: the template's row reads `open` in its `Status` cell, and the lifecycle stands in a sentence under the table (`apps/desktop/role-bundle/templates/records/sdd-questions.md:5-7`, read). A framer that keeps the row's cell writes a row `openRows` asks (`frame-questions.ts:79`). The case at `apps/desktop/test/role-bundle-frame.test.ts:308-309` pins "named exactly as in the options cell | open |" and a line's end, and passed in this round's run (executed). `git grep -n -F "open, then" -- apps/desktop docs` prints no line of the bundle (executed).

```iadd
confirms: round-1#5
```
What holds: the changelog's bullet on rule 22 opens "A run against older code whose code reads git takes a clone." It labels the result `unverified` where that run also needs an installed dependency. Rule 22's second way says the same at `apps/desktop/role-bundle/skills/agent-contract/SKILL.md:311-316` (read). The batch bullet of the changelog states the folded reading of findings 2 and 3, and the code holds it: the words before the first option, the words after the default's name, the summary for an empty `Question` cell, and the refusal of a row with no question (read against `frame-questions.ts:121-148`).

What matched: the rest of the fix of round 1's finding 2 holds. For a named row whose `Summary` and `Question` cells are both filled, `grounds:` is the `Question` cell, one space, and the options cell's text before its first span, with no trailing space when that text is empty. The default option implies its own text, one space, and the default cell's text after its name, with an opening `:` removed. That matches H2's sentences on both texts (`frame-questions.ts:121-123`, `:146-148`). The probe's row with no words before the first option gave `grounds: How many passes?` exactly (executed). A default cell that holds a second bold name after its first, `**Slow**, or else **Fast**`, keeps every word, the second name's asterisks among them, and the record read with no refusal (executed, probe). That text reaches the person, so it is no defect of H2.

What matched: the S8 case (`frame-batch.test.ts:74-88`) now holds both texts of a named row. The new S11 case holds a fact no older case held. No new case repeats one of `decision-record-text.test.ts` or of the other cases of `frame-batch.test.ts` (read).

What matched: the fold left no sentence of the frame that HEAD contradicts, other than finding 1. This round read each fold hunk of `frame/design.md` and `frame/plan.md` against the code at HEAD: fact 5, the `65a8224b7` row of *The changes weighed*, *Scope* items 2 and 12, S8 to S11, H2, both `to` texts, the four new rows of *Alternatives considered*, phase 2's *Delivers* and the orchestrator's routing row (read). Fact 5 states `612fbf6f`, and Owlery's inspector was numbered there as it is at HEAD.

What matched: `trail/phases/phase-2.md` says `framerQuestions` "reads the summary only for a row whose options are named". At HEAD it also reads the summary where the `Question` cell is empty, in both forms. The fix pass left that sentence unchanged and said so. A phase record states the code of its own commit, `6177dd2e` and `523a5a5a`, and no later step acts on it (`agents/proofer.md` *A round reads the records a later step acts on*). So this round opens no finding on it.

What matched: `133e6c67` replaces the AgenticSeal clone's path in `trail/phases/phase-3.md:22` with `<AgenticSeal clone>`. That answers round 1's second `## Not judged` row (read).

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.6.0." (executed), so no file is owed a line on its subject.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The typecheck, and the files of the layer `app` that `node apps/desktop/scripts/tests-reading.mjs apps/desktop/src/daemon/frame-questions.ts` prints, 151 lines with the other layers, which this round's narrow run left out; the suite stays `unverified` | the range | the orchestrator, at the broad gate |
| The fix pass's failure of `archive-earlier-daemon.test.ts` ("Execution context was destroyed"), which passed alone and is filed as #1041. The `app` layer's files read the built app, which bundles `frame-questions.ts`, so the pass does change what that file runs, but nothing the case asserts reads the framer's questions. This round did not run it | `apps/desktop/test/archive-earlier-daemon.test.ts` | the orchestrator, at the broad gate |
| Whether the delegated merge runs while Q1 and Q2, rows a person answers, stay `open`, as round 1 asked | `agentory/threads/1796707074-the-role-bundle-has-weighed-none-of-agenticseal-0-51-1-to-0-52-0/frame/questions.md:12-13` | the orchestrator |
| How a proofer, a framer and a crafter on a real login act on the rewritten texts, and the question screen on a real hand-over (Q1, Q2) | `agentory/threads/1796707074-the-role-bundle-has-weighed-none-of-agenticseal-0-51-1-to-0-52-0/gaps.md:7-8` | the owner |

## Probes

| Command | Result |
|---|---|
| `pnpm --filter @owlery/desktop run test test/test_tmp_round2_frame_questions.test.ts`, a probe file in `apps/desktop/test` of four cases that print the record `batchAtFrame` writes, run once and removed | 1 file, 4 cases passed. Default cell `We go with **Slow** for now`: no refusal, `default: Slow`, `Slow` implying "two passes. for now", and "We go with" in no line. Default cell `**Slow**, or else **Fast**`: no refusal, `Slow` implying "two passes. , or else **Fast**". Named row with nothing before its first option: `grounds: How many passes?` |
| `pnpm --filter @owlery/desktop run test test/frame-batch.test.ts test/decision-record-text.test.ts test/stages-before-build.test.ts test/chain-frame.test.ts test/role-bundle-frame.test.ts test/role-bundle-review.test.ts test/role-bundle.test.ts test/citations.test.ts` | exit 0: 8 files, 179 cases passed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` | exit 0: no file grew past the guide |
