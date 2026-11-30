# Phase 3: 1795922966-a-role-session-frames-the-work

## What this phase found

**The real run framed #399 in 5.1 minutes, at a cost of $1.93 converted.** `OWLERY_ROLE_ISSUE=399 OWLERY_ROLE_KEEP=<scratch> pnpm run role:run:framer` ran once, alone on the machine, at `d764e0d2` (executed). Before it started, `ps -Ao args` found no other work's test runner, Electron test or broad gate running. The case passed: 1 passed, 2 skipped, in 313 s. The chain rested with `chain.ts#framedSays`, and the daemon's commit `chore: record the frame of the work item` held `frame/design.md`, `frame/plan.md` and `frame/questions.md`, with the design's last line `Framed 2026-11-29 by framer, before the build.`.
- The stage ran from 09:47:11 to 09:52:18 UTC, and its ledger entry says `finished`.
- It used `claude-opus-5-5`: 64 input tokens, 27,960 output tokens, 2,236,669 tokens read from the cache and 115,753 written to it.
- The cost is $1.9328138, marked converted, since the login is a subscription's: the usage priced at API prices, and no charge.
`framer-run/` (`767f6b4d`) holds the three files and `run.json`, which holds the command, the date, the commit, the chain's state, the stage's times and what it used.

**Q3 is measured: the stage ended well within the headless limit of 60 minutes, on this machine, on Owlery's own repository.** That is the answer of one run, of one issue. *What the daemon could do beyond the issue* item 2 grounds the limit for each stage kind on more runs than this one.

**What the frame answers, which is the round's to judge (scenario 6).** `framer-run/questions.md` names four judgments the tree answered. It holds two rows. Q1 is a person's: #397's branch frames #399 too, and the framer read that branch through its local ref, since "no fetch could run in this session". Q2 is a measurement, about Claude Code 2.1.329 in an interactive pane, which the session's sandbox could not run, since it refuses a terminal device. The design's *Grounding* names a probe of Claude Code's two system prompt options, run in its scratch folder against a stand-in on the loopback, as `executed`. Whether each answer stands is the round's to read, and the scenario names no case.

**The frame it found is a duplicate of other work, which the orchestrator reports.** The framer said that `origin/feat/397-an-issue-made-work-item-is-easier-to-start-and-to-read` frames #397 and #399 together. A real run of #399 now has two frames, and the run made no branch of Owlery's own: the clone and its worktree went with the run. The pick of #399 was the default of Q4 (`frame/questions.md`). Which work item builds #399 is outside this work.

**How the run is built.** `test/role-session.test.ts` gains a third case, which `OWLERY_ROLE_RUN=framer` takes, and `apps/desktop/package.json` gains `role:run:framer`.
- The case reads the issue with the person's own `gh`, as `issues.ts#readPickedIssue` reads it.
- It clones the repository at the run's commit with `git clone --no-local`, onto `framer-base` and `framer-run`, both at that commit.
- It starts the daemon with the person's own CLI and the built bundle.
- It creates the work item on `framer-run` from the base `framer-base`, so the base names the commit and the branch holds no build.
- It commits a routing that names a framer, with `Automation` `yes`, and the issue's record from `issue-record.ts#issueRecordText`.
- It starts the chain, and waits up to 70 minutes for it to rest or stop.
The case copies the files of `frame/` and writes `run.json` before it asserts, so a run that fails keeps what the framer wrote. The clone is removed when the file's cases end.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-session.test.ts`, with no variable set, ran nothing: 3 skipped (executed).
- `node_modules/.bin/tsc -p <scratch>/tsconfig.changed.json`, phase 2's configuration with the file's new arm, printed nothing (executed).

**The changelog.** `changelog.md` (`d764e0d2`) is written in this phase, the last, as *Scope* item 17 gives it. Its claim on Claude Code 2.1.332 states the measurement of phase 1's refusal run.
