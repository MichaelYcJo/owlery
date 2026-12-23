# Review round 4: 1798017253-a-file-the-daemon-cannot-read-is-kept-aside

```aicd
target: a3a5c3c13, fixes b4aaa4415..a3a5c3c13
```

The range holds a merge of `origin/release/next` at `52b3183b8`. This round read the branch's own commits, the lines the merge joined by hand, and the merged tree where #1738 meets this work.

## Findings

None.

## Confirmations

```aicd
confirms: round-3#1
```
What holds: `storeRead` takes nothing of a list it refuses (`apps/desktop/src/daemon/repositories.ts:288`), so the constructor draws the next ids of a work item, of a repository and of a request beside each unread list. The put-back of round 3 ran again at the target, for a list that states its counts and for one that states none. The ids given meanwhile were drawn, and the repository and the work item added after the put-back took 2 and 2. The release of the repository added meanwhile belonged to no repository, and no work item counted the pending comment. The fix is not the finding's line, and it covers the same paths: the standing condition holds wherever nothing was read and an unread file stands. Round 3's finding was the second of its chain, and this round adds none.

What matched: whether anything read the stated counts of a refused list and lost them. The constructor alone read them. It writes the new `repositories.json` at once whether or not a part was taken, so `partly` now being false changes no write, and the text of the status line does not use it for this file. The one count that is not drawn is a group's. A work item's group is looked up among its own repository's groups, in the daemon and in the window, and `last-look.json` holds it under the work item's id. So a group's id that begins from 1 again meets none of another repository.

What matched: whether a list whose own ids were drawn holds up in the same way. Where such a list is unread in its turn and then put back, the ids given meanwhile come from another draw, so the two meet only by the chance the accounts' rule states. An edit that waits above a drawn id is passed over by a draw, and the changed case of `apps/desktop/test/daemon-unsaved-edits.test.ts` holds it.

What matched: where #1738 and this work meet. The hold on the usage limit reads an account's id through `accountFor`, which answers a setting of an account not kept as none. The end of a stage reads the id its session ran under, and an account not kept then gives no limit. The merge joined by hand the imports of `daemon-chain-stage.ts` and the options in `daemon-wiring-load.ts`, and both sides stand in each.

What matched: the new sentences. The rule on the pane records in both documents says that the ids begin again where the list was lost with none kept aside, which is the one case left where they do. The rule on the files kept aside says in both editions that the ids are drawn whether or not the file states its next ids. The docstrings of `RepositoryStore`, `storeRead` and `Taken`, the comment on the times in `daemon-creation.ts`, *Scope* item 7, A25, the two rows of `plan.md` and the two sentences of the changelog hold.

What matched: each item of `## Rule changes` against the diff of `docs/`. Each `from:` stands in the base and each `to:` at the target, in both editions. The documents' check passes.

One subject: `apps/desktop/test/chain-command-stages.test.ts` holds the chain command's stages alone. It stands at 996 lines, and this range did not touch it.

The lines `case-candidates.mjs --new` prints are all `paired`. Each names cases of different stores or requests that share a form, and each case holds its own unit's answer, so they stand as the earlier rounds said. The two cases the fix adds stand too. The second row of A25 holds the release beside a list with counts, and the new case of `repositories-file.test.ts` holds the put-back, which no other case reaches.

## Nits

The rows on `pr.md` are nits, since no step of the work acts on that file. It becomes the pull request's body, so they are worth taking before the pull request opens.

| What differs | Location |
|---|---|
| "could not read one of its files, it wrote over it" and "The list of repositories alone was kept" do not hold of the base, which also kept aside the releases, the pending comments, the panes' records and the unsaved edits. This holds: "Where Owlery's background process could not read one of several of its files, it wrote over that file at the next change, and the window did not say so. [...] The list of repositories, the releases, the pending comments, the panes to resume and the unsaved edits were kept already." | `agentory/threads/1798017253-a-file-the-daemon-cannot-read-is-kept-aside/pr.md:1` |
| "Each of these files is now kept beside the new one under a name of its own" leaves out a file that cannot be renamed. This holds: "Each such file is now renamed in its own folder, with nothing in it changed. Where the rename fails, the file stays as it is, and the status line says that later changes are not kept once the background process stops." | `agentory/threads/1798017253-a-file-the-daemon-cannot-read-is-kept-aside/pr.md:3` |
| "Where Owlery could read part of a file, that part holds" holds of a file of settings alone; of the accounts, the repositories and the other lists nothing is taken. This holds: "Of a file of settings, the values Owlery could read hold; of a list, such as the accounts, nothing is taken." | `agentory/threads/1798017253-a-file-the-daemon-cannot-read-is-kept-aside/pr.md:3` |
| "What hangs on a file that could not be read waits for it" is wider than the work: three things wait for the list of repositories, and a setting waits for the accounts. The sentence can go, since the ones after it say each | `agentory/threads/1798017253-a-file-the-daemon-cannot-read-is-kept-aside/pr.md:5` |
| "runs under System default" leaves out that a person may choose another account meanwhile. This holds: "runs under System default until the person chooses another account, and the setting stays until then or until the accounts are back." | `agentory/threads/1798017253-a-file-the-daemon-cannot-read-is-kept-aside/pr.md:5` |
| "none of them attaches to a repository or a work item made meanwhile" does not hold of a ready worktree. It is kept under its repository's folder, so a person who adds the same repository again finds its keeping on. This holds: "An unsaved edit and a release attach to nothing made meanwhile. A ready worktree goes with its repository's folder, so it is there again where the person adds that repository again." | `agentory/threads/1798017253-a-file-the-daemon-cannot-read-is-kept-aside/pr.md:5` |
| "new ids are drawn at random beside a file that could not be read, so none repeats an id of the kept file" is wider than the work: the ids of a group, a release, a pending comment and a pane's record begin from 1 again. This holds: "For that, the next ids of a repository, a work item and a request are drawn at random beside a list of repositories that could not be read, as an account's are beside the accounts, far above any id counted from 1." | `agentory/threads/1798017253-a-file-the-daemon-cannot-read-is-kept-aside/pr.md:5` |
| "where two files are damaged at once and nothing of the accounts could be kept" is narrower than the path the document names. The two losses need not come at once, and an older `accounts.json` put in place opens the path too. This holds: "One path to a wrong account is left: the accounts' file is gone with none kept aside, or an older copy of it stands in its place, while the list of repositories or the panes' records could not be read." | `agentory/threads/1798017253-a-file-the-daemon-cannot-read-is-kept-aside/pr.md:7` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at one commit | `agentory/threads/1798017253-a-file-the-daemon-cannot-read-is-kept-aside/gaps.md` *Not verified* | the orchestrator, at the broad run |
| The built app's status line at the target; this round did not start the built app | `apps/desktop/test/role-bundle-app.test.ts` | the orchestrator, at the broad run |

## Probes

The probe was one file, `test_tmp_round4.test.ts`, in a clone at the target, run with `node scripts/test-in-electron.mjs` in `apps/desktop`. The clone is deleted.

| Command | Result |
|---|---|
| Q2 of round 3, a list that states its counts, unread and then put back | the repository and the work item made meanwhile took ids above 2^40; after the put-back the next took 2 and 2, the release belonged to no repository, and no work item counted a pending comment |
| The same with a list that is no JSON | the same |
| Both with `repositories-file.test.ts` and `daemon-unsaved-edits.test.ts` | 38 passed |
