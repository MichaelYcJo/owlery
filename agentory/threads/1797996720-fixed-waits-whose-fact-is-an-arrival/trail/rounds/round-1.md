# Review round 1: 1797996720-fixed-waits-whose-fact-is-an-arrival

```aicd
target: 8f159a876 against origin/release/next
```

The breaks and probes ran in a clone of the target, which was deleted unchanged at the round's end. Paths with no folder are under `apps/desktop/test`.

## Findings

### 1. Two fixed waits kept as a pace of typing stand for a composed syllable, which the run can read

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/test/editor-typed.test.ts:58`, `apps/desktop/test/korean-file-edit.ts:259`, `agentory/threads/1797996720-fixed-waits-whose-fact-is-an-arrival/frame/design.md:95`
evidence: read `apps/desktop/test/editor-typed.test.ts:55`, `apps/desktop/test/korean-file-edit.ts:255`, `apps/desktop/test/editor-korean.ts:41`, `apps/desktop/test/editor-korean.ts:226`, `apps/desktop/test/korean-file-edit.ts:222`
```

Why it matters: the issue's first *Done when* item asks that each wait whose fact is an arrival waits on a state, and S4 of `frame/design.md` says that none is left outside *Out* for a state a case can read. Both waits come after the person's last key and directly before an act of the run: it moves the keyboard away, or it presses "Save". Their own comments name what has to have come: "the input source composes the syllable after the press of its last key". Where the syllable comes after the 500 ms, the act meets no composition, and the item does not test what its name says.

The state is readable. The replays of the same items read the document during the composition with `TEXT` and compare it with `whileComposing`, at `editor-korean.ts:226` and `korean-file-edit.ts:222`. The table *The waits that stand* counts both waits under "a person's typing has its pace", which is not their fact. `frame/questions.md` row 1 covers the real Claude Code session alone, so nothing puts them out of the work.

`editor-typed.test.ts:62` is of the same class in part. It waits for what the input source commits, and it also gives a surplus commit time to show, which is an absence. The fix below leaves it standing, and its comment has to name that second fact.

Only a person at a Korean input source can run either file, so no agent can see the fix hold there. The other way to close this is a row of `frame/questions.md` that a person answers and an entry in *Out*, as the nine waits on Claude Code have.

```ts
// editor-typed.test.ts: add `whileComposing?: string | null` to the type of `typedItem`'s `item`
// (the call for the lines spreads a KoreanItem, which holds it), and import `within` and `PAGE_POLL_MS` from "./waits".
// These lines take the place of lines 56 to 58.
if (item.leaves) {
  // The document holds the syllable once the input source composes it, and the keyboard leaves while it is composed. A slip of the hand never gives it, and the item is then typed once more.
  const composing = documentOf(item.whileComposing ?? "");
  await within(async () => ((await app.evaluate<string>(TEXT)) === composing ? true : undefined), { poll: PAGE_POLL_MS });

// korean-file-edit.ts: the same wait in place of line 259, with the file's own TEXT and documentOf,
// before the keyboard leaves or the save is asked.
```

The fix also owes the counts that name 43 and 232: `frame/design.md`, `frame/plan.md`, `changelog.md` and the last sentence of the first paragraph of *Waits* in `docs/testing.md` and `docs/testing.ko.md`.

```aicd
verdict: fixed 217896e5d
answer: the comments of the three waits now say what each gives time to, the composed syllable, and that it stands until the person's run of #1230; the second wait of `editor-typed.test.ts` also names the commit too many it would show; `frame/questions.md` row 2 and *Out* put the two waits out of the work
```

### 2. The new rule in the testing document calls right waits wrong: a limit that passes, and an absence, each before an act

```aicd
severity: should
kind: unforeseen defect
location: `docs/testing.md:90`, `docs/testing.ko.md:90`, `agentory/threads/1797996720-fixed-waits-whose-fact-is-an-arrival/frame/design.md:125`, `agentory/threads/1797996720-fixed-waits-whose-fact-is-an-arrival/frame/design.md:130`
evidence: executed `git grep -n -e "stands for a state, and the case" -e "상태를 대신하는 것이므로" -- .`; read `apps/desktop/test/daemon-pull-request-comments.test.ts:250`, `apps/desktop/test/session-log.test.ts:93`, `apps/desktop/test/pane-status-line.test.ts:89`, `apps/desktop/test/daemon-hand-git.test.ts:111`, `apps/desktop/test/chain-start.test.ts:370`, `apps/desktop/test/chain-route-change.test.ts:105`, `apps/desktop/test/daemon-word-questions.test.ts:326`
```

Why it matters: the paragraph says that a fixed wait is right where a limit or an interval passes, or where two messages arrive in an order. It then says that what follows the wait tells the kinds apart, and that a wait before an act of the case stands for a state. An agent that follows the second sentence refuses waits the first one allows, and that this work keeps:

- `daemon-pull-request-comments.test.ts:250` lets a rest wait of 5 s pass and then asks again.
- `session-log.test.ts:93` lets the watch's limit pass and then writes the log.
- `pane-status-line.test.ts:89` keeps a text and its Enter apart, an order, and then sends the Enter.
- `daemon-hand-git.test.ts:111`, `chain-start.test.ts:370`, `chain-route-change.test.ts:105` and `daemon-word-questions.test.ts:326` give something forbidden time to come and then release what they hold. The read that nothing came stands after that act.

*The criterion* of `frame/design.md` holds the missing sentence, "So does a wait whose length is itself the fact", and the row of *Rule changes* dropped it. Both editions say the same thing here, so both carry the defect. The search printed the two documents and the two rows of the frame.

```markdown
What the wait gives time to tells the two apart, and what follows it shows which it is. A wait that gives something time to come, because the case's next act needs it or its next read asserts it, stands for a state, and the case waits on that state. A wait that gives something time to come that must not come holds the time itself, also where the case first releases what it holds and reads after that. So does a wait whose length is the fact: a limit or an interval that passes, or the gap that keeps two messages in their order.
```

```markdown
둘은 그 기다림이 무엇에 시간을 주는지로 가르고, 기다림 다음에 오는 것이 그것을 보여 줍니다. 테스트의 다음 동작에 필요하거나 다음 읽기가 왔다고 단언하는 것에 올 시간을 주는 기다림은 상태를 대신하는 것이므로, 테스트는 그 상태를 기다립니다. 오면 안 되는 것에 올 시간을 주는 기다림은 시간 자체를 재며, 테스트가 붙잡고 있던 것을 먼저 놓아주고 그 뒤에 읽을 때도 같습니다. 길이 자체가 사실인 기다림도 시간을 잽니다. 제한이나 간격이 지나는 것, 두 메시지의 순서를 지키는 간격이 그렇습니다.
```

```aicd
verdict: fixed c2ec825d7
answer: both editions of `docs/testing.md` and the frame say that what a wait gives time to decides, and name a limit, an interval, an order and an absence read after a release as time itself
```

### 3. The testing document says `settled` ends once a message is handled, where it ends once the daemon has taken it

```aicd
severity: should
kind: unforeseen defect
location: `docs/testing.md:90`, `docs/testing.ko.md:90`, `agentory/threads/1797996720-fixed-waits-whose-fact-is-an-arrival/frame/design.md:125`, `agentory/threads/1797996720-fixed-waits-whose-fact-is-an-arrival/frame/design.md:130`
evidence: executed `git grep -n -e "handled what the same client" -e "다 처리하면" -- .`; read `apps/desktop/test/daemon-run.ts:460`, `apps/desktop/src/daemon/daemon-panes.ts:232`, `apps/desktop/src/daemon/daemon-clients.ts:281`, `apps/desktop/src/daemon/daemon-work-items.ts:363`, `apps/desktop/test/daemon-inbox-reads.test.ts:112`
```

Why it matters: `settled` sends a `start` that the daemon refuses in the same turn it reads it. Many messages go on after that turn: `readLists` waits for git and gh, and `deleteWorkItem` waits in the queue of changes. The cases of rows 6 and 7 rest on exactly that, since they call `settled` while their `readLists` is still unanswered. The document says the daemon "has handled" what came before, and the Korean edition says it more strongly, "다 처리하면", once it has handled all of it. An agent that follows it after a `deleteWorkItem` reads a store the delete has not reached, which is a new early read of the kind this work removes. The search printed both documents and both rows of the frame; a statement in other words escapes it.

```markdown
`apps/desktop/test/daemon-run.ts#settled` ends once the daemon has taken what the same client sent before, though what a message asked for can still be under way,
```

```markdown
`apps/desktop/test/daemon-run.ts#settled`는 같은 클라이언트가 앞서 보낸 것을 데몬이 받으면 끝나지만, 그 메시지가 시킨 일은 아직 끝나지 않았을 수 있고,
```

```aicd
verdict: fixed c2ec825d7
answer: both editions of `docs/testing.md` and the frame say that `settled` ends once the daemon has taken what the same client sent before, though what a message asked for can still be under way; 217896e5d says the same in the comment of each copy of `settled`
```

### 4. The case of the second read of git passes where the daemon makes no second read

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/daemon-inbox-reads.test.ts:108`, `apps/desktop/test/daemon-run.ts:177`
evidence: executed `node scripts/test-in-electron.mjs test/daemon-inbox-reads.test.ts -t "reads git again for a"` with `await this.readingCommits?.catch(() => undefined);` taken out of `apps/desktop/src/daemon/daemon-clients.ts`: 1 passed
```

Why it matters: this is the case of row 6, whose title is that a `readLists` reads git again once the read under way has ended. With the line that waits for that read removed, the daemon answers the `readLists` from the read under way, and the case still passes. `heldGit` holds a command before git runs. So the held read starts git after the release, when the commit already stands, and that one read finds both commits.

The defect is older than this work: the case with its old fixed wait of 100 ms passes the same break. The work changed this case so that it holds what its title says, and `changelog.md` says each changed case was seen to matter. The wait on `settled` is right, and the stand-in is what has to change: it has to read first and hand its answer over late.

The fix was run in the clone. The case passed on the target's code and failed with the line taken out: `expected [ 'inbox', 1 ] to deeply equal [ 'inbox', 2 ]`. It replaces no mechanism, since each other caller of `heldGit` keeps the stand-in it has.

```ts
// daemon-run.ts, heldGit: a third parameter `late = false`, where the held command runs first and hands on its answer at the release.
const answer = join(base, "git-answer");
if (late) standIn(join(bin, "git"), `if ${when}; then PATH='${path}' git "$@" > '${answer}'; code=$?; touch '${arrived}'; while [ ! -e '${released}' ] && [ -e "$0" ]; do sleep 0.02; done; cat '${answer}'; exit $code; fi\nPATH='${path}' exec git "$@"`);
else standIn(/* as it stands */);

// daemon-inbox-reads.test.ts:108
// The hello's read has read the branch's head and its counts, and hands them on at the release, so it holds no commit made meanwhile.
const held = heldGit(made.base, READ_OF_THE_BRANCHES, true);
```

```aicd
verdict: fixed 5d76c39b3
answer: `heldGit` can run git first and hand the answer over at the release, and the case uses it; with the daemon's wait for the read under way taken out the case fails, plain and slowed, on `expected [ 'inbox', 1 ] to deeply equal [ 'inbox', 2 ]`
```

## Confirmations

What matched: whether what worked before still works. The diff changes no file the app ships. The changed files of the panes, `daemon-word.test.ts` and `worktree-bases.test.ts` passed slowed, and so did `find-bar.test.ts` on the built app (`## Probes`).

What matched: whether the tests protect the change, finding 4 aside. The breaks of `## Probes` fail the cases of rows 2 to 5, 7 to 11, 27 to 30, 35 to 38. The state each case waits on was read against the daemon's code: the sets of the archives and deletes under way, the queue of the changes, the queue of the worktree's commits, the maps of reads under way, and the time of the last read of the counts.

What matched: whether each wait names the right state. Rows 35 and 36 could have ended at any step queued for another reason. With the commit taken out of the case, each ran out its 30 s, so only the read that finds the commit ends the wait.

What matched: whether `watchArmed` and `logRead` hold what they say. A watch begun from a microtask, a timer, the check phase and a read's answer reported each of 150 appends made after `watchArmed`, and `logRead` never ended before the watch had handed on the line. The break that only a delay shows, a `logRead` that ends at once, is true of the cases and not of the helper: the probe reads the lines directly after it.

What matched: whether a pane of rows 26 to 30 is left behind where a case fails midway. Four cases were made to throw while their pane waited in `read line`, and no such process was left once the run ended.

What matched: whether a wait the work left fixed is an arrival, findings 1 and 2 aside. The round listed each call of `pause` that no `expect` follows directly, and read these in their cases: `chain-gate` 317, `chain-handover` 318, `chain-start` 173 and 523, `claude-adapter` 444, `daemon-accounts-panes` 133, `daemon-hand-git` 111, `daemon-inbox-reads` 53, `daemon-machine` 279, `daemon-machine-awake-panes` 160, `daemon-machine-queue` 262, 280 and 287, `daemon-panes-agent-state` 268, 315 and 328, `daemon-panes-claude` 337, `daemon-publish-draft` 252, `daemon-pull-request` 726 and 730, `daemon-pull-request-comments` 250, `daemon-reads-branches` 331 and 363, `daemon-record-reads` 383, `daemon-release-number` 444 and 654, `daemon-restart` 246, `daemon-role-sessions` 415, `daemon-role-sessions-end` 52, `daemon-route-commit` 99, `daemon-word` 340, `daemon-word-panes` 94, `daemon-work-items` 234, 296 and 319, `daemon-work-items-archive` 206 and 285, `hand-git-view` 365 and 456, `heavy-run` 122 and 196, `hooks` 136, `korean-pane.ts` 246, 259 and 527, `screenshots-folder` 220, `session-log` 72, 93 and 96, `unsaved-edit-kept` 698, `watch-merge` 412, `worktree-bases` 274 and `built-app-presses` 416. Each gives time to an absence, a limit, an interval or a sample. Each call carries the comment: a script over the line above each call named one with none, `chain-handover` 318, whose comment stands one line higher.

One subject: `apps/desktop/test/daemon-pull-request.test.ts` its cases all hold the daemon's watch of an open pull request, its reads, its checks and what it stores of them, and the change added one line to one of them.

The lines of `case-candidates.mjs --new`, both on `find-bar.test.ts:179`: the case stands. `gated`: it writes into the pane's terminal device, which the case finds on macOS alone, and the round's run on macOS took it. `unasserted`: its assertions are the two waits on the count the bar shows, and it failed on the first when the recount at a step was broken.

A limit that stays: in rows 27 to 30 the act that has to arrive during the wait still has the daemon's `endWaitMs` of 400 ms to arrive in. It is sent at most 20 ms after the state holds, where it was sent 100 to 150 ms after the request.

## Nits

| What differs | Location |
|---|---|
| The text says that what each changed case waits for was held back past the old wait. For rows 12, 15, 18, 19 and 22 the wait was taken out in place of a delay, and row 1 owes none, as the phase records say | `agentory/threads/1797996720-fixed-waits-whose-fact-is-an-arrival/changelog.md` *Changelog: a case waits for what it needs, and not for a set time* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the document holds `whileComposing` at a real Korean input source as it does in the replay, on which the fix of finding 1 rests | `apps/desktop/test/editor-typed.test.ts:58` | a person, at `pnpm run editors:typed` and `pnpm run korean:typed` |
| The kept waits the list above does not name were read by their reason, their comment and the line that follows them, and not in their whole case | `git grep -n 'pause(' -- apps/desktop/test` | the inspector, by its own sample |
| The delays of S1 and S2 were read in the phase records and not run again | `agentory/threads/1797996720-fixed-waits-whose-fact-is-an-arrival/trail/phases/` | the inspector, by its own sample |
| Row 34 was read against `apps/desktop/src/daemon/daemon-reads.ts` and passed slowed, and no break of it was run: the phase record claims none | `apps/desktop/test/daemon-word.test.ts:135` | the crafter of the fix pass |
| The whole suite, the lint and the typecheck | `agentory/threads/1797996720-fixed-waits-whose-fact-is-an-arrival/gaps.md:7` | the broad run |

## Probes

Each row ran `node scripts/test-in-electron.mjs test/<file> -t "<title>"` in `apps/desktop` of the clone, with the one break named, and the file was put back after it.

| Command | Result |
|---|---|
| `daemon-work-items.test.ts`, rows 35 and 36, with the case's commit taken out | both failed at the changed wait after 30 s |
| the same, with the turn's check for a branch already made, and then its check for an archive, taken out of `daemon-reads.ts` | row 35 failed, row 36 failed |
| `daemon-drafts.test.ts`, row 2, the timer reading with no client; row 3, the timer reading a removed repository | failed with 14 calls for 4, and 10 for 3 |
| `daemon-release-milestones.test.ts`, row 4, and `daemon-failing-cases.test.ts`, row 5, the timer reading with no client | both failed |
| `daemon-inbox-reads.test.ts`, row 6, the wait for the read under way taken out; the same with the old fixed wait | passed, and passed: finding 4 |
| `daemon-pull-request.test.ts`, row 7, the read under way taken as the answer; row 8, no next read set | both failed |
| `daemon-line-comments.test.ts`, row 9, a start that does not wait for the worktree's turn | failed |
| `daemon.test.ts` and `daemon-machine-awake.test.ts`, rows 10 and 11, an ask to exit that repeats | both failed |
| rows 27 and 29 with the check for a delete taken out of `work-item-start.ts`; row 28 with the check for an archive; row 30 with each of its two refusals | each failed |
| `find-bar.test.ts` with `OWLERY_BACKGROUND=1`, the recount at a step broken | the case of rows 37 and 38 failed, the other five passed |
| `find-bar.test.ts` with `OWLERY_BACKGROUND=1` and `OWLERY_TEST_SLOW=1`, no break | 6 passed |
| `daemon-repositories-panes`, `daemon-work-items-archive-panes`, `daemon-panes-sessions`, `daemon-panes-claude`, `worktree-bases` and `daemon-word` with `OWLERY_TEST_SLOW=1`, no break | 71 passed |
| a throw put after the changed wait of rows 26 to 29, then `ps -axo pid,ppid,etime,command` searched for `read line` | the four cases failed, and no process was left |
| `test_tmp_watch.test.ts`: 150 watches begun in each of four phases of the event loop, an append after `watchArmed`, and a second read with `logRead` | 4 passed, no append missed and no early end |
| the fix of finding 4, on the target's code and with the break | passed, and failed |
