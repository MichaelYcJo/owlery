# Review round 1: 1798183524-a-stages-question-outlives-a-loose-file-and-the-settle

```aicd
target: 78b97a4c6 against origin/release/next
```

The merge base is `d6e569f4f`. In this record "the kept commit" is the file `stage-commits/<work item id>.json` of the daemon's run folder, and `<scratch>` in a command is the round's scratch directory.

## Findings

### 1. A daemon that closes during the commit of a failed stage's question stores the stage as failed, and the next daemon does not commit the question

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-chain-stage.ts:392`, `apps/desktop/test/chain-failed-questions.test.ts:185`
evidence: executed the probe of the first row of `## Probes`, `node scripts/test-in-electron.mjs test/test_tmp_close.test.ts` in `apps/desktop`; read `apps/desktop/src/daemon/daemon-chain-stage.ts:393-396`, `apps/desktop/src/daemon/chain-start-refusal.ts:179-187`, `apps/desktop/src/daemon/daemon-merge-pass.ts:155`
```

Why it matters: this is the issue's own case, a fix pass that asks and leaves a loose file, with Owlery quit while a hook runs on the question's commit. The probe closed the daemon there. The closing daemon wrote the fix pass into its store as `failed` with the loose file's sentence. The next daemon then refused to start the chain: "The chain did not start again after the daemon's end. The worktree holds a change no commit holds, at notes.txt." The question stood in no commit, and it stays so until the person clears the file and starts the chain.

The cause is the new `await` at `daemon-chain-stage.ts:391`. Before this work the listing of the failed stage followed the last check for a closed daemon with nothing awaited between them. Now a commit that can take minutes stands between them, and nothing asks again. A start over a loose file is let through for a fix pass only where its failure reads "the daemon ended while the stage ran" (`chain-start-refusal.ts:179`), so the stored sentence takes that way on from the next daemon.

`docs/architecture.md` *Code runs the order, the orchestrator judges* says that where the daemon ended during a kept commit the chain's next run finishes it. The docstring of `runStage` says that a daemon that closed meanwhile "stores nothing" (`daemon-chain-stage.ts:224`), and `daemon-chain-run.ts:350` and `stage-commit-kept.ts:79` say the same. The change makes the three false, and `daemon-merge-pass.ts:155` gives the reason for the rule: the next daemon may have read the store already.

`trail/phases/phase-1.md` says that this check was taken out because a case passed with it and without it. That case runs a round with no loose file, where both ways end alike. With the check back in, the same probe ended as the design has it: the next daemon committed the question with no session, stopped with the pass's own failure, and the next press ran the ruling first.

The check has one cost. Where a failed stage owes a decision on an edited file and no question, its commit is not kept, so a close during that commit now has the next daemon run the stage again, as a close during its session does. The fix pass may keep that commit too, if it judges the second session worth avoiding.

```ts
// apps/desktop/src/daemon/daemon-chain-stage.ts, runStage
      if (await this.recordFailed(held.item, { kind, asks, locals, marked, directory, stops: failure ?? SESSION_FAILED, keep })) runNamed();
      // A daemon that closed during that commit stores nothing of the stage: the next one reads from the kept commit what the stage came to.
      if (this.closed) throw new ChainStop("the daemon closed");
    }

// apps/desktop/test/chain-failed-questions.test.ts, a case beside the one of a round at line 185. The probe ran its steps with the check and without it; the case as written here has not been run.
  it("are committed by the next daemon over the file a fix pass left, where the first one closed while git held their commit", async () => {
    const { d, runDir, worktree, starts, next: again } = await upTo(passes(leavesLoose(fixes)), { options: { commitCloseWaitMs: 0 } });
    const hook = holdsCommitOf(worktree, STAGE_QUESTIONS_SUBJECT);
    cleanups.push(async () => {
      hook.release();
      await hook.over();
    });
    await starts();
    await until(() => (hook.held().length === 2 ? true : undefined), "the hook that holds the commit");
    await d.close();
    await hook.over();
    hook.release();
    const second = await again();
    await second.c.until(() => (second.c.workItem(1)?.chain?.says === `The fix pass of round 1 failed: ${OUTSIDE}.` ? true : undefined));
    expect([alone(worktree), asked(worktree), second.started(), existsSync(keptAt(runDir))]).toEqual([[ALONE], [STORE], [], false]);
  });
```

```aicd
verdict: fixed e0de3eeda771eed5fc885d646efecad7de71988b
answer: The daemon asks again whether it closed once the commit of a failed stage has ended, and then stores nothing of the stage. The race's case is "are committed once by the next daemon over the file a fix pass left, ..." of `chain-failed-questions.test.ts`: a `commit-msg` hook holds git inside that commit while the daemon closes, and the loose file still stands when the next daemon starts, for a question alone, for a question with a decision on an edited file, and for that decision alone. The commit of such a decision alone is now kept too, so a close during it starts no second session. The exception is a pass that ended at the usage limit: its commit is not kept, since the chain rests on the limit and a kept commit would stop it, so a close there runs the pass again once the limit resets. The drop of a refused commit asks whether the daemon closed after its last awaited read. Six mutants of the unit were red and none survived. In `trail/phases/phase-1.md` the account that this check was taken out since a case passed with it and without it no longer holds: HEAD has the check, and that case ran a round with no loose file.
location: `apps/desktop/src/daemon/daemon-chain-stage.ts`, `apps/desktop/src/daemon/stage-commit-kept.ts`, `apps/desktop/test/chain-failed-questions.test.ts`
```

### 2. A start after the cause is mended says the old failure again and runs nothing

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/cut-commit.ts:174`, `apps/desktop/src/daemon/daemon-chain-stage.ts:415`, `apps/desktop/test/chain-failed-questions.test.ts:148`
evidence: executed the probe of the second row of `## Probes`, and the case of `apps/desktop/test/chain-failed-questions.test.ts:148`, which asserts the repeated sentence; read `apps/desktop/src/daemon/cut-commit.ts:174-180`
```

Why it matters: where the question's commit stays kept after the chain has already stopped with the stage's failure, the person mends what that failure names and presses Start. The chain commits the question and stops with the same sentence. In the probe it said "the worktree holds a change no commit holds outside the work item's directory, at notes.txt" after `notes.txt` was removed. The person is told that their repair did not work, and only a second press goes on.

It comes about where the worktree could take no commit as the stage ended, on another branch or with a merge under way, and where a hook that refused the commit took the question out of the record. The sentence is right where the person has not read it yet, as after a daemon's end. The stored stage tells the two apart: its failure is already that sentence only where the chain has said it.

With the change below the case at line 148 went on after one press: the question's commit, the ruling, the fix pass and round 2. That case asserts two presses, so it changes with the fix, and so do the docstring of `finishCut` (`cut-commit.ts:77`) and the one of `recordFailed` (`daemon-chain-stage.ts:415`). The other cases of `cut-commit.test.ts` and `chain-failed-questions.test.ts` passed with it.

```ts
// apps/desktop/src/daemon/cut-commit.ts, the end of finishCut
  const withheld = kind === "inspection";
  // The chain stopped with this failure already, and was started again since.
  const said = stops !== null && newest.state === "failed" && newest.failure === afterFailure(stops);
  if (!said) lists(stops === null || withheld ? null : afterFailure(stops));
  dropKeptCommit(acts.runDir, item.id);
  if (stops !== null && !said) throw new StageStopped(withheld ? stops : stoppedSays(kind, round, afterFailure(stops)));
  return true;
```

```aicd
verdict: fixed e0de3eeda771eed5fc885d646efecad7de71988b
answer: Where the stored stage failed with the sentence the kept commit names, the chain has said it, so the start makes the commit, leaves the stage as it is listed and goes on in the same turn. It gives false, where the round's text gave true, so the turn goes on in place and the run keeps what the person's press set. The comparison leaves out the clause of a copy written into the failure afterwards. The case of the other branch now goes on after one press, and `cut-commit.test.ts` holds the unit with that clause and without it. Three mutants of the condition were red and none survived.
location: `apps/desktop/src/daemon/cut-commit.ts`, `apps/desktop/test/cut-commit.test.ts`, `apps/desktop/test/chain-failed-questions.test.ts`
```

### 3. No case fails where a fix pass or a round loses its commit over a changed record, or where a kept question is dropped that the record lacks

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-chain-stage.ts:440`, `apps/desktop/src/daemon/daemon-chain-stage.ts:448`, `apps/desktop/test/chain-failed-questions.test.ts`
evidence: executed `agentic mutate apps/desktop/src/daemon/daemon-chain-stage.ts` with the five replacements of the fourth row of `## Probes`; mutants 2 and 5 survived
```

Why it matters: two conditions of `recordFailed` decide whether a question reaches a commit, and the suite passes with either taken out.

- **`stage.kind === "build"` at line 440.** Without it, a fix pass or a round whose worktree holds a changed `decisions.md` writes its question and commits nothing. The next start is not refused over that file, so the pass runs again before the ruling. S2 of `frame/design.md` promises the commit for every stage but S7's build.
- **`written()` at line 448.** Without it, the kept commit is dropped although the worktree's record does not hold the question, so the question is gone. The build names this as one of its two exceptions in `trail/phases/phase-1.md`.

Both cases below passed with the conditions in place and failed with them taken out.

```ts
// apps/desktop/test/chain-failed-questions.test.ts, in the group of #2009
  it("are committed by a fix pass whose session changed the record of decisions too, with that change, since no fix pass is refused over it (S2)", async () => {
    const edits: CrafterWork = (cwd, prompt) => {
      const text = existsSync(join(cwd, DECISIONS)) ? loose(cwd) : "";
      writeFileSync(join(cwd, DECISIONS), withDecision(text, { kind: "chosen", decided: "The session's own.", grounds: "It wrote it.", by: "crafter" }));
      return leavesLoose(fixes)(cwd, prompt);
    };
    const { c, worktree, starts } = await upTo(passes(edits));
    await starts();
    await c.chain(1, "stopped");
    expect([alone(worktree), asked(worktree)]).toEqual([[ALONE], [STORE]]);
  });

  it("stay kept where the hook that refuses their commit takes them out of the record, and are committed by the next start (S6)", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { c, runDir, worktree, starts } = await upTo(passes(inTurn(leavesLoose(fixes), fixes)));
    refuseOnce(worktree, STAGE_QUESTIONS_SUBJECT, `rm -f '${join(worktree, DECISIONS)}'`);
    await starts();
    await c.chain(1, "stopped");
    expect([alone(worktree), existsSync(join(worktree, DECISIONS)), existsSync(keptAt(runDir))]).toEqual([[], false, true]);
    rmSync(join(worktree, LOOSE));
    expect(await c.startChain(1)).toBe("done");
    await c.until(() => (alone(worktree).length > 0 && !existsSync(keptAt(runDir)) ? true : undefined));
    expect(asked(worktree)).toEqual([STORE]);
  });
```

```aicd
verdict: fixed e0de3eeda771eed5fc885d646efecad7de71988b
answer: Both cases stand: a fix pass whose session changed the record of decisions has its question committed with that change (S2), and a question that the refusing hook took out of the record stays kept and is committed by the next start (S6). Each was red with its condition taken out. A third case has the stage leave a merge under way, the row of "Not judged" given to this pass. The condition on the record now compares each block that the commit adds, a decision on an edited file among them.
location: `apps/desktop/src/daemon/daemon-chain-stage.ts`, `apps/desktop/test/chain-failed-questions.test.ts`
```

## Confirmations

What matched: the change does what the issue asks. A fix pass that asks and leaves a loose file has its question committed and the file untouched, and the settle keeps and names a question with no ruling. The round read `apps/desktop/src/daemon/daemon-chain-stage.ts:427-456` and `apps/desktop/src/daemon/settle.ts:188`, and ran `apps/desktop/test/chain-failed-questions.test.ts`. Finding 1 is the end of the daemon that breaks the first half.

What matched: what worked before still works where the round read it. A stage's own commit, its kept form and the take-back keep their paths, `questionsOwed` (`apps/desktop/src/daemon/stage-outcome.ts:97`) reads the head so a question a commit holds is not committed twice, and the move of `unruledQuestions` and `stageRulingGrounds` changes neither.

What matched: the tests protect the seams but for findings 1 and 3. Three of the round's five breaks failed a case.

The build's choices, each judged as code:

- **The commit is kept until it stands, and finished at the next start with no session.** It is right, but for findings 1 and 2.
- **The commit is made before the stage is listed as failed.** It is right, since a listed failure would say that the stage is over while its question is in no commit. It opens the gap of finding 1.
- **A hook's refusal drops the kept commit, with two exceptions.** It is right: a kept commit would have the next start stop over a hook, while the question already stands in the file. The ruling can then come after a fix pass that runs again, which S6 accepts.
- **S7 covers a build that owes questions alone.** It is right: a decision on an edited file has to be committed, as it was before this work.
- **An earlier build's take-back gets its questions added for every stage.** It is right: `commitsQuestions` adds only a question the head lacks.
- **The move to `chain/stage-rulings.ts`.** It holds one subject, and the settle's command needs a module that loads no native code.
- **The words of the settle's row.** They name the id, that a stage asked it, that it has no ruling, and what it asks.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no case. The two editions of `docs/architecture.md` and `docs/roadmap.md` say one thing, and each item of `## Rule changes` stands in them as the design gives it.

## Nits

| What differs | Location |
|---|---|
| The reading of which questions have no ruling stands in `apps/desktop/src/daemon/chain/stage-rulings.ts`, where *Scope* item 3 names `apps/desktop/src/daemon/chain/stage-questions.ts` | `agentory/threads/1798183524-a-stages-question-outlives-a-loose-file-and-the-settle/frame/design.md` *Scope* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The fix pass on the real path, with an agent that asks | row 2 of `gaps.md` | the orchestrator, after the rounds |
| The whole suite, the lint and the typecheck | row 1 of `gaps.md` | the orchestrator's broad run |
| A merge under way as the stage ends, over a running chain: the round read that the question's commit stays kept there and ran no case of it | `apps/desktop/src/daemon/daemon-chain-stage.ts:448` | the fix pass, where it touches that condition |

## Probes

| Command | Result |
|---|---|
| `PROBE_OUT=<scratch>/probe-out.txt node scripts/test-in-electron.mjs test/test_tmp_close.test.ts` in `apps/desktop`: a fix pass that asks and leaves `notes.txt`, a hook that holds the commit "chore: record the questions a stage asked", `d.close()` with `commitCloseWaitMs: 0`, then the next daemon on the same run folder | Before the close the store held the fix pass as `working`, and after it as `failed` with the loose file's sentence. The next daemon said "The chain did not start again after the daemon's end. The worktree holds a change no commit holds, at notes.txt.", with the commit still kept and no commit of the question |
| The same probe, then `notes.txt` removed and the chain started, twice | The first press ran no stage and said again that the worktree holds a change at `notes.txt`. The second ran the ruling and the fix pass |
| The same probe with the check of finding 1 added | After the close the store held the fix pass as `working`. The next daemon committed the question once with no session and stopped with the pass's own failure, and the first press ran the ruling and the fix pass |
| `agentic mutate apps/desktop/src/daemon/daemon-chain-stage.ts` with `--tests` running `test/chain-failed-questions.test.ts test/chain-run-files.test.ts --bail 1` and these replacements: 1 `if (error instanceof CommitKept) asks = [];` removed, 2 `stage.kind === "build" && ` removed, 3 `!this.closed && ` removed, 4 `(await whyNoCommit(worktree, place.branch)) === null && ` removed, 5 ` && written()` removed | 1 failed the case of a commit refused twice, 3 the case of a daemon that closed, 4 the case of another branch. 2 and 5 survived |
| `node scripts/test-in-electron.mjs test/chain-failed-questions.test.ts test/cut-commit.test.ts` with the changes of findings 1 and 2 and a first form of finding 3's cases | 56 of 58 passed. The case at line 148 went past the stop it waits for, as finding 2 says, and the new case of the hook waited for the end of a chain that by then ran on to the gate |
| `node scripts/test-in-electron.mjs test/chain-failed-questions.test.ts -t "takes them out of the record\|whose session changed the record"` with finding 3's cases as given above, with the two conditions and without them | 2 passed with them, 2 failed without them |
