# Changelog: a heavy command that runs for a few seconds is listed with the memory it held

Issues #1670, #1009, #1644, #2061 and #2206. The first part changes what the Machine dialog says. The others are for whoever works on Owlery's code, and change nothing in the app.

## The memory of a short heavy command

The Machine dialog lists under "What ran" the heavy commands, such as a repository's broad gate, its other checks and the setup of a ready worktree, each with the most memory its runs held. Owlery read that memory as the command started and then every five seconds. So a command shorter than that was listed with what it held in its first moment, often "0 GB", or with "not read" where that one reading had missed it.

- **Owlery reads the memory several times in the first five seconds of a run.** In a measurement on 2026-12-30, a two-second command that filled 300 MB of memory was kept with 1.3 MB before this change, and with 363 MB, its own program among them, after it. A run costs at most six more readings, each about 20 ms, however long it goes on.
- **A memory under 1 GB is shown in MB**, as "412 MB", and never as "0 GB".

**What to know:**

- A command that ends before any reading found it still says "not read".
- The figure is the most that one of the readings found. What a command held between two of them is not seen.
- Each row keeps the most over all the runs Owlery has kept, so a run from before this change counts with the memory it was kept with.

## The command that says which tests read a change

Issue #1009. The command answers in seconds, and a change of its maps no longer runs every test.

- **The command that lists the test files a change can break reads the imports itself.** `apps/desktop/scripts/tests-reading.mjs` had the test runner translate each file first, and on a busy machine the command's own test ran out of its 60 seconds. In a measurement on 2026-12-30 the processor's time for one start fell from 38.0 to 8.9 seconds. A test file that reaches the change only through an import of types is listed no more, since it does not load what changed.
- **A change of `scripts/suite-reads.mjs` lists the test files that read its maps, 26 on 2026-12-30, and not every test file.** That file names the scripts and documents that tests open by their path. A new test, `reader-rows.test.ts`, fails where a test opens such a file and the maps do not say so.
- **Fewer tests are left out of the list.** A test that names a file the change removed is listed now, and so is the test of the maps where a removed test file still stands in them. Where the command meets an import whose file it cannot read from the text, it stops and says what to write there.

## Tests that read too early on a busy machine

Issues #1644 and #1670. No test got a longer limit, and none that failed is run again.

- **Five test files wait for what they read.** `daemon-accounts.test.ts` could read an added account before the daemon had sent it. `daemon-ready-worktree.test.ts`, `ready-worktree.test.ts` and `ready-worktree-ports.test.ts` could fail where git was making or removing a worktree while they asked it for the list. Where git's error is one the helper `worktrees-listed.ts` knows for that moment, they now read the list again. Any other error still fails the test. `daemon-record-reads-pane.test.ts` gave itself a tenth of a second to read a session at work, and now keeps that session at work until it has read it.
- **Two failures say more.** Where a program a test did not wait for writes into a folder as the test removes it, the error now also names a file that stood there before and was written meanwhile, and says so where nothing written is left. Where the test of a process that a check leaves running fails, its first line holds what the record says of that process.

## Tests of Owlery's own commits on a busy machine

Issue #2061. No test that failed is run again, and one limit changed: a test of `daemon-word.test.ts` gave Owlery 8 seconds to start its second try of a commit, and now waits for that start under the 30 seconds that the suite gives a wait.

- **More tests that add or remove files with git after a commit of Owlery's now wait until that commit has ended.** Git moves the branch before it takes its lock on the staged files away. So `git log` already showed the commit while git still refused the test's own `git add` or `git rm`. Tests of `daemon-unruled-questions.test.ts`, `daemon-word-own-routing.test.ts` and `daemon-late-reversals.test.ts` could fail there. They now wait for `commitsEnded` of `daemon-run.ts`, and `docs/testing.md` has the rule. A test of `daemon-route-commit-panes.test.ts` waits for the same before its pane's work ends, since Owlery's two commits could otherwise come in the other order.
- **A merge that the test expects is judged once the refused commit is known.** One row of `finding-step-merge.test.ts` could have its merge judged while Owlery was still trying a commit, and nothing in the test judged it again.
- **More tests that read a session at work keep it at work until they have read it.** A session, a pane or a gate's command worked there for a set time, from a fraction of a second to a few seconds, which a busy machine could use up first. In four more tests, the session's own time limit could end it before the test did.
- **Three tests of a pane that outlives a close keep it running until they end.** The pane ended by itself after a second, so on a slow machine those tests of `daemon-panes-agent-state.test.ts` could pass without showing what the close did.
- **More tests of a silent pane let its time pass themselves.** Owlery calls a pane that sent nothing waiting after a set time. Tests of `daemon-panes-agent-state.test.ts` had to be ahead of that time. On a busy machine, those of an event, an exit and the clock's value could fail, and those of a close could pass without showing anything.
- **More tests that say Owlery committed nothing read git once the first try has ended.** Tests of `daemon-branch-name.test.ts`, `daemon-route-commit-panes.test.ts`, `daemon-route-work-item-panes.test.ts`, `daemon-word-panes.test.ts` and `daemon-word.test.ts` could read git before that try, and so miss a commit made beside a working session.
- **The tests of a commit that never ends read which signals were sent, and no longer fail where the end took long.** They are in `worktree-stands.test.ts` and `daemon-word.test.ts`.

## Tests that failed once beside other work

Issue #2206. No test got a longer limit, and none that failed is run again.

- **Four test files find a commit by its id without starting git for each try.** One or more tests of each of `merged-rounds.test.ts`, `chain-command-shared-commits.test.ts`, `chain-test-runner.test.ts` and `pr-check-shared-commits.test.ts` need one of two commits to come first by its id, which is as good as random. They amended that commit with git until its id did so, and a test that needed some thousands of tries ran out of its 60 seconds. They now work the ids out themselves, with the helper `commit-ids.ts`, and have git write the one commit they found. Three tests of `merged-rounds.test.ts` that each went through two cases one after the other are now two tests each.
- **Three more tests that start Owlery again wait for what it does with a chain that its last end cut.** Owlery first lists such a chain as stopped, and then starts it again itself. One test of each of `chain-run-files-live.test.ts`, `chain-stage-questions.test.ts` and `daemon-merge-pass.test.ts` could take the first list for the result. They now wait for `ownStartEnded` of `cut-stages.ts`, and `docs/testing.md` has the rule.
- **The test of two blocks of ports chosen at one moment reads no port of the machine.** It compared two readings of the machine's free ports, so another program that took a port between them failed it. It now reads that the second choice begins once the first has ended. A test beside it reads that Owlery asks the machine which ports are free.
- **Three faults in how Owlery ends a git that hangs fail a test again.** They are a longer time limit for the git of a commit, an end that comes late once it was asked for, and a longer wait for a commit as Owlery closes. A test for each stands in `worktree-stands.test.ts` or `daemon-word.test.ts`. They read the wait that Owlery asked for, or that it asked for none, and set no upper limit on the time that passed.
- **More tests over a chain of several stages wait for each of them.** They are six tests of `daemon-merge-pass.test.ts`, over a chain that hands a merge to the crafter, tests of `chain-judgments.test.ts` and `daemon-merge-pass-limit.test.ts`, and more tests that waited in their own words for a chain's end. Each gave one wait of 30 seconds to several stages of the chain, and on a slow machine that ran out while the chain went on. A wait that runs out now names the stage that did not come, or the one after which nothing came. The waits stand in `chain-stages.ts`, and `docs/testing.md` names them.
- **Two more long tests are split.** One of `chain-judgments.test.ts` is two tests now, and one of `chain-test-runner.test.ts` is one for each of its histories. On a slow machine each ran past the limit it had for all of them.
- **A test of `chain-branch-name.test.ts` no longer holds up the chain it waits for.** It started a git at each look, on the thread that Owlery's part of the test runs on. It now looks at what Owlery stored.
- **Four tests of a port that another program listens on hold for each port the system can give.** In `worktree-ports.test.ts`, a port from 65530 up had the test ask about ports past 65535, which do not exist, and fail. Owlery itself was not at fault: it asks about the ports 41000 to 47999 alone.
