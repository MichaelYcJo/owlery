# Phase 2: 1798752123-what-a-session-wrote-stays-where-it-belongs

## What this phase found

### What later phases stand on

- `apps/desktop/src/daemon/claude-program.ts` holds H8 and S46 to S49. `lookedFrom(cwd, env)` gives the folder a look starts in, or null where the session stands in no linked worktree. `programFor(file, main, asks)` gives the program to start, with its arguments on both sides, the names its environment gains and the folders its `PATH` gains. `claudeFile(named)` gives the file that every start of `claude` uses, by the rule on a folder of `PATH`.
- `apps/desktop/src/daemon/session-path.ts#namesIn` makes the folder that opens a session's `PATH`, one for each main checkout, in `roles/programs` of the run folder. The adapter gives a role's launch that folder to read again, since the sandbox refuses the run folder.
- `apps/desktop/src/daemon/credential-places.ts#homeFolder` is where a start for no work item stands (S6).
- A stand-in for `claude` whose session runs in a linked worktree answers the look first. `apps/desktop/test/claude-look-cases.ts#ANSWERS_A_LOOK` is that text for a shell stand-in. Phase 7 gives a judgment a worktree of its own, so its stand-ins need it too. `test/fixtures/sample-cli.sh` has it already.

### Departures from the frame

- **The look is started with the arguments of a refresh, where H8 says a session's arguments but the prompt.** They hold no tool, take one turn and keep no conversation, so a look that went wrong could neither act nor add to the person's list. What a shim does with arguments does not depend on them. Judged against S48.
- **Where a program's environment is hidden, as macOS hides its own shells', the program is taken only where it started nothing.** S49 names hidden arguments, and the system shows those. A script that started another program in another way could be a shim, and no name it added is seen. Judged against S49.
- **The way on that S49's sentence gives is a file, or a link to it, in a folder that stands earlier on the login shell's `PATH`, and not an alias.** The lookup at HEAD reads no alias: it asks the shell for a file. #2099 adds that and has not merged. The sentence stays true after it does.
- **#2099 and #2236 have not merged, though the frame's *Overlap with the release* has them first.** The lookup still stands in `adapters/claude.ts`, and this phase changed one option of its start. The later of the two takes `cwd: homeFolder(env)` into the start of its shell.
- **No look is taken where the session stands in no linked worktree.** S46 and S47 speak of a worktree's session. A refresh of an account's usage runs in the run folder, and a judgment runs in the main checkout until phase 7.
- **The one `claude` of a person whose folder leads into a linked worktree.** Phase 1 left such a folder out of `PATH`, or read it from the main checkout. `claude` is found by the login shell and not by that `PATH`, so `claudeFile` does the same for its file, at each start of `claude`. Where no main checkout is known, as for a repository with a bare git folder, or none holds a `claude` there, no session starts. The person reads: "Owlery does not start <file>, the claude of the login shell, since it leads into a linked git worktree and no claude stands at its place in the main checkout. Owlery starts a claude that is Claude Code's own file, or a link to it, as it stands: put one into a folder of the login shell's PATH before it".
- **The base was merged after the phase's code and not before its first commit.** The phase's first commits stand on the base phase 1 stood on, and the merge took #2258, #2259, #2260 and #2262. Its one conflict was an import line. `github.ts` passed 1,000 lines with it, so its two functions on the `gh` of a `PATH` now stand in `gh-on-path.ts`.

### Choices taken from a `left to the build` row

- **The names that stand first on `PATH` are `git` and `security`, and no other.** A recorder stood first on the `PATH` of a crafter's refusal run against Claude Code 2.1.358 for each of 1,989 programs of this Mac's `PATH`, and for the look. Outside the sandbox Claude Code started these by name: `git`, `security`, and `zsh`, which it starts in `/private/var/empty`, where no file of a worktree is found. `/bin/sh`, `ps` and `env` were not recorded, since the recorder runs on them.
- **The limit of a look is 30 seconds**, since a shim can install a version a repository asks for, and a shorter one would refuse the first session of each new version. With Claude Code 2.1.358 a look took 0.3 s, and the first on a new file 1.0 s.
- **The names stand in the daemon's run folder, whole at each write, at a full path**, which no session's command can write or, before this phase, read.
- **A process is read by the system's Perl**, whose `syscall` gives what the kernel keeps of a process's arguments. `ps` joins the arguments by spaces, and a path can hold one.

### The run on the real path

It is the orchestrator's, since it starts Claude Code on the person's login. From `apps/desktop`, with `<shims>` and `<kept>` two folders that stand nowhere yet:

```
node scripts/role-shims.mjs <shims>
SHELL=<shims>/shell OWLERY_ROLE_KEEP=<kept> pnpm run role:run:crafter
node scripts/role-shims.mjs --read <shims>
pnpm run role:git
```

The first makes a stand-in for a version manager's `claude`, recorders for every other program of the login shell's `PATH`, and the shell that names them. The second runs two crafter sessions in a linked worktree, each after a look. The third prints each program that Claude Code started by name and where. It exits 0 where the stand-in for `claude` and each `git` of Claude Code's started in no linked worktree, and both were noted. The fourth asks what the third cannot show, since a sandboxed command may not write the notes: a proofer's session in a linked worktree runs `command -v git` and prints it, with the folders of the command's `PATH`. It passes where that `git` is Owlery's own. It starts the person's Claude Code against a stand-in model, so it costs nothing and needs no login, and it reads the start files of the person's shell, which could put another folder first.

- **Stages:** the build of the app and the daemon's start, about 1 minute; the look and the crafter's session of phase 1; the same for phase 2; the reading of what was recorded, seconds; the fourth command, seconds.
- **Bound:** 40 minutes from the second command's start. At that end the run stops, and the row says what it had read.
- **Outside the repository** stand the usage limit of the person's account and the rate the model answers at.
- **What it adds to what was run here:** the login in the Keychain under the changed `PATH`, and a session that works on a model through the program a look read.

What was run here at no cost: `pnpm run role:git`, added in the fix pass over round 3, which passed with Claude Code 2.1.358 and the start files of this Mac's person, where Owlery's folder stood first of the command's `PATH`; a look at the person's own Claude Code 2.1.358 behind a stand-in that becomes it and behind one that starts it as a child, with a count of the calls that reached the model's address; `pnpm run role:refusal:crafter:build` with the recorders; and one proofer's session behind `role-shims.mjs`, against an address that refuses every call. The looks sent no request of a model, left no process, and added no conversation.

### Cases changed

- `test/claude-accounts.test.ts` and `test/claude-adapter.test.ts` name the folder a sign-in's pane starts in, and `test/daemon-made-accounts.test.ts` reads it from the pane.
- `test/claude-role-launch.test.ts` "gives a role's session each folder …" and `test/role-bundle-app.test.ts` name the folder of names, first on `PATH` and among the places read again.
- The stand-ins for `claude` of those two, of `test/daemon-role-sessions.test.ts`, `test/daemon-files-app.test.ts`, `test/role-stand-in.ts` and `test/role-session-cases.ts` answer a look.

### What each new case shows

The units were written before their cases, so no case was seen red at its writing. Each was seen red by a break of what it holds, at the phase's code. `D` stands for `apps/desktop/src/daemon`, and `P` for `pnpm --dir apps/desktop run test`.

```
agentic mutate D/claude-program.ts --replace '(await isClaudeCode(file, signature))' 'false' --replace 'if (main === null || ' 'if (' --replace 'if (Object.keys(env).length === 0 && [...tree.values()].includes(id)) return null;' '' --replace 'if (last.length !== 1) return null;' 'if (last.length === 0) return null;' --replace 'const last = held.filter(([pid]) => !held.some(([other]) => tree.get(other) === pid));' 'const last = held.slice(0, 1);' --replace 'isFile(resolve(main, arg)) ? resolve(main, arg) : arg' 'arg' --replace '!(name in given) && ' '' --replace ' && !OF_A_SHELL.includes(name)' '' --replace '.filter((folder) => !before.includes(folder))' '' --replace 'texts.slice(count, texts.indexOf("", count))' 'texts.slice(count)' --replace 'if (path.startsWith("/") && (await fileOutside(path)) !== path) throw' 'if (false) throw' --replace 'if (child.pid !== undefined) await endLook(' 'if (child.pid === -1) await endLook(' --replace '  signalled("SIGKILL");\n' '' --replace '  if (start.first.length === 0) return null;\n' '  if (start.first.length === 0) return cwd;\n' --replace 'return start.cwd === "/" ? homeFolder(env) : start.cwd;' 'return cwd;' --replace 'if (file === named || (file !== null && isFile(file))) return file;' 'if (file !== null) return file;' --replace 'const file = await fileOutside(named);' 'const file = named as string | null;' --replace 'after: args.slice(at + launch.length)' 'after: []' --replace 'argv0: args[0]!,' '' --tests "P test/claude-program.test.ts"
agentic mutate: 19 mutants, 16 red, 3 SURVIVED, 0 with no verdict (184.2s)
```

The three that survived got assertions, and were then seen red:

```
agentic mutate D/claude-program.ts --replace 'isFile(resolve(main, arg)) ? resolve(main, arg) : arg' 'arg' --replace 'if (child.pid !== undefined) await endLook(' 'if (child.pid === -1) await endLook(' --replace '  signalled("SIGKILL");\n' '' --tests "P test/claude-program.test.ts"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (44.7s)
```

The names of `PATH`, where the first break had the stand-in start itself without end until the case got a limit:

```
agentic mutate D/session-path.ts --replace '[ "$folder" = ${quoted(names)} ] || ' '' --replace 'set -f\n' '' --replace 'cd ${quoted(main)} || cd / || exit 128\n' '' --replace 'here=$(pwd -P) || exit 128' 'here=$PWD' --replace 'orNull(() => readFileSync(git, "utf8")) !== text || ' '' --replace ' || (lstatSync(git).mode & 0o100) === 0' '' --replace 'chmodSync(partial, 0o700);' '' --replace '!== file) put(' '=== null) put(' --tests "P test/session-path.test.ts"
agentic mutate: 8 mutants, 4 red, 3 SURVIVED, 1 with no verdict (319.5s)
```

The four others after their assertions, seen red:

```
agentic mutate D/session-path.ts --replace '[ "$folder" = ${quoted(names)} ] || ' '' --replace 'set -f\n' '' --replace 'here=$(pwd -P) || exit 128' 'here=$PWD' --replace '!== file) put(' '=== null) put(' --tests "P test/session-path.test.ts"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (42.0s)
```

The adapter:

```
agentic mutate D/adapters/claude.ts --replace 'allowRead: [...made.sandbox.allowRead, ...own]' 'allowRead: [...made.sandbox.allowRead]' --replace 'const paths = [...own, ' 'const paths = [' --replace 'env: { ...program.env, ...given,' 'env: { ...given,' --replace 'env: { ...program.env, ...given,' 'env: { ...given, ...program.env,' --replace '[...paths, ...program.path]' '[...paths]' --replace '[...program.before, ...claudeArgs(cwd, launch), ...program.after]' '[...claudeArgs(cwd, launch), ...program.after]' --replace 'execFile(command, args, { cwd: homeFolder(env), ' 'execFile(command, args, { ' --replace 'execFile(cli, ["--version"], { cwd: homeFolder(env), ' 'execFile(cli, ["--version"], { ' --replace 'cli: await claudeFile(result.cli)' 'cli: result.cli' --replace '=== "owlery-initialize"' '!== undefined' --tests "P test/claude-program.test.ts test/claude-adapter.test.ts test/claude-role-launch.test.ts"
agentic mutate: 10 mutants, 7 red, 3 SURVIVED, 0 with no verdict (140.5s)
```

The fourth break changes nothing a program can see, since the names a look gives are never among those the session was given. The two others were then seen red:

```
agentic mutate D/adapters/claude.ts --replace 'cli: await claudeFile(result.cli)' 'cli: result.cli' --replace '=== "owlery-initialize"' '!== undefined' --tests "P test/claude-program.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (37.8s)
```

The home folder (S6), each call seen red:

```
agentic mutate D/daemon-accounts.ts --replace 'command.cwd ?? made.folder' 'made.folder' --replace 'command.cwd ?? account.folder' 'account.folder' --tests "P test/daemon-made-accounts.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (26.7s)
```

```
agentic mutate D/adapters/claude-accounts.ts --replace '{ cwd: homeFolder(env), env, encoding' '{ env, encoding' --tests "P test/claude-adapter.test.ts"
red: the cases failed against the mutation (exit 1) (83.2s)
```

```
agentic mutate D/gate.ts --replace '{ cwd: homeFolder(env), env: terminalEnv(env)' '{ env: terminalEnv(env)' --tests "P test/gate.test.ts"
red: the cases failed against the mutation (exit 1) (9.5s)
```

```
agentic mutate D/credential-places.ts --replace '?.isDirectory() === true ? home : "/"' '?.isDirectory() === true ? home : home' --tests "P test/gate.test.ts"
red: the cases failed against the mutation (exit 1) (8.7s)
```

Cases that drive another program:

- `apps/desktop/test/claude-program.test.ts` "is the main checkout's pick where a shim that reads the folder it starts in", "runs on the Node that the main checkout picks", "is the main checkout's file where a shim names it", "starts with no look" and "is the main checkout's own at its place": the read of the notes stands on the session's process ended, shown reached by the wait for its `exit` event in `session`, at line 55; the read that the look's process runs no more stands on the look ended, which the start awaits before the session's own
- `apps/desktop/test/claude-program.test.ts` "does not start where no one program could be read": the answer of the second program stands on the first one started, shown reached by the stand-in's own wait for the first one's note, at line 154
- `apps/desktop/test/daemon-made-accounts.test.ts` "signs an account in in a pane of no work item": the read of the second pane's environment stands on its login ended, shown reached by the wait for the accounts message at line 97
- none in `apps/desktop/test/claude-adapter.test.ts`, `apps/desktop/test/gate.test.ts`, `apps/desktop/test/session-path.test.ts` and `apps/desktop/test/role-shims.test.ts`, whose cases start stand-in scripts and await each one's end; in `apps/desktop/test/claude-accounts.test.ts`, `apps/desktop/test/claude-role-launch.test.ts`, `apps/desktop/test/role-bundle-app.test.ts`, `apps/desktop/test/daemon-files-app.test.ts` and `apps/desktop/test/daemon-role-sessions.test.ts`, whose changed lines are an expected value or a stand-in's text; and in the helpers `apps/desktop/test/claude-look-cases.ts`, `apps/desktop/test/role-stand-in.ts`, `apps/desktop/test/role-session-cases.ts` and `apps/desktop/test/fixtures/sample-cli.sh`, whose text answers a look and waits to be ended
