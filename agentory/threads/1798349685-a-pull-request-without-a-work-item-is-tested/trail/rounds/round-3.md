# Review round 3: 1798349685-a-pull-request-without-a-work-item-is-tested

```aicd
target: 2312797b3, fixes 7f158fdc1..2312797b3
```

A verifying round of phase 1 (#1318), by the proofer of rounds 1 and 2. The range holds three merges of the base, none of which resolved a conflict by hand. Beside the merges it holds round 2's fix, the closes of S9 and of round 2, and the sentences the first inspection asked for. Each new sentence was read against the code in the states beside the one it names. No suite command was run, as the prompt asks.

## Findings

### 1. Ctrl-C ends a typed run whose app has started, and nothing stops its daemon

```aicd
severity: should
kind: unforeseen defect
location: `docs/testing.md:97`, `docs/testing.ko.md:97`, `agentory/threads/1798349685-a-pull-request-without-a-work-item-is-tested/changelog.md:5`
evidence: read `apps/desktop/test/korean-file-edit.test.ts:86`, `apps/desktop/test/korean-file-edit.test.ts:99`, `apps/desktop/test/korean-file-edit.ts:174`, `apps/desktop/test/korean-input.test.ts:234`, `apps/desktop/test/memory.ts:693`; executed `git grep -n -E "Ctrl-C|once (its|their) app has started" 2312797b3 -- docs/testing.md docs/testing.ko.md 'apps/desktop/test/*.ts' 'agentory/threads/1798349685*/changelog.md'`
```

Why it matters: the three sentences say that the stop in this order comes at Ctrl-C "once their app has started". Two states beside the one they name have no such stop.

- **After the start, before the handlers.** The typed run of the window's editor starts its app at `korean-file-edit.ts:174`, then makes a work item and opens a file in it, and sets its handlers only after that, at `korean-file-edit.test.ts:99`. The window is open all that time. A Ctrl-C there ends the run with no call of `stopNow`, and the daemon and the folder are left.
- **During the stop.** Both typed runs and `memory.ts#launch` take their handlers off before they await `stop` (`korean-input.test.ts:234`, `korean-file-edit.test.ts:112`, `memory.ts:693`). A Ctrl-C there ends the stop where it stands.

A clause that names each state would be long and would go stale with the next run that starts an app. The document's rule is the order, and which run calls `stopNow` is in the code. So the text below drops the clause. The search printed the three sentences and comments in the runs' own files, and those are not part of this fix. The search is a sample.

```md
<!-- docs/testing.md, in place of "The order is the same where a start fails, and in `BuiltApp`'s `stopNow`, which ... once their app has started." -->
The order is the same where a start fails and in `BuiltApp`'s `stopNow`.

<!-- docs/testing.ko.md, in place of "시작이 실패할 때도, 측정이나 ... `stopNow`에서도 순서는 같습니다." -->
시작이 실패할 때도 `BuiltApp`의 `stopNow`에서도 순서는 같습니다.

<!-- changelog.md, the first bullet, its last sentence -->
This also holds where the app's start fails.
```

```aicd
verdict: fixed 1d0b0aa93
answer: The clause on Ctrl-C is gone from both editions and from the release note, with the texts proposed.
```

### 2. The launch measurement prints that its start holds up to one step of a wait, and the start waits twice

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/launch.ts:139`, `apps/desktop/test/launch-measurement.test.ts:124`
evidence: read `apps/desktop/test/built-app.ts:560`, `apps/desktop/test/built-app.ts:562`, `apps/desktop/test/page-documents.ts:94`, `apps/desktop/test/waits.ts:35`; executed `git grep -n "every 200 ms" 2312797b3 -- 'apps/desktop/test/launch*.ts' docs/testing.md`
```

Why it matters: the line now counts the steps of each part: "the stop holds up to two such steps and each of the others up to one". The start is one of the others. It asks the port for the window every 200 ms, and then reads the window every `PAGE_POLL_MS`, 100 ms, until the app's own page has loaded (`PageDocuments.untilOwnPage`). So it holds up to one step of each. A person who reads the table takes the start for exact to 200 ms, where it is exact to 300 ms. The second wait came with #1315, before this work, and the count this work wrote is what is untrue of it.

The part on the stop and on the reset is true. The stop's second wait is for the app's helpers too, which the text below names. A stop that had to kill something waits a third time, but the measurement then fails and prints no table.

The text gives one rule for every wait in place of a count. The search printed the line and the case that pins it.

```ts
// apps/desktop/test/launch.ts, in the last line of `tables`, in place of the sentence that opens "The start asks"; the same words in launch-measurement.test.ts, with its quotes escaped
The start looks every 200 ms for the window and then every 100 ms for its page, the stop every 50 ms for the app's end and then for its daemon's and helpers', and part 2 of a reset every 50 ms for the daemon's end. Each of these waits holds up to one such step.
```

```aicd
verdict: fixed 1d0b0aa93
answer: The printed line and the case that pins it hold the text proposed.
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: `printedOf` (`apps/desktop/test/built-app.ts:221`) reads an end only where `ps` exits 1 with an empty error stream, and throws every other failure. It is the fix round 2 tried in its clone, where the 15 cases of `built-app.test.ts` passed. The `answer:` lists what the replaced line handled and each path into and out of the unit. A `ps` that a signal ended has no case of its own, and the `answer:` says that it leaves by the path of one that could not be started, which the code shows.

What matched: whether the other new sentences are true in the states beside theirs.

- `docs/testing.md:97` and its Korean twin, on the folder: `removeUserData` removes the folder the start made and leaves one `userDataAt` named, at a stop, at `stopNow` and at a start that fails. The two editions say the same, finding 1's clause among it.
- `built-app.ts`, the comment of `ending`: `stands` reads `exitCode` and `signalCode`, which this process sets as it reads the end. An app that has ended and is not read yet is signalled, and its id is still its own.
- `built-app.ts`, the comment of `daemonPid`: `stop` finds the daemons through `outliving`, which reads no `daemon.json`.
- `built-app.ts`, the comment of `stop`: the removal names the paths that stand after it and did not stand before, in the words of `remove-folder.ts`, its home.
- `built-app-stop.test.ts:18` and `built-app.test.ts:32`: the slowing is no longer called the start's last step, and the stand-in told to stay starts its helper and does not end.

What matched: whether what worked before still works. No line of code changed after `fb1bc4c9d` but the printed one. The merged base adds one caller of `BuiltApp.start`, and it meets the stop's order as the others do.

What matched: whether the tests protect the change. The fix diff touches one seam, the reading of `ps`, whose breaks round 2 ran and whose fix the close shows red with the exit code read alone. The printed line is pinned by `launch-measurement.test.ts:124`.

Of the lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`: it prints the export `StopShares` alone, which stands, since `ending` and the two stops name it and it is a type.

Cases that drive another program:

- `apps/desktop/test/built-app.test.ts` "fails where a `ps`": the stop at line 172 stands on the daemon having noted itself, shown reached by `standing` at line 166, and on the app's end, shown reached by `endedApp` at line 167; the read at line 173 stands on the daemon ignoring the request to end, which its stand-in does before it notes itself.
- `apps/desktop/test/built-app.test.ts` "does not kill an id it has seen gone": the stop at line 148 stands on two daemons having noted themselves, shown reached by `standing` at lines 130 and 131, and on the app's end, shown reached by `endedApp` at line 132.
- none in `apps/desktop/test/built-app-stop.test.ts`: a comment alone; `apps/desktop/test/launch-measurement.test.ts`: the text of a table.

One subject: `apps/desktop/test/built-app.ts` it holds how the suite starts the built app, speaks to its window and stops it, as round 1 says, and this range changed comments and one reading of `ps` in it.

## Nits

| What differs | Location |
|---|---|
| "A folder something else writes into while it is removed still fails the test" is wider than the removal: a write that stops no removal, such as one into a file that stood before, fails nothing. In its place: "**A removal that another writer stops still fails the test, and the failure now names each file that was not there before.**" | `agentory/threads/1798349685-a-pull-request-without-a-work-item-is-tested/changelog.md:7` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the cases pass at this target | `apps/desktop/test/launch-measurement.test.ts:124` among them | the broad run, which ran beside this round |

## Probes

| Command | Result |
|---|---|
