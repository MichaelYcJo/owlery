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
| H2 | `ready.storeNotice`, the optional text the window's status line draws, holds one sentence or pair of sentences for each unread file, joined by one space, `repositories.json` first, `accounts.json` second, the others in the order of *The state files*. It is absent where no file was unread, and stands unchanged while the daemon runs. The texts for `repositories.json` and `releases.json` stay as they are. Every other text for a moved file names in the window's own words what was not read, the kept path, what the daemon started with, and that nothing in the file was changed; for a file not moved, the file's path, that it stays as it is, and what is not kept once the daemon stops. The text for `accounts.json` also says that what was set to one of those accounts runs under System default meanwhile, and that its setting is kept. `ready.releasesNotice` stays as it is. The daemon's log holds the same text once for each file, with the error where the move failed | phase 2; a window of this build and of an earlier one, which draws the text as it is; the person |
| H3 | The kept name is `<stem>-unread-<YYYYMMDDTHHMMSSZ>.json` in the file's own folder, at the UTC time of the daemon's start, with `-2`, `-3` and on where something stands at the name. A kept file is never read, changed or removed by the daemon. Each state file keeps its name, its folder, its mode and its form | the person who renames it back; #282; an earlier build, which reads the state files |

## Rule changes

| Rule | Document |
|---|---|
| The daemon keeps aside each state file it cannot read, for a refused read, a text that is no JSON, a shape or a value under a known key that its build does not read, starts with what it could read where the file holds settings and with none where it holds entries, writes over no such file, and says it in the status line; the paragraph on `repositories.json` becomes this rule, with the list of the files and the reason the others are left out | `docs/architecture.md` and `docs/architecture.ko.md`, *State lives in three places* |
| The person's default models and ranges: a value under a stage's key that is no choice still counts as none for that stage, and now also has the file kept aside; a pane's chain command moves no file | `docs/architecture.md` and `docs/architecture.ko.md`, *State lives in three places* |
| A setting that names an account the daemon does not keep is no longer cleared at a start: it stays, reads as no setting until the account is kept again, and no account added later takes its id | `docs/architecture.md` and `docs/architecture.ko.md`, *State lives in three places* |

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
