# Review round 1: 1798017253-a-file-the-daemon-cannot-read-is-kept-aside

```aicd
target: b3d94ea6e against origin/release/next
```

## Findings

### 1. A work item runs under the wrong account once a kept `accounts.json` that gave no ids is put back

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/accounts.ts:85`, `apps/desktop/src/daemon/accounts.ts:157`, `apps/desktop/test/accounts.test.ts`, `apps/desktop/test/daemon-accounts.test.ts`, `docs/architecture.md:337`, `docs/architecture.ko.md:337`, `agentory/threads/1798017253-a-file-the-daemon-cannot-read-is-kept-aside/frame/design.md:89`, `agentory/threads/1798017253-a-file-the-daemon-cannot-read-is-kept-aside/frame/plan.md:12`
evidence: executed the probe case "wrong account after a put-back" and the probe case "interrupted before the new accounts.json", both in `## Probes`
```

Why it matters: a session runs under another login than the one the person chose, and nothing says so. A18 of `frame/design.md` promises that a setting made to an account added meanwhile reads as none once the kept file is back. The code keeps that promise only where the daemon learned the kept file's ids.

The probe ran this sequence through a `Daemon`:

1. The accounts 1, "Work", and 2, "Client", stand, both handed over by their folders. The repository is set to 1, and nothing names 2.
2. The system refuses the read of `accounts.json` (mode 000), so the file is kept aside with nothing taken from it.
3. The person adds "Mine". It takes the id 2, one past the only id a setting names. The person sets the work item to it.
4. The person makes the kept file readable and puts it back, as the changelog tells them to.
5. The work item's setting is 2, and its session runs in the folder of "Client".

Three cases reach it. In each, `storedRead` gives null or never runs, and no setting, pane record or folder names the account:

- the read is refused, as in the probe;
- the text is no JSON, and the person repairs it by hand;
- the daemon ends after the rename and before the new file is written (A12). The next start finds no `accounts.json`. The probe's kept file stated the next id 3, and the account added beside it took the id 1.

The existing case A18 of `apps/desktop/test/daemon-accounts.test.ts` does not meet this, because its one account is named by a setting. The row of `frame/plan.md` that opens "Ids may begin again" names only a start at which `repositories.json` is unread too, and H3 speaks only of ids the daemon read.

The ids of such a file cannot be known, so the next id has to start where no counted id reaches. The clock in seconds is such a place. The daemon needs only the kept file's name, so it still reads no kept file, and H1's rule on when a new file is written stays. The fix was run in the clone: "Mine" took an id from the clock, the setting read as null after the put-back, and the interrupted start gave an id from the clock too.

```ts
    // In the constructor, after `const read = ...`:
    if (read !== null) {
      if (read.whole === null) this.stored.nextId = read.nextId;
      else this.take(read.whole);
    } else if (this.keptStands()) this.stored.nextId = Math.max(this.stored.nextId, Math.floor(now() / 1000)); // Its ids are not known, so the next one starts above any that a count from 1 gave.

  /** Whether an `accounts.json` stands that the store read no id of: the one it could not read now, moved or not, or one an earlier start kept aside, known by its name alone. */
  private keptStands(): boolean {
    if (this.file.setAside() !== null) return true;
    try {
      return this.runDir !== undefined && readdirSync(this.runDir).some((name) => name.startsWith("accounts-unread-"));
    } catch {
      return false;
    }
  }
```

The fix pass also owes these:

- Five cases that expect a small id fail against the snippet: two in `apps/desktop/test/accounts.test.ts`, the one that opens "goes on from the next id a file it cannot read states" and A7's, and three in `apps/desktop/test/daemon-accounts.test.ts`, those of A16 to A18, of A19 and of A10. Each takes the id the daemon answers in place of a literal one.
- A new case holds the probe's sequence, and one holds the interrupted start.
- An account whose login names no email is called "Account" with its id (`apps/desktop/src/daemon/daemon-accounts.ts#AccountsSubject.endAdd`), which would then show a long number.
- The class docstring of `AccountStore`, both editions of the rule on the accounts, H3, the `Starts with` cell of `accounts.json` and the row of `frame/plan.md` state where the next id starts, and each gains this case.

```aicd
verdict: fixed 5586b953f
answer: The next id is drawn at random from 2^40 up to 2^47, and not read from the clock, because a clock set back or a second damage within one second would give an id twice. It is drawn where `accounts.json` was not read, moved or not, or is absent beside one kept aside before, and a new file is written at once where the start can write it. So an ordinary later start reads that file and draws nothing, however long the kept file stays, and an earlier build reads the id as any whole `nextId`. The replaced code took the stated `nextId` and the ids of the entries of an unread JSON object. That is dropped, since the part that does not read may name a higher id. The last text of the case A10, A23 of `accounts.test.ts` holds this. The ids of settings, pane records and folders are still passed over (the case A10 of `daemon-accounts.test.ts`). The probe's sequence stands in the case A16 to A18, and the interrupted start in the case A12, A23. An account whose login names no email is called "Account" with its place in the list, and the refusals say "Owlery keeps no such account.", so the window's sentences show no long number; a path of `accounts/` still does. The documents, H3, H4, A10, A18, A23, the tables and `plan.md` changed in d46235fd1, ed6497bb3 and 60c915736. A first mutant that put the clock in place of the draw survived, because its two ids lay two apart; the case now asks for more than 1000 between them and fails on it. Two sentences of the phase records no longer hold: that an unread file's `nextId` is handed on (`phase-2.md`), and that the ids of its entries are read (`phase-3.md`). One path is left and both documents name it: `accounts.json` is lost with no kept copy, or states a next id below one it gave, while `repositories.json` is unread.
location: `apps/desktop/src/daemon/state-file.ts`, `apps/desktop/src/daemon/daemon-accounts.ts`, `apps/desktop/src/daemon/account-requests.ts`, `apps/desktop/src/daemon/conversation-start.ts`, `apps/desktop/src/shared/protocol.ts`, `apps/desktop/test/state-file.test.ts`, `apps/desktop/test/state-file-stores.test.ts`, `apps/desktop/test/daemon-made-accounts.test.ts`
```

### 2. A start that cannot read `repositories.json` deletes the unsaved edits it can read, and the list of the repositories that keep a worktree ready

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-unsaved-edits.ts:66`, `apps/desktop/src/daemon/ready-worktree.ts:343`, `apps/desktop/src/daemon/daemon-creation.ts`, `apps/desktop/test/daemon-unsaved-edits.test.ts:205`
evidence: executed the probe case "an unread repositories.json and the readable files beside it" in `## Probes`; read `docs/product.md:173`, `apps/desktop/src/daemon/daemon-creation.ts:239`
```

Why it matters: the text a person typed and did not save is gone for good, and the status line says only that the list of repositories was kept and that nothing in it was changed. A person who puts `repositories.json` back finds the work item without its edit. `docs/product.md` *File explorer and editor* says that an edit goes when the person saves, discards or undoes it, and with a work item that is archived or deleted. A list the daemon could not read is none of these.

The probe wrote a `repositories.json` with one value of a later build, beside a readable `unsaved-edits/1.json` and a readable `ready-worktrees.json`. After the start the folder `unsaved-edits/` was empty, and `ready-worktrees.json` held no repository. `line-comments.json` stood as it was.

The defect stood at the base, and this change does not add it. It is in this round because it is the largest loss left when one state file is damaged. The subject drops each edit whose work item the store does not list, and after an unread `repositories.json` the store lists none. The pane records and the times of the records already follow the other rule: `daemon-creation.ts` drops them when an id is given again, "and not at the daemon's start".

A check of `store.setAside()` alone would not hold, since the next start reads the new empty `repositories.json` well and would drop the edits then.

```ts
// daemon-unsaved-edits.ts, the constructor: an edit of a work item the store does not list stays in its file.
    for (const id of uses.edits.workItemIds()) {
      if (uses.store.workItem(id)?.item.archivedAt != null) this.letGo([id]);
    }

// daemon-creation.ts, at both places that call `this.dropPaneRecords(new Set([<id>]))`, beside that call:
        this.letGoUnsavedEdit(stored.item.id); // NAME NOT IN `CreationUses`: hand it over in `daemon-wiring-work-items.ts`, as the archive's `letGoUnsavedEdit` is.
```

What the snippet gives up: a delete that the daemon's end cut leaves its edit's file in the run folder, listed nowhere. The case U15 of `apps/desktop/test/daemon-unsaved-edits.test.ts` expects such a file to go, and changes with it. The class docstring of the constructor changes too.

The snippet leaves `ready-worktree.ts:343` to the fix pass. There `ReadyKeeper.start` deletes the keeping of each repository the store does not list. A keeping left in the file has to stay out of `shown`, `readyWorktrees`, `readyPorts` and the refresh at the end of `start` while its repository is not listed. A person can turn that setting on again, so this half is the smaller one.

```aicd
verdict: fixed 5586b953f
answer: While a `repositories.json` the daemon could not read stands under its own or a kept name, an edit whose work item is not listed stays in its file, and the status line and the log say at each start how many wait, what shows them again and what removes them. No later work item takes its id: the stated counts go on, the ids of the waiting edits are passed over, and where the counts are not known the next work item's id is drawn. So no letting go was added in `daemon-creation.ts`. With no such file in the folder, an edit whose work item is not listed goes at the start as before, so no file is left for ever after a delete the daemon's end cut. The replaced code let go of the edits of archived work items (U15's first case holds it) and of those not listed (the case that opens "gives no work item made later the id of an edit that waits"). In `ready-worktree.ts` a keeping and a ready worktree whose setup succeeded stay while the list is awaited and are not refreshed. The folders of a cut take, and those listed before as leaving, stay too, because a work item of the unread list may hold one. `readyWorktrees` and `readyPorts` still count the ready worktree, against the finding's words, because its folder and its ports are taken. A mutant that refreshed the repositories not listed survived first; the case now changes the setup file before the start and fails on it. A24, *Scope* item 7, H2, H4, both documents and the changelog say this (d46235fd1). The edit of a work item made meanwhile goes when the kept list is put back in place of the new one, and the changelog says so.
location: `apps/desktop/src/daemon/repositories.ts`, `apps/desktop/src/daemon/state-file.ts`, `apps/desktop/src/daemon/daemon-wiring-clients.ts`, `apps/desktop/test/repositories-file.test.ts`, `apps/desktop/test/ready-worktree-removal.test.ts`, `apps/desktop/test/ready-keeper.ts`
```

### 3. The documents say that an unknown key makes only a file of `unsaved-edits/` unread, and `line-comments.json` is refused for one too

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:340`, `docs/architecture.ko.md:340`, `agentory/threads/1798017253-a-file-the-daemon-cannot-read-is-kept-aside/frame/design.md:20`, `agentory/threads/1798017253-a-file-the-daemon-cannot-read-is-kept-aside/frame/design.md:111`, `agentory/threads/1798017253-a-file-the-daemon-cannot-read-is-kept-aside/frame/design.md:139`
evidence: executed the probe case "a comment with a field its source's kind does not have" in `## Probes`; executed `git grep -n -F "is such a shape in a file of" -- docs agentory`, `git grep -n -F "빌드가 모르는 키는" -- docs agentory` and `git grep -n "makes no file unread but one" -- agentory`; read `apps/desktop/src/daemon/line-comments.ts:34`, `apps/desktop/src/daemon/line-comments.ts:43`, `apps/desktop/src/daemon/releases.ts:49`
```

Why it matters: the work item of #283 stands on this frame and writes unknown fields back. Its framer would read here that a field added to a comment's source leaves the older build reading the file. In fact the older build sets every pending comment aside.

`isSource` refuses a comment whose `source` holds a field its kind does not have, and `isSide` one whose side holds a second key. Either refusal makes the whole file unread. The probe added `later` to one comment's source, and the file was moved.

The same paragraph then lists the values that do not read and still leave a file read. The list names `panes.json`, `accounts.json` and `agent-memory.json`, and leaves out `releases.json`. In `releases.json` a proposal, a close or a taken number that does not read is read as none, and the entry stays as it stands (`releaseOf` and its docstring). The searches above print the statements of the first sentence. They find the words and not every statement in other words.

```text
docs/architecture.md, in place of "A key the build does not know is such a shape in a file of `unsaved-edits/` alone.":
A key the build does not know is such a shape in a file of `unsaved-edits/`, and in `line-comments.json` within a comment's source or within a side it was read between; everywhere else it is not.

docs/architecture.md, after "One record of `panes.json` that the build does not read stays in the file and does not count as such a shape,":
and neither does a proposal, a close or a taken number of a release in `releases.json`, which is read as none and stays in the file. Nor does a usage value, ... (the sentence goes on as it stands)

docs/architecture.ko.md, in place of "빌드가 모르는 키는 `unsaved-edits/`의 파일에서만 이런 모양으로 칩니다.":
빌드가 모르는 키는 `unsaved-edits/`의 파일에서, 그리고 `line-comments.json`에서는 코멘트의 출처나 코멘트가 읽힌 두 쪽 안에 있을 때 이런 모양으로 칩니다. 그 밖의 자리에서는 그렇게 치지 않습니다.

docs/architecture.ko.md, after the sentence on one record of `panes.json`:
`releases.json`에서 읽지 못하는 릴리스의 제안, 마감, 정해진 번호도 이런 모양으로 치지 않습니다. 없는 것으로 읽고 파일에는 그대로 둡니다.

frame/design.md:20, in place of "A field the build does not know makes no file unread but one of `unsaved-edits/`":
A field the build does not know makes no file unread but one of `unsaved-edits/`, and `line-comments.json` where it stands in a comment's source or in a side
```

The `to:` texts of the two items of `## Rule changes` take the same words.

```aicd
verdict: fixed d46235fd1
answer: Both documents, the two items of `## Rule changes` and *The state files* of `design.md` take the finding's words, and the nit's sentence in `grounding.md` names `line-comments.json`. Run again, the three searches print the two documents, the frame's lines, which hold the new words, and this record, which quotes the old ones. A script applied the items of `## Rule changes` to the documents of `origin/release/next` and got the documents of the branch, in both editions.
location: `agentory/threads/1798017253-a-file-the-daemon-cannot-read-is-kept-aside/frame/grounding.md`
```

### 4. The docstring of `passOver` says that the daemon tells it each id its other files name, and `ledger.jsonl` names accounts it is never told of

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/accounts.ts:201`
evidence: read `apps/desktop/src/shared/protocol-ledger.ts:53`, `apps/desktop/src/daemon/session-resume.ts:167`, `apps/desktop/src/daemon/daemon-role-sessions.ts:788`, `apps/desktop/src/daemon/chain/store.ts:37`; executed `git grep -n "passOver(" -- apps/desktop/src`
```

Why it matters: an agent that adds a reader of the ledger by account would take from this sentence that an id in it is never given twice. The search prints three calls: the folders, the settings and the pane records. An entry of `ledger.jsonl` names its account by id and name, and so does a stage's session in `repositories.json`. `resumeOf` compares the ledger's id with the account a stage starts under. No session goes wrong there today, because `startAnewWhereTaken` then asks whether that account's folder keeps the conversation and starts anew where it does not.

```ts
  /** Raises the next id above each of the ids given that `isPassed` takes, so no account added later takes one of them. The daemon tells it at its start the ids that the settings of its repositories and work items name (`daemon-accounts.ts#AccountsSubject`) and those its pane records name (`daemon-resume.ts#ResumeSubject`). It is told of no id that `ledger.jsonl` or a chain's stage names. It writes nothing: the next write of the file carries the next id, and each start is told again the ids that are named then. */
```

```aicd
verdict: fixed 5586b953f
answer: The docstring takes the finding's words. `git grep -n "passOver(" -- apps/desktop/src` still prints the same three calls on the accounts, and beside them the two definitions and the call on the repositories' store that finding 2 added, whose docstring speaks of the ids it is told alone.
```

## Confirmations

What matched: whether the change does what the issue asks. Each of the ten stores that wrote over a file now keeps it aside, and the status line says it. The probe put a folder, an empty file and a link to a damaged file at each of 14 paths: in each run the daemon started, 14 files were kept, 14 texts were said, and of the 14 names only `repositories.json` stood again. The file the link led to was unchanged. `agent-memory.json` was not among the 14, since a daemon with no reader of the machine does not read it.

What matched: whether what worked before still works. The texts for `repositories.json` and `releases.json` are the ones of the base, each file's form is the one an earlier build reads, and `accountFor` of `apps/desktop/src/daemon/daemon-accounts.ts:155` stands at each launch, bring-in, resume, usage hold and expected spend that took the stored id before. Finding 1 is the exception.

What matched: whether the tests protect the change. The seams the diff touches are the texts joined in `daemon-wiring-clients.ts`, the clock and the title handed to the stores, the callers of `accountFor`, `settingHeld` in the two lists, the three calls of `passOver`, and the chain command's readings. The build's mutation runs in the three phase records name a break of each but the clock of `BudgetsStore` and of `ReadyFile`, which the joined case of `apps/desktop/test/daemon-repositories.test.ts:152` reads through the kept names.

What matched: each item of `## Rule changes` against the diff of `docs/`. Each `from:` text stands in the base and not at the target, and each `to:` text stands at the target, in both editions.

One subject: `apps/desktop/test/chain-command-stages.test.ts` holds the chain command's stages alone, and the case this change adds drives `owed` and `models` over the same run folder as the cases beside it. The file stands at 996 lines and the check refuses one past 1,000, so the next case of this subject has to split it.

The lines `case-candidates.mjs --new` prints are all `paired`, by their titles. Each case stands:

- `last-look.test.ts:443` with `appearance.test.ts:113`, `discovery.test.ts:28` and `repositories-file.test.ts:202`: four files with four writers, and the first also holds that the look stays in memory.
- `line-comments.test.ts:161` with `pane-records.test.ts:101`, and `line-comments.test.ts:139` with `pane-records.test.ts:81`: two stores with two readings and two sets of words, and an unread pane record stays in its file where an unread comment does not.
- `stage-models.test.ts:89` with `stage-ranges.test.ts:124`: two stores that each write their own form.
- `line-comments.test.ts:190` with `accounts.test.ts:255`, `budgets-store.test.ts:71`, `machine.test.ts:312` and `machine.test.ts:357`: five stores, each of which must hold a change with no run folder.

A link that leads nowhere at a state file's path reads as no file, since the read answers `ENOENT`, and nothing is said. H1 states this, and the first write replaces the link as it does a link that leads somewhere. What the link named is not touched.

## Nits

| What differs | Location |
|---|---|
| "No other state file is refused for one" is false of `line-comments.json`, as finding 3 shows | `agentory/threads/1798017253-a-file-the-daemon-cannot-read-is-kept-aside/frame/grounding.md:18` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at one commit | `agentory/threads/1798017253-a-file-the-daemon-cannot-read-is-kept-aside/gaps.md` *Not verified* | the orchestrator, at the broad run |
| The built app's status line at the target, which the phase records say was read at `d34201b09`; this round did not start the built app | `apps/desktop/test/role-bundle-app.test.ts` | the orchestrator, at the broad run |
| Two daemons that start on one unread file at the same moment. By the code, the second one's rename fails and it keeps its changes in memory, or it moves the first one's new file to a further kept name, so no file is written over; no run shows it | `apps/desktop/src/daemon/state-file.ts:131` | the orchestrator |

## Probes

The probe was one file, `test_tmp_round1.test.ts`, in a clone at the target, run once with `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts` in `apps/desktop`. A second run, with the snippet of finding 1 applied, took the cases it names and the files of the accounts. The clone is deleted.

| Command | Result |
|---|---|
| the case "wrong account after a put-back" | the account added at the unread start took the id 2; after the put-back the accounts were 1 "Work" and 2 "Client", the work item's setting was 2, and its session ran under the folder of "Client" |
| the case "interrupted before the new accounts.json": a run folder that holds only a kept file whose `nextId` is 3 | the account added took the id 1 |
| the case "an unread repositories.json and the readable files beside it" | `unsaved-edits/` was empty after the start, `ready-worktrees.json` read `{"repositories":{},"leaving":{}}`, `line-comments.json` was unchanged, and the text of `ready` spoke of the repositories alone |
| the case "a comment with a field its source's kind does not have" | the file with `{"kind":"unstaged"}` read, and the one with `{"kind":"unstaged","later":1}` was kept aside |
| the case "a folder, an empty file, a link to a damaged file and a link that leads nowhere at each path", over 14 paths | the first three: 14 kept and 14 said, and the daemon started; the link that leads nowhere: 0 kept and 0 said, and the daemon started |
| `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts test/accounts.test.ts test/daemon-accounts.test.ts test/state-file-stores.test.ts -t "wrong account\|interrupted\|account\|A[0-9]"`, with the snippet of finding 1 applied | the setting read as null after the put-back and both ids came from the clock; 78 cases passed, and the five that finding 1 names failed on a literal id |
