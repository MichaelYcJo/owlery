# Inspection: 1798017253-a-file-the-daemon-cannot-read-is-kept-aside

The tables are the second audit's, at `ff7229d6e`. Each run went through `node scripts/test-in-electron.mjs` in `apps/desktop` of a clone at that commit outside the repository, with the dependencies copied in, which is deleted. A break replaced the one text named in a file of `apps/desktop/src/`, and the file was restored after it.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| Each state file is kept aside whatever refuses it, and the daemon starts | `frame/design.md` A2, A3, A6, A9 | a probe that starts a `Daemon` on a run folder whose fifteen state files are all unread, once for each of: no JSON, a wrong shape, a mode of 000, a folder in the file's place, a value or shape of a later build, and a file the system refuses to rename; it then records a look, sets budgets and caps, adds a repository, hands over an account and closes the daemon | holds: 6 passed. In each, `storeNotice` names each of the fifteen files, each file or folder kept its content, and `accounts/3/` and a readable unsaved edit of an unlisted work item stood after |
| The changed cases were seen red before the change | `trail/phases/phase-1.md:39`, `trail/phases/phase-2.md:48` | the changed cases of `daemon-repositories`, `daemon-accounts`, `accounts`, `daemon-unsaved-edits`, `daemon-releases` and `daemon-budgets`, by a name filter, with `apps/desktop/src` as `50364b7c1` holds it | holds: 15 failed and 1 passed. The failing lines read the lost file, the cleared setting, an id counted from 1 and the text not said; two cases failed because the function they call was not there |
| A file that could not be moved takes no write | `trail/phases/phase-1.md:46` | `daemon/state-file.ts`: `this.file = undefined;` taken out; `state-file.test.ts` | holds: red at the case of a file it cannot move |
| A read the system refuses is an unread file | `trail/phases/phase-1.md:46` | `daemon/state-file.ts`: `.code !== "ENOENT"` made `.code === "never"`; `state-file.test.ts` | holds: red |
| No account takes the id of a folder of `accounts/` | `trail/phases/phase-3.md:24` | `daemon/accounts.ts`: `this.passOver(this.folderIds());` taken out; `accounts.test.ts` | holds: red |
| A setting whose account is not kept reads as none | `trail/phases/phase-3.md:38` | `daemon/daemon-accounts.ts`: `&& this.accounts.holds(accountId)` taken out; `daemon-accounts.test.ts` | holds: red |
| No account takes an id a pane's record names | `trail/phases/phase-3.md:135` | `daemon/daemon-resume.ts`: the `passOver` taken out; `daemon-resume`, `daemon-accounts` and `daemon-conversations` | holds: red in `daemon-accounts.test.ts` |
| The ids are drawn beside each unread list of repositories | `trail/rounds/round-4.md` *Confirmations* | `daemon/repositories.ts`: `if (drawn)` made `if (false)`; `repositories-file.test.ts`, `daemon-releases.test.ts` | holds: red |
| An unsaved edit waits for the unread list | `frame/design.md` A24 | `daemon/daemon-unsaved-edits.ts`: the condition with `listAwaited()` made `false`; `daemon-unsaved-edits.test.ts` | holds: red |
| A ready worktree, and a folder listed as leaving, wait for the unread list | `frame/design.md` A24 | `daemon/ready-worktree.ts`: the `awaited` of `stays` taken out, then the `awaited` guard of the listed folders taken out; `ready-worktree-removal.test.ts` | holds: red at each of the two |
| The status line says the accounts' file | `trail/phases/phase-2.md:120` | `daemon/daemon-wiring-clients.ts`: `parts.accounts.setAside(),` taken out; `daemon-repositories.test.ts` | holds: red |
| A settings file read in part is kept aside | `trail/phases/phase-2.md:149` | `daemon/budgets.ts`: `unread: !reads` made `unread: false`; `state-file-stores.test.ts`, `budgets-store.test.ts` | holds: red |
| A Save that changed no field sends nothing (reason 1 of the first audit) | `apps/desktop/test/settings-budgets.test.ts:93`, `9ad242df8` | `renderer/app-settings.ts`: `&& budgetsChanged` taken out of the condition of the send; `--all test/settings-budgets.test.ts` with the break and without it | holds: with the break the case fails, and without it the file passes |
| An account in a folder Owlery made whose login names no email is named by a count, in both editions (reason 2) | `docs/architecture.md:151`, `docs/architecture.ko.md:151`, `294946aed` | `git grep` for the old sentence over `docs/`, and `apps/desktop/src/daemon/daemon-accounts.ts:323` | holds |
| The release note says how such an account is named and what the status line says of a file not moved (reasons 3 and 4) | `changelog.md:7`, `changelog.md:9`, `changelog.md:11`, `5c5c02c34` | read against `daemon-accounts.ts#addAccount`, `state-file.ts#asideSays` and `daemon-unsaved-edits.ts#waitingSays` | holds |
| Each item of `## Rule changes` says what the diff of `docs/` did | `frame/design.md` `## Rule changes` | a script that applies the 22 items to both editions at `50364b7c1` and compares the lines with HEAD's | holds: no line of either edition is left over |
| Each row of `## Removes` is gone | `frame/design.md` `## Removes` | `git grep` for the functions the rows name and for the sentence of the clearing at a start, over `apps/` and `docs/` | holds |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| Every file the daemon writes whole is kept aside under a name of its own where it cannot be read | each write under `apps/desktop/src/daemon/` by `writeWholeFile`, `writeFileSync`, `writeFile` and `renameSync`. The stores that read their state back at a start go through `apps/desktop/src/daemon/state-file.ts#StateFile`; the others are made or read again, only grow by a line, or are written in a worktree or an archive. The merge of the base brought no such store | holds |
| `accounts.json`, `keep-awake.json`, `last-look.json`, `limits.json`, the agents' memory and `record-times.json` are among them | `accounts.ts`, `keep-awake.ts`, `last-look.ts`, `machine.ts`, `record-times.ts` | holds |
| The person is told | `apps/desktop/src/daemon/daemon-wiring-clients.ts`, `apps/desktop/src/renderer/view/connection.ts#statusNotice` | holds: one text holds each file with its path, said after the window's own notice and the daemon's |

## Notes

No note.

```aicd
target: d567efc673e576aa85c5bb426320eadbd47b1aea against 52b3183b8c886bd232b796612a7b47586af79162
Verdict: withheld reason: (1) `apps/desktop/test/settings-budgets.test.ts:93` says that a Save that changed no field sends nothing, and since `1153d5b06` the case no longer holds it: with `&& budgetsChanged` taken out of `apps/desktop/src/renderer/app-settings.ts:362` it passes, and before the change it failed. (2) `docs/architecture.md:151` and `docs/architecture.ko.md:151` say that a folder Owlery made whose login names no email is named "Account" with its id; `apps/desktop/src/daemon/daemon-accounts.ts:323` names it by one more than the accounts kept beside System default. (3) `changelog.md:11` says that a new account whose login names no email is called "Account" with a number; one whose folder the person hands over is named by the folder's last name, `apps/desktop/src/daemon/daemon-accounts.ts#addAccount`. (4) `changelog.md:7` says that the status line names, for each such file, what Owlery started with; for a file it could not move, `apps/desktop/src/daemon/state-file.ts#asideSays` does not say it.
```

```aicd
target: ff7229d6eba88729ef328b5f49f867e316d47c64 against 50364b7c19f59215a913885668cbc76061fb3e26
Verdict: cleared
```
