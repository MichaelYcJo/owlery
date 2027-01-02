# Inspection: 1798715304-what-owlery-reads-is-read-as-it-is-written

The tables are of phases 1 and 8, for #2099 and #2236, and of the newest verdict block. The older blocks are of phases 2, 7 and 3, whose tables stand in the history of this file.

Each command ran in a clone of its own. The breaks and the two process files ran at bf0e31346, and the rows that name 3fe508564 ran there again. Between the two stand the base's #2255 and #2292, a merge that resolved nothing by hand, and the gate's record. The lines this work changes outside this directory are the same against both bases. `<t>` is `node scripts/test-in-electron.mjs`, started in `apps/desktop`. `<probe>` is a script over a bundle of the built modules. It gives each shell a home of its own, with stand-ins for `claude` and for tmux.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| With a real fish and a real nushell the lookup gives `claude`, the `PATH`, the config folder and an exported name | `trail/phases/phase-1.md`, *The runs on the real path* | `<probe>` at 3fe508564, with fish 4.10.0 and nushell 0.118.0 unpacked in the scratch folder, and the Mac's tcsh, csh, zsh, bash, sh, ksh and dash | holds in all nine shells |
| The base finds nothing there | `trail/phases/phase-1.md`, *The cases that start a process, seen red* | the base's `lookupCommand` and `parseLookup` in fish, nushell, tcsh, and in zsh with the alias alone and with `claude` on `PATH` | holds: no `claude` in the first four, and the file in the last |
| A pane's line and a setup's command reach `/bin/sh` or the shell unchanged, and the pane's process is `claude` | `trail/phases/phase-1.md`, *The runs on the real path* | `<probe>` at 3fe508564, in a pseudo-terminal, with quotes, `$HOME`, `!`, backticks, a backslash, braces, a line end and Korean in the words | holds in all nine shells |
| An alias that is a path alone is that file, also before a `claude` on `PATH`. Any other alias and a function start nothing, and no key is shown | `trail/phases/phase-1.md`, *The runs on the real path* | `<probe>` at 3fe508564, the path written whole, with `~/` and, but for nushell, with `$HOME/`; a fish alias saved as a function file; an alias that sets a key; a function in the shells that have one | holds |
| A shell that hangs is ended with the program its files wait for | `changelog.md`, "Where a line of your shell's files never ends" | `<probe>` at 3fe508564, with a `sleep` in the files of fish, nushell, tcsh, zsh, bash and ksh | holds: each was told at the limit, and no `sleep` was left |
| The line that opens tmux keeps the lookup from `claude`, and the line the sentence gives in its place does not | `trail/phases/phase-8.md`, *The run on the real path* | `<probe>` at 3fe508564, in zsh and bash, with both lines read out of the sentence | holds. In an ordinary terminal the given line still opens the stand-in |
| The breaks of `login-shell.ts` go red | `trail/phases/phase-1.md` and `trail/phases/phase-8.md`, *The cases that start a process, seen red* | `agentic mutate src/daemon/login-shell.ts` with `<t> test/claude-in-shell.test.ts --bail 1`: no give-up, no record of a shell that stands, a record no end takes out, the cut line kept, the record shared by every shell, tcsh started with `-l`; and with `<t> test/login-shell.test.ts --bail 1`: the shell alone signalled, a shell that ended signalled, output kept past the limit, `$PATH` taken as a path, no second ask, the silent shell not named, the start's error not heard | holds: 13 red, 0 survived |
| The breaks of `claude-in-shell.ts` go red | `trail/phases/phase-1.md` and `trail/phases/phase-8.md`, *The mutants* | `agentic mutate src/daemon/claude-in-shell.ts` with `<t> test/claude-in-shell.test.ts test/claude-in-shell-reads.test.ts --bail 1`: half an answer taken, no sentence of a shell that stands, a held alias passed over, the alias's file not taken, an alias's text shown, a refused line told as no `claude`; and with the second file alone: bash's variable, no alias of a POSIX shell, an edited fish alias, any text after `~/` taken | holds: 10 red, 0 survived |
| The line to keep tmux is tried in a shell | `trail/phases/phase-8.md`, *Cases that drive another program* | `agentic mutate src/daemon/claude-in-shell.ts`, the variable of zsh and that of bash replaced, with `<t> test/login-shell-pane.test.ts --bail 1` | holds: zsh's is red. Bash's put as `$BASH`, which is always set, passes this file, and is red in `claude-in-shell-reads.test.ts`, as the record has it |
| A pane starts the file an alias names, and a CLI on `PATH` by its name | `trail/phases/phase-1.md`, *The cases that start a process, seen red* | `agentic mutate src/daemon/adapters/claude.ts`, three breaks of `aliasedCli` and of what the lookup keeps, with `<t> test/claude-adapter.test.ts test/claude-program.test.ts --bail 1 -t "#2099"`; at 3fe508564 `agentic mutate src/daemon/main.ts`, no alias handed to the panes, with `<t> test/role-bundle-app.test.ts --bail 1 -t "launches a Claude Code pane"` | holds: 4 red, 0 survived |
| The removal of the second script | `frame/design.md` *Removes*, its first row | `git grep -n -E 'lookupCommand\|gate\.ts#(PATH_SCRIPT\|loginPath)\|gatePath'` outside `agentory/` | holds: nothing names them |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #2099, *Done when* 1: with fish the lookup gives the path, the `PATH` and the names, as with zsh and bash, and a run with a real fish shows it | `apps/desktop/src/daemon/login-shell.ts#inLoginShell`, `apps/desktop/src/daemon/claude-in-shell.ts#findClaude` | holds. A name fish holds and does not export is not seen, which `gaps.md` names |
| #2099, *Done when* 2: where a shell answers with an error, the message says what the shell answered, and not that `claude` is missing | `claude-in-shell.ts#refusedSays`, `claude-in-shell.ts#parseLookup` | holds: it says how the shell ended and gives a command that shows the error. The error's own text is left out, since it can hold a key |
| #2236, place 1: a lookup whose shell outlives SIGKILL is given up at its limit with the sentence on a shell that does not end, held by a case | `login-shell.ts#askShell`, `claude-in-shell.ts#findClaude`, `apps/desktop/test/claude-in-shell.test.ts` | holds. It is given up 2.5 seconds after the limit, 2 after the signal, since a shell that can be ended is told as ended only some time after it. The sentence adds that the shell could not be ended, and to eject the folder |
| #2236, place 2: the sentence says what to look for where the command prints `ok`, with that line as the example | `claude-in-shell.ts#refusedSays` | holds |
| S1 to S7, S33, S34 and S42 to S44 of `frame/design.md` | the code, the cases and the runs above | holds |
| The documents, in both editions | `docs/architecture.md` *Agent adapters* and the paragraph on a repository's setup, `docs/design.md` on the setup of your own, `README.md`, the comments of the changed files | holds |
| Where #2255 and #2292 meet this work | `apps/desktop/src/daemon/pull-request-push.ts`, `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject.commandEnvironment` | holds: a push from the main checkout still takes its environment from `commandEnvironment`, which reads `ShellPath`. Neither change starts a login shell or states what this work's sentences contradict |
| The release note, against HEAD and both issues | `changelog.md`, its title and the section on the login shell | holds |
| The commits after the last round's `target:` | the log of 3fe508564 from ed62edb2b | holds: records and two shots, and the merge 5e07fba55, which resolved nothing by hand. Every row of `gaps.md` *Not verified* is closed, two of them by the gate's run at 5e07fba55 |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/phases/phase-1.md:7` and `:11`: the sentence holds the last 400 characters of the shell's error, and an alias's text cut at 200 | `claude-in-shell.ts` shows neither since the fix passes after that phase |

```aicd
target: 3e123b533f36ea16198ecbf1637490f023fb8ca7 against a0b87d113f9cdd772c26ddeda4b100a8d4dcffa4
Verdict: cleared
```

```aicd
target: 2ab6ff054452d4ff033d8c7cd7fdf648f1725301 against ab20ec7acd3c0b319c106ef379356972eb0c2492
Verdict: withheld reason: two sentences the build wrote in line 549 of `docs/design.md` and `docs/design.ko.md` are contradicted by the code: "The status line says none of it while the settings are open" and "so the same words never stand twice". Where the person presses "Save", closes the settings before the answer and opens them again, `dialog.ts#opened` has forgotten the request, `dialog.ts#answered` gives false, and the `done` handler of `renderer.ts` leaves the whole text in the status line while the settings are open. Both hold only for settings that wait on the answer, as the comment of `done` in `protocol.ts` says it. The broad gate's record was not read, since its run had not ended
```

```aicd
target: e3fd22c6f57b027fb1f7432847953e1688a698fd against ab20ec7acd3c0b319c106ef379356972eb0c2492
Verdict: cleared
```

```aicd
target: fc1e120e808303cb2b5697449115da0598da64b9 against f5b040ecda41561f6a5578aede79d6f1071a9c4e
Verdict: cleared
```

```aicd
target: 3fe508564c0196fa2750bc9fb4fdfd319e78f2f0 against 5aa08ea1157fb91ef14f7326f098b54ca87b7554
Verdict: cleared
```
