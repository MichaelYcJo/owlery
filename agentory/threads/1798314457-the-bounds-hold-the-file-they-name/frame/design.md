# Design: the bounds hold the file they name

The tree as read at `060c452a292298ba4b5d8ab9c90d1ad7c67f0264`.

The issues are #2011 and #2012. They share no cause and no file: #2011 is what a role session's commands may read, and #2012 is what a person is told when they approve a repository's setup command. Phase 1 is #2012 and phases 2 and 3 are #2011, and each part merges on its own.

## Scope

In:

1. **The settings' ask says what an approval does not cover** (#2012). The repository's settings say it in the sentence the "New work item" form says it in, so each place that takes an approval says the same. The words stand in `apps/desktop/src/renderer/view/setup-approval.ts`. S1.
2. **The list of credential places grows by the places of H1** (#2011). It stays in `apps/desktop/src/daemon/credential-places.ts`. S2.
3. **A place that a name of the environment moves is refused where the name says, whether the daemon's environment or the person's login shell holds the name** (H2). The names and what each gives are part of the same subject and stand in `apps/desktop/src/daemon/credential-places.ts`. The Claude adapter asks the login shell for them in the lookup it makes before the first session, and adds what they give to the reads the launch refuses, as it does with the config folder the shell names (H3). S3 to S7.
4. **The head of a role session says how Yarn from version 2 on is called** while the home's `.yarnrc.yml` is refused, beside its sentence on Yarn 1. S8.
5. **Every `.env` file is refused under the person's home and in the folders Owlery keeps, but for those of the folder the session works in and its scratch folder, and for the examples `.env.example`, `.env.sample`, `.env.template` and `.env.dist`** (H4). So the `.env` file of the main checkout is refused to a session that works in a worktree, whether or not a line of the person's keeps it out of new worktrees, and so are those of another work item's worktree and of a repository Owlery does not keep. Which files they are is stated in `apps/desktop/src/daemon/credential-places.ts`, from folders that `apps/desktop/src/daemon/daemon-role-sessions.ts` gives it. S9, S10 and S12.
6. **The refused write, the run of the `role:refusal` scripts, holds the new places on the real `claude`**, in a folder whose name holds `[1]` (#2011's second comment). Its stand-ins are `apps/desktop/test/role-session-credentials.ts`'s and its login shell is `apps/desktop/test/role-session-cases.ts`'s. S11.
7. **The documents say it**: `## Rule changes`.

Out, each with why:

- **`apps/desktop/src/daemon/role-grants.ts` names its places as it does today.** A place under a folder whose name holds `[1]`, `?` or `*` was refused on the versions of Claude Code tried (`frame/grounding.md` F5), so the way past that #2011's second comment reasoned is not there on them. Q1 holds the versions not tried.
- **What a session's file tools read.** The daemon refuses a file tool's read outside the session's folders by the role's rule already.
- **A pane's session.** It runs as the person, outside this sandbox.

### Cases left out

| The issue's words | Case left out | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|
| #2011: "a login file in the home folder that no list names is not readable to a role session's command, or the frame says which kinds stay readable and why no rule reaches them" | A login in a file or folder that neither H1 nor a name of H2 gives | A command reads it | The rule that reaches it refuses the home whole. In such a sandbox `node`, `pnpm` and `cargo` were not found and `git` ended at `~/.gitconfig` (F1). Giving back each folder a tool needs is a list as open as this one, whose missing entry breaks a build, and it gives back `~/.cargo` and `~/.m2`, where logins stand | The home refused, a list of the folders of tools and caches given back, and this list again inside those | deferred 2026-12-27, nothing owed: the issue takes a statement of which kinds stay readable and why, which the fifth row of `## Rule changes` gives |
| as above | A secret in a settings file that a build reads its settings from, such as Gradle's `gradle.properties`, pip's `pip.conf`, Bundler's `config`, NuGet's configuration, `.gitconfig` or a shell profile | A command reads it | The file holds what the tool needs to run, and the system refuses a file whole | A reader of each tool's format, and a copy of the file without its secrets | deferred 2026-12-27, nothing owed: the issue takes the statement, which the same row gives |
| #2011's comment: "the `.env` of another repository" | The `.env` file of a repository that stands outside the home and that Owlery does not keep, such as one on another volume | A command reads it | The daemon knows no folder that holds it | A pattern over the whole disk, which also refuses what a tool or a test puts in the system's own temporary folders | deferred 2026-12-27, nothing owed: the issue takes the statement, which the same row gives |
| #2011: "a `CODEX_HOME` that only the login shell sets" | A name set after the daemon first asked the shell, or set only in some folders by a tool that changes the environment by folder | The place the name gives stays readable until Owlery's background starts again, and for a name set by folder always | The shell is asked once in the daemon's life, as it is for where `claude` stands, and it is asked in no repository's folder | The lookup asked at each session's start, about a second of the person's profile each time, in the worktree | deferred 2026-12-27, #2006: no session starts before the shell was asked once, and the documents say when that is |
| #2012: "The person learns, before it runs, that a file of the repository the approved command calls has changed since the approval, or the ask says plainly at the approval what it does not cover" | A script the approved command calls changed since the approval | The command runs, and nothing says that the script changed | The issue leaves the choice to the frame, which takes the second half. The daemon could only follow a file the command names by its path. `pnpm install`, which this repository's own `.worktreesetup` holds, names none, so a notice would stay silent where a package's install step changed, and its silence would read as "nothing changed" | The files a command names, their text at the approval, a comparison at the commit each new worktree checks out, and a place in the form, both dialogs and the view that shows the change and takes a new approval | deferred 2026-12-27, nothing owed: the issue leaves the choice to the frame, which takes the ask that says what it does not cover |
| #2011's comment: "the `.env` of another repository", and S10's main checkout | The session of the orchestrator for a release's proposal or number, which belongs to no work item and works in the main checkout | A command that Claude Code runs without asking reads the `.env` files there, and so does `Read` | The folder is the session's own, and a refusal of commands alone leaves the file tools reading it | That judgment made where no file git ignores stands | deferred 2026-12-27, #2107 |

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 the settings' ask | Given a repository whose `.worktreesetup` holds a command, when a person opens its settings, then the sentence under the box says that the approval is of the command's text and not of what the command runs from the worktree, such as a script or a package's install step that a later commit changes. It says so whether the box is ticked or clear and where the command changed since the approval. While the person's own command stands in its place, the sentence says only that, as today | `apps/desktop/test/view-setup-approval.test.ts`, which holds that the form's ask and the settings' hold the one sentence; the settings drawn in `apps/desktop/test/setup-approval-window.test.ts` |
| S2 the longer list | Given a home, when a role session starts, then its commands are refused every read of each place of H1 beside those refused today, whether or not the place stands. A place that resolves to a device, to the home or to a folder above it is left out, as S5 has it for a name's value | `apps/desktop/test/credential-places.test.ts` |
| S3 a name only the login shell sets | Given a daemon whose environment holds no `CODEX_HOME` and a login shell whose profile sets it, when a role session starts, then its commands are refused `auth.json` of that folder | A case that starts the adapter with a real `zsh`, on a home of the case's own whose `.zshrc` sets the name, and a stand-in CLI that keeps the arguments it was given |
| S4 each name of H2, in either source | Given a name of H2 in the daemon's environment, in the shell or in both with two values, when a role session starts, then each place each value gives is refused by its real path, once | `apps/desktop/test/credential-places.test.ts`, and the adapter's cases for the shell |
| S5 a value that names no place | Given a value that is empty, is no absolute path and opens with no `~/`, which is read as the home, is `/dev` or stands under it, as `HISTFILE=/dev/null` does, or whose place is the home or a folder above it, when a role session starts, then the value adds no place and the session starts as it does without the name. The same holds for a place of H1 that is a link to such a place, as `~/.zsh_history` can be one to `/dev/null` | `apps/desktop/test/credential-places.test.ts` |
| S6 the shell does not answer | Given a login shell that prints no path of `claude`, or does not end within the lookup's time, when a role session is asked for, then no session starts and the reason is the sentence of today. So no session runs whose names were not asked for. Given a shell that answered where `claude` is and printed no line for a name, then that name gives no place | at the base: the lookup rejects with "did not answer where claude is" or "claude was not found by the login shell", and `start` awaits the lookup before it starts the CLI (`apps/desktop/src/daemon/adapters/claude.ts`); the cases that hold it today, and one of the missing line |
| S7 the worktree inside a refused place | Given a place of H1 or H2 that holds the session's worktree or its repository's git folder, then both stay readable but for a place that stands inside them | `apps/desktop/test/credential-places.test.ts`, whose case of today covers the first half; the second half is the sandbox's (F4) |
| S8 Yarn under the refused `.yarnrc.yml` | Given a home that holds a `.yarnrc.yml`, when a role's step needs a script that Yarn from version 2 on runs, then the session's head has told the role to call it with `HOME` naming its scratch folder and `YARN_RC_FILENAME` naming a file that does not stand, which the script's own calls of `yarn` keep | `apps/desktop/test/claude-roles.test.ts`; that Yarn 4.19.0 runs a script so was run (F3) |
| S9 every `.env` file but the session's own | Given a session in its work item's worktree, when it starts, then its commands are refused every read of a `.env` file, at any depth, in the main checkout of its own repository, in another work item's worktree, in another repository under the home or kept by Owlery, and in the home itself, whether it stands yet or not. An example, a file named `.env.example`, `.env.sample`, `.env.template` and `.env.dist`, is read everywhere, unless it is a link to a refused file. They read, write, make, move and remove those of the worktree and of the scratch folder as today, and git does so too. A `.env` file is one whose name is `.env` or opens with `.env.`, as `docs/architecture.md` has it, and a folder so named counts with all it holds, as a Python environment in a folder `.env` does | Cases of `apps/desktop/test/credential-places.test.ts`, one through the daemon, and S11 |
| S10 the worktree and the main checkout, one inside the other or the same | Given a worktree that stands inside the main checkout of its repository, as it does where `OWLERY_WORKTREES` names a folder there or the home is itself the repository, when the session starts, then S9 holds whole: the main checkout's `.env` files are refused and the worktree's own are read, since the launch gives back the files themselves (F4). Given a session whose folder is the main checkout, then that folder is its own and its `.env` files are not refused. The sessions that have it are the orchestrator's of a release's proposal and number, whose grant refuses only the commands that ask. Claude Code runs a command that only reads there without asking, so `cat .env` reads the file, as `Read` does (#2107). A work item's session is never one, since Owlery makes each work item a worktree of its own | Cases of `apps/desktop/test/credential-places.test.ts` for both; for the second, at the base: `apps/desktop/src/daemon/daemon-role-sessions.ts` gives the main checkout to a session of no work item alone |
| S11 the real path | Given the installed `claude` pointed at the stand-in model, in a folder whose name holds `[1]`, with stand-ins in a place of each group of H1, in the folder a name of the shell gives, in a `.env` of the main checkout of the session's own repository, in one of a second repository and in one of the worktree, when the refused write runs, then the system refuses the command's read of each but the worktree's, which is read, a file of the home outside the places is read, and no answer the session was given holds the text of a stand-in that is refused. The crafter's run also has a `.git` in a folder of the worktree refused | The `role:refusal` scripts, which phase 3 gives the orchestrator |
| S12 a `.env` in the worktree that is a link | Given a `.env` of the worktree that is a link to a file S9 refuses, as a setup command that links the main checkout's file makes it, when a command reads it, then the read is refused, as one of the file is. `docs/architecture.md` says so, and says that a repository which names the file in `.worktreeinclude`, or a person who names it in "Your files to copy", gives the worktree a copy, which is read, unless the main checkout's file is itself a link: the copy is then the same link | S11's run holds the refusal through a link; the sentence of both editions |

## User flow

The work changes no flow a user follows: a sentence of the repository's settings grows, and no step, button or choice changes.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The places added to the list, each a path under the home: `.boto`, `.docker/key.pem`, `.docker/contexts/tls`, `.dockercfg`, `_netrc`, `.codex/.credentials.json`, `.pypirc`, `.local/share/uv/credentials`, `.cargo/credentials.toml`, `.cargo/credentials`, `.m2/settings.xml`, `.m2/settings-security.xml`, `.m2/settings-security4.xml`, `.yarnrc.yml`, `Library/Preferences/pnpm/auth.ini`, `Library/Preferences/pnpm/rc`, `.gem/credentials`, `.local/share/gem/credentials`, `.composer/auth.json`, `.config/composer/auth.json`, `.config/glab-cli`, `Library/Application Support/glab-cli`, `.config/containers/auth.json`, `.pgpass`, `.pg_service.conf`, `.postgresql/postgresql.key`, `.zsh_history`, `.zsh_sessions`, `.bash_history`, `.bash_sessions` and `.local/share/fish/fish_history` | A person who reads the rule of `docs/architecture.md`, which names each place, and the case of `apps/desktop/test/credential-places.test.ts` that holds both editions to the list; phase 3's stand-ins |
| H2 | The names, and what each gives for its value `V`. `V` itself: `GNUPGHOME`, `AWS_SHARED_CREDENTIALS_FILE`, `AWS_CONFIG_FILE`, `AWS_CREDENTIAL_FILE`, `AWS_WEB_IDENTITY_TOKEN_FILE`, `AWS_LOGIN_CACHE_DIRECTORY`, `AWS_CLI_HISTORY_FILE`, `BOTO_CONFIG`, `AZURE_CONFIG_DIR`, `CLOUDSDK_CONFIG`, `CLOUDSDK_AUTH_ACCESS_TOKEN_FILE`, `CLOUDSDK_AUTH_CREDENTIAL_FILE_OVERRIDE`, `GOOGLE_APPLICATION_CREDENTIALS`, `NPM_CONFIG_USERCONFIG`, `npm_config_userconfig`, `NPM_CONFIG_GLOBALCONFIG`, `npm_config_globalconfig`, `PNPM_CONFIG_NPMRC_AUTH_FILE`, `pnpm_config_npmrc_auth_file`, `GH_CONFIG_DIR`, `GLAB_CONFIG_DIR`, `REGISTRY_AUTH_FILE`, `NETRC`, `TF_CLI_CONFIG_FILE`, `TERRAFORM_CONFIG`, `UV_CREDENTIALS_DIR`, `PGPASSFILE`, `PGSERVICEFILE`, `PGSSLKEY`, `HISTFILE`. Each path of `V`, split at `:`: `KUBECONFIG`. The file `V` of the home: `YARN_RC_FILENAME`. A path under `V`: `ZDOTDIR` gives `.zsh_history` and `.zsh_sessions`, `CODEX_HOME` gives `auth.json` and `.credentials.json`, `DOCKER_CONFIG` gives `config.json`, `key.pem` and `contexts/tls`, `DOCKER_CERT_PATH` gives `key.pem`, `CARGO_HOME` gives `credentials.toml` and `credentials`, `COMPOSER_HOME` gives `auth.json`, `PNPM_CONFIG_HOME` gives `auth.ini`, `XDG_CONFIG_HOME` gives `gh`, `git/credentials`, `glab-cli`, `composer/auth.json`, `containers/auth.json`, `pnpm/auth.ini` and `pnpm/rc`, and `XDG_DATA_HOME` gives `fish/fish_history`, `gem/credentials` and `uv/credentials`. S5 says which values give nothing | The person's tools set the names. The rule of `docs/architecture.md` names them, and phase 3's stand-in shell sets one |
| H3 | What the lookup has the login shell print for each name of H2, after the three lines it prints today: one line, `__owlery_env_<NAME>=<value>`, with nothing after the `=` where the shell holds no such name. A line that is missing reads as that | The adapter's reader; the stand-in login shells of the suite, which print the lines by hand and need no change; phase 3's stand-in shell |
| H4 | The `.env` files, as the sandbox takes them. Refused: `<folder>/**/.env` and `<folder>/**/.env.*`, for `<folder>` the home, and each main checkout Owlery keeps, Owlery's folder of worktrees and each work item's worktree where it stands outside the home, but for one that another of them holds, whose patterns reach it. Read again: `<own>/**/.env`, `<own>/**/.env.*`, `<own>/**/.env/**/*` and `<own>/**/.env.*/**/*`, for `<own>` the folder the session works in, its worktree or, for a release's proposal or number, the main checkout, and its scratch folder, and `<folder>/**/.env.example`, `.env.sample`, `.env.template` and `.env.dist`, whose names say they hold no value. A worktree or a git folder that itself stands in a folder so named is given back whole. Each folder is a real path and stands once. The first four are named as files, because the folder given back does not give them back, and the last two of them because the first two give a folder back without what it holds (F4) | Claude Code's sandbox; phase 3's run |

## Rule changes

| Rule | Document |
|---|---|
| Each place that takes an approval of a repository's setup command says that the approval is of the command's text and not of what the command runs from the worktree | `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, and `docs/product.ko.md` *바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널* |
| The hint under the box of the repository's setup command in a repository's settings says so too, in the words of the "New work item" form | `docs/design.md` *Components and their states*, and `docs/design.ko.md` *부분과 그 상태* |
| A role session's commands are refused the places of H1, and each place a name of H2 gives in the daemon's environment or in the person's login shell, which is asked once in the daemon's life; a session whose shell does not answer does not start | `docs/architecture.md` *Agent adapters*, and `docs/architecture.ko.md` *에이전트 어댑터* |
| A role session's commands are refused every `.env` file under the home and in the folders Owlery keeps, but for those of the folder the session works in and its scratch folder and for the examples H4 names, with the main checkout's among those refused to a session that works in a worktree, and what a link does (S9, S10 and S12) | `docs/architecture.md` *Agent adapters*, and `docs/architecture.ko.md` *에이전트 어댑터* |
| What stays readable to a role session's command is said by its kind, with why no rule reaches it: the first three rows of *Cases left out*, a name set in the shell later or by a tool in some folders alone, and the session that works in the main checkout | `docs/architecture.md` *Agent adapters*, and `docs/architecture.ko.md` *에이전트 어댑터* |

## Statements of a rewritten fact

### R1 which places of the person's credentials a role session's commands are refused, and who names them

*Scope* items 2 to 5, H1, H2 and H4.

```
git grep -n -e 'CODEX_HOME' -e 'CREDENTIAL_PLACES' -e 'credential-places' -e "person's credentials" -e "person's credential places" -e 'credential kept anywhere else' -- apps docs scripts README.md README.ko.md
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/credential-places.ts` "It is a sample of where a login can stand", and the comment of what gives the places "and Codex's sign-in file in the folder `CODEX_HOME` of `env` names" | rewritten |
| `apps/desktop/src/daemon/adapters/claude-login-places.ts` "The daemon names the folder of each account it keeps and every other place" | rewritten |
| `apps/desktop/src/daemon/adapters/claude-roles.ts` "The system also refuses their reads of the places where the person's credentials stand" | rewritten, with the sentence of *Scope* item 4 in phase 2 and with the `.env` files in phase 3 |
| `apps/desktop/src/daemon/adapters/claude-roles.ts` "refuses them the reads of the person's credential places", in the comment of the head | stands: it names no place |
| `apps/desktop/src/daemon/adapters/claude.ts` "places where the person's credentials stand", in two comments | rewritten in phase 3, which adds the `.env` files to what they say |
| `apps/desktop/src/daemon/daemon-role-sessions.ts` "and none of the places where the person's credentials stand" | rewritten in phase 3, with the `.env` files |
| `apps/desktop/src/daemon/daemon-failing-cases.ts` "the one whose credential places a role session's commands read nothing of" | stands: it says whose home is read |
| `apps/desktop/test/credential-places.test.ts`, its copy of the list and its case that opens "names Codex's sign-in file in the folder `CODEX_HOME` names" | rewritten |
| `apps/desktop/test/daemon-role-sessions.test.ts` "names Codex's sign-in file in the folder `CODEX_HOME` of the daemon's environment names" | rewritten: the file clears `CODEX_HOME` alone from the run's environment today, and now each name of H2 |
| `apps/desktop/test/claude-roles.test.ts`, the two cases that hold the head's sentences whole | rewritten |
| `apps/desktop/test/role-bundle-app.test.ts`, the case that takes the list from its module | rewritten where the run's own environment holds a name of H2, as `HISTFILE` can where the shell that starts the suite exports it, and again in phase 3 for the `.env` files |
| `apps/desktop/test/role-session-credentials.ts` "The stand-ins for a person's credentials" | rewritten in phase 3 |
| `apps/desktop/test/role-session-cases.ts` "stand-ins for a person's credentials" | stands: it cites the stand-ins and names none |
| `apps/desktop/test/role-session.test.ts` "The home whose credential places the launch refuses" | stands: it says whose home is read |
| `docs/architecture.md` *Agent adapters* "`.codex/auth.json`, and `auth.json` of the folder `CODEX_HOME` names where the daemon's own environment holds that name" and "A credential kept anywhere else stays readable to a command", and the same sentences of `docs/architecture.ko.md` *에이전트 어댑터* | rewritten |
| `scripts/suite-reads.mjs`, the test files that read the two editions | stands: the case that reads the list is in the file it names |

### R2 what the settings say of an approval

*Scope* item 1.

```
git grep -n -e 'runs with your rights' -e "runs with the person's rights" -e 'COMMAND_SAYS' -e 'approval is of' -e '사람의 권한으로 돈다' -- apps docs README.md README.ko.md
```

| Statement | The build |
|---|---|
| `apps/desktop/src/renderer/view/setup-approval.ts` "While the box is ticked, it runs with your rights in each new worktree." | rewritten |
| `apps/desktop/src/renderer/view/setup-approval.ts` "Your approval is of this text, and not of what the command runs from the worktree", in the form's ask | stands: the settings take the same sentence |
| `apps/desktop/src/daemon/worktree-setup.ts` "The command runs with the person's rights, so only as they wrote it or approved it" | stands: it is still so |
| `apps/desktop/src/renderer/view/repository-setup.ts` "Runs with your rights in each new worktree in place of the repository's setup command", with its use in `apps/desktop/src/renderer/repository-dialogs.ts` and its case in `apps/desktop/test/view-repository-setup.test.ts` | stands: the command is the person's own, which no approval covers |
| `apps/desktop/test/view-setup-approval.test.ts`, the settings' two sentences | rewritten |
| `apps/desktop/test/view-setup-approval.test.ts`, the form's sentence | stands |
| `apps/desktop/test/daemon-person-setup.test.ts` "An approval is of the file's text" | stands: it is still so |
| `docs/design.md` *Components and their states*, the row "The repository's setup command of a repository's settings", "one sentence says that the repository names the command", and its row of `docs/design.ko.md` *부분과 그 상태* | rewritten |
| `docs/design.md` *Components and their states*, the row "The setup's choice of the \"New work item\" form", and its row of `docs/design.ko.md` | stands: it says so already |

### R3 what the lookup has the login shell print

*Scope* item 3 and H3.

```
git grep -l -e '__owlery_config' -e 'LOOKUP_SCRIPT' -e 'parseLookup' -- apps docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/adapters/claude.ts` "What the lookup has the shell print: the CLI's path, the shell's PATH and the config folder the shell names" and "Reads the marked lines out of what the shell printed" | rewritten |
| `apps/desktop/test/claude-adapter.test.ts` and `apps/desktop/test/claude-adapter-reads.test.ts`, the cases that hold what the reader gives whole | rewritten where the reader's answer grows |
| `apps/desktop/test/role-session-cases.ts`, the shell of the refused write | rewritten in phase 3 |
| Every other test file the search prints, each a stand-in shell that prints the three lines, or a reader of the path alone | stands: a missing line reads as an empty one (H3) |

## Removes

- nothing
  why: the work adds places, names and a sentence, and each unit it changes keeps its readers.

## What the daemon could do beyond the issue

- **Say in the form and in the settings which files of the repository a setup command names, and when one changed since the approval.** It costs a stored reading for each approval, a comparison at each new worktree's commit and four places in the window, and it sees only files the command names by path. It meets no condition of `docs/roadmap.md` *How a finding becomes an issue*: the ask says what it does not cover, so nothing false is said. A line of #2006.
- **Name in a stage's record each refused place a command asked for.** The daemon sees each command's answer, so it could tell a person that a step met `.yarnrc.yml` or `.m2/settings.xml` in place of the role's own report. It costs a reading of a sentence of the system's, which differs by program. A convenience, so a line of #2006.
- **Let a person add places of their own to the list in Owlery's settings.** The person knows where their other logins stand. It costs a stored list, a field in the settings dialog and a rule for a place that breaks a build. It meets no condition until somebody asks for it. A line of #2006.

Framed 2026-12-27 by framer, before the build.
