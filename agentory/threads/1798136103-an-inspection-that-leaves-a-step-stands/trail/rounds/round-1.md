# Review round 1: 1798136103-an-inspection-that-leaves-a-step-stands

```aicd
target: 503922b40 against release/next
```

## Findings

### 1. The work item's view still says that any later commit lapses an inspection, right beside an inspection that "Mark taken" just left cleared

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/renderer/index.html:1443`, `docs/product.md:7`, `docs/product.ko.md:7`, `docs/design.md:555`, `docs/design.ko.md:555`
evidence: executed `git grep -n -F -e 'lapses if' -e '그 뒤에 커밋이 들어오면' -- . ':!agentory'`
```

Why it matters: the inspection's place at a view's foot shows the note "An inspection binds to one commit and lapses if another lands after it." at every state. After this work a person presses "Mark taken", a commit lands after the inspected one, and the same place goes on saying that the inspection is cleared. So the note is false at the moment the changed rule is met, about the person's own act. `docs/design.md:555` and its Korean edition quote that note as the model of a fact said as a fact, and `docs/product.md:7`, with its Korean edition, says "it lapses if any commit lands after it".

The build corrected this same fact in `docs/product.md:27` and `:35` and in `README.md:71`, so the tree now holds both statements, two of them in one document. The note was already loose for the closing records Owlery commits itself. R1 of `frame/design.md` lists none of the five places, and the searches of phase 3 print none of them: they ask for "lapses it" or "lapse the inspection", and these read "lapses if". The command above prints the five places and nothing else. It is a search on words, so a statement in other words escapes it. I also read each sentence of `docs/aicd.md`, `docs/architecture.md`, `docs/design.md`, `docs/product.md`, `docs/roadmap.md`, `docs/testing.md` and the role bundle that says "lapse" or "closing record", and found no other false one.

```text
apps/desktop/src/renderer/index.html:1443
  <span class="note">An inspection binds to one commit and lapses if a later one changes more than the closing records.</span>

docs/design.md:555 and docs/design.ko.md:555, the quoted sentence, in English in both
  "An inspection binds to one commit and lapses if a later one changes more than the closing records."

docs/product.md:7, the second sentence
  The inspection is bound to one commit, and it lapses if a later commit changes more than the closing records.

docs/product.ko.md:7, the second sentence
  검수는 커밋 하나에 묶이고, 그 뒤에 마감 기록보다 많이 바꾼 커밋이 들어오면 효력을 잃습니다.

frame/design.md: the two sentences of docs/product.md and docs/product.ko.md, and the two of docs/design.md
and docs/design.ko.md, join `## Rule changes`, and the five places join the table of R1.
```

```aicd
verdict: fixed ed37c6ac9
answer: The five places now say that an inspection lapses if a later commit changes more than the closing records, in the round's words. A second list of the sentences, made by their subject and not by the old wording, found four more in `docs/product.md`, each with its Korean edition, that said it of any commit; those are corrected too. The four sentences of the round's finding and the eight found here joined `## Rule changes`, and all the places joined R1. A new case of `apps/desktop/test/themes.test.ts` holds the window's note to both editions of `docs/design.md`. The list is a sample of the sentences, not all of them.
```

### 2. Where the base names a check in `Test runner`, no case holds that a step beside a verdict leaves the commit the next inspection is owed on

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/chain/standing.ts:375`, `apps/desktop/test/left-steps.test.ts:219`
evidence: executed `node scripts/test-in-electron.mjs test/left-steps.test.ts test/chain-test-runner.test.ts test/chain-left-steps.test.ts test/chain-standing.test.ts` with `closingIn(worktree, from(directory))` of line 375 read as `(path) => closingRecord(path, from(directory))`
```

Why it matters: `standingOf` reads the commit an inspection is owed on in two places, line 370 where the broad gate runs on the machine and line 375 where the base names GitHub's check. The code of both is right. With the second broken, all 102 cases of the four files pass. S3 of `frame/design.md` promises the same commit whatever the verdict reads, and its case makes a base that names no check, so it reaches line 370 alone. The build's break of `standing.ts` changed the walk under those same cases, so its red shows line 370 alone too.

What a later edit could lose unseen: after a `withheld` or an `undecided` verdict that leaves a step, the next inspection would be owed on the verdict's own commit, and `chain/step.ts#unconfirmedBy` would no longer find that the verdict named the commit owed, so a verifying round the verdict owes would be skipped for an inspection.

The case below was run in a clone. Both of its rows pass at the target and fail with the break.

```ts
// `gatedBuild` takes the keys to add to config.json:
const gatedBuild = (holds: ((text: string) => string)[], runner: { "Test runner"?: string } = {}) => (): Made => {
  // ... and its JSON ends: "Check inputs": { "Broad gate": ["."] }, ...runner }, null, 2)

/** The same record as `held`, on a base that names the check of GitHub's that runs the suite, so the inspection is owed on the newest commit outside the closing records. */
const runs = world(gatedBuild([...BLOCKS, answered], { "Test runner": "suite" }));

  it.each(["withheld reason: the greeting has no end", "undecided question: does the greeting need an end?"])("where the base names a check in `Test runner`, a verdict that reads `%s` and adds a step leaves the next inspection owed on the commit it read (S3)", async (word) => {
    const made = await runs.copy(cleanups);
    verdict(made, [step("inspector")], word);
    const read = await standing(made);
    expect([read.testRunner, read.inspected]).toEqual(["suite", made.gate]);
  });
```

```aicd
verdict: fixed ed37c6ac9
answer: The round's case stands beside the S3 case in `apps/desktop/test/left-steps.test.ts`, on a base that names a check in `Test runner`. With the call of `standing.ts:375` broken, both of its rows fail on the commit the next inspection is owed on, and both pass at ed37c6ac9.
```

## Confirmations

What matched: the change does what the issue asks. A cleared inspection whose answer leaves a step stands and the chain goes on with one inspector, and a mark does the same; read in `apps/desktop/src/daemon/left-steps.ts`, `pr-check/lib/left_steps.py` and their callers, and run in `apps/desktop/test/chain-left-steps.test.ts`. Any other later change of `decisions.md` is judged as before, by the probe of histories below.

What matched: no history was found in which the inspection survives a change nobody inspected, and none on which the check and the daemon differ. On the line of first parents each commit that changes the file has to be a mark or the inspector's step with one more verdict, and that line has to reach the inspected commit, so the text at the head is the inspected one but for those. The probe looked for a counterexample in texts that only look like a step, in changes made together, in merges of the base and of a side branch with each strategy and with an edited resolution, in reverts, and in a base that took part of the branch.

What matched: what worked before still works. With no change of `decisions.md` in a range neither reader asks the new rule. A failed git command leaves the file judged as before.

What matched: the two merges of the base. #1824's rule on the rounds reads commits outside the work item's directory, where `decisions.md` never stands, and its rule that a gate's run counts only where the head holds its commit is asked before the new range is read (`apps/desktop/src/daemon/chain/standing.ts:357-371`). #1978's write at the read of a record gives a request in the daemon's store and commits nothing, and it gives one only where the record holds an open question of the batch (`apps/desktop/src/daemon/request-hold.ts:132`). Such a record holds its batch, so `batchOwed` stays false and no batch is written into `decisions.md` after an inspection. #1204's option on submodules reaches none of the commands the two readers build. #1971 shares no code with the rule.

What matched: the sentences the frame had not listed and the build corrected in `docs/product.md` *Foundation* and in `README.md` are true, and both editions say one thing. Finding 1 is what they leave.

What matched: the tests protect the change at each seam but the one of finding 2. The other seams' breaks were read as the phase records claim them.

One subject: `apps/desktop/src/daemon/commit-reads.ts` grew by four lines, the type a walk's reader is given and an awaited call of it; the file still holds the reads of commits and paths git answers, and the new rule stands outside it.

The candidates `case-candidates.mjs --new` prints:

- `left-steps.test.ts:177`, `:269` and `:379`, bodies alike: they stand. The first expects both arms to stand, the second expects both to name the file over a record that existed, and the third the same over a record the commit creates, which takes the other branch of the rule.
- `left-steps.test.ts:177` and `:269`, titles equal: they stand. The title is each row's name, and the two tables hold opposite answers.
- `chain-build-cut.test.ts:109` and `chain-inspection-cut.test.ts:67`, titles alike: they stand. One holds a phase's refused commit and the other an inspection's, and only the second holds the step beside a verdict.
- `chain-frame-cut.test.ts:97` and `chain-inspection-cut.test.ts:67`, titles alike: they stand, for the same reason with a frame's commit.

## Nits

| What differs | Location |
|---|---|
| The last row's grounds cite *Purpose & scope*, and the heading of `frame/design.md` is *Scope* | `frame/plan.md` *Judgments of the run* |
| The rule has a record the commit creates hold an addition; an empty file is taken too, by both readers. It holds no text, so nothing passes by it | `frame/design.md` *Data & interfaces* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The issue's two promises on the real path | `gaps.md` *Not verified*, row 2 | the orchestrator |
| The suite, the repository-wide lint and the typecheck | `gaps.md` *Not verified*, row 1 | the broad run |

## Probes

`<scratch>` is the round's scratch directory.

| Command | Result |
|---|---|
| `python3 <scratch>/test_tmp_fuzz.py <the target's pr-check> 6000 60 1`: 6000 random pairs of texts given to `left_steps.py#change` and `left-steps.ts#stepsChange`, with odd line ends, white space, fences, comments and headings put in; and 60 random histories of marks, verdicts, decisions, reverts, modes, removals, side branches, merges and bases that take the branch, given to `alone`, `since` and `chain_check.py#moved_since` and to `leftStepsAlone`, `leftStepsSince` and `lapsesSince` | No answer differed: 4221 texts read as another change, 536 as additions and 1243 as marks; 338 commits, 230 ranges whose record differs and 245 inspected commits. Each of the 58 ranges that left the record out held the inspected text but for marks and the inspector's steps |
| The same with a second seed, `2000 150 2` | No answer differed: 2000 texts, 827 commits, 569 ranges whose record differs and 612 inspected commits, and each of the 141 ranges left out held the same |
| The break of finding 2, in a clone, with the four files its `evidence:` line names | No case failed: 4 files, 102 cases passed |
| The case of finding 2, in the clone's `left-steps.test.ts`, with `-t "Test runner"` | Both rows failed with the break and passed at the target |
