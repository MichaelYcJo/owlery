# Design: a field a build does not know survives a write

The tree as read at `52b3183b8`.

The code and the two architecture documents were read with #281's branch laid over that commit, on 2026-12-23. *Overlap with the release* of `frame/plan.md` says how the build takes #281.

## Scope

An *unknown field* here is a key of a JSON object in one of the daemon's files that the running build neither reads nor knows as retired. An *entry* is an object that stands for one thing a person has: a repository, a group, a work item, an account. An *inner value* is an object inside an entry that the daemon replaces whole when it changes: a work item's setup, chain, pull request, worktree size, route, route change or ports, and one pull request in a repository's `hotfixPullRequests` or `hotfixMerges`.

In:

1. One module of its own, `apps/desktop/src/daemon/unknown-fields.ts`, decides which fields of a file are unknown, holds them beside what a store holds, and lays them over what the store writes (H1).
2. `apps/desktop/src/daemon/repositories.ts` writes back the unknown fields of `repositories.json`: beside the counts, in an entry, and in an inner value as long as the store still holds the value it read.
3. `apps/desktop/src/daemon/accounts.ts` writes back the unknown fields of `accounts.json`: beside the file's own fields, and in an account.
4. A retired field is not written back. `repositories.json` has two, `paneChain` of a repository and `reviewedAt` of a work item's chain, which an earlier build wrote. `accounts.json` has none.
5. The rule of `docs/architecture.md` and `docs/architecture.ko.md` that `## Rule changes` adds, and the comments of the two stores that say a field they do not know is left out.

### Which depth is safe

An unknown field written back can do harm in one way. A later build reads it beside a value that this build changed meanwhile, and takes the two for one state.

- **In an entry and beside the lists the field is kept, whatever else of the entry changes.** This is what the issue asks. The daemon cannot tell a field that a person gave from a field that describes another field, and a loss of the first cannot be undone. The rule in `## Rule changes` therefore tells a later build where to put a field.
- **In an inner value the field is kept only with the value it was written beside.** A chain that moved on, or a pull request that GitHub answered again, is another state. A later build's field from the state before it, such as why a chain waited, would then be false. While the store holds the value it read, the later build wrote both parts, so they agree.
- **A chain or a setup that the start reads as cut has changed.** The start reads a running chain as stopped and a running setup as failed, so an unknown field of either goes. An id that the start clears because it names a pane or a session of the daemon before is no such change.

### Out

- **`ready-worktrees.json`.** The person gives two things there, the switch and the command, and the build knows both. The rest is the state of a worktree that the daemon makes again, which is what an old field would misdescribe.
- **`budgets.json`, `limits.json`, `stage-models.json`, `stage-ranges.json` and `keep-awake.json`.** The daemon writes each only when the person changes that setting in the earlier build, or when it kept an unread one aside, whose kept copy holds every field. The loss is one setting the person can set again. The remaining files are text for #1306 in this frame's hand-back.
- **`line-comments.json`.** A comment's own unknown field is kept today, and every comment's text survives. A field beside the comments or beside the work items is dropped, and no loss of a comment follows. An unknown field in a comment's source or in a side makes the file unread, and that stays. Those two say which text the comment was written on, and a send puts them into a record in the person's repository. A build that ignored a field there could send the comment about another text. #281 keeps that file aside whole and says so.
- **`releases.json`, `panes.json` and `unsaved-edits/`.** The first two write unknown fields back today. The third is kept aside whole for one.
- **`last-look.json`, `record-times.json` and `agent-memory.json`.** The daemon notes each again.
- **A usage limit value and a history value in `accounts.json`.** The next session hands them over again.
- **A version in a file.** `frame/grounding.md` *Alternatives dropped* says why.
- **An app of a release before this work.** It drops the fields as it did. The work protects what builds after this one add.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| B1 an entry's field | Given a `repositories.json` with an unknown field beside the counts, in a repository, in a group and in a work item, when the daemon starts and a person pins the work item, then each field stands in the file as it was | a case that starts a `Daemon` on the file, pins through a client's message and reads the file |
| B2 a field in a value that stands | Given an unknown field in each kind of inner value, at its top or deeper, as in a chain's stage or a pull request's check, when another part of the work item or the repository changes, then the field stands. A second start and a second change leave it standing too | cases of the store |
| B3 a value put in place of another | Given B2, when the daemon stores another chain, pull request, setup, route, route change, size or block of ports, or null, then the file holds the new value alone, with no unknown field of the old one. The entry's own unknown fields stand | a case of the store for each kind of value |
| B4 a chain or a setup cut by the daemon's end | Given a chain that reads running and a setup that reads running, each with an unknown field, when the daemon starts and writes the file, then neither field stands, and the chain reads stopped and the setup failed as today | a case of the store |
| B5 an entry removed or added | Given unknown fields in two entries, when a person removes one and adds another, then the removed one's fields are nowhere in the file, the added one has none, and the other keeps its own | a case of each store |
| B6 a field the build knows and leaves out | Given a file whose repository has `settlesReleases` true, when the person turns it off, then the file does not hold it again. `paneChain` is gone at the next write | a case of the store; the case for `paneChain` in `apps/desktop/test/repositories.test.ts`, which stands |
| B7 an account's field | Given an `accounts.json` with an unknown field beside its own fields and in an account, when a limit value arrives for that account, the account is renamed, or another becomes the default, then each field stands | a case of the account store; a case that starts a `Daemon`, renames the account through a client's message and reads the file |
| B8 no client is sent one | Given B1 and B7, then no answer or message of the daemon to a client holds an unknown field, and the objects the stores give hold only the fields this build knows | the `Daemon` cases, which read `ready` and `inbox`; the case of `apps/desktop/test/repositories-file.test.ts` that opens "reads only the fields of the store", which stands |
| B9 the list alone | Given a `repositories.json` of an early build that is the list with no counts, when the store writes, then the unknown fields of its entries stand in the new form | a case of the store |
| B10 a file with no unknown field | Given a file this build wrote, or one of an earlier release, when the daemon starts and writes it, then the file holds what it holds today | the cases of both stores, which stand |
| B11 an unread file | Given a file the store could not read, when the daemon starts, then the new file holds no unknown field, and the kept file holds them all | a case of each store |
| B12 an earlier release | Given a file this build wrote with unknown fields, when a daemon of an earlier release starts on it, then it reads the file and drops them as today | the readings of both stores refuse no unknown field; a case holds that for this build's reading |
| B13 a write refused or cut | Given a write that fails, or a daemon that ends during it, then the file before it stands whole with its unknown fields, and the next change in the same daemon writes them again | a case of the store with a write that is refused; the write goes through `StateFile` as today |

## User flow

The work changes no flow a user follows: nothing the window shows or asks changes.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | What `repositories.json` and `accounts.json` hold after a write. Each file has the names, the form and the mode it has today. **Beside the file's own fields and in each entry:** every unknown field stands under its key with the value it was read with, whatever type that value has. A key this build knows is written from the store alone, so a field the store leaves out never comes back from the file. **In an inner value that holds an unknown field, and that the store holds as it read it:** the value means to a reader what it meant before the write, with every unknown field in its place. **In any other inner value:** what the store holds, alone. No version and no mark is added | a later build and an earlier one that start on the run folder; the person who opens the file |

## Rule changes

- add
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  to: **데몬은 `repositories.json`과 `accounts.json`에 있는, 자기 빌드가 모르는 필드를 파일에 다시 쓸 때 그대로 남깁니다.** 나중 빌드가 쓴 파일을 이전 빌드가 읽고 고쳐 쓰더라도 나중 빌드가 더한 필드가 사라지지 않게 하기 위해서입니다. 두 파일의 맨 위, 저장소, 그룹, 작업, 계정에 있는 이런 필드는 그 안의 다른 값이 바뀌어도 남고, 그 항목이 없어질 때 함께 없어집니다. 작업의 체인이나 PR처럼 데몬이 통째로 바꾸는 값 안에 있는 필드는 데몬이 읽은 그 값을 갖고 있는 동안만 남습니다. 데몬이 다른 값을 넣으면 없어지며, 데몬이 시작할 때 중단된 것으로 읽은 체인과 실패한 것으로 읽은 준비 작업의 필드도 그렇습니다. 그 필드는 없어진 값을 설명하던 것이기 때문입니다. `accounts.json`의 사용량 값 안에 있는 필드는 남기지 않습니다. 한도마다 마지막으로 받은 값이든, 그 한도가 마지막으로 초기화된 뒤에 받아 둔 값이든 같고, System default의 값도 같습니다. 저장소의 `paneChain`처럼 이 빌드가 더는 쓰지 않는다고 아는 필드도 남기지 않습니다. 이 규칙은 필드에 대한 것이고 값에 대한 것이 아닙니다. 빌드가 아는 이름에 읽지 못하는 값이 있으면, 데몬은 그 파일을 읽지 못한 것으로 보거나 그 값을 없는 것으로 읽고 다음에 쓸 때 지웁니다. 데몬이 읽은 그대로 갖고 있는 값 안에서 모르는 필드와 함께 있을 때만 남습니다. 이런 필드는 어느 클라이언트에도 보내지 않습니다. 그래서 이 두 파일에 필드를 더하는 빌드는, 사람이 정한 것은 항목에 바로 두고 어떤 값에 대한 사실은 그 값 안에 둡니다. 이전 빌드가 아는 필드에 새 값이 필요한 빌드는 그 값을 새 이름의 필드에 둡니다. 필드의 이름을 바꾸는 빌드는 옛 이름에도 같은 값을 계속 쓰고, 두 값이 다르면 옛 이름의 값을 따릅니다. 이전 빌드는 옛 이름의 값만 바꾸기 때문입니다.
    check: apps/desktop/test/unknown-fields.test.ts apps/desktop/test/repositories-file.test.ts apps/desktop/test/repositories.test.ts apps/desktop/test/accounts.test.ts apps/desktop/test/daemon-repositories.test.ts apps/desktop/test/daemon-accounts.test.ts
- add
  file: docs/architecture.md
  section: State lives in three places
  to: **The daemon writes a field of `repositories.json` or `accounts.json` that its build does not know back as it stood.** So a field that a later build added is not lost when an earlier build reads the file and writes it. At the top of either file, and in a repository, a group, a work item and an account, such a field stays whatever else changes there, and goes with the entry that holds it. Inside a value that the daemon replaces whole, such as a work item's chain or pull request, it stays only while the daemon holds the value it read. It goes once the daemon puts another value there, and so does one of a chain that the start reads as stopped or of a setup that the start reads as failed, because the field described the value that went. A field inside a usage value of `accounts.json` is not kept, whether the value is the last one of a window or one kept since the window's last reset, System default's among them. Neither is a field that the build knows as no longer used, such as a repository's `paneChain`. This rule is of fields and not of values: a value that the build does not read under a name it knows either makes the file one the daemon cannot read, or is read as none and is gone at the next write, unless it stands beside an unknown field inside a value that the daemon still holds as it read it. No client is sent such a field. So a build that adds a field to one of these files puts what a person set in the entry itself, and a fact about a value inside that value. A build that needs a new value of a field that earlier builds know puts it under a new name. A build that renames a field goes on writing the old name with the same value, and where the two differ it takes the old name's value, because an earlier build changes only that one.
    check: apps/desktop/test/unknown-fields.test.ts apps/desktop/test/repositories-file.test.ts apps/desktop/test/repositories.test.ts apps/desktop/test/accounts.test.ts apps/desktop/test/daemon-repositories.test.ts apps/desktop/test/daemon-accounts.test.ts

## Removes

- nothing
  why: the work adds what two stores write, and no case, rule or unit goes. The comments *Scope* item 5 names are rewritten in place.

## What the daemon could do beyond the issue

- **Say that a later build wrote its files.** A daemon that finds an unknown field knows that an earlier build runs on a later build's folder, and the status line could tell the person before they change anything. No open issue holds this. #1280 and #1254 stand beside it: a daemon of an earlier build that runs beside a newer app, and a log that does not name its daemon's build. It adds a capability, so it stays out.

Framed 2026-12-23 by framer, before the build.
