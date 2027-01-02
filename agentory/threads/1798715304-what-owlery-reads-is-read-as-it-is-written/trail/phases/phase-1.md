# Phase 1: 1798715304-what-owlery-reads-is-read-as-it-is-written

## What this phase found

**Choices the frame left open, and gaps of it filled.** Each was judged against H1 and H2 of `frame/design.md` and against S1 to S7, S33 and S34. The round reads them.

- *The end of a shell's error output* (a `left to the build` row of `frame/plan.md` *Alternatives considered*). The sentence holds the last 400 characters, without the colours a shell prints them in.
- *What the lookup reads of a shell's own words.* H2 keeps the names of the marked lines there were. Three were added: `__owlery_alias=` for tcsh, csh and nushell, `__owlery_definition=` for fish, whose alias is a function, and `__owlery_functions=` for nushell.
- *An alias in ksh.* `command -v claude` prints an alias's text there with no word that it is one. It is read as an alias where its folder is not on the shell's `PATH`. Where the folder is on it, the file is started all the same.
- *An alias edited after it was made in fish.* fish keeps the words "alias claude" in the function's description. The text is read as an alias only where the function is the single command that `alias` writes, and as a function otherwise.
- *What the sentence shows of an alias's text.* The text is cut at 200 characters, and the value of each `NAME=value` in it is left out, since it may be a key and the sentence is kept with a failed stage. A key given in another form, as a word after an option, is shown.
- *A shell that names a `claude` and gives no `PATH`.* H2 has no sentence for it. It reads: the login shell gave Owlery no PATH to start claude with.
- *An alias's file that went after the lookup.* A Claude Code pane then starts `claude` by its name, as where no lookup has answered. S34 names the pane before the first lookup and not this one.
- *How tcsh and csh get the name of a login shell.* `/bin/bash -p -c 'exec -a …'` starts them. `-p` keeps that bash from reading a file its environment names.

**Departures from the frame.**

- `README.md` and `README.ko.md` said that an alias or a function is not found. *Scope* does not name them. The sentence was false once an alias that holds a path is read, so both editions were rewritten.
- The stand-in shell of the built app's cases takes the name `zsh` where a case gives a script. The daemon picks how it hands a line by the shell's name, and those scripts read the line as their last argument.
- `changelog.md` is written in this phase. The frame gives it to no phase, and this phase is merged as a pull request of its own. Phase 2 is built on another branch, and where it writes the file too, the merge of the second keeps both.

**The statements of R1.** Each `rewritten` row is rewritten. The one marked `stands`, "claude was not found by the login shell", stands in `apps/desktop/src/daemon/claude-in-shell.ts` now and is said where the shell answered and named no file. The search of R1 gives four lines at the phase's commit, each of them one of the two modules' own.

**The runs on the real path.** Each shell had a home of its own in the scratch folder. fish 4.10.0 and nushell 0.118.0 were unpacked there and nothing was installed. The lookup is the adapter's own, bundled from the branch.

| Login shell | What its configuration held | What the lookup gave |
|---|---|---|
| fish | `PATH`, `CLAUDE_CONFIG_DIR`, `CODEX_HOME`, a line it prints | The person's own `claude`, that `PATH`, that folder and that name |
| `/bin/tcsh` | The same, in `.login` and `.tcshrc` | The same |
| nushell | `PATH`, `CODEX_HOME` | The person's own `claude`, that `PATH` and that name |
| fish, nushell, zsh, `/bin/tcsh` | An alias that names the person's own `claude`, and none on `PATH` | That file, as an alias's |
| fish | No `claude` | "claude was not found by the login shell (…)" |
| fish | A function `claude`, with a `claude` on `PATH` | That the shell answers claude with a function, and what to do |
| fish | An alias that sets a key and gives an option | The alias's text, with the key's value left out |
| A script that prints an error and exits with 2 | Nothing | That the shell could not run what Owlery asked, with the exit code and the error |

The app built from the branch, started with `OWLERY_BACKGROUND=1` and a scratch repository, opened a Claude Code pane under fish, nushell and `/bin/tcsh` with `claude` on `PATH`, and under zsh with the alias alone. In each `claude` drew its first screen, and the pane's process was `claude` itself, a child of the daemon. No prompt was sent.

**The test files that ran.** The logic files need no slot of the machine and ran first, the others in one run after them. That run failed two cases, whose stand-in shells had to change, and those two files were run again with the change.

- Logic, 23 files, all passed: `chain-command-run-end`, `claude-accounts-calls`, `claude-adapter-reads`, `claude-in-shell-reads`, `claude-logged-usage`, `claude-role-decisions`, `gate-environment`, `hooks-commands`, `hooks-files`, `pull-request-press`, `ready-setup-run`, `release-close-stays`, `release-proposal`, `turn-bounds`, `view-adoptions`, `citations`, `file-sizes`, `suite-environment-reads`, `reader-rows`, `fake-adapter`, `role-grants`, `launch-measurement` and `case-candidates`.
- Process, daemon and pty: `added-sentences`, `build-stages`, `case-candidates-new`, `chain-build`, `chain-command-setup`, `chain-command-stages`, `chain-no-request`, `chain-pull-request`, `chain-pull-request-merge`, `claude-accounts`, `claude-adapter`, `claude-conversations`, `claude-in-shell`, `claude-launch`, `claude-role-launch`, `claude-status-line`, `claude-streams`, `comment-stages`, `daemon-accounts`, `daemon-conversations`, `daemon-conversations-no-pane`, `daemon-creation-issues`, `daemon-files-starts`, `daemon-gate`, `daemon-inbox`, `daemon-open-pull-request`, `daemon-panes-claude`, `daemon-panes-setup`, `daemon-pull-request`, `daemon-release-close`, `daemon-release-milestones`, `daemon-release-number`, `daemon-release-proposal`, `daemon-resume`, `daemon-role-sessions`, `daemon-role-sessions-grants`, `daemon-shared-github`, `documents-check`, `file-sizes-notice`, `gate`, `hand-push`, `heavy-run-command`, `hooks`, `issue-done-reads`, `korean-receiver`, `layers`, `leftover-ends`, `login-shell`, `login-shell-pane`, `memory-printer`, `pane-chain`, `pull-request`, `ready-setup-run-pty`, `stand-ins`, `suite-environment` and `turn-bounds-path`.
- App: `approval-line`, `built-app-gh`, `daemon-files-app`, `daemon-restart`, `machine-dialog`, `role-bundle-app`, `run-folder-hold-app`, `setup-approval-window` and `terminal-basics`. The rest of the layer goes through the same stand-in shell of `apps/desktop/test/built-app.ts` and is the broad gate's.

`apps/desktop/test/gate.test.ts` held the two cases of `loginPath`. They stand in `apps/desktop/test/login-shell.test.ts` now, and the second gained the text `$PATH`. The cases of the lookup moved from the two files of the Claude adapter to `apps/desktop/test/claude-in-shell.test.ts` and `apps/desktop/test/claude-in-shell-reads.test.ts`.

**The mutants.** On what the logic files read, with `<cases>` for `sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/claude-in-shell-reads.test.ts test/hooks-commands.test.ts test/ready-setup-run.test.ts --bail 1'`:

```
agentic mutate apps/desktop/src/daemon/claude-in-shell.ts --tests "<cases>" --replace 'fish: { ask: `printf "\\n__owlery_definition=\\n"; functions claude; `' 'fish: { ask: ``' --replace '.replace(/^\^/, "")' '' --replace 'Number(markedLine(printed, "functions") ?? 0) > 0' 'false' --replace 'lines.length === 3 && command' 'command' --replace ' && !line.startsWith("#")' '' --replace 'if (cli === "claude") return "function";' '' --replace 'kind === "ksh" && cli' 'cli' --replace ' && !(path ?? "").split(":").includes(dirname(cli))' '' --replace '{ alias: unquoted(alias) }' '{ alias }' --replace 'return PLAIN.test(rest) ? join(home, rest) : undefined;' 'return join(home, rest);' --replace 'text.startsWith("/") && PLAIN.test(text)' 'text.startsWith("/")' --replace '|\$HOME)\/' ')\/' --replace 'return statSync(file).isFile();' 'return true;' --replace 'accessSync(file, constants.X_OK);' '' --replace 'shownAlias(held.alias)' 'held.alias' --replace 'masked.length > ALIAS_CHARS' 'false' --replace 'file === undefined ? "" :' 'true ? "" :' --replace 'if (held !== null && !aliased) {' 'if (false) {' --replace 'const cli = aliased ? file : answer;' 'const cli = answer;' --replace 'if (path === null) return' 'if (false) return' --replace 'if (!cli.startsWith("/")) return' 'if (false) return' --replace 'error?.signal ?' 'false ?' --replace 'words.length > SHELL_ERROR_CHARS' 'false' --replace 'end === "" ? "no error" :' 'false ? "no error" :' --replace 'names, aliased };' 'names, aliased: false };' --replace '.replace(/^(["'"'"'])([^"'"'"']*)\1$/, "$2")' '' --replace ' && /--description .?alias claude[ =]/.test(lines[0]!)' '' --replace 'if (typeof error?.code === "string") return `${refused}: ${error.message}`;' '' --replace '.replace(/\u001b\[[0-9;]*m/g, "")' ''
agentic mutate: 29 mutants, 29 red, 0 SURVIVED, 0 with no verdict (108.5s)
```

```
agentic mutate apps/desktop/src/daemon/hooks.ts --tests "<cases>" --replace 'cli === null ? "claude" : shellQuote(cli)' '"claude"' --replace 'told, memory, aliasedCli())' 'told, memory)' --replace '        ...opened.env,<line end>' '' --replace 'const start = inLoginShell(env, command);' 'const start = { command: env.SHELL || "/bin/zsh", args: ["-l", "-i", "-c", command], env: {} };' --replace '{ ...start.env, [PANE_VARIABLES.id]' '{ [PANE_VARIABLES.id]'
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (20.9s)
```

```
agentic mutate apps/desktop/src/daemon/ready-setup-run.ts --tests "<cases>" --replace '...start.env, ...portsEnv(ports)' '...portsEnv(ports)' --replace 'const start = inLoginShell(env, command);' 'const start = { command: env.SHELL || "/bin/zsh", args: ["-l", "-i", "-c", command], env: {} };'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (10.1s)
```

**The cases that start a process, seen red.** Each run takes the machine's turn, so the breaks of several units stood in the tree together, each written by hand and restored from a copy, and the assertion that failed told which break a case met. The first set: `fish` among the shells known as POSIX, tcsh and csh started with `-l`, the daemon's own environment in place of a pane's, the text `$PATH` taken as a path, the missing `PATH` not kept, no alias read, and every failure told as "claude was not found by the login shell". It held a break of the variable's removal, of `adapters/claude.ts`, `hooks.ts` and `main.ts` too, which others of the set hid.

```
node scripts/test-in-electron.mjs test/login-shell.test.ts test/claude-in-shell.test.ts test/login-shell-pane.test.ts test/claude-adapter.test.ts test/daemon-creation-issues.test.ts test/role-bundle-app.test.ts -t '#2099|asks the login shell for its path'
      Tests  17 failed | 69 skipped (86)
```

The second set held those that were hidden, and two more: the variable that carries the line left standing, a failed lookup kept, an alias's file named after it went, `main.ts` handing the panes no alias, a setup's pane started as before, `yash` not known as POSIX, and the shell asked at each read of the `PATH`. The five that passed are cases these breaks do not touch.

```
node scripts/test-in-electron.mjs test/login-shell.test.ts test/login-shell-pane.test.ts test/claude-adapter.test.ts test/role-bundle-app.test.ts -t '#2099|is handed as it stands|setup.s command of more than one line'
      Tests  7 failed | 5 passed | 39 skipped (51)
```

Cases that drive another program:

- `apps/desktop/test/login-shell-pane.test.ts` "starts claude from the PATH the shell's files set", "starts the file an alias names" and "runs a setup's command of more than one line": the read of what the pane's command wrote stands on that command having written it whole, shown reached by the wait for the file, which the command moves into place once it is written, at line 37.
- `apps/desktop/test/role-bundle-app.test.ts` "is what the built daemon launches a Claude Code pane on the Owl Chain with": the creation of the work item stands on the daemon's lookup having answered, shown reached by the wait for System default's conversations at line 252; the read of the pane's note stands on the stand-in shell having written it whole, shown reached by the wait for the file at line 255; the read of the limit stands on the daemon having taken the status line, shown reached by the wait for the accounts at line 271.
- `apps/desktop/test/daemon-files-app.test.ts` "opens a pane through the copy's node-pty that prints its line": the reads of the pane's note and of its printed line stand on the pane having written them, shown reached by the two waits of `openAndLaunch`; the read of the session's outcome stands on the session having ended, shown reached by the wait for its state there. Its stand-in shell alone changed its name.
- `apps/desktop/test/daemon-creation-issues.test.ts` "says that the login shell gave no PATH where it gave none": the ask stands on the daemon being ready, shown reached by the wait for `ready`; the read of the sentence stands on the daemon's answer, shown reached by the wait for the error of that request.
- `apps/desktop/test/daemon-panes-setup.test.ts` "runs the setup's command with the work item's block": the read stands on the pane having printed its line, shown reached by the wait for that output. Its stand-in shell alone changed its name.
- none in `apps/desktop/test/login-shell.test.ts`, `apps/desktop/test/claude-in-shell.test.ts`, `apps/desktop/test/claude-adapter.test.ts`: a shell or a session the case starts and whose end it waits for; `apps/desktop/test/claude-in-shell-reads.test.ts`, `apps/desktop/test/claude-adapter-reads.test.ts`, `apps/desktop/test/hooks-commands.test.ts`, `apps/desktop/test/ready-setup-run.test.ts`: units called with text; `apps/desktop/test/gate.test.ts`: cases that moved out; `apps/desktop/test/built-app-gh.test.ts`: a comment; `apps/desktop/test/built-app.ts`, `apps/desktop/test/daemon-panes-claude.test.ts`, `apps/desktop/test/daemon-resume-cases.ts`: the name of a stand-in shell; `apps/desktop/test/pane-first-start.test.ts`, `apps/desktop/test/pane-memory.test.ts`, `apps/desktop/test/role-session-cases.ts`: the lookup's name.
