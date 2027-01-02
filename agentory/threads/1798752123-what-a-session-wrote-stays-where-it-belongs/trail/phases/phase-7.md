# Phase 7: 1798752123-what-a-session-wrote-stays-where-it-belongs

## What this phase found

**How the settle's making is shared (row 44 of `frame/plan.md` *Alternatives considered*).** `apps/desktop/src/daemon/session-worktrees.ts` makes, removes and lists the worktrees Owlery makes for one session, each a kind known by the start of its folder's name and its lock's reason. `release-settle-worktree.ts` and the new `judgment-worktree.ts` each state their kind. It starts no `git` of its own: each start is `worktree-making.ts#addWorktree`, `worktree-git.ts#git` or `bounded-git.ts#commitRunner`, as before, so phase 1 finds no new place.

**Departures from the frame.**

- R3 marks the prompt that `apps/desktop/test/release-number.test.ts` holds as `stands`. Its first line said "whose main checkout is" of the folder the session works in, which is false of a worktree. The first lines of `release-proposal.ts#proposalPrompt` and `release-number.ts#numberPrompt` now name the folder as a worktree of the main checkout's commit, and the cases of both prompts hold the new line. Judged against H4.
- `apps/desktop/src/daemon/adapters/claude-roles.ts` told each session that the `.env` files of its folder are its own, "which is the main checkout itself where your prompt says so". No prompt says so any more, so the words are out.

**Further statements of R3 the search did not print (row 37).** Rewritten: `HeadlessInfo` in `apps/desktop/src/shared/protocol-sessions.ts`, the comments of `git-hooks.ts` and `worktree-making.ts` that named the settle's worktree alone, the head comments of `daemon-release-proposal.ts` and `daemon-release-number.ts`, and the pattern `apps/desktop/test/fixtures/sample-cli.sh` knows the proposal's prompt by, which the screenshot run answers from.

**Gaps of the frame filled.**

- A session gives its caller `over`, settled once no process of it runs and none will, and the worktree goes then. `ended` is settled while a stopped process may still run. Judged against S24.
- The daemon's close stops the run and removes the worktree without waiting for an adapter that is still starting the session, since that start may not end.
- A daemon looks for left worktrees only below its own folder of worktrees, where H4 places them, so a daemon that keeps another folder takes none of its worktrees.
- A making waits for the start's look, so the look takes no worktree of this daemon's.
- The worktree of a release's number is made inside the close's read of that release, so a failure keeps the planned number in that read, as N9 of #1673 has a refused session do. Where the daemon's close ended the making, nothing is kept and the next daemon judges again, as its N11 has it.
- `beginForRepository` takes the folder always, and no longer falls back to the main checkout.

**The claims that a case fails with the change taken out.** Each with `--cwd apps/desktop`, the pairs left out:

```
agentic mutate apps/desktop/src/daemon/judgment-worktree.ts <8 pairs> --tests "node scripts/test-in-electron.mjs test/judgment-worktree.test.ts --bail 1"
agentic mutate: 8 mutants, 7 red, 1 SURVIVED, 0 with no verdict (232.7s)
```

```
agentic mutate apps/desktop/src/daemon/session-worktrees.ts <7 pairs> --tests "node scripts/test-in-electron.mjs test/judgment-worktree.test.ts --bail 1"
agentic mutate: 7 mutants, 6 red, 1 SURVIVED, 0 with no verdict (221.0s)
```

The two that survived met cases that read before the look for left worktrees had ended. Both cases wait for its end now, and each is red:

```
agentic mutate apps/desktop/src/daemon/judgment-worktree.ts --replace '    await this.looked;' '' --tests "node scripts/test-in-electron.mjs test/judgment-worktree.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (51.5s)
```

```
agentic mutate apps/desktop/src/daemon/session-worktrees.ts --replace 'lockReason === kind.reason && ' '' --tests "node scripts/test-in-electron.mjs test/judgment-worktree.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (53.8s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-role-sessions.ts <2 pairs, each call of session.leave()> --tests "node scripts/test-in-electron.mjs test/judgment-worktree.test.ts --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (105.0s)
```

```
agentic mutate apps/desktop/src/daemon/daemon.ts <2 pairs, the start and the close's wait> --tests "node scripts/test-in-electron.mjs test/judgment-worktree.test.ts --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (121.3s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-release-proposal.ts <2 pairs, `ended` and `begun`> --tests "node scripts/test-in-electron.mjs test/daemon-release-proposal.test.ts --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (115.2s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-release-number.ts <2 pairs, `owed` and the close during the making> --tests "node scripts/test-in-electron.mjs test/daemon-release-number.test.ts --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (290.7s)
```

The program behind the cases, made late: with each making of a worktree 2 s late every case passes. With each removal 2 s late two cases failed, and the fault was the product's:

```
agentic mutate apps/desktop/src/daemon/session-worktrees.ts <2 pairs, 2 s before each making and before each removal> --tests "node scripts/test-in-electron.mjs test/judgment-worktree.test.ts test/daemon-release-proposal.test.ts test/daemon-release-number.test.ts"
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (592.8s)
```

The daemon's close ends its reads after 2 s. The 2 s of the break met that moment, and a removal whose place was being read right then was refused. An adapter kills a session's process that outlives its signal after the same 2 s, so a real close can meet it, in a window of some milliseconds, and the worktree then stood until the next start. The message of 866c881b6 says it happens wherever the process ends after the reads, which is too wide: a removal that begins later runs. The removal runs no hook now, for a settle's worktree too, and `git-hooks.ts#withoutHooks` goes on where the close ends its reading. No case of this phase is red without it:

```
agentic mutate apps/desktop/src/daemon/session-worktrees.ts --replace ', env, hooks: "none" })(repo' ', env })(repo' --tests "node scripts/test-in-electron.mjs test/judgment-worktree.test.ts --bail 1"
SURVIVED: the cases passed against the mutation, so nothing they run watches this unit (60.3s)
```

The files the phase touches, run once after that change:

```
node scripts/test-in-electron.mjs test/judgment-worktree.test.ts test/daemon-release-proposal.test.ts test/daemon-release-number.test.ts test/daemon-role-sessions-repository.test.ts test/daemon-release-settle-judgment.test.ts test/release-settle-worktree.test.ts test/release-number.test.ts test/release-proposal.test.ts test/role-bundle-texts.test.ts test/claude-roles.test.ts test/citations.test.ts test/file-sizes.test.ts test/layers.test.ts test/waits-calls.test.ts
Tests  229 passed (229)
```

Cases that drive another program:

- `apps/desktop/test/judgment-worktree.test.ts` "holds the files of the main checkout's commit alone": the read of what the session saw stands on the session's end, shown reached by `session.ended`; the read of the removal and of the hook stands on the worktree's removal, shown reached by `gone`
- `apps/desktop/test/judgment-worktree.test.ts` "goes once the session failed": each read of a removal stands on git's list, shown reached by `gone` and by the wait in `none`
- `apps/desktop/test/judgment-worktree.test.ts` "stands until the process of a stopped session": the stop stands on the started run, shown reached by `session.started`; the read that the folder still stands stands on a whole later judgment, shown reached by `gone`; the cap stands on the daemon's `done`, shown reached by `c.message`
- `apps/desktop/test/judgment-worktree.test.ts` "is gone once the daemon has closed": the close stands on a running, a starting and a queued session, shown reached by `session.started`, by the wait for the second start and by the states read in the same turn; each read after it stands on `d.close`
- `apps/desktop/test/judgment-worktree.test.ts` "is removed at the next daemon's start": the read of the refused removals stands on the two lines of the log, shown reached by the wait for both; the last read stands on the whole look, shown reached by the daemon's close
- `apps/desktop/test/judgment-worktree.test.ts` "is not taken for an earlier daemon's": the read stands on the end of the start's look, shown reached by the subject's `looked`
- `apps/desktop/test/judgment-worktree.test.ts` "is taken back where the daemon closes while it is made" and "begins no session where git makes none": each read stands on the promise of the judgment and of the close, which the case awaits
- `apps/desktop/test/daemon-release-proposal.test.ts` "begins no session for an ask withdrawn while git makes": the withdrawal stands on git's hang after the making, shown reached by the wait for the hung program; the reads stand on the program's end and the daemon's close, shown reached by `ended` and `d.close`
- `apps/desktop/test/daemon-release-proposal.test.ts` "answers with one sentence a session whose worktree cannot be made": the read stands on the daemon's answer, shown reached by `c.message`
- `apps/desktop/test/daemon-release-number.test.ts` "keeps the planned number with its sentence": the read stands on the release's sentence, shown reached by `run.release`
- `apps/desktop/test/daemon-role-sessions-repository.test.ts`, its five cases: each read stands on the session's end or start, shown reached by `endOf` and the waits that stood there
- `apps/desktop/test/role-session-proposal.test.ts` and `apps/desktop/test/role-session-release-number.test.ts`, with `apps/desktop/test/role-session-judged.ts`: the reads of the removal stand on the end of Claude Code's process, shown reached by `removed`
- none in `apps/desktop/test/release-number.test.ts`, `apps/desktop/test/release-proposal.test.ts`, `apps/desktop/test/role-bundle-texts.test.ts`, `apps/desktop/test/claude-roles.test.ts`: texts; `apps/desktop/test/fixtures/sample-cli.sh`: the prompt the screenshot run's stand-in knows
