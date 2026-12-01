# Review round 3: 1795924378-the-daemon-runs-design-and-implementation-before-review

```iadd
target: b97024ca, fixes 3d6deb0a..b97024ca
```

This is the verifying round after the fix pass over round 2. Its target is the fix pass's diff, `3d6deb0a..b97024ca`, read in a clone made for the round at `b97024ca`. The code changed in three commits: `3f114571` (`worktrees.ts#ignoredSent`), `5820b679` (`Daemon#mergeRead`) and `052c79dc` with `58a97daa` (`Daemon#runChain`'s wait and `chain.ts#paneWorksSays`). `613f1c23` adds a case. `12cfb1c8`, `199269cf` and `b97024ca` change the work item's records alone. The range holds no merge of the base.

The owner directed the scope. The round answers each of round 2's four findings at the target, shows each fix's case red with that fix's source reverted, and runs round 2's probes again against the target. It reviews the fix pass's code for the defects it brings. For `ignoredSent`, it sets the new read beside every case the net diff and the `--diff-filter=AM` log caught, a base merged into the branch among them. For `mergeRead`, it sets the new count beside every earlier way a step held or released the merge. It reads the sentences the orchestrator folded at `12cfb1c8` against the target. It reviews nothing earlier rounds confirmed that this pass left alone, and raises nothing on the wording of a record no later step acts on.

Stage 1 read `routing.md`, `frame/questions.md`, `gaps.md`, `changelog.md` and `pr.md` whole at the target. In `frame/design.md` and `frame/plan.md` it read the sections the pass changed and every line that names the units the pass changed. The work item holds no `pr.<lang>.md`, since the commit language is English. The fix pass changed no phase record. Round 2's coordinates were carried, not searched again: `worktrees.ts#ignoredSent`, `Daemon#mergeRead`, `#unreadOf`, `#runChain`, `#sessionsIdle`, `chain.ts#paneWorksSays` and `chain.ts#mergeOwed`. Round 2's probes (a) and (b) were written again from its `## Probes` rows. Every verdict below was reached again at the target.

## Findings

### 1. A chain's line keeps the sentence of whichever held it first, after that one ends and the other still holds it

```iadd
severity: should
location: `apps/desktop/src/daemon/daemon.ts:5368-5376`, `apps/desktop/src/daemon/daemon.ts:5076-5087`, `apps/desktop/test/chain-handover.test.ts:547-574`
evidence: executed `sh heavy.sh node scripts/test-in-electron.mjs test/test_tmp_round3.test.ts` in the clone's `apps/desktop`, probes (c1) and (c2); executed `git grep -n -i "setup command\|paneWorksSays\|pane to finish" -- agentory/threads/1795924378-the-daemon-runs-design-and-implementation-before-review/ apps/desktop/src docs`; read `apps/desktop/src/daemon/daemon.ts:5076-5087`, `apps/desktop/src/daemon/daemon.ts:5265-5273`, `apps/desktop/src/daemon/daemon.ts:6376`
regression: round-2#3
```

Why it matters: the unit is `runChain`'s choice of the line while it waits, which `052c79dc` and `58a97daa` made. *Scope* item 6, as folded at `12cfb1c8`, says the line reads `paneWorksSays()` where a session works, also while the setup runs, and `paneWorksSays(command)` where only the setup runs. The fix chose the sentence once, when the wait begins (`daemon.ts:5372`). `sessionsIdle`'s `ask` only settles the wait once both have ended (`daemon.ts:5079`), so nothing sets the line again while the wait goes on. The defect comes from the fix giving the wait two sentences without asking again which one holds.

Probe (c1) let a session and the setup both hold the chain, then ended the session while the setup ran on. The line still read "The chain waits for the work item's pane to finish before the next stage." with the setup `running`, which is the sentence round 2's finding 3 said misleads: the pane the person used has finished, and the line names no command to end. Probe (c2) let the setup alone hold the chain, then started a session, then ended the setup. While both held, the line read the setup's sentence, where the frame says the session's. After the setup ended (`succeeded`), the line still said "end the command to go on: <command>" while the session alone held the chain.

The case at `chain-handover.test.ts:547` asserts the line while both hold. It then ends the session and the setup with no read of the line between them, so it passes on the code at the target.

The search printed the statements of the rule: `frame/design.md:71` and `:167`, `changelog.md:10`, `gaps.md:40`, the docstrings at `chain.ts:2003-2008` and `daemon.ts:5320-5323`, the comment at `daemon.ts:5371`, and the lines of `trail/phases/phase-2.md`. Each states what the fix below makes true, and none needs a change. A search on these words is a sample.

```ts
// apps/desktop/src/daemon/daemon.ts, runChain (:5368-5376)
if (this.works(workItemId) || this.store.workItem(workItemId)?.item.setup?.state === "running") {
  // Where the setup alone holds the chain, its line names the command, since a person who handed the work over opened no pane, and the wait lasts as long as the command runs. The line is said again at each ask of the wait, so it follows whichever still holds the chain.
  const say = (): void => {
    const setup = this.store.workItem(workItemId)?.item.setup;
    const says = paneWorksSays(this.works(workItemId) || setup?.state !== "running" ? null : setup.command);
    const chain = this.store.workItem(workItemId)?.item.chain;
    if (chain && chain.says !== says) this.chainSet(workItemId, { ...chain, says });
  };
  say();
  await this.sessionsIdle(workItemId, say);
  continue;
}

// apps/desktop/src/daemon/daemon.ts, sessionsIdle (:5075-5087)
/** Settles once no session of the work item works (`works`) and its worktree's setup command no longer runs in its pane (`WorktreeSetup.state`), or the daemon closes, and calls `held` at each ask that finds the wait still held: each change of a session's state and the end of a setup end in `broadcastInbox`, which asks every wait again. */
private sessionsIdle(workItemId: number, held: () => void = () => undefined): Promise<void> {
  return new Promise<void>((resolve) => {
    const ask = (): void => {
      if (!this.closed && (this.works(workItemId) || this.store.workItem(workItemId)?.item.setup?.state === "running")) {
        held();
        return;
      }
      this.idleWaits.delete(ask);
      resolve();
    };
    this.idleWaits.add(ask);
    void this.closes.then(ask);
    ask();
  });
}
```

Precondition: `setup.command` is a string where the setup runs, since `beginSetup` gives `running` only with one (`worktree-setup.ts:375`). `chainSet` ends in `broadcastInbox` (`daemon.ts:5273`), which asks the wait again (`daemon.ts:6376`). That ask finds the sentence equal and sets nothing, so the call does not recurse further. The start of a setup while a session works needs no ask, since the session's sentence stands then.

```ts
// apps/desktop/test/chain-handover.test.ts, the case at :547, between the session's Stop and the setup's end:
    d.agentEvent(session.id, "Stop", {});
    // Once the session ends, the setup alone holds the chain, and its line names the command.
    const alone = await c.until(() => (c.workItem(id)?.chain?.says === paneWorksSays(command) ? c.workItem(id)?.chain : undefined));
    expect([alone.state, kinds(alone), c.workItem(id)?.setup?.state]).toEqual(["running", ["frame"], "running"]);
    writeFileSync(go, "");
```

The case's name gains "and names the setup's command once the session has ended while the setup runs". Probe (c1) shows the case red against the target. The other order, the setup ending while a session works, is probe (c2); a case for it is the fix pass's to weigh.

```iadd
verdict: fixed 4244d960
answer: Built on the paste-ready fix's idea, in my own words. `sessionsIdle` takes a required `held` callback and calls it at each ask that finds the wait still held, the first ask among them. `runChain` passes the sentence's choice as an inline callback, so it builds no named local and says the line once fewer than the paste-ready fix. The callback reads `works` and the setup again at each call and sets the line only where it changed, so the `chainSet` it makes asks the wait again and sets nothing more. The docstrings of `sessionsIdle` and `runChain` and the comment of `idleWaits` say so. `sessionsIdle` has one caller, `runChain`. It ended a wait four ways before the fix, and each has a case in the group "a pane that works holds the next stage" of `chain-handover.test.ts`, all green before the fix: a session's end with no setup (the case at `:501`), the setup's end with no session (`:525`), both ending (`:547`), and the daemon's close, a new case at `:611` that reads the stored chain `running` with the pane's sentence. The case at `:547` gains the window the finding asks for: after the session's Stop, while the setup still runs, the line names the command. A new case at `:579` holds the other order: the setup alone holds the chain, then a session starts working and the line turns to the session's sentence, then the setup ends and the line keeps it. Executed before the fix: red at `:572`, where the line kept the session's sentence after the session ended, and at `:600`, where it kept the setup's after a session started. With the wait at `:600` taken out, red at the assertion that stands at `:605` in the commit, where the line still named the command with the setup `succeeded`. After the fix, the group's five cases pass. `agentic mutate` over the new lines: dropping `held()`, `paneWorksSays(null)`, the command and the session swapped, the line set at every ask, and a set with no new sentence were each red, with 0 surviving. The close case stays green with `closes.then(ask)` removed and with `!this.closed` removed. The close ends each pane, and the pane's exit asks the wait, so that case holds the end at a close and not the close arm itself. Those lines are not this fix's. The evidence line's search, run again at `2cf23ad9`, prints `frame/design.md:71`, `:98` and `:167`, `changelog.md:10`, `gaps.md:42`, `chain.ts:2003` to `:2011` and `daemon.ts:775`, `:5075`, `:5323` to `:5327` and `:5371` to `:5376`. Each states what the fix now makes true, and none is changed. Executed after the fix: `test/chain-handover.test.ts` 35 cases, `test/chain.test.ts` 209 and `test/chain-pull-request.test.ts` 27 passed. `2cf23ad9` adds this pass's two rows to `gaps.md` *Not verified*.
```

## Confirmations

```iadd
confirms: round-2#1
```
What holds: `ignoredSent` reads `git log --diff-filter=d --cc` over `from..to` (`worktrees.ts:1619`). It names an ignored path that a merge commit adds while resolving, and a link that a commit makes a file. Executed: with `3f114571`'s read reverted to `--diff-filter=AM`, the cases at `worktrees.test.ts:2123` and `:2138` failed, each with `[]` for `[".env"]`; at the target the group's four cases pass. Probe (a) gave `[".env"]` for the add then untrack, the add at the head, the link made a file and the merge that adds `.env`, and `[]` for a merge of a base that tracks `.env`.

What matched, the new read against every case the earlier readings caught. Executed in probe (a): a merge whose result mixes the branch's change of a tracked `.env` and the base's change gave `[".env"]`. `--cc` on that merge alone also named it, so a name-only read keeps a path whose result differs from every parent even where each hunk is one parent's. A merge of the base that resolves `.env` to a third content gave `[".env"]`. A side branch whose own commit adds `.env`, merged into the branch, gave `[".env"]`, since the log reads that commit in the range. A branch with no ignored path gave `[]`. Read: git applies `--diff-filter` to each pair of the merge and its parent before it intersects the pairs, so `d` drops only a path the result lacks, which sends nothing. A path a merge's result shares with a parent came there by a commit of the range, which the log reads, or by a commit the base holds, which sends nothing new. Read, for the boundary: `from` is `ChainBase.reads` (`daemon.ts:6198`, `chain.ts:613-617`). Where it names a commit behind a base that the branch merged, such as the stored `baseCommit`, the base's own commits fall in the range, and a base commit that force-adds an ignored file is named. The net diff and the `AM` log named it too, so this is no regression.

```iadd
confirms: round-2#2
```
What holds: no merge goes out at the head before the commit of a "Mark taken". `mergeRead` counts as left each step the worktree's record holds `taken` and the record at the head does not (`daemon.ts:6784-6789`, `decision-record.ts:545-552`). Executed: with `5820b679`'s count reverted to `unread.steps`, the case at `chain-pull-request.test.ts:491` failed at `:524`; at the target it passes. Round 2's probe (b), with a `pre-commit` hook that sleeps 3 s and no draft, called no `gh pr merge` in the 2.5 s after the mark, and the "took step" commit then landed.

What matched, the new count against every earlier way a step held or released the merge. Read. A step left in the worktree's record, as the daemon last read it, holds the merge through `unreadOf`, as before. A mark the head already holds counts in neither count and releases it, as before. A mark no commit holds yet now holds it, where before it released it at once. That covers a mark the daemon holds back while a chain runs (`daemon.ts:4710-4715`) until the stage's commit carries it, and a step the head's record does not hold at all. A step stands `left` or `taken` in one text, so the two counts meet only in the moment between an edit of the file and the daemon's read of it; `mergeOwed` reads each count against zero (`chain.ts:401`), so that moment changes no verdict. `recordText` and `unreadOf` run with no `await` between them, the verdict and the start of `gh pr merge` (`daemon.ts:6786-6799`). `readDecisionRecord` refuses a block without throwing (`decision-record.ts:499-514`), so the added read of the record at the head adds no failure path.

Probe (b) also read the pull request's hold while the commit was held. It said `heavyUnreadSays`, "taken its steps", while the view already listed the step `taken`. *Scope* item 10, as folded, says the step still holds the merge until its commit, so the sentence is the frame's. A commit of the mark that fails for good leaves it standing, and only the log says why (`daemon.ts:4581`), which predates this pass; `## Not judged` names it.

```iadd
confirms: round-2#3
```
What holds: where the setup alone holds a hand-over's chain, its line names the command and says the wait lasts as long as the command runs (`chain.ts:2009-2011`, `daemon.ts:5372`). Executed: with the line's choice reverted to `paneWorksSays()`, the case at `chain-handover.test.ts:525` failed at `:538`; at the target it passes, and so does `chain.test.ts`'s case of both sentences. The wait takes no bound, by the orchestrator's ruling, and `gaps.md` *Not done* states it. Finding 1 above is a regression in the same unit.

```iadd
confirms: round-2#4
```
What holds: the two Phase 5 rows stand again in `gaps.md` *Not verified*, each opening with `closed`, after the Phase 5 row of the real orchestrator's answers and before the Phase 6 rows (`gaps.md:22-23`). Read: the diff of `gaps.md` over `3d6deb0a..b97024ca` adds four rows to *Not verified* and one paragraph to *Not done*, and takes no line out.

What matched: the folded sentences against the target. *Scope* item 10's new sentence states what `mergeRead` does, by the red run and probe (b) above. *Scope* item 12's "adds, changes or changes the type of" and "a merge commit's own paths read as `git log --cc` gives them" state what `ignoredSent` does, by probe (a). *The words* row `paneWorksSays(setupCommand?)` gives both sentences as `chain.ts:2010-2011` returns them. *Scope* item 6's new sentences state the rule, and the code does not keep it after one holder ends; that is finding 1. `changelog.md:10`, `:17` and `:18` state the same facts. Read.

What matched: the fix pass's new cases against their groups. The four cases of `worktrees.test.ts:2093-2152` hold what *Scope* item 12 states: the head-commit case is the one round 2 asked for against the `${to}~1` mutant, and the base-merge case holds `--cc` against `-m`. The case at `chain-handover.test.ts:547` holds *Scope* item 6's "also while the setup runs". Read.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate, the typecheck and the whole suite; the suite stands `unverified` (contract rule 2) | `node scripts/gate.mjs` | the orchestrator's broad run |
| The 59 test files `tests-reading.mjs` listed for the three source files the fix pass changed, but the four this round ran cases of | `gaps.md` *Not verified*, the fix pass of round 2's row | the orchestrator's broad run |
| Whether the pull request's hold should name a mark whose commit is still owed, or failed, in place of "taken its steps" | `chain.ts#heavyUnreadSays`, `Daemon#tryWord` | the owner, through the orchestrator's report |
| A real hand-over ended by `kill -9`, which answers `frame/questions.md` Q4 and Q5 | `frame/design.md` *User scenarios* row 15 | the orchestrator's run |

## Probes

| Command | Result |
|---|---|
| `sh heavy.sh node scripts/test-in-electron.mjs test/test_tmp_round3.test.ts` in the clone's `apps/desktop`, probe (a) | `ignoredSent` at the target gave `[".env"]` for an add then an untrack, an add at the head, a link made a file, a merge that adds `.env`, a merge that mixes two changes of a tracked `.env`, a merge of the base that resolves `.env` to a third content, and a side branch whose commit adds `.env`; `[]` for a merge of a base that tracks `.env` and for a branch with no ignored path |
| the same run, probe (b) | With a `pre-commit` hook that sleeps 3 s and no draft, no `gh pr merge` was called in the 2.5 s after "Mark taken"; the hold read `heavyUnreadSays` throughout while the view listed the step `taken`; the "took step" commit landed after it |
| the same run, probes (c1) and (c2) | (c1): after the session ended with the setup `running`, the line read `paneWorksSays()`. (c2): with both holding, the line read the setup's sentence, and after the setup `succeeded` with the session working it still read the setup's sentence |
| The three fixes' source reverted in the clone (`ignoredSent` to `--diff-filter=AM`, the step count to `unread.steps`, the line to `paneWorksSays()`), then `sh heavy.sh node scripts/test-in-electron.mjs test/worktrees.test.ts test/chain-pull-request.test.ts test/chain-handover.test.ts -t "ignored paths a push\|holds the merge the person delegated\|setup command"` | exit 1: failed at `worktrees.test.ts:2123` and `:2138`, `chain-pull-request.test.ts:524` and `chain-handover.test.ts:538`; the head-commit case, the base-merge case and the case at `chain-handover.test.ts:547` passed |
| The same files and `test/chain.test.ts` at the target, `-t` as above with "says that a chain waits for a pane" | exit 0: 8 cases passed |
