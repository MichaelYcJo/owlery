# Grounding: what Owlery does with the machine is told truly

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Memory design* | The dialog shows each run's peak memory so that the number of heavy commands can be checked against what ran. So the figure itself has to be right (*Scope* item 2) |
| `docs/architecture.md` *Overall layout* | What the daemon had started ends with it, and nothing of it is left with no window that shows it (*Scope* item 3) |
| `docs/architecture.md` *Overall layout* | Of a new subject and of a file's size: each new subject is a file of its own (*Scope* items 1, 2 and 5) |
| `docs/architecture.md` *What a session survives* | "whether it ends when the daemon crashes has not been run", of a role session. Phase 3 brings the run (*Scope* item 4) |
| `docs/architecture.md` *Code runs the order, the orchestrator judges* | The gate gives its command a variable that names a file in the run's folder, as `OWLERY_GATE_NOTES` does. H3 follows that form |
| `docs/testing.md` *The runs of a work item* | The launcher waits for its slots before vitest starts, so its wait is a time in which it does nothing else (H3) |
| `docs/roadmap.md` *Releases and the tracker* | Each phase merges by itself where it can, and no work item moves the version |

## Facts

Every probe ran on 2026-12-31 on a Mac of 10 cores with macOS 26.6, on processes the probe started, under `<scratch>/1798715303-the-machine-figures-and-ends-hold/frame/`. The load there stood between 100 and 125 from other work, which bounds each time below.

| # | Fact | Label | How it was read |
|---|---|---|---|
| F1 | **What produces #402:** `/bin/ps` is owned by root and runs with root's rights (set-user-ID), and a macOS sandbox refuses to start such a program even where its profile forbids nothing. Node then throws `spawn EPERM` at the call and never calls back. Started plainly, the same calls answer | executed | `ls -l /bin/ps`; `test_tmp_ps_refused.cjs`, plain and under `sandbox-exec -p '(version 1)(allow default)'` |
| F2 | `apps/desktop/src` starts `/bin/ps` in seven files: `daemon/heavy-runs.ts`, `daemon/gate-leftovers.ts`, `daemon/daemon-children.ts`, `daemon/daemon-chain-start.ts`, `daemon/machine.ts`, `daemon/ready-setup-run.ts` and `main/held-daemon.ts`. None catches a throw at the call. Three set no time limit: `heavy-runs.ts`, `daemon-chain-start.ts` and `ready-setup-run.ts` | read | `git grep '/bin/ps' -- apps/desktop/src`, then each file |
| F3 | No other program that `apps/desktop/src` starts by its whole path has the set-user-ID bit, so `/bin/ps` is the one a sandbox refuses for this cause | executed | `ls -l` of each path that `git grep -hoE` found |
| F4 | **What produces #2226:** resident size counts a shared page once for each process that holds it. A block of 100 MB that a parent shares with four children read 522 MiB as the sum of `ps`, 515 as the sum of each process's `phys_footprint`, and 115 as the summary of `/usr/bin/footprint`. A shell with 200 sleeping children read 99 MiB as the sum of `ps` | executed | `test_tmp_shared.py`, `test_tmp_mem.cjs` |
| F5 | `/usr/bin/footprint --noCategories -f bytes -t -p <pid>` reads the process and what it descends to, and prints a summary that counts shared memory once; of a single process it prints that one's figure and no summary. It needs no more rights than the person's for the person's own processes, and it starts in a sandbox. A number that is no process's id is read as part of a program's name, so it can print another program's figures | executed | `man footprint`; `test_tmp_mem.cjs`, `test_tmp_sh.cjs`, `-p 1` |
| F6 | **What a reading costs.** Over 41 Node processes: 0.30 s at the median, 0.34 s at most, 0.63 s of processor time, 41 MB of its own. Over a whole run of the desktop suite of 17 to 22 processes: 278 to 455 ms and 0.69 to 0.75 s of processor time. `ps` took 0.02 s. A process of 400 MB that was read 85 times in 3 s was held up no longer than without the readings | executed | `test_tmp_cost.cjs`, `test_tmp_suite.cjs`, `test_tmp_stall.cjs` |
| F7 | At a load of 124 the whole list of `/bin/ps` with command lines took 50 ms at the median and 90 ms at most over 40 readings | executed | `test_tmp_ps_time.cjs` |
| F8 | **What produces #2227:** both ends by force go on to kill the process where the list gave nothing. The dialog's words of an ordinary restart and quit say that every running session ends | read | `apps/desktop/src/main/held-daemon.ts`, `apps/desktop/src/daemon/held-stop.ts`, `apps/desktop/src/renderer/view/removal.ts` |
| F9 | Children with a group of their own and pipes to a parent that was killed went on for as long as they had work; one that printed without handling the broken pipe ended at its next print. Whether Claude Code goes on was not run: it starts an agent's session | executed | `test_tmp_orphan.cjs` |
| F10 | The suite already holds a run of the person's own `claude` against a stand-in model, whose background process is killed alone in the middle of a turn and whose session a next one ends. It spends no usage. It does not record what the session does before the next one starts | read | `apps/desktop/test/role-session-stopped.test.ts`, `apps/desktop/test/cut-daemon.ts` |
| F11 | **A set of breaks, measured** with the launcher's own code, at the base and at `origin/fix/2223-a-small-run-takes-spare-slots` as read on 2026-12-31: a set of eight runs of one slot and 1.5 s, one after another. Beside three wide runs the set waited 47.8 s at the base and 0.3 s with #2223, and the wide runs waited the same. Beside a run that measures, which holds every slot for 12 s, it waited 10.6 s on both, all of it in the first run. Behind a wide run and a waiting run that measures it waited 21.9 s on both, all of it in the first run. So a turn for the set would have saved nothing in either | executed | `test_tmp_set.mjs` |
| F12 | #2223's own replay of the suite's kept runs at twice their load gives runs of one or two slots 83.0 h of waiting at the base and 0.1 h with its change, and the longest wait 91.6 min and 2.0 min | read | The frame of `1798691977-the-suites-waits-cost-no-machine-time` on that branch, `frame/grounding.md`, read 2026-12-31 |
| F13 | **What produces #2224's second part:** both gates start one timer of 60 minutes with the command and stop it there. The launcher waits inside the command with no bound of its own, and tells the time it waited to nobody but its own reporter. A wide run gives up none of its wait under #2223, and F12's longest wait passes the 60 minutes | read | `apps/desktop/src/daemon/daemon-gate.ts`, `apps/desktop/src/daemon/chain-command-stages.ts`, `apps/desktop/scripts/test-in-electron.mjs`, `scripts/gate-course.mjs` |
| F14 | A closed lid put this Mac to sleep with `caffeinate -i` alone: the log's lines "due to 'Clamshell Sleep'". `caffeinate -s` keeps the system awake and "is valid only when system is running on AC power" | read | `man caffeinate`; #496's frame at `d3cac479c`, its G1 and G2 |
| F15 | The files the plan changes stand under the limit of 1000 lines, `apps/desktop/src/daemon/chain-command-stages.ts` and `apps/desktop/src/daemon/daemon-chain-start.ts` past the guide of 800. So the limit of a gate goes into a file of its own | executed | `wc -l` |
| F16 | Every environment the gate's script gives its commands is its own but one variable, and the launcher gives vitest its own with the suite's additions. So a variable of the gate reaches the launcher, and reaches the suite's cases too unless the launcher takes it away | read | `scripts/gate-course.mjs`, `apps/desktop/scripts/test-in-electron.mjs` |

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| A `try` around the one call in `heavy-runs.ts` (#402) | The same refusal comes from the six other callers: a cut stage's process or a held process's children are then neither read nor told | It fixes one place of seven of one cause |
| Reading the processes with another program than `ps` | `pgrep` gives no start time, group or command line with the id, and `/usr/bin/top` is refused by the same sandbox | It gives less, and one place to read is enough |
| Words in the dialog that say what the sum counts, with the figure as it is (#2226) | A person reads 1.8 times what a command takes, and has to work out how much of it is shared | The figure is there to set a number by; the fix of the symptom alone |
| The sum of each process's `phys_footprint` | 515 MiB for 115 (F4) | It counts shared memory again for each process |
| Reading at the pauses of today, every 5 s | Over a tree that takes half a second to read, a tenth of a core goes to the readings while the command needs it | The share of the time is bounded instead |
| Keeping the older runs' figures in "most memory" | A figure up to 1.8 times too high stays the highest for good | The dialog would go on showing what the issue reports |
| Saying in each dialog that an agent can go on unseen, and how to find it (#2227) | The person has to find a program that stands in the Mac's list under a version number | The end that leaves the agent is what is changed; the fix of the symptom alone |
| A file of every session started, which the app's end by force and the next start read | It has to tell a program from a later one of the same number, which needs `/bin/ps` or a second source, and after a complete quit no next start comes | An end that waits for the list needs none of it. The part a crash leaves is *What the daemon could do beyond the issue* item 3 |
| Killing the process at once and reading the list after | The programs then belong to no parent the list can name | The list is lost |
| A turn that spans several runs (#2224) | It holds slots while an agent edits the next break, and saves nothing in what was measured (F11) | *Cases left out*, and Q1 |
| A longer limit of the gate | A command that hangs holds the machine's turn that much longer, and a long line passes the longer limit too | The limit goes on bounding what the command does |
| The launcher asks the daemon to stop the clock | A gate in a pane and a run outside Owlery have no daemon to ask | A file works for both gates and for any repository's command |
| The gate reads the launcher's printed words about its wait | A changed sentence turns the rule off with no word | A form of its own (H3) |
