# Review round 2: 1798017253-a-file-the-daemon-cannot-read-is-kept-aside

```aicd
target: ffa08a724, fixes eab39cda7..549c03135
```

The range holds a merge of `origin/release/next` at `633f055f8`. This round reviewed the branch's own commits after it. The merge resolved no conflict by hand, and nothing it brought in contradicts this change. No finding below is a `must`.

## Findings

### 1. After an unread `repositories.json` that states no counts, a release in `releases.json` becomes the release of the first repository the person adds

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/repositories.ts:370`, `apps/desktop/src/daemon/repositories.ts:314`, `apps/desktop/test/repositories-file.test.ts:28`, `agentory/threads/1798017253-a-file-the-daemon-cannot-read-is-kept-aside/frame/plan.md:16`
evidence: executed the probe case P5 in `## Probes`; read `apps/desktop/src/daemon/daemon-release-close.ts:294`, `apps/desktop/src/daemon/daemon-releases.ts:151`
```

Why it matters: Owlery can then act for one repository's release in another repository. `releases.json` names its repository by id. The probe kept a release 0.8.0 of repository 1, which read `closing`, beside a `repositories.json` that holds no JSON. Before a repository was added, the release showed no repository. The first repository added took the id 1, the release then showed that repository's folder, and `mergeHold` held merges into the release's branch there. By the code, `ReleaseCloseSubject.read` finds the repository by the same id and runs `gh` and git in its folder. The probe did not run a close.

This work does not make it worse. The store of the base gives the id 1 on the same file, and `releases.json` was kept there too. A list that states its counts is safe: the repository added took the id 5, and the release showed none.

The fix is one step from what stands now, since the draw for a work item is already there. The row of `plan.md` that opens "Ids start above the edits that wait" chose the ids from 1 because the edits, the panes, the comments and the times are kept under a work item's id. It does not weigh the releases. With the snippet applied in the clone, the repository added took a drawn id and the release showed none. A request's id is drawn beside it, so a request made later shares none with a work item of the list put back.

```ts
    if (drawn) this.counts = { ...this.counts, nextWorkItemId: drawnNextId(), nextRepositoryId: drawnNextId(), nextRequestId: drawnNextId() };
```

The fix pass also owes these:

- Five cases of `apps/desktop/test/repositories-file.test.ts` expect the ids 1 and fail against the snippet: the one that opens "starts empty where the file is not a list of repositories", and the four that open "keeps aside" for a text that is no JSON, the text null, a file it cannot open and a folder.
- A new case holds a release beside such a list.
- The class docstring of `RepositoryStore`, *Scope* item 7, the `Starts with` cell of `repositories.json`, the row of `plan.md` and the sentence "Where it states none, the daemon draws the next work item's id" in both editions and in `## Rule changes` say which ids are drawn.

```aicd
verdict: fixed 5306db062
answer: Where the ids of an unread `repositories.json` are not known, the next id of a work item, of a repository and of a request is drawn, by the finding's snippet. A group's id still begins from 1, since it is read with its repository or its work item alone, whose ids are new. The new case A25 of `daemon-releases.test.ts` keeps a release beside a list that is no JSON: it belongs to no repository, then not to the one added, and to its own once the list is back. It fails with the repository's draw taken out. The cases of `repositories-file.test.ts` expect the drawn ids, and one fails with each of the two draws taken out. The class docstring, *Scope* item 7, the `Starts with` cell, A25, the row of `plan.md`, both documents, their items and the changelog say which ids are drawn (f234a06f8, 07a868055).
location: `apps/desktop/test/daemon-releases.test.ts`
```

### 2. From the second start on, the status line says that an unread list still stands and does not say where, so a person cannot end the wait

```aicd
severity: should
kind: frame gap
location: `apps/desktop/src/daemon/daemon-unsaved-edits.ts:58`, `apps/desktop/src/daemon/state-file.ts`, `apps/desktop/test/daemon-unsaved-edits.test.ts`, `agentory/threads/1798017253-a-file-the-daemon-cannot-read-is-kept-aside/frame/design.md:91`
evidence: executed the probe case P4 in `## Probes`; read `apps/desktop/src/daemon/daemon-unsaved-edits.ts:58`
regression: round-1#2
```

Why it matters: a person who never puts the list back reads this text at every start, for as long as the kept file stands. `waitingSays` names two ways out, that Owlery reads the list or that no such list stands there, and both need the file's path. The path is said at the start that kept the file aside, and at no later one. The frame's H2 asks the text for the number of edits, what shows them and what removes them, and asks for no path. The fix wrote that text, and so the gap came with it.

The probe also met a second way to the same text. A person who repairs a copy of the kept file and leaves the kept one where it is gets the work item and its edit back. An edit of a work item made meanwhile then waits, and the text says at each start that a list "could not read still stands". That is true of the kept file, and only its path tells the person which file to remove.

The snippet was not run.

```ts
// state-file.ts, in `StateFile`: the path in place of the yes or no; `keptStands()` stays for the callers that need no path.
  /** The path of the file `keptStands` speaks of, the newest where several stand, or null where none is listed. */
  keptAt(): string | null {
    if (this.aside !== null) return this.aside.keptAs ?? this.aside.refused;
    if (this.folder === undefined) return null;
    try {
      const last = readdirSync(this.folder).filter((name) => name.startsWith(keptPrefix(this.name))).sort().at(-1);
      return last === undefined ? null : join(this.folder, last);
    } catch {
      return null;
    }
  }

// daemon-unsaved-edits.ts, `waitingSays(count, at)`, with `at` handed on by `RepositoryStore`:
  const stands = at === null ? "still stands in its folder" : `still stands at ${at}`;
  return `Owlery keeps ${edits} not in its list, because a list of repositories it could not read ${stands}. ${shows} Once Owlery starts with no such list in that folder, it removes each unsaved edit whose work item its own list does not hold.`;
```

```aicd
verdict: fixed 5306db062
answer: The text names the path of the unread file at each start, and ends with what ends the wait: a list that holds the work item, or a start with no unread list in that folder. `StateFile.keptAt` gives the path, and `RepositoryStore.awaitedAt` hands it on as of the start. Where several kept files stand, it is the last by name, and the start after that one is gone names the next. Where the folder could not be listed, the text says so. The case that opens "gives no work item made later the id of an edit that waits" puts a repaired copy back beside the kept file and reads the kept path in the text. The case that opens "keeps the edit of a work item it does not list" reads the path at the second start. The mutant that swaps the two wordings survived those two cases, since they build the expected text with the same function, and the case of the text's words fails on it. H2, H4, A24, *Scope* item 7, both documents and the changelog name the path (f234a06f8). The records commit f234a06f8 took that mutant into `daemon-unsaved-edits.ts` by mistake, and 77fb075ca put the line back.
location: `apps/desktop/src/daemon/repositories.ts`, `apps/desktop/test/state-file.test.ts`, `apps/desktop/test/repositories-file.test.ts`
```

### 3. The changelog says that the edits are removed once no unread list stands, and that is also the start after the list is put back

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798017253-a-file-the-daemon-cannot-read-is-kept-aside/changelog.md:9`
evidence: executed the probe case P4 in `## Probes`; read `apps/desktop/test/daemon-unsaved-edits.test.ts:240`, `apps/desktop/src/daemon/daemon-unsaved-edits.ts:81`
```

Why it matters: a person decides by this sentence whether to put the list back. It reads "They are removed at a start of Owlery's daemon at which no list it could not read stands in its folder any more." Where the person renames the kept file back, no such list stands, so the sentence says that the edits go. The code keeps each edit whose work item the list then holds. The status line's own text says it right.

```text
In place of the entry's last sentence:
At the first start at which no list it could not read stands in its folder, Owlery removes only the edits of work items that are not in its list, and the ready worktrees of repositories that are not in it.
```

```aicd
verdict: fixed f234a06f8
answer: The entry says that the first start with no such list in the folder removes the waiting edits whose work item is not in the list then, and the ready worktrees of repositories that are not in it. It leaves out the word "only" of the finding's text, since an edit of an archived work item goes at a start too.
```

### 4. An account with no email is not called by its place in the list, and one sentence of the protocol still names it by its id

```aicd
severity: should
kind: acted-on record
location: `apps/desktop/src/shared/protocol.ts:94`, `apps/desktop/src/daemon/daemon-accounts.ts:298`, `apps/desktop/src/daemon/daemon-accounts.ts:321`, `apps/desktop/test/daemon-made-accounts.test.ts:256`, `apps/desktop/test/daemon-made-accounts.test.ts:314`, `agentory/threads/1798017253-a-file-the-daemon-cannot-read-is-kept-aside/changelog.md:10`, `agentory/threads/1798017253-a-file-the-daemon-cannot-read-is-kept-aside/frame/design.md:15`
evidence: executed the probe case P2 in `## Probes`; executed `git grep -n -E "place in the list|its place among the accounts|Account <id>" -- apps/desktop docs agentory`
regression: round-1#1
```

Why it matters: a person who reads "Account 2" and the changelog looks at the second row of the list, and that row is another account. `AccountsSubject.endAdd` counts the accounts beside System default, which stands first in the list, and adds one. The frame says "with its place in the list", the fix wrote the count, and the two differ by one from the first account on. In the probe "Account 2" stood third, below "Work".

The name does not move. It is stored when the account is added, so a removal changes no other account's name. After a removal the number and the row differ further: with "Work" removed, the next account was called "Account 3 (2)", because "Account 3" stood already. No two accounts share a name at one time, so the names are safe and only the sentences are wrong. A number can come again for a later account once its first holder is removed.

`protocol.ts:94` also still ends "and keeps it as `Account <id>`, its sign-in not read, where the agent could not say". The code gives the counted name there too.

```text
protocol.ts, both names in the sentence on `addAccount`:
`Account <n>`, one more than the accounts kept beside System default at that moment
... and keeps it as `Account <n>`, its sign-in not read, where the agent could not say.

daemon-accounts.ts, the docstring and the comment of `endAdd`: the same words in place of "its place among the accounts".

changelog.md:
- **A new account whose login names no email is called "Account" with a number,** one more than the accounts you have added by then, such as "Account 2". A sentence about an account Owlery does not keep no longer shows a number.

design.md, *Scope* item 5, in place of "with its place in the list":
with one more than the number of accounts kept beside System default at that moment
```

The two case titles take the same words.

```aicd
verdict: fixed 5306db062
answer: The sentences say "one more than the accounts kept beside System default at that moment", in `protocol.ts` at both names, in the docstring and the comment of `endAdd` and in the two case titles, and in the changelog and *Scope* item 5 (f234a06f8). The search of the finding still prints, beside the two round records, the case title of `daemon-made-accounts.test.ts` that names the folder `accounts/<id>` and says the account is named by the email, a comment of `diff-view.ts` on a file's place, and two titles of `pull-request-checks.test.ts` on a check's place. None of them speaks of an account's name with a number.
```

### 5. Two sentences of both documents do not hold in every case: the ids that an unread file does not give, and the folders of a take that was cut

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:337`, `docs/architecture.ko.md:337`, `docs/architecture.md:343`, `docs/architecture.ko.md:343`, `apps/desktop/src/daemon/ready-worktree.ts`, `agentory/threads/1798017253-a-file-the-daemon-cannot-read-is-kept-aside/frame/design.md`, `agentory/threads/1798017253-a-file-the-daemon-cannot-read-is-kept-aside/frame/plan.md:15`
evidence: executed the probe cases P3 and P6 in `## Probes`; read `apps/desktop/src/daemon/daemon-resume.ts:75`, `apps/desktop/src/daemon/daemon-resume.ts:155`, `apps/desktop/src/daemon/ready-worktree.ts:292`
regression: round-1#1
```

Why it matters: the first sentence is the one path to a wrong account that the documents name, and a reader takes it for the only one. The fix left that path and named it. It names a setting in an unread `repositories.json` alone. An unread `panes.json` gives no ids either, and each of its records names an account. The probe lost `accounts.json` with none kept aside, beside a `panes.json` the system refused to read. The account added took the id 1, and once `panes.json` was put back the ended pane of the lost account 1 stood under it. The resume was refused there, because the new account's folder does not keep the conversation. By the code, it is not refused where the two folders keep the same conversations, as folders that link to one place do. No other path to a wrong account was found.

The sentence is clear otherwise. It needs both losses at once, and the draw closes every path that leaves a kept `accounts.json`.

The second sentence says that the daemon leaves the folders of a take that an earlier daemon was stopped in. Where that daemon stopped before it unlocked the ready worktree, git still lists the folder under Owlery's lock, and `ReadyKeeper.start` removes it. The probe found it gone. Nothing of a person is lost, since a work item only ever holds the folder the take moved it to, so the words change and the code stays.

```text
docs/architecture.md:337, the end of the sentence that opens "A `repositories.json` the daemon could not read gives it no ids":
Neither a `repositories.json` nor a `panes.json` the daemon could not read gives it ids, so where `accounts.json` is lost with none kept aside, or states a next id below one it gave, a setting or a pane's record in that file can name the id of an account added before a person puts the file back.

docs/architecture.ko.md:337:
읽지 못한 `repositories.json`이나 `panes.json`에서는 id를 얻지 못하므로, `accounts.json`이 옮겨 둔 파일도 없이 사라졌거나 이미 준 id보다 낮은 다음 id를 적고 있으면, 사람이 그 파일을 되돌려 놓기 전에 더한 계정의 id를 그 파일의 설정이나 칸의 기록이 가리킬 수 있습니다.

docs/architecture.md:343, in place of "The daemon also leaves the folders of a take that an earlier daemon was stopped in":
The daemon also leaves the folder that a take an earlier daemon was stopped in moved the ready worktree to

docs/architecture.ko.md:343, in place of "앞선 데몬이 가져가던 중에 멈춘 폴더와":
앞선 데몬이 가져가던 중에 멈췄으면 준비해 둔 worktree를 옮겨 간 폴더와
```

The items of `## Rule changes`, the row of `plan.md`, H3's last sentence and the docstring of `ReadyKeeper.start` take the same words.

```aicd
verdict: fixed f234a06f8
answer: Both documents take the finding's words for the ids and for the folder of a cut take, and so do H3 and the row of `plan.md`. The items of `## Rule changes` were written again from the documents' diff in 07a868055. The docstring of `ReadyKeeper.start` and the title of the case A24 of `ready-worktree-removal.test.ts` changed in 5306db062; the docstring also says when the folder the take moved from stays. The pass met one more path to a wrong account, which no finding names, and closed it in 5da204f62. After a second unread `accounts.json`, the new draw can fall below a drawn id that a folder or a setting still names. `passOver` then went on by one from that id, and the id next above it may be an account of the second kept file. `state-file.ts#idAbove` now goes on from a drawn id by a draw, for accounts and for work items. The case of `accounts.test.ts` that opens "gives an account added after a second unread file" fails with the step of one put back. H4, *Scope* item 5, A23, `plan.md` and both documents say it.
location: `apps/desktop/src/daemon/state-file.ts`, `apps/desktop/src/daemon/accounts.ts`, `apps/desktop/src/daemon/repositories.ts`, `apps/desktop/test/accounts.test.ts`, `apps/desktop/test/state-file.test.ts`, `apps/desktop/test/repositories-file.test.ts`, `apps/desktop/test/daemon-accounts.test.ts`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: no path that leaves a kept `accounts.json` hands a session the wrong account. The first round's probe was run again. The account added at the unread start took a drawn id, its work item ran under it, and after the put-back the setting read as none and the session ran under the default. The interrupted start gave a drawn id too. The next id is raised above the settings, the pane records and the folders at each start, so a drawn id that a setting still names is not given again after the put-back.

A large id reads everywhere this round looked. `statusLineOf` parsed it from a status line, the store of the base read it from the file, and `chain/store.ts:36` takes any whole number a double holds. The window carries it as text in its menus and back as a number, and 2^47 is well below the largest whole number that keeps exactly. No sentence prints it; a path under `accounts/` does.

```aicd
confirms: round-1#2
```
What holds: the readable edit stayed in its file over three starts, a second unread list among them, and came back on its own work item. The work items made after each unread list took drawn ids, so none showed it. After a second unread list both edits waited, and the text said two. The keepings and the ready worktree stay by the case of `apps/desktop/test/ready-worktree-removal.test.ts` that opens "leaves the ready worktree, the folders of a cut take", which failed on each of the two breaks in `## Probes`.

```aicd
confirms: round-1#3
```
What holds: both editions and `design.md:21` name `line-comments.json` with its two places, and name the three values of `releases.json` that leave the file read, as `apps/desktop/src/daemon/line-comments.ts:34` and `apps/desktop/src/daemon/releases.ts:49` have it. The three searches of the finding print no old wording outside round 1's record.

```aicd
confirms: round-1#4
```
What holds: the docstring names the settings and the pane records, and the search for `passOver(` prints the same three calls on the accounts.

What matched: whether the change does what the issue asks. The fixes keep each file aside and said as before, and add a new `accounts.json` written at once.

What matched: whether what worked before still works. A start that finds no unread list drops an edit whose work item is not listed, and turns keeping off for a repository not listed, as at the base. A run folder with no file at all counts its ids from 1.

What matched: whether the chance stated in the documents holds. Two ids counted on from two draws meet for one pair with a chance of at most one in 2^47 less 2^40, which is below one in a hundred million million.

What matched: each item of `## Rule changes` against the diff of `docs/`. Each `from:` stands in the base, and each `to:` stands at the target, in both editions. The two items whose `from:` still stands keep their sentence and add one after it.

One subject: `apps/desktop/test/chain-command-stages.test.ts` holds the chain command's stages alone, as round 1 found, and the fixes did not touch it. It stands at 996 lines, and the check refuses one past 1,000.

The lines `case-candidates.mjs --new` prints are all `paired`. Those by title that round 1 judged stand as it said, since the fixes changed none of those cases. Each of the others stands:

- `daemon-unsaved-edits.test.ts:303` with eight cases of other files: they share only the shape of two calls that compare a text, and each holds the words of its own function.
- `repository-settings.test.ts:64` with `work-item-start.test.ts:104`: two functions, each of which must let the accounts' refusal through in its own order of reads.
- `daemon-conversations-no-pane.test.ts:33` with `daemon-resume.test.ts:243`: a bring-in and a resume, two acts with a check of their own after the listing.

## Nits

| What differs | Location |
|---|---|
| The phase record says that an unread `accounts.json` hands its `nextId` on, which the fix of round 1's first finding ended, as that finding's close states | `agentory/threads/1798017253-a-file-the-daemon-cannot-read-is-kept-aside/trail/phases/phase-2.md:8` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at one commit | `agentory/threads/1798017253-a-file-the-daemon-cannot-read-is-kept-aside/gaps.md` *Not verified* | the orchestrator, at the broad run |
| The built app's status line at the target; this round did not start the built app | `apps/desktop/test/role-bundle-app.test.ts` | the orchestrator, at the broad run |
| A release's close that runs against the wrong repository: finding 1 shows the release joined to it and the hold there, and reads the rest | `apps/desktop/src/daemon/daemon-release-close.ts:294` | the orchestrator |

## Probes

The probes were two files, `test_tmp_round2.test.ts` (P1 to P5) and `test_tmp_round2b.test.ts` (P6), in a clone at the target, run with `node scripts/test-in-electron.mjs` in `apps/desktop`. The stores of the base were copied beside them. The clone is deleted.

| Command | Result |
|---|---|
| P1, the first round's put-back and its interrupted start | the work item ran under "Mine" before the put-back; after it the accounts were 1 "Work" and 2 "Client", the setting read as null, and the session ran under 1, the repository's; the interrupted start gave an id above 2^40; the base's store read the new file with the large id; the status line's first line gave the id back |
| P2, accounts whose sign-in the agent could not say | "Account 2" stood third in the list and "Account 3" fourth; with "Work" removed the next was "Account 3 (2)", and with "Account 3" and "Account 3 (2)" removed the next was "Account 2 (2)"; no kept name changed |
| P3, `accounts.json` lost beside a `panes.json` in mode 000, which is then put back | the account added took the id 1; the ended pane stood under account 1, "Mine"; the resume answered that "Mine" no longer keeps the pane's conversation |
| P4, an edit beside an unread list, over five starts | the first text held the kept path and the second did not; three work items took the ids 1 and two drawn ones; both edits stayed; after a repaired copy was put back, edit 1 showed on its work item and the text went on at that start and the next |
| P5, a release of repository 1 beside an unread list | no JSON: the repository added took 1, the release showed its folder, and the hold stood there; a list that states its counts: 5, no folder and no hold; the base's store gave 1 and 5 |
| P6, a take cut before the unlock, with the list awaited | the ready worktree's folder was gone after the start, and the file still named the take |
| P1 to P6 with `repositories-file.test.ts` and `daemon-unsaved-edits.test.ts`, with the snippet of finding 1 applied | the repository added took a drawn id, and the release showed no folder and no hold; 36 cases passed, and the five that finding 1 names failed |
| `ready-worktree-removal.test.ts` with the start's `!awaited` on a cut take removed, and then with its guard on the folders listed before removed | one case failed on each, the one that opens "leaves the ready worktree, the folders of a cut take" |
