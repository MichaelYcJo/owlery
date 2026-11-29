# Phase 1: 1795908399-a-work-item-starts-from-a-github-issue

## What this phase found

### The frame, judged before the build

The frame holds, with the departures below. Each was judged against `frame/design.md` *Scope* and *Data & interfaces*, and against the tree at `eb8ed678`.

- **GitHub names no association for an issue's own author.** `frame/design.md` *Scope* item 5 says the record's `## Body` names "its author, their association to the repository and the date", and the sample record under *Data & interfaces* writes `MichaelYcJo (OWNER)`. `gh issue view 50 -R MichaelYcJo/owlery --json authorAssociation` (executed, 2026-11-29, a read of GitHub) printed `Unknown JSON field: "authorAssociation"` and listed the available fields, none of which is the issue's association. A comment does carry `authorAssociation`. So the body's line names the author and the date alone, `owner, 2026-11-20T09:00:00Z`, and each comment's heading names all three. The fix of the frame line is the framer's or the orchestrator's.
- **The form's read and the creation's read ask `gh` for different fields.** *Scope* item 1 names one field set for `gh issue view`, `number,title,body,url,state,author,createdAt,comments`. The `issue` answer of *Data & interfaces* is `ListedIssue & { state }`, which needs `labels`, `assignees` and `updatedAt`, and the probe of *Grounding* measured a read with 231 comments at 2.73 s. So `issues.ts` holds `VIEW_FIELDS` for the form's read (`readIssue`, no body and no comments) and `PICKED_FIELDS` for the creation's read (`readPickedIssue`, the form's fields with the body, the author, the time and the comments). Judged against *Scope* item 1 and `docs/product.md` "a feature costs nothing while nobody uses it".
- **The signatures take the folder in `GitHubCli`.** *Data & interfaces* gives `listIssues(cli, folder)` and `readIssue(cli, folder, number)`. `github.ts#GitHubCli` already carries the folder `gh` runs in as `cwd`, so the functions are `listIssues(cli)`, `readIssue(cli, number)` and `readPickedIssue(cli, number)`, and the daemon passes the main checkout as `cwd`.
- **The record's commit runs through `worktrees.ts#commitPaths`, not `stage-records.ts#commitRecords`.** *Scope* item 3 cites `commitRecords`. Its failure sentence says the file "was written and not committed", which the undo then makes false, and it adds `decisions.md` and `trail/refusals.md` where they stand. `stage-records.ts#recordIssue` writes through `record-writer.ts#writeRecordFile` and commits the files it wrote with `commitPaths`, with the `IADD-Routing:` trailer and the daemon's `commitBounds`, and a failure reads `the commit of the issue's record failed: <git's first line>`.
- **The undo covers the issue's steps.** *Scope* item 3 says "Where a step after the worktree's creation fails, it removes the worktree and the branch it made". `daemon.ts#recordPicked` undoes a failure of the branch's making, of the records root's check, of the directory's write and of the commit. A failure after the commit, in `worktree-setup.ts#beginSetup` or the store's write, is handled as any creation's is today. `beginSetup` records a failed copy in the setup and does not throw for it (its docstring, read), so this narrowing is named here and not built further.
- **The routing of the creation stands behind `chain.ts#issueRoutingText`.** As the orchestrator's row of `frame/plan.md` *Judgments of the run* asks, the rows come from one function, `routingRows`, which `routingText` and `issueRoutingText` share, and `stage-records.ts#recordIssue` is the one caller of `issueRoutingText`. The rebase onto #372 swaps the route in there. No route field was built.

### Decisions the phase made

- **Q4 of `frame/questions.md`, the cases that compare a whole `WorkItem`.** The daemon now sends `issue` on every work item, null where none, since `daemon.ts#workItemOf` spreads `RecordRead`, which holds it. The cases that compare a whole work item take it from `test/daemon-run.ts#NO_RECORD`, which gained `issue: null`, and `WORK_ITEM_FIELDS`, which gained `"issue"`. The cases changed beside those two constants: in `test/daemon-work-items.test.ts`, "carries only the fields the protocol names", where the look's keys leave `issue` out; in `test/daemon-inbox.test.ts`, the map of line 1317 in "writes nothing and tells no client for a work item it does not keep", the helper `asLooked`, and the look of "handles what a client sends after its hello only once its `ready` is sent". The runs that found them are under *Runs* below. The `Status` cell of Q4 is the orchestrator's to write, as `skills/implement/SKILL.md` *3. The SDD file set* gives that cell to whoever answered, and this record is the answer.
- **The last look keeps no issue.** `last-look.ts#lookOf` copies the fields it names and names no `issue`, as it names no `recorded`, so a look holds no issue. Phase 2, which draws the issue on the line and in the view, decides whether the look keeps it.
- **The record's last sentence always stands**, with zero counts where nothing was left out, as *Scope* item 5 says the record "ends with a sentence".
- **A deleted account is written `ghost`**, as GitHub names one, where `gh` gives no login.
- **The read of `issue.md` for the lists logs a refused record once a read changes**, `the issue's record of work item <id> names no issue: <why>`, so the pass does not repeat it every few seconds. This is the log line of `frame/plan.md` *Alternatives considered*, the first row.

### Seen red

Each new case was shown red with only the guard it names broken, by `agentic mutate` run on the committed tree, one mutant a call, and its failing line was read for that guard. Every run printed `red`, exit 0. Each line is as that run printed it at the commit it ran on: `7ba29018` added six lines to `daemon-work-items.test.ts` above its line 651, after the runs of that file's rows other than the read's number and the list's folder.

| Guard | File and break | Case that failed, and its line |
|---|---|---|
| The `/pull/` refusal | `issues.ts`, `if (false && namesPullRequest(...))` | `issues.test.ts` "reads one issue with its state…", line 50, `expected [Function] to throw` |
| Another number's answer | `issues.ts`, `if (false) throw` | the same case, line 51 |
| Exit 4 | `issues.ts`, `ended.code === 99` | "says that gh is not logged in…", line 108 |
| The empty `git remote` | `issues.ts`, `hasNoRemote` returns false | "says that the repository has no remote…", line 115 |
| The cut list | `issues.ts`, `cut: false` | "lists the newest open issues…", line 96 |
| A hidden comment read | `issues.ts`, `hidden: false` | "reads the picked issue's author…", line 70 |
| The fence's length | `issue-record.ts`, `Math.max(3, longest)` | `issue-record.test.ts` "keeps a body whole…", line 80, the fence of five backticks |
| Line ends as `\n` | `issue-record.ts`, `lineFed` returns the text | the same case, line 79, `not to contain '\r'` |
| The hidden comment left out | `issue-record.ts`, `filter(() => true)` | "leaves out a comment GitHub hides…", line 96, `not to contain 'Spam.'` |
| The limit | `issue-record.ts`, the `break` deleted | "stays within the limit…", line 107, `expected 1518 to be less than or equal to 1221` |
| A refused record reads as none | `issue-record.ts`, only `block === undefined` checked | "reads no issue from a record whose block the reader refuses…", line 118 |
| The issue block's state | `record-blocks.ts`, `open|closed|merged` | `record-blocks.test.ts` "reads the issue's number, address…", line 359 |
| The undo of the worktree | `daemon.ts`, `removeWorktree` deleted | `daemon-work-items.test.ts` the base with no records place, line 669, and the refused hook, line 682 |
| The undo of the branch | `daemon.ts`, `removeBranch` deleted | the same two cases, lines 670 and 683 |
| The base with no records root | `daemon.ts`, `if (false) {` | the base with no records place, line 668, `expected 'the worktree holds no place for work…'` |
| The branch made at once | `daemon.ts`, `makeBranch` deleted | the creation's first case, line 617, `the worktree is not on the branch owlery/start-from-an-issue` |
| An issue that is no whole number | `daemon.ts`, `number > -1` | "refuses an issue that is no whole number…", line 642 |
| A read's number | `daemon.ts`, `number < 0` | the same case, line 651 |
| A list's folder | `daemon.ts`, the folder's check deleted | the same case, line 653 |
| The read at the creation | `daemon.ts`, `this.readRecord(stored)` deleted | the creation's first case, line 621, and the picked branch's case, line 703 |
| `issue.md` that stands already | `stage-records.ts`, `if (false) throw` | the picked branch's case, line 708, the wait for the `error` timed out |
| The missing `gh`'s sentence | `daemon.ts`, `cannot open the pull request` in place of `${does}` | "says that no gh stands…", line 662 |
| The lists read `issue.md` | `daemon.ts`, `issue = null` | `daemon-inbox.test.ts` "reads the issue from issue.md…", line 1901, the wait timed out |
| The log of a refused record | `daemon.ts`, `if (false) console.error(` | the same case, line 1910 |
| The inspector's line | `chain.ts`, `false ?` | `chain.test.ts` "names the record of the issue…", line 663 |
| The stage gives the line | `stage-records.ts`, `issue: false` | `chain-inspection.test.ts` "names no session a verdict block cannot name…", line 322 |
| The routing's line | `chain.ts`, the first start's line in `issueRoutingText` | `chain.test.ts` "declares the branch of a work item made from an issue…", line 765 |
| `issue.md` among the asked records | `records-place.ts`, `"issue.md"` taken out of `RECORDS` | `records-place.test.ts` "blocks a plan where git ignores…", line 330, `Git ignores 13 of the 13 paths` |
| The inspector's sentence | `inspector.md`, the sentence on `issue.md` deleted | `role-bundle.test.ts` "tells the inspector what the Owl Chain does…", line 320 |

### Runs

Every run below is `executed`, in `apps/desktop`, with `ELECTRON_OVERRIDE_DIST_PATH` set to the main checkout's Electron, exit 0. The source files stood as at `73646d66` in each, and the two test files changed after it were run again whole at `7ba29018`.

- `node scripts/test-in-electron.mjs test/issue-record.test.ts test/issues.test.ts test/records-place.test.ts`: 3 files, 56 tests passed.
- `node scripts/test-in-electron.mjs test/record-blocks.test.ts test/decision-record.test.ts test/chain-command.test.ts`: 3 files, 109 tests passed.
- Each alone: `test/daemon-work-items.test.ts` 119 passed (at `7ba29018`), `test/chain.test.ts` 104 passed, `test/daemon-inbox.test.ts` 106 passed (at `7ba29018`; its first run failed the four cases Q4 names), `test/chain-inspection.test.ts` 20 passed (at `7ba29018`), `test/chain-pull-request.test.ts` 17 passed, `test/daemon.test.ts` 171 passed, `test/daemon-word.test.ts` 53 passed.
- `node scripts/test-in-electron.mjs test/pull-request.test.ts`: 28 passed. `test/layers.test.ts test/documents-check.test.ts`, the tree-wide files `docs/testing.md` names: 13 passed.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle.test.ts`, alone: 23 passed.
- `npx tsc --noEmit -p .`: exit 0, at `7ba29018`, and again at `72b54900` and `38ed325d`, which corrected the opening comment of `stage-records.ts` after the read of the range; `test/chain-command.test.ts` ran at `72b54900` too, 28 passed.

`test/chain-inspection.test.ts`, `test/chain-pull-request.test.ts`, `test/daemon.test.ts`, `test/daemon-word.test.ts` and `test/pull-request.test.ts` are not in the phase's *Verified by* cell. Each reads a path the phase changed (`stage-records.ts#inspectionStage`, `daemon.ts#githubCli`, `test/daemon-run.ts`, `github.ts`), so each ran under the unit suite's command named above.

`OWLERY_BACKGROUND=1 pnpm run test:app`, which the cell names once at the phase's end, did not run: the spawn forbids it on this machine, and `gaps.md` names it with its answerer.

### For phase 2

- The window reads `WorkItem.issue`, null or absent for none, and the answers `issues`, `issue` and the `error` sentences of `issues.ts` and `daemon.ts#githubCli`.
- `createWorkItem` refuses an `issue` that is no whole number from 1 with `a work item starts from an issue by its number, and <value> is none`, and the form's "Create" sends the number.
- The screenshot stand-in `test/fixtures/sample-gh/gh` is untouched: *Scope* item 10 is phase 2's.
