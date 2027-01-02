# Review round 31: 1798715304-what-owlery-reads-is-read-as-it-is-written

```aicd
target: c79147054, fixes b7bbf60dc..c79147054
```

Phase 1 alone (#2099). All six closes of round 30 hold. The fix pass leaves three findings of its own, each a `should`, and no `must`.

## Findings

### 1. A program that a hanging shell file waits for is left running at each ask, one more every minute or two while Owlery watches a pull request

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/login-shell.ts:104`, `apps/desktop/src/daemon/login-shell.ts:128`, `apps/desktop/src/daemon/claude-in-shell.ts:177`
evidence: executed `node <probe>` with files that wait for a program that never ends, in seven shells, at the target and with the shell in a group of its own (rows 3 and 4 of Probes), and `node <probe>` with four reads of `ShellPath` a minute apart (row 5); read `apps/desktop/src/daemon/github.ts:87`, `apps/desktop/src/daemon/github.ts:199`, `apps/desktop/src/daemon/ready-setup-run.ts:75`
regression: round-30#3
recurs: round-30#3
```

Why it matters: the units are `loginPath` and `findClaude`, which finding 3 of round 30 named, and `ShellPath.read`. The frame's S6 and S7 say that a shell that does not end is told as today and is asked again a minute after. The fix ends the shell alone with SIGKILL and asks again, and the defect comes from the two together: what the shell waited for goes on, and the next ask starts it once more.

Four reads a minute apart left 1, 2, 3 and 4 programs. The watch of the pull requests reads every 30 seconds, so a program that never ends gains a copy about every 70 to 100 seconds. Each start of a role session and each window that connects adds one through `findClaude`. This Mac allows a user 2,666 processes. A machine left on with a watched pull request reaches that in two to three days, and then no new program starts for the person, in Owlery or beside it. Before that, each copy holds its memory. At the base one shell hung and nothing more was started.

It is a `should` and no `must`. It needs a line that never ends where no terminal is open, such as a program that waits on a network folder that is away. A line that is only slow ends by itself.

A cheap and safe way exists. Start the shell with `detached: true`, so it leads a session and a group of its own, and send the signal to that group while the shell still runs. What interactive shells do to groups was run, in a session with no terminal, as the daemon's is:

- zsh, bash, ksh and fish keep a program their files wait for, and one they start with `&`, in the shell's group, and nushell keeps the one it waits for. The group's end took all of them and left none.
- tcsh and csh keep the program they wait for in it and give one started with `&` a group of its own. That one goes on, as it does after a lookup that answered. Such a program was not what held the lookup.
- A program that left for a session of its own, as `ssh-agent` does, went on in all seven.

Nothing changes for the shell's files. The daemon is itself started detached, so a login shell has no terminal today either. A shell that has answered and ended while a program of its files holds the pipe keeps that program: the signal goes out only while the shell runs.

Three details decide whether it works:

- `execFile` passes no `detached`: with it, the child stayed in its caller's group. So this takes `spawn`, as `github.ts#runProcess` has it.
- `ready-setup-run.ts#endGroups` must not be called on the shell as it is started now. `groupsOf` names the group of the process it is given, and that is the daemon's own.
- SIGTERM goes first, since a shell file can wait on a git, and `bounded-git.ts` says why a git is never ended by SIGKILL first. The shell then goes on without what it waited for, so an answer it gives after the limit is not taken: its `PATH` may lack a part, and it would be kept for the daemon's life.

The code below was run beside the target's `lookupStart` and `parseLookup`. It gave up the hanging shell and left nothing, and all seven shells still found `claude`. It also reads a shell that prints more than a megabyte, which `execFile` refuses today with `stderr maxBuffer length exceeded`.

```ts
// login-shell.ts, in place of SHELL_KILL and of the execFile of loginPath

/** How a start of the login shell ended. `overdue` says that it ran past its limit, and what it printed then is no answer. */
export interface ShellEnd {
  stdout: string;
  code: number | null;
  signal: NodeJS.Signals | null;
  overdue: boolean;
  /** The system's error, where no shell started. */
  unstarted: string | null;
}

/** How much of the end of what a shell printed is kept, in a string's characters: the marked lines are its last. */
const SHELL_CHARS = 1_000_000;

/** How long after SIGTERM the shell's group is sent SIGKILL, in milliseconds: an interactive zsh, bash, tcsh and csh ignore SIGTERM, and what they wait for mostly does not. */
const SHELL_GRACE_MS = 500;

/**
 * Runs a start of the login shell with its input closed. The shell leads a
 * group of its own, and at the limit the group is ended, so a program its
 * files wait for ends with it. A program that left the group, as ssh-agent
 * does, goes on, and so does one a shell that has ended left behind.
 */
export function askShell(start: ShellStart, env: NodeJS.ProcessEnv, timeoutMs: number): Promise<ShellEnd> {
  return new Promise((resolve) => {
    const child = spawn(start.command, start.args, { env: { ...terminalEnv(env), ...start.env }, detached: true, stdio: ["ignore", "pipe", "ignore"] });
    let stdout = "";
    let overdue = false;
    let kill: NodeJS.Timeout | undefined;
    child.stdout.setEncoding("utf8").on("data", (text: string) => (stdout = (stdout + text).slice(-SHELL_CHARS)));
    const signal = (name: NodeJS.Signals): void => {
      if (child.pid === undefined || child.exitCode !== null || child.signalCode !== null) return;
      overdue = true;
      try {
        // The negative id names the group the shell leads.
        process.kill(-child.pid, name);
      } catch {
        // The group is gone already.
      }
    };
    const limit = setTimeout(() => {
      signal("SIGTERM");
      kill = setTimeout(() => {
        signal("SIGKILL");
        child.stdout.destroy();
      }, SHELL_GRACE_MS);
    }, timeoutMs);
    const end = (unstarted: string | null): void => {
      clearTimeout(limit);
      clearTimeout(kill);
      resolve({ stdout, code: child.exitCode, signal: child.signalCode, overdue, unstarted });
    };
    child.once("error", (error) => end(error.message));
    child.once("close", () => end(null));
  });
}

// loginPath
const end = await askShell(inLoginShell(env, PATH_SCRIPT), env, timeoutMs);
return end.overdue ? null : printedPath(end.stdout);

// findClaude, in claude-in-shell.ts; refusedSays then takes the ShellEnd
const end = await askShell(lookupStart(env), env, timeoutMs);
if (end.overdue) throw new Error(`the login shell (${shell}) did not answer where claude is`);
const answer = parseLookup(end.stdout, env);
if (answer === undefined || "failure" in answer) throw new Error(answer?.failure ?? refusedSays(shell, end));
return answer;

// A case for each of the two: a `.zshrc` that notes the id of a program it
// waits for, `/bin/sleep 600 & echo $! > "$HOME/pid"; wait`, and after the
// lookup gave up, that process is gone.
```

```aicd
verdict: fixed adde954dceed6e30bfb625851ee4b512b83d094e
answer: Both lookups start the shell through `askShell`, as the record gives it with four changes. An output of no file descriptor: the record's form threw at `child.stdout.setEncoding`, before its listener for the error stood, so the error went unheard and would have ended the daemon where it holds as many files as it may; `execFile` told it, and a case holds it. An ended shell whose output a program it left still holds: the answer is taken at the limit, with no wait of 500 ms more. What a shell prints after its limit is dropped, since a zsh goes on with its file once the program it waited for is ended. What is kept is at most 2,000,000 characters and at least the last 1,000,000. The group is signalled only while its shell runs. This takes the place of what round 30's close of its finding 3 says, that what the file had started goes on. What `execFile` handled: the limit and its signal, held by "ends a shell that does not answer within the wait" and the first new case; the bound on what is printed, which failed the lookup past a megabyte and is now a bound on what is kept, held by "reads the PATH after more than a megabyte"; the text of the output, held by every lookup's case; the end of the input, held by the same, since a shell that read its input would wait; the exit code, the signal and an error of the start, held by "says that a shell could not run what Owlery asked", which gained the last two; the text printed as an error, dropped, since no sentence may hold it. The class, each way out of `askShell`: an answer in time, S1 to S5's cases; an end with no answer, a signal and no start, that same case; no descriptor, "says that no shell started"; past the limit with a program waited for, one that left, and output held by it, "ends with the shell a program its files wait for"; past the limit after an answer, "reads the PATH of a shell that printed it and then does not end"; ended before the limit with a program left, "signals nothing where the shell has ended". Each was red with its unit broken: the group not made, the shell alone signalled, an ended shell's group signalled, late output kept, no bound, a late answer refused, the signal not read, no SIGKILL, each release of the output taken out, and the guard of a missing output taken out. The case of `login-shell.test.ts` on a shell that ignores SIGTERM is gone, since the one of `claude-in-shell.test.ts` holds that signal for both lookups. In the real zsh, bash, ksh, tcsh, csh, fish and nushell a file that waits for a `sleep` left none after both lookups gave up. Cases that drive another program: `apps/desktop/test/login-shell.test.ts` "ends with the shell a program its files wait for": the end of the shell (line 145) stands on the shell having started both programs, shown reached by the file `waited`, for which `longer` asks again with a limit twice as long; the read that the first program is gone (line 148) stands on its end, shown reached by `until` at that line; the read that the other goes on (line 149) stands on that same end, shown reached by line 148; `apps/desktop/test/login-shell.test.ts` "signals nothing where the shell has ended": the reads at lines 157 to 159 stand on the shell having ended before its limit, shown reached by `overdue` false, for which `longer` asks again; `apps/desktop/test/login-shell.test.ts` "reads the PATH of a shell that printed it": the read at line 164 stands on the line printed before the limit, shown reached by `longer` in the same way; none in `apps/desktop/test/claude-in-shell.test.ts` and `apps/desktop/test/full-process-shell.ts`: a shell or a process whose end the case waits for; none in `apps/desktop/test/claude-in-shell-reads.test.ts`: units called with values.
location: `apps/desktop/test/login-shell.test.ts`, `apps/desktop/test/claude-in-shell.test.ts`, `apps/desktop/test/claude-in-shell-reads.test.ts`, `apps/desktop/test/full-process-shell.ts`, `scripts/suite-reads.mjs`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/frame/design.md`, `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/frame/plan.md`, `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/changelog.md`
```

### 2. The sentence on a shell that refuses the line stops short: where its command prints `ok` it says nothing more, and `chsh` alone does not bring a person to the shell they want

```aicd
severity: should
kind: handover mismatch
location: `apps/desktop/src/daemon/claude-in-shell.ts:169`, `apps/desktop/src/daemon/login-shell.ts:71`, `apps/desktop/test/claude-in-shell-reads.test.ts:140`
evidence: executed `node <probe>` with 34 pairs of a shell and a failure, each sentence's command then run in a terminal of its own (row 6 of Probes), and again with the command below (row 7); `man chsh`, `cat /etc/shells`; read `apps/desktop/src/daemon/login-shell.ts:44`, `apps/desktop/src/daemon/main.ts:111`
regression: round-30#1
recurs: round-30#1
```

Why it matters: the units are `refusedSays`, which finding 1 of round 30 named, and `tryLine`, both written by the fix. H2 promises a command "whose output shows what is in the way". The fix names one that runs in a terminal, while the lookup runs in none and hands on through `exec`. So the command does not always meet what the lookup met.

For most failures a person can act. `exec fish` in zsh, bash, ksh, tcsh, csh and nushell, `exec /bin/zsh` in fish, `exit 3`, a line nushell cannot parse and a shell that is not there each printed no `ok`, and showed the error or another shell's prompt. Two parts fail them:

- **The command prints `ok`, and the sentence ends there.** A `.zshrc` with `[[ -t 0 ]] || exit 0`, a `.bash_profile` with `[ -t 1 ] || exit 0` and a `.tcshrc` that aliases `exec` each fail the lookup, and the command printed `ok` for each. The person is told only what to do "where that does not print ok". No role session starts, and nothing says why.
- **`chsh` refuses the shell this sentence is most often about.** A person writes `exec fish` in `.zshrc` because fish is not their login shell. A fish they installed is not in `/etc/shells`, and `man chsh` says that a user "may not change from a non-standard shell or to a non-standard shell". Where they do change it, Owlery's background process goes on asking the shell of the `SHELL` it was started with. Meanwhile the first half of the sentence had them take out the line that gave them fish.

The first part closes with a command that runs as the lookup does, with no terminal on its input and output. It was run in the seven shells, and typed in zsh, fish, nushell and tcsh. It prints `ok` in each that is well, and none in the three cases above. With `exec fish` it ends at once and does not leave the person in another shell.

```ts
// login-shell.ts
/** The command a person types in a terminal to see whether their login shell runs a line Owlery starts in it, whose files it reads as `inLoginShell` has it read them: with no terminal on its input and its output, as Owlery asks it, and through `exec` where Owlery's line goes through it. It prints `ok` where the shell runs the line. */
export function tryLine(shell: string): string {
  const kind = kindOf(shell);
  if (LOGIN_BY_NAME.has(kind)) return `echo | /bin/bash -c 'exec -a -${kind} ${shell} -i -c "exec /bin/echo ok"' | cat`;
  return `echo | ${shell} -l -i -c '${POSIX_SHELLS.has(kind) ? "" : "exec /bin/"}echo ok' | cat`;
}

// claude-in-shell.ts, the end of refusedSays
return `${refused}. It ${ended}. Run \`${tryLine(shell)}\` in a terminal: it prints ok once Owlery can ask that shell. Until then, mend the error it shows, or take out the line of the shell's files that ends the shell, also one that does so only where no terminal is open, or that starts another shell in its place, such as \`exec fish\`. To make another shell your login shell instead, add the path of its file to /etc/shells where it is not there, run \`chsh -s\` with that path, then log in to your Mac again and open Owlery`;
```

```aicd
verdict: fixed 39bbc417cbc002f59408aa9a6c077dc643e05308
answer: The command is the record's, with no terminal on the shell's input and output, and the shell replaced where Owlery's line has it replaced. The sentence is shorter: what to run, that it should print ok, and where it does not, to mend the error or take out the line that ends the shell or starts another. On `chsh` it says to add the shell's path to /etc/shells where it is not listed and to run `chsh -s` with that path, as `man chsh` and Apple's page 102360 have it. The login is left out: that page, Apple's Terminal guide and the manual say nothing of when a change takes hold. The class, each cause of a refusal and what the command prints: a shell that runs the line prints ok; a file that ends the shell always, or only without a terminal on input or output, one that starts another shell, and one where tcsh or csh cannot replace itself print no ok. The new pane case holds ok and no ok for zsh, bash, tcsh and csh under a terminal, and is red with the old command. Typed at the prompt of an interactive zsh, the command printed ok for the seven real shells and gave the prompt back. Under seven real shells with empty files it printed ok too, and for the three causes the old one missed, for `exec fish` and for `exit 3` it printed none. Not told by it: a file that ends the shell only where a variable of the person's terminal is set or missing, since a terminal's variables differ from the daemon's. Cases that drive another program: `apps/desktop/test/login-shell-pane.test.ts` "prints ok for the command the lookup's sentence names": the read at line 81 stands on the command's end, shown reached by `until` on the word `ended` at line 80; `apps/desktop/test/chain-frame.test.ts` "keeps, shows and hands the next framer no key": each start (line 172) and the reads after it stand on the stage before having failed with its sentence, shown reached by `c.until` at line 173, and the reads of the daemon's files (line 183) on its end, shown reached by `d.close` at line 182; none in `apps/desktop/test/claude-in-shell.test.ts`: a shell whose end the case waits for; none in `apps/desktop/test/claude-in-shell-reads.test.ts`: units called with values.
location: `apps/desktop/test/login-shell-pane.test.ts`, `apps/desktop/test/claude-in-shell.test.ts`, `apps/desktop/test/chain-frame.test.ts`, `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/frame/design.md`, `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/changelog.md`
```

### 3. The new case of the chain starts the machine's own `claude` where one stands in `/usr/local/bin`

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/chain-frame.test.ts:168`
evidence: executed `node <probe>`, whose zsh with an empty home answered a `PATH` that opens with `/usr/local/bin` (row 8 of Probes); `cat /etc/paths`; read `apps/desktop/test/chain-frame.test.ts:160`, `apps/desktop/test/claude-in-shell.test.ts:77`
regression: round-30#1
```

Why it matters: the unit is the case "keeps, shows and hands the next framer no key", which the fix added. The frame gives each shell of a case a home of its own so that nothing of the person's is read. The third turn of the case empties `.zshrc` and expects "claude was not found". But the case runs a real login zsh, which reads `/etc/zprofile`, and that sets `PATH` from `/etc/paths`, whose first line is `/usr/local/bin`. The `PATH` the case gives is replaced.

An `npm install -g` of Claude Code under the Node installer's prefix puts `claude` there. On such a Mac the lookup finds it, and the case starts that program as a framer, with the framer's prompt and the role's tools, in the case's worktree. The case then waits for a sentence that never comes and fails at its bound. This Mac has none there, so the case passes here. The first two turns do not reach `PATH`.

```ts
        ["export PATH=/usr/bin:/bin", "claude was not found by the login shell (/bin/zsh)"],
```

```aicd
verdict: fixed d897594aa006a77a2993b0daecdbd182a5327ca5
answer: The third turn's file sets the `PATH` to /usr/bin:/bin, which hold no claude, after the Mac's own files have set theirs. The other cases of this work that start a real login shell were read for the same: those of `claude-in-shell.test.ts` ask `findClaude`, which starts nothing it finds; those of `login-shell.test.ts` and `login-shell-pane.test.ts` read a `PATH` or run a line of their own; the panes' cases of `login-shell-pane.test.ts` set the `PATH` in the shell's own file. The first two turns of this case end in a sentence before any session. Cases that drive another program: `apps/desktop/test/chain-frame.test.ts` "keeps, shows and hands the next framer no key": each start (line 172) and the reads after it stand on the stage before having failed with its sentence, shown reached by `c.until` at line 173, and the reads of the daemon's files (line 183) on its end, shown reached by `d.close` at line 182.
```

## Confirmations

```aicd
confirms: round-30#1
```
What holds: no sentence holds a text of an alias but one that is a path alone, and none holds what a shell printed (`apps/desktop/src/daemon/claude-in-shell.ts:153`, `apps/desktop/src/daemon/claude-in-shell.ts:164`). The eight aliases with a key and the four files with a key of round 30 were run again in zsh, bash, tcsh and fish, and the key stood in none of their answers. The pass's reason for leaving `withoutShellError` unbuilt holds: a stored failure has nothing of the shell's left to take out.

A way round it was looked for past the stored failure, and none was found:

- **Every prompt, window, inbox line and record** takes the sentence `findClaude` rejects with, and nothing else of the lookup (`apps/desktop/src/daemon/daemon-role-sessions.ts:588`). So the prompts the pass read and did not run cannot hold more than the ones it ran.
- **The words of a crash and the daemon's log.** The error of `execFile` carries its whole command and all the shell's error output. Both callers drop it. `refusedSays` takes its message only where its code is a text: a shell that did not start, or one that printed over a megabyte. A shell that printed the key past a megabyte on its error stream gave `stderr maxBuffer length exceeded` and no more. The streams are pipes, so neither reaches the log.
- **What the shell exports.** `ShellPath` and `noGhSays` give no value they read. The names of the lookup are the places of credentials and no key, and they go to the sandbox alone. A role session's environment takes five names and the config folder.
- **A setup's end** keeps its exit code or its signal, and none of its output (`apps/desktop/src/daemon/ready-setup-run.ts:213`).

A pane still shows what a traced shell prints, as any terminal does. That is the person's own screen, and it stood so at the base.

```aicd
confirms: round-30#2
```
What holds: `docs/architecture.md:386` and `README.md:53` say that `/bin/sh` reads the command where the login shell is fish, tcsh, csh or nushell, and each Korean edition says the same. The settings say it where the person types the command, and `docs/design.md` says so of the settings in both editions. The other lines on the login shell that the close lists stay true.

```aicd
confirms: round-30#3
```
What holds: with files that sleep 12 seconds and a limit of 2, both reads gave up zsh, bash, tcsh and fish at 2.0 seconds with today's sentence. The base took 12 with zsh and bash. Each of the two cases waits inside a real zsh for ten minutes, past the case's own bound, so SIGTERM in place of SIGKILL fails them (read). What the end of the shell alone leaves is finding 1.

```aicd
confirms: round-30#4
```
What holds: a read that gave none stands for 60 seconds by the clock the case moves, and the next one asks (`apps/desktop/src/daemon/login-shell.ts:128`). Reads that come during that ask share it, since `failedAt` is cleared before it starts. A `PATH` once given is kept.

```aicd
confirms: round-30#5
```
What holds: in the Mac's own ksh a `claude` in a folder with a space, and in one with an apostrophe, was found and read as no alias. An alias of a path, an alias with a key and no `claude` were each told as they are. One form is left, which only ksh meets, with both a space in the folder and a `/` at the end of its entry in `PATH`: it is still told as an alias. It is named here and is no finding, since a person meets it only with all three.

```aicd
confirms: round-30#6
```
What holds: each read of a shell that answers takes 30 seconds in `apps/desktop/test/login-shell.test.ts` and in the four adapters of `apps/desktop/test/claude-adapter.test.ts`. The limits that stay short, 200 ms and one second, stand where the shell never answers, so a slow machine cannot turn them.

What matched: whether what worked before still works. The start of each shell is unchanged by the range. All seven shells still found `claude` by `PATH` and by an alias, in homes whose name holds a space and an apostrophe.

What matched: whether the tests protect the change. The seams are the sentence from the lookup to the next framer's prompt, the limit's signal, and the second ask of `ShellPath`. A case holds each, at `apps/desktop/test/chain-frame.test.ts:157`, `apps/desktop/test/claude-in-shell.test.ts:129`, `apps/desktop/test/login-shell.test.ts:113` and `apps/desktop/test/login-shell.test.ts:120`. This was read, and the suite was not run. What no case holds is in finding 1.

Carried from round 30: what the elvish and unexported-name rows of the frame say, and how a pane runs under the new start. The range changes neither.

Cases that drive another program:

- `apps/desktop/test/chain-frame.test.ts` "keeps, shows and hands the next framer no key": each next start of the chain stands on the stage before it having stopped with its own sentence, shown reached by the wait for that sentence in the inbox at line 172, and no two turns share one. The read of the daemon's files stands on the daemon having closed, shown reached by the awaited close at line 181.
- none in `apps/desktop/test/claude-in-shell.test.ts`, `apps/desktop/test/login-shell.test.ts` and `apps/desktop/test/claude-adapter.test.ts`: a shell or a session the case starts, and whose end it waits for; none in `apps/desktop/test/claude-in-shell-reads.test.ts` and `apps/desktop/test/view-repository-setup.test.ts`: units called with text.

The candidates of `case-candidates.mjs` for the range:

- `paired` by title, `apps/desktop/test/claude-in-shell.test.ts:129` with `apps/desktop/test/login-shell.test.ts:113`: both stand. Each holds the limit of its own function, `findClaude` and `loginPath`, whose `execFile` options are written apart, so a break of one leaves the other green. If finding 1 is fixed with one `askShell`, one of the two can hold the signal for both.
- `paired` by body, `apps/desktop/test/view-repository-setup.test.ts:113` with `:109` and six cases of other files: the case stands. Each holds another sentence or constant, and they share only the shape of one `toBe`.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` it still holds the pull request's reads and acts alone, and the range changed two comments there.

One subject: `apps/desktop/test/built-app.ts` it still holds what starts the built app for a case, and the range did not touch it.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether macOS hands an app the new `SHELL` only at the next login, as the words of finding 2 say. The change of a person's login shell was not run here | `apps/desktop/src/daemon/login-shell.ts:44` | the fix pass of finding 2, from Apple's documentation, or the words leave the login out |
| What the settings draw with the longer sentence | row 2 of `gaps.md` | the orchestrator, by its screenshot run |

## Probes

Each shell ran with a home of its own, and each key is an invented one. `<probe>` is a script of the round's scratch folder, over a bundle of the target's own modules.

| Command | Result |
|---|---|
| `node <probe>`: round 30's aliases and files with a key, homes, inputs and tracing, in zsh, bash, tcsh, fish, nushell and ksh | no answer holds the key; each of the others answers as in round 30, and the two of ksh with a space now find `claude` |
| `node <probe>`: files that sleep 12 seconds, a limit of 2 | `at the base:` zsh and bash 12.0 s, `at the target:` zsh, bash, tcsh and fish 2.0 s, both reads |
| `node <probe>`, itself in a session of its own: files that start an agent that leaves its session, a program with `&` and one they wait for; a limit of 3 seconds at the target | both programs go on in all of zsh, bash, tcsh, csh, ksh and fish, and the one of nushell; the agent goes on |
| the same files, the shell started with `detached: true` and its group ended | none is left in zsh, bash, ksh, fish and nushell; in tcsh and csh the one started with `&`, which has a group of its own; the agent goes on in all seven |
| `node <probe>`: four reads of `ShellPath`, a minute apart by its clock, a file that waits for a program | 1, 2, 3 and 4 programs are left. With `askShell` of finding 1: given up in time, none left; all seven shells find `claude`; `execFile` with `detached` leaves the child in its caller's group |
| `node <probe>`: 34 pairs of a shell and a failure, then each sentence's command in a pseudo-terminal | `ok` in the three of finding 2; none in the others that name a command |
| the same with the command of finding 2 | `ok` in each of the seven that is well, also typed in fish, nushell and tcsh; none with `exec fish`, `exit 3`, the two files that end with no terminal and the aliased `exec` |
| `node <probe>`: zsh with an empty home and the `PATH` `/usr/bin:/bin` | its `PATH` opens with `/usr/local/bin` |
| `node <probe>`: `/bin/ksh` with eight homes | as the confirmation of finding 5 says |
| `node scripts/file-sizes-notice.mjs --grew 20d5c14d2` | the two files of the `One subject:` lines, 998 and 966 lines |
| `node apps/desktop/scripts/case-candidates.mjs --new b7bbf60dc` | the lines judged above |
