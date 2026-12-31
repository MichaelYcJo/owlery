# Changelog: a test's wait for a chain has 30 seconds for each step, and a wait that reads git leaves Owlery more of the thread

Issue #2221. This is for whoever writes or reads a test of Owlery's. It changes how the tests wait, and nothing in the app. No limit was raised.

## A wait for a chain of several stages

A test could wait once, for 30 seconds, for a whole chain: a review round, a broad gate, an inspection. On a busy machine that time ran out while the chain was still at work. The test failed in the gate, passed when it was run again, and somebody had to read why.

- **A wait of a daemon's client, in `chain-run.ts` or `daemon-run.ts`, now has its 30 seconds for each step of the chain.** A step is the begin or the end of a stage, or another state of the chain. So a test can wait once for a chain's end, and needs no wait for each stage.
- **A test with no client connected can wait the same way, with `untilStored` in `chain-stages.ts`.** It reads the steps from the daemon's store. A test that waits for the daemon's own exit uses it.
- **The tests that called the plain wait `until` over more than one stage now use one of these.** A plain `until` still has 30 seconds in all, so call it only for what comes within one stage.
- **A wait that runs out after a step names that step**, as in "timed out after 30000 ms waiting for work item 1's chain rested, after the last step of work item 1's chain, stage 1, `round`, working".
- **A limit the test names itself still holds for the whole wait.**

What to know:

- A step of any work item's chain that the client sees counts. Where a test's own chain hangs while another one goes on, its wait fails later than before.
- The limit of 60 seconds for a whole test stands. A chain that takes longer than that still fails its test, and the failure names the wait. Six tests came to that limit on a slowed machine with their chains still at work: one of a merge that a usage limit ended, one of the questions a failed stage leaves, one of the bring-up of a second work item, two of a stage whose commit was cut off, and one of a release that holds back a merge while it closes. Each does less in one test now, and what they checked is still checked. Two more tests that ran nearly as long are split too.

## A wait that reads git

Many tests of the daemon run it in their own process, on the same thread. A wait whose every look starts a git and waits for it kept that thread from the daemon, and so slowed the very thing it waited for.

- **A wait now rests after each look for four times as long as the look held the thread**, where that is longer than its usual interval, which is 20 milliseconds unless the wait names another. The rule stands in `waits.ts`, which the tests' waits go through, so no test had to change.
- **A look that holds the thread for a moment only is followed by the same rest as before.** What a look waits for without holding the thread, such as an answer of the app's page, does not count.
- **A wait still fails at its limit.** The longer rest ends there, and the wait looks once more before it fails.

In a measurement on 2026-12-31, ten test files that wait by git ran once without and once with the longer rest. In the waits with a look of more than 4 milliseconds, the looks held the thread for 20 seconds in all without it and for 6 seconds with it. The times of the ten files summed to 459 and 364 seconds. Other work ran on the machine both times, so the second pair shows a direction and no exact saving. The longest rest was 0.4 seconds.

What to know:

- A wait can miss a state that stands for less time than its rest. Where a test waits by git, let it wait for a state that stays, such as a commit in the log.
