# Review round 1: 1795925778-a-stage-on-the-approval-line-opens-its-record

```iadd
target: 8e76d36f against release/v0.3.0
```

This is the first round, so no earlier round carries a coordinate or a verdict. The round read the whole branch against `0ff7b99b`, the base commit the branch last merged (`cdb1ace3`). It read the daemon's and the shared code's diff and the window's diff whole, every changed test file, `docs/design.md` and `docs/design.ko.md`, and the work item's `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md` and the three phase records, each to its end at `8e76d36f`. No `pr.md` stands at the target yet. The repository declares no `agentory/parity.json`.

## Findings

### 1. An earlier broad gate's or inspection's line on the sheet says it read the newest run's commit

```iadd
severity: should
location: `apps/desktop/src/shared/inspection-sheet.ts:212`, `apps/desktop/src/shared/inspection-sheet.ts:55`, `apps/desktop/test/inspection-sheet.test.ts:231`, `agentory/threads/1795925778-a-stage-on-the-approval-line-opens-its-record/frame/design.md:59`
evidence: read `apps/desktop/src/shared/inspection-sheet.ts:212`, `apps/desktop/src/shared/inspection-sheet.ts:187-189`, `apps/desktop/src/daemon/inspection-sheet-records.ts:162-166`, `apps/desktop/src/daemon/daemon.ts:5743`, `apps/desktop/src/daemon/chain.ts:231`
```

Why it matters: the sheet tells the person the wrong commit for every gate run and every inspection but the newest. The gate does run more than once in one chain. It runs again after a failure under load (`chain.ts:231`, `GATE_AGAIN_SAYS`), and again after a later round. Each run has its own ledger entry, whose `head` is `owed.head`, the commit that run's command ran on (`daemon.ts:5743`).

`backRecords` gives the gate one stage of `left` with `round: null`, and its `read` is `lastRun(gateText)`, the newest run's commit (`inspection-sheet-records.ts:164`). The inspection works the same way through `lastVerdict` (`:165`). `matches` lets a stage with a null round match every entry of its kind (`inspection-sheet.ts:187-189`). `stageLine` then puts the record's commit before the entry's own: `read: left?.read ?? entry.head ?? null` (`:212`). So a gate that ran at `A` and again at `B` draws two lines that each say "Read `B`." The entry of the first run holds `A`, and the line drops it. The frame's sentence is the source: *Scope* item 3 says "`read` is the record's commit where its form names one, and the entry's `head` otherwise" (`frame/design.md:59`). That holds for a round, whose record is that round's own. It does not hold for a record that keeps every run of its kind. The case at `inspection-sheet.test.ts:231` pins today's behaviour: it gives the gate's entry the head `C` and expects `read: B`.

The fix keeps the record's commit first for a round's record. For a stage whose record holds every run, the entry's own head comes first, and the record's commit is used only where the entry names none, as on a line written before this work or an outside line. The `StageLine.read` docstring and *Scope* item 3 say the same, and the case expects `C` for the gate. A new case gives two gate entries with two heads and reads two different `read` values.

```ts
// apps/desktop/src/shared/inspection-sheet.ts, in stageLine
    // A round's record is that round's own and names the commit it read. The gate's and the inspection's records hold every run of their kind and name the newest run's commit, so the entry's own head comes first there.
    read: (left !== undefined && left.round === null ? entry.head ?? left.read : left?.read ?? entry.head) ?? null,

// apps/desktop/src/shared/inspection-sheet.ts:55, StageLine.read
  /** The commit the stage read: for a round, the commit its record's `target:` names, or else the entry's head; for a stage whose record holds every run of its kind, the gate and the inspection, the entry's head, or else the commit the record's newest run names; and null where neither names one. */

// apps/desktop/test/inspection-sheet.test.ts:231, the gate's entry names the head C
        { kind: "gate", round: 1, read: C, session: null, given: null, record: ["trail/gate.md"], outside: false },
```

In `frame/design.md:59`, *Scope* item 3's sentence becomes: "`read` is the commit a round's record names, and the entry's `head` for every other stage, and for the gate and the inspection the commit the record's newest run names only where the entry names no head."

```iadd
verdict: fixed c205728e
answer: `stageLine` reads the entry's own head first for a stage of `left` whose round is null, the gate's and the inspection's (and the frame's, whose record names no commit), and the record's commit only where the entry names no head; a round keeps its record's commit first. `StageLine.read`'s docstring says so, and the case at `inspection-sheet.test.ts:231` expects `C` for the gate, whose entry names `C`, while the inspection, whose entry names no head, keeps `B`. A new assertion gives two gate entries with the heads `A` and `B` and reads `A` and `B`; the changed expectation was seen red at `8347c67f` (it received `B`), the two-run assertion alone was seen red there in a scratch worktree (its first line received `B` for `A`), and `agentic mutate` putting the record's commit first again failed the case. `outsideLine` keeps the record's commit, since a stage no entry names has no head of its own. The frame's sentence at `frame/design.md:59` and the line of `frame/questions.md:9` are the orchestrator's to fold.
location: `apps/desktop/src/shared/inspection-sheet.ts`, `apps/desktop/test/inspection-sheet.test.ts`
```

### 2. A place that has started is a button whose press does nothing where the work item has no sheet

```iadd
severity: should
location: `apps/desktop/src/renderer/view.ts:762-772`, `apps/desktop/src/renderer/shared.ts:384`, `apps/desktop/test/view.test.ts:2421`, `agentory/threads/1795925778-a-stage-on-the-approval-line-opens-its-record/frame/design.md:61`
evidence: read `apps/desktop/src/renderer/view.ts:769-772`, `apps/desktop/src/renderer/view.ts:1032-1034`, the crafter's arm of `apps/desktop/src/renderer/view.ts#byRecords`, `apps/desktop/src/renderer/view.ts#byPane`, `apps/desktop/src/renderer/work-item-view.ts:1602-1609`, `apps/desktop/src/renderer/work-item-view.ts:1700-1705`; executed `git grep -n -F "every place a press can reach" -- apps docs agentory/threads/1795925778-a-stage-on-the-approval-line-opens-its-record` and `git grep -n -F "that has started is a button" -- apps docs agentory/threads/1795925778-a-stage-on-the-approval-line-opens-its-record`
```

Why it matters: the person sees a button, presses it, and nothing happens. Nothing says why. `placeStarted` makes a place a button wherever its note is not "Not started" (`view.ts:1032-1034`). `hasBack` decides whether the view holds a sheet at all, and it reads only the inspection, the records' rounds, frame, gate and verdict, and the daemon's chain (`view.ts:769-772`). Two places can start with none of those:

- The crafter's place says "1 commit" from `newCommits` alone (`byRecords`, the crafter's arm), on a work item whose records hold no round and no frame.
- A place at work in a pane comes from `paneStage` (`byPane`), and the daemon's `chain` is null for a chain that runs in a pane. The framer's place reads "Framing" before its frame is committed.

A press calls `pickPlace`, which sets `backFront` and `picked` and calls `showView` (`work-item-view.ts:1602-1609`). `showView` then clears both, because `hasBack` is false (`:1700-1703`). The sheet never comes in front, and the "no stage" sentence never shows.

The work's own text says this case cannot happen. The `hasBack` docstring says "so every place of the approval line a press can reach has a sheet to open" (`view.ts:765`), and so do *Scope* item 5 (`frame/design.md:61`) and the title of the case at `view.test.ts:2421`. The first search printed those three statements. The second printed `index.html:179`, `docs/design.md:475`, `frame/design.md:64` and `:155`, and `changelog.md:7`. With the fix below, each of them still holds, so none changes. The searches are a sample: a statement of the fact in other words escapes them.

The fix keeps the press as the frame draws it. `hasBack` also holds where a place of the line has started. That sheet shows the sentence *Scope* item 6 gives a role with no stage, such as "The records at `3f2a9c1` hold no stage of the crafter's." The fix pass owes a case in `view.test.ts` beside `:2421`: a work item with commits alone, and one whose pane's stage is at work, each hold the sheet's tab. The other way to fix it is to draw a button only where `hasBack` holds (`shared.ts:384`). That way changes the sentence at each place the second search printed.

```ts
// apps/desktop/src/renderer/view.ts, hasBack and the end of its docstring
 * its chain, or where a place of its approval line has started
 * (`placeStarted`), so every place of the approval line a press can reach
 * has a sheet to open. A null inspection and one the daemon sent none of, as
 * before it read the branch, hold no inspection alike.
 */
export function hasBack(workItem: WorkItem): boolean {
  const recorded = workItem.recorded;
  return Boolean(workItem.inspection) || (recorded !== undefined && (recorded.rounds > 0 || recorded.framed || recorded.gate !== null || recorded.verdict !== null)) || workItem.chain !== null || (approvalPlaces(workItem)?.some(placeStarted) ?? false);
}
```

In `frame/design.md:61`, *Scope* item 5's sentence on `hasBack` adds: "and where a place of the line has started".

```iadd
verdict: fixed f3dd7b64
answer: `hasBack` also holds where `approvalPlaces(workItem)` holds a place that `placeStarted` reads as started, so the press brings the sheet in front, and the sheet says "The records at … hold no stage of the …'s." where the role has none. Its docstring now ends "so every place of the approval line a press can reach has a sheet to open, which says where the role has no stage", and the case at `view.test.ts:2421` drops the claim from its title. A new case beside it reads `hasBack` true for a work item whose records and chain hold nothing, once with one commit and once with a pane's round 1 at work; the pane's stage takes the kinds `round`, `fix-pass`, `inspection` and `gate` alone (`PaneStage`), so the case uses round 1, and the round's example of a framer at work in a pane cannot arise. Each assertion was seen red at `8347c67f` in a scratch worktree, and `agentic mutate` removing the new ground failed the case. The round's two searches, run again after the fix: "every place a press can reach" prints `frame/design.md:61`, which the orchestrator folds, the new case's title at `view.test.ts:2428`, which holds, and `round-1.md` itself; "that has started is a button" prints `index.html:179`, `docs/design.md:475`, `frame/design.md:64` and `:155`, `changelog.md:7` and `round-1.md`, and each still holds. The committed `view`, `finished` and `picked` shots already hold the sheet's tab, so none was taken again (`gaps.md` *Not verified*).
location: `apps/desktop/src/renderer/view.ts`, `apps/desktop/test/view.test.ts`
```

### 3. A list that arrives after a press of a place drops the keyboard from the place

```iadd
severity: should
location: `apps/desktop/src/renderer/work-item-view.ts:1705`, `docs/design.md:475`, `docs/design.ko.md:475`, `apps/desktop/test/approval-line.test.ts:482`
evidence: read `apps/desktop/src/renderer/work-item-view.ts:1705`, `apps/desktop/src/renderer/work-item-view.ts:1609`, `apps/desktop/src/renderer/work-item-view.ts:1546-1551`, `apps/desktop/src/renderer/work-item-view.ts:1060-1082`, `apps/desktop/src/renderer/renderer.ts:1741`
```

Why it matters: the work makes the places keyboard buttons. *Scope* item 10 asks that "the place takes the ring and Return presses it". `showView` replaces every child of the right column on each call (`work-item-view.ts:1705`). `drawLists` calls it for every daemon message that changes the lists while the view is in front (`renderer.ts:1741`). The press puts the keyboard back on the place once (`:1609`). The next list replaces that button, and the keyboard falls to the page's body. A person who pressed the proofer's place with Return while a chain runs loses the ring at the next agent's state change, and has to Tab through the window again to reach the line.

The same work keeps the keyboard on the sheet's "Show the record" across each drawing (`:1546-1551`), and the chain's list keeps it on its buttons (`:1060-1082`). The right column does not. The case at `approval-line.test.ts:482` presses Return once and reads the focus at once, so no list arrives in between.

```ts
// apps/desktop/src/renderer/work-item-view.ts, showView, in place of the line at :1705
  // A drawing keeps the keyboard on the place of the approval line it stood on, as the sheet keeps it on a line's "Show the record".
  const focused = document.activeElement;
  const kept = focused instanceof HTMLElement && viewDetail.contains(focused) ? focused.closest<HTMLElement>("section.approval .place")?.dataset.role : undefined;
  viewDetail.replaceChildren(...detail(entry, 0, { reverse: (decisionId) => reverseDecision(workItem.id, decisionId), take: (stepId) => markStepTaken(workItem.id, stepId), runSetup: (command) => runSetup(workItem.id, command), pick: pickPlace, picked }));
  if (kept !== undefined) viewDetail.querySelector<HTMLElement>(`section.approval .place[data-role="${kept}"] button.press`)?.focus({ preventScroll: true });
```

The row "The approval line" of `docs/design.md:475` adds to its focus cell: "The keyboard stays on the place when the column is drawn again." `docs/design.ko.md:475` adds the same in Korean. A case in `approval-line.test.ts` sends a list while the place holds the keyboard, and reads that it still does. This follows contract rule 14.

```iadd
verdict: fixed 91b30192
answer: `showView` reads the role of the place that holds the keyboard before it replaces the right column, and puts the keyboard back on that place's button after, as the paste-ready fix gives it. `pickPlace` no longer focuses the place itself: the press leaves the keyboard on the button, and `showView` keeps it there, so one rule holds the keyboard for the press and for every later drawing, and `pickPlace`'s docstring says so. `docs/design.md:475` and `docs/design.ko.md:475` say the keyboard stays on the place when the column is drawn again. The case in `approval-line.test.ts` renames another work item through the second client and back, waits until the sidebar shows each name, and reads that the proofer's place still holds the keyboard; seen red at `f3dd7b64` (it read `null` at `approval-line.test.ts:529`), and `agentic mutate` removing the refocus in `showView` failed the case at Return's own assertion, `:524`, since the press now leans on the same drawing.
location: `apps/desktop/src/renderer/work-item-view.ts`, `apps/desktop/test/approval-line.test.ts`, `docs/design.md`, `docs/design.ko.md`
```

### 4. A role session's start reads git, and can start the agent, after the daemon's close

```iadd
severity: should
location: `apps/desktop/src/daemon/daemon.ts:3143-3147`, `apps/desktop/src/daemon/daemon.ts:3164`, `apps/desktop/src/daemon/daemon.ts:2166-2167`
evidence: read `apps/desktop/src/daemon/daemon.ts:1157-1216`, `apps/desktop/src/daemon/daemon.ts:3143-3170`, `apps/desktop/src/daemon/daemon.ts:2155-2177`
```

Why it matters: #513 made the daemon's close end every git it started. The close's docstring says "the close leaves no git and no gh at work", and that "a step of the queue ... whose turn comes after the close starts nothing" (`daemon.ts:1136-1156`). The orchestrator's spawn restates the rule: nothing may start after the daemon's close.

This work adds `await worktreeHead(cwd)` inside the `then` of `commandsOf` (`daemon.ts:3145`). A close that lands while `commandsOf` still runs stops no run of the session, because `session.run` is not set yet (`:1174-1181`). When `commandsOf` then resolves, the callback starts a git in the worktree after the close. The close does not wait for that git. The callback then asks the adapter to start the agent's process. The `started` handler sees `this.closed` and stops that process again (`:3154`). Before this work, the adapter start after the close already happened in this window. The work adds a git to it, and widens it by one git's run.

Phase 1 claimed: "#513's rule that nothing starts after the daemon's close ... holds since `close` clears the queue and a stopped run starts no new session" (`trail/phases/phase-1.md`, *Decisions settled while building*). The code does not hold the claim. The session in this window is neither queued nor stopped.

`readRecordFile` has the same shape. It reads the head (`recordsHead`, `:2166`) and then starts `blobAt`'s git (`:2167`) with no check of the close in between. The pre-existing `readBackRecords` does the same, but the case this work adds is new code. A case beside the daemon's close cases in `daemon.test.ts` would close the daemon while `commandsOf` waits, then read that the adapter never started and no git ran after the close.

```ts
// apps/desktop/src/daemon/daemon.ts, startHeadless, :3143
    const given = this.commandsOf(session, cwd).then(async ({ commands, scratch }) => {
      // A daemon that closed while the session's commands were read starts nothing more: no git reads the head and no run starts.
      if (this.closed) throw new ChainStop("the daemon closed");
      // The head the run starts on, read once the session's wait for the machine is over, which its entry of the ledger names.
      session.head = await worktreeHead(cwd).catch(() => null);
      if (this.closed) throw new ChainStop("the daemon closed");
      return this.options.roleAdapter.start(/* the options as they stand */, onEvent);
    });

// the rejection handler at :3164: the close already entered the session, and changes no session's state
        if (info.state === "working" && !this.closed) {

// readRecordFile, between :2166 and :2167: a client's read whose turn comes after the close reads no git
            const head = await recordsHead(held);
            if (this.closed) return;
```

```iadd
verdict: fixed d2f33fde
answer: As the paste-ready fix gives it, with an `Error` in place of `ChainStop`, since no chain's stop is meant: `startHeadless` checks the close before it reads the head and again before it asks the adapter for a run, and the rejection handler changes the state of no session once the daemon has closed, which the close entered still working; `readRecordFile` checks the close between `recordsHead` and `blobAt`. The suite times each: `daemon.test.ts` runs the daemon's git through the stand-ins `watchedGit` and `heldGit` of `daemon-run.ts`, holds `gitFolderOf`'s `rev-parse` in one case and the head's `rev-parse` in another, closes the daemon, releases the git and reads that no `rev-parse --verify HEAD^{commit}` ran, that the adapter was never asked and that the session stays `working`; a third case holds `branchHead`'s `rev-parse` under a `readRecordFile` and reads that no `cat-file blob` ran. The case "stops a run that starts only after the daemon closed" now waits until the adapter was asked before it closes, so it keeps reading the started handler's stop. Each case was seen red at `91b30192` on its own guard's line, and each of the four `agentic mutate` runs, one for each guard, failed the cases; the state's guard was first a survivor, and `dc3aeba0` adds the assertion that kills it. `trail/phases/phase-1.md` *Decisions settled while building* states the rule as the code now holds it. A git already running at the close is not waited for, as before this work (`gaps.md` *Not verified*), and the same shape in `readBackRecords`, which stood before this work, is named in `gaps.md` *Not done*.
location: `apps/desktop/src/daemon/daemon.ts`, `apps/desktop/test/daemon.test.ts`, `agentory/threads/1795925778-a-stage-on-the-approval-line-opens-its-record/trail/phases/phase-1.md`
```

### 5. A refusal of a record the person has hidden is said in the status line

```iadd
severity: should
location: `apps/desktop/src/renderer/work-item-view.ts:1571-1576`, `apps/desktop/src/renderer/work-item-view.ts:1591-1594`, `apps/desktop/src/renderer/renderer.ts:2242`
evidence: read `apps/desktop/src/renderer/work-item-view.ts:1560-1599`, `apps/desktop/src/renderer/renderer.ts:2241-2244`, `apps/desktop/src/renderer/renderer.ts:2262-2304`
```

Why it matters: the window shows a daemon's refusal far from the line it belongs to, and after the person has closed that line. A press of "Hide the record" while a read waits deletes the read's request from `recordAsks` (`work-item-view.ts:1575`). So does `dropRecords`, when the sheet is asked for again at another key, a pane comes in front or the view is left (`:1560-1563`). A `recordFile` answer to such a request is ignored, as `renderer.ts:2242` says: "An answer to a line whose record was hidden since is let go". A refusal is not. `takeRecordFile` returns false for the forgotten request (`:1593`). The `error` arm then tries each other owner and ends in `tell(said)` (`renderer.ts:2303`). The status line then shows "The head `…` holds no file at `…` in the work item's directory." for a record the person no longer looks at.

```ts
// apps/desktop/src/renderer/work-item-view.ts, beside recordAsks
// Every request of a record's text the sheet sent and the daemon has not answered, kept when its line lets it go, so its answer or its refusal is let go and said nowhere else.
const recordSent = new Set<number>();

// showRecord, where each request is sent
      recordSent.add(requestId);

// takeRecordFile, at its start
  if (!recordSent.delete(requestId)) return false;
  const asked = recordAsks.get(requestId);
  if (asked === undefined) return true;
  recordAsks.delete(requestId);
```

`dropRecords` keeps clearing `recordAsks` alone, and leaves `recordSent` as it is.

```iadd
verdict: fixed 1d4a3090
answer: Fixed in other words than the paste-ready fix, which adds the module-level name `recordSent`, a unit no part of the frame holds (`skills/implement/fix-pass.md` *A fix that needs a unit the frame does not name waits for the fold*). `recordAsks` keeps a request its line let go as `null` until the daemon answers it: a press of "Hide the record" and `dropRecords` set the line's requests to `null` in place of deleting them, and `takeRecordFile` answers true for a `null` request and draws nothing, so the `error` arm returns before `tell`. The comments of the `recordFile` and `error` arms at `renderer.ts:2242` and `:2277` say so. The case in `inspection-sheet-view.test.ts` holds each read back from the daemon in the page, gives the refusal after a hide and after the view is left, and reads the status line; seen red at `91b30192` with the fix out (the hide's refusal stood in the status line), and each of the two `agentic mutate` runs, the hide's `set` back to `delete` and `dropRecords` back to `clear()`, failed on its own line. The refusal of a `readBackRecords` or `readLedger` the sheet let go reaches `tell` the same way through `takeBackRefusal`, which stood before this work; `gaps.md` *Not done* names it.
location: `apps/desktop/src/renderer/work-item-view.ts`, `apps/desktop/src/renderer/renderer.ts`, `apps/desktop/test/inspection-sheet-view.test.ts`
```

## Confirmations

What matched: the ledger's three fields and their writers. `Daemon#enter` writes `head`, `session` from `named?.id` and `given` (`daemon.ts:3308-3313`). `beginHeadless` reads `given` from the same `stageFor(workflow, role)` it reads the model from, and null where no workflow is loaded (`:3214-3227`). The gate's entry writes `head: owed.head`, the commit `recordGate` writes into the run's record, with `session: null` and `given: null` (`:5743`, `:5760`). `ledger.ts#entryOf` reads each as optional, and a value of another type makes the line no entry (`ledger.ts:55-86`). `chain-gate.test.ts` pins the gate's entry field by field. Read.

What matched: `worktrees.ts#blobAt` runs `git cat-file blob <commit>:<path>`, which refuses a folder, and `readRecordFile` reads through it at `recordsHead`'s commit. It refuses a path that is not a string, an empty path, an absolute path and a path with a `..` part, before it reads git (`daemon.ts:467-469`). The cut is `text.length > chars`, so a record of exactly the bound is not called cut. A path after `<commit>:` is taken by git as a path, and a symbolic link in the tree is read as its own blob, not followed. So a client's path cannot leave the work item's directory. Read.

What matched: `composeBack` draws each stage only the records name as an `outside` line, with no time, tokens, cost, session or thing given, in its group by `KIND_ORDER` (`inspection-sheet.ts:221-234`). `github.ts#backSection` drops every `outside` line from the body's table (`github.ts:558`), and `before` was never in the table. The sums still count the ledger's entries alone, and `inspection-sheet.test.ts` compares them with and without `left`. Read.

What matched: the second row's session sentence leaves out " under …" for a null account and ", on …" for a null model (`view.ts#stageFacts`). It leaves "Read" out on a round's own line. `view.test.ts` holds each of these cases, and `docs/design.md:461` and `docs/design.ko.md:461` say the same. Read.

What matched: "Show the record", "Hide the record" and "Reading the record." are drawn by `shared.ts#stageLine` as the row of `docs/design.md:461` gives them. The refusal stands in `.record-refused`, a record's path stands above its text where the line names several, and the cut sentence follows the text. This answers `gaps.md`'s row on the drawing no built-app case reaches. The sheet keeps the keyboard on a line's record button across its own drawings (`work-item-view.ts:1546-1551`). `dropRecords` in `showBack` lets the shown texts go when the sheet's key changes, as `docs/architecture.md`'s amended rule asks ("the window drops it with the sheet"). This answers `gaps.md`'s row on the mutant that survived there. Read.

What matched: the margin of the selected edge (`a2da1167`). `#back .stage.marked`, `#back .round.marked > .caption` and `#back .round.marked .finding` take `margin-left: calc(-1 * var(--space-3))` with `padding-left: var(--space-3)` (`index.html:490`). Enlarged crops of `register-dark-picked.png` show Register's 2px edge left of round 1's title, left of the finding's "1." and left of round 1's line, and the edge of the lit "Round 1" and "Round 2" left of their words. This answers `gaps.md`'s row on the finding's edge. Read (opened).

What matched: the pairs `themes.test.ts` adds as `PICKED_IN_THE_COLUMN` are `--hover` and `--selected` over `--ground-column`. The picked place and a lit mark are drawn on those grounds (`index.html:182-186`, `:237`). The words drawn there use `--ink`, `--ink-muted` and `--ink-strong` (the lapse's mark), and the place also draws a state's mark and the ring, and each of those has the pairs. A case that guards a floor can be shown red only by breaking a token, and that break fails pairs that stood before this work too. So the never-seen-red row of `gaps.md` stands as the build states it, and nothing goes untested. Read.

What matched: the screenshot scene's `picked` view. Each of the six `picked` shots (`register`, `desk` and `night-watch`, each dark and light) was opened. Each shows the proofer's place picked on the selected ground, both round parts marked and round 1 at the sheet's top. Each shows round 1's record under its own line in the fixed-width face with "Hide the record", and every agent's line saying "Session `<id>` under Work, on opus." with what it was given. "Round 1" and "Round 2" are lit in the right column. This matches `docs/design.md`'s paragraph on the scene and *Scope* item 11. Pixel samples taken with `sips` and Python show that the marked parts are on a ground of their own and that the fix pass's line and round 2's sentence are not. The dark shots are drawn dark. Read and executed.

What matched: the diff adds no step to `Daemon#changing`, and every step queued on it still goes through `queueChange`. `git diff 0ff7b99b 8e76d36f -- apps/desktop/src/daemon/daemon.ts` changes no line that names `changing` or `queueChange`. Executed.

What matched: `## Rule changes` against #129's frame. #129 rewrites the sentence of *State lives in three places* that this work's `from:` quotes a part of. Its `to:` keeps "when the stage started and ended on the daemon's clock, how it ended, and what the adapter reported it used." whole, in both editions. So each `from:` of this work still stands once after #129 is applied. No other unsettled design changes a sentence this work's operations quote: `grep -rn -F` on each `from:` text over `agentory/threads/*/frame/design.md`. Executed.

The new cases were read against their groups. `ledger.test.ts`'s new case reads lines that lack the three keys, and the extended case of every field's type reads wrong values and explicit nulls. `daemon.test.ts`'s cases of the workflow's `given`, of a session with no id and of the head after a wait each hold a fact no other case holds. `inspection-sheet.test.ts`'s three cases each hold one rule of *Scope* item 3. None repeats what its group already covers.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the typecheck and the broad gate at the target. The phase records label each `test:unit` and `test:app` run they name executed, and `gaps.md` names the broad gate as the answerer of the rest, which is honest. This round ran none of them, by contract rule 2 | `gaps.md` *Not verified*, rows of phases 1 and 3 | the orchestrator's broad gate, `node scripts/gate.mjs` |
| The `Seen red` and mutation results the three phase records give. This round read them as claims and did not run them again | `trail/phases/phase-1.md`, `phase-2.md`, `phase-3.md` | the orchestrator, where it judges a run worth it |
| `role-session.test.ts` on a real agent, which reads the entry a role session writes | `gaps.md` *Not verified*, phase 1 | the orchestrator, by `pnpm run role:run` |
| Whether the record's text, drawn whole up to 262,144 characters into one element of the sheet, keeps the window responsive for a frame of three records at the bound. No case draws a text near the bound | `apps/desktop/src/renderer/shared.ts#stageLine` | the orchestrator, by a measure in the built app where it judges one worth it |

## Probes

| Command | Result |
|---|---|
| `git grep -n -F "every place a press can reach" -- apps docs agentory/threads/1795925778-a-stage-on-the-approval-line-opens-its-record` at `8e76d36f` | three lines: `apps/desktop/src/renderer/view.ts:765`, `apps/desktop/test/view.test.ts:2421`, `frame/design.md:61` (finding 2) |
| `git grep -n -F "that has started is a button" -- apps docs agentory/threads/1795925778-a-stage-on-the-approval-line-opens-its-record` at `8e76d36f` | five lines: `index.html:179`, `docs/design.md:475`, `frame/design.md:64` and `:155`, `changelog.md:7` (finding 2) |
| `sips` crops of `register-dark-picked.png` and `register-light-picked.png`, and pixel samples of the `picked` shots read with Python from `sips` BMP copies, in the round's scratch folder | the marked caption, finding and round 1's line are on a ground apart from the page's; the fix pass's line, the columns' heads and round 2's sentence are on the page's ground; each dark shot's grounds are dark |
