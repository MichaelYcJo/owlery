# Phase 2: 1796766772-the-daemons-decisions-on-the-reads-and-records-the-lists-carry-are-tested-through-a-running-daemon

## What this phase found

The phase started from `329ee8e4`. Its build commit is `16d0e167`. Every run below ran at `16d0e167` unless the line names another commit. The closing read of the range found that the header comment of `daemon-reads-records.test.ts` still named the earlier inspections, whose case moved. `9b289b20` corrects that comment alone, and the file passed at it, 12 tests (executed).

**The frame holds, with the departures below (read).** For what the phase built, these hold:
- *Scope* items 3, 4 and 6, item 5 for the phase's rows, and item 7;
- A1 to A3, A5, H1 to H4, with A3 as the fold at `fcc748ce` words it. No input tells the empty-path clause of `diff-request.ts` apart. An input with one field more tells apart the copies phase 1 put in `records-sent.ts` (`trail/phases/phase-1.md`);
- *Removes* rows 3 and 4.

Every `chosen` row of `frame/plan.md` *Alternatives considered* that phase 2 meets is built as stated. The departures are in *Departures from the frame* below.

### The split

**The sheet's records join `apps/desktop/src/daemon/records-sent.ts` as `backRecordsSent`.** The function is `daemon-reads.ts#backRecordsOf` under a new name, with the same body.
- `ReadsSubject.readBackRecords` reads the head, the directory, the records and the inspection the head holds in the order it read them at `329ee8e4`. It then hands the records to `backRecordsSent`.
- `daemon-reads.ts` keeps `cutText` for `inspectionOf`, which G4 keeps in its method.
- The phase reads `records-sent.ts` as phase 1 left it (H4). Its header now names both subjects that call it.

**The refusal of a source and of a path that a client names stands in `apps/desktop/src/daemon/diff-request.ts`.** `sourceOf` and `insideWorktree` moved there from `daemon-diffs.ts`, unexported. The private static methods `DiffsSubject.sourceNamed` and `#pathNamed` became the exported functions `sourceNamed` and `pathNamed`, which throw each sentence as it stood. `readDiffFiles`, `readDiffFile`, `readFileAt` and `fileWithSides` call them at the same places, each before the read it feeds. `fileWithSides` keeps its name and signature, so `daemon-line-comments.ts` reads it unchanged (*Scope* item 7).

**Choices taken under the `left to the build` rows of `frame/plan.md` *Alternatives considered*.**
- *The names, arguments and value shapes of the new functions.*
  - `backRecordsSent` takes the records as read and gives them as sent.
  - `sourceNamed` and `pathNamed` take whatever arrived and throw the refusal's sentence, as the statics did. A thrown sentence is what `DiffsSubject.answer` sends as the `error`.
- *Whether a cut case keeps its title.* Each cut case keeps the opening words G5 and H1 name it by.
  - "refuses in its own words a work" drops "a source it reads none of", whose fact moved.
  - "names the commit that lapsed an inspection," keeps its whole title, since it still sends a finding's words cut.
- *Each further citation of a unit that moved.* `node apps/desktop/scripts/citations.mjs`, run from the repository's top, exited 0 at `16d0e167` and printed "Each citation of a unit names a file that declares it." (executed).
  - The header comments of `daemon-reads-records.test.ts` and `daemon-diffs.test.ts` now name `records-sent.test.ts` and `diff-request.test.ts`.
  - `daemon-diffs.ts`'s header and the docstring of `fileWithSides` cite `diff-request.ts`.

### H1: the sorting record of the phase's rows

#### `apps/desktop/test/daemon-reads-records.test.ts`

| Case | Sort | Stands in | Function | Grounds |
|---|---|---|---|---|
| "sends a lapsed inspection's sentence cut at" | kept | `daemon-reads-records.test.ts` (`daemon`) | - | G4: the cut is one condition before `cutText`, which `daemon-text.test.ts` calls. The lapse read at the head within a pass is the pass's. |
| "answers a `readBackRecords` of a work item" | kept | `daemon-reads-records.test.ts` (`daemon`) | - | G4: which head is read is one condition before git's read. `noBackRecords` is one value, which this case alone holds. |
| "names the commit that lapsed an inspection," | cut | `daemon-reads-records.test.ts` (`daemon`); `records-sent.test.ts` (`logic`) | `apps/desktop/src/daemon/records-sent.ts#backRecordsSent` | The calls hold the sheet's form: a finding's severity cut, and each other text cut. What stays is the commit that lapsed the inspection, read with the inspection the head holds, since `backRecords` reads git and the inspection is the daemon's read at that head. Also kept is one finding's words sent cut at 2,000 characters (W5). |
| "sends each earlier inspection the head's records" | moved | `records-sent.test.ts` (`logic`) | `apps/desktop/src/daemon/records-sent.ts#backRecordsSent` | The call holds the subject cut of the commit that lapsed each earlier inspection, with the other fields as read. The earlier inspections, their commits made outside the chain and their way back are `inspection-sheet-records.ts#backRecords`'s, with cases in `inspection-sheet-records.test.ts` (`process`). That the form's value is what is sent stays read by the part that stays of the row above (W5). |

#### `apps/desktop/test/daemon-reads-build-commits.test.ts`

| Case | Sort | Stands in | Function | Grounds |
|---|---|---|---|---|
| "gives every commit where the worktree holds" | kept | `daemon-reads-build-commits.test.ts` (`daemon`) | - | G4: one condition, no directory, before git's read. |
| "gives a null count where git cannot" | kept | `daemon-reads-build-commits.test.ts` (`daemon`) | - | G4: the catch of git's read, and the other facts of the head kept beside it, which the pass reads together. |
| "gives a null count, and not the" | kept | `daemon-reads-build-commits.test.ts` (`daemon`) | - | The same catch, where git counts the commits and refuses their paths. |

#### `apps/desktop/test/daemon-shared-github.test.ts`

| Case | Sort | Stands in | Function | Grounds |
|---|---|---|---|---|
| "offers no mark and calls no gh" | kept | `daemon-shared-github.test.ts` (`daemon`) | - | G4: the judgment is three functions with cases. The case pins O4 for an `origin` on another host, red at `16d0e167` (H3). |

#### `apps/desktop/test/daemon-diffs.test.ts`

| Case | Sort | Stands in | Function | Grounds |
|---|---|---|---|---|
| "refuses in its own words a work" | cut | `daemon-diffs.test.ts` (`daemon`); `diff-request.test.ts` (`logic`) | `apps/desktop/src/daemon/diff-request.ts#sourceNamed`, `#pathNamed` | The calls hold each refusal of a source and of a path with its sentence. What stays, each end to end:<br>- one path refused at a `readDiffFile` and one at a `readFileAt`, each with its sentence (W7, W8);<br>- a work item not listed, which is the store's;<br>- a name that is no hash (`diff-reads.ts`);<br>- a hash git reads no commit at;<br>- a worktree that is gone.<br>That `readDiffFiles` checks the source stays read by "answers each source's files over the socket" (W6). |

No source changed for the six `kept` rows, and none of their cases changed.

### Departures from the frame

- **The cut of "names the commit that lapsed an inspection," also shortens its input.** Its round record wrote a severity of 3,000 characters, whose cut the case asserted. The severity's cut moved to the call, so the record now writes `severity: should`, and the case asserts the finding's words alone. Each other assertion stands as at `329ee8e4`.
- **O4's mutant, built as G3 words it, goes red at a wait and not at the assertion G3 names.** The first form asked `readMark` of `gh` before the check, with a stand-in repository's name, and kept the mark null. Both kept cases of O4 failed by their wait for `publishMark`, which ran out at 30 s. The read of the stand-in repository threw, so the answer was an `error`. A second form caught that read's failure, so the answer still came. Under that form both cases failed at their assertion that `gh` was called by nothing (H3). The frame's sentence holds for the second form.
- **A statement outside the work item that the build left standing.** The docstring of `apps/desktop/src/daemon/daemon-hand-git.ts#insideWorktree` says it judges a path "as a read of the Changes tab takes one (`daemon-diffs.ts`)". The judgment of that read now stands in `diff-request.ts`, which `daemon-diffs.ts` calls. The file is #1055's module. *Scope* Out and `frame/plan.md` *Overlap with the release* have this work change it by no line, so the phase left it, and the hand-back names it.

### H3: the mutation account (executed)

Each run below was made with `agentic mutate`, `--cwd` set to `apps/desktop`, and `--bail=1` written with its `=`. Each was made at `16d0e167`. `git status --porcelain` printed nothing after each run.

**`diff-request.ts`.** `agentic mutate src/daemon/diff-request.ts --tests "node scripts/test-in-electron.mjs test/diff-request.test.ts --bail=1"`, with 17 `--replace` pairs, printed `17 mutants, 16 red, 1 SURVIVED`. The red mutants took out:
- the refusal of a source that is no object, and each of the four kinds that take no commit;
- the copy of a source's kind alone, and of a commit's kind with its commit, with no other field carried;
- the commit's text check, and the check of a path that is no text;
- the checks of an empty part, of a `.` part and of a `..` part;
- the throw of each refusal, and the words of each sentence.

The survivor is `diff-request.ts:20`, the clause `path !== ""`. An empty path splits into one empty part, which the empty-part check refuses with the same sentence. So no input tells the clause apart, and no mutant takes it out. It stood in `daemon-diffs.ts` at `329ee8e4` too (read).

**The sheet's part of `records-sent.ts`.** `agentic mutate src/daemon/records-sent.ts --tests "node scripts/test-in-electron.mjs test/records-sent.test.ts --bail=1"`, with 27 `--replace` pairs, printed `27 mutants, 27 red, 0 SURVIVED`. The mutants took out:
- the head, and the null arms of the record, of the lapse, of the earlier inspections, of an earlier lapse and of a finding's close;
- the cut of each text of the inspection's record, of the lapse's subject and of an earlier lapse's subject;
- the cut of a finding's words, severity, place's path and lines, close's home and answer;
- the cut of a stage's paths and of its read;
- the refusals and their unread count.

Each clause of `backRecordsSent` was taken out by one mutant.

**G3's O4 and G9's W5 to W8 at `16d0e167`.** Each mutant ran alone, so its output named the case that failed. With `--bail=1` each run stops at its first failing case, so the case named is the first that failed. No run read whether any other case fails.

| # | The mutant, the file it changes and the files it ran over | The first case that failed |
|---|---|---|
| O4 | `daemon-shared-github.ts`: `readMark` asks `gh` before the check, the read's failure caught and the mark kept null; over `daemon-shared-github.test.ts` | "reads the mark only where the repository holds a workflow of its own", at its assertion that `gh` was called by nothing (it was called once). Run alone with `-t offers.no.mark.and.calls.no.gh`: "offers no mark and calls no gh", at the same assertion. |
| W5 | `daemon-reads.ts`: `readBackRecords` sends the records as read; over `daemon-reads-records.test.ts` and `daemon-reads-records-pane.test.ts` | "names the commit that lapsed an inspection,", at the finding's words |
| W6 | `daemon-diffs.ts`: `readDiffFiles` takes the source as it arrived; over `daemon-diffs.test.ts` and `daemon-line-comments.test.ts` | "answers each source's files over the socket", at the source a field it does not have was carried back with |
| W7 | `daemon-diffs.ts`: `readDiffFile` takes the path as it arrived; over the same files | "refuses in its own words a work", where git's own sentence came in place of the path's refusal |
| W8 | `daemon-diffs.ts`: `readFileAt` takes the path as it arrived; over the same files | "refuses in its own words a work", where the commit's refusal came in place of the path's |

No mutant of G3 or G9 that was red at the base survived at `16d0e167`. W9 and W10 have no case at the base, and this work adds none (*Scope* item 5).

**The new cases seen red.** `diff-request.ts` does not exist before `16d0e167`, and `backRecordsSent` is not exported before it. So against the old code every case of `diff-request.test.ts` and of the `backRecordsSent` group fails at its import and on no guard of its own. Each guard was shown red by its mutant instead, as above.

### H2: the time of each test file the phase changed (executed)

Each file ran alone with `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`: at `329ee8e4` before the change, and at `16d0e167` after it. The time is the reporter's line for the file. The load is `sysctl -n vm.loadavg`'s 1-minute figure, read just before each run. Other worktrees' runs of the suite ran on the machine throughout. The loads after stand at about two and a half times the loads before.

| File | Load before | Before, s | Load after | After, s |
|---|---|---|---|---|
| `daemon-reads-records.test.ts` (13 tests, then 12) | 16.34 | 30.3 | 41.55 | 30.6 |
| `daemon-diffs.test.ts` (4 tests) | 19.54 | 2.5 | 47.73 | 7.6 |
| `records-sent.test.ts` (12 tests, then 15) | 19.30 | 0.2 | 46.99 | 1.4 |
| `diff-request.test.ts` (new, 4 tests) | - | - | 46.99 | 0.5 |

| Source file | Lines at `329ee8e4` | Lines at `16d0e167` |
|---|---|---|
| `apps/desktop/src/daemon/daemon-reads.ts` | 506 | 482 |
| `apps/desktop/src/daemon/daemon-diffs.ts` | 163 | 139 |
| `apps/desktop/src/daemon/records-sent.ts` | 85 | 113 |
| `apps/desktop/src/daemon/diff-request.ts` (new) | - | 34 |

The phase claims no saving. The moved case of `daemon-reads-records.test.ts` was one of 13. The file's time moved by 0.3 s, under a load two and a half times the load before. `daemon-diffs.test.ts` kept its four cases and lost one case's loops, and its time rose with the load. #1020's phase 4 read one run of one tree up to about a third above another. These runs stand further apart than that, with the load, and so show nothing of the change.

### Runs of the phase (executed)

Each ran in the launcher's turn, in `apps/desktop`.
- `node apps/desktop/scripts/tests-reading.mjs` over the eight paths `git diff --name-only 329ee8e4 16d0e167` printed names 152 test files: 7 of `logic`, 9 of `process`, 60 of `daemon`, 32 of `pty` and 44 of `app`.
  - The 108 files outside `app` ran together at `16d0e167`, as `node scripts/test-in-electron.mjs <108 files>`, at loads of 50.75 before and 126.92 after: exit 0, 108 files and 1,068 tests passed.
  - Among them are `records-sent.test.ts`, `diff-request.test.ts`, `daemon-reads-records.test.ts`, `daemon-diffs.test.ts`, `daemon-reads-build-commits.test.ts`, `daemon-shared-github.test.ts`, `daemon-line-comments.test.ts`, `citations.test.ts` and `file-sizes.test.ts`.
  - The 44 built-app files did not run (`gaps.md` *Not verified*).
- Each changed or added test file ran alone, before and after (H2), and each passed.
- The two changed `daemon` files ran slowed, with `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/<file>`. `daemon-reads-records.test.ts` passed 12 tests in 58.8 s, at a load of 47.63, after the launcher held it 480 s for the machine. `daemon-diffs.test.ts` passed 4 in 8.6 s. Each passed.
- `pnpm run typecheck` exited 0.
- `node apps/desktop/scripts/citations.mjs`, run from the repository's top, exited 0.
- The broad gate was not run. It is the orchestrator's.
