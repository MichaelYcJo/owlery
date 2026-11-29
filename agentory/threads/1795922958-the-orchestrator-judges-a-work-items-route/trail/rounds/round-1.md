# Review round 1: 1795922958-the-orchestrator-judges-a-work-items-route

```iadd
target: 7ce69c0a against origin/release/v0.3.0
```

The round read the branch against `5467eda3`, which `git merge-base HEAD origin/release/v0.3.0` printed at the target: #372's merge (#423) into the release branch. The branch's merge `b1a05297` took that base in before the build, so the diff holds this work item's commits alone. The round read whole, at `7ce69c0a`, `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `frame/keep-4.txt`, `gaps.md` and `trail/phases/phase-1.md` to `phase-4.md`. No `changelog.md`, `pr.md` or `pr.en.md` stands at the target, so none was read. No earlier round record stands, so no coordinate was carried from one. The frame's probe of `pr-check/lib/routing.py#parse` (`frame/design.md` *Grounding*) was carried as a coordinate: its case, `decision-record.test.ts` "is read alike by the pull request check ... with a `route` block", ran at the target (executed, *Probes*). No `agentory/parity.json` stands, so no legacy comparison applies.

`Daemon#judgeRoute`, *User scenarios* row 7, and the `route` block in the routing of a creation from an issue (*Scope* item 1's last sentence) wait for #50 by `frame/plan.md` *Judgments of the run* rows 2 and 4. The round judged what is built, and names those under `## Not judged`.

## Findings

### 1. A `route` block the reader refuses is named by nothing, and the memo points at a phase that has passed

```iadd
severity: must
location: `apps/desktop/src/daemon/decision-record.ts:171-174`, `apps/desktop/src/daemon/inspection-state.ts:122`, `apps/desktop/src/daemon/daemon.ts:926`, `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/gaps.md:22`
evidence: read `frame/design.md:43`, `decision-record.ts:159-178`, `inspection-state.ts:116-131`, `daemon.ts:905-927`, `gaps.md:22`, `trail/phases/phase-4.md`, `frame/plan.md:72-75`; executed `git grep -n "routeBlocks\|leftOf\|ROUTE_BLOCK" -- apps/desktop/src`, which prints no reader outside `decision-record.ts` and `chain.ts`
```

Why it matters: *Scope* item 2 states "A block that does not read is named by the daemon as a record it cannot read, as `decisions.md`'s are, and owes no judgment." Claimed: `gaps.md:22` says the naming "waits for the phase that gives the daemon's view the route (*Scope* item 12)". Found: phase 4 built *Scope* item 12 (`trail/phases/phase-4.md` item 1), and nothing names the block. `decision-record.ts:174` gives `left` null for a refused block, `inspection-state.ts:122` then sends no `left`, and the view reads the rows' route as the person's (`view.ts#routeFact`). The `unread` list the window shows holds only `decisions.md`'s refusals (`daemon.ts:926`). No row of `frame/plan.md` *Judgments of the run* defers the naming. So a person who left the route, and whose block a hand edit broke, sees "Whole Owl Chain" with no word that the orchestrator's judgment will never come. The failure is in the safe direction, since the whole Owl Chain runs. The frame's item is still not built, and the closing memo now points at a phase that passed without it.

The fix builds the naming. The reader gives the route block's refusals, and the daemon lists them beside the record's:

```ts
// decision-record.ts: a reader beside routeRows, from the routeBlocks walk it already makes.
/** Why the routing's `route` blocks are not read, each at its 1-based line: each refused block that opens with `route:`, and a second block, which leaves the route to nobody. */
export function routeUnread(text: string): { line: number; why: string }[] {
  const got = read(text, [ROUTE_BLOCK]);
  const lines = gfmLines(text);
  const refused = got.refusals.filter(({ block }) => block !== null && ((lines[block] ?? "") === ROUTE_BLOCK.opener || (lines[block] ?? "").startsWith(`${ROUTE_BLOCK.opener} `)));
  const twice = got.blocks.slice(1).map((block) => ({ line: block.line, why: "a block above opens with `route:` too: a routing holds one, so neither is read" }));
  return [...refused.map(({ line, why }) => ({ line, why })), ...twice].sort((a, b) => a.line - b.line);
}

// daemon.ts, where the record's `unread` is built (line 926): the routing's refusals stand beside the record's, each naming its file.
//   const routing = repositoryFileText(join(directory, ROUTING_FILE));   // NAME IN TREE: decision-record.ts#ROUTING_FILE
//   unread: [...record.refusals, ...record.notices, ...(routing === null ? [] : routeUnread(routing).map(({ line, why }) => ({ line, why: `routing.md: ${why}` })))]
```

The same commit marks `gaps.md:22` with the commit that builds it, pins the sentence in `decision-record.test.ts` beside the case of row 2 and in `daemon-inbox.test.ts` for the window's `unread`, and shows each red as contract rule 15 asks. Where the orchestrator judges instead that the naming waits, the fix is a row of `frame/plan.md` *Judgments of the run* that defers it with its home, and `gaps.md:22` rewritten to name that home in place of phase 4.

```iadd
verdict: fixed 89a6ccb6
answer: Built *Scope* item 2's naming as the paste-ready fix gives it: `decision-record.ts#routeUnread` gives each refused `route` block with the reader's reason and a second block that leaves the route to nobody, and `Daemon#routeUnreadOf` sends them in the work item's `unread` after the record's refusals, each opening `routing.md: `; `protocol.ts#Unread` and `WorkItem.unread` say so. Cases: `decision-record.test.ts` "names each `route` block it does not read ...", red before the fix on `routeUnread is not a function`, and `daemon-inbox.test.ts` "sends a `route` block of the routing that the reader refuses as unread, naming `routing.md` ...", red on a timeout whose inbox held the record's refusal alone; the mutants that drop the second-block arm, count a refused block of another kind, and leave the routing out of `unread` are each red at those cases. `gaps.md`'s item that named the naming as waiting left *Not done* in `b13bc1b5`, since `89a6ccb6` builds it.
location: `apps/desktop/src/daemon/decision-record.ts`, `apps/desktop/src/daemon/daemon.ts`, `apps/desktop/src/shared/protocol.ts`, `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/gaps.md`
```

### 2. In a pane, a judgment made with nothing built says the chain waits for the build, and the next `owed` hands round 1 or the broad gate on the records alone

```iadd
severity: should
location: `apps/desktop/role-bundle/skills/inspection/SKILL.md:41`, `apps/desktop/src/daemon/chain-command.ts:463`, `apps/desktop/src/daemon/chain.ts:541-555`, `apps/desktop/test/chain-command.test.ts`
evidence: read `chain.ts:539-555`, `daemon.ts:3911-3916`, `chain-command.ts:376-395`, `chain-command.ts:451-468`, `SKILL.md:41`; executed `git grep -n -F "asks for the build's first step"` and `git grep -n -F "goes on once the work is built"`
```

Why it matters: the daemon's chain rests where the judgment was made with nothing built (`daemon.ts:3914`). The chain command does not. `route` prints `says` from `routeJudgedSays(route, false)`, "The chain goes on once the work is built." (`chain-command.ts:463`). The next `owed` asks `stepOwed`, which, past the route arm, owes round 1 for a judged whole Owl Chain (`chain.ts:544`) and the broad gate for a judged inspection alone (`chain.ts:555`), with nothing built. The skill row tells the session "where it is false, the next `owed` asks for the build's first step" (`SKILL.md:41`); `owed` has no such step, and prints `round` or `gate`. A session that follows the row then runs a round or the gate and an inspection on a branch of records alone, against the invariant "No review without a build". The path is reachable today: `start` refuses only a branch with no commit after its base, and a branch whose first commits are its records, as this work item's own branch was at `346e62c7`, passes it. The judged inspection-alone case also reaches finding 5's sentence.

The search for the row's words printed `SKILL.md:41` alone. The search for "goes on once the work is built" printed `chain.ts:1277-1279`, the daemon's case at `chain-judgments.test.ts:690-693` and `chain.test.ts:785-788`, which are right for the daemon, and `frame/design.md:150` and `trail/phases/phase-2.md:8`, which name the daemon. A search on words is a sample (contract rules 12 and 19). The fix tells the session to build first, which matches the daemon's rest, and pins it:

```md
| `route` | The person left the work item's route to the orchestrator, and its judgment is owed on the branch as it stands. Start the orchestrator's subagent as *A role is a subagent of the bundle* says, write its answer, unchanged, to a file outside the worktree, and run `route <file>`. The command writes the route judged into `routing.md` and commits it. `built` says whether the branch holds a build yet. Where it is false, build the work and commit it before you run `owed` again: the command does not wait for the build, and would hand round 1 or the broad gate on the records alone. |
```

A case in `apps/desktop/test/chain-command.test.ts` holds the path: a branch whose one commit after its base is the routing, `owed` prints `route` with `built` false, `route` records the judgment, and the next `owed` prints what the row now says it prints. Where the orchestrator prefers the command to refuse instead, `stepHere` prints a step of its own for a judged route with nothing built, and the row names that step.

```iadd
verdict: fixed abd04a46
answer: Chose the second way: `route` and `SKILL.md:41` say what `owed` gives. *Scope* item 3 gives the order a step `route` and otherwise what the judged rows owe, with no step that waits for a build, and *Scope* item 6 rests the daemon's chain with `routeJudgedSays`; a pane's `owed` reads the same order, so it hands round 1 or the gate, and the skill row now tells the session to build and commit before it runs `owed` again, as the paste-ready fix words it. `route` already prints `says`, "The chain goes on once the work is built." Cases: `role-bundle.test.ts` pins the row, red before the fix; `chain-command.test.ts` "records a judgment of the whole Owl Chain made with nothing built ... does not wait for the build" pins that the next `owed` prints round 1 on a branch of records alone, and was red with the order made to owe `route` again there.
location: `apps/desktop/role-bundle/skills/inspection/SKILL.md`, `apps/desktop/test/chain-command.test.ts`, `apps/desktop/test/role-bundle.test.ts`
```

### 3. A judgment the prompt told that nothing is built can be recorded as read on the built head, and is then never made again

```iadd
severity: should
location: `apps/desktop/src/daemon/chain.ts:694-695`, `apps/desktop/src/daemon/stage-records.ts:173-175`, `apps/desktop/src/daemon/stage-records.ts:207`
evidence: read `chain.ts:690-696`, `chain.ts:1086-1101`, `worktrees.ts:1534-1537`, `worktrees.ts:1598-1616`, `stage-records.ts:173-211`, `chain.ts:541`
```

Why it matters: *Scope* item 3 and `docs/architecture.md:325` state that "a judgment that skips the review rounds stands on the built diff". Two readers of "built" disagree. `Standing.built` reads the paths of the commits the head holds and the base does not (`chain.ts:695`, `git log --name-only <base>..<head>`), and reads a base that names no commit as built. The prompt reads `git diff <base.reads>...<head>` (`worktrees.ts#changedOutside`), and where that gives no path it says "Nothing is built yet" and holds no diff (`chain.ts:1088`). `recordRouteJudgment` writes `read:` from `owed.built`, the first reader (`stage-records.ts:207`). So where a commit changed a path outside the directory and a later one set it back, or where `Standing.base` names no commit while `base.reads` does, the orchestrator is told nothing is built, may choose the inspection alone on the issue's words, and the block records `read: <head>`. The second arm of `stepOwed` asks `read === null` (`chain.ts:541`), so that judgment is never made again when the real build lands. Phase 1 item 8 chose the commits' paths so that the re-judgment errs toward judging again, which holds for the arm; the write takes the same flag and errs the other way.

The fix writes `read:` from what the prompt read. `routeStage` gives that with the prompt, and the writer takes it:

```ts
// stage-records.ts
export async function routeStage(place: Place, standing: Standing, base: ChainBase, history: readonly string[] | null): Promise<{ prompt: StagePrompt; built: boolean }> {
  const changed = await changedOutside(place.worktree, base.reads, standing.head, standing.directory);
  return { prompt: routePrompt({ /* as now */ }), built: changed.paths.length > 0 };
}

// recordRouteJudgment takes `built` from the prompt's reading, and writes `read:` only where the prompt held a diff:
//   text = judgedRoutingText(stood, judged, built ? head : null, dayOf(now));
// The daemon's runRoute passes the `built` routeStage gave. The chain command's `route` calls routeStage again at the same head, since its prompt was made by an earlier `owed`.
```

A case in `apps/desktop/test/chain-judgments.test.ts` holds it: a branch with a commit outside the directory and a second that sets it back, judged the inspection alone, records `read: nothing built`, and the order owes `route` again after a real build.

```iadd
verdict: fixed 60eae8f4
answer: Fixed by one reading of the build rather than by writing `read:` from the prompt's paths: writing `read:` from the diff alone, with `Standing.built` left on the commits, would leave the arm of `stepOwed` owing `route` again at once on a branch whose commits set each other back, and the daemon's chain would judge in a loop. `Standing.built` now reads the head's tree against the commit it last shared with the base (`worktrees.ts#pathsSinceFork`), as the prompt's `changedOutside` does, and `routePrompt` takes the order's reading as `built`: where the order reads a build whose paths the diff gave none of, as against a base that names no commit, the prompt says "The branch holds a build, and Owlery read no path it changed outside the work item's directory against `<base>`: read its commits.", never that nothing is built, so `read:` never records a head the prompt called unbuilt. Cases: `chain-judgments.test.ts` "reads a branch whose commits outside the directory set each other back as holding no build ...", red on `built: true` before the fix, and `chain.test.ts`'s prompt case, red before the fix and with the new sentence's arm removed. The orchestrator folds (e7d949c3) *Scope* item 3's sentence on `built` in `frame/design.md`.
location: `apps/desktop/src/daemon/chain.ts`, `apps/desktop/src/daemon/worktrees.ts`, `apps/desktop/src/daemon/stage-records.ts`
```

### 4. The recorder's guard against a person's edit runs before the worktree's turn, so an edit that lands while the commit waits is written over

```iadd
severity: should
location: `apps/desktop/src/daemon/stage-records.ts:198-211`
evidence: read `stage-records.ts:68-110`, `stage-records.ts:194-211`, `daemon.ts:4117-4127`
```

Why it matters: *Scope* item 5 states that the judgment refuses where the worktree's `routing.md` differs from the head's, "so a person's uncommitted edit of the route is never written over". The comparison runs at `stage-records.ts:204`, before `commitRecords` waits for the worktree's turn (`inTurn`, `stage-records.ts:91`). The daemon passes its queue of the worktree's commits (`daemon.ts:4125`), so the write can run after a wait, and `writeRecordFile` then writes the judged text, made from the head's routing, over whatever stands. An edit saved in that wait is lost, and the commit holds the judgment instead. The window is the turn's wait, so the reach is small; the frame's sentence is a "never", and the check costs nothing where the write already runs. `recordRound` checks its head outside the turn in the same way (`stage-records.ts:245`); this finding asks only for the new unit.

The fix compares again inside the turn, where `commitRecords` turns a throw of `write` into a `ChainStop` with its message and commits nothing (`stage-records.ts:93-98`):

```ts
  const stood = (await fileAt(worktree, head, relative(worktree, file))) ?? "";
  if (repositoryFileText(file) !== stood) throw new ChainStop(`${relative(worktree, file)} holds a change no commit holds, so the orchestrator's judgment is not written over it`);
  let text: string;
  try {
    text = judgedRoutingText(stood, judged, owed.built ? head : null, dayOf(now));
  } catch (error) {
    throw new ChainStop(error instanceof Error ? error.message : String(error));
  }
  // Read again in the worktree's turn: an edit saved, or committed, while the commit waited for its turn is neither written over nor committed with the judgment.
  const write = (): void => {
    if (repositoryFileText(file) !== stood) throw new Error(`${relative(worktree, file)} holds a change no commit holds, so the orchestrator's judgment is not written over it`);
    writeRecordFile(worktree, file, text);
  };
  await commitRecords(place, [file], ROUTE_SUBJECT, { write, refused }, inTurn);
```

Precondition: none beyond the current code's; `repositoryFileText` reads the file synchronously, as `write` requires. A commit of the person's edit while the commit waited also leaves the worktree's file unlike `stood`, so the same line refuses it.

```iadd
verdict: fixed 65edac60
answer: Applied the paste-ready fix: `recordRouteJudgment`'s `write` reads `routing.md` again in the worktree's turn and throws where it differs from the head's, which `commitRecords` turns into a `ChainStop` with nothing committed. Case: `chain-judgments.test.ts` "is refused, with the routing as the person left it, ...", which now saves an edit inside the turn it passes; red before the fix with "promise resolved undefined instead of rejecting", and red with the re-read removed.
location: `apps/desktop/src/daemon/stage-records.ts`
```

### 5. The sentence of the step `route` says the orchestrator has not judged the route where it has, for the judgment of the inspection alone made before the build

```iadd
severity: should
location: `apps/desktop/src/daemon/chain.ts:185`, `apps/desktop/role-bundle/skills/inspection/SKILL.md:41`, `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/frame/design.md:149`, `apps/desktop/test/inspection-state.test.ts:144-146`
evidence: read `chain.ts:185`, `chain.ts:541`, `inspection-state.ts:37-42`, `trail/phases/phase-1.md:16`; executed `git grep -n -F "has not judged"`
```

Why it matters: the step has two arms (`chain.ts:541`): no judgment, and a judgment of the inspection alone made with nothing built on a branch that now holds a build. `ROUTE_OWED_SAYS`, "The route was left to the orchestrator, and it has not judged it on this branch yet.", is false for the second. A person reads it as the reason a cleared inspection lapsed (`inspection-state.ts:40`), and finding 2's path reaches it in a pane: an inspection cleared on the records alone, then a build. Phase 1 item 10 names the sentence as one that "reads loosely" and keeps it because `frame/design.md` *The words* gives it. The sentence is a fact a person reads, so the frame's row is changed with it.

The search printed `chain.ts:185`, `SKILL.md:41`, `frame/design.md:149`, the case at `inspection-state.test.ts:144-146`, and the phase records `phase-1.md:16` and `phase-4.md:7`, which state their phase and stay. A search on words is a sample. Finding 2's snippet already rewrites `SKILL.md:41`. The rest:

```ts
/** The sentence of a work item whose records owe the step `route`: none of the orchestrator's judgment stands, or the one that stands chose the inspection alone before the branch held a build. */
export const ROUTE_OWED_SAYS = "The route was left to the orchestrator, and its judgment is owed on the branch as it stands.";
```

`frame/design.md:149` takes the same words, and the case at `inspection-state.test.ts:144` pins them, with its name's "says that the orchestrator has not judged the route" reworded to "says that the orchestrator's judgment of the route is owed".

```iadd
verdict: fixed abd04a46
answer: `ROUTE_OWED_SAYS` reads "The route was left to the orchestrator, and its judgment is owed on the branch as it stands.", true for both arms of the step; `SKILL.md:41` opens with the same words, and the case at `inspection-state.test.ts:144` pins them under its reworded name, red before the fix. The orchestrator folds (e7d949c3) `frame/design.md:149`. `git grep -n -F 'has not judged'` after the fix prints `frame/design.md:149`, the orchestrator's to fold, and this record's evidence lines, which state the round.
location: `apps/desktop/src/daemon/chain.ts`, `apps/desktop/role-bundle/skills/inspection/SKILL.md`, `apps/desktop/test/inspection-state.test.ts`
```

### 6. The frame and the closing memo state four things the target contradicts

```iadd
severity: should
location: `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/frame/design.md:83-84`, `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/frame/plan.md:51`, `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/gaps.md:16`
evidence: executed `git grep -n "routeJudgmentOf\|routePrompt(" -- apps/desktop/test`, `git grep -n -F "chain-judgments.test.ts" -- agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route`, `wc -l frame/keep-4.txt`, `git show --stat 7ce69c0a`; read `frame/plan.md:72`
```

Why it matters: each sentence states where a case or a file stands now, and an agent that opens it to verify the work is sent to the wrong place.

- `frame/design.md:83` and `:84` give *User scenarios* rows 4 and 5 as verified in `apps/desktop/test/chain-judgments.test.ts`. The cases of `routeJudgmentOf`, `routePrompt` and `routeHistory` stand in `chain.test.ts:635-644`, `:718-756` and the group "a judgment" (`trail/phases/phase-1.md` item 3, phase 2's mutants). `frame/plan.md:72` records that departure and says "each fold states what HEAD does", and the fold left both rows.
- `frame/plan.md:51` says "The four lines of `frame/keep-4.txt`". The file holds three at the target (`wc -l`), since phase 1 removed the line of 1795860148 (`trail/phases/phase-1.md:20`), and `frame/design.md` *Kept lines* says three.
- `gaps.md:16` says the screenshots "no commit or pull request holds". `7ce69c0a` commits four of them under `screenshots/`. The row is ended by marking it closed, not by taking it out.

The search of `chain-judgments.test.ts` in the records printed `design.md:83-85`, `plan.md:40-41`, `gaps.md:7` and `:9` and the phase records. Row 6 at `design.md:85`, the plan's cells and the memo's rows name runs and cases that do stand in that file. The fix:

```md
frame/design.md:83, the last cell: `apps/desktop/test/chain.test.ts`, calls, in the group "the orchestrator's answer"
frame/design.md:84, the last cell: `apps/desktop/test/chain.test.ts`, calls, in the groups "a judgment's prompt" and "a judgment"
frame/plan.md:51: ... (executed). The three lines of `frame/keep-4.txt` are the kept kind of `frame/design.md` *Kept lines*. ...
gaps.md:16, the first cell: Phase 4: the screenshots the pull request carries. The run of `67ace525` wrote them to the crafter's scratch, `<scratch>/phase-4/shots/`. closed: `7ce69c0a` commits the four shots of Night watch under `screenshots/`
```

```iadd
verdict: fixed b13bc1b5
answer: Closed `gaps.md:16`, the row of the screenshots, by the word `closed` and `7ce69c0a`, which commits them. The orchestrator folds (e7d949c3) `frame/design.md:83-84` and `frame/plan.md:51`. The read of the range: `agentic range agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route --from 7ce69c0a --out <scratch>/fix-1/range.txt` printed `agentic range: 7ce69c0af805de363b74381a5ff47f826b1bb02f..b13bc1b5a77774488bae0bda5640dbba9657c23d`, `wrote: <scratch>/fix-1/range.txt, 8764 lines` and `not printed: .../changelog.md, absent`. The pass read the lines its commits added and removed, not the 8764 lines whole, and searched them with `git diff 7ce69c0a HEAD -- apps | grep '^+' | grep -i -E '\b(two|three|four|every|none|only|always|never)\b'`, a sample that printed no statement the tree contradicts; `git grep -n -F "asks for the build's first step"` prints only this record.
location: `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/gaps.md`
```

## Confirmations

What matched: a judged route cannot give a merge the person did not choose (read). The judgment rewrites `Review` and `Inspection` alone (`decision-record.ts:424`) and leaves `Destination` and `Merge` as the person's answer wrote them (`chain.ts#routingText`, `DESTINATIONS`). `mergeOwed` owes no merge unless the person chose it in the form, `StoredWorkItem.route.destination` (`chain.ts:281`, `daemon.ts:5024`), whatever the routing says. It also owes none without an inspection cleared at the pull request's head and the check `inspection` concluded `SUCCESS` (`chain.ts:292-296`). The judgment always writes `Inspection` `the inspector` and the order owes `route` before the gate and the inspection, so no judged route skips the inspection. Where the person chose "Leave it to the orchestrator" with "Merge into ..." (offered at `view.ts:3611`), a judgment of the inspection alone merges with no review round after a cleared inspection. That is the route the person left to the orchestrator, merged as the person chose; the base the merge goes into stays the stored one (`chain.ts:282-283`).

What matched: the step `route` comes after `parked` and before every other step, and its second arm owes the judgment again only for an inspection alone read on nothing built and a branch that now holds a build (`chain.ts:539-546`), executed by `inspection-state.test.ts`, `chain.test.ts`'s cases of the step as the phases record them, and `chain-judgments.test.ts`, which passed at the target (*Probes*).

What matched: the answer's reader refuses `review`, `direct` and every name but `whole` and `inspection`, and a refused answer writes nothing (`chain.ts#routeJudgmentOf`; `chain-command.test.ts`, whose `route` case asserts the head did not move), executed.

What matched: the grounds' line cannot add a row to the routing. A row is read only on a live line that opens with `|` (`decision-record.ts:123-141`), the block's lines open with their keys, and `oneLine` takes out line breaks (read).

What matched: phase 4's search, run from the top at the target, printed nothing (executed). The docs' twins state the same change in `docs/architecture.ko.md`, `docs/iadd.ko.md` and `docs/design.ko.md` (read).

What matched: no other work item of the release changes a section this work writes (`grep -n -F` of *A work item's route*, *Code runs the order, the orchestrator judges*, *The record blocks* and *Components and their states* over the other frames, executed): #372's frame states `nothing`, and the other two frames change other sections.

What matched: the view's shot `screenshots/night-watch-dark-view.png` shows the fact "Route" after "Base" and before "Worktree", with the words `docs/design.md`'s new row states (opened).

The case of `routeHistory`'s rounds counted from every kind survived its mutant (`trail/phases/phase-2.md:17`); it pins nothing beyond the cases beside it, which is no finding here since the ledger the daemon writes gives the same count either way.

## Not judged

| What | Location | Who answers |
|---|---|---|
| `frame/questions.md` Q1, the measurement of *Done when* 5 on a real login, stands `open`, though `frame/plan.md:53` orders it before the first review round | `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/frame/questions.md:16` | the orchestrator |
| `Daemon#judgeRoute`, *User scenarios* row 7, the block in a creation's routing from an issue, and the swap of `issueRecordPath` to `ISSUE_FILE`: not built, waiting for #50 by `frame/plan.md` *Judgments of the run* rows 2 and 4 | `apps/desktop/src/daemon/chain.ts#issueRecordPath` | a later round, after #50's merge |
| Whether the two dialog shots belong to the pull request: they show the form with "Review only" chosen, so the hint this work changed under "Leave it to the orchestrator" stands in none of them | `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/screenshots/night-watch-light-dialog.png` | the orchestrator |
| The suite, the typecheck and the broad gate, `unverified`; the built-app files `role-bundle.test.ts` and `screenshots.test.ts` were not run in this round | `agentory/config.json` | the orchestrator, at the broad gate |

## Probes

| Command | Result |
|---|---|
| `test-in-electron.mjs test/decision-record.test.ts test/record-blocks.test.ts test/inspection-state.test.ts`, in `apps/desktop` at the target | 3 files, 125 cases passed, exit 0 |
| `test-in-electron.mjs test/chain-judgments.test.ts` | 1 file, 29 cases passed, exit 0 |
| `test-in-electron.mjs test/chain-command.test.ts test/view.test.ts test/ledger.test.ts` | 3 files, 679 cases passed, exit 0 |
| phase 4's search of `frame/plan.md:47-49`, from the repository's top | no line printed, exit 0 |
