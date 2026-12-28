# Review round 1: 1798314457-the-bounds-hold-the-file-they-name

```aicd
target: 8aeb3373b4c90b530654a95f9208f433f4b1f2aa against release/next
```

The base is `afc6901ca97b424bd8bc26fa0ff4b9d5bcb0baa8`. Every probe ran on a home and repositories made for it in the round's scratch folder, written `<scratch>` below. No sign-in file, key or `.env` file of the machine was opened, and no session of the installed `claude` was started.

## Findings

### 1. The login of RubyGems stays readable on a machine that has no `~/.gem/credentials`, while the changelog and the documents say it is refused

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/credential-places.ts:57`, `apps/desktop/src/daemon/credential-places.ts:99`, `apps/desktop/test/credential-places.test.ts:23`, `apps/desktop/test/credential-places.test.ts:34`, `docs/architecture.md:150`, `docs/architecture.ko.md:150`, `agentory/threads/1798314457-the-bounds-hold-the-file-they-name/changelog.md:6`
evidence: executed `node test_tmp_moved.mjs` and `git grep -n -e 'gem/credentials' -e 'RubyGems' -- apps docs agentory/threads/1798314457-the-bounds-hold-the-file-they-name`
```

Why it matters: RubyGems keeps its login in `~/.gem/credentials` only where that file already stands. Where it does not, `Gem::ConfigFile#credentials_path` gives `gem/credentials` of the data folder, which is `XDG_DATA_HOME` or `~/.local/share` (`lib/rubygems/config_file.rb` and `lib/rubygems/defaults.rb` of the RubyGems repository, read 2026-12-27). So a person who signs in for the first time with such a RubyGems has the login in `~/.local/share/gem/credentials`. The list names `~/.gem/credentials` alone, and `XDG_DATA_HOME` gives fish's history alone. Under the places a launch refuses, the command was refused the first file and printed the second.

The change says otherwise in two places a person reads. `changelog.md` line 6 names RubyGems among the logins a role's commands "no longer read", and `docs/architecture.md` says that `.gem/credentials` holds RubyGems' login. The person is told that the login is kept from the agent, and it is not. What a command prints can reach a record that Owlery pushes, which is the harm the issue names.

The search of the `evidence:` line printed the list, the test's copy of it, the two editions, the changelog, `frame/design.md` H1, `frame/grounding.md` F7 and `frame/plan.md`'s phases. It is a sample, since a statement in other words escapes it. The fix owes the first five and H1 and H2.

```diff
--- apps/desktop/src/daemon/credential-places.ts
-  ".gem/credentials",
+  // RubyGems takes the second file where the first does not stand.
+  ".gem/credentials",
+  ".local/share/gem/credentials",
...
-  XDG_DATA_HOME: ["fish/fish_history"],
+  XDG_DATA_HOME: ["fish/fish_history", "gem/credentials"],
--- apps/desktop/test/credential-places.test.ts, in PLACES after ".gem/credentials", and in NAMES
+  ".local/share/gem/credentials"
-  XDG_DATA_HOME: ["/v/fish/fish_history"],
+  XDG_DATA_HOME: ["/v/fish/fish_history", "/v/gem/credentials"],
--- docs/architecture.md, and the same two in docs/architecture.ko.md
-`.gem/credentials`, `.composer/auth.json`
+`.gem/credentials`, `.local/share/gem/credentials`, `.composer/auth.json`
-and `XDG_DATA_HOME` gives `fish/fish_history`.
+and `XDG_DATA_HOME` gives `fish/fish_history` and `gem/credentials`.
```

The changelog's sentence then holds as it stands. The fix assumes nothing of the platform: a place that does not stand is named as a place that would be made.

```aicd
verdict: fixed a573e7845
answer: The list names `.local/share/gem/credentials`, and `XDG_DATA_HOME` gives `gem/credentials`. The class, a tool the lists name that keeps its login or history elsewhere too, was then gone through row by row in each tool's published documentation or source, read 2026-12-27. SSH: no name moves `.ssh`, from the tool's known behaviour and no page read. GnuPG's manual, Azure's CLI pages, the manual page of `git-credential-store`, the source of GitHub's CLI, Cargo's configuration page, Composer's source, kubectl's configuration page, Okta's SDK README, Vault's commands page and GitLab's CLI reference with its source: nothing to add. AWS's CLI guide, its SDK reference, boto3's credentials guide and botocore's source: `AWS_LOGIN_CACHE_DIRECTORY`, `AWS_CLI_HISTORY_FILE`, `AWS_WEB_IDENTITY_TOKEN_FILE`, `AWS_CREDENTIAL_FILE`, `.boto` and `BOTO_CONFIG`. Google Cloud's page on default credentials and its SDK's properties: `GOOGLE_APPLICATION_CREDENTIALS`, `CLOUDSDK_AUTH_ACCESS_TOKEN_FILE` and `CLOUDSDK_AUTH_CREDENTIAL_FILE_OVERRIDE`. Terraform's CLI configuration page and source: `TERRAFORM_CONFIG`. Docker's page on protecting its socket, its CLI's source and `containers-auth.json(5)`: `.docker/key.pem`, `.docker/contexts/tls`, `.dockercfg` and `DOCKER_CERT_PATH`. npm's and pnpm's configuration pages: npm's global file where `NPM_CONFIG_GLOBALCONFIG` names it (39daaa6c4), pnpm's `auth.ini` and `rc`, `PNPM_CONFIG_HOME` and `PNPM_CONFIG_NPMRC_AUTH_FILE`. The source of Python's requests: `_netrc`. Codex's source: `.credentials.json`, the logins of its MCP servers. The packaging guide's page on `.pypirc`, uv's source and Poetry's documentation: uv's `uv/credentials` and `UV_CREDENTIALS_DIR`. Maven's encryption guide: `settings-security4.xml`. Yarn's source: `YARN_RC_FILENAME`, which names a file of the home. PostgreSQL's connection pages: `.pg_service.conf`, `.postgresql/postgresql.key`, `PGSERVICEFILE` and `PGSSLKEY`. macOS's own files for bash: nothing to add. fish's page: `fish_history` names a session and no path, so the history file of a session so named stays readable. Two confirmed places are left out, since a run under the published sandbox library showed that Poetry 2.1.4, and pnpm 11.29.1 and 12.30.1, run nothing where they are refused: Poetry's `auth.toml` and pnpm's `config.yaml`; both editions name them among the settings files that stay readable, and the changelog names Poetry's. npm 10.9.2, pnpm 10.33.0, 11.29.1 and 12.30.1 and uv 0.10.4 ran with their added files refused. The `git grep` of `evidence:`, run again at 39daaa6c4, prints the list, the test, both editions, the changelog, H1 and H2, each of which holds the fix, and two lines that stand: `frame/grounding.md` F7, the framer's grounds of the first list, and a command `trail/phases/phase-2.md` quotes. `trail/phases/phase-2.md` says that a name gives `itself`, `each` or a list of paths, which 39daaa6c4 no longer holds whole, since `home` joined them. Mutants: 12 of `credential-places.ts` and 2 of the Korean edition, all red. Cases that drive another program: `apps/desktop/test/claude-role-launch.test.ts` "refuses a role's commands the sign-in files of Codex in the folder" and "refuses a role's commands what each name of the login shell gives": each read of the arguments stands on the stand-in CLI having written them, shown reached by `run` before it, which waits for that program's exit; `apps/desktop/test/daemon-role-sessions.test.ts` "gives each role's session the places its commands write" and "names what a name of the daemon's environment moves": each read of what the adapter was given stands on the sessions started, shown reached by the wait before it; `apps/desktop/test/role-bundle-app.test.ts`, the built daemon's round: the read of the arguments stands on the session ended, shown reached by the wait for `finished` or `failed`; `apps/desktop/test/role-session.test.ts` "runs the real CLI against a stand-in model": the command's read of the example, planted by `apps/desktop/test/role-session-credentials.ts`, stands on `plantCredentials`, which writes it before the daemon starts; none in `apps/desktop/test/credential-places.test.ts` and `apps/desktop/test/claude-roles.test.ts`: units called with values
location: `apps/desktop/src/daemon/credential-places.ts`, `apps/desktop/test/credential-places.test.ts`, `apps/desktop/test/daemon-role-sessions.test.ts`, `apps/desktop/test/claude-role-launch.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798314457-the-bounds-hold-the-file-they-name/changelog.md`, `agentory/threads/1798314457-the-bounds-hold-the-file-they-name/frame/design.md`
```

### 2. A person who moves zsh's folder with `ZDOTDIR` leaves Terminal's copies of their history readable

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/credential-places.ts:67`, `apps/desktop/src/daemon/credential-places.ts:78`, `apps/desktop/test/credential-places.test.ts:26`, `docs/architecture.md:150`, `docs/architecture.ko.md:150`, `agentory/threads/1798314457-the-bounds-hold-the-file-they-name/changelog.md:6`, `agentory/threads/1798314457-the-bounds-hold-the-file-they-name/changelog.md:7`
evidence: executed `node test_tmp_lookup.mjs`, `node test_tmp_moved.mjs` and `git grep -n -e 'ZDOTDIR' -e 'zsh_sessions' -- apps docs`
```

Why it matters: the list refuses `.zsh_sessions` because it holds what a person typed. macOS itself makes that folder at `${ZDOTDIR:-$HOME}/.zsh_sessions` and copies the shared history into it for each window of Terminal (`/etc/zshrc_Apple_Terminal`, the lines that set `SHELL_SESSION_DIR` and that copy `SHELL_SESSION_HISTFILE_SHARED`). `ZDOTDIR` is therefore a name that moves a listed place, as `CODEX_HOME` does, and `CREDENTIAL_NAMES` does not hold it. A real zsh whose `.zshenv` moves `ZDOTDIR` answered the lookup with `HISTFILE` alone, so the launch refused `<ZDOTDIR>/.zsh_history` and the command printed `<ZDOTDIR>/.zsh_sessions/A1.history`. That is the same text in another file, with each token typed on a command line.

The changelog says "The histories of zsh, bash and fish are refused too" and "A login you moved is refused where it now stands". Neither holds for this person. `apps/desktop/src/daemon/credential-places.ts` states that the names are a sample, so another missing name would be no finding by itself. This one moves a place the list names, by a file of the system that every zsh in Terminal reads.

```diff
--- apps/desktop/src/daemon/credential-places.ts, in CREDENTIAL_NAMES
+  // macOS's own setup of zsh keeps both in the folder this names, and gives `HISTFILE` for the first alone.
+  ZDOTDIR: [".zsh_history", ".zsh_sessions"],
--- apps/desktop/test/credential-places.test.ts, in NAMES
+  ZDOTDIR: ["/v/.zsh_history", "/v/.zsh_sessions"],
--- docs/architecture.md, beside `COMPOSER_HOME` gives `auth.json`, and the same in docs/architecture.ko.md
+`ZDOTDIR` gives `.zsh_history` and `.zsh_sessions`.
```

H2 of `frame/design.md` follows. A value that is the home gives the two places the list names already, once.

```aicd
verdict: fixed a573e7845
answer: `ZDOTDIR` gives `.zsh_history` and `.zsh_sessions` of its folder, in the list, the test, both editions and H2, as the paste-ready fix has it. The changelog's two sentences then hold as they stand. The build's own lists, bounding a command under the published sandbox library, refused both under a moved folder and left the `.zshrc` beside them readable. The mutant that takes `.zsh_sessions` from the name was red. The `git grep` of `evidence:`, run again at 39daaa6c4, prints the list, the test and both editions, each of which holds the fix. The other rows read for the class are in the answer of finding 1. Cases that drive another program: none in `apps/desktop/test/credential-places.test.ts`: units called with values
location: `apps/desktop/src/daemon/credential-places.ts`, `apps/desktop/test/credential-places.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798314457-the-bounds-hold-the-file-they-name/frame/design.md`
```

## Confirmations

What matched: whether the change does what #2011 asks. A `CODEX_HOME` that only the login shell sets is refused, by `apps/desktop/src/daemon/adapters/claude.ts:682`, and a case with a real zsh holds it. The answer was taken in these cases: the name in the shell alone, in the daemon alone, in both; a value that is empty, not absolute, a device or the home; a path with a space; a path in another case of its letters; a shell that prints no line for a name. A session whose shell does not answer does not start, and the documents say so. The kinds that stay readable are said, with why. The second comment, a folder whose name holds `[1]`, was read in the published sandbox library, which names such a place both as a pattern and as itself, and the run on the installed `claude` is row 2 of `gaps.md`.

What matched: whether the change does what #2012 asks. The issue takes either half, and the work takes the ask that says what it does not cover. Two places take an approval, the form and the settings (`apps/desktop/src/daemon/daemon-creation.ts:464` and `apps/desktop/src/daemon/daemon-repositories.ts:172`), and both say the one sentence `APPROVAL_SAYS`. It holds for each way the file that runs can differ from the one the person saw: a script or a link the command names, a script that one calls, a change between the approval and the run, and another worktree at another commit. A path with a space changes nothing, since nothing reads the command for paths. The command itself cannot change between the read and the run: `beginSetup` reads `.worktreesetup` once and compares and runs that text (`apps/desktop/src/daemon/worktree-setup.ts:362`).

What matched: whether what worked still works. The session's own `.env` files are read, git and the scratch folder work, and a session starts where a history is a link to `/dev/null`. What a role loses, and the frame chose, is a link in the worktree to a refused file, and a tool or a folder named `.env` under the home. The role's head says both the refusal and that the role names the step in its report, and the changelog tells the person how to replace the link. The setup command, the panes, the broad gate and the daemon's own git run outside this bound and lose nothing.

What matched: whether the tests protect the change. The seams the diff touches are the lookup's lines to their reader, the reader to the refused reads, the daemon's folders to the adapter's `allowRead`, the list to both editions, the head's sentence, and the sentence of the settings to the drawn dialog. The build's own breaks hold each but one: that the places of the login shell are added before the give-back of a worktree such a place holds, and not after it. Reading settles that one. `apps/desktop/test/claude-role-launch.test.ts:269` expects `own[0]`, a worktree under the folder `GNUPGHOME` names, among the reads given back, and `apps/desktop/src/daemon/adapters/claude-login-places.ts:41` gives it back only where that folder is already among the refused ones. The round's own run of the break did not start (`## Not judged`).

**The daemon's reads of each kept folder at a session's start may stay as they are.** The builder named the limit: `apps/desktop/src/daemon/credential-places.ts#envReads` resolves the real path of each repository's main checkout and each work item's worktree on the daemon's one thread, so a volume that hangs stalls every pane. The start of a session did not read the other repositories' folders before. The daemon did, more often and in the same way. Each pass over the commits calls `readRecordsPlace` for every repository (`apps/desktop/src/daemon/daemon-reads.ts:270`, `apps/desktop/src/daemon/daemon-repositories.ts:392`), which opens files of the main checkout with `openSync` and `readFileSync` (`apps/desktop/src/daemon/repository-file.ts:45`). Each list a client is sent asks `existsSync` of every open work item's worktree (`apps/desktop/src/daemon/daemon-work-items.ts:668`). So a hung volume among them stalled the daemon already, within one pass and whether or not a session starts. What the change adds is the folders of archived work items and those a name moves. It is no regression, and a fix of this one read would leave the stall where it is.

Each line of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`:

- `gated`, `apps/desktop/test/role-session.test.ts` "runs the real CLI against a stand-in model": it stands, since it is the one case that holds the bound on the installed `claude`, and `gaps.md` rows 2 and 3 give its runs to the orchestrator.
- `unasserted`, `apps/desktop/test/setup-approval-window.test.ts` "takes the approval back and gives it in the repository's settings": it stands, since each of its waits fails the case where the drawn text is another, and the build's break of the draw turned it red.

One subject: `apps/desktop/src/daemon/adapters/claude.ts` it holds the launch of Claude Code and the reading of what it prints, and the change adds the lines that one lookup asks for.

One subject: `apps/desktop/src/daemon/daemon-role-sessions.ts` it holds the start, the bounds and the end of a role session, and the change gives the start the folders whose `.env` files are refused.

One subject: `apps/desktop/test/role-session.test.ts` it holds the runs of a role session on the real CLI, and the change plants stand-ins for two of them.

Cases that drive another program:

- `apps/desktop/test/claude-role-launch.test.ts` "refuses a role's commands the sign-in file of Codex in the folder": each read of the arguments (254, 257) stands on the stand-in CLI having written them, shown reached by `run`, which ends at that program's exit (253, 256); the zsh's answer is awaited by the adapter's start under `STATE_MS` (252)
- `apps/desktop/test/claude-role-launch.test.ts` "refuses a role's commands what each name of the login shell gives": the read of the arguments (267) stands on the same writing, shown reached by `run` (266)
- `apps/desktop/test/claude-role-launch.test.ts` "bounds each role's commands to the places it was given" and "refuses the commands of a session under an account the config folder": each read of the arguments stands on the same writing, shown reached by the `run` before it
- `apps/desktop/test/claude-adapter.test.ts` "the script it runs prints the three and each name": each read of what `/bin/sh` printed stands on that shell's end, shown reached by `execFileSync`
- `apps/desktop/test/daemon-role-sessions.test.ts` "refuses the `.env` files of each work item's worktree the daemon keeps": the second start stands on the first daemon's close and on the second's `ready`, shown reached by the `await` of each (329, 333); the read of what the adapter was given (337) stands on the session started, shown reached by the wait for `finished` (335), each under `STATE_MS`
- `apps/desktop/test/daemon-role-sessions.test.ts` "gives each role's session the places its commands write", "names what a name of the daemon's environment moves" and the cases that read `placesOf`: each read stands on a session started, shown reached by the wait for its `finished` before it
- `apps/desktop/test/role-bundle-app.test.ts`, the built daemon's round: the read of the arguments stands on the session ended, shown reached by the wait for `finished` or `failed`
- `apps/desktop/test/role-session.test.ts` "runs the real CLI against a stand-in model": the read of the worktree's `.env` and its link stand on `plantOwnEnv`, which writes both before the session starts; what the command was told stands on the session ended, shown reached by `launched`; the steps of the command stand in one shell, one after another
- `apps/desktop/test/setup-approval-window.test.ts` "takes the approval back and gives it in the repository's settings": the two reads of the sentence are waits themselves (156, 162), and each press before them stands on the box drawn, shown reached by `says` (155, 161)
- `apps/desktop/test/screenshots-ready.ts` `readySettings`: the scroll (52) stands on the command's part drawn, shown reached by the wait before it (51)
- none in `apps/desktop/test/credential-places.test.ts`, `apps/desktop/test/claude-adapter-reads.test.ts`, `apps/desktop/test/view-setup-approval.test.ts`, `apps/desktop/test/claude-roles.test.ts`: units called with values; `apps/desktop/test/claude-role-decisions.test.ts`, `apps/desktop/test/claude-streams.test.ts`, `apps/desktop/test/fake-adapter.test.ts`: the field `again` alone; `apps/desktop/test/role-session-cases.ts`, `apps/desktop/test/role-session-credentials.ts`: the stand-ins and the command of the case of `apps/desktop/test/role-session.test.ts` above, read with it

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the installed `claude` holds the places and the `.env` patterns as the published library did in the probes | `gaps.md` rows 2 and 3 | the orchestrator, by the `role:refusal` runs |
| Whether Claude Code 2.1.329 to 2.1.332 does so | `frame/questions.md` Q1 | a run on such a version, as Q1 says |
| Whether Yarn 1 or Bun ends an offline install where a cached package holds a file named `.env.example`. A copy of such a package ended with an error in the probe, and the Yarn run itself never came past its resolve step, outside the bound as well | `apps/desktop/src/daemon/credential-places.ts#envReads` | a limit for the orchestrator to sort |
| The break of that order in `apps/desktop/src/daemon/adapters/claude.ts:682`, run against `test/claude-role-launch.test.ts`. The run waited 31 minutes for its turn on the machine and was stopped before any case ran | `apps/desktop/test/claude-role-launch.test.ts:269` | the broad run, for the case at the target; the break itself was settled by reading |

## Probes

| Command | Result |
|---|---|
| `node test_tmp_bounds.mjs`, in `<scratch>`: the build's own `envReads`, `credentialPlaces`, `movedPlaces` and `commandReads` under `@anthropic-ai/sandbox-runtime` 0.0.84 | Refused: the main checkout's `.env`, another worktree's, one that is itself a link to a file of another name, the worktree's link to the main checkout's, `.ENV` for `.env` and a file named `.ENV` on the disk, `.SSH` and `.CONFIG/GH`, each by the path `/System/Volumes/Data/...` too, a `KUBECONFIG` path with a space, a new hard link and a clone of a refused file. Read: the worktree's own `.env`; `.envrc`; a hard link made before the session; `auth.json` where `CODEX_HOME` itself is written as `/System/Volumes/Data/...` |
| the same run, what it costs | A tool in `~/work/.env/bin` did not run. `cp -R` of a package folder that holds `.env.example`, from a cache under the home, ended with 1 and copied the rest |
| `node test_tmp_lookup.mjs`, in `<scratch>`: `/bin/zsh -l -i -c` with the names of `CREDENTIAL_NAMES`, on a home whose `.zshenv` moves `ZDOTDIR` | It gave `HISTFILE` as `<ZDOTDIR>/.zsh_history` and no other name |
| `node test_tmp_moved.mjs`, in `<scratch>`: the places of a launch with those names | Refused: `<ZDOTDIR>/.zsh_history`, `~/.zsh_sessions/A1.history`, `~/.gem/credentials`. Read: `<ZDOTDIR>/.zsh_sessions/A1.history`, `~/.local/share/gem/credentials` |
