# Changelog: a test's wait for a chain has 30 seconds for each step, a small test run starts beside a wide one that waits, and the line of waiting runs leaves the Mac's ports free

Issues #2221 and #2223. This is for whoever works on Owlery's code, and the app that ships is the same. No limit of a test was raised.

## A wait for a chain of several stages

Issue #2221.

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

## The line of waiting test runs

Issue #2223.

Runs of the desktop app's suite that share a machine stand in a line until enough of the machine is free. A run of one file at its back waited for every run before it, also where a part of the machine stood free that none of them could start on yet.

The line also used up the Mac's ports. Each waiting run connected to every other run of the line every 10 seconds, and again each time a run before it left. macOS has 16,384 ports for the connections of all programs, and keeps each one for 30 seconds after its connection closed. By calculation, a line of about 40 runs would have used them all, and then every program on the Mac fails to connect. The longest line seen had about 20 runs.

- **A run of a few test files starts beside a wide run that waits, on a part of the machine the wide run does not need.** The run at the front of the line holds the machine's turn. Where it asks for several of the machine's slots, one for each core, it now names the ones it can do without, and a run behind it that asks no more than those takes them and says so. On a machine of 10, with one run holding 7 slots and a second waiting for 7, eight runs of one file each waited 22 to 42 seconds before. They now start at once, and the wide run starts in both cases as the first one ends.
- **The wide run starts, at the latest, when the runs that held slots as it got the turn have ended**, however many small runs started past it by then.
- **A run that waits connects to the whole line when it joins it and when it comes first. In between, it asks only the run right ahead of it and the run that holds the machine's turn**, each every 10 seconds. With 20 runs behind one that held the whole machine, about 500 connections are counted, where the same scene took 2,372 before.
- **A run no longer starts beside one that holds the whole machine because it had no port left to ask who holds it.** It took each failed connection for a sign that nobody was there. Now only a connection that is refused, is reset or closes with no answer says that. After any other error the run waits, says once that it cannot ask, with the error's code, and tries again every 10 seconds.
- **A run no longer starts beside all others at once where macOS was out of network buffers, memory or open files as it bound a port.** It says so once and tries again every 10 seconds, for 2 minutes in all. After that it goes on without, as before.
- **The turn still goes from run to run in the order they began to wait.** A run that starts on spare slots leaves the line without having had the turn. No run starts before one ahead of it that asks for the whole machine, as a run that measures does, unless that one is suspended.

What to know:

- A wide run can wait longer than before, within its limit. Where only small runs hold the machine, later small runs may take the free slots it would have started on. In one such scene a wide run waited 32.5 seconds in place of 10.5, while three small runs started at once in place of after 14.
- A small run waits as before where the wide run needs every slot, where fewer slots are spare than it asks for, and where a run ahead of it asks for the whole machine.
- A spare slot that frees while a run waits is found within about 10 seconds.
- A run asks about a suspended run ahead of it only once that one is right ahead. So where runs stand suspended at the front of the line, a run behind them can start up to about 2 seconds later for each of them, where the machine is free by then. Before, the runs behind already knew.
- A run that could not ask who holds a port for 2 minutes takes that holder for a suspended run, so an error that stays, such as one a firewall gives, does not hold it up for good. It then goes past that run in the line. Where too few parts of the machine are left without the ones it could not ask about, it starts without its own and says so, and can run beside a run that measures.
- A branch has this once it holds the change. Until then its runs ask the whole line, name no spare slot and take none, and no run starts past one of them that waits ahead of it. So small runs still wait behind wide ones for as long as older branches run tests on the same Mac.
