# Review round 5: 1798715304-what-owlery-reads-is-read-as-it-is-written

```aicd
target: 9ddcf144789cf752d15cafa44bf3996cf2fce953, fixes 14e1c5095..9ddcf1447
```

Finding 1 of round 4 is closed. A round is now refused as it is handed over wherever a later close could not be read, and never where the pass would have gone through. One `should` is left, for #2237: an inspection has the same trap in a narrower state, which `gaps.md` names.

## Findings

### 1. An inspection that leaves a fence in a list open above its verdict is accepted, and each later inspection is refused once it was paid for

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/inspection-records.ts:275`, `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/gaps.md`
evidence: executed `sectionOf` and `inspectionText` on the section below and then on a run 2 whose prose holds a closed fence of three, at d609daf30 and at the target
recurs: round-4#1
```

Why it matters: the inspector makes one slip, a closing line left out, in the list right above a `withheld` verdict.

````text
## Run 1

- Ran:
  ```sh
  npm test
  ok

(the verdict block)
````

The section is written and committed. Where the next inspector's section holds a bare line of three backticks, that line may close the fence in the list. Owlery's reader then refuses run 1's verdict, "line 10: the block may be an example, since the fence at line 6 is still open here". That stops the work item after the second inspection was paid for, and each later one stops so too, until a person mends run 1 in `inspection.md`. The lines are right this time, since nothing above them moved. The release before refused run 1 as it was handed over.

An HTML comment left open above the verdict does the same where a later section ends a comment. Of 6,918 sections with at most one slip that the target takes, 189 are such, 161 by a fence and 28 by a comment, and in each the open line stands above the verdict. `gaps.md` *Not done* says so rightly, so it is a known limit and no false sentence.

I grade it `should`: it takes a slip in one place, a verdict that is not the last, and it ends with a sentence that leads there. It can go to #2237 in these words:

````text
## 4. An inspection that leaves a fence in a list or a comment open above its verdict stops every later inspection

**What it costs.** An inspector leaves out the closing line of quoted code in a list right above its verdict, or the end of an HTML comment. The section is accepted. Every later inspection of that work item is then refused after it was paid for, until a person mends the older section in `inspection.md` and commits it. The release before refused the section as it was handed over, and #2104 brings this in.

**Where.** `apps/desktop/src/daemon/inspection-records.ts#inspectorsBlock`. A round's record is already tried with a close under each finding (`record-closes.ts#closeRefused`), and a section of an inspection is not tried with a later one below it. The fifth round's record of #2104 holds a fix.

**Done when** such a section is refused as it is handed over, with its line and what to change, held by a case, and no inspection or gate record of the history is refused for it.
````

The fix tries a small later section below the one handed over. With it none of the 189 is accepted and no other section is refused, and none of the 1,195 inspections and gate records of the history that read today is refused by the trial. The entry in `gaps.md` that opens "An inspection can still be accepted" goes with it.

````diff
--- a/apps/desktop/src/daemon/inspection-records.ts
+++ b/apps/desktop/src/daemon/inspection-records.ts
@@ inspectorsBlock, below the refusal of `got`
+  // A later section stands below this one, and its lines can end a comment or a list's fence this one leaves open above its verdict.
+  const later = refusedAt(read(`${section}\n<!-- a note -->\n\n\`\`\`\n\`\`\`\n`, [VERDICT_BLOCK]).refusals, "a later section could not be written below its section");
+  if (later !== null) throw new Error(later);
````

```aicd
verdict: deferred #2237
answer: The chain of findings is past its third, so this fix pass would take a `must` alone. The issue holds it as its fourth place, in release 0.25.0, which closes it.
```

## Confirmations

```aicd
confirms: round-4#1
```

What holds: the script of round 4 is refused as it is handed over with each of its tails, at line 33, and the section of an inspection at line 10. No trap of round 4's 2,100 is left.

What matched: the trial close is right in both directions. 32,576 records of two findings, sixteen kinds of prose and one slip each went through `roundRecordOf` and, where it took them, through `passedRecord` with both closes. No taken record had a close refused. 368 were refused by the trial alone, each named the line of the fence that is open, and in each the real pass would have failed. None of those the release before had taken.

What matched: 44 of the taken records lose finding 2, the last one, with no word. One marker line of a longer fence is left out above it, and a longer fence in a list below it ends the pair. It is the state `gaps.md` *Not done* names, and it was so at round 4.

What matched: a fence left open in a list is rightly not refused by itself. A block written below it ends the list. The state where that is not enough is met by the trial for a round, and for an inspection it is finding 1. The notes of a gate and the batches of comments hold no such state: a gate's second run was written below every set of notes that was taken, and a batch quotes each text in a fence that is longer than any in it and closed.

What matched: "Mend the record and commit it, since Owlery reads it from the branch's last commit" is true at each stop that carries it. The five places are the readings of a round, the gate, the inspection, a failed check and a batch of comments in `chain/standing.ts`, and each takes its text from git at the commit it is given. Every caller gives the head of the work item's branch: the daemon's chain and the command of a pane, the sentence of a lapsed inspection, the list of records that a move of the check would refuse, and the sending of comments. A commit made after a stop is what the next start reads.

What matched: `apps/desktop/test/pr-check-gate.test.ts` "gives one answer, in the check's gate arm" is not longer by this work. The case and its helpers did not change. The diff of the readers and of the daemon starts no process that was not started before. Six runs of the case alone at d609daf30 and six at the target, by turns, took the same processor time, 22 to 23 s and 22 to 25 s. Its time on the clock went from 24 to 33 s at d609daf30 and from 24 to 61 s at the target, so one run of the round passed the limit too. The slow runs used no more of the processor, so they waited for it. The case takes fifteen histories one after another, each with a repository, its commits and a check, and took 24 s of its 60 in the fastest run.

What matched: the history reads as at the base, 10,561 texts through the daemon's readers and 4,039 through the check's, and the trial refuses none of its 137 rounds that close no finding. 60,000 generated texts read alike in both languages.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed the seven lines of round 4 and none for a case of this range, and each stands for round 4's reason.

Cases that drive another program: none in `apps/desktop/test/chain-answers.test.ts`, `apps/desktop/test/inspection-records.test.ts`, `apps/desktop/test/role-bundle-frame.test.ts`: functions and texts called with values; `apps/desktop/test/chain-standing.test.ts`: the reader of a head over files the case commits with git, each commit ended before the read; `apps/desktop/test/record-blocks.test.ts`, `apps/desktop/test/record-lines.test.ts`: the Python readers, each run to its end

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the files of the built app, the lint and the typecheck, which the round did not run | `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/gaps.md` *Not verified* | the orchestrator's broad gate |

## Probes

| Command | Result |
|---|---|
| Round 4's script and its set of 190,080 records with one slip, at the target | each tail refused as it is handed over, 0 traps, and every other outcome as in round 4 |
| 32,576 rounds through `roundRecordOf` and then `passedRecord`, at d609daf30, 14e1c5095 and the target | *Confirmations* |
| 336,896 pairs of two sections of an inspection, the first with at most one slip, at the same three | 434 pairs stop at the second section at the target, and 6,344 at 14e1c5095 |
| The same with the fix of finding 1 | 0 stop |
| The notes of a gate with at most one slip, and a second run below them | the second run is written each time |
| `chain_check.py` of d609daf30 and of the target on this work item, eight runs each | the times of *Confirmations* |
| `pr-check-gate.test.ts` "gives one answer, in the check's gate arm", alone, six runs at d609daf30 and six at the target by turns, under a load of 13 to 23 | d609daf30: 24.6, 30.9 and 32.8 s in three, and 21.9, 23.1 and 23.2 s of processor time in the other three. The target: 23.7, 30.6 and 60.9 s, the last past the limit, and 22.0, 22.8 and 24.9 s of processor time |
| `chain-answers.test.ts`, `chain-standing.test.ts` and `record-lines.test.ts` in the clone, without the refusal by the trial close, without the sentence that says to mend, and with a fence in a list refused by itself | 7 failed of 66: the case of `chain-answers.test.ts`, four of `chain-standing.test.ts`, and two of `record-lines.test.ts`, S9's table among them |
