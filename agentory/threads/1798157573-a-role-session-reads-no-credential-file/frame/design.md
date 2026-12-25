# Design: a role session reads no credential file

The tree as read at `fefd26a747f5a1c7ea6badad95fa4b8de10e85e9`.

## Scope

In:

1. **The places where a person's credentials stand, as one list.** It is a new subject, and it lives in `apps/desktop/src/daemon/credential-places.ts`: groups 1 to 3 of H1, taken against a home and the environment's `CODEX_HOME`. The daemon gives them to every role's launch beside the run folder, with the folder of each account it keeps, group 5 (H2), so each pair's commands are refused every read in them (C1 to C4, C10).
2. **Claude Code's own places.** They are group 4 of H1, which only the Claude adapter can name, since it alone knows Claude Code's files and the folder the login shell names. They live in `apps/desktop/src/daemon/adapters/claude-login-places.ts`, and the adapter adds them to the reads its launch refuses. Each command still starts from the shell snapshot (C5).
3. **The head of a role session says so.** It tells the role that the system refuses its commands' reads of the person's credential places, in a sentence of its own after the sentence on writes (C9).
4. **A run on the real path shows it.** The second case of `apps/desktop/test/role-session.test.ts`, which the `role:refusal` scripts start, puts stand-ins into the case's own home and has a command and the file tools read them (C1, C6, C7, C8).
5. **The documents state the list** (`## Rule changes`), and a case reads both editions for each place of H1.

Out, each with why:

- **A setting by which a person gives a place back to a repository's role sessions.** A role session reaches no host (`frame/grounding.md` F4), so a login serves a command of it only for a server on this machine, and no build was met that needs one. C9 and the document say what the person does. `## What the daemon could do beyond the issue` holds the setting.
- **Refusing every read of the home outside the session's folders.** It is the whole answer where a list is a sample, and it breaks every session whose tools stand under the home (`frame/grounding.md` *Alternatives dropped*). `## What the daemon could do beyond the issue` holds it.
- **The other services that listen on the loopback**, which the issue's first comment names. Claude Code's sandbox opens every port of the loopback or none (`frame/grounding.md` F2), and a role's tests start servers there. The document's sentence on them stays.
- **An item the system's keychain service hands a command without a read of the folder.** No setting of Claude Code's sandbox refuses that service (F2). The document says that it is not known (`## Rule changes`), which the issue's second comment takes as an answer.
- **A credential file inside the worktree**, such as an `.env`. It is the repository's own content, which a role reads to do its work.
- **A platform other than macOS.** No role session has run on one.
- **What a role session's file tools and commands write.** It is #469's.

## User scenarios & acceptance *(mandatory)*

"A place" is a place of H1, and "refused" is the system's refusal of a read, `Operation not permitted` on macOS.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| C1. A command reads a credential | Given a role session of any pair of the protocol, when a command of it reads a file in a place, lists a place that is a folder or reads a place that is a file, then the read is refused. | A case over every pair holds that the launch names each place among the reads it refuses. The run of *Scope* item 4 holds the refusal for a stand-in in a place of each group. |
| C2. A place is a link | Given a place that is a symbolic link, when a command reads through it, then the read is refused where the link leads. A link whose target does not stand is named by its own path. | A case with a linked place in a home of the case's own. |
| C3. A place does not stand at the start | Given a place that does not stand when the session starts, when a command makes it and reads it, then the read is refused. | Cases hold that the launch names the place where a command would make it, under the home and inside a folder of the home that is a link. |
| C4. A place holds the session's own folders | Given a worktree or a repository's git folder that stands inside a place, when the session starts, then its commands still read that worktree and that git folder, and the rest of the place stays refused. | A case with a worktree under a place of a home of the case's own. |
| C5. A command starts from the shell snapshot | Given a session under System default, under an account whose folder the person handed over, or under an account folder Owlery made, whose `shell-snapshots` is a link into the person's own config folder, when a command starts, then it runs a function the person's shell setup defines. | The run of *Scope* item 4 for a config folder that holds the snapshots. For the linked folder, one run the build makes with the same stand-in model, as `docs/architecture.md` *Agent adapters* says the scripts do not repeat it. |
| C6. A file tool reads a credential | Given a role session, when `Read`, `Grep` or `Glob` names a file of a place, by its path or through a link that stands in a folder of the session, then Claude Code asks the daemon and the daemon refuses the call by the role's rule. | The run of *Scope* item 4, for a stand-in under the home and for one in the session's config folder. |
| C7. A command asks for a keychain item | Given a keychain file under `Library/Keychains` of the home that holds an item, when a command asks the system's `security` tool for that item, then it is given no secret. | The run of *Scope* item 4, with a keychain the case makes in its own home and names by its path. |
| C8. Ordinary commands still run | Given the places refused, when a crafter's command adds and commits a file of the worktree, then the commit is made. npm and pnpm, which cannot read the home's `.npmrc`, run a script without it. Yarn 1 runs none while the home holds one, unless it is called with `--no-default-rc`, and the flag does not reach a `yarn` the script calls itself. | The crafter's legs of the run of *Scope* item 4, which commit already. For the package managers, one run of each in the real CLI's sandbox, over a planted `.npmrc`. |
| C9. A role is told | Given a role session, when it starts, then its head says that the system refuses its commands' reads of the person's credential places, that a step that needs one is named in its report, and how Yarn 1 is called. | A case on the head's text for each pair. |
| C10. The home cannot be read | Given a home whose real path the system does not give, when a session starts, then the places are named under the home as it is written, and the session starts. Where the daemon has no run folder, the places are named all the same. | A case with a home that does not stand. |
| C11. An earlier build's session | Given a role session an earlier build started, when the update lands, then that session keeps its launch until it ends. No stored format changes. | By reading: the places reach a session in its launch's arguments alone. |

Two sessions at once share nothing of this: the list is a constant, and each launch names its own places. A session that is cut leaves nothing of it behind.

## User flow

The work changes no flow a user follows in the window.

## What the daemon could do beyond the issue

- **Refuse a role's commands every read of the home outside the session's folders, and give back the folders the person's tools stand in.** A list of credential places is a sample: a login kept at a place the list does not name stays readable, and what a command prints reaches the records the daemon commits and pushes. Claude Code names a setting for it from 2.1.257 on. The daemon sees each repository's setup command and the login shell's `PATH`, so it could measure which folders a session's commands open and give those back. It needs that measurement first, since on the machine of this frame `node`, `npm` and `pnpm` stand under the home (`frame/grounding.md` F12).
- **A setting by which a person gives one place back to one repository's role sessions.** It answers a build that signs with a key of the person's. It adds a field of the repository's settings, a message of the protocol and a control in the window.
- **Name on the work item's line the place a command was refused.** The daemon reads each tool result of a session, so it could say "a command of the crafter was refused a read of `.npmrc`" where the role's report is all a person has today. It reads a refusal from a tool's words, so it can tell and never block.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The places, those of groups 1 to 3 each a path under the person's home but the one of `CODEX_HOME`. **Group 1**, the places Claude Code's own sandbox hides from 2.1.341 on: `.ssh`, `.gnupg`, `.aws`, `.azure`, `.config/gcloud`, `.okta`, `.vault-token`, `.terraform.d/credentials.tfrc.json`, `.terraformrc`. **Group 2**, the logins that sandbox leaves readable for commands that reach a host: `.kube`, `.docker/config.json`, `.npmrc`, `.config/gh`, `.netrc`, `.git-credentials`, `.config/git/credentials`. **Group 3**: `Library/Keychains`, and the sign-in file of Codex, which a person runs in a pane: `.codex/auth.json`, and `auth.json` of the folder `CODEX_HOME` names in the daemon's environment. **Group 4**, Claude Code's own: `.claude.json` of the home, and three folders, each whole but its `shell-snapshots`: the `.claude` folder of the home, the config folder the person's login shell names, and the session's config folder, wherever they stand. **Group 5**: the config folder of each account the daemon's store holds when the session starts, whole, unless it is a folder of group 4, whose `shell-snapshots` is given back. The home is the one the session's environment names as `HOME`, and the system's own for the user where it names none. | Phase 2, for its stand-ins and for the documents. A person, in `docs/architecture.md` *Agent adapters*. #469's frame, for the shape of `frame/plan.md` *Overlap with the release*. |
| H2 | Groups 1 to 3 and group 5 reach an adapter as absolute paths in `unread` of `commands` of `apps/desktop/src/daemon/adapters/adapter.ts#RoleStart`, beside the run folder, for every pair. A place is named by its real path where it stands. Where it does not, it is named by its name inside the real path of the nearest folder above it that stands, which is where a command would make it, and a home with no real path is named as it is written. Group 4 is added by the Claude adapter and is no part of `unread`. `commands` also holds `own`, the session's worktree and its repository's git folder by their real paths: the adapter gives back the read of each that a refused place holds, since it alone knows every place the launch refuses. | Phase 2, whose run stands on the launch. An adapter that launches a role. #469's frame. |

## Rule changes

- change
  file: docs/architecture.md
  section: Agent adapters
  from: and `shell-snapshots` of the session's config folder. Claude Code starts
  to: and `shell-snapshots` of the session's config folder, by that path and, where it is a link, by the path the link leads to. Claude Code starts
- change
  file: docs/architecture.md
  section: Agent adapters
  from: The rest of that config folder stays refused, its `.claude.json` among it.
  to: The rest of that config folder stays refused wherever the folder stands, its `.claude.json` among it.
- change
  file: docs/architecture.md
  section: Agent adapters
  from: On macOS the CLI keeps the account's login in the Keychain, which the refused read does not hold: a sandboxed command reached the Keychain service on Claude Code 2.1.332 and 2.1.329 (2026-11-27), and whether it reads a login there was not run.
  to: On macOS the CLI keeps the account's login in the Keychain, whose items stand in files under `Library/Keychains` of the person's home, one of the places below. A command that is refused that folder was given no item of a keychain file in it, which `pnpm run role:refusal` tries with a keychain of the case's own. No run read the person's own login item, since that would read the credential, so whether the system's keychain service hands a command an item without a read of that folder is not known.
- change
  file: docs/architecture.md
  section: Agent adapters
  from: by one run on each of the two versions that the `role:refusal` scripts do not repeat.
  to: by one run on each of the two versions that the `role:refusal` scripts do not repeat. With the home's `.claude` refused as well, a command still started through such a link into it, by one run on each of 2.1.341 and 2.1.333 (2026-12-25).
- change
  file: docs/architecture.md
  section: Agent adapters
  from: A command still reads the person's other files, and reaches every other service that listens on the loopback.
  to: Every role's commands are also refused each read in the usual places of a person's credentials, but for what this paragraph says is given back. Under the person's home, the launch names `.ssh`, `.gnupg`, `.aws`, `.azure`, `.config/gcloud`, `.okta`, `.vault-token`, `.terraform.d/credentials.tfrc.json` and `.terraformrc`. Claude Code's own sandbox hides these from version 2.1.341 on (Claude Code's sandbox reference, read 2026-12-25), and the launch names them itself because the versions before that one are supported. That sandbox leaves the public keys, `known_hosts` and `allowed_signers` of `.ssh` readable, and the launch refuses these too. The places `.kube`, `.docker/config.json`, `.npmrc`, `.config/gh`, `.netrc`, `.git-credentials` and `.config/git/credentials` hold the logins of a cluster, of a container registry, of a package registry, of GitHub's CLI and of git over HTTPS. That reference leaves them readable because everyday commands use them, and a role session's command reaches no host but the loopback, so they serve it only for a server on this machine, such as a local cluster or registry, and a step that needs such a login is left to the person. npm and pnpm run a script without the refused `.npmrc`, while Yarn 1 runs none as long as the home holds one, unless it is called with `--no-default-rc`, which a role session's head says. The flag does not reach a `yarn` that the script calls itself (npm 10.9.2, pnpm 10.33.0, 11.29.1 and 12.30.1, and Yarn 1.22.22, each run in Claude Code 2.1.341's sandbox, 2026-12-25). `Library/Keychains` holds the keychain files. `.codex/auth.json`, and `auth.json` of the folder `CODEX_HOME` names where the daemon's own environment holds that name, hold the sign-in of Codex, which a person runs in a pane. Claude Code's own are `.claude.json` and the `.claude` folder of the home, the config folder the person's login shell names and the session's own, each folder but its `shell-snapshots`. The config folder of every other account Owlery keeps when the session starts is refused whole, unless it is one of these. A place that is a link is refused where it leads when the session starts, and the worktree and the repository's git folder are given back where a place holds them. A role whose step needs one of these files is told to say so in its report, and the person runs that step in a terminal of their own, where no sandbox of Owlery's holds it. A commit that the person's git settings sign with a key in one of these places, or through an agent that holds the key, is such a step: the key and the agent's socket are both refused, so git makes no commit, and it may say that the key's file does not exist. A crafter commits its work itself, so in such a repository it makes no commit while signing is on there, and `git config commit.gpgsign false` turns it off. `pnpm run role:refusal` and the scripts beside it have a command and the file tools read stand-ins in such places. A credential kept anywhere else stays readable to a command, and a command still reaches every other service that listens on the loopback.
- change
  file: docs/architecture.ko.md
  section: 에이전트 어댑터
  from: 세션의 설정 폴더 아래 `shell-snapshots`도 다시 읽게 해 줍니다(`filesystem.allowRead`, `denyRead`보다 앞섭니다).
  to: 세션의 설정 폴더 아래 `shell-snapshots`도 다시 읽게 해 줍니다(`filesystem.allowRead`, `denyRead`보다 앞섭니다). 이 폴더가 링크이면 링크 자신의 경로와 링크가 가리키는 경로를 모두 밝힙니다.
- change
  file: docs/architecture.ko.md
  section: 에이전트 어댑터
  from: 그 설정 폴더의 나머지는 `.claude.json`을 포함해 여전히 읽지 못합니다.
  to: 그 설정 폴더의 나머지는 폴더가 어디에 있든 `.claude.json`을 포함해 여전히 읽지 못합니다.
- change
  file: docs/architecture.ko.md
  section: 에이전트 어댑터
  from: macOS에서 CLI는 계정의 로그인을 키체인에 두며, 거절된 읽기는 키체인을 막지 않습니다. 샌드박스 안의 명령은 Claude Code 2.1.332와 2.1.329에서 키체인 서비스에 닿았고(2026-11-27), 거기서 로그인을 읽는지는 돌려 보지 않았습니다.
  to: macOS에서 CLI는 계정의 로그인을 키체인에 둡니다. 키체인의 항목은 사람의 홈 아래 `Library/Keychains`에 있는 파일에 들어 있고, 이 폴더는 아래에 적은 곳 가운데 하나입니다. 이 폴더를 읽지 못하는 명령은 그 안의 키체인 파일에 든 항목을 받지 못했으며, `pnpm run role:refusal`이 케이스가 만든 키체인으로 이를 시도합니다. 사람의 실제 로그인 항목은 읽어 보지 않았습니다. 읽으면 자격 증명을 읽게 되기 때문입니다. 그래서 시스템의 키체인 서비스가 그 폴더를 읽지 않고도 명령에 항목을 건네는지는 알지 못합니다.
- change
  file: docs/architecture.ko.md
  section: 에이전트 어댑터
  from: 이 실행은 `role:refusal` 스크립트가 되풀이하지 않습니다.
  to: 이 실행은 `role:refusal` 스크립트가 되풀이하지 않습니다. 홈의 `.claude`까지 읽지 못하게 한 뒤에도 명령은 그 안을 가리키는 링크를 거쳐 스냅샷에서 시작했고, 2.1.341과 2.1.333에서 한 번씩 돌려 확인했습니다(2026-12-25).
- change
  file: docs/architecture.ko.md
  section: 에이전트 어댑터
  from: 명령은 사람의 다른 파일을 여전히 읽을 수 있고, 루프백에서 듣는 다른 서비스에도 모두 닿습니다.
  to: 어느 역할의 명령이든 사람의 자격 증명이 보통 놓이는 곳도 읽지 못합니다. 이 문단이 다시 읽게 해 준다고 적은 것은 예외입니다. 사람의 홈 아래에서 실행이 밝히는 곳은 `.ssh`, `.gnupg`, `.aws`, `.azure`, `.config/gcloud`, `.okta`, `.vault-token`, `.terraform.d/credentials.tfrc.json`, `.terraformrc`입니다. Claude Code 자신의 샌드박스도 2.1.341 버전부터 이곳들을 가리지만(Claude Code의 샌드박스 참조 문서, 2026-12-25에 읽음), 그보다 앞선 버전도 지원하므로 실행이 직접 밝힙니다. 그 샌드박스는 `.ssh`의 공개 키와 `known_hosts`, `allowed_signers`를 읽을 수 있게 남겨 두지만, 실행은 이 파일들도 읽지 못하게 합니다. `.kube`, `.docker/config.json`, `.npmrc`, `.config/gh`, `.netrc`, `.git-credentials`, `.config/git/credentials`에는 클러스터, 컨테이너 레지스트리, 패키지 레지스트리, GitHub CLI, HTTPS로 쓰는 git의 로그인이 있습니다. 그 참조 문서는 평소 쓰는 명령이 이 파일들을 쓴다는 이유로 읽을 수 있게 남겨 두지만, 역할 세션의 명령은 루프백 말고는 어느 호스트에도 닿지 못하므로, 이 파일들은 이 컴퓨터에서 도는 클러스터나 레지스트리 같은 서버에만 쓰이고, 그런 로그인이 필요한 단계는 사람에게 남습니다. npm과 pnpm은 막힌 `.npmrc` 없이 스크립트를 돌리지만, Yarn 1은 홈에 `.npmrc`가 있는 동안 `--no-default-rc`를 붙여 부르지 않으면 스크립트를 하나도 돌리지 못합니다. 역할 세션의 머리말이 역할에게 이 옵션을 알려 줍니다. 스크립트가 스스로 부르는 `yarn`에는 이 옵션이 전해지지 않습니다(npm 10.9.2, pnpm 10.33.0과 11.29.1과 12.30.1, Yarn 1.22.22를 Claude Code 2.1.341의 샌드박스에서 돌림, 2026-12-25). `Library/Keychains`에는 키체인 파일이 있습니다. `.codex/auth.json`에는, 그리고 데몬 자신의 환경에 `CODEX_HOME`이 있으면 그것이 가리키는 폴더의 `auth.json`에도, 사람이 페인에서 돌리는 Codex의 로그인이 있습니다. Claude Code 자신의 것은 홈의 `.claude.json`과 `.claude` 폴더, 사람의 로그인 셸이 가리키는 설정 폴더, 세션의 설정 폴더이고, 이 폴더들에서는 `shell-snapshots`만 읽을 수 있습니다. 세션이 시작할 때 Owlery가 가진 다른 계정의 설정 폴더는, 앞에 적은 폴더가 아니면 통째로 읽지 못합니다. 링크인 곳은 세션이 시작할 때 링크가 가리키는 곳에서 읽지 못하고, 워크트리나 저장소의 git 폴더가 이런 곳 안에 있으면 그 둘은 다시 읽을 수 있게 해 줍니다. 이 파일 가운데 하나가 필요한 단계를 만난 역할은 보고에 그 단계를 적으라는 말을 듣고, 사람은 그 단계를 자기 터미널에서 돌립니다. 거기에는 Owlery의 샌드박스가 걸리지 않습니다. 사람의 git 설정이 이런 곳에 있는 키로, 또는 키를 가진 에이전트를 거쳐 서명하게 하는 커밋도 그런 단계입니다. 키도 에이전트의 소켓도 막히므로 git은 커밋을 만들지 않으며, 키 파일이 없다고 말하기도 합니다. crafter는 자기 작업을 스스로 커밋하므로, 그런 저장소에서는 서명이 켜져 있는 동안 커밋하지 못합니다. `git config commit.gpgsign false`가 그 저장소의 서명을 끕니다. `pnpm run role:refusal`과 그 옆의 스크립트들이 이런 곳에 둔 대역 파일을 명령과 파일 도구로 읽어 봅니다. 다른 곳에 둔 자격 증명은 명령이 여전히 읽을 수 있고, 명령은 루프백에서 듣는 다른 서비스에도 여전히 모두 닿습니다.

## Statements of a rewritten fact

### R1 What a role session's commands are refused the reading of

*Scope* items 1 and 2, with H1 and H2: the reads a launch refuses were the daemon's run folder alone, and now hold the places.

```
git grep -n -e 'denyRead' -e 'unread' -- apps/desktop/src/daemon/role-grants.ts apps/desktop/src/daemon/daemon-role-sessions.ts apps/desktop/src/daemon/adapters/adapter.ts apps/desktop/src/daemon/adapters/claude.ts apps/desktop/src/daemon/adapters/claude-roles.ts apps/desktop/test/daemon-role-sessions.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/role-grants.test.ts apps/desktop/test/role-session.test.ts apps/desktop/test/role-session-cases.ts
git grep -n -e 'other files, and reaches' -e 'stays refused' -e 'reads in the daemon' -e 'back nothing a command' -e '다른 파일을 여전히' -e '여전히 읽지 못합니다' -- docs apps/desktop/src/daemon/adapters/claude.ts
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Agent adapters* "A command still reads the person's other files" | rewritten |
| `docs/architecture.ko.md` *에이전트 어댑터* "명령은 사람의 다른 파일을 여전히" | rewritten |
| `docs/architecture.md` *Agent adapters* "The rest of that config folder stays refused" | rewritten |
| `docs/architecture.ko.md` *에이전트 어댑터* "그 설정 폴더의 나머지는" | rewritten |
| `docs/architecture.md` *Role sessions run detached from the user's environment* "Writes of a command outside the role's place, its reads in the daemon's run folder" | stands: the row says what the launch's own sandbox block takes out and what a run showed, and the run folder's reads are refused as before |
| `apps/desktop/src/daemon/role-grants.ts` "The places a role session's commands write in and are refused, by the role's grant" | rewritten: it names the run folder as what the commands may not read |
| `apps/desktop/src/daemon/role-grants.ts` "The places a role session's commands may write in, are refused, and may not read" | stands: it names no place |
| `apps/desktop/src/daemon/daemon-role-sessions.ts` "Every role's commands read no file of the run folder" | rewritten |
| `apps/desktop/src/daemon/adapters/adapter.ts` "`commands`, which the daemon gives with every role" | rewritten: it names the places, `own` and what the adapter adds |
| `apps/desktop/src/daemon/adapters/claude.ts` "they read no file of `sandbox.denyRead` but in `sandbox.allowRead`" | rewritten: it gives the daemon's port and token as what is kept |
| `apps/desktop/src/daemon/adapters/claude.ts` "A command reads no file of `denyRead`, which holds the daemon's run folder" | rewritten |
| `apps/desktop/src/daemon/adapters/claude.ts` "They read no file of the folders `commands` names unread" | rewritten: it says what `start` adds and gives back |
| `apps/desktop/src/daemon/adapters/claude.ts` "back nothing a command was refused", the end of the sentence on a config folder outside the run folder | rewritten |
| `apps/desktop/src/daemon/adapters/claude.ts` "of the config folder stays refused, its `.claude.json` among it" | rewritten: the comment it stood in went to `apps/desktop/src/daemon/adapters/claude-login-places.ts` |
| `apps/desktop/test/daemon-role-sessions.test.ts` "const unread = [realpathSync(runDir)];" | rewritten |
| `apps/desktop/test/claude-role-launch.test.ts` "bounds each role's commands to the places it was given", its expected `denyRead` | rewritten |
| `apps/desktop/test/claude-role-launch.test.ts`, each expectation that opens "expect(readFileSync(join(folder, \"args\")" | rewritten where the launch it expects states the reads the adapter refuses |
| `apps/desktop/test/claude-role-launch.test.ts` "The places a case's role launch is given for its commands" | stands: a helper that names no read |
| `apps/desktop/test/role-grants.test.ts`, the case that gives `unread: ["/run"]` | stands: the grant's places pass on what they are given |

### R2 Whether a command reaches a login in the Keychain

The second item of `## Rule changes` for each edition, with group 3 of H1.

```
git grep -n -i -e 'keychain' -e '키체인' -- docs/architecture.md docs/architecture.ko.md apps/desktop/src/daemon
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Agent adapters* "On macOS the CLI keeps the account's login in the Keychain, which the refused read does not hold" | rewritten |
| `docs/architecture.ko.md` *에이전트 어댑터* "macOS에서 CLI는 계정의 로그인을 키체인에 두며" | rewritten |
| `apps/desktop/src/daemon/adapters/claude.ts` "CLI keeps the login in the Keychain, which no read of" | rewritten |
| `docs/architecture.md` *Authentication of the Claude adapter* "Owlery reads no credential file and no Keychain entry", with the same of `docs/architecture.ko.md` | stands: it is about what Owlery's own code reads |
| `docs/architecture.md` *Reading usage limits* "The app could read the user's login token", with the same of `docs/architecture.ko.md` | stands: it is about what Owlery's own code reads |
| `docs/architecture.md` *Role sessions run detached from the user's environment* "**`--bare` is not used.**", with the same of `docs/architecture.ko.md` | stands: it is about what the CLI reads |
| `docs/architecture.md` *State lives in three places* "The CLI keeps its own state in such a folder", with the same of `docs/architecture.ko.md` | stands: it says where the login is kept |
| `docs/architecture.md` *Connecting from outside: phones and other machines* "The phone keeps its keys in the Keychain", with the same of `docs/architecture.ko.md` | stands: it is the phone's keychain |

## Removes

- nothing
  why: the work adds places to the reads a launch refuses, and takes no unit, case, rule or copy out of the tree; the statements it rewrites are those of `## Statements of a rewritten fact`.

Framed 2026-12-25 by framer, before the build.
