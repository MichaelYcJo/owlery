# Review round 2: 1798183524-a-stages-question-outlives-a-loose-file-and-the-settle

```aicd
target: 03f5a2dfb, fixes 253aba82a..e0de3eeda
```

This is the verifying round, run by the proofer of round 1 in a clone at the target. In this record "the kept commit" is the file `stage-commits/<work item id>.json` of the daemon's run folder, and `<scratch>` in a command is the round's scratch directory. Carried from round 1: where each subject of the diff stands. Every verdict was reached again at this target.

## Findings

None.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `apps/desktop/src/daemon/daemon-chain-stage.ts:393` asks whether the daemon closed after the last thing the failed stage waits for, and before the stage is listed. The new case of `apps/desktop/test/chain-failed-questions.test.ts` takes the steps of round 1's probe: a hook holds git inside the commit, the daemon closes, and the loose file still stands as the next daemon starts. That is the window of the race. The next daemon commits once, starts no session and says the pass's own failure. With the check taken out, a case fails. Of what the check could have cost, the close names both parts: a commit that owes a decision alone is now kept, and the one of a pass that ended at the usage limit is not.

```aicd
confirms: round-1#2
```
What holds: `apps/desktop/src/daemon/cut-commit.ts:180-184` goes on where the stored stage already failed with the kept commit's sentence. After a daemon's end the stored sentence is "the daemon ended while the stage ran", and after a refused commit it is the refusal, so a failure the person has not read is still said. The case of another branch goes on after one press.

```aicd
confirms: round-1#3
```
What holds: both cases stand, and each condition taken out fails a case again. The merge under way that round 1 left in `## Not judged` has a case of its own.

What matched: the fix does what the issue asks. A fix pass that asks and leaves a loose file has its question committed where a close cuts that commit too, by the first probe row and the case above.

What matched: what worked before still works. The files the diff touches were read with what they call, and `cut-commit.test.ts` and `chain-failed-questions.test.ts` passed at the target as the baselines of the round's breaks.

What matched: the tests protect the seams of the fix diff. Each of the round's six breaks failed a case.

The three choices of the fix pass, judged as code:

- **A commit that owes only a decision on an edited file is kept, but for a pass the usage limit ended.** It is right. A close there no longer pays for a second session, and the person reads why the stage failed. The kept commit names a sentence to stop with, so for a pass at the limit it would turn a chain that rests until the reset into one that waits for the person. The decision of such a pass stands written in the worktree's record, and the next commit of the record carries it.
- **`finishCut` gives `false`.** It is right. The caller goes on in the same turn and reads the head after this call (`apps/desktop/src/daemon/daemon-chain-run.ts`), so it sees the commit just made. `true` would start the turn again and drop that the person's press began the run.
- **A refused commit is dropped only where the record holds every block of it.** It is right. The blocks are taken from the change before the write, in the same turn as the commit. A decision that a hook took out of the record is now kept as a question is.

The limit in `gaps.md` *Not done* is worded as the code runs, and it can stay. The person meets a chain that did not start again and says that the worktree holds a change at the loose file. They remove or commit the file and press Start. The chain commits the question and says the round's failure over that file once, although the file is gone. The next press runs the ruling and then the round. The probe showed one question, one ruling and one commit of the question at the end, although the round that ran again asked the same. What it costs is one press and one stale sentence. Where the person commits the whole worktree in place of a removal, the question is in their commit and the chain counts it as recorded (`apps/desktop/src/daemon/cut-commit.ts#landed`, held by the case of a commit by hand in `cut-commit.test.ts`).

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no case.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The fix pass on the real path, with an agent that asks | row 2 of `gaps.md` | the orchestrator, after the rounds |
| The whole suite, the lint and the typecheck | row 1 of `gaps.md` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `PROBE_OUT=<scratch>/probe.txt node scripts/test-in-electron.mjs test/test_tmp_round.test.ts` in `apps/desktop`: a round that asks, leaves `notes.txt` and is cut by `d.close()` while a hook holds the question's commit; then the next daemon, the file removed, and two presses of Start | The next daemon said "The chain did not start again after the daemon's end. The worktree holds a change no commit holds, at notes.txt." and kept the commit. The first press committed the question and said "Review round 1 failed: the worktree holds a change no commit holds outside the work item's directory, at notes.txt.", with no session. The second ran the ruling and the round. At the end: one question, one ruling, one commit of the question |
| The same probe with the file committed by `git add -A` in place of the removal | No result: the probe waited for a commit of the question by Owlery, and the person's commit had taken the question in. What follows was read, and rests on the case named above |
| `agentic mutate apps/desktop/src/daemon/daemon-chain-stage.ts` with `--tests` running `test/chain-failed-questions.test.ts --bail 1`: 1 the closed check removed, 2 the commit kept at the usage limit too, 3 ` && written()` removed, 4 `stage.kind === "build" && ` removed | 4 mutants, 4 red |
| `agentic mutate apps/desktop/src/daemon/cut-commit.ts` with `--tests` running `test/cut-commit.test.ts --bail 1`: 1 `failureAlone` taken out of the comparison, 2 `return true` in place of `return false` | 2 mutants, 2 red |
