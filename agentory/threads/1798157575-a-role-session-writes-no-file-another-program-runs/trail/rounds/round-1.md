# Review round 1: 1798157575-a-role-session-writes-no-file-another-program-runs

```aicd
target: 6d3abf4b1 against origin/release/next
```

The round read issue #469 and the diff first, then the frame and the four phase records. No earlier round stands, so nothing was carried. The target is a merge of the base whose row "A line of the inbox" of `docs/design.md` and of `docs/design.ko.md` was resolved by hand: `git show --remerge-diff` at the target shows those two rows alone, and each holds the branch's sentences on the words of a file that another program runs with the base's "Waiting for disk space" beside them.

## Findings

### 1. A folder of the class that holds an entry named `.git` is read as one value, so no later decision names an edit below it

```aicd
severity: should
kind: frame gap
location: `apps/desktop/src/daemon/run-files.ts:136`, `apps/desktop/src/daemon/run-files.ts:151`, `apps/desktop/test/run-files.test.ts:227`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_run_files.test.ts --reporter=default`, in `apps/desktop` of the round's clone, cases B and F
```

Why it matters: the rule of `docs/architecture.md` *Agent adapters* says that a file which differs between the two reads is named in a heavy decision. `readRunFiles` stops at a folder whose listing holds the name `.git` (`run-files.ts:136`) and holds the folder as the one value `repository`. The probe's case B set an empty file `.vscode/.git` in a `.vscode/` that git ignores, then changed `.vscode/tasks.json` and made `.vscode/launch.json` between two reads: `runFileEdits` gave no edit. An empty file is no repository to git, and an editor still reads `.vscode/tasks.json` beside it. The stage that makes the entry is named once, as "`.vscode` changed", and each stage after it edits the folder with no decision. A crafter's command writes the worktree, so `touch .vscode/.git` or `git init .vscode` is open to it. A file tool's write there still shows on the line while the stage works, since `runFilesOfCall` reads the name alone.

The same cause holds a link of the class that leads outside the worktree or into git's folder (`run-files.ts:151`), which is read by its text alone. The probe's case F made `.claude` a link to a folder outside the worktree: the read named "`.claude` made" once, and a later change of `settings.json` behind the link gave no edit. A crafter's commands write the repository's git folder, less `hooks` and `config`, so a link into it is a place a later stage can write unseen.

The frame decides neither. `frame/plan.md` leaves to the build "How far the read goes below a link whose target stands outside the worktree" on the ground that a stage's writes land inside the worktree, which the git folder is not. `trail/phases/phase-1.md` names the repository case as "A gap of the frame filled" and hands it to this round. The build's choice is that such a folder and such a link are one value. The reader that breaks is the person: they act on a stage with no heavy decision as one that edited no such file, and open the worktree in Claude Code or an editor.

```text
The choice the frame leaves open, for the orchestrator or a framer:

1. Whether the files directly below a folder whose own path is of the class
   are read by their bytes where the folder holds an entry named `.git`,
   with that entry and what it holds left out, or the folder stays one value.
   What the build's lines handle today, each of which the answer keeps or
   drops by name: a submodule or a checkout at a path of the class is one
   value and its files are not hashed; a folder that becomes a repository,
   or is one no more, is one edit `changed` of the folder
   (`run-files.test.ts:227`); the files below a folder that was a
   repository at the read before the stage are not named as made.
2. Whether a link of the class whose target stands in the repository's git
   folder, which a crafter's commands write, is read by the bytes behind it.
   A link to a place no stage can write keeps the text alone.

A fix owes a case of `apps/desktop/test/run-files.test.ts` for each answer:
an entry `.git` that is no repository in an ignored folder of the class with
a file changed beside it, and a link of the class into the git folder with a
file changed behind it. Precondition of the second: the worktree is a linked
worktree, whose git folder stands outside its top.
```

```aicd
verdict: fixed 87023fe8e
answer: Each file below a folder whose own path is of the class is read by its bytes whatever the folder holds, less the entry `.git` and what stands in it, and a link of the class into the repository's git folder is read by the bytes behind it. A link to any other place outside the worktree keeps its text alone, since that place can be the person's own folder with credentials, so case F of the round's probe still gives no edit for a change behind the link, by the orchestrator's decision. Of what the replaced lines handled: a submodule or a checkout as one value is dropped, a folder that becomes or ceases to be a repository as one edit of the folder is dropped, the silence on the files below a folder that was a repository is dropped, and a path an earlier read held is still read below a folder of another name that a stage made a repository. Two cases of `apps/desktop/test/run-files.test.ts` hold it, one for the entry `.git` and one for the link, from the main worktree and from a linked one, each seen red. N6 and N8 of `frame/design.md`, the plan's row on the link and both editions of `docs/architecture.md` state it. False now in the phase records, which stay as written: the gap `trail/phases/phase-1.md` names as filled, a repository held as one value, and its sentence that a link into git's folder is read by its text alone.
location: `apps/desktop/src/daemon/run-files.ts`, `apps/desktop/src/daemon/run-files-kept.ts`, `apps/desktop/test/run-files.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798157575-a-role-session-writes-no-file-another-program-runs/frame/design.md`, `agentory/threads/1798157575-a-role-session-writes-no-file-another-program-runs/frame/plan.md`
```

### 2. No case of the suite holds that the list draws the words of a file that runs from the stage's paths

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/list.ts:184`, `apps/desktop/test/decisions-and-questions.test.ts:399`
evidence: executed `node scripts/test-in-electron.mjs test/decisions-and-questions.test.ts test/view-line.test.ts --reporter=default` against the break of `list.ts:184`, and `git grep -n -e 'RUN_FILES_WORDS' -e 'runFilesMark' -e '\.runs\b' -- apps/desktop/test`
```

Why it matters: the line's part is what the issue's *Done when* asks for, a write named on the work item's line before anything runs it. The round replaced `spoken("runs", runFilesMark(workItem))` at `list.ts:184` with a part that always holds no words, and ran the two files that read the line: both passed, every case. `view-line.test.ts:481` holds `runFilesMark` by itself. The case of `decisions-and-questions.test.ts:399` sets the part's text with `part(".runs").textContent = runs` and measures it, so it holds the part's place and its width and not where its words come from. The search printed one more reader, `apps/desktop/test/screenshots-views.ts:237`, which waits for the words on the scene's line. That file runs only under `pnpm run screenshots`, which a work item takes where its diff changes what the window draws, and no gate runs it. A later change of `list.ts` that drops the call would pass the suite, and the person would see no words while a session writes `.vscode/tasks.json`. `trail/phases/phase-3.md` claims the name before the answer and its end seen red in the daemon's files, and claims no break of this call.

```ts
// apps/desktop/test/decisions-and-questions.test.ts, in the case that draws the inbox's lines from a
// stored chain, or a new case beside it. The names of the fixture are that file's own.
// NAME NOT IN TREE: `withRunFiles`, a work item of the file's fixture whose newest stage of the stored
// chain holds `runFiles: [".vscode/tasks.json"]`, as `apps/desktop/test/screenshots-app.ts` stores `failedBuild`.
expect(await text(`#inbox-lines button[data-work-item="${withRunFiles}"] .second .runs`)).toBe(RUN_FILES_WORDS);
expect(await app.evaluate(`document.querySelector('#inbox-lines button[data-work-item="${withRunFiles}"] .second .runs').title`)).toBe(`${RUN_FILES_WORDS}: .vscode/tasks.json`);
```

```aicd
verdict: fixed 87023fe8e
answer: A stored work item of that file now has a chain whose newest stage the daemon's end cut and names `.vscode/tasks.json`. A new case reads on its inbox line the words, the title and the name to a screen reader, and none of them on the line of a work item with no chain. It was seen red on the round's own break of `spoken("runs", runFilesMark(workItem))` in `list.ts`.
location: `apps/desktop/test/decisions-and-questions.test.ts`
```

## Confirmations

What matched: the change does what the issue asks. `daemon-role-sessions.ts:488` tells the stage the path of an allowed write before `session.run?.answer`, `daemon-chain-stage.ts:325` stores and sends it, and `docs/architecture.md` *Agent adapters* states the choice with its grounds in both editions. The round read the cases of `chain-run-files-live.test.ts` for the order of the name and the answer, and the build's claim that they were seen red.

What matched: what worked before still works. `role-grants.ts#placesOf` gives the readings the removed lines of `verdictOn` gave, read side by side, and `stageChange` and `failedStageCommit` write the `.env` decision first as before. The round ran no case of the build for this.

What matched: the tests protect the change, but for finding 2. The seams the diff touches and the build's claims of their breaks are in `trail/phases/`; the round broke the one no claim holds, the call in `list.ts`.

What matched: each `to:` text and `check:` line of `frame/design.md` `## Rule changes` stands in the file its item names, and no `from:` text does, by the probe of `## Probes`. `node scripts/documents-check.mjs` passed in the clone.

The two cases the build names. A stage that runs after a cut one is read against the read before the cut stage, so its line and its decision also name a file of the class that the person changed between the two daemons, or that a merge of the base brought (probe case D). The decision's words stay true, since they say what became of the file since the read and its grounds say the reads name no writer. The line's words "Wrote a file that runs" name such a file from the stage's start though no session wrote it. That is a narrow state and no finding, and it is in the round's hand-back. The second case is the `.env` mark on a merge of the base: `env-files.ts#stageEnvEdits` reads each commit of `before.head..after.head`, the base's side among them, which this work's diff does not change. It is in the hand-back too.

A merge under way before the stage, with a file of the class that both sides changed and git merged with no conflict, is named `committed` once the stage concludes the merge (probe case E), though the worktree's file kept its bytes. Row M2 of the frame promises no mark for a file the merge brought from its other side, and this file is not that one, so the row holds.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` holds the start of a chain and what its next daemon does with a cut stage; the diff adds the stage without its process beside the stage without what it holds live.

One subject: `apps/desktop/src/daemon/daemon-role-sessions.ts` holds a role's headless sessions and the answers to their requests; the diff adds the field a stage is told an allowed write through.

One subject: `apps/desktop/src/renderer/index.html` holds the window's page and its styles; the diff adds the style of one part of a line.

One subject: `apps/desktop/test/screenshots-views.ts` holds the views the screenshot run opens; the diff adds what the inbox's view waits for on one line.

One subject: `apps/desktop/test/view-line.test.ts` holds the cases of `view/line.ts`; the diff adds those of `runFilesMark`.

Case stands: `apps/desktop/test/role-session-run-files.test.ts:73`, printed `gated`. It starts an agent on the person's login, so it runs only under `role:run:run-files`, as each other `role:run` case does, and row 2 of `gaps.md` gives it to the orchestrator.

Case stands: `apps/desktop/test/view-line.test.ts:484`, printed `paired` with `apps/desktop/test/pull-request-owed.test.ts:139`. The two hold unlike facts, a line's words and a ruleset's pattern, and share the shape of one `expect` alone.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether Claude Code makes a file tool's write with no request to the daemon, and which names its sandbox refuses a command. The frame leaves both to the run on the real path. | `gaps.md` row 2 | the orchestrator, whose run on the real path is under way |
| The whole suite at the target. The round ran its probes and one break. | `gaps.md` row 1 | the orchestrator, by the broad run |
| A file of the class that a stage leaves in the index with no file in the worktree (probe case G gave no edit), and whether a commit of the daemon's own between two stages can carry it into the tree unread. The round did not follow each commit the daemon makes. | `apps/desktop/src/daemon/run-files.ts:104` | the orchestrator: a probe, or a line of its report |
| The break of `dropRunFiles` in the two `dropKept` of `apps/desktop/src/daemon/daemon-wiring-work-items.ts`. Its break leaves one file in the run folder that `keptRunFiles` gives to no other work item, and changes nothing a person or a program gets, so the round ran no file of the daemon's layer for it. | `apps/desktop/src/daemon/daemon-wiring-work-items.ts:65` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_run_files.test.ts --reporter=default`, in `apps/desktop` of the round's clone. The file is kept as `test_tmp_run_files.test.ts` of the round's scratch folder. It calls `readRunFiles`, `runFileEdits`, `runFilesDecision` and `runFilesOfCall` in temporary repositories and asserts nothing but that it ran. | Exit 0, and it printed: A, a file git ignores by name alone in a new folder of another name: named `made ignored`. B, an empty `.vscode/.git` made with a changed `tasks.json` in one stage: `.vscode changed` and `.vscode/tasks.json changed`; the same entry standing before the stage: no edit. D, a read from before a merge of the base that no stage made: `.vscode/tasks.json changed commit`. E, a merge under way with a file both sides changed and no conflict in it: `.zshrc committed commit`. F, `.claude` made a link to a folder outside the worktree: `.claude made none`, then no edit for a change behind it; `runFilesOfCall(".claude/settings.json")` names the path. G, a file committed and taken out again in one stage, and one left staged with no file: no edit. |
| The break: `spoken("runs", runFilesMark(workItem))` of `apps/desktop/src/renderer/list.ts:184` replaced by a part with no words, then `node scripts/test-in-electron.mjs test/decisions-and-questions.test.ts test/view-line.test.ts --reporter=default`; the line was restored after the run. | Exit 0: both files passed, no case failed. |
| `git grep -n -e 'RUN_FILES_WORDS' -e 'runFilesMark' -e '\.runs\b' -- apps/desktop/test` | The readers of the line's part: `decisions-and-questions.test.ts`, `view-line.test.ts`, and `screenshots-views.ts` with `screenshots-scene.ts`; the other lines it printed name other things called `runs`. |
| `python3 -I test_tmp_rule_changes.py <clone>`, a script of the round's scratch folder that reads each item of `frame/design.md` `## Rule changes` against the file it names. | Each `to:` and `check:` stands, each `from:` is gone. |
| `node scripts/documents-check.mjs`, at the clone's top | Exit 0. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | The five files of the `One subject:` lines. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | The two lines of the `Case stands:` lines. |
| `git show --remerge-diff --format=%s HEAD` | Two files, `docs/design.md` and `docs/design.ko.md`, one hunk each. |
