# Review round 2: 1798314457-the-bounds-hold-the-file-they-name

```aicd
target: d416537286e9b20b5b8dbedfd560d41edf64ff8f, fixes 8aeb3373b4c90b530654a95f9208f433f4b1f2aa..d416537286e9b20b5b8dbedfd560d41edf64ff8f
```

The range holds a merge of the base, `d416537286`, which made no change of its own. What it brought in, #2102, was not reviewed, and nothing of this work contradicts it. Every probe ran on a home and a repository made for it in the round's scratch folder, written `<scratch>` below, with no network. No sign-in file, key or `.env` file of the machine was opened, and no session of the installed `claude` was started.

## Findings

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `apps/desktop/src/daemon/credential-places.ts:71` names `.local/share/gem/credentials`, and line 137 gives `gem/credentials` for `XDG_DATA_HOME`. A command under the launch's places was refused both files of RubyGems. The search of the finding's `evidence:` line prints the list, the test, both editions, the changelog, H1 and H2, each with the second file. The close went through the class tool by tool and says where it stops. Its list is a sample, as the module's head and `docs/architecture.md` say.

```aicd
confirms: round-1#2
```
What holds: `apps/desktop/src/daemon/credential-places.ts:129` gives `.zsh_history` and `.zsh_sessions` for `ZDOTDIR`. A real zsh whose `.zshenv` moves the folder answered the lookup with `ZDOTDIR` as well as `HISTFILE`. A command was then refused both places in the moved folder and read the `.zshrc` beside them.

What matched: whether the sweep stops a tool a build needs. None was found.

- `npm` 10.9.2, Yarn 1.22.22 and `pnpm` 10.33.0 each ran a script with npm's global file refused, and `uv` ran Python with its `credentials` folder refused. `docker context ls` printed the same with `.docker/contexts/tls` refused as with it open, and `.docker/contexts/meta` stays readable.
- pnpm's `rc` was the one to press. `pnpm config set` of pnpm 10.33.0 writes a setting such as `store-dir` there and a token to `~/.npmrc`, so the file seldom holds a login. With `rc` refused, `pnpm run` works and prints a warning, and `pnpm install --offline` ends with an error. It ended with an error also with `rc` readable as before the pass, because the store stands outside the folders a role's command writes, and on a home with no `rc`. So the refusal takes nothing that worked.
- `ZDOTDIR` set to the home gives the two places the list already names. `XDG_CONFIG_HOME` and `XDG_DATA_HOME` at their usual folders add pnpm's `auth.ini` and `rc` alone, and no folder a tool needs whole. A value of `~/`, `~/..` or `..` refuses neither the home nor a folder above it.

What matched: whether the names and places of the sweep are what the tools say. A sample was read on 2026-12-27: pnpm's page on authentication (`auth.ini`, the order `PNPM_CONFIG_HOME`, `XDG_CONFIG_HOME`, `Library/Preferences/pnpm`, and the `npmrcAuthFile` setting), the AWS pages on environment variables and on the login provider (`AWS_CLI_HISTORY_FILE`, `AWS_WEB_IDENTITY_TOKEN_FILE`, `AWS_LOGIN_CACHE_DIRECTORY`), uv's page on environment variables (`UV_CREDENTIALS_DIR`), Docker's page on protecting its socket (`DOCKER_CERT_PATH`, `.docker/key.pem`), the source of Python's requests (`_netrc`, whose refused read it passes over) and the source of Yarn's `Configuration.ts` (`YARN_RC_FILENAME` names a file, looked for in each folder above the project). Each agrees with the tree. The other added names were not opened again.

What matched: whether an example opens a way to a refused file. It does not. The command read the four names in the main checkout, and copied a package folder that holds `.env.example`. It was refused each of these: an example that is a link to the main checkout's `.env` or to `.npmrc`, whether the command made the link or found it; a new hard link and a clone of the refused file under an example's name; a folder link named `.env.example` to the main checkout or to `.ssh`; a `.env` inside a real folder named `.env.example`; and a move of the refused file onto an example's name. Of a folder so named it reads the names of what it holds and not the content.

What matched: whether a leading `~/` is read as the home, by the probe for `HISTFILE` and for both parts of a `KUBECONFIG`. `~other/` and a bare `~` give no place, as the documents say.

What matched: whether the changed sentences agree with the code: both editions of the rule in *Agent adapters*, which were compared with each other as well, the role's head, the changelog but for the two rows of `## Nits`, and in the frame *Scope* item 5, S5, S9, S12, H1, H2, H4, the `.env` row of `## Rule changes`, C6 and the S12 row of the judgments. That a copied link stays the same link was read at `apps/desktop/src/daemon/worktree-setup.ts:101` and `:209`.

What matched: whether the tests protect the change. The added places and names are held by the table of `apps/desktop/test/credential-places.test.ts` and by its case that reads both editions, the `~/` and `YARN_RC_FILENAME` by a case each, and the examples by the case of S9 and by the starts of a session in `apps/desktop/test/daemon-role-sessions.test.ts` and `apps/desktop/test/role-bundle-app.test.ts`.

Each line of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`:

- `gated`, `apps/desktop/test/role-session.test.ts` "runs the real CLI against a stand-in model": it stands, since it is the one case that holds the bound on the installed `claude`, and `gaps.md` rows 2, 3 and 4 give its runs to the orchestrator.
- `unasserted`, `apps/desktop/test/setup-approval-window.test.ts` "takes the approval back and gives it in the repository's settings": it stands, since each of its waits fails the case where the drawn text is another.

One subject: `apps/desktop/src/daemon/adapters/claude.ts` it holds the launch of Claude Code and the reading of what it prints, and the pass changed two of its comments.

One subject: `apps/desktop/src/daemon/daemon-role-sessions.ts` it holds the start, the bounds and the end of a role session, and the pass changed one of its comments.

One subject: `apps/desktop/test/role-session.test.ts` it holds the runs of a role session on the real CLI, and the pass changed its head comment.

Cases that drive another program:

- `apps/desktop/test/claude-role-launch.test.ts` "refuses a role's commands the sign-in files of Codex in the folder": each read of the arguments (254, 257) stands on the stand-in CLI having written them, shown reached by `run`, which ends at that program's exit (253, 256)
- `apps/desktop/test/claude-role-launch.test.ts` "refuses a role's commands what each name of the login shell gives": the read of the arguments (267) stands on the same writing, shown reached by `run` (266)
- `apps/desktop/test/daemon-role-sessions.test.ts` "gives each role's session the places its commands write": the read of what the adapter was given stands on the sessions started, shown reached by the wait for each start before it
- `apps/desktop/test/daemon-role-sessions.test.ts` "names what a name of the daemon's environment moves": the read of the places (318) stands on the session started, shown reached by the wait for its `finished` (317)
- `apps/desktop/test/role-bundle-app.test.ts`, the built daemon's round: the read of the arguments (176) stands on the session ended, shown reached by the wait for `finished` or `failed` before it
- `apps/desktop/test/role-session.test.ts` "runs the real CLI against a stand-in model", with `apps/desktop/test/role-session-credentials.ts`, which holds its stand-ins and its command: the command's read of the example stands on `plantCredentials`, which writes it before the session starts; what the command was told stands on the session ended, shown reached by `launched`
- none in `apps/desktop/test/credential-places.test.ts`, `apps/desktop/test/claude-roles.test.ts`: units called with values

## Nits

| What differs | Location |
|---|---|
| The entry on more login files says "Those are the logins for" and then names no AWS or Google Cloud login of boto, no Docker key or older Docker login, and no login of Codex's MCP servers, which the pass added to H1 | `agentory/threads/1798314457-the-bounds-hold-the-file-they-name/changelog.md:6` |
| The entry names pnpm among the logins that are refused, and the paragraph on what stays readable names Gradle's and Poetry's files and not pnpm's `config.yaml`, where a pnpm from version 11 on can keep a token. `docs/architecture.md` names it | `agentory/threads/1798314457-the-bounds-hold-the-file-they-name/changelog.md:14` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the installed `claude` holds the places, the `.env` patterns and the example files as the published sandbox library did in the probes | `gaps.md` rows 2, 3 and 4 | the orchestrator, by its runs on the real path |
| Whether the changed cases pass at the target | the test files the statement above names | the broad run |
| Poetry 2.1.4, and pnpm 11.29.1 and 12.30.1, which the close of finding 1 of round 1 says it ran with their files refused | `docs/architecture.md:150` | the orchestrator, from the fix pass's own run; this round had no pnpm of version 11 or 12 to run without a download, and did not run Poetry |

## Probes

| Command | Result |
|---|---|
| `node test_tmp_round2.mjs`, in `<scratch>`: the build's own `envReads`, `credentialPlaces`, `movedPlaces` and `commandReads`, bundled at the target, under `@anthropic-ai/sandbox-runtime` 0.0.84 | Read: the four examples of the main checkout, `.zshrc` of the moved folder, `.codex/config.toml`, `.docker/contexts/meta`, `.postgresql/root.crt`, and the copy of a package that holds `.env.example`. Refused: the main checkout's `.env`; its `.env.local.example`; each link, hard link, clone, folder link and move under an example's name; both files of RubyGems; both histories of the moved folder; the paths that opened with `~/`; the file `YARN_RC_FILENAME` named; Codex's `.credentials.json`; Docker's `contexts/tls`; and PostgreSQL's key |
| `node test_tmp_lookup.mjs`, in `<scratch>`: `/bin/zsh -l -i -c` with the names of `CREDENTIAL_NAMES`, on a home whose `.zshenv` moves `ZDOTDIR` | It gave `HISTFILE` and `ZDOTDIR` |
| `node test_tmp_tools.mjs`, in `<scratch>`: installed tools with the added files refused | `npm run`, `yarn run`, `pnpm run`, `pnpm install --offline` with no dependency, `docker context ls` and `uv run` each ended with 0. `pnpm store path` gave the store `rc` names only where `rc` was readable |
| `node test_tmp_store.mjs` and `node test_tmp_store2.mjs`, in `<scratch>`: pnpm 10.33.0 with a dependency installed from the store `rc` names, then as a role's command | `pnpm run` ended with 0. `pnpm install --offline` ended with an error with `rc` refused, with `rc` readable, and on a home with no `rc` |
| `git grep -n -e 'gem/credentials' -e 'RubyGems' -- apps docs agentory/threads/1798314457-the-bounds-hold-the-file-they-name` and `git grep -n -e 'ZDOTDIR' -e 'zsh_sessions' -- apps docs` | Each statement of the fact holds the fix. `frame/grounding.md` F7 and a command that `trail/phases/phase-2.md` quotes stand as they were written |
