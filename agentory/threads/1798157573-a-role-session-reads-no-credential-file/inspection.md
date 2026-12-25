# Inspection: 1798157573-a-role-session-reads-no-credential-file

`<scratch>` is this inspection's scratch folder, and `<clone>` a clone of the repository in it at the audited commit. Every probe ran over files, a keychain and logins with made-up content under a home of its own. None opened, listed or searched a credential of the machine.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The system refuses a command's reads of the places, and the shell snapshots of a refused config folder stay readable | `docs/architecture.md:147`, `trail/phases/phase-2.md` *What each version did* | `node --experimental-strip-types <scratch>/test_tmp_cli2.mts` | holds: Claude Code 2.1.341, given the launch's form of sandbox settings and a stand-in model, printed the planted files of `.ssh`, `.codex/auth.json` and another account's folder where the settings left them readable. With the places refused, each of them, the `.credentials.json` of `.claude` and the listing of `.ssh` ended `Operation not permitted`, and a file of the account's `shell-snapshots` was read. |
| A command that is refused `Library/Keychains` is given no item of a keychain file in it | `docs/architecture.md:147` | the same run, with a planted keychain named by its path | holds: the item was printed with the folder readable, and `security` ended with exit 44 with it refused |
| A worktree and a git folder inside a refused place stay readable, the rest of the place stays refused, and a crafter commits there | `changelog.md:7`, `frame/design.md` C4 | `node --experimental-strip-types <scratch>/test_tmp_own.mts` | holds: on Claude Code 2.1.341, under `.claude` and under `.ssh` of the planted home, the file was read, written and committed, and a file beside the worktree was refused |
| A package manager whose config stands in one of the places runs without that config | `changelog.md:8` | `node --experimental-strip-types <scratch>/test_tmp_cli.mts` | does not hold: with a planted `.npmrc` refused, `npm run t` ran its script. `yarn run t` of Yarn 1.22.19 ended with exit 1 and "EPERM: operation not permitted, open '…/.npmrc'", and ran no script. With the file readable it ran it. `yarn --no-default-rc run t` ran it with the file refused. |
| A role session's command reaches no host but the loopback, so none of the logins serves it | `docs/architecture.md:147`, `docs/architecture.ko.md:147`, `apps/desktop/src/daemon/credential-places.ts:29` | the same run | does not hold: a server on 127.0.0.1 accepted the planted login of `.netrc` from the sandboxed command where the file was readable, and got none where it was refused. `kubectl` could not load a `.kube/config` that names a cluster on 127.0.0.1. |
| Eight breaks of `credential-places.ts` and eight of `claude-login-places.ts` each turn a case red | `trail/phases/phase-1.md` | `bash <scratch>/mut.sh`, in `<clone>`, over `test/credential-places.test.ts` | holds for the three sampled: `.netrc` taken out of the list, a place named without its real path, and nothing given back inside a place. The file passed unbroken, 11 cases. |
| The case over both editions was seen red | `trail/phases/phase-2.md` | the same script, with `.codex/auth.json` taken out of the English rule | holds: the case failed and named the missing place |

The breaks of the calls in `claude.ts`, `daemon-role-sessions.ts` and `claude-roles.ts` were not run again: the run waited for the machine's slots behind other work items' runs until it was stopped. The calls were read. `pnpm run role:refusal` was not run again either, since its case asks `security` for the person's own list of keychains; the runs above answer for what it shows.

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| The sandbox denies each role the reading of the person's credential files | `apps/desktop/src/daemon/daemon-role-sessions.ts#RoleSessionsSubject.commandsOf`, `apps/desktop/src/daemon/adapters/claude-login-places.ts#commandReads` | holds: every pair's launch is given the places |
| with the list stated | `docs/architecture.md:147`, `docs/architecture.ko.md:147` | holds: both editions name each place and say that a credential kept anywhere else stays readable |
| and a run that shows a read refused | `apps/desktop/test/role-session.test.ts`, and the first row of the table above | holds |
| The owner's second comment: a command cannot read a Claude Code login from the Keychain, or the document says why it can and what that exposes | `docs/architecture.md:147` | holds for a keychain file under the refused folder. The document says that whether the system's service hands over an item without a read of that folder is not known. |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `frame/design.md` C8, "A package manager that cannot read its user config goes on without it." | Yarn 1 stops with exit 1, as the row above shows. `frame/grounding.md` F7 tried npm and pnpm alone. |
| `frame/plan.md` *Alternatives considered*, "the second serves no command that reaches no host" | A login for a server on the loopback serves a command, as the row above shows. |

```aicd
target: 7db594c2a254e2caea442374e7ba021ed4a3ac76 against 94d1aa6d4f58e724f10e8884a6b876a5a6a6ec91
Verdict: withheld reason: four sentences promise or state what HEAD does not hold. (1) `changelog.md:8`, by the crafter, "A package manager whose config stands in one of these places runs without that config in a role session." is false for Yarn 1, which runs no script while the home holds an `.npmrc`; write "npm and pnpm run without the settings of an `.npmrc` in your home. Yarn 1 runs no script in a role session while your home holds an `.npmrc`, unless it is called with `--no-default-rc`." (2) `changelog.md:1`, "a role session's commands read none of your credential files" is contradicted by `apps/desktop/src/daemon/credential-places.ts:8`, whose list is a sample, and by the changelog's own line 5; write "# Changelog: a role session's commands no longer read the usual places of your logins and keys". (3) `changelog.md:5`, "the logins of package and container registries" is wider than the list, which holds `.npmrc` and `.docker/config.json` and leaves `.pypirc` and `.cargo/credentials.toml` readable; write "the logins that `.npmrc` and Docker's `config.json` hold, those of Kubernetes, of GitHub's CLI and of git over HTTPS". (4) `docs/architecture.md:147`, "a role session's command reaches no host but the loopback, so none of them serves it" is false for a server on the loopback, such as a local cluster or registry, and so are `docs/architecture.ko.md:147` "이 파일들을 쓸 일이 없습니다" and `apps/desktop/src/daemon/credential-places.ts:29` "so none of them serves it"; write "a role session's command reaches no host but the loopback, so they serve it only for a server on this machine, such as a local cluster or registry, and a step that needs such a login is left to the person", in Korean "역할 세션의 명령은 루프백 말고는 어느 호스트에도 닿지 못하므로, 이 파일들은 이 컴퓨터에서 도는 클러스터나 레지스트리 같은 서버에만 쓰이고, 그런 로그인이 필요한 단계는 사람에게 남습니다", and in the comment "so they serve it only for a server on this machine, and a step that needs one is left to the person."
```
