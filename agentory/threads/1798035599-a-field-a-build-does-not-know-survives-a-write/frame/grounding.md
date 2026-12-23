# Grounding: a field a build does not know survives a write

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *State lives in three places* | what the two files hold, and that a file whose shape does not read is kept aside whole, so this work meets only files that read |
| `docs/architecture.md` *Overall layout* | a new subject stands in a module of its own, and no file under `apps/desktop/src` or `apps/desktop/test` passes 1,000 lines |
| `docs/testing.md` *The layers* | the stores' cases call the store, and one `Daemon` case for each file shows the real path |

## Facts

Facts about the code are read in #281's tree, on 2026-12-23.

- **What produces the loss.** `apps/desktop/src/daemon/repositories.ts` accepts an entry with a field it does not know, copies only the fields it names into its own objects, and writes the whole file from those objects at each change. `apps/desktop/src/daemon/accounts.ts` does the same. So the defect stands, and the first change of any kind drops the field.
- The daemon writes both files with no act of a person. A pull request that GitHub answers again writes the first, and a usage value of a session writes the second. The files of settings are written at the person's change of that setting, and at a start that kept one aside after reading a part of it.
- `apps/desktop/src/daemon/releases.ts` and `apps/desktop/src/daemon/pane-records.ts` hold beside each entry what the file held, and write their changes over it. So the approach has a precedent in the tree. `releases.ts` also lays a changed close over the fields the file held for it.
- Structural assumption: an entry keeps its object while the store holds it, and an inner value is never changed in place. In `repositories.ts` each change of an inner value puts another object there. The search `git grep -n -E 'Object\.assign\(|(chain|pullRequest|setup|route|stage|working|newest)\.[a-zA-Z]+ = [^=]' -- 'apps/desktop/src/daemon/*.ts'` (executed on #281's tree) prints no change in place of a stored inner value. The one it prints for a chain is in `apps/desktop/src/daemon/chain/store.ts`, on the copy the start makes. The search is a sample of spellings.
- Structural assumption: the start's readings of a chain, a pull request and a setup copy named fields alone, at each depth, so an unknown field is in none of the store's objects. `chain/store.ts`, `github.ts` and `worktree-setup.ts` hold them.
- The start changes more than an unknown field in three places: a chain that reads running becomes stopped, a setup that reads running becomes failed, and the id of a pane or of a headless session becomes null. A chain in a state an earlier build used reads as none.
- Retired fields: a script read the fields of the stores' interfaces at every commit of `origin/release/next` that changed either store (executed). `paneChain` of a repository is the one field that stood and no longer stands. `accounts.ts` has none. Inside a chain, `reviewedAt` and the names of a state and of a kind of stage are of an earlier build, and `chain/store.ts` reads them at each start.
- No other program reads either file. The search for the two names in `apps/desktop/src`, `apps/desktop/scripts` and `apps/desktop/role-bundle` (executed) finds the two stores as their readers.
- `apps/desktop/src/daemon/line-comments.ts` refuses a comment's source with a field its kind does not have, and a side with a second key. Its comments keep any other unknown field in the comment object, and a client is sent it.
- `apps/desktop/test/repositories-file.test.ts` holds that the store's objects carry only the store's fields, and `apps/desktop/test/repositories.test.ts` that `paneChain` is gone at the next write.
- The size check: `scripts/file-sizes.mjs` names a file past 800 lines and refuses one past 1,000. On #281's tree (executed, `wc -l`) `repositories.ts` holds 700 lines, `accounts.ts` 498, `repositories.test.ts` 791, `repositories-file.test.ts` 381, `accounts.test.ts` 541, `daemon-repositories.test.ts` 532 and `daemon-accounts.test.ts` 519.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| `repositories.json` alone, as the issue names it | A field a later build gives an account goes at the first usage value, which arrives with no act of the person | the account file has the same cause and the same silent write, and takes the same module. Q1 offers this narrowing |
| Every file, nine of them | One pull request changes nine stores, for settings a person sets again in one press | the loss there follows a press on that same setting, and the size is more than the issue holds |
| Entries alone, with no field of an inner value | The first pin drops a field of a chain that has not moved | the issue asks that a field survives a read and a write, and a value that stands carries no risk |
| Every depth, a changed value included | A later build reads why a chain waited beside a chain that has since gone on, and acts on it | the field and the value are then of two states |
| The daemon's own change at a start keeps the field, as the draft from #281 had it | A chain reads stopped beside a field of its running state | the same two states |
| Unknown fields inside the store's objects | A client is sent them with the lists, and each comparison and copy meets fields nobody named | they stand beside the objects |
| Each store holds the whole file as it was read and writes changes over it, as `releases.ts` does | `repositories.ts` changes its objects in many methods, and each would write twice | the store's objects stay the one source, and the fields are laid over at the write |
| A version in each file, and a build that refuses a newer one | A person who goes back one release meets an empty window for a file it can read | the shape decides already, and #281 keeps aside what does not read |
| The units inside `repositories.ts` and `accounts.ts` | The one judgment stands twice, and `repositories.ts` nears the guide of its lines | a module of its own |
| `line-comments.json` reads past an unknown field in a source or a side | A comment is sent about another text than the one it was written on | a file kept aside loses nothing |
