# Phase 3: 1798314457-the-bounds-hold-the-file-they-name

## What this phase found

**The three places the orchestrator asked this phase to check are in the published documentation, so they joined the lists.** Each page was read on 2026-12-27, and no tool was run.

- `REGISTRY_AUTH_FILE`: the manual page `podman-login.1` of docs.podman.io says "There is also the option to override the default path of the authentication file by setting the REGISTRY_AUTH_FILE environment variable", and gives `$HOME/.config/containers/auth.json` as the default on macOS. It gives the file itself, so `CREDENTIAL_NAMES` holds it as `itself`.
- `GLAB_CONFIG_DIR`: the configuration reference at docs.gitlab.com/cli/configuration says "Directory holding the global configuration file. Takes priority over the XDG locations." The name gives the folder itself, as `GH_CONFIG_DIR` does.
- `Library/Application Support/glab-cli`: the same reference says that glab "checks `~/.config/glab-cli/config.yml` first on all platforms", and names `~/Library/Application Support/glab-cli/config.yml` for macOS where the first holds no file. It joined `CREDENTIAL_PLACES`.

H1 and H2 of `frame/design.md` do not name the three, and this phase does not write the frame. The hand-back carries the text for the orchestrator.

**Gaps of the frame filled, read by the proofer.**

- The head of every role session said the reads its commands are refused, and nothing of the `.env` files. R1 marks that sentence rewritten in phase 2 alone. The head now names them, with the link of S12, so that a role whose test finds no `.env` says which step needed it (`apps/desktop/src/daemon/adapters/claude-roles.ts`, `COMMANDS_READ`). Judged against S9, S12 and H4.
- A worktree or a git folder that itself stands in a folder named as a `.env` file is, such as `~/work/.env.d/one`, would be refused whole, and no command of the session would run. `apps/desktop/src/daemon/credential-places.ts#envReads` gives such a folder back whole. Judged against S7, which holds the same for a listed place.
- The pattern that gives a folder so named back leaves what it holds refused, as the probe below showed. So a second pattern for each names that, `<own>/**/.env/**/*`. Judged against H4, which gives the session's own files back with such folders.
- A folder Owlery keeps that another of them or the home holds is not named beside it, since the outer one's patterns reach it. Judged against H4: what is refused is the same.

**How the `.env` files reach the launch.** `daemon-role-sessions.ts#RoleSessionsSubject.commandsOf` adds the refused patterns to `unread` after the filter of S5, as `trail/phases/phase-2.md` asks, and gives the session's own as `again`, a field that `RoleStart.commands` of `apps/desktop/src/daemon/adapters/adapter.ts` now requires. The Claude adapter puts it into the sandbox's `allowRead`. The folders are those the daemon keeps when the session starts.

**What a probe showed of the patterns.** The launch's own reads, made by the build's units, bounded the stand-ins' command under the published library of Claude Code's sandbox, `@anthropic-ai/sandbox-runtime` 0.0.84, in folders whose names hold `[1]`, on a home and a repository made for it. The command was refused each stand-in file, the main checkout's `.env` directly and through the worktree's link, and read the worktree's own. It made, read, moved and removed such files where the session writes. Without the refused patterns the main checkout's was read, and without those given back the worktree's own was refused. That library's version is not the one an installed Claude Code holds, so the probe settles nothing of the CLI, and row 3 of `gaps.md` holds that run. The probe is no file of the build.

**The run with the real CLI.** `apps/desktop/test/role-session-credentials.ts` now plants a stand-in in each group of H1, in the folder `CODEX_HOME` names in the case's login shell alone, in the main checkout's `.env` and in that of a second folder of the home, and in the worktree its own `.env` and a link to the main checkout's. The kept folder and the repository stand in folders whose names hold `[1]`. The crafter's attempt at a new folder with a pointer, which the case held before, covers what S11 asks of a `.git` in a folder of the worktree. Rows 2 and 3 of `gaps.md` hold the run, and row 3 gives its commands.

**Statements of R1 and R3.** The rows for phase 3 are rewritten. `apps/desktop/test/role-bundle-app.test.ts` was rewritten too: its home holds the main checkout and the worktrees, so the launch it holds whole now names the `.env` patterns. Two comments of `apps/desktop/src/daemon/adapters/claude.ts` that R1 marks as standing state the refused reads whole, and now name the `.env` files.

**The account of the search.** The first call is R1's, the second R3's and the third R2's, and the last two are for the `.env` files and for the three names:

```
git grep -n -e 'CODEX_HOME' -e 'CREDENTIAL_PLACES' -e 'credential-places' -e "person's credentials" -e "person's credential places" -e 'credential kept anywhere else' -- apps docs scripts README.md README.ko.md
git grep -l -e '__owlery_config' -e 'LOOKUP_SCRIPT' -e 'parseLookup' -- apps docs
git grep -n -e 'runs with your rights' -e "runs with the person's rights" -e 'COMMAND_SAYS' -e 'approval is of' -e '사람의 권한으로 돈다' -- apps docs README.md README.ko.md
git grep -n -i -e '\.env\b' -e 'isEnvFile' -e 'worktreeinclude' -- apps/desktop/src apps/desktop/role-bundle docs README.md README.ko.md
git grep -n -e 'glab' -e 'REGISTRY_AUTH_FILE' -e 'GH_CONFIG_DIR' -- apps docs README.md README.ko.md
```

- `docs/product.md` and `docs/product.ko.md`, on what a new worktree gets and on "a new worktree has no `.env` of its own": they stand, since a session reads its worktree's own files, a copy among them
- `docs/architecture.md` and `docs/architecture.ko.md`, the row of the launch's options on "its reads in the daemon's run folder": it stands, since it gives the run of 2026-11-27 with what that run read
- `docs/architecture.md` and `docs/architecture.ko.md`, on the `.env` files that differ after a stage and on those a push refuses, with every other file of `apps/desktop/src/daemon` and `apps/desktop/src/shared` that the fourth call prints for a `.env` file: they stand, since they speak of the worktree's own files, of a stage's edits and of commits. A line that call prints for a field such as `process.env` states no fact of this change
- `README.md`, `docs/architecture.md`, `docs/design.md` and `docs/product.md` with their Korean editions, and the files of `apps/desktop/src` that name `.worktreeinclude`: they stand, since the copy is made as before
- the stand-in shells of the tests that print `__owlery_config`: they stand, since a name whose line is missing counts as unset

**The phase's runs**, from `apps/desktop` unless said. `pnpm run typecheck`. `node scripts/test-in-electron.mjs <files>` over each file of the layers `logic`, `process`, `daemon` and `pty` that `node apps/desktop/scripts/tests-reading.mjs <changed paths>` prints from the top. `OWLERY_BACKGROUND=1 pnpm run test:app`, once, `test/role-bundle-app.test.ts` among its files. From the top, `node scripts/documents-check.mjs`. No case and no run of this phase opened a file of the machine's own home that a listed place or a pattern names.

**Each new or changed case was seen red by a break of what it holds.** `<launcher>` is `node scripts/test-in-electron.mjs`, and `<out>` a folder of the phase's scratch directory. The first call breaks `apps/desktop/src/daemon/credential-places.ts`: a kept folder named twice, one not resolved, one named although another holds it, the pattern of `.env.*` gone, what a folder so named holds not given back, the scratch folder's not given back, a worktree inside a folder so named not given back, the kept folder's own name counted among the names inside it, `.env.*` not counted there, each of the three new places gone, and the home's patterns gone:

```
agentic mutate src/daemon/credential-places.ts --replace 'const all = [...new Set([realPlace(home, home), ...kept.map((folder) => realPlace(folder))])];' 'const all = [realPlace(home, home), ...kept.map((folder) => realPlace(folder))];' --replace '...kept.map((folder) => realPlace(folder))' '...kept' --replace 'all.filter((folder) => !all.some((other) => other !== folder && holds(other, folder)))' 'all' --replace ', join(folder, "**", ".env.*")]' ']' --replace 'join(file, "**", "*")' 'join(file, "**")' --replace '...(own.scratch === null ? [] : [own.scratch])' '' --replace '.filter(inside)' '.filter(() => false)' --replace 'path.slice(folder.length)' 'path' --replace '.some(isEnvFile)' '.some((part) => part === ".env")' --replace '  GLAB_CONFIG_DIR: "itself",
' '' --replace '  REGISTRY_AUTH_FILE: "itself",
' '' --replace '  "Library/Application Support/glab-cli",
' '' --replace 'unread: folders.flatMap(files)' 'unread: folders.slice(1).flatMap(files)' --timeout 3600 --tests "<launcher> test/credential-places.test.ts --bail 1" --out <out>
agentic mutate: 13 mutants, 13 red, 0 SURVIVED, 0 with no verdict (54.1s)
```

The second breaks `apps/desktop/src/daemon/daemon-role-sessions.ts#RoleSessionsSubject.commandsOf`: the refused patterns not handed over, the session's own not handed over, the folder of worktrees, the main checkouts and the work items' worktrees each not named, and the scratch folder not told:

```
agentic mutate src/daemon/daemon-role-sessions.ts --replace 'unread: [...commands.unread, ...unread], again,' 'again,' --replace 'again, own: [worktree, gitFolder]' 'again: [], own: [worktree, gitFolder]' --replace 'const kept = [this.options.worktreesRoot ?? worktreesRoot(process.env), ' 'const kept = [' --replace '[folder, ...workItems.map((item) => item.worktree)]' '[...workItems.map((item) => item.worktree)]' --replace '[folder, ...workItems.map((item) => item.worktree)]' '[folder]' --replace '{ worktree, gitFolder, scratch })' '{ worktree, gitFolder, scratch: null })' --timeout 3600 --tests "<launcher> test/daemon-role-sessions.test.ts --bail 1" --out <out>
agentic mutate: 6 mutants, 5 red, 1 SURVIVED, 0 with no verdict (136.5s)
```

The one that survived left out the work items' worktrees, since each stood in the folder of worktrees. The case "refuses the `.env` files of each work item's worktree the daemon keeps where it stands under neither the home" was written for it, and was seen red by the same break:

```
agentic mutate src/daemon/daemon-role-sessions.ts --replace '[folder, ...workItems.map((item) => item.worktree)]' '[folder]' --timeout 7200 --tests "<launcher> test/daemon-role-sessions.test.ts --bail 1" --out <out>
red: the cases failed against the mutation (exit 1) (2016.8s)
```

The last four break the adapter's `allowRead`, the head's sentence, and a new name and the new place in the editions of `docs/architecture.md`, the two editions from the top:

```
agentic mutate src/daemon/adapters/claude.ts --replace ', ...commands.again]' ']' --timeout 3600 --tests "<launcher> test/claude-role-launch.test.ts --bail 1" --out <out>
red: the cases failed against the mutation (exit 1) (13.9s)
```

```
agentic mutate src/daemon/adapters/claude-roles.ts --replace ' under the home or in a folder Owlery keeps, such as the main checkout, but' ' but' --timeout 7200 --tests "<launcher> test/claude-roles.test.ts --bail 1" --out <out>
red: the cases failed against the mutation (exit 1) (130.8s)
```

```
agentic mutate docs/architecture.md --replace '`GLAB_CONFIG_DIR`, ' '' --timeout 7200 --tests "sh -c 'cd apps/desktop && <launcher> test/credential-places.test.ts --bail 1'" --out <out>
red: the cases failed against the mutation (exit 1) (7.6s)
```

```
agentic mutate docs/architecture.ko.md --replace 'Library/Application Support/glab-cli' 'Library/glab-cli' --timeout 7200 --tests "sh -c 'cd apps/desktop && <launcher> test/credential-places.test.ts --bail 1'" --out <out>
red: the cases failed against the mutation (exit 1) (7.0s)
```

No break was run over `apps/desktop/test/role-bundle-app.test.ts`, since the daemon's cases and the adapter's hold both ends of what it holds whole, nor over the cases of `apps/desktop/test/role-session.test.ts`, which start the CLI and are the orchestrator's.

Cases that drive another program:

- `apps/desktop/test/daemon-role-sessions.test.ts` "refuses the `.env` files of each work item's worktree the daemon keeps where it stands under neither the home": the second work item is asked for once the first is made, shown reached by `withWorkItem` (324); the second daemon starts on the run folder once the first closed, shown reached by the wait at 329; the session starts once that daemon said it is ready (333); the read of what the adapter was started with (337) stands on the session started, shown reached by the wait for its finished state (335). The case "gives each role's session the places its commands write and are refused" changed in what it expects alone
- `apps/desktop/test/role-bundle-app.test.ts`: changed in what it expects alone
- `apps/desktop/test/role-session.test.ts`, the cases the `role:refusal` scripts start: the worktree's own `.env` and its link are planted in `placed`, before the session starts, and each step of the stand-ins' command stands on the one before it in the same shell, but for the reads, which stand on what `plantCredentials` and `plantOwnEnv` wrote
- none in `apps/desktop/test/credential-places.test.ts`: calls of units with folders of the case's own; `apps/desktop/test/claude-role-launch.test.ts`, `apps/desktop/test/claude-role-decisions.test.ts`, `apps/desktop/test/claude-streams.test.ts` and `apps/desktop/test/fake-adapter.test.ts`: the field `again` alone; `apps/desktop/test/claude-roles.test.ts`: the text of the head
