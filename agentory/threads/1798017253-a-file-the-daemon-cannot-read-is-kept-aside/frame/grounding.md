# Grounding: a file the daemon cannot read is kept aside

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *State lives in three places*, the rule that opens "A daemon that cannot read `repositories.json` keeps the file aside" | the kept name, the three facts of an unread file, the counts taken from it, the store in memory where the rename fails, and the status line: H1 to H3 widen it and change none of it for that file |
| `docs/architecture.md` *State lives in three places*, the rule on the accounts | it states that the start clears a setting that names no kept account, which *Scope* item 4 changes |
| `docs/architecture.md` *State lives in three places*, the rule on `stage-models.json` | a pane's chain command reads the same files, so H1 has a reading that moves nothing |
| `docs/architecture.md` *Overall layout* | a new subject stands in a module of its own, and the guide and the limit of a file's lines |

## Facts

- **The defect stands.** `executed`: a probe bundled the stores of the commit with esbuild, with stand-ins for `node-pty` and `ws`, wrote `{ not json` as each file, started the store and made one change. `accounts.json`, `keep-awake.json`, `budgets.json`, `stage-models.json`, `stage-ranges.json`, `limits.json`, `agent-memory.json`, `last-look.json`, `record-times.json` and `ready-worktrees.json` were each written over, and no other file stood in the folder. An `accounts.json` of mode 000 that held one account was written over with none.
- **What produces it.** Each of those stores reads its file in its own constructor or function, takes any failure as an absent file, and writes through `writeWholeFile`, whose rename replaces whatever stands at the path. The producer is that reading, in the repository, and the frame changes it.
- **The inventory.** `executed`: `git grep -n 'writeWholeFile(' -- apps/desktop/src` lists each call. The callers that are no state file by *Scope* are `adapters/claude.ts`, `chain-command-stages.ts`, `check-output.ts`, `comment-texts.ts`, `daemon-gate.ts`, `discovery.ts`, `pane-chain.ts` and `record-writer.ts` of `apps/desktop/src/daemon/`, and the three of `apps/desktop/src/main/`.
- **A value that does not read is lost at a change to another key.** `executed`, the same probe: a cap `"many"` and a model `later-model` were gone.
- `unsaved-edits.ts` refuses a file with a field it does not know, and so keeps the file aside. `line-comments.ts` refuses its file for one inside a comment's source or a side it was read between. No other state file is refused for one.
- `StageModelsStore` and `StageRangesStore` are also constructed in `chain-command-setup.ts` and `chain-command-stages.ts`, which run in a pane's process.
- The window draws `storeNotice` as it is, in `apps/desktop/src/renderer/sidebar.ts` through `apps/desktop/src/renderer/view/connection.ts`, after its own notice and the daemon's and before the agent's. `releasesNotice` is drawn in the dialog "Open a release" alone. The line comments, the pane records and the unsaved edits say an unread file in the log alone.
- `apps/desktop/src/daemon/daemon-accounts.ts` clears at its start the account of each repository and work item that names an account the store does not hold, and writes `repositories.json`. Its comment gives the reason: an account added later under that id would take a setting it was never given. *Scope* item 5 answers that reason without the write.
- `accountFor` of `apps/desktop/src/shared/protocol-accounts.ts` takes the nearest setting that is not null, and does not ask whether the account is kept. `git grep -n 'accountFor(' -- apps/desktop/src/daemon` lists the daemon's callers. The window calls it on what the daemon sent, so a null there needs no change of the window.
- The window sends the account of a repository or a work item only where the choice differs from the one it was sent (`apps/desktop/src/renderer/view/settings.ts`, `apps/desktop/src/renderer/work-item-dialogs.ts`).
- A pane's record in `panes.json` names an account, and a resume takes it where the store holds that id (`apps/desktop/src/daemon/daemon-resume.ts`).
- `AccountStore` finds the folder for made accounts from its file's path, so a store that keeps no file for A6 loses that folder too, which A7 answers.
- `apps/desktop/src/daemon/accounts.ts` gives a folder handed over the next id with no look at the folders of `accounts/`, and a folder it makes the next id at which nothing stands.
- `apps/desktop/src/daemon/ready-worktree.ts` removes at its start each ready worktree that no entry of the file names, whether or not the file read. A ready worktree holds no person's work.
- `apps/desktop/test/role-bundle-app.test.ts` starts the built app on a run folder with a damaged `repositories.json` and reads the status line, and takes a function that writes the run folder first.
- The size check `scripts/file-sizes.mjs` names a file past 800 lines and refuses one past 1,000 under `apps/desktop/src` and `apps/desktop/test`. `executed` with `wc -l`: `repositories.ts` 725, `accounts.ts` 443, `apps/desktop/test/repositories.test.ts` 791, `apps/desktop/test/repositories-file.test.ts` 337, `apps/desktop/test/accounts.test.ts` 452.
- No install stood in the work item's worktree, so no file of the suite was run.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Each store keeps its own copy of the rename, as five do today | The next store is written without it, as ten were | One module holds the acts, and a store gives only its reading |
| `writeWholeFile` itself refuses or moves what it cannot parse | It writes texts, prompts and records that are no JSON, and it cannot know a store's shape | The judgment needs the store's reading, at the start |
| Copy the file aside and leave it in place | The next start reads the same file as unread, copies it again and says it again | The rename ends it at one start |
| One bad value refuses the whole of a settings file | A cap this build does not know turns off each other cap and the hold on usage | A store of settings starts with what it reads |
| Leave a value under a known key in place until the person sets that key | A damaged budget stays unread and unsaid while sessions run with none | The person is told, and the file is kept whole |
| Leave out `last-look.json`, `record-times.json` and `agent-memory.json` as made again | #281 names the three and asks that every file be kept and said | Offered to the person as Q1 |
| A new field of `ready` with one entry for each file | A window of an earlier build attached to this daemon would say nothing | `storeNotice` is drawn as it is by every window since #257 |
| A unit in `whole-file.ts` in place of a module | That file answers for the write alone, and the window's main process imports it | The judgment of a read is a subject of its own |
| Clear the settings at a start whose `accounts.json` was unread, as each start does | The person brings the file back, and each repository and work item runs under System default until set again | A file that could not be read would have the daemon write over state that was read well |
| Keep the settings only at the start that found the file unread | The next start reads a new file that lacks the id, and clears them | The setting stays at every start, so nothing has to remember which start it was |
| Note each cleared setting in a file of its own, and put it back with the accounts | The note goes stale at a change of the setting meanwhile | The setting itself is the record |
| Send a client the id of the account that is gone | A window draws a number for a name, and its menu holds no such choice | A client reads null and shows what a session takes; the status line says why |
