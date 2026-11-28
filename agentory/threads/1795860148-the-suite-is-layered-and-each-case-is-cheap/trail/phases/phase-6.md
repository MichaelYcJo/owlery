# Phase 6: 1795860148-the-suite-is-layered-and-each-case-is-cheap

## What this phase found

The phase was built at `9d7c6235` in three commits. `7900d3b0` pointed each `check:` line that named `chain.test.ts` or `daemon.test.ts` at the split files, and fixed the docstrings of `PLUGIN_ROOT_MARKER` and `PIN_HELD_FOR_THE_PLUGIN` in `records-place.test.ts` and one case's title in `heavy-run.test.ts`. `35e33f50` added `docs/testing.md` with its twin and `apps/desktop/measurements/suite-times.md`, moved the last bullet of `docs/architecture.md` *Measure before building* out of both editions, and changed `CLAUDE.md` and both READMEs. `7dd1018d` added `changelog.md`. After the read of the range, `10dba443` said in `docs/testing.md` what a built-app file is, called the guard 가드 in the twin, rewrote one phrase of the twin, and dated the changelog's figures. Every run below used `ELECTRON_OVERRIDE_DIST_PATH` naming the main checkout's Electron, with at most three files a command and one command at a time. `<p6>` is `<scratch>/1795860148-the-suite-is-layered-and-each-case-is-cheap/phase-6`.

### The frame, judged before the build

The frame holds for *Scope* items 10, 13 and 14, with the departures below. Each is judged against the document named.

- **The measurements are the baseline and whole runs M1, M1b, M2 and M3, and no M4.** `frame/plan.md`'s row for phase 6 and `frame/design.md` *Scope* item 10 name the runs "after phase 8" and M4, and the design's notice moves phase 8 and M4 to #377. The spawn named the baseline, M1, M2 and M3. `suite-times.md` records M1 at `ad0e646b`, 449 s with 18 failures, beside M1b at `6237a4f2`, 450 s, since both stand in `<scratch>/200/`. The row's words and item 10's are the orchestrator's to fold.
- **`docs/testing.md` *The budget* holds the targets alone, and the measured values stand in `suite-times.md`.** `frame/design.md` *`docs/testing.md`* asks for "the targets table of this design with its dates", which holds the values measured before and at M2. Judged against `skills/core/SKILL.md` *The rule a mechanism is kept against*, "A fact has one source": the measured values of a run are the measurement file's, and the section cites it. The file budgets are `BUDGET_MS` of `scripts/layers.mjs`, and the targets table states none of them, as the design's *The layers* asks.
- **The document has two sections the design's list does not name**: *A case that only reads an input is a call* and *`check` on GitHub*. The spawn lists both subjects. The design puts the first in `frame/design.md` *The chain's and the daemon's files* and the second in *The runs of a work item*, and each is a rule of its own with its own grounds.
- **The moved bullet's facts stand in two sections.** Its rule on when an agent runs the built-app files is in *The runs of a work item*, with the change the design gives it: a phase or a fix pass runs them in a batch only where it changed what the built app is built from, and no built-app run follows the gate. Its sentence that the files share no app, with the measurement of `built-app-launch.md`, is in *The layers*. Its sentence that a built-app file is one that imports `buildApp`, false since phase 1, became "a test file of the layer `app`". The bullet before it in *Measure before building*, on `OWLERY_BACKGROUND=1`, stays and ends with a link to *The runs of a work item*.
- **`CLAUDE.md`'s one bullet became two**: how an agent starts the app stays with *Measure before building*, and how a case is written and which runs a work item takes points at `docs/testing.md`, as `frame/design.md` *`docs/testing.md`* asks.
- **The case title of `heavy-run.test.ts` changed with the comments.** The spawn named "`heavy-run.test.ts:247`", which is the case's title. The title now says the runner reads the earlier form "as in a repository whose records have not moved yet". It is a rename of one case, so its run is the proof: `-t "records have not moved yet"` ran it, 1 passed and 10 skipped (executed, `<p6>/title.log`).
- **`changelog.md` ends with a `### Process changes` table**, since the diff changes `CLAUDE.md`, as `docs/layout/the-record-layout.md` *A change writes fragments, never a shared file* asks. Its source is issue #200, since the branch's commits do not stand after a squash.

### The check lines

The class is every `check:` line of `docs/*.md` that names `chain.test.ts` or `daemon.test.ts`. `git grep -c -P '^\s*check: .*\b(chain|daemon)\.test\.ts' -- docs` listed 42, 1 and 10 lines in `architecture.md`, `iadd.md` and `product.md` and the same in each twin at `9d7c6235`, which is contract rule 12's third method. The twins' `check:` lines were the same, line for line and at the same line numbers, before and after (executed: `diff` of each pair's `grep -P '^\s*check: '`, no difference).

Each rule was read against the titles of the nine files' cases, `<p6>/titles-*.txt`, by the rule's bold sentence and, where that did not settle it, its whole paragraph, and by a search of the files' text for the message or field the rule names. A line names, in place of the old name, each split file whose cases hold the rule, and keeps every other target in its order. It gains no file the old name did not hold: a case of `chain.test.ts` that holds a daemon rule, such as the hold on the Mac a chain keeps, was not added to the rule's line. `<p6>/repoint.py` made the changes with an assertion for each line that it stood as read and named the old file once, and `<p6>/repoint.log` holds each line before and after.

The fix pass of review round 1 read each of the 53 lines again, against the cases of the nine files and not their titles alone, since round 1's finding 1 found line 48 missing the one case of its rule (`trail/rounds/round-1.md`). A split file holds a case of a rule where the case asserts a fact the rule's paragraph states, as its outcome and not as a step towards another rule's outcome: `daemon-word.test.ts` "commits a word left while the work item's pane worked once the person interrupted the pane's turn" holds the rule on a person's word, not line 45's on an interrupted turn. Seven lines changed in round 1's fix pass, at `48`, `124`, `149`, `259` and `293` of `docs/architecture.md`, `docs/iadd.md:144` and `docs/product.md:38`, each with its twin, and round 2's fix pass changed `90`, `293` again and `323` of `docs/architecture.md` and `docs/product.md:78`, each with its twin. The other lines name the files the read found. In the last column, `daemon:294` is the title line of a case in `apps/desktop/test/daemon.test.ts`, and so for each file's short name, at round 2's fix pass's commit.

The fix pass of review round 2 read the daemon's side again, since round 2's finding 1 left it *Not judged* (`trail/rounds/round-2.md`). The lines it read are each line of the table that named `daemon.test.ts` before phase 6, `docs/architecture.md:149` among them, which names none of the four now. Its method, which the next round can repeat: `grep -n -E '^\s*(describe|it|test)(\.(each|skip|only))*\(' <file>` over `daemon.test.ts`, `daemon-inbox.test.ts`, `daemon-word.test.ts` and `daemon-work-items.test.ts` lists every case, and the title of an `it.each([` whose table spans lines stands on the line that closes the table; each line's rule, its bold sentence and its paragraph, was read against each title of the four files; and the body of each case was read whole where its title states a fact of a rule whose line does not name the case's file, or where `grep -n -E '<field>'` over the four files, for the fields and messages of each rule (the ledger, `readLists`, `queued`, `paneStage`, `sizeOf`, `planRecords`, `OWLERY_CHAIN`, `.worktreesetup`, `repositories.json`, `aheadOfBase`, `agentNotice`, `keepAwake`, `readBackRecords`, `StopFailure`, `stateQuestions`, `interrupted`, `errorOutput`, `wordOwed`, `reverseDecision`, `stopped: "`, `accountId`, `accountDir`), printed a line in such a file. That search is on words and a sample; the read by title is whole. The pattern this pass ran, `(\.each\([^)]*\))?` in place of `(\.(each|skip|only))*`, left out the six cases whose table spans lines, `daemon:1283`, `:1769`, `:1962`, `:2034`, `:2254` and `daemon-word:1013`. Review round 3 read their titles against the lines, and each holds a rule whose line names its file, or the rule of no line of the table. Those bodies, and what each holds:

- `daemon-work-items:1361`, `:2214` and `:2492` hold the rule of line 90: a headless session that a removal, an archive or a delete stopped at the person's word is `failed` with `stopped: "request"` and says why, which the paragraph states of a run a client stops. No other rule's paragraph states what an archive, a removal or a delete does to a headless session. So line 90 gains `daemon-work-items.test.ts`. `daemon-work-items:1333` asserts the run stopped and the lists empty, and no state of the session.
- `daemon:2609` keeps `daemon.test.ts` on line 118 (below).
- `daemon-work-items:160` and `:215` assert `aheadOfBase` and `behindBase` of a work item just made, 0 and 0, and 1 and 0, as part of what a creation at a base and a picked branch hold, which is the rule of `docs/product.md:59`. Neither asserts a count behind, how the count is taken or that no remote is asked, which `docs/product.md:47` states, so that line does not gain `daemon-work-items.test.ts`.
- `daemon-inbox:63`, `daemon-work-items:40`, `:459` and `:487` compare `accountId: 0` or `accountDir: null` as one key of a session's shape or of a pane's start, as `daemon:85`, `:254` and `:368` do, so none is a case of line 118 or 124.
- `daemon-work-items:40` and `:64`, and the helper `asLooked` of `daemon-inbox.test.ts` *the last look*, name `paneStage` and `wordOwed` as keys of a work item's shape, and hold neither line 350's rule nor line 302's.

The read also added to the last column of lines 65, 90, 102, 118, 124, 250 and 478 and of `docs/product.md:59` and `:176` cases of files the lines already named.

| Line, the same in its twin | It named | It names now | The cases it rests on |
|---|---|---|---|
| `docs/architecture.md:37` | `daemon.test.ts` | `daemon-inbox.test.ts` | daemon-inbox:297 to :408, the pane silent after its start |
| `docs/architecture.md:39` | `daemon.test.ts` | `daemon.test.ts` | daemon:1864 to :2158, *keeping the Mac awake* |
| `docs/architecture.md:43` | `daemon.test.ts` | `daemon-inbox.test.ts` | daemon-inbox:252, :281 |
| `docs/architecture.md:45` | `daemon.test.ts` | `daemon-inbox.test.ts` | daemon-inbox:429 to :581 |
| `docs/architecture.md:48` | `daemon.test.ts` | `daemon.test.ts`, `daemon-inbox.test.ts` | daemon:294, `StopFailure` read as a failed turn and a subagent's dropped; daemon-inbox:154, :173, :187 |
| `docs/architecture.md:65` | `daemon.test.ts` | `daemon.test.ts` | daemon:61 and :352, a request whose kind the daemon does not know refused as such; daemon:1497 to :1526, the lists a load reads; daemon:1545 to :1588, the line of a stop, and of a start after a daemon that ended without stopping |
| `docs/architecture.md:90` | `daemon.test.ts` | `daemon.test.ts`, `daemon-work-items.test.ts` | daemon:662, :677, the daemon's close stops each run and waits for its end; daemon:759, :775, :808; daemon-work-items:1361, :2214, :2492, a run a removal, an archive or a delete stopped at the person's word, failed and stopped by a request |
| `docs/architecture.md:93` | `daemon.test.ts` | `daemon.test.ts` | daemon:739, :748 |
| `docs/architecture.md:96` | `daemon.test.ts` | `daemon.test.ts` | daemon:1145 to :1313, *permission requests* |
| `docs/architecture.md:99` | `daemon.test.ts` | `daemon.test.ts` | daemon:393, :434, :452, :477 |
| `docs/architecture.md:102` | `daemon.test.ts` | `daemon.test.ts` | daemon:534, :560, no field of the adapter's in any message, :631 |
| `docs/architecture.md:118` | `daemon.test.ts` | `daemon.test.ts`, `daemon-word.test.ts` | daemon:2609, a session started under the account its own setting names runs under it; daemon-word:927, each account's folder passed as `CLAUDE_CONFIG_DIR` |
| `docs/architecture.md:124` | `daemon.test.ts` | `daemon.test.ts`, `daemon-word.test.ts` | daemon:996, the account each ledger entry names; daemon-word:1113 to :1400. The account of a listed session, which daemon:85, :254 and :368 compare as one key of the session's shape, daemon-inbox:63 and daemon-work-items:40 compare alike, so it is no case of this rule |
| `docs/architecture.md:149` | `daemon.test.ts` | none of the four | No case of the four sends `refreshUsage`. `daemon-work-items:64` and `daemon:2145` list `refreshesUsage` among the keys of `ready`, which is the rule of the protocol's fields. `accounts.test.ts`, which the line names, holds the refresh |
| `docs/architecture.md:168` | `daemon.test.ts` | `daemon-word.test.ts` | daemon-word:927 to :1026 |
| `docs/architecture.md:250` | `daemon.test.ts` | `daemon-work-items.test.ts` | daemon-work-items:907 to :1496, *repositories*; :1838 to :1894, a repository's groups; :2241, an archive the daemon keeps after a restart |
| `docs/architecture.md:253` | `daemon.test.ts` | `daemon-work-items.test.ts` | daemon-work-items:541 to :776, *the setup of a new worktree* |
| `docs/architecture.md:256` | `daemon.test.ts` | `daemon.test.ts` | daemon:968 to :1131, *the ledger* |
| `docs/architecture.md:259` | `chain.test.ts` and `daemon.test.ts` | `chain.test.ts`, `chain-judgments.test.ts`, `chain-gate.test.ts`, `chain-pull-request.test.ts` for `chain.test.ts`; `daemon.test.ts`, `daemon-inbox.test.ts` for `daemon.test.ts` | chain:892, chain-judgments:379 and chain-gate:87, each entry's chain stage by its kind and round and a ruling's apart from a judgment's; chain-pull-request:146, :168; daemon:996, a session no chain started; daemon-inbox:2112 to :2136 |
| `docs/architecture.md:265` | `daemon.test.ts` | `daemon-work-items.test.ts` | daemon-work-items:1012 |
| `docs/architecture.md:274` | `daemon.test.ts` | `daemon-work-items.test.ts` | daemon-work-items:1538 to :1645 |
| `docs/architecture.md:276` | `daemon.test.ts` | `daemon-work-items.test.ts` | daemon-work-items:1557 |
| `docs/architecture.md:290` | `chain.test.ts` | `chain.test.ts`, `chain-judgments.test.ts`, `chain-gate.test.ts`, `chain-inspection.test.ts` | chain:195 to :349, :722, :892; chain-judgments:29 to :203, :533; chain-gate:87; chain-inspection:45, :177 |
| `docs/architecture.md:293` | `chain.test.ts` | `chain.test.ts`, `chain-judgments.test.ts`, `chain-gate.test.ts`, `chain-inspection.test.ts`, `chain-pull-request.test.ts` | chain:892; chain-judgments:494, both fix passes' sessions among the builders; chain-gate:87, each inspection's target the commit its gate passed on; chain-inspection:75, :134, :306, :324, :338; chain-pull-request:115, the block's lines on who built, who inspected and what produced it |
| `docs/architecture.md:299` | `daemon.test.ts` | `daemon-inbox.test.ts` | daemon-inbox:1858 to :1923 |
| `docs/architecture.md:302` | `daemon.test.ts` | `daemon-word.test.ts` | daemon-word:31 to :636, *the commit of a person's word* |
| `docs/architecture.md:305` | `daemon.test.ts` | `daemon-work-items.test.ts` | daemon-work-items:1656 to :1740 |
| `docs/architecture.md:323` | `chain.test.ts` | `chain.test.ts`, `chain-judgments.test.ts`, `chain-inspection.test.ts` | chain:516 to :628; chain-judgments:215 to :494; chain-inspection:193, :228, an inspector's question ruled on by the orchestrator, and parked where it cannot decide |
| `docs/architecture.md:326` | `chain.test.ts` | `chain.test.ts` | chain:351 to :407, the stages' prompts |
| `docs/architecture.md:332` | `daemon.test.ts` | `daemon-inbox.test.ts` | daemon-inbox:1220 to :1800 |
| `docs/architecture.md:335` | `chain.test.ts` | `chain.test.ts`, `chain-judgments.test.ts` | chain:82 to :194, :408 to :473, :1091, :1366 to :1446, :1627 to :1719; chain-judgments:93 to :331 |
| `docs/architecture.md:338` | `chain.test.ts` | `chain.test.ts`, `chain-pull-request.test.ts` | chain:90, :1237, :1253, :1591; chain-pull-request:96 |
| `docs/architecture.md:341` | `chain.test.ts` | `chain.test.ts`, `chain-gate.test.ts`, `chain-inspection.test.ts` | chain:142 to :194; chain-gate:87 to :537; chain-inspection:45 to :306 |
| `docs/architecture.md:344` | `chain.test.ts` and `daemon.test.ts` | `chain-pull-request.test.ts` for `chain.test.ts`; `daemon-word.test.ts` for `daemon.test.ts` | chain-pull-request:80 to :393; daemon-word:654 to :841 |
| `docs/architecture.md:347` | `chain.test.ts` | `chain-gate.test.ts` | chain-gate:190 to :337, *the machine's turn* |
| `docs/architecture.md:350` | `daemon.test.ts` | `daemon-inbox.test.ts`, `daemon-word.test.ts` | daemon-inbox:1949 to :2081; daemon-word:1169 |
| `docs/architecture.md:377` | `daemon.test.ts` | `daemon.test.ts` | daemon:1330 to :1431, *the agent's notice* |
| `docs/architecture.md:478` | `daemon.test.ts` | `daemon.test.ts` | daemon:834, :873, :921 |
| `docs/architecture.md:484` | `daemon.test.ts` | `daemon.test.ts` | daemon:2174 to :2345, :2666, :2706 |
| `docs/architecture.md:487` | `daemon.test.ts` and `chain.test.ts` | `daemon.test.ts` for `daemon.test.ts`; `chain.test.ts` for `chain.test.ts` | daemon:2498 to :2590; chain:981, :1029 |
| `docs/architecture.md:490` | `daemon.test.ts` | `daemon.test.ts` | daemon:2728, :2772, :2810 |
| `docs/architecture.md:519` | `daemon.test.ts` | `daemon.test.ts`, `daemon-inbox.test.ts`, `daemon-word.test.ts` | daemon:1393; daemon-inbox:1100 to :1159; daemon-word:812 to :841 |
| `docs/iadd.md:144` | `chain.test.ts` | `chain.test.ts`, `chain-judgments.test.ts`, `chain-gate.test.ts`, `chain-inspection.test.ts`, `chain-pull-request.test.ts` | the seven invariants: chain-inspection:75 for the first; chain:160, :175, :180 and chain-gate:87 for the second; chain-judgments:533 and chain-inspection:177 for the third; chain:82 to :194 for the fourth; chain-gate:87 for the fifth; chain-inspection:134, :306 for the sixth; chain-pull-request:241 for the seventh |
| `docs/product.md:14` | `daemon.test.ts` | `daemon-inbox.test.ts` | daemon-inbox:1220 to :1800 |
| `docs/product.md:38` | `daemon.test.ts` | `daemon-inbox.test.ts`, `daemon-word.test.ts` | daemon-inbox:1220 to :1565; daemon-word:306, :343, :469, a word no commit holds and the commit that failed, in the lists |
| `docs/product.md:41` | `daemon.test.ts` | `daemon-work-items.test.ts` | daemon-work-items:541 to :776 |
| `docs/product.md:44` | `daemon.test.ts` | `daemon-inbox.test.ts` | daemon-inbox:252, :281 |
| `docs/product.md:47` | `daemon.test.ts` | `daemon-inbox.test.ts` | daemon-inbox:836 to :915 |
| `docs/product.md:56` | `daemon.test.ts` | `daemon-inbox.test.ts` | daemon-inbox:1858 to :1923, :2156 to :2276 |
| `docs/product.md:59` | `daemon.test.ts` | `daemon-work-items.test.ts`, `daemon-inbox.test.ts` | daemon-work-items:40, :125, :160, :215, :240, :290, :1948 to :2051; daemon-inbox:934 to :1005 |
| `docs/product.md:76` | `daemon.test.ts` | `daemon-inbox.test.ts` | daemon-inbox:1801 to :1857, :1949 to :2081 |
| `docs/product.md:78` | `chain.test.ts` | `chain.test.ts`, `chain-gate.test.ts`, `chain-inspection.test.ts` | chain:126, :160, :175, :180, :670; chain-gate:87, a commit of the directory that is no closing record owes the gate and the inspection again, and a source file's change owes a round; chain-inspection:448, :488 |
| `docs/product.md:176` | `daemon.test.ts` | `daemon-work-items.test.ts` | daemon-work-items:1142, :1288, :1436, a repository's removal, which deletes its work items only where the person chose it; :2326 to :2648 |

Three verdicts rest on less than a case whose fact is the rule.

- `docs/architecture.md:118`, the account a session runs under. The one case of `daemon.test.ts` that sets a session's account, `daemon:2609`, ends on the refusal to remove that account, which no paragraph of `docs/` states. It asserts on its way that the session started with account 1 is answered as queued under account 1, a session's own setting, which line 118 states, and so keeps `daemon.test.ts` on the line.

- `docs/architecture.md:347`, the heavy commands. The daemon's chain asks for the gate's turn in `chain-gate.test.ts` *the machine's turn*. The case of `chain.test.ts` "starts the sessions that wait for the machine in their order" holds the cap on agents of line 487, which keeps `chain.test.ts`.
- `docs/architecture.md:290`, the records Owlery writes and commits. `chain-pull-request.test.ts` is left out, since the pull request stage commits nothing (`docs/architecture.md:344`).

### The guidance's probe

The probe *Stand-ins* gives for the first-run check was run once as written, with `TMPDIR` naming `<p6>/probe/` (executed): the first run took 0.49 s and the second 0.00 s.

### The measurements

`suite-times.md`'s figures were read by `<p6>/times.py` from vitest's JSON reports `<scratch>/200/local-run.json`, `m1.json`, `m1b.json`, `m2.json` and `m3.json`, with each run's commit, wall time and load from the `-meta.txt` beside each, and the runner's from `<scratch>/200/ci-measure-1.md` (executed, read). A file's layer is the first line of the file in the worktree, and each file of the five reports stands there. Two built-app files, `pane-session.test.ts` and `role-session.test.ts`, skip every case and show a start at 0 in each report, so the built-app files' span starts at the first built-app file that ran a case. The figures agree with `frame/design.md` where the design gives one: 1,706.5 s, 940.4 s, 124.8 s and 127.0 s.

### The phase's set

The phase changed documents, two comments and one case's title, and no unit that adds behaviour, so no case was written and no mutation run is owed (`skills/verify/SKILL.md` *The narrow command still has to be able to fail*). The set is the files the phase changed that a suite runs, `records-place.test.ts` and `heavy-run.test.ts`, and the file the *Verified by* cell names, `themes.test.ts`. Each command ran at the tree noted (executed):

- `node scripts/documents-check.mjs`: "The documents' leg passed: 8 documents, each with its Korean twin.", exit 0, on the tree `35e33f50` committed and again on the tree `10dba443` committed.
- The cell's listing, `git grep -h -o -P '^\s*check: \K.*' -- 'docs/*.md' | tr ' ' '\n' | LC_ALL=C sort -u | xargs ls > /dev/null`: exit 0 at `35e33f50`, over 71 paths, the nine split files among them. The same list with `apps/desktop/test/daemon-nowhere.test.ts` added exited 1.
- `node scripts/test-in-electron.mjs test/themes.test.ts test/records-place.test.ts test/heavy-run.test.ts` at `35e33f50`: 3 files, 71 passed, exit 0, the load 1.68 before and 1.78 after (`<p6>/set.log`).
- `node scripts/gate.mjs --decide --base origin/release/v0.2.2` at `35e33f50`: `suite`, since the change holds `.github/workflows/check.yml`.

No file of the set belongs to the built-app suite, and the phase changed nothing the built app is built from.
