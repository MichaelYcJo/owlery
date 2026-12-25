# Review round 1: 1798157573-a-role-session-reads-no-credential-file

```aicd
target: c6b406e36 against release/next
```

`<scratch>` is this round's scratch folder. Every probe ran over files with made-up content under a home of its own, and none opened a credential of the machine.

## Findings

### 1. A crafter whose person signs commits with an SSH key commits nothing, and no text tells the person so

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:147`, `docs/architecture.ko.md:147`, `agentory/threads/1798157573-a-role-session-reads-no-credential-file/changelog.md:8`, `apps/desktop/src/daemon/credential-places.ts:20`
evidence: executed `bash <scratch>/test_tmp_sign.sh`, `git grep -n -i -e 'gpgsign' -e 'signingkey' -e 'signs with' -e 'signed commit' -- docs apps/desktop/src apps/desktop/role-bundle agentory/threads/1798157573-a-role-session-reads-no-credential-file`, `git grep -l -e 'says so in its report, and the person runs that step' -e '그 단계를 적고, 사람은 그 단계를' -e 'A step that needs such a file is left to you'`
```

Why it matters: git signs each commit of a person who sets `commit.gpgsign` with `gpg.format` `ssh` and a key in `.ssh`. A crafter commits its phase and each fix itself (`apps/desktop/role-bundle/agents/crafter.md:93`, `:185`), with the person's git settings, and no code of the daemon turns signing off. In the probe a planted repository, a planted home and a planted key gave a signed commit where `.ssh` was readable. With `.ssh` refused, `git commit` ended with exit 128 and made no commit. So every build and every fix pass of that person stops at its first commit, not at one odd step.

What the person has to go on is misleading twice. git prints `Couldn't load public key …/.ssh/sign.pub: No such file or directory?`, which names a missing file and not a refusal. The rule and the changelog say only that a step that needs one of these files is run in a terminal, which reads as a rare step and offers no way to let the crafter go on.

`frame/plan.md` *Alternatives considered* accepts that a signature with a key of `.ssh` fails, "and no such build was met", so this finding does not ask for the key to be readable. `frame/grounding.md` F7 ran `git commit` with `.ssh` refused and no signing set, so it did not meet the case. By F2, Claude Code 2.1.341 hides the private key by its own default. There the commit probably failed before this change too, and the versions before it are where the change breaks what worked. A signature through GPG or an SSH agent needs a socket outside the scratch folder, which the launch refused already, so the sentence below holds for those as well.

The first search printed no sentence of the policy documents, the role bundle or the changelog on signing. The two lines it printed under `apps/desktop/src` are on `log.showSignature`. The second lists the statements of what a person does: both editions, the changelog, and the `to:` texts of `frame/design.md` `## Rule changes`, which the orchestrator rewrites with them. Both are searches on words and so a sample.

```text
docs/architecture.md, after "and the person runs that step in a terminal of their own, where no sandbox of Owlery's holds it.":
A commit that the person's git settings sign is such a step: the key in `.ssh` or `.gnupg` is refused, and so is the socket of an agent that holds one, so git makes no commit and may say that the key's file does not exist. A crafter commits its work itself, so in such a repository it makes no commit until the person turns signing off there (`git config commit.gpgsign false`).

docs/architecture.ko.md, after "거기에는 Owlery의 샌드박스가 걸리지 않습니다.":
사람의 git 설정이 서명하게 하는 커밋도 그런 단계입니다. `.ssh`나 `.gnupg`에 있는 키를 읽지 못하고 키를 가진 에이전트의 소켓에도 닿지 못하므로 git은 커밋을 만들지 않으며, 키 파일이 없다고 말하기도 합니다. crafter는 자기 작업을 스스로 커밋하므로, 그런 저장소에서는 사람이 그 저장소의 서명을 끌 때까지(`git config commit.gpgsign false`) 커밋하지 못합니다.

changelog.md, after "and you run it in a terminal of your own.":
If your git settings sign every commit, a crafter cannot commit in that repository until you turn signing off there with `git config commit.gpgsign false`.

frame/design.md ## Rule changes: the same sentences in the last `to:` text of each edition.
```

```aicd
verdict: fixed c518a79bda2c74fe6dd3f1104bb039cb4e65563b
answer: Both editions, the changelog and the last `to:` text of each edition say that a commit the person's git settings sign makes no commit in a role session, and that a crafter commits nothing in such a repository until the person turns signing off there. The round's text was narrowed to a key in one of the refused places or an agent that holds the key, since a key kept anywhere else stays readable. The rule also says that the launch refuses the public keys, `known_hosts` and `allowed_signers` that Claude Code 2.1.341 leaves readable. Giving those three back was tried in a run of `role:refusal` on 2.1.341 with a key and an agent of the case's own: the sandbox took the exception, and `git commit -S` still ended with exit 128, since the agent's socket was refused, so it was not built and `gaps.md` *Not done* holds what the run showed. No signature through GPG was run. The finding's first search now prints, beside those places, `frame/design.md` *What the daemon could do beyond the issue*, `frame/grounding.md` F17 and a row of `frame/plan.md`, which stay true, and the two lines on `log.showSignature`. Its second prints the five places rewritten and this record.
```

## Confirmations

What matched: whether the change does what the issue asks. The list is stated in both editions of the rule and reaches every pair's launch (`apps/desktop/src/daemon/daemon-role-sessions.ts:425`, `apps/desktop/src/daemon/adapters/claude.ts:657`). The run that shows a refused read is `apps/desktop/test/role-session.test.ts:743`. The Keychain item the second comment adds is answered by the rule's sentence on what is not known.

What matched: whether what worked before still works, but for finding 1. The probes ran `git` and `npm run` with the places refused, and a commit, `git status` and `npm run` in a worktree under a refused `.claude`.

What matched: whether the tests protect the change. The diff's seams are the call of `commandReads`, the places and `own` of `commandsOf`, and the head's sentence. `trail/phases/phase-1.md` and `trail/phases/phase-2.md` hold a break of each with the case that failed, each replaced text is the seam, and each command runs the module the seam crosses into, so this round broke none again.

What still got through or did not, by name: under a profile of the form Claude Code writes, a read was refused by another case (`.SSH`, `.NpmRC`), by the data volume's path, through a link that stands inside a place, by a hard link, by a listing of the place, and in a place made after the start with another case. A state copy of Claude Code 2.1.341 stands in `backups/` of the config folder, which is refused.

A place that is a link whose target does not stand when the session starts is refused by the link's own path alone. A command that names the target's path reads it once it stands, as a volume mounted later does. `frame/design.md` C2 states this. The rule's "is refused where it leads" leaves it out, and "is refused where it leads when the session starts" would say it, with "세션이 시작할 때 링크가 가리키는 곳에서" in the Korean edition.

A place the environment moves, such as `AWS_SHARED_CREDENTIALS_FILE` or `XDG_CONFIG_HOME`, stays readable, and the rule's "A credential kept anywhere else stays readable to a command" covers it. A config folder the login shell names in `CLAUDE_CONFIG_DIR` and every kept account's folder are refused.

`apps/desktop/src/daemon/adapters/claude.ts:7` still imports `realpathSync`, whose one use the diff removed.

One subject: `apps/desktop/src/daemon/daemon-role-sessions.ts` it still holds the life of the headless role sessions, and the seven lines it grew by gather a launch's places from modules of their own.

One subject: `apps/desktop/test/role-session.test.ts` it still holds the runs of a role session on the real path, and the stand-ins the change adds stand in `apps/desktop/test/role-session-credentials.ts`.

The case `apps/desktop/test/role-session.test.ts:743`, which `case-candidates.mjs` names `gated`, stands: the five `role:refusal` scripts open its gate, the phase record holds their runs on two versions, and no case without the real CLI can show the system's refusal.

## Nits

| What differs | Location |
|---|---|
| The row on `adapter.ts` "`commands`, which the daemon gives with every role" says `stands`, and the diff rewrote that comment for the places, `own` and what the adapter adds. | `agentory/threads/1798157573-a-role-session-reads-no-credential-file/frame/design.md` *R1 What a role session's commands are refused the reading of* |
| The row on `claude.ts` "They read no file of the folders `commands` names unread" says `stands`, and the diff rewrote what that sentence says is given back. | `agentory/threads/1798157573-a-role-session-reads-no-credential-file/frame/design.md` *R1 What a role session's commands are refused the reading of* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the system's keychain service gives a command the person's own login item with the folder refused. It cannot be tried without the real item. | `docs/architecture.md:147` | the person |
| Whether Claude Code 2.1.329, the oldest supported version, starts a session whose refused reads name a place that does not stand. The runs were on 2.1.333 and 2.1.341, and the machine keeps no older one. | `agentory/threads/1798157573-a-role-session-reads-no-credential-file/trail/phases/phase-2.md` | the orchestrator |
| Whether `pnpm run` still runs with `.npmrc` refused. This round's leg failed in the package manager's own shim before it read the file. | `agentory/threads/1798157573-a-role-session-reads-no-credential-file/frame/grounding.md` F7 | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `bash <scratch>/test_tmp_sb.sh` | Planted home under `sandbox-exec`. Reads of `.ssh`, `.npmrc`, `.kube` by path, by another case, by the data volume's path, through links and by a hard link each ended `Operation not permitted`; `npm run` ran its script; the `pnpm` and `yarn` legs failed in the shim's own cache folder. |
| `bash <scratch>/test_tmp_sign.sh` | With `.ssh` readable, a signed commit, exit 0. With `.ssh` refused, `Couldn't load public key … No such file or directory?`, exit 128 and no commit. In a worktree given back under a refused `.claude`: commit exit 0, `npm run` exit 0. |
| `python3 -I <scratch>/test_tmp_bin.py`, `python3 -I <scratch>/test_tmp_bin2.py` | The text of the CLI 2.1.341 holds the profile line that lets a command read the metadata of folders, as the probes' profile has it. |
| `bash <scratch>/test_tmp_backup.sh` | The CLI 2.1.341, with a planted home and config folder, no network and a stub for `security`, wrote its state copy to `backups/` of the config folder and nothing beside the home. The first run stopped on a wrong argument order of the probe's. |
