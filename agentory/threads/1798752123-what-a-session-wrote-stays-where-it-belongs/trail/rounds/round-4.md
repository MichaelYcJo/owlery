# Review round 4: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: 6760031d4, fixes 7dd91425d..6760031d4
```

The round verifies the fix pass of round 3 and the merge of the base at `d7b29de45`. `<clone>` is a clone of the branch at the target. `<scratch>` is this round's scratch folder, and a file `test_tmp_*` is a probe that stands there alone. No probe used a person's login, and none started a session on a model.

## Findings

None.

## Confirmations

```aicd
confirms: round-3#1
```
What holds: the condition is the signature of the program's file, and nothing a program holds or answers stands in for it. At the signature the app ships with, and over Claude Code 2.1.358, a shell that becomes it, a shell that starts it as a child and a Node script that starts it as npm's own wrapper does each gave that file. The Node script of round 3 that puts an argument between Owlery's was refused, and so were a signed copy in the worktree and a link to it. A missing list of processes refuses too, and ends the look's group. With the check of the signature taken out, three cases fail.

```aicd
confirms: round-3#2
```
What holds: the adapter drops the login shell's answer at each refusal, and the next start of the same adapter asks again. The case that holds it fails without the line. A second session that starts meanwhile loses nothing but the kept answer.

```aicd
confirms: round-3#3
```
What holds: the changelog and both editions of `docs/architecture.md` say what a script beside Claude Code does not bring, and which process outlives the look. Both editions say the same of the condition.

```aicd
confirms: round-3#4
```
What holds: the stand-in `apart` no longer answers by itself. The program behind it does, and the refusal stands on the shell's signature, so no order of two processes decides the case.

What matched, whether a file of a worktree still decides anything:

- **The program.** Its file is outside every linked worktree by each folder on the way, and signed. A swap between the look and the start needs a write outside the worktree, which no session has.
- **An argument.** One that names a file of the main checkout is that file on both sides of Owlery's, also after `=`, and one that leads into a linked worktree refuses the session, through a link too. Two slashes, a slash at the end, `..`, a text of 3,000 letters that opens with a slash, and several names in one argument neither refuse nor fail. A word that is also the name of a file in the main checkout becomes that file: `--model opus` in a repository that holds a file `opus` did. It takes such a script and such a file, and the session then says that the model is none.
- **The environment.** Claude Code 2.1.358 has no entitlement to take `DYLD_*`, so macOS drops them. A `.env` and a `bunfig.toml` in the folder changed nothing in 2.1.329 and in 2.1.358. A relative `--preload` in `BUN_OPTIONS` ran the folder's script in 2.1.329 and in neither 2.1.341 nor 2.1.358. It takes a person's own script that sets it relatively, and `gaps.md` says so.

What matched, whom the condition locks out: macOS names the program in npm's packages of 2.1.329 for both kinds of Mac as Claude Code's own, and the files the installer put down. npm's package of 2.1.329, the oldest version Owlery takes, brings that program, and a wrapper that starts it is followed to it. What is left out is a Claude Code that runs on Node, a copy somebody signed anew, and a program that is none. The sentence names the file macOS did not know and the way on, and the next session takes that way with no restart.

What matched, `OWLERY_CLAUDE_SIGNATURE`: it opens nothing that stands closed without it. Whoever sets a variable of the daemon's start can set `SHELL` there, which names the program the daemon starts for `PATH` and for `claude`, outside every sandbox. That is the environment the app was started with. By the launch's sandbox, a role session's command writes none of the person's start files and starts nothing outside the sandbox, and the daemon takes the variable away before it starts anything. No rule of `docs/` forbids such a variable: the daemon reads `OWLERY_MACHINE` and `OWLERY_NOTIFIER` at the same place. It can also be held to the suite's build, which was tried and is the orchestrator's choice:

- `build.mjs` gives the daemon's script one more constant, `OWLERY_SUITE: JSON.stringify(process.argv[3] === "--suite")`.
- `test/run-app.ts#buildCommand` adds `--suite` after the folder.
- `daemon/main.ts` reads `const signature = OWLERY_SUITE ? takeSignature(process.env) : undefined`, with the constant declared beside `OWLERY_VERSION`.

Both builds passed. In the one without the word, the shipped one, the script's line reads `false ? takeSignature(process.env) : void 0`.

What matched: a check by `codesign` that gave no answer is asked again, and there is room in its 5 seconds: 0.36 s over a file never read before, and 0.53 s for twelve at once, beside other runs.

What matched: `role-stand-in.ts` answers a look before it asks for its folder, so a look from the main checkout is answered and the session ran. Without the suite's signature the same stand-in was refused, which names `/bin/bash`.

What matched: `-ef` leaves out Owlery's folder with a slash at its end and through a link, where round 3 saw the script start itself without end.

What matched: the merge of the base had one conflict, in the head of `role-stand-in.ts`, and both texts stand whole.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed four lines.

- `gated`, `role-session-git.test.ts:32`: it stands. It starts the person's Claude Code and reads their shell's start files, so no run of the suite can hold it, and `pnpm run role:git` runs it.
- `gated`, `role-session.test.ts:635`: it stands. The change adds the stand-in's signature to it alone, and it is the run `role:run:proofer`.
- `paired`, `daemon-accounts.test.ts:443` and `daemon-role-sessions.test.ts:550`: both stand, as round 3 says: two callers and two sentences.
- `unreached`, `claude-look-cases.ts:10` `Started`: it stands, as round 3 says.

Cases that drive another program:

- `apps/desktop/test/claude-program.test.ts` "is the main checkout's file where a shim names it": its reads of the notes stand on the session ended, shown reached by the wait for its `exit` at line 85
- `apps/desktop/test/claude-program.test.ts` "does not start where no one program could be read": the answer of the second program stands on the first one started, shown reached by the stand-in's wait for the first one's note; the answer of `apart` stands on its program started, shown reached by that program's own answer
- `apps/desktop/test/claude-program.test.ts` "does not start where a script that no shell runs" and "does not start where macOS gives no list": the read that the program runs no more stands on the look's last kill, shown reached by the waits at lines 211 and 220
- `apps/desktop/test/claude-program.test.ts` "asks the login shell again after a refusal": its read of the notes stands on the second session ended, shown reached by the wait at line 85
- `apps/desktop/test/role-session-git.test.ts` "is Owlery's own": the read of what the model was sent stands on the session ended, shown reached by the wait at line 46
- none in `apps/desktop/test/session-path.test.ts`: a script the case runs to its end; `apps/desktop/test/claude-role-launch.test.ts`, `apps/desktop/test/daemon-role-sessions.test.ts`, `apps/desktop/test/daemon-files-app.test.ts`, `apps/desktop/test/role-bundle-app.test.ts`, `apps/desktop/test/role-session.test.ts`, `apps/desktop/test/role-session-resume.test.ts`, `apps/desktop/test/built-app.ts`: the signature a stand-in is taken by; `apps/desktop/test/claude-look-cases.ts`, `apps/desktop/test/role-stand-in.ts`: a stand-in's text

One subject: `apps/desktop/src/daemon/adapters/claude.ts` the change adds the calls of the look and of the names to the start, whose logic stands in modules of their own, and the file still holds the adapter alone.

One subject: `apps/desktop/test/built-app.ts` the change adds one import to it, and it still holds one subject, the built app a case starts.

One subject: `apps/desktop/test/git-programs.test.ts` the change adds two lines to it, and it still holds one subject, the programs a configuration names.

One subject: `apps/desktop/test/role-session.test.ts` the change adds two lines to it, and it still holds the runs of a role session.

One subject: `apps/desktop/test/screenshots-app.ts` the change adds two lines to it, and it still holds one subject, the scene the screenshot run starts the app on.

## Nits

| What differs | Location |
|---|---|
| S49 gives the way on as "an alias named `claude`". The sentence a person reads names a file or a link in a folder of `PATH`, as `phase-2.md` says it does until #2099 merges. An alias is read by neither today | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/design.md` *User scenarios & acceptance*, S49 |
| The limit says the signature of npm's 2.1.329 was "read for a Mac with Apple's own processor". The package for Intel Macs has it too, by the same `codesign` | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not done* |
| The limits do not name two effects of a script's arguments: one that leads into a linked worktree, as `--plugin-dir` of a folder the person keeps in one, refuses each session and names the path, and a word that is the name of a file in the main checkout becomes that file's path | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not done* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The run on the real path, `gaps.md` row 2, which the orchestrator takes beside this round | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not verified* | the orchestrator |
| `pnpm run role:git` was read and not run, since it is one of that run's commands | `apps/desktop/test/role-session-git.test.ts` | the orchestrator |
| The whole suite, and the built-app files whose daemon is given the suite's signature, are `unverified`, as `gaps.md` labels them | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not verified* | the orchestrator, by the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_r4.test.ts` in `<clone>/apps/desktop`, the case "the shipped condition over the real file" | as *Confirmations* states; each look at Claude Code took 0.2 to 0.6 s, and 4.1 s where the file was a new copy |
| The same, the case "arguments" | as *Confirmations* states |
| The same, the case "the built app's stand-in", with and without the suite's signature | it ran and exited 0; refused |
| `/usr/bin/codesign --verify` with the requirement of `OWN_SIGNATURE` over the program of `@anthropic-ai/claude-code-darwin-arm64` and `-darwin-x64`, both 2.1.329 | exit 0 for both |
| `codesign -d --entitlements` over 2.1.358 | no `allow-dyld-environment-variables` |
| Claude Code 2.1.329, 2.1.341 and 2.1.358 with `BUN_OPTIONS`, and 2.1.329 and 2.1.358 in a folder with a `.env`, or started beside a `bunfig.toml` | the preload ran in 2.1.329 alone; the other two files changed nothing |
| The handshake of 2.1.358 with no network | 0.1 s with no login, and 18.8 s with an API key in the environment, which is within the look's 30 seconds. With the model's address at a gateway that answers and every other address refused, 0.1 s, so the wait meets only a session that could not reach its model |
| Three breaks: the signature not asked, the arguments after Owlery's left as they are, the login shell not asked again | `test/claude-program.test.ts` failed 3, 1 and 1 cases |
| `node build.mjs` with and without the three lines above | exit 0 each; the constant's branch as stated |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, `node scripts/file-sizes-notice.mjs --grew origin/release/next` | four lines; the five files of the `One subject:` lines |
