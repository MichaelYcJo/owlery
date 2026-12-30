# Review round 2: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: cc796238922f823420b4e5af3827c0389c082048, fixes 06706d8a6..e28ea7aa3
```

The round answers round 1 over phase 1 alone. The path of the same 417 merged pull requests was composed at the target and held against their records by scripts that share no code with the change, and by eye for #423, #973, #1018, #1326, #1349, #1366, #1500, #1546, #1805, #1818, #2056, #2111, #2151 and #2202. The path was also composed at each of the 112 commits of #1349, #1546, #1818, #2085 and #2202 that touch their records, as a person would see it while the work ran. All eleven closes hold. The three findings below were not in round 1, and none of them draws a step that did not happen.

## Findings

### 1. A run whose record holds a paragraph Owlery's own chain wrote reads "passed, with notes", as if it held words nobody knows

```aicd
severity: should
kind: frame gap
location: `apps/desktop/src/daemon/gate-lines.ts:59`, `apps/desktop/src/daemon/gate-lines.ts:117`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/design.md:48`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/design.md:49`
evidence: executed `node <scratch>/malformed.cjs` and `node <scratch>/note.cjs`, which hand `readPath` what `gateText` writes with `leftParagraph` and with `rejectedNoteSays`
regression: round-1#5
```

Why it matters: the frame lists the forms of the gate's record as the gate's own line, the chain's sentence of an earlier run and the line of the skipped files. The chain writes two more paragraphs above a block, each by one function in one fixed form, and neither is in the list:

- `gate-leftovers.ts#leftParagraph`, what a run left running, for the run below or for the earlier run. The phase's record names this one as a limit.
- `gate-stage.ts#rejectedNoteSays`, that the pass of failure `<N>` rejected it, which `stage-records.ts#recordGate` puts above the block of the next run that passes. No record names this one.

With either, the node reads "Tests passed, with notes" and its line "Its record holds words about the run that Owlery does not read". Owlery wrote those words, and neither tells of a failure the path leaves out: the first tells of processes, and the second of a failure that has a step of its own, whose line says "The answer to it made no change of the work." So the mark that should send a person to a sentence only a person can read stands on ordinary runs of Owlery's own chain. No merged work item has either paragraph yet, so the 417 paths do not show it.

It is a line of code to read, and not words to change. The words are apt where they stand today, on #370, #960, #973 and #1013.

```text
Whether the paragraphs the daemon's chain itself writes above a block are known forms that say nothing of another run, as the line of the skipped files is, or words. The round recommends the first, for both paragraphs at once. The other choice keeps "with notes" and needs another sentence, since "Owlery does not read" is not true of words Owlery wrote.
```

The change of the first choice was run in the round's clone. The case fails without the pattern and passes with it, and the cases of `gate-lines.test.ts` and `work-path.test.ts` that stood before pass. The comment at the head of `gate-lines.ts` and the words "which no reader of the record reads as a line of its own" at `gate-leftovers.ts:384` change with it.

```ts
// apps/desktop/src/daemon/gate-lines.ts
/** The paragraphs the daemon's chain writes above a block that tell of no other run: the processes a run left (`gate-leftovers.ts#leftParagraph`), and a failure whose pass rejected it (`gate-stage.ts#rejectedNoteSays`), which its own record tells of. */
const CHAIN_WORDS = /^(?:Once its command had ended, (?:the run below|the earlier run) left (?:1 process|[1-9][0-9]* processes) running: .+|Once its command had ended, the processes (?:the run below|the earlier run) left were not read: .+|The fix pass of failure [1-9][0-9]* of this check, `[^`]+`, rejected that failure: it made no change of the work for it\. The run below passed on a tree that record still holds)\.$/u;

      words ||= !SKIPPED_LINE.test(line) && !CHAIN_WORDS.test(line);

// apps/desktop/test/gate-lines.test.ts, under "words beside a block"
  it("are none where the chain itself says what a run left running, or that a pass rejected an earlier failure", () => {
    const process = (pid: number) => ({ pid, command: `/bin/sleep ${String(pid)}`, age: "00:05", cpu: "0:00.01", end: { ended: "SIGTERM" as const } });
    const lefts: Leftovers[] = [{ left: [process(501)] }, { left: [process(501), process(502)] }, { unread: "`/bin/ps` exited with code 1" }];
    for (const left of lefts) {
      expect(told(leftParagraph(left, "below") ?? "", block(1)).runs).toEqual([["block", 1, null]]);
      expect(told(earlier(1), leftParagraph(left, "earlier") ?? "", block(1)).runs).toEqual([["block", 1, null, "rerun"]]);
    }
    expect(told(rejectedNoteSays({ number: 12 }), block(1)).runs).toEqual([["block", 1, null]]);
  });
```

```aicd
verdict: fixed 9fdce39ee
answer: A paragraph Owlery's own chain writes around a run is no note: `gate-lines.ts` knows those sentences by `CHAIN_WORDS`, and a run beside them reads "passed". A case holds it and is red without it.
```

### 2. A step of the tests or of an inspection does not say which run it is, so a press on "Inspection withheld" can only open the line of the newest inspection

```aicd
severity: should
kind: handover mismatch
location: `apps/desktop/src/shared/protocol-path.ts:145`, `apps/desktop/src/shared/protocol-path.ts:157`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/design.md:206`
evidence: executed `node <scratch>/line.cjs`, `composeBack` over two runs of the gate and two inspections; executed `python3 <scratch>/misc.py`, the count over the 417 paths; read `apps/desktop/src/shared/inspection-sheet.ts:276`
```

Why it matters: *Scope* item 6 and S12 have a press put the inspection sheet in front at that step's own line. For a review, its fixes and a phase, the record's path or the number names the line. One file holds every run of the gate and one every inspection, so their steps differ in no field that names the run. The sheet has a line for each such stage of Owlery's chain, all of kind `gate` or `inspection`, of one round and of one record, and what tells them apart is `read`, the commit the stage read. The probe's sheet had four lines, two of each kind, equal in kind, round and record and different in `read`. H1 gives neither step a commit, though the reader holds it at each place that makes one.

So a person who presses the first "Inspection withheld" of a work item that was cleared later is put at the inspection that cleared it, with that one's model, time and cost. Of the 417 merged work items 222 hold inspections of different outcomes and 256 more than one run of the gate. A work item that ran outside Owlery's chain has one line for the file, so the wrong line comes with the work items the chain runs.

Phase 2 builds the press now, and phase 6 has the board open the same step. The field costs two lines of the type and three of the reader today.

```ts
// apps/desktop/src/shared/protocol-path.ts, in TestsStep and in InspectionStep, and in both rows of H1's text
  /** The commit it ran on, as its record names it, whole or shortened, by which a client finds its own line of the inspection sheet, since one record holds every run. No word of a step says it. */
  commit: string;

// apps/desktop/src/daemon/work-path.ts
// failureSteps:    answer: close?.verdict ?? "open", notes: false, commit: failure.head }
// gateSteps:       answer: null, notes: block !== null && run.notes, commit }
// inspectionSteps: says: says === null ? null : unmarked(says), commit }

// The press of phase 2 then takes, among the lines of the step's kind and record, the newest whose `read`
// and the step's `commit` name one commit, and the newest of all where none does.
```

```aicd
verdict: fixed 0bb104c0b
answer: A step of the tests and of an inspection names the commit it read. A press opens the line of the sheet that read that commit, and the newest one of the record where none did; the window's side is d5d24a7a0, with a built-app case in 659a97dd7 over two inspections and two runs.
```

### 3. The whole line of an inspection that did not clear the work is a paragraph for the pointer and a screen reader

```aicd
severity: should
kind: frame gap
location: `apps/desktop/src/shared/path-words.ts:152`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/design.md:207`
evidence: executed `python3 <scratch>/misc.py`, the length of each whole line of the 417 paths
```

Why it matters: H2 puts the verdict's reason into the line after a colon, with no bound. S13 makes that line the name of the step to a screen reader, and the pointer's title is the same text. A reason is written for the session that has to answer it. Of the 301 reasons in the paths 297 are longer than 300 characters, the median is 801 and five pass 2000, and 198 are one sentence, so the first sentence is no bound either. In 217 of 417 work items at least one such line is longer than 300 characters, of coordinates and words of the method for the most part, and #1018 has three of 1334 to 1672. The other kinds stay short enough: the median is 238 characters for a review, 284 for fixes, 156 for a phase and 49 for a run of the tests, and a review's sentences before the problems' titles have a median of 48 and at most 208.

It is no false sentence and it moves no type, so it can be answered in phase 2, with the strip on the screen.

```text
How much of a verdict's reason the whole line says. The round recommends a bound: the reason up to 200 characters, cut at the end of a word with "…" after it, since the press opens the record with the whole of it. The bound stands in `path-words.ts`, so the strip and the board say the same. Leaving it whole is the other choice, and then S13's name of the step and the pointer's title have to part.
```

```aicd
verdict: fixed 6c619a4b4
answer: The whole line of an inspection that did not clear the work says at most 200 characters of its reason, cut at a word, and the record one press away holds the rest. The cut at a comma is held by a case since ba361d1e2.
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `apps/desktop/src/daemon/work-path-reads.ts:31` lists the line by the commits' dates between two lines git leaves unordered. #1818 now reads Plan, Phase 1, Phase 2, Review 1, Fixes, Review 2, Fixes, Tests, Inspection, Phase 3, Review 3, Fixes, Review 4, as its commits do. Over the 417 paths one pair stands against the dates, the fixes of review 2 of #1628, whose commit is 85 seconds older than the one that review read. The frame has fixes stand after the step they answer, so it is right.

```aicd
confirms: round-1#2
```
What holds: each of the 218 links by `recurs:` in the records stands in its review's `returns`, with the problem's own number, and is said only where no other link of the problem names that review. An independent reading of each round record gave 86 links by `reopens:`, 329 by `regression:` and 218 by `recurs:`, with no difference from the paths.

```aicd
confirms: round-1#3
```
What holds: a failure closed `fixed` gives "Tests failed", "Fixes" and then the run that passed, a batch closed so gives "Sent back" and "Fixes", and `unverified` names either. The first says "The broad gate, the run of all the tests, failed. A fix answered it." and the second "1 comment from the person was sent back to be answered. It was fixed." No merged work item has a record of either kind, so the round's made records and the cases are what shows it.

```aicd
confirms: round-1#4
```
What holds: `trail/gate.md` and `inspection.md` with no block, and both empty, are named as not read, and so is a file of the three numbered folders under another name.

```aicd
confirms: round-1#5
```
What holds: the round grouped the lines and the blocks of 416 gate records by its own rule and found no difference from the paths: 649 runs passed, 113 passed on a rerun, 44 failed, 14 failed only as the base does. Words in no form stand above four runs, of #370, #960, #973 and #1013, and each is a sentence a person has to read. Finding 1 is a regression of this close and not a failure of it.

```aicd
confirms: round-1#6
```
What holds: each problem that a later review reopened says so on its review and on the fixes that closed it, in 417 paths with no difference from the records. #2202 says of review 7 "It came back in round 8."

```aicd
confirms: round-1#7
```
What holds: #1018 and #423 list no option as not taken where the answer is in other words. An answer that opens with an option's name lists the others alone, and "Open" and "open, the default stands" give a question with no answer.

```aicd
confirms: round-1#8
```
What holds: all 283 lines that name a problem's fix as what brought a new one name a problem that its record closes as fixed. The links whose record names a round alone say "came from a change made after", as #2202's review 11 does of round 9.

```aicd
confirms: round-1#9
```
What holds: a phase whose Status cell names its fix too stands before the review (`apps/desktop/src/daemon/work-path.ts:410`), in the round's made record and in #1317.

```aicd
confirms: round-1#10
```
What holds: of 265 questions of a frame's table none stands at another place than the first commit of the branch that added its row, by a reading of each version of the file. 16 stand after a review, #1349's, #1546's and #1805's among them, where their runs asked them.

```aicd
confirms: round-1#11
```
What holds: a plan changed "after round 0" says "The plan was changed, and its record names no review it was changed after.", in the made record and in #1018.

What matched: the gaps the build filled, in `trail/phases/phase-1.md`. Each says what the code does, and each is the reading the round would have taken: two runs at one commit where one failed for good, no count of files for the chain's sentence, a row with no number under "Order unknown", and a question asked after a part merged after "Earlier part", as #2204 shows.

What matched: the merge of the base. It has no conflict, and nothing it brought changes a reader of the path or a sentence the work wrote.

What matched: a path in the middle of a run. At each of the 112 commits the last step is the one the commit recorded, and `unverified` names the fixes from the commit that closes a review until the next one, and nothing else.

What matched: H1 for the phases to come, but for finding 2. An edge of H4 has its pair of steps and its kind in `returns`. "Fixes not read yet" of H5 has its step in `unverified`. The arrows and the rings read `buildAfter` and `order`, and the crafter's place reads `phases`. A question needs no number, since its press opens the record's top.

What matched: the bound of a reading. The largest answer of the 417 is 19,969 bytes and the slowest took 246 ms, with a median of 81.

One gap in the cases that is no finding: with the place of the answered step taken out of the order of fixes that share a commit (`[own, placed.rank, found, placed.number]` in `apps/desktop/src/daemon/work-path.ts`), the cases pass and none of the 417 paths changes. Only fixes of two kinds in one commit would show it.

One limit of a window beside a later daemon: `fixesSay` and `testsSay` say an empty sentence for an `answers` or an `answer` this build does not know, where a link of an unknown kind has a sentence. The frame asks for a sentence for the link alone, and nothing breaks.

The lines of `case-candidates.mjs --new 0be7aa1e4`, each judged:

- `paired bodies` of `path-plan.test.ts:10` and `path-words.test.ts:90` with `merge-message.test.ts:18`, `page-truth.test.ts:10`, `quiet-text.test.ts:113`, `quiet-text.test.ts:156` and `routing-declaration.test.ts:111`: each stands. They share the form of a table of rows and one `expect`, and call different units with different facts.
- `paired titles equal`, `work-path.test.ts:378` with `chain-start-refusal.test.ts:132`: stands. The title is `%s`, and each row brings its own name.
- The same with `cut-files-merge.test.ts:210`: stands, for the same reason.
- The same with `git-programs.test.ts:799`: stands, for the same reason.
- The same with `left-steps.test.ts:180`: stands, for the same reason.
- The same with `left-steps.test.ts:285`: stands, for the same reason.
- The same with `stay.test.ts:20`: stands, for the same reason.

One subject: `apps/desktop/test/fixtures/work-path/1798318086.json` holds the trimmed records of one work item. One subject too: `apps/desktop/src/renderer/renderer.ts`, two lines longer than at the base, for the one entry that takes the new message.

Cases that drive another program: none in `apps/desktop/test/acts.test.ts`, `apps/desktop/test/gate-lines.test.ts`, `apps/desktop/test/path-short.test.ts`, `apps/desktop/test/path-words.test.ts`, `apps/desktop/test/work-path.test.ts`, `apps/desktop/test/path-records.ts`: functions of the case's own process; `apps/desktop/test/work-path-reads.test.ts`: the reads of a repository whose every git the case starts and waits for; `apps/desktop/test/fixtures/work-path/1798317026.json`, `apps/desktop/test/fixtures/work-path/1798318086.json`: held records

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite at the target | `apps/desktop` | the broad run |

## Probes

| Command | Result |
|---|---|
| `node <scratch>/drive.cjs`, `readWorkPath` over 659 merged pull requests at the target | 417 composed, no error |
| `python3 <scratch>/check2.py`, the links, what came back and the commits of fixes, read apart from the code | no difference |
| `python3 <scratch>/gate2.py`, the runs of each gate record by its own grouping | no difference in 416 records |
| `python3 <scratch>/q2.py`, the first commit of each row, from every version of the file | 265 questions, none at another place |
| `python3 <scratch>/misc.py`, the closes behind each "came from the fixes of", the outcomes and the lengths | 283 of 283 closed as fixed; the counts of findings 2 and 3 |
| `node <scratch>/mid.cjs 2202 1546 1349 1818 2085`, the path at each commit that touches the records | 112 paths, no error |
| `node <scratch>/malformed.cjs`, round 1's records that are empty, renamed, without a block or in free words, and what `gateText` writes | the closes of findings 3, 4, 6, 7, 9 and 11 hold; finding 1 |
| `node <scratch>/note.cjs`, a passed run below `rejectedNoteSays` | "passed, with notes" |
| `node <scratch>/line.cjs`, `composeBack` over two gates and two inspections | four lines, equal by pairs but for `read` and the model |
| `node scripts/test-in-electron.mjs test/gate-lines.test.ts test/work-path.test.ts test/path-words.test.ts test/path-short.test.ts`, with the changes of findings 1 and 2 | 145 passed; the type check then names two test files whose made inspections lack the new field |
| `agentic mutate apps/desktop/src/daemon/work-path.ts`, six breaks the phase's record does not name | four red. One that stood takes away a sort whose input is sorted already, and the other is the gap above |
| `node <scratch>/drive-brk.cjs`, the same drive with that last break | no path changes |
| `agentic mutate apps/desktop/src/daemon/gate-lines.ts`, two breaks the phase's record does not name | both red |
| `node apps/desktop/scripts/case-candidates.mjs --new 0be7aa1e4` | exit 0, seven lines, judged above |
| `node scripts/file-sizes-notice.mjs --grew 0be7aa1e4` | exit 0, two files, judged above |
| `node scripts/documents-check.mjs` | exit 0 |
