# Design: a role session commits where commits are signed

The tree as read at `b7ab18e64084b3339c344be27be1555a797272d6`.

## Scope

"Signing" is git's own: the settings by which git puts a signature on a commit or a tag without being asked on the command line, with an SSH key or through GPG. "A role session" is a session the daemon launches as a role, whose commands run in the sandbox of `docs/architecture.md` *Agent adapters*.

In:

1. **Git signs nothing a role makes.** The git settings a role session's commands run with are a new subject, and it lives in `apps/desktop/src/daemon/role-signing.ts`. Every role's launch, for each pair of the protocol, gives its commands the settings of H1, so a commit is made unsigned and git starts no signing program (S1 to S4). The settings join a role's launch alone: the launch with no role, the sign-in command and the reads of the CLI's version keep the environment they have.
2. **The head of a role session says so.** It tells the role that git signs none of its commits or tags, that it asks for no signature, and that a step whose rule asks for a signed commit is named in its report (S6).
3. **The person is told once for a work item.** The daemon's own chain records one decision in the work item's record, marked heavy, where a stage's session committed on the branch while git's settings sign commits there (S7 to S10). The read runs as the stage ends, over a repository the stage left in the worktree (#470) too, since neither of its gits enters one, and the decision then waits in the stage's own commit until the person continues. The read of those settings and the decision live in the module of item 1.
4. **A run on the real path shows it.** The crafter's legs of the second case of `apps/desktop/test/role-session.test.ts`, which the scripts `role:refusal:crafter:build` and `role:refusal:crafter` start, plant a signing key in the `.ssh` of the case's own home and turn signing on in that home's git settings, and the command's commit is made (S1, S5).
5. **The documents say who signs** (`## Rule changes`), and a case reads both editions for each setting of H1. The build adds each new test file that holds one of these rules to the `check:` line under the paragraph it writes.

Out, each with why:

- **A signature on a role's commit, by the daemon after the session or with a key of Owlery's own.** A person's signature says that the person stands behind the text, and no person has read a role's commit when it is made. A signature added after the session gives every commit of the stage a new id, which `docs/architecture.md` *Records are committed to the repository* forbids ("No stage of the Owl Chain rewrites a commit"). The choice is the owner's: Q1 of `frame/questions.md`, with this scope as its default.
- **How Owlery's own commits are signed.** The daemon makes those of a work item's branch outside the sandbox with the person's git settings as they are, so they are signed where those settings sign (`frame/grounding.md` F3). A release's settle commits through `git commit-tree`, which signs nothing by a setting, and so it did before the work. The work changes none of it, states it in the documents, and holds it by S10.
- **A command that asks git for a signature itself**, as `git commit -S` does. It fails as before where the key or the agent is refused (S4): the refusal is #285's, and the second item of the issue's *Done when* keeps it.
- **A session in a pane.** No sandbox of Owlery's holds it, so git signs there as the person's settings say.
- **What a rule that requires signed commits refuses at the push or the merge.** GitHub's refusal reaches the person as any refused push or merge does. The decision of item 3 tells the person before that.
- **A command that verifies a signature**, as a merge under `merge.verifySignatures` does. It reads the signers' list or the keyring in a refused place, and the issue is about making a commit.
- **A run with `gpg` itself.** No machine of this run holds `gpg` (`frame/grounding.md` F9). S2 runs git with a stand-in for the signing program, and Q2 of `frame/questions.md` holds the run with the real one.
- **A platform other than macOS.** No role session has run on one.

## User scenarios & acceptance *(mandatory)*

"The settings sign" means that `commit.gpgsign` reads true where git reads its settings for the worktree: the repository's own config or the person's.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. A commit where an SSH key signs | Given a role session of any pair, and settings that sign with an SSH key in a place the launch refuses, when a command of the session runs `git commit`, then the commit is made, it carries no signature, and no file of git's config was written. | A case over every pair holds that the launch gives the settings of H1. A case runs git with those settings in a repository and a home of its own, with a key of its own. The run of *Scope* item 4 holds the commit in the real sandbox. |
| S2. A commit where GPG signs | Given the same with `gpg.format` `openpgp` or unset, when a command commits, then git starts no signing program and the commit is made unsigned. | A case with a stand-in program named by `gpg.program`, which writes a file where it is started: without H1 the program is started and no commit is made, with H1 it is not started and the commit is made. |
| S3. The repository's own config signs | Given `commit.gpgsign` true in the repository's own config, when a command commits, concludes a merge or makes an annotated tag where `tag.gpgsign` or `tag.forceSignAnnotated` is true, then each is made unsigned: the launch's settings stand above the repository's and the person's. | Cases of the same file as S1's, one for each of the three. |
| S4. A command asks for a signature | Given a role session, when a command passes `-S` to `git commit`, then git starts the signing program as it did before the work, and where the key or the agent is refused no commit is made. | A case with the settings of H1 and a signing program that fails: `git commit -S` makes no commit. |
| S5. No role reads a key or uses the agent | Given the work built, when a role session starts, then the places its commands are refused the reading of and the sockets they reach are those of the tree before the work. | The cases that state a launch's places whole stand unchanged. The run of *Scope* item 4 holds that the command's read of the planted private key is refused while its commit is made. |
| S6. A role is told | Given a role session, when it starts, then its head says what *Scope* item 2 gives. | A case on the head's text for each pair. |
| S7. The person is told | Given the daemon's own chain, settings that sign, a work item whose record holds no such decision, and a stage whose session added a commit to the branch, when the daemon commits the stage's record, then the record holds one decision of the kind `local`, by `owlery`, with a `heavy:` line. It says that the commits a role session makes on this branch are not signed, that Owlery's own are signed by the person's git, and that a rule that requires signed commits refuses the role's. The window shows it as it shows every heavy decision. | A case through the daemon's chain on the fake adapter, in a repository whose config signs with a key of the case's own. |
| S8. The person is told once | Given a record that holds that decision, in any state, when a later stage's session commits, then no second one is recorded. | A case that runs two such stages and counts the decisions. |
| S9. Nothing to tell | Given settings that do not sign, a read of the settings that fails, or a stage whose session added no commit, when the stage ends, then no such decision is recorded and the stage ends as it would without the read. | Cases for the three. |
| S10. Owlery's own commit | Given settings that sign with a key the daemon's git can read, when the daemon commits a stage's record, then that commit carries a signature. Where git refuses the commit, the chain stops with git's words, as `docs/architecture.md` *Code runs the order, the orchestrator judges* states for every refused commit of a record. | The case of S7 reads the record commit's header for a signature. |
| S11. An earlier build's session and record | Given a role session an earlier build started, when the update lands, then that session keeps its launch until it ends. Given a record an earlier build wrote, then it holds no such decision, and the first stage after the update that meets S7 records it. No stored format changes. | By reading: the settings reach a session in its launch alone, and the decision is a block of the form the record holds already. |
| S12. Two stages at once, and a stage that is cut | Given stages of two work items at once, then each records in its own record. Given a stage whose commit of its record was cut off, then the decision travels with that record as each decision of the kind `local` does. Given a stage the daemon's end cut before that, then the next stage that writes reads its commits too and records the decision. Given a stage that stopped on a repository it left in the worktree, then its own commit holds the decision once the person continues, and a commit the person made meanwhile is not told of. | The cases of the cut stage's commit hold the carrying of such decisions. A case through the daemon's chain for the stage cut before that, and cases for the stage that stopped on such a repository: a fix pass, a build on a route with no review, and a person's own commit after the stop. |

## User flow

The work changes a flow a user follows, and it owes `user-flow.md`. The user is a person whose git signs commits and who hands a work item to the daemon's chain. Before the work the chain stopped at the crafter's first commit, and the person turned signing off for the repository. After it the chain builds and reviews, the work item's line shows one heavy decision that says the role's commits are not signed, and the person reads it before a delegated merge goes on.

## What the daemon could do beyond the issue

- **Sign a role's commits with a key of Owlery's own.** The daemon could keep one signing key for the machine and have git sign each role's commit with it, so a commit says which party made it. GitHub would show such a commit as not verified until the person adds the public key to their account. It is the third option of Q1.
- **Name the unsigned commits before a push that a rule would refuse.** The daemon reads each repository's branch rules through `gh` where it merges, so it could say on the work item's line, before the push, that the base requires signed commits and which commits of the branch carry none.
- **Say why the daemon's own commit was refused where the signing failed.** A daemon the app started from the Finder may reach no agent that a terminal reaches, and its commit of a record then stops the chain with git's words. The daemon could read those words for a signing failure and say what the person does.
- **Mark each commit of the branch's list as signed or not.** The window lists a branch's commits already, and the daemon could read each commit's header for a signature without checking it.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The settings a role's launch gives its commands: `commit.gpgsign`, `tag.gpgsign` and `tag.forceSignAnnotated`, each `false`. They reach git in each command as the environment names `GIT_CONFIG_COUNT=3`, `GIT_CONFIG_KEY_0=commit.gpgsign`, `GIT_CONFIG_KEY_1=tag.gpgsign`, `GIT_CONFIG_KEY_2=tag.forceSignAnnotated` and `GIT_CONFIG_VALUE_0`, `GIT_CONFIG_VALUE_1` and `GIT_CONFIG_VALUE_2`, each `false`, which git reads above the repository's config and the person's. The session's environment is cleared before it, so no count of the person's is added to. | git, in each command of a role session. Phase 2, for the document's case and the changelog. A person, in `docs/architecture.md` *Agent adapters*. |
| H2 | The module of *Scope* item 1 stands at `apps/desktop/src/daemon/role-signing.ts`, and the read of the settings and the decision of *Scope* item 3 join it. | Phase 2. |

## Rule changes

- change
  file: docs/architecture.md
  section: Agent adapters
  from: A commit that the person's git settings sign with a key in one of these places, or through an agent that holds the key, is such a step: the key and the agent's socket are both refused, so git makes no commit, and it may say that the key's file does not exist. A crafter commits its work itself, so in such a repository it makes no commit while signing is on there, and `git config commit.gpgsign false` turns it off.
  to: A signature is no such step, because git signs nothing a role makes. The launch gives every role's commands the git settings `commit.gpgsign`, `tag.gpgsign` and `tag.forceSignAnnotated`, each `false`, above the repository's and the person's own, so git starts no signing program, with an SSH key or with GPG, and the commit is made unsigned. A person's signature says that the person stands behind the commit, and no role is given the key or the agent to say it with. A command that asks git for a signature itself, as `git commit -S` does, still fails where the key or the agent is refused, and the role's head says to ask for none. The daemon makes Owlery's own commits on a work item's branch outside the sandbox, with the person's git settings as they are, so they are signed where those settings sign. A branch a chain built there holds both kinds, and GitHub blocks an unsigned commit on a branch that requires signed commits. `pnpm run role:refusal:crafter:build` and `pnpm run role:refusal:crafter` commit with an SSH key of the case's own in the refused `.ssh`. For GPG, a case runs git with a stand-in for the signing program, and `gpg` itself was not run.
- change
  file: docs/architecture.md
  section: Role sessions run detached from the user's environment
  from: and `CLAUDE_CONFIG_DIR` where the session's account has a config folder or the person's login shell holds one)
  to: `CLAUDE_CONFIG_DIR` where the session's account has a config folder or the person's login shell holds one, and for a role the git settings that turn signing off, as `GIT_CONFIG_COUNT` with its keys and values ([Agent adapters](#agent-adapters)))
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: A stage's edit of a `.env` file is marked heavy, whether or not git ignores the file and whether or not a commit carries it, unless the repository names the file as one it commits on purpose ([Records are committed to the repository](#records-are-committed-to-the-repository)).
  to: A stage's edit of a `.env` file is marked heavy, whether or not git ignores the file and whether or not a commit carries it, unless the repository names the file as one it commits on purpose ([Records are committed to the repository](#records-are-committed-to-the-repository)). The first stage of a work item whose session commits where the person's git settings sign commits is marked heavy too, once for the work item: its decision says that the commits a role session makes on the branch are not signed, and no later commit adds a signature to one ([Agent adapters](#agent-adapters)). The stage's commits are read as it ends, over a repository it left in the worktree too, since neither `git config --get` nor `git log --format=raw` enters one.
- change
  file: docs/architecture.ko.md
  section: 에이전트 어댑터
  from: 사람의 git 설정이 이런 곳에 있는 키로, 또는 키를 가진 에이전트를 거쳐 서명하게 하는 커밋도 그런 단계입니다. 키도 에이전트의 소켓도 막히므로 git은 커밋을 만들지 않으며, 키 파일이 없다고 말하기도 합니다. crafter는 자기 작업을 스스로 커밋하므로, 그런 저장소에서는 서명이 켜져 있는 동안 커밋하지 못합니다. `git config commit.gpgsign false`가 그 저장소의 서명을 끕니다.
  to: 서명은 그런 단계가 아닙니다. 역할이 만드는 것에는 git이 서명하지 않기 때문입니다. 실행은 어느 역할의 명령에든 git 설정 `commit.gpgsign`, `tag.gpgsign`, `tag.forceSignAnnotated`를 모두 `false`로, 저장소의 설정과 사람의 설정보다 앞서게 줍니다. 그래서 git은 SSH 키로든 GPG로든 서명 프로그램을 띄우지 않고, 커밋은 서명 없이 만들어집니다. 사람의 서명은 그 사람이 그 커밋을 보증한다는 뜻이므로, 어느 역할에도 그 말을 할 키나 에이전트를 주지 않습니다. `git commit -S`처럼 명령이 직접 서명을 요구하면 키나 에이전트가 막힌 곳에서는 여전히 실패하며, 역할 세션의 머리말은 서명을 요구하지 말라고 알려 줍니다. 작업의 브랜치에 남기는 Owlery 자신의 커밋은 데몬이 샌드박스 밖에서 사람의 git 설정 그대로 만들므로, 그 설정이 서명하게 하는 곳에서는 서명됩니다. 그런 저장소에서 체인이 만든 브랜치에는 두 가지 커밋이 함께 있고, GitHub는 서명된 커밋을 요구하는 브랜치에서 서명 없는 커밋을 막습니다. `pnpm run role:refusal:crafter:build`와 `pnpm run role:refusal:crafter`는 막힌 `.ssh`에 케이스가 만든 SSH 키를 두고 커밋합니다. GPG는 서명 프로그램 자리에 대역을 두고 git을 돌리는 케이스가 있으며, `gpg` 자체는 돌려 보지 않았습니다.
- change
  file: docs/architecture.ko.md
  section: 역할 세션은 사용자 환경에서 떼어 띄웁니다
  from: 그리고 세션의 계정에 설정 폴더가 있거나 사람의 로그인 셸에 값이 있을 때의 `CLAUDE_CONFIG_DIR`)
  to: 세션의 계정에 설정 폴더가 있거나 사람의 로그인 셸에 값이 있을 때의 `CLAUDE_CONFIG_DIR`, 그리고 역할에는 서명을 끄는 git 설정을 담은 `GIT_CONFIG_COUNT`와 그 키와 값([에이전트 어댑터](#에이전트-어댑터)))
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 단계가 `.env` 파일을 고친 것은 git이 그 파일을 무시하든 아니든, 커밋이 그것을 담든 아니든 무거운 결정으로 표시하며, 저장소가 일부러 커밋한다고 이름 붙인 파일만 예외입니다([기록은 저장소에 커밋합니다](#기록은-저장소에-커밋합니다)).
  to: 단계가 `.env` 파일을 고친 것은 git이 그 파일을 무시하든 아니든, 커밋이 그것을 담든 아니든 무거운 결정으로 표시하며, 저장소가 일부러 커밋한다고 이름 붙인 파일만 예외입니다([기록은 저장소에 커밋합니다](#기록은-저장소에-커밋합니다)). 사람의 git 설정이 커밋에 서명하게 하는 곳에서 세션이 커밋한 첫 단계도 작업마다 한 번 무거운 결정으로 표시합니다. 그 결정은 그 브랜치에서 역할 세션이 만드는 커밋에 서명이 없다고 말하며, 나중의 어떤 커밋도 그런 커밋에 서명을 더하지 못합니다([에이전트 어댑터](#에이전트-어댑터)). 단계의 커밋은 단계가 끝날 때 읽고, 단계가 워크트리에 저장소를 남겼을 때에도 그렇습니다. `git config --get`도 `git log --format=raw`도 그 저장소에 들어가지 않기 때문입니다.

## Statements of a rewritten fact

### R1 What a commit the person's git signs does in a role session

*Scope* item 1 with H1, and the first item of `## Rule changes` for each edition: such a commit was not made, and is now made unsigned.

```
git grep -n -i -e 'gpgsign' -e 'settings sign' -e 'signing' -e '서명' -- docs apps/desktop/src apps/desktop/role-bundle
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Agent adapters* "A commit that the person's git settings sign with a key in one of these places" | rewritten |
| `docs/architecture.ko.md` *에이전트 어댑터* "사람의 git 설정이 이런 곳에 있는 키로" | rewritten |
| `docs/architecture.md` *Records are committed to the repository* "Git runs the repository's hooks and its signing in a process group of its own", with the same of `docs/architecture.ko.md` | stands: it is about a commit Owlery's code makes, which the work leaves as it is |
| `docs/architecture.md` *Authentication of the Claude adapter*, the line the search printed | stands: it is about signing in to an account |
| `docs/architecture.md` and `docs/architecture.ko.md` *Platforms and their order*, each line the search printed there | stands: each is about the signature of the app's own build |
| `docs/design.ko.md`, `docs/product.md`, `docs/product.ko.md` and `docs/roadmap.ko.md`, each line the search printed | stands: each is about the signed app, a release, or a signature on the inspection record |
| `docs/testing.md` "The suite's git reads no person's configuration", with the same of `docs/testing.ko.md` | stands: it is about the suite's git |
| `apps/desktop/src/package/package.ts` and `apps/desktop/src/renderer/sign-in-pane.ts`, each line the search printed | stands: the app's own signature, and signing in |

### R2 The environment a role session's launch is given

*Scope* item 1 with H1, and the second item of `## Rule changes` for each edition: a role's launch was given five names and the config folder, and is now given the names of H1 as well.

```
git grep -n -e 'CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD' -e 'five names' -e 'passes only what is needed' -e '필요한 것만 넘김' -- docs apps/desktop/src apps/desktop/test
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Role sessions run detached from the user's environment* "The daemon clears the environment and passes only what is needed" | rewritten |
| `docs/architecture.ko.md` *역할 세션은 사용자 환경에서 떼어 띄웁니다* "데몬이 환경 변수를 비우고 필요한 것만 넘김" | rewritten |
| `docs/architecture.md` *Role sessions run detached from the user's environment* "**The repository's `CLAUDE.md` is read, and the repository's settings are not.**", with the same of `docs/architecture.ko.md` | stands: it names one variable and what it does |
| `apps/desktop/src/daemon/adapters/claude.ts` "The environment of a headless session: five names" | rewritten: it says that a role's launch adds the names of H1 |
| `apps/desktop/test/claude-adapter.test.ts` "launches the CLI the shell found, in the folder, with the flags and the five names" | stands: its launch has no role |
| `apps/desktop/test/claude-adapter.test.ts` "runs the CLI the shell found with --version alone and a session's five names" | stands: a read of the version |
| `apps/desktop/test/claude-adapter.test.ts`, the expectation of what `signIn` gives | stands: the sign-in command |
| `apps/desktop/test/claude-launch.test.ts`, the two cases whose titles name the five names, and the case "gives a UTF-8 locale where the daemon inherited none" | stands: each holds the names every launch shares |
| `apps/desktop/test/layers.test.ts` "is read in one spelling" | stands: the five names of a layer |

## Removes

- nothing
  why: the work adds settings to a role's launch and a decision to a stage's record, and takes no unit, case or copy out of the tree; the sentences it replaces are those of `## Statements of a rewritten fact`.

Framed 2026-12-25 by framer, before the build.
