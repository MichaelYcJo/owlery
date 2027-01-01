# The paths of an open board

**On 2027-01-01 the read of 30 work items' paths, two at a time as a board's are, raised the reading process by 16 MB at its highest, and the same reads all begun at once by 29 to 32 MB.** After either the process held 1 MB more than before, and no path. Two at a time, the first path was answered after 0.08 to 0.11 s and the last after 1.6 to 2.1 s. All at once, no path was answered before 0.56 s and the last came after 0.6 to 1.5 s. So the bound of two halves what the reads add and brings the first lane sooner, and the last one later. None of these numbers is a limit.

## What was measured

| | |
|---|---|
| Date | 2027-01-01 |
| Commit | the work tree of issue #1004's board, whose `src/daemon/daemon-board.ts` and `src/daemon/work-path-reads.ts` are the ones the commit that adds this file holds |
| Machine | Apple M1 Pro, 10 cores, 16 GB. Other work ran on it: the 1-minute load average stood between 8.2 and 14.2 |
| Versions | macOS 27.3.1, git 2.54.0 (Apple Git-157), Node.js 22.14.0 |
| The work items | 30 branches of one repository, each with a worktree and the 16 steps `test/path-scene.ts#longPath` commits. The answer of one path is 2.9 KB of JSON |
| Each run | a process of its own, which makes the repository, reads one path so the code is loaded, collects its garbage and then reads the 30 |

The process is not the whole daemon. It runs the daemon's own reading of a path (`readWorkPath`) and, for the two at a time, the board's own turn (`BoardSubject`), and nothing else a daemon does. The memory of the git processes each read starts is not counted: with 30 reads at once up to 15 times as many of them run as with two.

## The runs

| | At most at once | First answer | Last answer | Heap at its highest | Process at its highest | Heap after |
|---|---|---|---|---|---|---|
| As the board reads, 1 | 2 | 109 ms | 2.1 s | + 8.8 MB | + 16.1 MB | + 1.0 MB |
| As the board reads, 2 | 2 | 109 ms | 2.1 s | + 8.9 MB | + 16.0 MB | + 1.0 MB |
| As the board reads, 3 | 2 | 79 ms | 1.6 s | + 8.7 MB | + 16.1 MB | + 1.0 MB |
| All at once, 1 | 30 | 1,408 ms | 1.5 s | + 14.4 MB | + 31.0 MB | + 1.0 MB |
| All at once, 2 | 30 | 956 ms | 1.1 s | + 15.5 MB | + 32.1 MB | + 1.0 MB |
| All at once, 3 | 30 | 564 ms | 0.6 s | + 15.7 MB | + 29.0 MB | + 1.0 MB |

Each difference is against the reading taken right before the 30 reads, by `process.memoryUsage()`: the heap is `heapUsed`, the process `rss`. The highest is the largest of the readings taken every 5 ms. The heap after is read once three collections have run.

## The command

A script that is not committed made the repository, called `readWorkPath` for each branch through `BoardSubject.readBoardPath` or directly, and printed one row. It was bundled with `esbuild` from `apps/desktop`, with `node-pty` replaced by an empty module, and run three times for each row's kind, the two kinds in turn:

```
node --expose-gc <scratch>/board.cjs two
node --expose-gc <scratch>/board.cjs all
```
