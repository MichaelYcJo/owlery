# Phase 2: 1798314457-the-bounds-hold-the-file-they-name

## What this phase found

**What phase 3 stands on.** `apps/desktop/src/daemon/credential-places.ts` exports `CREDENTIAL_NAMES`, the table of the names of H2 with what each gives, and `movedPlaces(home, env)`, the places those names give for the values in `env`. `credentialPlaces(home, env)` gives the list and what the daemon's environment moves, and `daemon-role-sessions.ts` calls it as before. `apps/desktop/src/daemon/adapters/claude.ts#parseLookup` gives the shell's values as `names`, and the adapter's `start` adds `movedPlaces(home, names)` to the refused reads before `claude-login-places.ts#commandReads`, which names each place once and gives back a worktree or a git folder that a place holds. A stand-in shell sets a name by printing `__owlery_env_<NAME>=<value>` on a line of its own. The names' values are filtered as S5 has it in `placesOf` of the same module, so a pattern of H4 has to be added after it and not through it.

**Gap filled, read by the proofer.** S5 leaves out a value under `/dev` for the names alone, and H1 adds the shells' histories to the list. A person who keeps no history links `~/.zsh_history` to `/dev/null`, and the list names a link where it leads, so the launch would have refused `/dev/null` to every command, which `frame/plan.md` C3 says stops them. The filter of S5 therefore holds for the places of the list as well, and both editions of `docs/architecture.md` say so for both. Judged against S5 and C3.

**Choices from the `left to the build` rows.**

- How the places reach the adapter's answer, and the shape of the table: as the first paragraph says. A name gives `itself`, `each` or a list of paths under its value.
- The head's sentence on Yarn names the two variables and what each is set to, and says that such a call reads no `.yarnrc.yml` of the project (`apps/desktop/src/daemon/adapters/claude-roles.ts`, `COMMANDS_READ`). The documents say it with the version and the way it was run.
- Two further places stated a fact of R1 or R3 and were rewritten: the comment of `RoleAdapter.start` in `apps/desktop/src/daemon/adapters/adapter.ts`, on what the adapter adds to the refused reads, and the comment of `launchOf` in `apps/desktop/src/daemon/adapters/claude.ts`.

**Statements of R1 and R3.** `apps/desktop/test/role-bundle-app.test.ts` stands: the built daemon it starts is given an environment of its own, which holds no name of H2 whatever the run's holds. The rows for phase 3 are left as they stand. The documents' sentence on what stays readable names no `.env` file, which phase 3 adds.

**The run with the real CLI.** Row 2 of `gaps.md` holds it for the places of H1 and H2. The same run holds phase 3's places, so phase 3 leaves that row and opens one for the `.env` files alone.

**The phase's runs**, from `apps/desktop` unless said. `pnpm run typecheck`. `node scripts/test-in-electron.mjs <files>` over each file of the layers `logic`, `process`, `daemon` and `pty` that `node apps/desktop/scripts/tests-reading.mjs <changed paths>` prints from the top. `OWLERY_BACKGROUND=1 pnpm run test:app`, once, `test/role-bundle-app.test.ts` among its files, since `docs/testing.md` *The runs of a work item* has a phase that changes what the built app is built from run it. From the top, `node scripts/documents-check.mjs`. The run on the real path is the case of `apps/desktop/test/claude-role-launch.test.ts` that opens "refuses a role's commands the sign-in file of Codex", which starts the adapter with `/bin/zsh` on a home of its own whose `.zshrc` alone sets `CODEX_HOME`. No case and no run of this phase opened a file of the machine's own home.

**Each new or changed case was seen red by a break of what it holds.** `<launcher>` is `node scripts/test-in-electron.mjs`, and `<out>` a folder of the phase's scratch directory. The first two calls break `apps/desktop/src/daemon/credential-places.ts`: a place gone from the list, a name that gives another path, `KUBECONFIG` read as one path, a path gone from `CARGO_HOME`, the filter of `/dev`, the filter of the home, the filter of a path that is not absolute, the root as a folder above the home, a place named twice, a place not resolved, the names gone from the daemon's side, and the list without the filter:

```
agentic mutate src/daemon/credential-places.ts --replace '  ".pgpass",
' '' --replace 'HISTFILE: "itself"' 'HISTFILE: ["history"]' --replace 'value.split(delimiter)' '[value]' --replace '["credentials.toml", "credentials"]' '["credentials.toml"]' --replace '!holds("/dev", place) && ' '' --replace ' && !holds(place, whole)' '' --replace 'given.filter((path) => isAbsolute(path))' 'given' --replace 'place === sep ? sep : ' '' --replace '[...new Set([...placesOf(CREDENTIAL_PLACES.map((place) => join(home, place)), home), ...movedPlaces(home, env)])]' '[...placesOf(CREDENTIAL_PLACES.map((place) => join(home, place)), home), ...movedPlaces(home, env)]' --replace 'paths.map((path) => realPlace(path, home))' '[...paths]' --replace ', ...movedPlaces(home, env)' '' --timeout 3600 --tests "<launcher> test/credential-places.test.ts --bail 1" --out <out>
agentic mutate: 11 mutants, 11 red, 0 SURVIVED, 0 with no verdict (37.0s)
```

```
agentic mutate src/daemon/credential-places.ts --replace 'placesOf(CREDENTIAL_PLACES.map((place) => join(home, place)), home)' 'CREDENTIAL_PLACES.map((place) => realPlace(join(home, place), home))' --timeout 3600 --tests "<launcher> test/credential-places.test.ts" --out <out>
red: the cases failed against the mutation (exit 1) (4.9s)
```

The next breaks `apps/desktop/src/daemon/adapters/claude.ts`: the names' places not added at the start, no line printed for a name, a name read only where the shell exports it, and an empty value kept:

```
agentic mutate src/daemon/adapters/claude.ts --replace 'denyRead: [...made.sandbox.denyRead, ...movedPlaces(home, names)]' 'denyRead: made.sandbox.denyRead' --replace '`printf '"'"'__owlery_env_%s=%s\\n'"'"' ${' '`: ${' --replace '`${name} "\${${name}:-}"`' '`${name} "\$(printenv ${name})"`' --replace '.filter(([, value]) => value !== "")' '' --timeout 3600 --tests "<launcher> test/claude-role-launch.test.ts test/claude-adapter.test.ts test/claude-adapter-reads.test.ts" --out <out>
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (60.1s)
```

The last four break the head's sentence on Yarn, the daemon's environment in `apps/desktop/src/daemon/daemon-role-sessions.ts#commandsOf`, and a name and a place of each edition of `docs/architecture.md`, the two editions from the top:

```
agentic mutate src/daemon/adapters/claude-roles.ts --replace " Yarn from version 2 on runs none while" " Yarn from version 3 on runs none while" --timeout 3600 --tests "<launcher> test/claude-roles.test.ts --bail 1" --out <out>
red: the cases failed against the mutation (exit 1) (4.0s)
```

```
agentic mutate src/daemon/daemon-role-sessions.ts --replace 'homeOf(process.env), process.env)' 'homeOf(process.env), {})' --timeout 3600 --tests "<launcher> test/daemon-role-sessions.test.ts -t 'names what a name of the daemon'" --out <out>
red: the cases failed against the mutation (exit 1) (9.1s)
```

```
agentic mutate docs/architecture.md --replace '`PGPASSFILE` and ' '' --replace '`.gem/credentials`, ' '' --timeout 3600 --tests "sh -c 'cd apps/desktop && <launcher> test/credential-places.test.ts --bail 1'" --out <out>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.4s)
```

```
agentic mutate docs/architecture.ko.md --replace '`PGPASSFILE`, ' '' --replace '`fish/fish_history`' '`fish_history`' --timeout 3600 --tests "sh -c 'cd apps/desktop && <launcher> test/credential-places.test.ts --bail 1'" --out <out>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.4s)
```

Cases that drive another program:

- `apps/desktop/test/claude-role-launch.test.ts` "refuses a role's commands the sign-in file of Codex in the folder that `CODEX_HOME` names" and "refuses a role's commands what each name of the login shell gives": each read of the arguments the stand-in CLI was given (252, 255, 265) stands on that CLI having written them, which it does before it prints its first line, shown reached by `run`, which waits for the run's exit (251, 254, 264); the real zsh's answer is waited for by the adapter's own start, with `STATE_MS` as its bound (250); the second `.zshrc` (253) is written once the first run has exited
- `apps/desktop/test/claude-role-launch.test.ts` "refuses the commands of a session under an account the config folder the person's login shell names": the read of the arguments (239) stands on the same writing, shown reached by the `run` before it (238)
- `apps/desktop/test/claude-adapter.test.ts` "the script it runs prints the three and each name that moves a place": each read of what `/bin/sh` printed (33, 35, 40, 42) stands on the shell's end, shown reached by `execFileSync`, which returns at it
- `apps/desktop/test/daemon-role-sessions.test.ts` "names what a name of the daemon's environment moves": the read of what the adapter was started with (311) stands on the session started, shown reached by the wait for its finished state (310); the other cases of the file changed in the names their hook clears alone
- none in `apps/desktop/test/credential-places.test.ts`, `apps/desktop/test/claude-adapter-reads.test.ts`: calls of units with values and folders of the case's own; `apps/desktop/test/claude-roles.test.ts`: the text of the head
