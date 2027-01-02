# Phase 1: 1798886452-a-start-of-git-costs-what-git-costs

## What this phase found

**The bound of the plan's row, at most twice the CPU of a start with two folders, is not met.** A start with 47 folders costs 4.0 to 4.5 times one with two where both are measured after the change. It cost 6.6 to 8.3 times before, in the same pairs. Against what a start with two folders cost before the change, it costs 1.5 to 1.9 times. The start with two folders became cheaper too, which keeps the first ratio high. What is left for 47 folders is one look at each folder on the ways, about 83 on this `PATH`, and a start that sees every change cannot leave one out. The issue keeps this item open, and the orchestrator reads it here.

**What was measured.** `process.cpuUsage()` around 200 starts in Electron's Node, the median of 7 runs, `<root>`'s main checkout as the folder, on the owner's Mac with its login `PATH` of 47 names and 40 distinct folders. "Before" is aac61198d and "after" is 9f14732d4. Each pair was taken one after the other, at a load between 15 and 24 from other agents' runs of the suite.

| A start of `git` for | Folders | Before, ms of CPU | After, ms of CPU |
|---|---|---|---|
| the main checkout, five pairs | 2 | 0.62, 0.76, 0.76, 0.70, 0.61 | 0.28, 0.27, 0.27, 0.30, 0.25 |
| the main checkout, five pairs | 47 | 5.05, 5.05, 5.16, 5.32, 5.03 | 1.17, 1.14, 1.12, 1.20, 1.12 |
| the main checkout, with no turn of the event loop, five pairs | 47 | 1.34, 1.25, 1.63, 1.50, 1.33 | 0.19, 0.18, 0.20, 0.19, 0.19 |
| a linked worktree | 2 | 1.34 | 0.73 |
| a linked worktree | 47 | 6.12 | 1.56 |
| the main checkout, a folder of `PATH` changed before each start | 48 | 5.36 | 5.23 |

The wall time of the main checkout's start with 47 folders was 2.5 to 3.5 ms before and 0.50 to 0.56 ms after.

**How many calls of the disk one start makes**, counted at `node:fs` and `node:fs/promises`, for the main checkout:

| | Folders | Calls | Of them |
|---|---|---|---|
| Before | 2 | 28 | 14 looks for a `.git`, 4 below a `git` or a `gh` |
| Before | 47 | 371 | 210 looks for a `.git`, 81 of them below a `git` or a `gh`, which hold none; 40 looks at a `git` or a `gh`; 5 asked twice |
| After, nothing changed | 2 | 11 | |
| After, nothing changed | 47 | 93 | 91 `lstat` and 2 reads of a repository's own files |
| After, the first start | 47 | 248 | |

**What each open alternative saved, for 47 folders at a load of 4 to 5, where a start cost 3.6 to 4.1 ms before.** Asking less for the same answer, which is no look below a program, no second look at a part and the folder's own time in the place of a look for a `.git`, a `git` and a `gh`, left 1.5 to 1.6 ms, since the walk along each path itself cost about 0.4 ms beside its calls. Keeping the whole answer with what it stood on left 0.66 to 0.77 ms, with all its looks asked at once. The build holds the second, and the first for the walk it makes after a change.

**The seven cases, `node scripts/test-in-electron.mjs test/watch-marks.test.ts -t "S1 to S3"`**, user and system time together, with `apps/desktop/src` at aac61198d and then at 9f14732d4, at a load between 16 and 24 from other agents' runs: 85.4 s before and 62.5 s after. An earlier form of the change, which asked all its looks at once, took 65.8 s and 67.7 s where the code before it took 85.3 s and 96.6 s, at a load between 17 and 45. With that form and a `PATH` of 5 folders they took 61.1 s.

**What was decided, each judged against `frame/plan.md` *What may not change*.**

- A kept answer stands on the time and the disk of each folder on a way, asked anew at each start after the start began. On this Mac each of these moved a folder's time: an entry made, removed, renamed, linked, renamed over another and swapped with another, within a folder and between two. Setting the older time back moved the one that is compared. 4,000 changes one after another carried 4,000 times. A probe in Python made them, in a folder on the disk `/` stands on.
- `/` says nothing of what it holds, since macOS puts folders in it with no new time. A folder on a disk of another kind than that of `/` says nothing either, and neither does one written less than 2 s before it was read. Each thing asked for in these is looked at itself at every start. A FAT disk mounted for a probe was told as another kind, and a `.git` file made on it between two starts was seen by the second.
- What a `.git` holds and which main checkouts Owlery keeps are read at every start and kept nowhere.
- A disk that does not answer holds one look of a start. Four threads take every read of the daemon that is waited for, and a disk can be put over any folder. So one path alone is asked below a folder that has not answered, a deepest one, whose answer says that each folder above it answers. On this `PATH` the looks go out in three turns. That costs 0.09 to 0.23 ms of a start over asking all of them at once, which is up to a fifth of a start after the change and up to 5 in 100 of one before it. Asking depth by depth cost 0.5 ms, since it takes a turn for each depth. Three folders below one that hangs held this many looks, counted in a probe that never answers for it:

  | | The folder hangs | What it holds hangs |
  |---|---|---|
  | Before the change, the first start and a later one | 1 | 3 |
  | All looks at once, a later start | 7 | 6 |
  | As built, the first start and a later one | 1 | 1 |

- No start shares a look with one under way, since a look that began before a start does not see what was changed before that start.
- The ways are kept for 256 questions, as `git-hooks.ts` keeps its readings.

**A third way stands outside the plan's alternatives, and it is the one that could come near the bound.** A thread of its own that reads with no turn of its event loop took 0.15 to 0.21 ms for 89 looks and 0.04 to 0.05 ms for 8, with the messages there and back. It costs 21 ms of CPU and 13.8 MB of memory once, and a disk that does not answer holds it, so each such disk needs another thread. It was measured alone and not built, which the orchestrator decided once it had read these numbers.

**A gap of the frame:** the plan's row names the cases of `git-apart`, and no test file of that name stands. `git-remote-programs.test.ts` was run in its place, since the rule's `check:` line in `docs/architecture.md` names it, as a row of *Judgments of the run* in `frame/plan.md` says.

**Each case of `path-ways.test.ts` was seen red.** At 847717b06, with the whole answer kept and nothing asked, each case but the one on how many ways are kept failed, in both of its orders:

```
agentic mutate src/daemon/worktree-starts.ts --replace 'export function* outsideWorktrees(env: NodeJS.ProcessEnv, from: string): Steps<NodeJS.ProcessEnv> {' 'const once = new Map<string, NodeJS.ProcessEnv>();
export function* outsideWorktrees(env: NodeJS.ProcessEnv, from: string): Steps<NodeJS.ProcessEnv> {
  const key = JSON.stringify([env.PATH, from]);
  const made = once.get(key) ?? (yield* outsideOnce(env, from));
  once.set(key, made);
  return made;
}
function* outsideOnce(env: NodeJS.ProcessEnv, from: string): Steps<NodeJS.ProcessEnv> {' --tests "node scripts/test-in-electron.mjs test/path-ways.test.ts"
red: the cases failed against the mutation (exit 1)
```

**Each unit of `path-ways.ts` that sees a change was broken alone**, and a case named for that change failed: the time, the disk, a thing that did not stand, the 2 s, the kind of the disk, `/`, a look that was refused, the number kept, the asking itself, the keeping, and the note of a folder. This was run at 08bb605e1. Its one survivor asks depth by depth, which sees the same and costs more turns:

```
agentic mutate src/daemon/path-ways.ts --replace 'kept.set(key, { turns: turnsOf(reading.stood), ways })' 'kept.set(key, { turns: [[...reading.stood]], ways })' --replace '[at === path ? turn : turn + 1]' '[turn]' --replace 'sort((a, b) => b.depth - a.depth)' 'sort((a, b) => a.depth - b.depth)' --replace 'answers.set(at, turn);' 'answers.set(at, -1);' --replace 'was.ctimeNs === is.ctimeNs' 'true' --replace 'was.dev === is.dev' 'true' --replace 'was === null && is === null)' 'true)' --replace 'now - Number(ctimeNs / 1_000_000n) > SETTLED_MS && (yield* take(kind))' '(yield* take(kind))' --replace 'now - Number(ctimeNs / 1_000_000n) > SETTLED_MS && (yield* take(kind))' 'now - Number(ctimeNs / 1_000_000n) > SETTLED_MS' --replace 'folder: { tells: false, mark: (yield* entryAt("/.git", false' 'folder: { tells: true, mark: (yield* entryAt("/.git", true' --replace 'reading.whole = false;' '' --replace 'const KEPT_WAYS = 256;' 'const KEPT_WAYS = 2560;' --replace 'before !== undefined && (yield* areStill(before.turns))' 'before !== undefined' --replace 'if (reading.whole) kept.set' 'if (false) kept.set' --replace 'reading.stood.set(path, { dev, ctimeNs });' '' --tests "node scripts/test-in-electron.mjs test/path-ways.test.ts --bail 1"
agentic mutate: 15 mutants, 14 red, 1 SURVIVED, 0 with no verdict (64.9s)
```

**The turns of the looks were broken again at 9f14732d4**, once the case "a disk that does not answer holds one look of a start" named which look that is. It is red with all looks asked at once, and with the depth by depth form too:

```
agentic mutate src/daemon/path-ways.ts --replace 'kept.set(key, { turns: turnsOf(reading.stood), ways })' 'kept.set(key, { turns: [[...reading.stood]], ways })' --replace '[at === path ? turn : turn + 1]' '[turn]' --replace 'sort((a, b) => b.depth - a.depth)' 'sort((a, b) => a.depth - b.depth)' --replace 'answers.set(at, turn);' 'answers.set(at, -1);' --tests "node scripts/test-in-electron.mjs test/path-ways.test.ts --bail 1"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (22.7s)
```

**The seam with `worktree-starts.ts` was broken at four places.** They are the way to a program in a folder, its repositories, and the two reads of a `.git` that is a folder. The last two survived the cases that stood, so `worktree-starts.test.ts` "has its git start in the main checkout, as where a `.git` file names that folder" was written, and they are red with it:

```
agentic mutate src/daemon/worktree-starts.ts --replace 'inside || way.below.some((program) => firstOn(program, repositories) !== null)' 'inside' --replace 'ways.flatMap((way) => [way, ...way.below])' 'ways' --replace 'folder ? "commondir" : ""' '""' --replace 'const own = folder ? texts[index] :' 'const own = folder ? null :' --tests "node scripts/test-in-electron.mjs test/worktree-starts.test.ts --bail 1"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (114.6s)
```

**The search for what the change made untrue.** The facts are where the way along a path is read, which was `read-steps.ts`, and that each start looks through each folder of `PATH`:

```
git grep -n "firstAlong\|withPrograms\|read-steps\.ts#\|git-hooks\.ts#atOnce\|waysOf" -- apps docs scripts
git grep -n "looks over\|looks at each folder\|each folder of .PATH\|every folder of .PATH" -- docs apps/desktop/src README.md README.ko.md
git grep -l "folder of .PATH\|PATH. names" -- docs apps/desktop/src apps/desktop/role-bundle README.md README.ko.md
```

- `docs/architecture.md` and its Korean twin, *A `git` or a `gh` that Owlery starts for a linked worktree starts in the repository's main checkout*: it says what holds at every start and not what a start reads, so it stands. Its `check:` line names the new file.
- `apps/desktop/src/daemon/session-path.ts`: it speaks of the script that stands for `git` in a session, which reads `PATH` itself.

Cases that drive another program: none in `apps/desktop/test/path-ways.test.ts`, `apps/desktop/test/worktree-starts.test.ts`: their changed cases run `git` to its end before each read and call the daemon's functions in the case's own process.
