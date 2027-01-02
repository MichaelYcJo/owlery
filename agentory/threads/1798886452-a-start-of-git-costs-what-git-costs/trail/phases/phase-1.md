# Phase 1: 1798886452-a-start-of-git-costs-what-git-costs

## What this phase found

**The bound of the plan's row is not reached where both sides are measured after the change.** A start with 47 folders now costs 4 to 5 times one with two, where it cost 9. The one with two folders fell too, from 0.41 ms to 0.15 ms. Against what a start with two folders cost before, the one with 47 costs 1.9 times. What is left is one look at each folder on the ways, about 83 on this `PATH` and 6 microseconds each, and a start that sees every change cannot leave one out. The orchestrator reads this departure.

**What was measured.** `process.cpuUsage()` around 200 starts in Electron's Node, the median of 7 runs, `<root>`'s main checkout as the folder, on the owner's Mac with its login `PATH` of 47 names and 40 distinct folders. The two rows of a pair were taken one after the other.

| A start of `git` for | Folders | Before, at aac61198d | After |
|---|---|---|---|
| the main checkout, load 5 | 2 | 0.41 ms CPU, 0.30 ms wall | 0.15 ms CPU, 0.10 ms wall |
| the main checkout, load 5 | 47 | 3.62 ms CPU, 1.91 ms wall | 0.77 ms CPU, 0.31 ms wall |
| a linked worktree, load 5 | 2 | 0.84 ms CPU | 0.60 ms CPU |
| a linked worktree, load 5 | 47 | 4.17 ms CPU | 1.36 ms CPU |
| the main checkout, load 32, twice | 2 | 0.94 and 0.89 ms CPU | 0.25 and 0.25 ms CPU |
| the main checkout, load 32, twice | 47 | 4.72 and 4.87 ms CPU | 0.94 and 0.91 ms CPU |
| the main checkout, with no turn of the event loop, load 5 | 47 | 1.13 ms CPU | 0.15 ms CPU |
| the main checkout, a folder of `PATH` changed before each start, load 32 | 48 | 5.26 ms CPU | 5.01 ms CPU |

Other agents' runs of the suite stood beside the rows of load 32. The rows of load 5 were taken before the last edit of the kept answer, which took the folder's number out of the comparison.

**How many calls of the disk one start makes**, counted at `node:fs` and `node:fs/promises`, for the main checkout:

| | Folders | Calls | Of them |
|---|---|---|---|
| Before | 2 | 28 | 14 looks for a `.git`, 4 below a `git` or a `gh` |
| Before | 47 | 371 | 210 looks for a `.git`, 81 of them below a `git` or a `gh`, which hold none; 40 looks at a `git` or a `gh`; 5 asked twice |
| After, nothing changed | 2 | 11 | |
| After, nothing changed | 47 | 93 | 91 `lstat` and 2 reads of a repository's own files |
| After, the first start | 47 | 248 | |

**What each open alternative saved, for 47 folders at load 4 to 5.** Asking less for the same answer, which is no look below a program, no second look at a part and the folder's own time in the place of a look for a `.git`, a `git` and a `gh`, gave 1.5 to 1.6 ms, since the walk along each path itself cost about 0.4 ms beside its calls. Keeping the whole answer with what it stood on gave 0.66 to 0.77 ms. The build holds the second, and the first for the walk it makes after a change.

**The seven cases, `node scripts/test-in-electron.mjs test/watch-marks.test.ts -t "S1 to S3"`**, user and system time together, two pairs one after the other, at a load between 17 and 45 from other agents' runs:

| | First pair | Second pair |
|---|---|---|
| Before, `apps/desktop/src` at aac61198d | 85.3 s | 96.6 s |
| After | 65.8 s | 67.7 s |

After the change with a `PATH` of 5 folders, they took 61.1 s.

**What was decided, each judged against `frame/plan.md` *What may not change*.**

- A kept answer stands on the time and the disk of each folder on a way, asked anew at each start after the start began. On this Mac each of these moved a folder's time: an entry made, removed, renamed, linked, renamed over another and swapped with another, within a folder and between two. Setting the older time back moved the one that is compared. 4,000 changes one after another carried 4,000 times. A probe in Python made them, in a folder on the disk `/` stands on.
- `/` says nothing of what it holds, since macOS puts folders in it with no new time. A folder on a disk of another kind than that of `/` says nothing either, and neither does one written less than 2 s before it was read. Each thing asked for in these is looked at itself at every start. A FAT disk mounted for a probe was told as another kind, and a `.git` file made on it between two starts was seen by the second.
- What a `.git` holds and which main checkouts Owlery keeps are read at every start and kept nowhere.
- What stands on a disk of another kind is asked one thing after another. Four threads take every read of the daemon that is waited for, and a look at each folder of a hung disk at once would hold all of them.
- No start shares a look with one under way, since a look that began before a start does not see what was changed before that start.
- The ways are kept for 256 questions, as `git-hooks.ts` keeps its readings.

**A third way stands outside the plan's alternatives, and it is the one that could come near the bound.** A thread of its own that reads with no turn of its event loop took 0.15 to 0.21 ms for 89 looks and 0.04 to 0.05 ms for 8, with the messages there and back. It costs 21 ms of CPU and 13.8 MB of memory once, and a disk that does not answer holds it, so each such disk needs another thread. It was measured alone and not built. The orchestrator reads this.

**A gap of the frame:** the plan's row names the cases of `git-apart`, and no test file of that name stands. `git-remote-programs.test.ts` was run in its place, since the rule's `check:` line in `docs/architecture.md` names it. The round reads this.

**Each case of `path-ways.test.ts` was seen red.** With the whole answer kept and nothing asked, each case but the one on how many ways are kept failed, in both of its orders:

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

**Each unit of `path-ways.ts` that sees a change was broken alone**, and a case named for that change failed: the time, the disk, a thing that did not stand, the 2 s, the kind of the disk, `/`, a look that was refused, the two ways of asking, the number kept, the asking itself, the keeping, and the note of a folder:

```
agentic mutate src/daemon/path-ways.ts --replace 'was.ctimeNs === is.ctimeNs' 'true' --replace 'was.dev === is.dev' 'true' --replace 'was === null && is === null)' 'true)' --replace 'near && now - Number(ctimeNs / 1_000_000n) > SETTLED_MS' 'near' --replace 'const near = yield* take(kind);' 'const near = (yield* take(kind)) || true;' --replace 'const ROOT = { near: true, tells: false };' 'const ROOT = { near: true, tells: true };' --replace 'reading.whole = false;' '' --replace '.filter(([, one]) => one.near)' '' --replace 'if (!one.near && !isStill' 'if (false && !isStill' --replace 'const KEPT_WAYS = 256;' 'const KEPT_WAYS = 2560;' --replace 'before !== undefined && (yield* areStill(before.stood))' 'before !== undefined' --replace 'if (reading.whole) kept.set' 'if (false) kept.set' --replace 'reading.stood.set(path, { was: { dev, ctimeNs }, near });' '' --tests "node scripts/test-in-electron.mjs test/path-ways.test.ts --bail 1"
agentic mutate: 13 mutants, 13 red, 0 SURVIVED, 0 with no verdict (116.8s)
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
