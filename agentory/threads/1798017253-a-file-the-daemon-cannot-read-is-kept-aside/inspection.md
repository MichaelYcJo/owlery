# Inspection: 1798017253-a-file-the-daemon-cannot-read-is-kept-aside

Each run went through `node scripts/test-in-electron.mjs` in `apps/desktop` of a clone outside the repository, with the dependencies copied in, which is deleted. A break replaced the one text named in a file of `apps/desktop/src/`, and the file was restored after it. The runs but the last two rows' were taken at `80ee6b00a`; no path of `apps/desktop/src/` or `docs/` differs between it and the audited commit.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| Each state file is kept aside whatever refuses it, and the daemon starts | `frame/design.md` A2, A3, A6, A9 | a probe that starts a `Daemon` on a run folder whose fifteen state files are all unread, once for each of: no JSON, a wrong shape, a mode of 000, a folder in the file's place, a value or shape of a later build, and a file the system refuses to rename; it then records a look, sets budgets and caps, adds a repository and hands over an account | holds in the first three, the fourth and the fifth: `storeNotice` named each of the fifteen files, each file or folder kept its content, and `accounts/3/` and a readable unsaved edit of an unlisted work item stood after. In the sixth `storeNotice` named each of the fifteen, and the probe then ended in its own cleanup of the files it had made immovable |
| The changed cases were seen red before the change | `trail/phases/phase-1.md:39`, `trail/phases/phase-2.md:48` | the changed cases of `daemon-repositories`, `daemon-accounts`, `accounts`, `daemon-unsaved-edits`, `daemon-releases` and `daemon-budgets`, by a name filter, with `apps/desktop/src` as `52b3183b8` holds it | holds: 15 failed and 1 passed. The failing lines read the lost file, the cleared setting, an id counted from 1 and the text not said; two cases failed because the function they call was not there |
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
| Each row of `## Removes` is gone | `frame/design.md` `## Removes` | `git grep` for the functions the rows name and for the sentence of the clearing at a start, over `apps/` and `docs/` | holds |
| An account whose login names no email is named by a count and no longer by its id | `changelog.md:11`, `frame/design.md` *Scope* item 5 | `git grep 'named "Account" with its id' -- docs`, and a probe that hands over a folder whose login names no email | does not hold: `docs/architecture.md:151` and `docs/architecture.ko.md:151` still state the id, and the account handed over was named `Handed`, its folder's last name |
| A Save that changed no field sends nothing, as the case `1153d5b06` corrected says | `apps/desktop/test/settings-budgets.test.ts:93` | `renderer/app-settings.ts`: `&& budgetsChanged` taken out of the condition of the send, so each Save sends; `--all test/settings-budgets.test.ts` at `d567efc67` | does not hold: 5 passed under the break. The daemon writes the same values the file already holds, so a Save that sends leaves the file equal to `READ` |
| The same case before the change | `apps/desktop/test/settings-budgets.test.ts` at `52b3183b8` | the same break and command, with `apps/desktop/src` and the case as `52b3183b8` holds them | 1 failed: the send rewrote the two values that do not read, so the case held it then |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| Every file the daemon writes whole is kept aside under a name of its own where it cannot be read | each write under `apps/desktop/src/daemon/` by `writeWholeFile`, `writeFileSync`, `writeFile` and `renameSync`. The stores that read their state back at a start go through `apps/desktop/src/daemon/state-file.ts#StateFile`; the others are made or read again, only grow by a line, or are written in a worktree or an archive | holds |
| `accounts.json`, `keep-awake.json`, `last-look.json`, `limits.json`, the agents' memory and `record-times.json` are among them | `accounts.ts`, `keep-awake.ts`, `last-look.ts`, `machine.ts`, `record-times.ts` | holds |
| The person is told | `apps/desktop/src/daemon/daemon-wiring-clients.ts`, `apps/desktop/src/renderer/view/connection.ts#statusNotice` | holds: one text holds each file with its path, said after the window's own notice and the daemon's |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `pr.md:3`, "The status line says which file could not be read, where it is now and what Owlery started with" | of a file it could not move, `apps/desktop/src/daemon/state-file.ts#asideSays` does not say what Owlery started with |
| `changelog.md:9`, "The status line says how many edits wait and where that list is, at each start" | where the system refuses to list the run folder, `apps/desktop/src/daemon/daemon-unsaved-edits.ts#waitingSays` says that the list may stand there; no reason rests on it |

```aicd
target: d567efc673e576aa85c5bb426320eadbd47b1aea against 52b3183b8c886bd232b796612a7b47586af79162
Verdict: withheld reason: (1) `apps/desktop/test/settings-budgets.test.ts:93` says that a Save that changed no field sends nothing, and since `1153d5b06` the case no longer holds it: with `&& budgetsChanged` taken out of `apps/desktop/src/renderer/app-settings.ts:362` it passes, and before the change it failed. (2) `docs/architecture.md:151` and `docs/architecture.ko.md:151` say that a folder Owlery made whose login names no email is named "Account" with its id; `apps/desktop/src/daemon/daemon-accounts.ts:323` names it by one more than the accounts kept beside System default. (3) `changelog.md:11` says that a new account whose login names no email is called "Account" with a number; one whose folder the person hands over is named by the folder's last name, `apps/desktop/src/daemon/daemon-accounts.ts#addAccount`. (4) `changelog.md:7` says that the status line names, for each such file, what Owlery started with; for a file it could not move, `apps/desktop/src/daemon/state-file.ts#asideSays` does not say it.
```
