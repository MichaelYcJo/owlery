# Design: a stage on the approval line opens its record (#425)

## Grounding

The tree as read at `5467eda3`, the commit that `routing.md`'s commit `2ef5c5cd` stands on, on `release/v0.3.0`. The unmerged works this one stands on were read with `git show origin/<branch>:<path>` at the remote-tracking tips this clone held on 2026-11-29 at 04:18Z, with no fetch: #50 at `52414156`, #222 at `aadcfd0a`, #51 at `b1a05297`, #52 at `d10501be`, #53 at `fe451dda`, #54 at `8018372a`, #55 at `9db7925f`, and #56 at `2bd45770`, whose frame stood in its worktree `/Users/yc/Documents/GitHub/owlery-wt-56` as an uncommitted skeleton of 33 lines at the same time. This work is built once the items `frame/plan.md` *Overlap with the release* orders before it have merged, so a coordinate below that names one of their branches is what the build starts from.

| Policy clause | What it fixes for this work |
|---|---|
| `gh issue view 425 --json body,comments` (executed, 2026-11-29) | No comment. Done when 1: "Picking a stage on a work item's approval line shows the record it left (the frame, a round record, the gate's run, the inspection), with its session and its cost from the ledger." Done when 2: "A case and a screenshot in every theme hold it." |
| The spawn prompt's account of the owner's words of 2026-11-29 (the orchestrator's finding; nobody in this frame opened the words themselves) | Picking a stage shows four things: the record it left, the session, the cost from the ledger, and the commit it read. The fourth is not in the issue's body, and this frame builds it as the spawn states it. The orchestrator answers for the account. |
| `gh api repos/MichaelYcJo/iadd-workflows/...` at `599cc63a`, the tip of `feat/3-the-site-introduces-iadd` dated 2026-11-28T11:36Z (executed) | The landing's `site/src/components/Chain.tsx` draws the chain's steps with a current step that a timer moves, and no step opens what it reads and leaves. A case-blind `grep` for "How it works" over the 22 files of `site/src/` and `spec/` at that tip, fetched under the framer's scratch folder, found nothing. The issue's account of the landing's *How it works* is a reading of 2026-11-29 that this frame did not reproduce, so the design stands on the issue's Done when and the owner's four things, and on no drawing of the landing. |
| `routing.md` *Why this way* (read) | `Planning` `framer`, so the mark names `framer`. The build waits for the works it stands on to merge. The merge into `release/v0.3.0` is delegated, and the merge into `main` stays the owner's. |
| `docs/product.md` *The inspection*, items 1 and 3 (read) | Item 1: the approval line shows each role's place with a mark, the name and a note, drawn from the records, the chain and the pane's stage. Item 3: the inspection sheet holds the inspection's record, each round with its findings, "and beside each round the stages that ran for it, each with its cost, its tokens and its time", and says where the stages ran outside the daemon. So the sheet is already the place where each stage stands with its cost, grouped by its round. This work adds to it and moves none of it. |
| `docs/architecture.md` *State lives in three places*, the paragraph opening **The daemon keeps the cost ledger in its run folder** (read) | An entry holds the work item, the repository and branch, the role and stage, the times, how it ended, the usage and the account. It holds no commit and no session id. The ledger outlives the daemon, so a stage's commit and session that last are the ledger's to hold. |
| `docs/architecture.md` *State lives in three places*, the paragraph opening **The inspection sheet is composed from the committed records and the ledger each time it is opened** (read) | The window asks for the two readings when the sheet comes in front and drops them when it leaves, no work item carries them in the lists, and the round records, the inspection and the gate's record are read as the branch's head commit holds them. A record the sheet shows whole follows the same rule: asked at a press, read at the head, dropped with the sheet. |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph opening **No tool of the app updates the approval line or records a cost** (read) | The line is drawn from the records, the chain and the pane's stage, and a cost from the session's result. This work keeps both: it adds a press to the line and draws nothing on it from anything else. |
| `docs/design.md` principle 3 (read) | A selection is drawn in the theme's inks. A picked place and the stages it marks take `--selected`, with `--selected-edge`, as a selected line of the inbox does. |
| `docs/design.md` principle 8 (read) | The pull request that draws a form writes its row in both editions, and leaves none to the settle. This work changes three rows of *Components and their states*: "The approval line", "A row of a list of records: …" and "The inspection sheet". It needs no form the document lacks: the place as a button takes the states every button of the table has, and the record drawn whole takes the form of what a gate's command printed in the row "The lines of the daemon's chain". So #431's two forms, a label set on a rule and a strip of numbers, are not needed, and this work does not wait for #431, which stands in the milestone *after launch: first findings and conveniences* (`gh issue view 431`, executed). |
| `docs/design.md` principle 9 and `apps/desktop/test/themes.test.ts` (read) | Words stand at 4.5 to 1 against the ground drawn under them, a selected ground among them. The marked stages put `--ink` and `--ink-muted` words on `--selected`, which the inbox's selected line already draws. The cases hold each pair the marked stage draws. |
| `docs/design.md` *A pull request that changes the window carries its screenshots* (read) | A view the run adds is added to the section's list in both editions. The finished work item's view opens to its sheet, its ledger holds an entry for each stage of its chain, and its first round leaves one finding, so its proofer's place is the one the new view presses. The sheet is drawn alike in every theme but by its tokens, so every theme and appearance is owed. |
| `docs/testing.md` *The layers*, *A case that only reads an input is a call* and *The runs of a work item* (read) | `ledger.test.ts`, `inspection-sheet.test.ts`, `view.test.ts` and `themes.test.ts` are `logic`. `inspection-sheet-records.test.ts` is `process`. `daemon.test.ts` is `pty`. `approval-line.test.ts`, `inspection-sheet-view.test.ts` and `screenshots.test.ts` are `app` (first lines, executed with `head -1`). A phase runs the files it changed and the files that read them, and the built-app files once at its end where it changed what the app is built from. |
| `CLAUDE.md` *Framing and research* (read) | This frame holds *What the daemon could do beyond the issue*, and *The flow, against the tools of every day* below. |
| `apps/desktop/src/renderer/view.ts#approvalPlaces` (`:771`), `#hasBack` (`:606`), `#backKey` (`:627`) and `STAGES` (`:549`) at `5467eda3` (read) | A place is plain data: role, state, note, label, age and the line under it. `STAGES[kind].marks.role` names the role each stage kind marks, typed over `CHAIN_STAGE_KINDS`: the round the proofer's, the fix pass the crafter's, the gate and the inspection the inspector's, and the judgment, the ruling and the pull request stage none. #52's frame adds `frame` as the framer's and #54's `build` as the crafter's to the same table (`frame/design.md` *Scope* item 13 of #52 and item 1 of #54, read). `hasBack` holds where the head holds an inspection, the records count a round, or the daemon sent a chain. |
| `apps/desktop/src/renderer/shared.ts#approvalSection` (`:336`), `#detail` (`:397`), `#backParts` (`:529`), `#stageLines` (`:483`) and `#roundPart` (`:502`) at `5467eda3` (read) | A place is an `li` holding a mark, a name and a note, with no listener. `detail` serves the preview and the view, and its docstring says "A view gives both of `acts`, and a preview neither". So the place becomes a button in the view, through a third act, and stays a mark in the preview. |
| `apps/desktop/src/renderer/work-item-view.ts#backTab`, `#showBack` and `#takeBackAnswer` (`:1450` to `:1520`) at `5467eda3` (read) | The sheet's tab puts the sheet in front by `backFront = true; showView()`. `showBack` asks `readBackRecords` and `readLedger` once for each `backKey` and draws through `backParts`. A press of a place can take the same path, so the sheet's readings are asked once whether its tab or a place was pressed. |
| `apps/desktop/src/shared/inspection-sheet.ts#composeBack` (`:255`) and `#stageLine` (`:150`) at `5467eda3` (read) | The sheet is one function of the records and the ledger's entries, for the window and for the pull request's body. A stage line is drawn only from a ledger entry, set beside its round by `entry.chain`. Records with no entry give a round's title, "Round 1, on `3f2a9c1`", and its findings, and no stage line. |
| `apps/desktop/src/daemon/inspection-sheet-records.ts#backRecords` at `5467eda3` (read) | The daemon reads the round records, `inspection.md`, `trail/gate.md` and `trail/refusals.md` at the head through the readers that stand. It sends no path, and no stage that the records alone say ran. |
| `apps/desktop/src/daemon/daemon.ts#enter` (`:2783`) and the gate's entry (`:4352`) at `5467eda3` (read) | The ledger has two writers: every headless session's end, and the broad gate's end. Neither names a commit or a session id. |
| `apps/desktop/src/daemon/daemon.ts`, `HeadlessSession.named` (`:502`) and `#runFixPass` (`:4087`), and `apps/desktop/src/daemon/inspection-records.ts:244` at `5467eda3` (read) | The session's own id is what the adapter reports, `named.id`, and its docstring says "They stay in the daemon: no message carries either." The same id is committed already: the fix pass hands it to `recordFixPass` as `builtBy`, and the inspection's `built-by:` line names the building sessions. So the id is no secret of the daemon's, and the ledger may carry it. |
| `apps/desktop/src/shared/protocol.ts#ChainStage` at `5467eda3` (read) | `headlessId` is "null once the daemon that ran it has ended, since the next daemon gives the id to another session". So the headless id names no session after a restart, and the session a stage shows is the agent's own id from the ledger. |
| `apps/desktop/src/daemon/daemon.ts`, the case `readGateOutput` (`:1772`), and `apps/desktop/src/daemon/gate.ts#outputCut` and `GATE_OUTPUT_CHARS` (262,144) at `5467eda3` (read) | A text the window asks for at a press is answered whole up to a cut, with whether it was cut. A record's text takes the same answer and the same cut. |
| `apps/desktop/src/daemon/github.ts#pullRequestBody` (`:533`) at `5467eda3` (read) | The body's table of stages is the rounds' stages and `back.after` under `STAGE_COLUMNS`. A stage the records alone say ran would add a row to every pane-run work item's body. This work keeps the body's table as it is: it names the stages the ledger holds. |
| `git grep` for a press on a place, a reader of a record's text, and an opener of a record in `apps/desktop/src/renderer`, `src/shared` and `src/main` at `5467eda3` (executed) | The only listeners `shared.ts` adds are "Reverse" and "Run setup again". No code asks for or draws a record's text, and `openRecords` in `renderer.ts` opens the dialog of the records place, which is the repository's records folder and no record of a work item. Nothing in the tree does what this work adds, or could be extended to, but the sheet, which this work extends. |
| `git grep -n -e 'no message carries either' 5467eda3 -- . ':!agentory/threads/1795925778-a-stage-on-the-approval-line-opens-its-record'` (executed) | It prints one line, `apps/desktop/src/daemon/daemon.ts:502`, the docstring of `HeadlessSession.named`, which phase 1 rewrites (*Removes* row 1). So the search of phase 1's *Verified by* cell can fail, and prints nothing once that phase holds. No keep file is owed. |
| Probes (executed) | One: `test_tmp_rule_changes.py`, under the framer's scratch folder, called the plugin's reader `skills/settle/scripts/rule_changes.py#parse` of AgenticSeal 0.41.0 on this design with the policy root `docs`. It read ten operations, refused none and named no line as unread. Every other question is what the code at a named commit does, and reading it settled it. The work fixes no bug, so no cause is in question. |

### The flow, against the tools of every day

A developer who wants to know why a CI job stands where it does opens the pull request's checks, presses the job, and reads its log beside the list of jobs. GitHub shows the job's commit, its run time and its output, and the list stays in view to press the next. The approval line is Owlery's list of jobs, and the inspection sheet is the page beside it. A press of "Proofer, 2 rounds" in a work item's view puts the sheet in front where the panes stand, marks the proofer's two rounds on it, and scrolls to the first. Each round shows the commit it read, the session that ran it and its cost, and "Show the record" draws the round's record as the branch holds it, in the fixed-width face, where the person reads it and can select it. The line stays in the right column, so the next press moves to the inspector's gate and verdict. Nobody opens a terminal, an editor or `git show` to learn what a stage did.

## Scope

### In

1. **The ledger names the commit a stage started on and its session.** `LedgerEntry` gains `head`, the commit the worktree's head named when the stage started, and `session`, the session's own id as its agent named it. `Daemon#enter` writes both for a headless session: the head read when the stage starts, before its session begins, and `named.id`. The gate's entry writes `owed.head`, the commit the gate step was owed on, which `recordGate` writes into the run's record (`daemon.ts:4369`), and no session. `ledger.ts#entryOf` reads both as optional, so a line written before this work reads as null for each, and a value of another type is no entry, as for every field.
2. **The records name each stage they say ran.** `BackRecords` gains `left`, built by `inspection-sheet-records.ts#backRecords` from the files the head holds in the work item's directory: the frame, `frame/design.md` with `frame/plan.md` and `frame/questions.md` where the head holds them, for the kind `frame`; each phase record `trail/phases/phase-<N>.md` for the kind `build`, round `<N>`; each round record for the kind `round` and, where a finding of it holds a close, the kind `fix-pass` of the same round; `trail/gate.md` for the kind `gate`; and `inspection.md` for the kind `inspection`. Each names the commit its form says the stage read, where its form names one: a round's `target:`, the gate's last run, the newest verdict block's commit. The frame, the gate and the inspection are named for every round of their kind, since one file holds every run of them.
3. **Each stage on the sheet says what it read and what it left.** `composeBack` gives each `StageLine` its `kind` and `round`, `read`, `session` with its account's name, and `record`, the paths of the stage of `left` its kind and round match. `read` is the record's commit where its form names one, and the entry's `head` otherwise. A stage of `left` that no ledger entry names becomes a line of its own, `outside: true`, with no time, tokens or cost: a pane's chain writes the records and no ledger entry. The line takes its place by the rule that places the stage lines today: a round's kinds beside its round, the frame and the build before the rounds as #52 and #54 place them, and the gate and the inspection after them. The pull request body's table keeps the stages the ledger holds and no `outside` line, and its sums do not change.
4. **The window asks for a record's text at a press.** The client message `readRecord` names the work item and a path relative to the work item's directory. The daemon answers `record` with the text the branch's head commit holds there, whole up to `GATE_OUTPUT_CHARS` and with whether it was cut. It refuses, with a sentence, a path outside the work item's directory, a path with a `..` part, and a path the head holds no file at.
5. **A place of the approval line is a button in a work item's view.** `shared.ts#detail` gains the act `pick`, which the view gives and the preview does not. In the view, each place whose state is not "Not started" is a button whose words are the mark's (`placeWords`). A press puts the sheet in front as the sheet's tab does, and picks the place's role. `view.ts#hasBack` also holds where the records hold a frame, a gate's run or a verdict, so every place a press can reach has a sheet to open. A place not started stays a mark, and so does every place of the preview.
6. **The sheet marks the picked role's stages and scrolls to the first.** The picked role belongs to the work item's view, and is kept until another place is pressed, a pane comes in front or the view is left, as the sheet's readings are kept. The sheet draws each line of the role's kinds, by `STAGES[kind].marks.role`, on `--selected` with `--selected-edge`. Where the proofer is picked, each round part's title and findings take the same ground, since they are the round's record. The sheet scrolls to the first marked part once for each press, after both readings have answered, and never again on a later list, so a scroll of the person's is kept. Where the sheet holds no stage of the role, one sentence stands at its head, with the head commit in short and the role's name: "The records at `3f2a9c1` hold no stage of the crafter's."
7. **Each stage line has a second row.** Under the columns, in `--ink-muted` at `--size-second` and wrapped, stand the line's facts as sentences, each left out where its value is null: "Read `3f2a9c1`.", "Session `<id>` under <account>.", and "Record `trail/rounds/round-1.md`.", with the frame's paths joined as a sentence joins them. An `outside` line says "Ran outside Owlery's daemon, which read no session and no cost of it." After them stands "Show the record", a button and not the main button, where the line names a record. A press asks `readRecord` for each path the line names and draws each text under the row, under its path where the line names more than one, whole and wrapped in the fixed-width face at `--size-caption` in `--ink-muted`, which the person can select, as a gate's output is drawn. A second press hides it. A refusal stands there in `--state-failed`. A cut text ends with the sentence "Owlery shows the first 262,144 characters of this record."
8. **`docs/design.md` states it, in both editions, in this pull request.** The row "The approval line" says that a place a view draws that has started is a button, with the states of a button: `--hover`, `--pressed`, the picked place on `--selected` with `--selected-edge`, and the ring. The row "A row of a list of records: …" gives a stage on the inspection sheet its second row and the record under it. The row "The inspection sheet" says that a press of a place puts it in front with the role's stages marked, and names the sentence of a role with no stage.
9. **The rule changes of `docs/product.md` and `docs/architecture.md`** are the operations of `## Rule changes`, in both editions. The rows of `docs/design.md` and `docs/design.ko.md` are written in this pull request, as principle 8 asks (*Scope* item 8), and so are no operation there.
10. **Cases.** `ledger.test.ts` reads an entry with `head` and `session`, one written before this work, and one whose `head` is not a string. `inspection-sheet-records.test.ts` reads `left` from a world whose head holds a frame, a round with a close, the gate's record and the inspection. `inspection-sheet.test.ts` calls `composeBack` for a stage the ledger and the records both name, one the records alone name, and one the ledger alone names, and reads that the body's table and sums stay as they were. `daemon.test.ts` asks `readRecord` for a record the head holds, a file the worktree holds and no commit does, and a path outside the directory. `view.test.ts` reads `hasBack` for a frame alone, a gate's run alone and a verdict alone. `approval-line.test.ts` presses a place in the view and reads that the sheet comes in front with the role's stages marked, that a place not started and every place of the preview are no buttons, and that the place takes the ring and Return presses it. `inspection-sheet-view.test.ts` presses "Show the record" and reads the record's text under the line, within the sheet's width in every theme and appearance. `themes.test.ts` holds each pair of words and ground the marked stage draws.
11. **Screenshots in every theme.** The run gains the view `picked`: the finished work item's view, with its proofer's place pressed and "Show the record" pressed on round 1, so the shot shows the picked place, the marked rounds and the record's text. `docs/design.md` *A pull request that changes the window carries its screenshots* adds `picked` to its list in both editions. The pull request carries the shots of `picked`, `finished` and `view` in each theme and appearance.

### Out, and why

- **The preview.** It is the inbox's look at a line and holds no act of the view's (`shared.ts#detail`). A press there would open the view, which a press of the line already does.
- **A place not started.** It names no stage that ran, so it has nothing to show.
- **The orchestrator's judgments and rulings, and the pull request stage.** They mark no place (`view.ts#STAGES`), so no press reaches them. They stay on the sheet as they stand.
- **The places a route draws, the frame stage, the build stage, the batch and the fold.** #222, #52, #54, #53 and #55 build them. This work makes the places they draw into buttons and names the records their stages leave.
- **The commits each round read on the view's list of commits.** #426, with #56, marks them there. `frame/plan.md` *Overlap with the release* names the one reader both read.
- **A transcript of the session.** The session is named by its own id and its account, which is what a person needs to open it in the agent's own tools. Drawing the conversation would read the agent's own files, which no part of the daemon reads today.
- **#431's forms.** No part of this work needs a label on a rule or a strip of numbers (*Grounding*, principle 8).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| 1. The ledger keeps the commit and the session | Given a stage the daemon runs, when it ends, then its entry names the head its worktree held at its start and the id its agent named, and the gate's entry names the commit its command ran on. Given a line written before this work, then it reads with both null. | `apps/desktop/test/ledger.test.ts`; `apps/desktop/test/daemon.test.ts` |
| 2. The records name each stage they hold | Given a head that holds the frame, round 1 with a closed finding, the gate's record and a cleared inspection, when the daemon reads the sheet's records, then `left` names the frame, round 1, the fix pass on round 1, the gate and the inspection, with the paths each left and the commits round 1, the gate and the inspection read. | `apps/desktop/test/inspection-sheet-records.test.ts` |
| 3. A stage says what it read and left | Given a round the ledger and the records both name, then its line names the round's `target:` as read, the entry's session and account, and the round's record. Given a frame stage the ledger names, then its line names the entry's `head` as read and the frame's three files. Given a round the records alone name, then its line is `outside` with no cost. Given either, the pull request's body holds the same table and the same sums as before this work. | `apps/desktop/test/inspection-sheet.test.ts`; `apps/desktop/test/pull-request.test.ts` stays green |
| 4. A record's text at a press | Given a record the head holds, when the window asks `readRecord`, then the answer is the text the head holds, cut where it is longer than the cut. Given a path the head holds no file at, or one outside the work item's directory, then the answer is a refusal with its sentence. | `apps/desktop/test/daemon.test.ts` |
| 5. A press of a place opens its stages | Given a work item's view with a pane in front, when the person presses the proofer's place, then the sheet comes in front, the proofer's stages are marked, the first is in view, and the place is drawn picked. A press of the inspector's place then moves the mark to the gate and the inspection. | `apps/desktop/test/approval-line.test.ts` |
| 6. What is no button | Given a place "Not started", or any place of the inbox's preview, then it is no button and a press does nothing. | `apps/desktop/test/approval-line.test.ts`; `apps/desktop/test/view.test.ts` for `hasBack` |
| 7. A role with no stage | Given a work item whose records hold rounds and no closed finding, and whose ledger holds no fix pass, when the person presses the crafter's place "1 commit", then the sheet comes in front and says "The records at `<head>` hold no stage of the crafter's." | `apps/desktop/test/approval-line.test.ts` |
| 8. Show the record | Given the sheet with a picked round, when the person presses "Show the record", then the round's record stands under the line in the fixed-width face, whole and selectable, and a second press hides it. | `apps/desktop/test/inspection-sheet-view.test.ts` |
| 9. Words stand apart from the marked ground | Given each theme and appearance, then each word the marked stage draws stands at 4.5 to 1 or more against `--selected` over the sheet's ground. | `apps/desktop/test/themes.test.ts` |
| 10. The documents hold | Given the changed documents, when the documents' leg runs, then each twin holds as many lines opening with `#` and with `|`. | `node scripts/documents-check.mjs` from the repository's top |
| 11. The screenshots | Given `OWLERY_SCREENSHOT_THEMES=all pnpm run screenshots`, then `picked` is written in each theme and appearance, and each committed shot is opened and read against the rows *Scope* item 8 changes. | the run, from `apps/desktop`, alone on the machine; read at review |

Each new case is shown red against the code of the commit the build starts from, which names no commit and no session in the ledger, sends no `left`, takes no `readRecord` and draws no place as a button, as contract rule 15 asks.

## Data & interfaces

```ts
// apps/desktop/src/shared/protocol.ts
interface LedgerEntry {
  // ...the fields that stand, then:
  /** The commit the worktree's head named when the stage started, or the commit a broad gate's command ran on. Null in a line written before this field, and where git named none. */
  head?: string | null;
  /** The session's own id as its agent named it, or null for a broad gate, for a session whose agent named none, and in a line written before this field. */
  session?: string | null;
}
interface BackRecords {
  // ...the fields that stand, then:
  /** Each stage the head's records say ran: its kind, its round or null where one file holds every run of its kind, the paths it left from the work item's directory, and the commit its record says it read, or null where its form names none. */
  left: { kind: ChainStageKind; round: number | null; paths: string[]; read: string | null }[];
}
// ClientMessage gains:  { type: "readRecord"; requestId: number; workItemId: number; path: string }
// ServerMessage gains:  { type: "record"; requestId: number; workItemId: number; path: string; text: string; cut: boolean }, and an `error` for a refusal

// apps/desktop/src/shared/inspection-sheet.ts
interface StageLine {
  // ...the fields that stand, then:
  kind: ChainStageKind;
  round: number;
  read: string | null;
  session: { id: string; account: string | null } | null;
  record: string[];
  /** A stage the records say ran and the ledger holds no entry of. */
  outside: boolean;
}
```

A ledger entry matches a stage of `left` where their kinds are equal and the stage's `round` is null or equals the entry's. An entry of a kind whose stage `left` does not hold, such as a frame stage that failed before Owlery committed its files, keeps `record` empty and draws no "Show the record".

`shared.ts#detail(entry, gained, { reverse, runSetup, pick })`: `pick?: (role: Role) => void`, given by `work-item-view.ts` and by no preview. `shared.ts#backParts(back, inspection, { picked, show })`: the role whose stages are marked, and the act that asks for a record's text.

## What the daemon could do beyond the issue

1. **Name the documents each stage was given.** The workflow's stage names its agent and its documents (`docs/iadd.md` *A workflow as data*), so a stage's line could say "Given `skills/implement/SKILL.md`", which is the rest of what a stage reads. It is cheap, since the loader holds the stages, and it is inside what the owner asked of a stage, what it reads. The orchestrator decides whether to fold it in. This frame does not, because the issue and the spawn name four things and this is a fifth.
2. **Open a record in the person's editor at the line a finding names.** The Settings dialog's "Open files in" opens a file at a line. A finding names `path:line`, so the sheet could open the place a finding names, and the record itself. It is cheap and outside the issue, which asks for the record in the window: an issue.
3. **Say on the place's mark what its role cost.** A sum of the role's stages, "Proofer: 2 rounds, $1.24 converted", on the mark's words, would give the line the sheet's numbers. The lists carry no ledger by the rule of *State lives in three places*, so it needs the ledger in the lists or an ask at the hover: an issue.
4. **Show how long a stage waited for the machine.** A session that waited under the cap on agents has `queuedAt`, and the line could say "Waited 4 min". The ledger keeps no such time today: an issue.

## Rule changes

- change
  file: docs/product.md
  section: The inspection
  from: A place that waits or failed says why under the line.
  to: A place that waits or failed says why under the line. In a work item's view a place that has started is a button. A press puts the inspection sheet in front and marks there each stage of the place's role.
- change
  file: docs/product.ko.md
  section: 검수
  from: 기다리거나 실패한 자리는 줄 아래에 그 까닭을 말합니다.
  to: 기다리거나 실패한 자리는 줄 아래에 그 까닭을 말합니다. 작업 화면에서 시작한 자리는 누를 수 있는 단추입니다. 누르면 검수 시트가 앞에 오고, 그 자리의 역할이 돈 단계마다 시트에 표시됩니다.
- change
  file: docs/product.md
  section: The inspection
  from: check: apps/desktop/test/chain-records.test.ts apps/desktop/test/daemon-inbox.test.ts apps/desktop/test/view.test.ts apps/desktop/test/approval-line.test.ts
  to: check: apps/desktop/test/chain-records.test.ts apps/desktop/test/daemon-inbox.test.ts apps/desktop/test/view.test.ts apps/desktop/test/approval-line.test.ts apps/desktop/test/inspection-sheet-view.test.ts
- change
  file: docs/product.ko.md
  section: 검수
  from: check: apps/desktop/test/chain-records.test.ts apps/desktop/test/daemon-inbox.test.ts apps/desktop/test/view.test.ts apps/desktop/test/approval-line.test.ts
  to: check: apps/desktop/test/chain-records.test.ts apps/desktop/test/daemon-inbox.test.ts apps/desktop/test/view.test.ts apps/desktop/test/approval-line.test.ts apps/desktop/test/inspection-sheet-view.test.ts
- change
  file: docs/product.md
  section: The inspection
  from: A work item with no inspection yet shows the rounds and the cost so far.
  to: A work item with no inspection yet shows the rounds and the cost so far. Each stage stands with the commit it read, the session that ran it under its account, and the record it left in the work item's directory: the frame, a phase record, a round record, the gate's record or the inspection. A press shows that record as the branch's head commit holds it. A stage that ran outside the daemon stands by its record alone.
- change
  file: docs/product.ko.md
  section: 검수
  from: 아직 검수가 없는 작업은 지금까지의 회차와 비용을 보입니다.
  to: 아직 검수가 없는 작업은 지금까지의 회차와 비용을 보입니다. 단계마다 그 단계가 읽은 커밋, 그 단계를 돌린 세션과 그 계정, 그리고 작업 디렉터리에 남긴 기록이 함께 놓입니다. 기록은 설계, 단계(phase) 기록, 회차 기록, 전체 검사 기록, 검수 가운데 하나입니다. 누르면 브랜치의 head 커밋에 담긴 그 기록을 보여 줍니다. 데몬 밖에서 돈 단계는 기록만으로 놓입니다.
- change
  file: docs/architecture.md
  section: State lives in three places
  from: when the stage started and ended on the daemon's clock, how it ended, and what the adapter reported it used.
  to: when the stage started and ended on the daemon's clock, how it ended, what the adapter reported it used, the commit the worktree's head named when the stage started, or the commit a broad gate's command ran on, and the session's own id as its agent named it.
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: 데몬의 시계로 단계가 시작된 때와 끝난 때, 어떻게 끝났는지, 어댑터가 알린 사용량이 담깁니다.
  to: 데몬의 시계로 단계가 시작된 때와 끝난 때, 어떻게 끝났는지, 어댑터가 알린 사용량, 단계가 시작될 때 워크트리의 head가 가리킨 커밋(전체 검사라면 그 명령이 돈 커밋), 그리고 에이전트가 알린 세션 자신의 id가 담깁니다.
- change
  file: docs/architecture.md
  section: State lives in three places
  from: No cost is written into a record of the repository.
  to: No cost is written into a record of the repository. A stage of the sheet names the record it left, and the window asks for that record's text only when the person presses for it. The daemon reads it at the branch's head commit, from the work item's directory alone, and the window drops it with the sheet.
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: 비용은 저장소의 어떤 기록에도 적지 않습니다.
  to: 비용은 저장소의 어떤 기록에도 적지 않습니다. 시트의 단계는 자신이 남긴 기록을 가리키고, 창은 사람이 누를 때만 그 기록의 글을 묻습니다. 데몬은 그 글을 브랜치의 head 커밋에서, 작업 디렉터리 안에서만 읽고, 창은 시트와 함께 그 글을 버립니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| "They stay in the daemon: no message carries either." | `apps/desktop/src/daemon/daemon.ts`, the docstring of `HeadlessSession.named` | the docstring's new sentence: the id reaches the ledger, and the `ledger` message carries it, while the model stays in the daemon (*Scope* item 1) |
| A place drawn as an `li` with no press in every caller of `detail` | `apps/desktop/src/renderer/shared.ts#approvalSection` and its docstring | the same function, which draws a button where the view gives `pick` (*Scope* item 5) |
| "A stage stands as its name, how it ended, its time, its tokens in and out, its cache read and written and its cost" as the whole of a stage's line | `docs/design.md` *Components and their states*, row "A row of a list of records: …", and its row in `docs/design.ko.md` | the same row, with the stage's second row (*Scope* item 8) |
| `hasBack`'s three grounds as the whole rule | `apps/desktop/src/renderer/view.ts#hasBack` and its docstring | the same function, which also holds for a frame, a gate's run and a verdict (*Scope* item 5) |
| The sheet's stage line drawn only from a ledger entry | `apps/desktop/src/shared/inspection-sheet.ts#composeBack`, the module's header comment and the docstring of `StageLine` | `composeBack`, which draws a stage the records alone name as an `outside` line (*Scope* item 3) |

**What this work adds as a mechanism, and what goes for it.** It adds two optional fields of a ledger entry, one field of the sheet's records, and one request with its answer. None of them is a gate, a check, a hook, a rule of the process, a label or a mark of the process. Nothing of the tree goes for them, because each states a fact the tree did not hold: the commit a stage read and its session are read nowhere today, and the text of a record reaches the window by no other path. The lines of the daemon's chain at the view's foot stay: they show the sessions the daemon still lists with their answers, and the sheet shows every stage the ledger and the records hold.

Framed 2026-11-29 by framer, before the build.
