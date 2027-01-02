# Grounding: the number of agents Owlery proposes counts the memory macOS has compressed

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Memory design*, the rule on what the daemon reads at its start and proposes | The formula, the 679 MB, the five and the twenty agents, the agent's own process and the minute stay (*Scope*, its last paragraph). What "uses" counts is not said, and the work says it |
| `docs/architecture.md` *Memory design*, the rule on how many heavy commands run at once | A heavy command's memory is what macOS counts, and its next reading waits 20 times as long as the last took. One reading of agents each minute stays far under that share (F5) |
| `docs/architecture.md` *What a session survives*, the rule on an update of the app | A daemon of an earlier build goes on under a new window, so H2 is a field and S9 a scenario |
| `docs/architecture.md`, the rule on a file the daemon cannot read at its start | The measures of an earlier build leave without a word in the status line, since the file is read and nothing of it is broken (S6) |

## Facts

The Mac of F1 to F7: a MacBook Pro of 16 GB and 8 performance cores, macOS 27.3.1, up for a day and seven hours, at a load of 17 to 26 that other work made. Nothing was done to fill its memory. macOS kept 6.3 GiB of its processes' memory compressed in 2.9 GiB, and had moved 1.8 GB to disk (`vm_stat`, `sysctl vm.swapusage`). All was read on 2027-01-03, `executed`. A MiB is 1,048,576 bytes, which the window calls a MB.

| # | Fact |
|---|---|
| F1 | **What produces the symptom:** the agents' memory is read as `ps -o pid=,rss=`, in `apps/desktop/src/daemon/machine.ts`, and resident memory leaves out what macOS compressed or moved to disk. It also counts pages that only mirror a file and that macOS can take back at once: a process that read a mapped file of 64 MiB gave 142 MiB with `ps` and 72 with `footprint`, and a Claude Code process seconds after its start gave 174 and 52. So it is wrong both ways, too small where the Mac is full and too large where it is not |
| F2 | **The comparison.** The three Claude Code processes that ran on the Mac, each read every 15 s from 00:33:53 to 00:48:21, 58 times, with `ps -o rss= -p <pid>` and `footprint --swapped -f bytes -p <pid>`, in MiB. A, at work, up 31 hours: resident 376 to 638, footprint 574 to 601, of it compressed 154 to 340. B, idle, up 7 hours: resident 74 to 103, footprint 191 throughout, compressed 149 to 176. C, idle, up 5 hours: resident 131 to 167, footprint 165 throughout, compressed 93 to 128. **Between 00:35:55 and 00:36:26 A's resident memory fell from 606 to 376 while its footprint rose from 582 to 593**, and it was back at 557 within two minutes. The most each ever held, macOS's own `phys_footprint_peak`: 746, 456 and 216 |
| F3 | **The number Owlery would propose from it.** Half of 16 GB is 8,192 MiB. At the highest reading of A, resident memory holds 12 agents and the footprint 13. At the moment of A's lowest resident reading, 21 and 13, which is what a daemon that first reads A then would keep. From B alone, 79 and 42. The 8 performance cores are fewer than each, so **this Mac is proposed 8 with either figure**. The figure sets the number only where one agent takes more than the Mac's memory divided by twice its performance cores, 1,024 MiB here. There, the smaller reading proposes too many: an agent of 1,500 MiB read at A's lowest share of resident memory, 376 of 593, would count as 951 and be proposed 8 where 5 fit, `calculated` |
| F4 | `footprint` with several `-p` prints each process's line with the same figure as alone, and the blocks two of them share count in each line; only its summary counts them once. Two processes that share 64 MiB gave 67 MiB each, and a summary of 71. The three of F2 summed to within a tenth of a MiB of their summary |
| F5 | **What a reading costs**, one run of `footprint --noCategories -f bytes -p …`, its time and its CPU time. One agent, A: 0.04 s and 0.03 s. The three of F2: 0.07 and 0.11. Eight processes, the largest of the person's: 0.26 to 0.37 and 0.64 to 0.70. The 24 of another list: 0.71 to 0.88 and 1.8 to 2.0. `ps` for three took 0.02. The daemon reads once a minute while an agent lives. What bounds these times outside the repository: the Mac's cores, its load, and how many regions of memory each process has, some 4,000 for a Claude Code process. No number of the frame is set from them |
| F6 | **An id that gives nothing.** Where a process ended, it has no line, a line on the error stream names it, and the others are read, exit code 0; where it was the only one, exit code 66 and nothing is printed. **Where the person may not read a process, `footprint` takes its id for a part of a name and prints other processes that hold it**, exit code 0: id 1, which is root's, gave four programs with a 1 in their names. So a reader takes the lines of the ids it asked for, and no other |
| F7 | `footprint` does not stop what it reads. A process of 300 MB in 4,000 blocks noted its own longest pause while it counted, three times for 2 s: 11 to 16 ms unread, and 24 to 43 ms with 20 readings one after another in the 2 s. It did 6 to 16 parts of a hundred less in them. One reading a minute is 20 times fewer in 30 times the time. It starts as the person, with no right asked for, and reads Claude Code's own process |
| F8 | `git grep -n -i -w "rss\|rsize\|maxrss\|memoryUsage\|getAppMetrics\|workingSetSize\|privateBytes" -- apps/desktop/src apps/desktop/scripts apps/desktop/role-bundle scripts` prints lines of `apps/desktop/src/daemon/machine.ts` alone, `executed` |
| F9 | The process a pane's memory is read by is Claude Code's own: the pane's login shell ends in `exec` of it (`apps/desktop/src/daemon/hooks.ts`), and a headless session hands over the process of its CLI (`apps/desktop/src/daemon/adapters/claude.ts`) |
| F10 | `apps/desktop/src/daemon/command-memory.ts` starts `footprint` already, with an end for the caller and a limit, and reads a process's line, so the work moves that start and adds no program |
| F11 | `scripts/file-sizes.mjs` refuses a file over 1,000 lines. `apps/desktop/src/daemon/machine.ts` holds 304, and `apps/desktop/test/machine.test.ts`, the longest of the tests the work changes, 477 |

Not shown: what resident memory and the footprint give for an agent that grows while macOS compresses it, from its first minute on. It takes a Mac put under memory pressure, where the owner works. No choice of the frame turns on it: F2 shows the two apart in a working agent.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Keep resident memory, and say in the record that the figure need not change | An agent first read while the Mac is full counts as half of itself, and a Mac with little memory for each core is proposed too many | The owner's Mac gets 8 either way (F3), but the figure was more than a third too small for a working agent and about half for an idle one (F2), and the right one costs a hundredth of a core |
| Resident memory plus what is compressed | `ps` gives no compressed figure, so a second program is needed anyway | The sum still counts the pages that only mirror a file (F1) |
| `/usr/bin/top -l 1 -stats pid,mem` | One run took 0.9 s and 0.56 s of CPU for one process, `executed`. It prints rounded figures | It runs with root's rights, which a sandbox refuses, as it does `ps` |
| The peak macOS keeps for each process, `phys_footprint_peak` | B peaked at 456 MiB and holds 191, so a moment at its start would count for good | It answers what an agent once took, and the cap asks what agents hold side by side. It is a row of *Cases left out* |
| One run of `footprint` for each agent | Starts one program for each agent each minute | It gives the same lines (F4) and costs a start each |
| The old measures stay until twenty new ones push them out | Five old figures that are too small go on setting the number, which is the defect the issue names | Nothing tells a small old figure from a true one |
| A new file name for the new measures | The old file stays in the run folder for good, and an earlier build goes on from it | The list of objects does the same with one file (H1) |
| A notice in the status line after the update | Every person reads about a number that changes for few | The sentence under the number and the release note say it where it is read |
| The figure alone is changed, and the window says nothing | A person whose proposal moved after the update finds no reason | The sentence costs one field |
| `machine.ts` starts `footprint` itself, or takes it from `command-memory.ts` | Two starts of one program, or the agents' reading in the module of a heavy command | `docs/architecture.md` *Overall layout*: each subject in a module of its own |
