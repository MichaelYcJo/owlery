# Design: a file the daemon cannot read is kept aside

The tree as read at `8d525a3ee`.

## Scope

A *state file* here is a file of the daemon's run folder that the daemon reads back at its start and rewrites whole at a change. The table under *The state files* lists each one, and is the list every item below means.

In:

1. One module, `apps/desktop/src/daemon/state-file.ts`, reads a state file at a store's start, judges whether it is unread (H1), keeps an unread file aside, and refuses to write over one it could not move. Every store of the table goes through it. What `apps/desktop/src/daemon/repositories.ts` holds of this today moves there, and `releases.ts`, `line-comments.ts`, `pane-records.ts` and `unsaved-edits.ts` lose their copies.
2. The state files that a daemon writes over today are kept aside: the rows of the table whose *Today* cell reads `written over`.
3. The status line says each file that was kept aside or could not be moved, through the field the window already draws (H2). The daemon's log says the same.
4. A setting that names an account the daemon does not keep stays as it stands, at each start, and reads as no setting. The next one above is then taken, the repository's and then the default, by each launch, each judgment of a budget or a usage limit, and each message to a client. `apps/desktop/src/daemon/daemon-accounts.ts` answers which setting holds. The callers that `git grep -n 'accountFor(' -- apps/desktop/src/daemon` prints take it from there, and so do the two places that send a repository and a work item to a client, `apps/desktop/src/daemon/daemon-repositories.ts` and `apps/desktop/src/daemon/daemon-work-items.ts`. The two loops that clear such a setting at a start go.
5. The next account's id starts, at each start, above every id that the daemon's files and folders still name: the ids and the `nextId` of `accounts.json`, each setting of a repository and of a work item, each pane's record, and each folder of `accounts/` whose name is a whole number.
6. The rules of `docs/architecture.md` and `docs/architecture.ko.md` that `## Rule changes` names, and the comments of the protocol and of the window that say `storeNotice` speaks of `repositories.json` alone: `apps/desktop/src/shared/protocol.ts`, `apps/desktop/src/renderer/shared.ts`, `apps/desktop/src/renderer/renderer.ts`, `apps/desktop/src/renderer/sidebar.ts` and `apps/desktop/src/renderer/view/connection.ts`.

### The state files

*Starts with* is what the store holds after its file was unread. *Judged by* is what of the file makes it unread beside the two facts that hold for each file, a read the system refused and a text that is no JSON. `The whole` means that one entry the build does not read makes the whole file unread, and nothing of it but a count is taken. `Each value` means that each value the build reads is taken, and one value it does not read, under a key it knows, makes the file unread. A file that is no JSON object, or no list for `agent-memory.json`, is unread in either case. A field the build does not know makes no file unread but one of `unsaved-edits/`; `repositories.json` is read as the list alone that an early build wrote, as today.

| File | What a person loses with it | Today | Judged by | Starts with |
|---|---|---|---|---|
| `repositories.json` | the repositories and the work items | kept aside | the whole | none, and the file's counts where it states them |
| `accounts.json` | each account's name, its login's folder, and which is the default | written over | the whole | System default alone, and the next id of *Scope* item 5, the file's `nextId` counted where it states one |
| `releases.json` | the releases and the person's answers on them | kept aside | the whole | none |
| `line-comments.json` | comments not sent yet | kept aside | the whole | none |
| `panes.json` | the way back to a pane's conversation | kept aside | the whole list; one record it cannot read stays in the file | none |
| `unsaved-edits/<work item id>.json` | text typed and not saved | kept aside | the whole, and a field it does not know | no edit of that work item |
| `budgets.json` | the budgets, so no session is held to one | written over | each value | the budgets it reads |
| `limits.json` | the caps on the machine and the share runs are held at | written over | each value | the caps it reads, the others at their proposal |
| `stage-models.json` | the default model of each stage | written over | each value | the defaults it reads |
| `stage-ranges.json` | the model range of each stage | written over | each value | the ranges it reads |
| `keep-awake.json` | when the Mac is kept awake | written over | the one choice, absent or not one of the three | the default choice |
| `ready-worktrees.json` | which repositories keep a worktree ready, and the command of each | written over | each entry of its two lists | the entries it reads |
| `last-look.json` | what changed since the person last looked, once | written over | the whole | no look |
| `record-times.json` | the ages of decisions and questions in the inbox | written over | the whole | no time, so each age starts again |
| `agent-memory.json` | the measurements a cap is proposed from | written over | the whole, a value that is no list | none |

In `accounts.json`, a usage value, a value of the history, a word on a login or on a billed cost, and an entry of the sign-ins under way that the build does not read is left out as today and makes no file unread, since the next session or the CLI gives it again. In `agent-memory.json` a number that does not read is left out the same way.

### Out

- **Files written whole that hold no state of their own.** Losing one costs a person nothing they gave: `daemon.json`, which each daemon writes anew; the prompts, the rules files, the pane heads, the route's open stages and the composed pull request body, which are written before each use; the texts of GitHub's comments and failed checks and the output of a check's run, which are read again or run again; and a record written into a worktree, which git holds and which its own reader judges.
- **The window's three files**, `appearance.json`, `editor.json` and `create-choice.json` of `apps/desktop/src/main/`. Each holds one choice, is written only at the person's press of that same choice, and so a write replaces what the press replaces anyway. The daemon neither reads nor writes them.
- **Files that grow by a line**, `ledger.jsonl` among them. No write goes over what stands in them.
- **A file changed while the daemon runs.** A file is judged at the daemon's start alone, as #257 decided, and the daemon's next change writes what it holds in memory.
- **A way back for a kept file from the window**, which #282 holds. Until then a person renames the file by hand while no daemon runs.
- **A field a build does not know.** A write still drops it from most of these files. #283 holds that, as a work item of its own that stands on H1.
- **An app of an earlier release.** A build before this work still writes over a file it cannot read, and still clears a setting whose account it does not keep. Nothing in this build changes that.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1 damaged accounts | Given `accounts.json` that is no JSON, when the daemon starts, then the file stands byte for byte under its kept name (H3), System default is the one account, and the window's status line says what was not read, where the file is, and that what was set to an account runs under System default meanwhile, with its setting kept | a case that starts a `Daemon` on the folder and reads `ready`; the built-app case of the kept repositories file, whose folder then holds a damaged `accounts.json` too |
| A2 a refused read | Given a state file that stands and that the system refuses to read, when the daemon starts, then it is kept aside as in A1 and nothing is written over it | a case at a file of mode 000 |
| A3 a newer build's shape | Given a state file whose JSON the build does not read as *Judged by* says, when the store starts, then the file is kept aside and the store starts with what *Starts with* says | one case for each row of the table |
| A4 a setting partly read | Given `stage-models.json` with a model this build knows for one stage and one it does not know for another, when the daemon starts, then the first holds, the file is kept aside whole, a new file holds what was read, and the status line says so | a case of the store, and the same for each row judged by each value |
| A5 a file that reads | Given a state file that is absent, one that reads, and one an earlier build wrote without fields that came later, when the daemon starts, then nothing is moved, written or said | the stores' cases for earlier builds' files, which stand |
| A6 a file that cannot be moved | Given an unread file in a folder that refuses the rename, when the daemon starts and a value changes, then the file stays as it was, the store keeps the change in memory alone, and the status line says that no change is kept once the daemon stops | a case at a folder of mode 500 for each store |
| A7 accounts that cannot be moved | Given A6 for `accounts.json`, when a person adds an account that Owlery makes a folder for, then it is refused with a sentence that says why, since no file would name the folder after the daemon stops; an account handed over by its folder is added for that run | a case of the account store |
| A8 a kept name taken | Given a file or folder that stands at the kept name, then `-2` and the numbers after it are taken, and no file kept earlier is replaced | the cases of `apps/desktop/test/repositories-file.test.ts`, which stand |
| A9 several files | Given two or more unread files at one start, then the status line says each, `repositories.json` first and `accounts.json` second | the built-app case of A1 |
| A10 ids | Given an unread `accounts.json`, one that is no JSON among them, when a person adds an account, handed over or made, at that start or after a restart, then its id is above every id *Scope* item 5 names | a case of a start with a damaged file, a setting, a pane's record and a standing folder; one with a stated `nextId` alone, started twice |
| A11 the next start | Given a file kept aside at one start, when the daemon starts again, then it reads the new file or finds none, says nothing, and leaves the kept file where it is | a case that starts the store twice |
| A12 an interruption | Given a daemon that ends after it moved a file and before it wrote the new one, when the next daemon starts, then it finds no file and starts as on an absent one; the kept file stands | a case on a folder that holds a kept file alone |
| A13 a write refused at the start | Given an unread file that was moved and a first write that fails, then the daemon starts, and the next change writes again | a case beside the one for `repositories.json`, which stands |
| A14 a pane's chain command | Given `stage-models.json` or `stage-ranges.json` that does not read while the daemon runs, when a pane's chain command reads it, then it reads as today and moves, writes and says nothing | a case of `apps/desktop/test/chain-command-stages.test.ts` |
| A15 the releases dialog | Given an unread `releases.json`, then the dialog "Open a release" says it as today, and the status line says it too | the case of `apps/desktop/test/daemon-releases.test.ts`, extended |
| A16 a setting while its account is gone | Given a repository and a work item set to an account, and an unread `accounts.json`, when the daemon starts, then `repositories.json` still holds both settings, a session of either runs under System default, and `ready` and `inbox` carry null for each, so a window shows the account a session takes | a case that starts a `Daemon`, reads `ready`, starts a session and reads the file |
| A17 the starts that follow | Given A16 and an account added meanwhile, when the daemon starts again on the new `accounts.json`, which reads well and holds no such id, then the settings still stand and still read as none, and the added account takes neither | the same case, one start further |
| A18 the file comes back | Given A17, when a person puts the kept file back in place of the new one while no daemon runs, then the next start holds the accounts and both settings as before. An account added meanwhile stands in the file that was replaced, and a setting made to it reads as none | the same case, one start further |
| A19 a word given meanwhile | Given A16, when a person sets the repository or the work item to an account that is kept, then that replaces the kept setting. A window shows none and sends nothing where the person leaves it at none, so the kept setting then stays | a case beside A16 |
| A20 a removed account | Given a person who removes an account, then each setting that named it is cleared as today. Where the daemon ends between the removal and the clearing, the setting reads as none and no later account takes its id | the case of the removal, which stands; A21 for the rest |
| A21 an account gone from a file that reads | Given an `accounts.json` that reads and no longer holds an account a setting names, as after an edit by hand, then the settings stand and read as none as in A16 and A17, no account added later takes the id, and nothing is said | the case of `apps/desktop/test/daemon-accounts.test.ts` on such a file, rewritten |
| A22 a folder that is not listed | Given the folder `unsaved-edits/`, which stands and which the system refuses to list, when the daemon starts, then the folder stays as it is, no unsaved edit is kept once the daemon stops, and the status line and the log say both | a case of the store |

## User flow

The work changes no flow a user follows: a sentence that the status line already says for one file is said for the others.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | What `state-file.ts` does for a store, given the run folder, the file's name, the store's own reading of the JSON, and the clock. **No run folder:** nothing is read or written. **No file at the path:** the store starts with its defaults, and nothing is said. **Unread** is one of four facts: the file stands and the read is refused with any error but `ENOENT`; its text is no JSON; the store's reading refuses the JSON; the store's reading takes a part and says that a value under a known key did not read. A null under a known key is such a value where the store never writes one, as in `limits.json`, `stage-models.json` and `stage-ranges.json`; in `budgets.json`, whose store writes a null, it reads. An unread file is renamed to the kept name of H3. Where the rename succeeds, the store writes through the module as usual, and where the store took something from the unread file, a count or a value, the new file is written at once, a failure of that write thrown to nobody. `repositories.json` is written at once in every case, as today, so the next start does not read `work-items.json`. Where the rename fails, no write of the store reaches the disk. The module answers, for each unread file, its path and the kept path or null, and whether a part was taken. It has a reading for a process that is not the daemon, which moves nothing and writes nothing. A partial reading and an `unsaved-edits/` folder of many files go through the same acts | phase 2, whose stores call it |
| H2 | `ready.storeNotice`, the optional text the window's status line draws, holds one sentence or pair of sentences for each unread file, joined by one space, `repositories.json` first, `accounts.json` second, the others in the order of *The state files*. It is absent where no file was unread, and stands unchanged while the daemon runs. The texts for `repositories.json` and `releases.json` stay as they are. Every other text for a moved file names in the window's own words what was not read, the kept path, what the daemon started with, and that nothing in the file was changed; for a file not moved, the file's path, that it stays as it is, and what is not kept once the daemon stops. The text for `accounts.json` also says that a repository or a work item set to one of those accounts keeps that setting, and runs under System default until the person chooses another account or Owlery reads that list again. `ready.releasesNotice` stays as it is. The daemon's log holds the same text once for each file, with the error where the move failed | phase 2; a window of this build and of an earlier one, which draws the text as it is; the person |
| H3 | The kept name is `<stem>-unread-<YYYYMMDDTHHMMSSZ>.json` in the file's own folder, at the UTC time of the daemon's start, with `-2`, `-3` and on where something stands at the name. A kept file is never read, changed or removed by the daemon. Each state file keeps its name, its folder, its mode and its form. So that a kept `accounts.json` put back does not meet its ids given to other accounts, an account added later takes an id above every id the daemon read at its start: those of `accounts.json`, an unread one that holds a JSON object among them, of the settings, of the pane records, those this build cannot read among them, and of the folders of `accounts/`. A `repositories.json` the daemon could not read gives none | the person who renames it back; #282; an earlier build, which reads the state files |

## Rule changes

- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: 데몬이 갖고 있지 않은 계정을 가리키는 설정은 데몬이 시작할 때 지웁니다.
  to: 읽지 못한 `accounts.json`에 있던 계정처럼 데몬이 갖고 있지 않은 계정을 가리키는 설정은 `repositories.json`에 그대로 두고, 설정이 없는 것으로 읽습니다. 그래서 세션은 그 위의 다음 설정을 따르고, 창은 설정이 없다고 보여 줍니다. 그 계정이 있는 `accounts.json`으로 데몬이 다시 시작하면 설정도 다시 듣습니다. 그 사이에 사람이 다른 계정으로 정했거나 설정을 없앴으면 그러지 않습니다. 창에서 계정을 지우면 그 계정을 가리키는 설정도 모두 지웁니다. 나중에 더하는 계정의 id는 데몬이 시작할 때 `accounts.json`, 저장소와 작업의 설정, `panes.json`에 있는 칸의 기록, `accounts/`에 있는 폴더의 이름에서 읽은 id보다 모두 큽니다. 그래서 나중에 더한 계정은 데몬이 그때 읽은 설정을 받지 않습니다. 읽지 못한 `repositories.json`에서는 id를 얻지 못하므로, 사람이 그 파일을 되돌려 놓기 전에 더한 계정의 id를 그 파일의 설정이 가리킬 수 있습니다.
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: apps/desktop/test/accounts.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/repositories.test.ts
  to: apps/desktop/test/accounts.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/daemon-conversations.test.ts apps/desktop/test/daemon-usage-hold.test.ts apps/desktop/test/repositories.test.ts
- remove
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: check: apps/desktop/test/repositories-file.test.ts apps/desktop/test/daemon-repositories.test.ts
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: **데몬은 읽지 못한 `repositories.json`을 옆으로 옮겨 두고 저장소 없이 시작하며, 읽지 못한 파일을 덮어쓰지 않습니다.** 열 수 없는 파일, JSON이 아닌 파일, 그리고 나중 빌드가 쓴 파일처럼 자기 빌드가 읽지 못하는 모양의 파일은 실행 폴더 안에서 `repositories-unread-<UTC 시각>.json`으로 이름을 바꿉니다. 그 이름이 이미 있으면 `-2`부터 번호를 붙이므로, 앞서 옮겨 둔 파일을 덮지 않습니다. 데몬은 저장소가 하나도 없는 `repositories.json`을 곧바로 새로 써 두므로, 다음 시작은 그 파일을 읽습니다. 읽지 못한 파일이 다음에 줄 번호를 적어 두었으면 데몬은 그 번호부터 이어 주므로, 그 파일이 준 번호를 다른 작업에 다시 주지 않습니다. 그러면 상태 줄이 파일을 옮겨 두었다는 것과 그 자리를 알립니다. 이름 바꾸기가 실패하면 파일은 그대로 두고, 데몬은 멈출 때까지 저장소를 메모리에만 두며, 상태 줄이 그것을 알립니다. 이 규칙 전 빌드의 데몬은 그런 파일을 첫 변경에서 덮어쓰므로, 그런 빌드를 띄울 사람은 먼저 파일을 복사해 둡니다.
  to: **데몬은 시작할 때 여기 적은 파일 가운데 읽지 못한 것을 옆으로 옮겨 두고, 설정 파일이면 읽은 값만으로, 목록 파일이면 그 목록 없이 시작하며, 그런 파일을 덮어쓰지 않고, 상태 줄로 알립니다.** 목록 파일은 `repositories.json`, `accounts.json`, `releases.json`, `line-comments.json`, `panes.json`, `unsaved-edits/`의 각 파일입니다. 설정 파일은 `budgets.json`, `limits.json`, `stage-models.json`, `stage-ranges.json`, `keep-awake.json`, `ready-worktrees.json`입니다. 데몬이 스스로 적어 두는 `last-look.json`, `record-times.json`, `agent-memory.json`은 목록 파일처럼 다룹니다. 읽지 못한 파일이란 시스템이 읽기를 거부한 파일, JSON이 아닌 파일, 나중 빌드가 쓴 파일처럼 자기 빌드가 읽지 못하는 모양의 파일입니다. 설정 파일에서는 빌드가 아는 키에 읽지 못하는 값이 하나만 있어도 이런 모양으로 칩니다. 그러면 파일은 통째로 옮겨 두고, 읽은 값은 곧바로 새 파일에 씁니다. 빌드가 모르는 키는 `unsaved-edits/`의 파일에서만 이런 모양으로 칩니다. `panes.json`에서 빌드가 읽지 못하는 기록 하나는 파일에 그대로 두고, 이런 모양으로 치지 않습니다. `accounts.json`에서 읽지 못하는 사용량 값, 로그인이나 청구된 비용에 대한 말, 첫 로그인을 기다리는 폴더의 id, 그리고 `agent-memory.json`에서 읽지 못하는 수도 이런 모양으로 치지 않고 빼고 읽습니다. `daemon.json`, 프롬프트, GitHub에서 읽은 글 같은 파일은 데몬이 다시 쓰거나 다시 읽으므로 이 규칙에 들지 않고, `ledger.jsonl`처럼 줄을 덧붙이기만 하는 파일도 들지 않습니다. 앱이 직접 갖는 `appearance.json`, `editor.json`, `create-choice.json`도 들지 않습니다. 파일마다 선택 하나만 담고, 사람이 그 선택을 할 때만 쓰기 때문입니다. 데몬은 파일을 그 폴더 안에서 `repositories-unread-<UTC 시각>.json`처럼 `.json` 앞에 `-unread-<UTC 시각>`을 붙인 이름으로 바꿉니다. 그 이름이 이미 있으면 `-2`부터 번호를 붙이므로, 앞서 옮겨 둔 파일을 덮지 않습니다. 옮겨 둔 파일은 데몬이 다시 읽거나 고치거나 지우지 않습니다. 상태 줄과 데몬의 로그는 무엇을 읽지 못했는지, 파일을 어디에 두었는지, 무엇으로 시작했는지를 알리고, 상태 줄은 그런 파일을 저장소 목록부터 하나씩 모두 말합니다. 이름 바꾸기가 실패하면 파일은 그대로 두고, 데몬은 그 파일에 담을 것을 멈출 때까지 메모리에만 두며, 상태 줄이 그것을 알립니다. 시스템이 `unsaved-edits/` 폴더의 목록을 내주지 않으면 저장하지 않은 수정 모두를 그렇게 둡니다. 데몬은 저장소가 하나도 없는 `repositories.json`을 곧바로 새로 써 두므로, 다음 시작은 그 파일을 읽습니다. 옮겨 둔 그 파일이 다음에 줄 번호를 적어 두었으면 데몬은 그 번호부터 이어 주므로, 그 파일이 준 번호를 다른 작업에 다시 주지 않습니다. 옮겨 둔 `accounts.json`이 JSON 객체이면 데몬은 그 파일이 적어 둔 다음 번호부터 이어 주고, 그 파일의 계정이나 첫 로그인을 기다리는 폴더의 번호가 그보다 작지 않으면 그 번호들보다 큰 번호부터 이어 줍니다. `accounts.json`을 옮기지 못했으면 데몬은 멈출 때까지 새 계정의 폴더를 만들지 않습니다. 멈춘 뒤에 그 폴더를 가리킬 파일이 없기 때문입니다. 이전 빌드의 데몬은 읽지 못한 파일을 첫 변경에서 덮어쓸 수 있으므로, 그런 빌드를 띄울 사람은 먼저 파일을 복사해 둡니다.
- add
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  to: check: apps/desktop/test/state-file.test.ts apps/desktop/test/state-file-stores.test.ts apps/desktop/test/accounts.test.ts apps/desktop/test/last-look.test.ts apps/desktop/test/record-times.test.ts apps/desktop/test/machine.test.ts apps/desktop/test/repositories-file.test.ts apps/desktop/test/releases.test.ts apps/desktop/test/line-comments.test.ts apps/desktop/test/pane-records.test.ts apps/desktop/test/unsaved-edits.test.ts apps/desktop/test/daemon-repositories.test.ts
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: 단계를 밝히지 않는 키나 별칭이 아닌 값은 그 단계의 기본 모델이 없는 것으로 읽습니다. 칸의 체인 명령도 환경이 밝힌 실행 폴더에서 같은 파일을 읽으므로, 칸의 단계와 데몬의 단계는 같은 기본 모델을 받습니다. 사람이 단계마다 정한 범위는 같은 폴더의 `stage-ranges.json`에 그 옆으로 둡니다. 범위가 있는 단계마다 키 하나를 두고, 값에는 `lowest`나 `highest`나 둘 다를 두며, 각각은 별칭 네 개 가운데 하나입니다. 단계를 밝히지 않는 키는 읽지 않고, 별칭이 아닌 끝, 두 끝이 모두 없는 값, 가장 낮은 끝이 가장 높은 끝보다 위에 선 값은 그 단계의 범위가 없는 것으로 읽습니다.
  to: 단계를 밝히지 않는 키는 읽지 않습니다. 별칭이 아닌 값은 그 단계의 기본 모델이 없는 것으로 읽고, 데몬은 읽지 못한 파일의 규칙대로 시작할 때 그 파일을 옆으로 옮겨 둡니다. 칸의 체인 명령도 환경이 밝힌 실행 폴더에서 같은 파일을 읽으므로, 칸의 단계와 데몬의 단계는 같은 기본 모델을 받으며, 체인 명령은 파일을 옮기거나 쓰지 않습니다. 사람이 단계마다 정한 범위는 같은 폴더의 `stage-ranges.json`에 그 옆으로 둡니다. 범위가 있는 단계마다 키 하나를 두고, 값에는 `lowest`나 `highest`나 둘 다를 두며, 각각은 별칭 네 개 가운데 하나입니다. 단계를 밝히지 않는 키는 읽지 않고, 별칭이 아닌 끝, 두 끝이 모두 없는 값, 가장 낮은 끝이 가장 높은 끝보다 위에 선 값은 그 단계의 범위가 없는 것으로 읽고, 데몬은 시작할 때 이 파일도 같은 방식으로 옮겨 둡니다.
- change
  file: docs/architecture.md
  section: State lives in three places
  from: A setting that names an account the daemon does not keep is cleared when the daemon starts.
  to: A setting that names an account the daemon does not keep, as one of an `accounts.json` it could not read, stays in `repositories.json` and reads as no setting: a session takes the next one above it, and a window shows none. It holds again when the daemon starts on an `accounts.json` that holds the account, unless a person set another account or none in between. The removal of an account in the window clears each setting that names it. The id of an account added later stands above each id that the daemon, when it starts, reads in `accounts.json`, in a repository's or a work item's setting, in a pane's record of `panes.json` and in the name of a folder of `accounts/`. So an account added later takes no setting that the daemon read at that start. A `repositories.json` it could not read gives it no ids, so a setting in that file can name the id of an account added before a person puts the file back.
- change
  file: docs/architecture.md
  section: State lives in three places
  from: apps/desktop/test/accounts.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/repositories.test.ts
  to: apps/desktop/test/accounts.test.ts apps/desktop/test/daemon-accounts.test.ts apps/desktop/test/daemon-conversations.test.ts apps/desktop/test/daemon-usage-hold.test.ts apps/desktop/test/repositories.test.ts
- remove
  file: docs/architecture.md
  section: State lives in three places
  from: check: apps/desktop/test/repositories-file.test.ts apps/desktop/test/daemon-repositories.test.ts
- change
  file: docs/architecture.md
  section: State lives in three places
  from: **A daemon that cannot read `repositories.json` keeps the file aside and starts with no repositories, and it writes over no file it could not read.** A file it cannot open, one that holds no JSON, and one whose shape its build does not read, such as a file a later build wrote, is renamed in the run folder to `repositories-unread-<UTC time>.json`. Where that name stands, `-2` and the numbers after it are added, so no file kept earlier is replaced. The daemon writes a new `repositories.json` with no repositories at once, so its next start reads that file. Where the refused file states the next ids it would give, the daemon goes on from them, so no id that file gave is given to another work item. The status line then says that the file was kept, and where. Where the rename fails, the file stays as it is, the daemon keeps its repositories in memory alone until it stops, and the status line says that. A daemon of a build before this rule writes over such a file at its first change, so a person who runs one copies the file first.
  to: **The daemon keeps each file named here aside where it cannot read it at its start, starts with the values it could read of a file of settings and with nothing of what a file of entries listed, writes over no such file, and says it in the status line.** The files of entries are `repositories.json`, `accounts.json`, `releases.json`, `line-comments.json`, `panes.json` and each file of `unsaved-edits/`. The files of settings are `budgets.json`, `limits.json`, `stage-models.json`, `stage-ranges.json`, `keep-awake.json` and `ready-worktrees.json`. The daemon treats three files of its own notes as files of entries: `last-look.json`, `record-times.json` and `agent-memory.json`. Such a file is one the system refuses to read, one that holds no JSON, or one whose shape its build does not read, such as a file a later build wrote. In a file of settings, one value that the build does not read under a key it knows is such a shape: the file is kept aside whole, and the daemon writes the values it could read into a new file at once. A key the build does not know is such a shape in a file of `unsaved-edits/` alone. One record of `panes.json` that the build does not read stays in the file and does not count as such a shape, and neither does a usage value, a word on a login or on a billed cost, or the id of a folder that waits on its first sign-in in `accounts.json`, nor a number of `agent-memory.json`, each of which is left out. This rule leaves out a file such as `daemon.json`, a prompt or a text read from GitHub, because the daemon writes it again or reads it again, and a file it only adds lines to, such as `ledger.jsonl`. It also leaves out the app's own `appearance.json`, `editor.json` and `create-choice.json`: each holds one choice, and is written only when the person makes that choice. The daemon renames the file in its own folder to its name with `-unread-<UTC time>` before `.json`, as `repositories-unread-<UTC time>.json`. Where that name stands, `-2` and the numbers after it are added, so no file kept earlier is replaced. The daemon never reads, changes or removes a kept file. The status line and the daemon's log say what was not read, where the file was kept and what the daemon started with, and the status line says each file, the repositories first. Where the rename fails, the file stays as it is, the daemon keeps what the file would hold in memory alone until it stops, and the status line says that. Where the system refuses to list the folder `unsaved-edits/`, the daemon does the same for every unsaved edit. The daemon writes a new `repositories.json` with no repositories at once, so its next start reads that file, and where the kept file states the next ids it would give, the daemon goes on from them, so no id that file gave is given to another work item. Where a kept `accounts.json` holds a JSON object, the daemon goes on from the next id it states, or from above the ids its accounts and its folders that wait on a first sign-in name where one of those is no lower. Where `accounts.json` could not be moved, the daemon makes no folder for a new account until it stops, because no file would name the folder after that. A daemon of an earlier build can write over such a file at its first change, so a person who runs one copies the files first.
- add
  file: docs/architecture.md
  section: State lives in three places
  to: check: apps/desktop/test/state-file.test.ts apps/desktop/test/state-file-stores.test.ts apps/desktop/test/accounts.test.ts apps/desktop/test/last-look.test.ts apps/desktop/test/record-times.test.ts apps/desktop/test/machine.test.ts apps/desktop/test/repositories-file.test.ts apps/desktop/test/releases.test.ts apps/desktop/test/line-comments.test.ts apps/desktop/test/pane-records.test.ts apps/desktop/test/unsaved-edits.test.ts apps/desktop/test/daemon-repositories.test.ts
- change
  file: docs/architecture.md
  section: State lives in three places
  from: A key that names no stage, or a value that is no alias, is read as no default for that stage. A pane's chain command reads the same file from the run folder its environment names, so a pane's stage and the daemon's take one default. The person's range of each stage stands beside it in `stage-ranges.json` of the same folder: a key for each stage that holds a range, whose value holds `lowest`, `highest` or both, each one of the four aliases. A key that names no stage is not read, and an end that is no alias, a value with neither end and a lowest above its highest are read as no range for that stage.
  to: A key that names no stage is not read. A value that is no alias is read as no default for that stage, and has the daemon keep the file aside at its start, as the rule on the files the daemon cannot read states. A pane's chain command reads the same file from the run folder its environment names, so a pane's stage and the daemon's take one default, and it moves and writes no file. The person's range of each stage stands beside it in `stage-ranges.json` of the same folder: a key for each stage that holds a range, whose value holds `lowest`, `highest` or both, each one of the four aliases. A key that names no stage is not read, and an end that is no alias, a value with neither end and a lowest above its highest are read as no range for that stage, and each has the daemon keep the file aside at its start in the same way.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| the shared acts on a refused file | `apps/desktop/src/daemon/repositories.ts#keptPath`, `apps/desktop/src/daemon/repositories.ts#readJson`, `apps/desktop/src/daemon/repositories.ts#SetAside` | `apps/desktop/src/daemon/state-file.ts` |
| the functions that made the two texts for a file kept aside | `apps/desktop/src/daemon/repositories.ts#setAsideNotice`, `apps/desktop/src/daemon/releases.ts#releasesSetAsideNotice` | the store's own words in `apps/desktop/src/daemon/state-file.ts`, with the texts unchanged |
| each store's own copy of the rename and its failure | `apps/desktop/src/daemon/repositories.ts#keepAside`, `apps/desktop/src/daemon/releases.ts#keepAside`, `apps/desktop/src/daemon/line-comments.ts#keepAside`, `apps/desktop/src/daemon/pane-records.ts#keepAside`, `apps/desktop/src/daemon/unsaved-edits.ts#keepAside` | `apps/desktop/src/daemon/state-file.ts` |
| the budgets store's three log lines for a file it does not read | `apps/desktop/src/daemon/budgets.ts#BudgetsStore` | the one text of H2, in the log and in the status line |
| the assertion that nothing is said of a budget that does not read | `apps/desktop/test/budgets-store.test.ts`, the case that opens "reads a value that does not read as no budget for its place" | the case keeps what it says of the values read, and A4's case for `budgets.json` holds what is said |
| the clearing, at a start, of a setting whose account the daemon does not keep | `apps/desktop/src/daemon/daemon-accounts.ts#AccountsSubject` | *Scope* items 4 and 5: the setting reads as none, and its id is given to no other account |
| the assertion that a start writes null over such a setting | `apps/desktop/test/daemon-accounts.test.ts`, the case that opens "clears at its start a repository's and a work item's setting" | the same case, rewritten for A21: a client reads null, a setting that names a kept account holds, an account added later takes no setting, and the file keeps the setting |

## What the daemon could do beyond the issue

- **Offer the kept file back when a build that reads it runs.** The daemon can read each kept file again at its start and say that it reads now. #282 holds the way back, and this is a line for it.
- **Keep what was set to a lost account, and say what it runs under meanwhile.** Both answer the same loss as the issue, so *Scope* items 4 and 5 and H2 take them.

Framed 2026-12-23 by framer, before the build.
