# Phase 2: 1798062722-checks-that-never-come-free-the-bases-turn

## What this phase found

The frame held. These are the gaps it left and what the build took. The reader of each is the proofer, and `frame/design.md` *Data & interfaces* H1 and H2 is what each was judged against.

- **A read that hands the merge of the base over counts towards neither H1 nor H2.** H1 as written counts a read with no check whatever follows it. On the path of *Scope* item 1 that read is followed by the bring-up in the same turn of the base, which takes the turn anew or frees it. Counted, it would name the holder passed over where the merge of the base is the person's. The architecture document says so in both editions.
- **A read GitHub does not answer leaves the six hours, and one that finds nothing running starts them again.** H2 says "the first read in the row that found so", which does not say what an unanswered read does to the row. Were it to end the row, one failed call every few hours would keep the turn with no end.
- **Only a failed call that reads the pull request, or an answer of it that does not read, counts as unanswered.** An error after GitHub answered tells the count nothing. No read after the answer was found to throw but git's on the listing of the merges, which a hand-over's read makes.
- **The sentence also goes where the holder would have lost the turn for another reason**: its inspection is no longer cleared, its merge is no longer Owlery's, its chain stopped, or its pull request is another one or no longer open. S11 names the passed and failed checks and the stage alone, and in these states nothing waits for a turn any more.
- **The sentence is taken off by its words.** The stored `held` outlives the daemon, and the memory does not, so S12 needs the first read of a new daemon to take it off, also where GitHub does not answer that read. `apps/desktop/src/daemon/base-bring-up.ts#heldWith` takes any sentence of `passedOverSays` off the end before it adds the one that stands.

Choices taken from the `left to the build` rows:

- The daemon's option is `checksLimitMs`. `BringUpSubject.onRead` takes the head and a function that reads its runs, so the call of `gh` is made only for a holder that lists no check, and `onUnanswered` and `heldAfter` are the other two calls of the watch.
- `apps/desktop/src/daemon/head-runs.ts#readRunUnended` reads the runs for H1, beside `readHeadRuns`. The latter answers with the first run that holds a merge, so a failed run hides one that still runs.
- The sentence says "had not read them as ended" for H2, since a list of runs that cannot be read counts as running.
- The marks of the stand-in `turnGh` are `none-<number>` and `conflicting-<number>`.

Cases stand in `apps/desktop/test/daemon-stage-turn.test.ts` for the daemon, and in the new `apps/desktop/test/base-turn-reads.test.ts` of the layer `process` for what the bring-up keeps, so `daemon-bring-up.test.ts` and `watch-merge.test.ts` are not touched. `daemon-stage-turn.test.ts` ran past the budget of 60 s a file in a run beside other work, 71.7 s. `docs/testing.md` *The budget* says that no file is split for that.

Five of the daemon's cases were seen red with `daemon-pull-request.ts` as it stood before the phase:

```
agentic red --from HEAD~1 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-stage-turn.test.ts -t 1903'" apps/desktop/src/daemon/daemon-pull-request.ts
agentic red: red (exit 1 with the paths as ba0844315 holds them, exit 0 at HEAD a5584df87; 0 of 1 paths did not stand at ba0844315, and 0 files of HEAD's were taken out; 81.0s)
```

The mutants of `apps/desktop/src/daemon/base-bring-up.ts#holderRead` and `#heldWith` drop each of the two conditions of H1, let a running read keep the count, move the edge of the six hours, ignore a new head, keep the length over a read with nothing running, drop it at an unanswered read, and leave an earlier sentence:

```
agentic mutate apps/desktop/src/daemon/base-bring-up.ts --replace 'passes: before.empty && before.asked ? found.is : null' 'passes: before.empty ? found.is : null' --replace 'passes: before.empty && before.asked ? found.is : null' 'passes: before.asked ? found.is : null' --replace 'return { reads: { ...NO_READS, running }' 'return { reads: { ...before, running }' --replace 'now - running.since >= limitMs ?' 'now - running.since > limitMs ?' --replace 'before.running?.head === found.head ?' 'before.running !== null ?' --replace 'running: found.is === "unanswered" ? before.running : null' 'running: before.running' --replace 'running: found.is === "unanswered" ? before.running : null' 'running: null' --replace 'if (hold?.endsWith(said) === true)' 'if (false)' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/base-bring-up.test.ts --bail 1'"
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (8.0s)
```

The mutants of `apps/desktop/src/daemon/daemon-bring-up.ts` count the hand-over's read, ask for the runs where a check runs, count the ask of a work item whose merge is the person's, and drop each way its memory is cleared:

```
agentic mutate apps/desktop/src/daemon/daemon-bring-up.ts --replace '|| at === null ||' '|| false ||' --replace 'read.checks === "pending" || (await at.unended())' '(await at.unended()) || read.checks === "pending"' --replace 'else if (takesAtStage({ ...reads, ahead: false }))' 'else' --replace 'read.url !== passed.url' 'false' --replace 'passed !== undefined && (read.state !== "open" ||' 'passed !== undefined && (' --replace '    this.turns.take(folder, base, workItemId);
    this.reads.delete(workItemId);' '    this.turns.take(folder, base, workItemId);' --replace '    this.reads.delete(workItemId);
    this.passed.delete(workItemId);' '    this.reads.delete(workItemId);' --replace '    this.frees(workItemId);
    this.passed.delete(workItemId);' '    this.frees(workItemId);' --replace '    else this.clears(workItemId, null);' '' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/base-turn-reads.test.ts --bail 1'"
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (21.7s)
```

The breaks of the seams between the watch and the bring-up, `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject`, count the hand-over's read, give `onRead` no head, and drop the calls of `onUnanswered` and `heldAfter`. The first survived until the case "is freed with no sentence that it went on" was written, and is red with it:

```
agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts --replace 'owing.tip === true ? null : at);' 'owing.tip === true ? at : at);' --replace 'this.bringUp.onRead(item.id, found, at);' 'this.bringUp.onRead(item.id, found);' --replace '        this.bringUp.onUnanswered(item.id);' '' --replace '    read = this.bringUp.heldAfter(item.id, read);' '' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-stage-turn.test.ts --bail 1 -t 1903'"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (116.2s)
```

The cases that say what is kept passed against the code before the phase, so each was seen red with its guard broken. Those of S7 fail where a running read keeps the count and where the ask is not needed. Those of S5 and of the restart fail where the runs are not read and where the turns outlive a daemon. In the second block, the first break drops the ask at a read of another work item:

```
agentic mutate apps/desktop/src/daemon/base-bring-up.ts --replace 'return { reads: { ...NO_READS, running }, passes: running' 'return { reads: { ...before, running }, passes: running' --replace 'passes: before.empty && before.asked ? found.is : null' 'passes: before.empty ? found.is : null' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-stage-turn.test.ts --bail 1 -t \"S7\"'"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (31.4s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-bring-up.ts --replace '      this.asks(repository.folder, base);
      return' '      return' --replace 'read.checks === "pending" || (await at.unended())' 'read.checks === "pending"' --replace 'private readonly turns = new BaseTurns();' 'private readonly turns: BaseTurns = ((globalThis as unknown as { kept?: BaseTurns }).kept ??= new BaseTurns());' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-stage-turn.test.ts --bail 1 -t \"S4|S5|count from the reads\"'"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (74.6s)
```

The mutants of `apps/desktop/src/daemon/head-runs.ts#readRunUnended` take a list shorter than its count, and an entry that does not read, as whole, and the break of `apps/desktop/src/daemon/daemon-wiring-pull-request.ts#wirePullRequest` drops the option:

```
agentic mutate apps/desktop/src/daemon/head-runs.ts --replace '|| answer.total_count > answer.workflow_runs.length) return true;' ') return true;' --replace '!isRecord(run) || run.status !== "completed"' 'isRecord(run) && run.status !== "completed"' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/head-runs.test.ts --bail 1'"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.3s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-wiring-pull-request.ts --replace 'checksLimitMs: options.checksLimitMs,' '' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-stage-turn.test.ts -t S8'"
red: the cases failed against the mutation (exit 1) (17.0s)
```
