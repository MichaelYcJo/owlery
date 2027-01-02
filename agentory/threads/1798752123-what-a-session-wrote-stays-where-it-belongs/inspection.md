# Inspection: 1798752123-what-a-session-wrote-stays-where-it-belongs

`D` stands for `apps/desktop/src/daemon`, and `P` for `pnpm --dir apps/desktop run test`. Each command ran in a clone of the repository at `ed8d636c9`, which the work item's records alone follow.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| A program that macOS does not name as Claude Code's own is refused, and so is one that leads into a linked worktree. Where macOS gives no whole list of processes, the look reads none, and the first process's group ends with it | `trail/phases/phase-2.md` *What each new case shows*, `trail/rounds/round-3.md` finding 1, `trail/rounds/round-15.md` *Confirmations* | `agentic mutate D/claude-program.ts --replace 'if (!(await isClaudeCode(program.file, signature))) throw' 'if (false) throw' --replace 'if (path.startsWith("/") && (await fileOutside(path)) !== path) throw' 'if (false) throw'`, a third break that reads what `runPs` printed without `wholeList`, and a fourth that takes `-first` out of the ids `endLook` signals, `--tests "P test/claude-program.test.ts --bail 1"` | holds: 4 red |
| The login shell is asked again after a refusal, and a `claude` in a worktree is the main checkout's at its place | `trail/rounds/round-3.md` finding 2, `trail/phases/phase-2.md` | `agentic mutate D/adapters/claude.ts` with the line `found = undefined;` of the refusal taken out, and with `cli: await claudeFile(result.cli)` made `cli: result.cli`, `--tests "P test/claude-program.test.ts --bail 1"` | holds: 2 red, the first at "asks the login shell again after a refusal …" |
| The first linked worktree on the way decides where a git starts, and a folder that holds a `git` which is a link into one is left out | `trail/rounds/round-1.md` findings 1 and 2 | `agentic mutate D/worktree-starts.ts --replace 'if (here?.linked === true && rest[0] !== "..") return' 'if (here?.linked === true && rest.length === 0) return' --replace 'links.includes(true) ? null : place' 'place' --tests "P test/worktree-starts.test.ts --bail 1"` | holds: 2 red |
| Every `gh` starts in the main checkout | `trail/phases/phase-1.md` *What each new case shows* | `agentic mutate D/github.ts --replace '{ args, hooks: options.hooks } : { gh: true }' '{ args, hooks: options.hooks } : {}' --tests "P test/worktree-starts.test.ts --bail 1"` | holds: red |
| The session's `git` leaves its own folder out however that is spelled | commit `4c6688616` | `agentic mutate D/session-path.ts --replace '-ef ${quoted(names)}' '= ${quoted(names)}' --tests "P test/session-path.test.ts --bail 1"` | holds: red |
| A linked worktree's screenshot run has its own stand-ins | `trail/rounds/round-12.md` *Confirmations* | `agentic mutate apps/desktop/test/sample-shell.ts` with the two returned paths made those of `test/fixtures`, `--tests "P test/sample-gh.test.ts --bail 1"` | holds: red |
| After a refusal the next session takes the `claude` a person put first, and after a working one it is taken once the background process has started again | `changelog.md:17` | a probe over the helpers of `test/claude-program.test.ts`: sessions of one adapter before and after the login shell names another `claude`, once behind a stand-in whose look works and once behind one that is refused, and a session of a new adapter | holds: after the working one the same adapter ran the old program and a new adapter the new one, and after the refusal the same adapter ran the new one |
| Owlery runs the program with the arguments the script gave it and the variables it added, its own value counts for `USER` and `LANG`, and a folder the script adds to `PATH` is searched last | `changelog.md:18` | the same probe: the script exports `ADDED`, `USER` and `LANG`, puts a folder first on `PATH`, and gives an argument | holds: the session had the argument and `ADDED`, its own `USER` and `LANG`, and the folder as the last of `PATH` |
| The stand-in for `gh` refuses a read of a pull request whose head it cannot be sure of, and a number told for two work items | `trail/rounds/round-14.md` finding 1 | `agentic mutate apps/desktop/test/chain-run.ts` with the line that calls `not_told` in the `view` branch taken out, and with the condition `told !== worktree` made `false`, `--tests "P test/gh-stand-in.test.ts --bail 1"` | holds: 2 red |
| A making waits for its own repository's look, and the case is red without the wait | `trail/rounds/round-21.md` finding 1 | `agentic mutate apps/desktop/src/daemon/judgment-worktree.ts --replace '    await this.looked.get(repo);' '' --tests "node scripts/test-in-electron.mjs test/judgment-worktree.test.ts --bail 1"` | holds: red in "is not taken for an earlier daemon's" |
| A making waits for no other repository's look | `trail/rounds/round-21.md` finding 1 | the same file and cases, `await this.looked.get(repo);` to `await Promise.all([...this.looked.values()]);` | holds: red in "begins for one repository while git does not answer", at the case's own limit |
| The worktree stands until the session's process has ended | `trail/phases/phase-7.md`, the breaks of `judgment-worktree.ts` | the same file and cases, `await Promise.race([session.over, this.closed]);` to nothing | holds: red in the file's first case, where `--bail` ended the run |
| The daemon's close has the run stopped before the removal | `trail/phases/phase-7.md`, the breaks of `judgment-worktree.ts` | the same file and cases, `if (this.closing.signal.aborted) await session.run?.stop();` to nothing | holds: red in "is gone once the daemon has closed" |
| The removal runs no hook, so it starts also where the close ends its reads | `trail/rounds/round-21.md` finding 2, `gaps.md` row 5 | `agentic mutate apps/desktop/src/daemon/session-worktrees.ts --replace ', env, hooks: "none" })(repo' ', env })(repo'` with the same cases | holds: red in "is removed also where the daemon's close ends its reads" |
| A left worktree is known by its lock's reason too | `trail/phases/phase-7.md`, the survivor made red | the same file and cases, `lockReason === kind.reason && ` to nothing | holds: red in "is removed at the next daemon's start" |
| The ask holds its session from the turn it began in | `trail/phases/phase-7.md`, the breaks of `daemon-release-proposal.ts` | `agentic mutate apps/desktop/src/daemon/daemon-release-proposal.ts --replace 'begun: (begun) => (ask.session = begun),' '' --tests "node scripts/test-in-electron.mjs test/daemon-release-proposal.test.ts --bail 1"` | holds: red in "stops the session of an ask that a newer ask for the same repository takes the place of" |
| An ask withdrawn during the making begins no session | `trail/phases/phase-7.md`, the breaks of `daemon-release-proposal.ts` | the same file and cases, `ended: ask.cut.signal,` to `ended: new AbortController().signal,` | holds: red in "begins no session for an ask withdrawn while git makes" |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| "Owlery finds the program behind the shim once, from a folder no session writes, and starts that one by its full path, or says why it cannot", for `git` | each start of `git` in `apps/desktop/src`: `bounded-git.ts`, `git-hooks.ts`, `record-at-commit.ts`, `source-reads.ts`, `worktree-bases.ts`, `worktree-repository.ts`, `worktree-snapshot.ts` and `github.ts#runProcess`, by a search for every start of a process | holds: each takes its folder from `worktree-starts.ts`, the main checkout or `/`, with `-C`. It starts the shim there and not the program behind it, which answers the same harm: no file of a worktree is asked |
| The same for `gh` | `github.ts#runProcess`, which each call of `gh` goes through, `worktree-starts.ts#ghFolder`, `gh-on-path.ts` | holds: it starts in the main checkout of its own repository, or the call fails and says why |
| A folder of `PATH` that names a linked worktree by its full path (the issue's comment) | `worktree-starts.ts#outsideWorktrees`, asked by each start, by `pathAt` for `gh` and for a session's `PATH` | holds: the main checkout's folder at the same place, or none |
| The frame's further reach, `claude` and the `git` that Claude Code starts | `claude-program.ts`, `session-path.ts`, `adapters/claude.ts` | holds: in a linked worktree a session starts a file macOS names as Claude Code's own, and each refusal names the file and the way on. The signature condition was met by an installed Claude Code |
| *Done when* 1: the session reads no file git ignores in the main checkout, or its judgment is made where no such file stands | `apps/desktop/src/daemon/judgment-worktree.ts` `run`; its two callers, `daemon-release-proposal.ts` and `daemon-release-number.ts`; `daemon-role-sessions.ts` `beginForRepository`, which takes the folder always | holds: the judgment is made in a worktree of the main checkout's commit |
| *Done when* 1: a case holds it | `apps/desktop/test/judgment-worktree.test.ts` "holds the files of the main checkout's commit alone", with the cases of the proposal and of the number that read where their session starts | holds |
| *Done when* 2: the comment of `beginForRepository` says what the session can read and run | `apps/desktop/src/daemon/daemon-role-sessions.ts` `beginForRepository` | holds: it says that a command Claude Code runs without asking still runs and reads what stands in that folder |
| *Done when* 2: `docs/architecture.md` and its Korean edition say it | `docs/architecture.md` and `docs/architecture.ko.md`, lines 159, 165, 697 and 748 | holds: both editions agree with each other and with the code, the stashes and other commits that git there can read among it |
| The release note | `changelog.md` against HEAD and the issue | holds: the milestone and the release's pull request are the two places the grounds reach |

## Notes

Of phases 1 and 2: no note. Of phase 7:

| Record | What HEAD or the issue gives |
|---|---|
| `trail/phases/phase-7.md` line 74, "No case of this phase is red without it" | The case "is removed also where the daemon's close ends its reads" of `apps/desktop/test/judgment-worktree.test.ts`, which the fix of round 21 added, is red without it |
| `routing.md` *Why this way*, which reads the mode for release 0.25.0 | #2107 stands in the milestone of release 0.24.1, which was cut from 0.25.0 |

```aicd
target: 489b85d9bce6c4cf6aee9f7e91cbf87ec620c12f against ab20ec7acd3c0b319c106ef379356972eb0c2492
Verdict: withheld reason: no broad run at HEAD, since none has started at 489b85d9b; changelog.md:17 says that a person who puts Claude Code's own program first on the login shell's PATH to skip the look has it in the next session with no restart, and adapters/claude.ts#claudeAdapter keeps the shell's first answer until a refusal, so where the look works every later session still takes the old one until Owlery's daemon starts anew; changelog.md:18 says that the program gets the variables the person's script gave it, and adapters/claude.ts gives the session's own value to each name both set and puts the script's folders of PATH last
```

```aicd
target: f1830cbc416a018ffdd671be70ba03db91ab4a65 against bdb47fad29eb005c2a41eefdc5ea531f6adadf30
Verdict: cleared
```

```aicd
target: 05de4ddb11d0c4fd9dd0ad7f7af6bc6aba1b57ac against a0b87d113f9cdd772c26ddeda4b100a8d4dcffa4
Verdict: cleared
```
