# Phase 1: 1798752123-what-a-session-wrote-stays-where-it-belongs

## What this phase found

### What later phases stand on

- `apps/desktop/src/daemon/worktree-starts.ts` holds H1. `startFor(folder, main)` gives `{ cwd, first }`, where `first` is `["-C", <folder>]` or empty. `standsAt` says what a folder is to git, `checkoutOf` gives the main checkout of a repository, `mainOf` the one that stands in no linked worktree, and `outsideWorktrees` rewrites `PATH` and `GIT_EXEC_PATH`.
- `git-hooks.ts#gitStart(folder, env, bounds, { hooks, args, gh })` gives `{ cwd, first, env }`, and `gitStartSync` the same with no turn of the event loop. `hookEnvironment` and `withoutHooks` still give the environment alone. `startOf` gives the folder and the arguments where the caller has the environment already.
- `GitHubCli.cwd` is still the folder a call is for, the worktree. `github.ts#runProcess` decides where the program starts, so the push of a pull request still runs the worktree's hooks until phase 3.
- `read-steps.ts` holds the reads that can be taken with a wait or at once, which stood in `git-hooks.ts`.

### Choices taken from a `left to the build` row

- The units of `worktree-starts.ts` are the ones above, and `git-hooks.ts` gives it the main checkout that the repository's configuration names. Judged against H1 and `docs/architecture.md` *Overall layout*, which asks a new subject for a module of its own.
- `test/stand-ins.ts#standIn` has a stand-in named `git` go to the folder that a leading `-C` names and take the two arguments away. So a stand-in's text reads the command as its first argument, in the folder git works in, and finds the folder that `-C` named in `$TOLD`, which is empty for a git that a case or another stand-in runs itself. Nearly every case stayed as it was. `standInAsStarted` does neither, for a case about the folder a program starts in. `test/repositories.ts#traced` leaves the two arguments out.

### Where the tree asked for more than the frame states

- **The `gh` of a repository that stands inside a linked worktree of another one starts in that inner repository.** H1 sends `gh` to the main checkout and does not say what holds where that checkout stands in a linked worktree itself. Any other folder names another repository on GitHub, so the call would be wrong. A `git` for the same folder starts in the outer main checkout, as `git-programs.ts` already had it. Judged against H1, "`gh` … takes the repository from the folder it starts in".
- **`record-at-commit.ts` starts git in `/` with `-C` for a main checkout too.** It gave git `-C` and the daemon's own folder before, so that the daemon's thread enters no folder of the person's disk. The daemon's own folder can itself be one where a file chooses a program, and `/` is none. The tree's rule in that unit's comment outranks S5's "starts in the folder itself" here.
- **A git whose configuration cannot be read, at the starts that go on without it (`startWithoutHooks`), starts in `/` with `-C`, and its `PATH` is read as in a worktree.** Nothing says there which folder it is.
- **The `du` of an archive is `/usr/bin/du`.** S3 maps a folder of `PATH`, and `du` starts in the worktree, so a shim of it would still ask the worktree.
- **The stand-ins for `gh` read the worktree from the folder they started in.** H1 takes that from them. `test/stand-ins.ts#GOES_TO_THE_WORK` has a stand-in go to the worktree of the branch, the pull request or the commit that a call names, as GitHub tells them apart. `test/bring-up-world.ts`, `test/watch-merge-cases.ts` and `test/daemon-release-hold.test.ts` use that text. `test/chain-run.ts` does not, and what it did in its place was wrong: *What the broad gate showed afterwards* says how.

### Cases narrowed or changed because an act starts elsewhere

- `test/git-remote-programs.test.ts` "is no `du` of any checkout …" held that the main checkout's `du` of a relative folder of `PATH` measures. No `du` of `PATH` runs now, and the case holds that the sizes still come.
- `test/read-limits.test.ts` puts its hanging `du` through the option `du` of `readArchive`, since `PATH` no longer leads to one.
- `test/archived-record.test.ts` held that git for the archived records starts in the daemon's own folder. It starts in `/`.
- `test/git-programs.test.ts` "changes nothing where the configuration names none …" gives its own `PATH`: the suite's can name `node_modules/.bin` of the linked worktree the suite runs in, which is now read as the main checkout's.
- The stand-ins for `git` of `test/branch-record.test.ts`, `test/daemon-branch-facts.test.ts`, `test/daemon-branch-record.test.ts`, `test/daemon-prerequisites.test.ts`, `test/prerequisites-turn.test.ts` and `test/daemon-archived-issue.test.ts` told a read of the main checkout by its `-C`, and now read the command or `$TOLD`.
- `test/watch-merge.test.ts` and `test/merge-ask.test.ts` told whose read of the repository and of a branch's rules a call was by the folder `gh` started in. Those two calls name no work item and start in the main checkout, so the cases count them there.
- `test/daemon-open-pull-request.test.ts` "waits at the daemon's close for a press under way as for a commit …" names the one git that the stand-in for `gh` runs itself, which now asks for the branch's head.

### What the broad gate showed afterwards

The broad gate failed in both cases of `test/merge-pull-request-view.test.ts`: "Merge" was never pressable.

- **The cause is the stand-in for `gh` of `test/chain-run.ts`, as this phase left it.** Before H1 its `pr view` answered with the head of the folder it started in, a work item's worktree. This phase had it answer with the head of the branch of the last `--head` a call named, and where no call had named one, with the last worktree that `git worktree list` gives. Each was a guess. In that file two work items stored the same pull request, number 1, and no call names a branch. A log in the stand-in showed each read of it, for either work item, started in the main checkout and answered with the second work item's head. The first work item's view then held a pull request at a head that no inspection cleared, and the app was right to offer no merge of it.
- **A person's merge button is not touched.** Owlery gives each `gh pr view` the pull request's address. The `gh` of GitHub, asked for one address from the main checkout and from two worktrees at three different heads, gave the same head each time.
- **The stand-in no longer guesses between two work items.** It answers with the head of the worktree that the case told it (`GhStandIn.pullRequestOf`), or of the branch that its own `pr create` opened the pull request of, and with the head it last had once that is gone. A number nobody told is taken for the work item's whose worktree is the only linked one on a branch at its first read, and stays its. That one is still taken on trust, as the comment of `pullRequestOf` says: a case tells the stand-in of a pull request that is no work item's. Where no head is sure, the read is refused and the case fails with a sentence that says what to tell it. A number is refused to a second work item, and the stand-in's own `pr create` passes over a number that is taken. It numbers the pull requests it opens, where it gave each the number 1. So the guess showed itself in files that had passed on it: `test/daemon-pull-request.test.ts`, `test/daemon-notices-run.test.ts`, `test/daemon-wait-stop.test.ts` and `test/open-pull-request-view.test.ts`. The first and the helpers of the next two, `test/open-pull-request-world.ts` and `test/daemon-wait-cases.ts`, now say whose each pull request is, and the last reads the number that each has. `test/archived-pull-request.test.ts` had passed on an empty head, since its folder is no repository, and now gives the answer itself. `test/merge-pull-request-cases.ts` and `test/pull-request-send-head.test.ts` had passed on the main checkout's head, or on that of a worktree that stands on no branch, and now tell the stand-in too. Judged against the orchestrator's request, which has each stand-in take the head of its work item's worktree.
- **How the stand-ins were listed this time.** The sweeps before this one read the files that a search for words gave. This one took each call of `standIn`, `standInAsStarted` and `standInFrom`, each write with an executable mode, each `chmod` to one, each link and each text that opens with `#!` from the syntax tree of the files of `test` and `scripts`, with the files git marks as executable and each value a case gives the daemon's option `gh`. Then the run's wrapper was changed for one run, so that each stand-in named `gh`, `cli` or `claude` noted its text, the folder it started in, and each `git` without `-C` and each `pwd` that it ran. Of the texts that ran, those that read their folder are the ones below, and the one above and the first two below took from it what the call was about.
  - They go to the work the call names while its worktree stands: `test/bring-up-world.ts`, `test/watch-merge-cases.ts` and `test/daemon-release-hold.test.ts`. Once it was gone, the first two read the main checkout's head and gave it for the work item's. They now give the head the pull request last had, and refuse a read that has none. `test/daemon-release-hold.test.ts` takes no head from the folder itself.
  - They read the repository, which is the main checkout's: `test/daemon-release-hold.test.ts` for the release's own pull request, `test/origin-repository.test.ts`, `test/draft-releases-view.test.ts`, `test/keyboard-place.test.ts`, `test/work-item-form.test.ts` and `test/github-stand-in.ts`.
  - Their case is about the folder: `test/worktree-starts.test.ts`, `test/git-remote-programs.test.ts`, `test/stand-ins.test.ts` and `test/claude-adapter.test.ts`.
  - `test/role-stand-in.ts` reads the worktree a session runs in, which did not move.
- **A stand-in for `git` cannot fall into this.** `standIn` has it go to the folder that `-C` names before its text runs. `test/session-path.test.ts` and `test/worktree-starts.test.ts` make theirs with `standInAsStarted`, for cases about the folder, and `test/source-reads.test.ts`, `test/run-files.test.ts` and `test/suite-environment-reads.test.ts` write theirs whole, and none of the three reads a folder.

Each refusal and each head kept is held by `test/gh-stand-in.test.ts`, and was seen red with its guard out, by `agentic mutate` with that file as `--tests`:

| File | What was taken out | Result |
|---|---|---|
| `test/chain-run.ts` | the refusal of a read, of a number told twice and of one told over the stand-in's own; the numbers `pr create` passes over; the number kept for its first work item; the head kept; the two conditions of the only worktree on a branch | 8 mutants, 8 red |
| `test/stand-ins.ts` | the failure of the case after a refusal | red |
| `test/bring-up-world.ts` | the refusal of a read, of a merge and of a list; the head kept; the condition that the worktree stands | 5 mutants, 5 red, the last once the case's remote held the main checkout's branch too |
| `test/watch-merge-cases.ts` | the refusal of a read; the head kept; the condition that the worktree stands | 3 mutants, 3 red |

The second number that `test/daemon-wait-cases.ts` gives is held by `test/daemon-wait-word.test.ts`, and the head that the watch keeps for a work item whose folder is gone by `test/watch-merge.test.ts`. Both were seen red the same way.

At `40207759a`, one run of `pnpm run test` took each file whose stand-in was judged, each file that reads `test/chain-run.ts` and each built-app file that reads a shared stand-in for `gh` or `claude`: 362 files passed and 9 skip themselves. Of the nine, `test/screenshots.test.ts` waits for its own run, `test/memory.test.ts` for its measurement, and the seven of the role sessions for a person's login. `pnpm run typecheck` ended with 0.

Once the stand-ins refused what they could not be sure of, each file that reads `test/chain-run.ts`, `test/daemon-wait-cases.ts`, `test/watch-merge-cases.ts` or `test/bring-up-world.ts` ran again with their text as `a0d70a1b4` holds it, in runs of a few files: all passed but the role sessions' files, which skip themselves without a person's login.

Cases that drive another program: none in `apps/desktop/test/gh-stand-in.test.ts`, whose new case waits out each call before the next. The other files changed are what a stand-in answers or the number a case reads, with no act and no wait changed.

### Further statements of R2

- `apps/desktop/src/daemon/daemon-children.ts` said that Owlery gives git and `gh` no option before the command.
- `docs/architecture.md` *Agent adapters*, and its Korean twin, said that Owlery runs `gh` in a linked worktree, and that a role's `PATH` maps only the folders named relatively.
- `apps/desktop/src/daemon/adapters/claude.ts` said the last of these too.

### What each new case shows

Each claim was taken in a clone in the scratch folder, at the phase's code. `T` stands for `pnpm --dir apps/desktop run test test/worktree-starts.test.ts --bail 1`. `D` stands for `apps/desktop/src/daemon`.

The rule itself, each break its own run, seen red:

```
agentic mutate D/worktree-starts.ts --replace '(main === null ? { cwd: folder, first: [] } : { cwd: main, first: ["-C", resolve(folder)] })' '(main === undefined ? { cwd: main, first: [] } : { cwd: folder, first: [] })' --replace 'if ((yield* standsAt(kept)).repository?.common === common) return kept;' 'if (kept === common) return kept;' --replace 'const main = own === null ? yield* checkoutOf(shares, named) : folder;' 'const main = yield* checkoutOf(shares, named);' --replace 'if (main === null) return null;' 'if (main === null) return folder;' --replace 'return yield* outside(place, left - 1);' 'return place;' --replace 'const places = yield* take(placesAt(named));' 'const places = named;' --replace 'made[name] = "/dev/null";' 'made[name] = "";' --tests T
agentic mutate: 10 mutants, 7 red, 3 SURVIVED, 0 with no verdict (124.2s)
```

The call held three breaks more, and those survived. Two got assertions, and were then seen red:

```
agentic mutate D/worktree-starts.ts --replace 'if (main !== null && (yield* take(realOf(main))) !== null) return main;' 'if (main !== null) return main;' --replace 'return shares === null ? main : yield* mainOf(shares, null, left - 1);' 'return main;' --tests T
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (38.4s)
```

The third takes out `if (shares === null) return folder;` of `ghFolder`. No start reaches that line, since `gitStart` answers for a main checkout before it, and the line stands for the type.

Each start of a git, with its wiring taken out, seen red, one call for each of `source-reads.ts`, `worktree-snapshot.ts`, `worktree-bases.ts` and `worktree-repository.ts`, whose break gives the start its folder back:

```
agentic mutate D/source-reads.ts --replace '[...start.first, ...args], { cwd: start.cwd,' 'args, { cwd,' --tests T
red: the cases failed against the mutation (exit 1) (19.5s)
```

```
agentic mutate D/record-at-commit.ts --replace '[...start.first, ...args], { cwd: start.cwd,' 'args, { cwd: repo,' --tests T
red: the cases failed against the mutation (exit 1) (16.6s)
```

`bounded-git.ts`, a break for each of its four ways to a start and one for the arguments, seen red:

```
agentic mutate D/bounded-git.ts --replace 'if (hooks === "given") return { ...(await startOf(options.cwd, bounds)), env: options.env };' 'if (hooks === "given") return { cwd: options.cwd, first: [], env: options.env };' --replace 'return { ...(await startOf(options.cwd, bounds)), env: await hookEnvironment(hooks.of, options.env, bounds, { args }) };' 'return { cwd: options.cwd, first: [], env: await hookEnvironment(hooks.of, options.env, bounds, { args }) };' --replace 'return await startWithoutHooks(options.cwd, bounds, options.env, args);' 'return { ...(await startWithoutHooks(options.cwd, bounds, options.env, args)), cwd: options.cwd, first: [] };' --replace '[...options.first, ...pastSettings(namingPointers(args))]' 'pastSettings(namingPointers(args))' --replace 'return await gitStart(options.cwd, options.env, bounds, { args, hooks });' 'return { ...(await gitStart(options.cwd, options.env, bounds, { args, hooks })), cwd: options.cwd, first: [] };' --tests T
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (35.1s)
```

`gh`, and the reading of git's configuration, seen red:

```
agentic mutate D/github.ts --replace '{ args, hooks: options.hooks } : { gh: true }' '{ args, hooks: options.hooks } : {}' --replace 'const spawned = { cwd: start.cwd,' 'const spawned = { cwd: options.cwd,' --tests T
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (21.8s)
```

```
agentic mutate D/git-hooks.ts --replace 'const args = [...start.first, ...CONFIG_OF_HOOKS,' 'const args = [...CONFIG_OF_HOOKS,' --replace 'const how = { cwd: start.cwd, env,' 'const how = { cwd: start.first[1] ?? start.cwd, env,' --replace 'env: as(yield* outsideWorktrees(before)) };' 'env };' --replace 'return yield* outsideWorktrees(leadingNowhere(env, main));' 'return leadingNowhere(env, main);' --tests T
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (43.3s)
```

```
agentic mutate D/git-hooks.ts --replace 'given(atOnce(found(env, "/")), noHooks([]))' 'given(env, noHooks([]))' --tests T
red: the cases failed against the mutation (exit 1) (20.8s)
```

The stand-in's own case, with `test/stand-ins.test.ts` in the place of `T`'s file, seen red:

```
agentic mutate apps/desktop/test/stand-ins.ts --replace 'basename(file) === "git" ? `${GOES}\n${body}` : body' 'body' --replace 'cd "$2" && shift 2 || exit 128' 'cd "$2"; shift 2' --tests T
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.3s)
```

### What ran

In `apps/desktop`, `pnpm run typecheck` ended with 0. `pnpm run test` ran the 222 files of the layers before the built app that put a stand-in for `git` or `gh` on the path or read one of the shared ones, `git-hooks`, `git-programs` and `git-remote-programs` among them, with `worktree-starts`. It ran 51 more files of the layers `process` and `pty` that read a changed module of the daemon, and `citations`, `file-sizes`, `reader-rows`, `layers` and `tests-reading`. Each passed at the phase's code, but for three files of the layer `pty` whose cases skip themselves. At the repository's top, `node scripts/documents-check.mjs` ended with 0. The built-app files with a stand-in for `git` or `gh` ran in none of these calls, and `gaps.md` gives them to the broad gate.

Cases that drive another program:

- `apps/desktop/test/watch-merge.test.ts` "stores the pull request merged with no request for changes": the flags that hold and fail the press's read after its merge stand on the watch's reads of both pull requests answered, shown reached by the wait for a `repo view` of each at line 253; the release of that read stands on the watch's store of the second request, shown reached by the wait at line 258
- `apps/desktop/test/watch-merge.test.ts` "asks the merge of the work item made first first": the release of the first read stands on the second work item's read having come to its turn, shown reached by the wait for its `repo view` at line 280, the first work item's `pr view` being held before its own; the read of the calls stands on the second held, shown reached by the wait at line 285
- `apps/desktop/test/watch-merge.test.ts` "asks a person's press of Merge into a base after the watch's merge": the press stands on the watch's merge held, shown reached by the wait at line 296; the release of that merge stands on the press having read the rules, shown reached by the wait for the second read of them at line 299
- `apps/desktop/test/watch-merge.test.ts` "asks a person's press of Merge and the watch's merge into one base": the change of the runs stands on the press's merge held, shown reached by the wait for its `pr merge` at line 343; the release of that merge stands on the watch having read both pull requests, shown reached by the wait for two `repo view` at line 347
- `apps/desktop/test/watch-merge.test.ts` "merges with a squash where the base's rules allow it alone": the read of the calls stands on both work items' reads ended, shown reached by the wait for the second's hold at line 54
- `apps/desktop/test/merge-ask.test.ts` "refuses the press, with a sentence that says why", "refuses the press where the program that signs it refused the commit" and "refuses the press, with the archive's sentence": the press stands on the watch's merge of the second work item held, shown reached by the waits at lines 257, 271 and 300; the change or the archive stands on the press having read the rules, shown reached by the waits at lines 260, 274 and 303
- `apps/desktop/test/daemon-branch-record.test.ts` "stay as last held where the folder stands again once git answered": the folder's return stands on the read of the branch held, shown reached by the wait at line 113
- `apps/desktop/test/daemon-prerequisites.test.ts` "builds the second once the first's pull request merged with a merge commit": the close stands on the listing of the records held, shown reached by the wait at line 558; the creations stand on the second listing held, shown reached by the wait at line 578
- `apps/desktop/test/read-limits.test.ts` "is named to the daemon's stop too": the stop stands on the hanging measure started, shown reached by the wait at line 149
- `apps/desktop/test/daemon-open-pull-request.test.ts` "waits at the daemon's close for a press under way as for a commit": the second press and the close stand on the first press's `gh pr create` held, shown reached by the wait at line 309
- `apps/desktop/test/daemon-archived-issue.test.ts` "is asked of git at the start alone": the read of the calls stands on three turns of the timer ended, shown reached by the wait for each issue it wrote at line 219
- none in `apps/desktop/test/worktree-starts.test.ts`, `apps/desktop/test/git-programs.test.ts`, `apps/desktop/test/git-remote-programs.test.ts` and `apps/desktop/test/stand-ins.test.ts`: a unit or a program that the case waits out to its end before it reads what ran; `apps/desktop/test/archived-record.test.ts` and `apps/desktop/test/branch-record.test.ts`: a read whose end the case awaits, over a git the case holds until after that end, or until its two reads have met; `apps/desktop/test/daemon-branch-facts.test.ts` and `apps/desktop/test/prerequisites-turn.test.ts`: passes whose end the case awaits; `apps/desktop/test/daemon-release-hold.test.ts`, `apps/desktop/test/bring-up-world.ts`, `apps/desktop/test/chain-run.ts`, `apps/desktop/test/watch-merge-cases.ts`, `apps/desktop/test/daemon-run.ts`, `apps/desktop/test/repositories.ts` and `apps/desktop/test/stand-ins.ts`: the text of a stand-in or the reading of its notes, with no act and no wait changed
