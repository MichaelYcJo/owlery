# Phase 2: 1798872483-the-release-session-reads-only-what-is-published

## What this phase found

### What the sandbox does with git, read before the build

A probe ran under `/usr/bin/sandbox-exec` with a profile of the launch's lists, in the order in which Claude Code's public sandbox source writes its rules.

- A `cd` into the refused main checkout goes through, since that order lets every folder's own entry be looked at. With that rule left out the `cd` fails.
- A version manager's shim fails either way with "no version is set", since it cannot read the file that names the version. The script #2201 gives a worktree's session would so leave a person with a shim no `git` at all.
- `git -C <main checkout>` and `git --git-dir=<its git folder>` say "not a git repository". Each read of a file, by its full path, by `..`, through a link and by `/System/Volumes/Data`, says "Operation not permitted".

### Choices taken from a `left to the build` row

- **Which places are given back.** The launch refuses each folder Owlery keeps and the git folder of the judged repository, each whole. It gives back the session's own repository, the role bundle where such a folder holds it, the folder of the session's program names, and Claude Code's shell snapshots. Nothing else of a refused folder is given back. Judged against *Scope* 2, H1 and S3 to S5. `test/unread-checkouts.test.ts` runs a command against each.
- **The session's `git`.** As the session starts, the daemon asks the main checkout's git with `--exec-path` and gives the session a script that starts the file it names. Git names the folder of its own programs, so a git behind a shim is found too. A folder of `PATH` below a refused one is not asked, and `/usr/bin/git` stands where none is found. Work items' sessions keep the script of #2201, and a judgment's names stand in a folder apart from theirs. Judged against S5, S12 and S14.
- **That `git` reads none of the person's configuration.** A `~/.gitconfig` can be a link into a repository of settings that Owlery keeps, and git stops at a configuration it cannot read. Judged against S5.

### Gaps of the frame filled

- **A `.env.example` of a refused folder.** The base gives each example back by a pattern, and in Claude Code's order a pattern given back wins over a folder refused whole. A judgment reads back the examples of its own repository alone. Judged against S3. The proofer reads it at `credential-places.ts#envReads`.
- **The policy's sentence on the session's `git`**, in the rule that opens "The `claude` of a role session", was rewritten in both editions. *Rule changes* names that rule for the daemon's git alone.
- **Claude Code runs without the program folders on `PATH` that stand below a refused folder.** The spawn prompt asked for them to be left readable. The `chosen` row of *Alternatives considered* and S4 say that a program there does not start, so they are refused. The run showed `command not found`, exit 127, for such a program in a command of the session, and the same command ran with no sandbox. Claude Code starts its own programs outside the sandbox, so this reaches the session's commands alone.

### Limits

- A folder added to Owlery while a judgment works is not in the launch's list.
- A store outside every kept folder that the clone borrows objects from, by git's `alternates`, is not refused.
- That a folder stands at a path, and when it changed, can still be read, though not what it holds.
- A kept folder whose own name holds `*`, `?` or `[` may be read as a pattern by Claude Code. The places refused at the base have the same limit, and no run of this phase asked it.
- The cases write the profile themselves, from a reading of Claude Code's public sandbox source on 2027-01-02. What Claude Code itself writes is row 5 of `gaps.md`.

### Where the frame did not hold

The head comment of `worktree-starts.ts` still stands as `gaps.md` *Not done* says, since the orchestrator asked for it to be left again.

### What was seen red

Each new unit and seam was broken by `agentic mutate`, and the last line of each call follows it.

```
agentic mutate src/daemon/unread-checkouts.ts <8 pairs> --tests "pnpm run test test/unread-checkouts.test.ts --bail 1"
agentic mutate: 8 mutants, 6 red, 2 SURVIVED, 0 with no verdict (48.1s)
agentic mutate src/daemon/unread-checkouts.ts <the 2 that survived, after a case for each> --tests "pnpm run test test/unread-checkouts.test.ts --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (17.0s)
agentic mutate src/daemon/credential-places.ts <4 pairs: outermost and examples> --tests "pnpm run test test/unread-checkouts.test.ts test/credential-places.test.ts --bail 1"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (20.6s)
agentic mutate src/daemon/daemon-role-sessions.ts <4 pairs: each use of the judgment's reads> --tests "pnpm run test test/unread-checkouts.test.ts --bail 1"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (42.0s)
agentic mutate src/daemon/session-path.ts <11 pairs> --tests "pnpm run test test/unread-checkouts.test.ts test/session-path.test.ts --bail 1"
agentic mutate: 11 mutants, 8 red, 3 SURVIVED, 0 with no verdict (126.4s)
agentic mutate src/daemon/session-path.ts <2 of the 3, after a case for each, and the root a path is joined to> --tests "pnpm run test test/session-path.test.ts --bail 1"
agentic mutate: 3 mutants, 2 red, 1 SURVIVED, 0 with no verdict (17.0s)
agentic mutate src/daemon/adapters/claude.ts <4 pairs: what namesFor is given, and the names read again> --tests "pnpm run test test/unread-checkouts.test.ts test/claude-program.test.ts --bail 1"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (65.7s)
```

The third survivor of the eleven was a guard for a git that names no folder, which the code no longer has: the path is joined to `/` instead. No case holds that `/`. Without it a git that prints nothing would be looked for as `git` in the folder the daemon runs in, and no case can move that folder for the suite.

### What ran

The commands were typed in `apps/desktop`. Each run exited 0, two files at a time by `pnpm run test`: `unread-checkouts`, `session-path`, `credential-places`, `claude-program`, `release-number`, `release-proposal`, `role-bundle-texts`, `claude-roles`, `claude-role-launch`, `claude-launch`, `claude-adapter`, `claude-adapter-reads`, `judgment-worktree`, `commit-repository`, `daemon-role-sessions`, `daemon-role-sessions-repository`, `daemon-release-number`, `daemon-release-proposal`, `daemon-release-settle-judgment`, `role-grants`, `role-shims`, `role-signing`, `role-bundle-app`, `git-programs`, `suite-ends`, `file-sizes`, `layers`, `citations`, `documents-check` and `tests-reading`. `role-session-git` was collected and skipped its one case, which asks for a real session. They ran at `128a74fd4` with the working tree's `changelog.md`. `3504d2e70` takes one `export` off a helper's type, and `unread-checkouts` and `credential-places` ran again after it. `pnpm run typecheck` exited 0 at `3504d2e70`, and `node scripts/documents-check.mjs`, the `Fast checks` command, did too.

`role-session-proposal.test.ts` starts Claude Code, so its new session was type-checked and never run. Row 5 of `gaps.md` gives the run to the orchestrator.

### The account of the search

The facts this phase changed are what a judgment's commands may read, and which `git` they find. What a judgment works in was phase 1's, whose searches its record names.

```
git grep -n -E "folders Owlery keeps when the session starts|does not read the main checkout's .\.env. either|in a folder Owlery keeps, such as the main checkout|no .\.env. file under the home, in a|Owlery가 가진 폴더" -- docs apps/desktop
git grep -n -E "worktree's \`?\.env|main checkout's \`?\.env|메인 체크아웃의 \`\.env" -- docs apps/desktop README.md
git grep -n -i -E "session's .?git|git.{0,40}(session|command)s? finds?|names? (the|a) session finds|OF_MACOS" -- docs apps/desktop
git grep -n -i -E "namesIn|folder of names|session-path" -- apps/desktop docs scripts
git grep -n -E "envReads|placesOf|each example of one|hold no value|whose names say" -- apps/desktop docs
git grep -n -i -E "judgment for a repository|judgment's (commands|session|repository)|repository Owlery made|repository that Owlery made" -- apps/desktop/src apps/desktop/role-bundle docs
```

Left standing:

- `apps/desktop/test/role-session-credentials.ts`: the example beside a refused `.env` is read by a role of a work item, for which it holds.
- `apps/desktop/src/daemon/daemon-chain-stage.ts`: speaks of a stage's own worktree.
- `apps/desktop/test/role-session-git.test.ts`, `apps/desktop/test/claude-role-launch.test.ts` and `apps/desktop/test/role-bundle-app.test.ts`: speak of a linked worktree's session.
- `apps/desktop/src/daemon/adoption.ts`, `apps/desktop/src/daemon/archived-record.ts`, `apps/desktop/src/daemon/git-hooks.ts`, `apps/desktop/src/daemon/read-steps.ts`, `apps/desktop/src/daemon/renamed-branch.ts`, `apps/desktop/src/daemon/closing-issues.ts`, `apps/desktop/src/daemon/quiet-text.ts`, `apps/desktop/src/daemon/role-grants.ts`, `apps/desktop/src/daemon/run-files.ts`, `apps/desktop/src/daemon/work-path.ts`, `apps/desktop/scripts/import-closure.mjs`, `apps/desktop/test/adoption.test.ts`, `apps/desktop/test/import-closure.test.ts`, `apps/desktop/test/role-session.test.ts` and `apps/desktop/test/daemon-role-sessions.test.ts`: a unit or a key of the same name about something else.
- The other places say what holds for a judgment too, or speak of its making, which this phase did not change.

Cases that drive another program:

- `apps/desktop/test/unread-checkouts.test.ts` "are refused by the system in the main checkout": the reads of the launch and every command at lines 97 to 130 stand on the session's start, shown reached by the wait at line 96 for the file the stand-in moves into place whole; each command runs to its end before its read; the read of the answer stands on the session's end, awaited at line 133; the folder's removal is waited for at line 135.
- `apps/desktop/test/unread-checkouts.test.ts`, the two other cases: each read stands on a git that ended, shown reached by the awaited making.
- `apps/desktop/test/session-path.test.ts` "start, in a repository Owlery made": each read of the script stands on the git that `namesFor` asks, shown reached by the awaited call before it.
- `apps/desktop/test/role-session-proposal.test.ts` "reads the files of the main checkout's commit": the second repository stands on the daemon's `done`, waited for at line 121; the reads of the second session stand on its end and on its folder's removal, waited for at lines 171 and 172; the reads that no process and no folder stay stand on the daemon's close, awaited at line 187, and on each process's end, waited for at line 195.
- `apps/desktop/test/role-session-judged.ts` `lettingRun`: the answer to a command stands on the request it answers, whose event calls it; `judged` keeps the process's id once the awaited start gave it.
- `apps/desktop/test/launch-sandbox.ts` `commanded`: runs one command to its end.
- none in `apps/desktop/test/credential-places.test.ts`: a list of places; `apps/desktop/test/release-number.test.ts`, `apps/desktop/test/release-proposal.test.ts`, `apps/desktop/test/role-bundle-texts.test.ts`: the text a case expects
