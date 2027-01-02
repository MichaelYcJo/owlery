# Review round 32: 1798715304-what-owlery-reads-is-read-as-it-is-written

```aicd
target: 20df83c7e, fixes c79147054..20df83c7e
```

Phase 1 alone (#2099). The three closes of round 31 hold. Two findings are open, each a `should` of a line, and no `must`.

## Findings

### 1. `askShell` never answers where the shell outlives SIGKILL, so each role session, gate and call of `gh` that asked waits with no word

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/login-shell.ts:143`, `apps/desktop/src/daemon/login-shell.ts:152`
evidence: executed `node <probe>` with a `process.kill` that reaches nothing, and one that throws, over a shell that sleeps 9 seconds, and again with the line below (rows 1 and 2 of Probes); read `apps/desktop/src/main/held-daemon.ts:60`
regression: round-31#1
```

Why it matters: the unit is `askShell`, which the fix added. The frame's S6 says that a shell that does not end is told. The fix sends SIGKILL and then still waits for the shell's `close`, and the defect comes from that wait. The code round 31 gave had it too, and so had `execFile` at the base.

macOS holds a process past SIGKILL while a call of it waits on a disk or a network folder that does not answer. Owlery already knows that state: `held-daemon.ts` tells a person so of its own process. A shell file that reads such a folder is the common way a shell hangs. In the probe the promise had not settled 5 seconds after its limit of one second. The adapter and `ShellPath` each keep that one promise, so every later ask waits on it too, and the person sees a session that only starts. It heals once the folder answers or is ejected, so it is no `must`.

With one line the same two cases answered at 1.5 seconds as `overdue`, and the other thirteen of the probe answered as before.

```ts
        kill = setTimeout(() => {
          signalled("SIGKILL");
          output?.destroy();
          // macOS holds a process past SIGKILL while a disk or a network folder it reads does not answer.
          end(null);
        }, SHELL_GRACE_MS);
```

```aicd
verdict: deferred #2236
answer: The finding stands, and its fix goes to #2236 of this release. It is a `should` at a chain's third finding, where a fix pass takes the open `must` findings alone.
```

### 2. The command prints `ok` for a person whose shell file opens tmux, while Owlery fails for just that line

```aicd
severity: should
kind: handover mismatch
location: `apps/desktop/src/daemon/claude-in-shell.ts:166`, `apps/desktop/test/claude-in-shell-reads.test.ts:139`
evidence: executed `node <probe>` with a `.zshrc` and a `.bash_profile` that hold the line below, and the sentence's command in a pseudo-terminal with `TMUX` set and without it (row 3 of Probes)
regression: round-31#2
recurs: round-31#2
```

Why it matters: the unit is `refusedSays`, which finding 2 of round 31 named. H2 has the sentence give a command that "meets the shell as the lookup does". The fix gives it no terminal on its input and output, but the person's terminal still hands it its variables, and that is where the defect comes from.

The pass leaves this as a limit. It is worth one more way on, because one common line meets it every time: `[ -z "$TMUX" ] && exec tmux`. Owlery has no `TMUX`, so the shell becomes a tmux that finds no terminal, and the lookup fails with the exit code 1. The person with that line is always inside tmux when they type. There the command printed `ok`, and it printed none outside. The sentence then says only what to do where it does not print `ok`.

```ts
// the end of refusedSays, before "To keep that other shell"
Where it prints ok all the same, look for such a line that asks for a variable your terminal sets, as \`[ -z "$TMUX" ] && exec tmux\` does.
```

```aicd
verdict: deferred #2236
answer: The finding stands, and its fix goes to #2236 of this release. It is a `should` at the third finding of the chain round-30#1, round-31#2, round-32#2, where a fix pass takes the open `must` findings alone.
```

## Confirmations

```aicd
confirms: round-31#1
```
What holds: a file that waits for a program left none in zsh, bash, ksh, fish and nushell, and in tcsh and csh only the one started with `&`. The agent that left its session went on in all seven. The four changes were read and run from the daemon's side:

- **Nothing ends the daemon.** An error of the start is heard in each case run: no such file, a file that may not run. With no descriptor left, the guard lets the listener stand before the error is told (read, and held by "says that no shell started"). What the probe's own process, which asked, met in fifteen ways did not end it.
- **No other group is signalled.** The number is the child's own, negated, and only while Node has not told its end. Node reads the end of a child and sets its exit code in one turn, so no other process can hold the number at that moment. The probe recorded each signal, and none went to the asking process or its group. A shell that had ended was sent none.
- **It settles** in each way out but the one of finding 1.
- **An answer printed before the limit is taken and one after it is not**, and at most twice `SHELL_CHARS` are held. A shell that printed without end was given up with 1.7 million characters held.

The close lists what the replaced `execFile` handled, and each item has its case.

```aicd
confirms: round-31#2
```
What holds: over the 34 pairs of round 31 the new command printed `ok` in none that names one, the two files that end with no terminal and the aliased `exec` among them. The sentence names `/etc/shells` and the form of `chsh`. What the terminal's variables hide is finding 2.

```aicd
confirms: round-31#3
```
What holds: the third turn sets `PATH` in the case's own `.zshrc`, which zsh reads after the Mac's files (`apps/desktop/test/chain-frame.test.ts:169`).

**The limit of a program that ignores SIGTERM ships as it is.** It takes a shell that SIGTERM ends, which ksh and fish are and zsh, bash and tcsh are not, and in its file a program that ignores SIGTERM and never ends. Each such ask left one program in ksh and in fish, and none in the other three. No program people put in a shell file is known here to do both. A signal to the group after its leader ended would also give up the rule that the group is signalled only while the shell runs.

What matched: whether what worked before still works. The seven shells still found `claude`, by `PATH` and by an alias. No answer held a key. A shell that prints more than a megabyte now answers.

Cases that drive another program:

- `apps/desktop/test/login-shell.test.ts` "ends with the shell a program its files wait for": the read of what is left stands on the shell having started both programs before its limit, shown reached by the file `waited`, for which the case asks again with a longer limit; the read that the agent goes on stands on the other's end, shown reached by the `until` before it.
- `apps/desktop/test/login-shell.test.ts` "signals nothing where the shell has ended" and "reads the PATH of a shell that printed it": each read stands on the shell having come so far before its limit, shown reached by the answer the case asks for again until it holds.
- `apps/desktop/test/login-shell-pane.test.ts` "prints ok for the command the lookup's sentence names": the read of the screen stands on the command's end, shown reached by the wait for `ended`.
- none in `apps/desktop/test/chain-frame.test.ts`: the range changes two texts there, and round 31 read the case's steps; none in `apps/desktop/test/claude-in-shell.test.ts` and `apps/desktop/test/full-process-shell.ts`: a shell or a process whose end is waited for; none in `apps/desktop/test/claude-in-shell-reads.test.ts`: units called with values.

`case-candidates.mjs` prints no line for the range.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` the range did not touch it.

One subject: `apps/desktop/test/built-app.ts` the range did not touch it.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| What the settings draw with the longer sentence of fix pass 1 | row 2 of `gaps.md` | the orchestrator, by its screenshot run |

## Probes

Each shell ran with a home of its own, and each key is an invented one. `<probe>` is a script of the round's scratch folder, over a bundle of the target's own modules.

| Command | Result |
|---|---|
| `node <probe>`: `askShell` in fifteen ways, each signal recorded | thirteen settle, each at once, at the limit or 0.5 s after it; the two of finding 1 do not; no signal to the asking process or its group |
| the same with the line of finding 1 | all fifteen settle, the two at 1.5 s |
| `node <probe>`: `[ -z "$TMUX" ] && exec tmux`, with a stand-in tmux that refuses no terminal as tmux does | the lookup fails with the exit code 1 in zsh and bash; the command prints `ok` with `TMUX` set and none without it |
| `node <probe>`: round 31's 34 pairs, its groups in seven shells, and its aliases, homes and files with a key | as the confirmations say |
| `node apps/desktop/scripts/case-candidates.mjs --new c79147054` | no line |
| `node scripts/file-sizes-notice.mjs --grew 20d5c14d2` | the two files of the `One subject:` lines, 998 and 966 lines |
