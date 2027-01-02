# An agent's memory: what `ps` and `footprint` give

**On 2027-01-03, on a Mac of 16 GB that other work kept busy, a Claude Code process at work lost more than a third of its resident memory within half a minute, while what macOS counts for it rose.** Its resident memory, which `ps` gives, fell from 606 to 376 MB. Its footprint, which macOS's `footprint` gives and which counts what macOS compressed or moved to disk, went from 582 to 593 MB. So a number of agents proposed from resident memory can come out higher the less room the Mac has. This is the page that `docs/architecture.md` *Memory design* cites for why the daemon reads an agent with `footprint`. No number here is a limit on a feature.

## What was measured

| | |
|---|---|
| Date | 2027-01-03 |
| Commit | `31bf4cdff`, whose daemon read the agents' resident memory |
| Machine | MacBook Pro, 16 GB, 8 performance cores, up for a day and seven hours |
| Versions | macOS 27.3.1 |
| The Mac's memory | nothing was done to fill it. macOS kept 6.3 GB of its processes' memory compressed in 2.9 GB, and had moved 1.8 GB to disk |
| Load | 17 to 26, from other work |
| The processes | the three Claude Code processes that ran on the Mac |
| 1 MB | 1,048,576 bytes, as Activity Monitor counts it, and 1 GB is 1,024 of them |

Each process was read every 15 seconds from 00:33:53 to 00:48:21, 58 times, with both programs:

```
ps -o rss= -p <pid>
footprint --swapped -f bytes -p <pid>
```

## The comparison

Each range is the lowest and the highest of the 58 readings, in MB. What is compressed, or moved to disk, is part of the footprint. The last column is the most the process ever held, as macOS keeps it.

| Process | Resident memory | Footprint | Of it compressed | Highest footprint ever |
|---|---|---|---|---|
| A, at work, up 31 hours | 376 to 638 | 574 to 601 | 154 to 340 | 746 |
| B, idle, up 7 hours | 74 to 103 | 191 | 149 to 176 | 456 |
| C, idle, up 5 hours | 131 to 167 | 165 | 93 to 128 | 216 |

- **Resident memory swings with the Mac and not with the agent.** A's fall came between 00:35:55 and 00:36:26, and its resident memory was back at 557 MB within two minutes. Over the quarter of an hour its footprint moved by 27 MB.
- **Resident memory can also be too large.** It counts pages that only mirror a file, which macOS can take back at once. A test process that read a mapped file of 64 MB gave 142 MB with `ps` and 72 MB with `footprint`. A Claude Code process seconds after its start gave 174 and 52.

## What it changes in the number of agents

The cap on agents is the smaller of the performance cores and half of the memory divided by the highest value read of an agent. Half of this Mac's memory is 8,192 MB.

| Read | By resident memory | By footprint |
|---|---|---|
| A at its highest reading | 12 | 13 |
| A at the moment of its lowest resident memory | 21 | 13 |
| B alone | 79 | 42 |

The 8 performance cores are fewer than each of these, so this Mac is proposed 8 agents either way. The memory sets the number only where one agent takes more than the Mac's memory divided by twice its performance cores, which is 1,024 MB here. There, resident memory can propose too many. An agent of 1,500 MB read at A's lowest share, 376 of 593, would count as 951 MB, and 8 agents would be proposed where 5 fit. That case was calculated and not measured.

## What a reading costs

One run of `footprint --noCategories -f bytes` with a `-p` for each process:

| Processes in the run | Time | Processor time |
|---|---|---|
| 1, process A | 0.04 s | 0.03 s |
| 3, the three above | 0.07 s | 0.11 s |
| 8, the largest on the Mac of the user who ran it | 0.26 to 0.37 s | 0.64 to 0.70 s |
| 24 | 0.71 to 0.88 s | 1.8 to 2.0 s |

`ps` took 0.02 s for three. The daemon reads once a minute while an agent lives, so eight processes as large as these cost a little over a hundredth of one core. These times stand on the Mac's cores, its load and how many regions of memory a process has, some 4,000 for a Claude Code process.

- **One run gives for several processes what a run for each gives.** Each process's line gives the same figure as alone. A block that two processes share counts in the line of each: two that share 64 MB gave 67 MB each, where the run's sum was 71.
- **`footprint` does not stop what it reads.** A process of 300 MB in 4,000 blocks noted its own longest pause over 2 seconds, three times: 11 to 16 ms unread, and 24 to 43 ms while 20 readings followed one another.
- **An id that `footprint` cannot read gives no figure of it.** A process that ended has no line, and the others are read. Where the person may not read a process, as one of another user, `footprint` takes the id for a part of a name and prints other processes, so the daemon takes the ids it asked for and no other.

## What was not measured

- What both programs give for an agent from its first minute on, while it grows and macOS compresses it. It takes a Mac put short of memory on purpose.
- An agent's memory between two readings. A peak that an agent gives back within the minute is not seen, and neither is what the programs it starts hold.
