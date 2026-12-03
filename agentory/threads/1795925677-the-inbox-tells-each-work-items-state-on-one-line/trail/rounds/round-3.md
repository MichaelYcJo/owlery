# Review round 3: 1795925677-the-inbox-tells-each-work-items-state-on-one-line

```iadd
target: 20f879c6 against origin/release/v0.3.3
```

The round reads what follows round 2's target, `24da5fe8..20f879c6`. That range holds round 2's record (`0cb3c43d`), phase 3 (`d140545c`, `744b1948`, its record `a21dd3b4`), phase 4 (`7669a389`, its record `c31b73ab`) and the framer's fold `20f879c6`. The range holds no merge of the base, and `origin/release/v0.3.3` is an ancestor of the target. Round 2 left no finding, so no close is answered here. The round reads phases 3 and 4 against the frame as folded at the target.

Carried from rounds 1 and 2, not established again: where the rule stands (`apps/desktop/src/shared/line-state.ts`), that the daemon fills `state` in `daemon-clients.ts`, what the look's reader keeps and refuses (`apps/desktop/src/daemon/last-look.ts`), and the window's reading of a sent state through `lineStateOf`. Phases 3 and 4 changed none of those files. The look's trimming in `last-look.ts#lookOf` was opened again, since finding 1 stands on it. Every verdict below is this round's own.

## Findings

### 1. Just after the daemon starts, the summary drops the state the look kept and lists work items of a request, or whose pane runs a stage, as changed when nothing changed

```iadd
severity: must
kind: decision changed
location: `apps/desktop/src/renderer/view/summary.ts:130-140`, `apps/desktop/test/view-summary.test.ts:442`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round3_look.test.ts` from `apps/desktop` (see `## Probes`); read `apps/desktop/src/renderer/view/summary.ts:113`, `:130-145`, `:188`, `apps/desktop/src/daemon/last-look.ts:189-216`, `apps/desktop/src/daemon/daemon-work-items.ts:554-563`, `apps/desktop/src/shared/line-state.ts:136-163`, `agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/frame/plan.md:28`
```

Why it matters: the `chosen` row of `frame/plan.md` *Alternatives considered* on H2 (`plan.md:28`) fixes the summary's comparison. Every later look compares what the daemon sent at the look with what it sends now. The row rejects "today's reading of the look's trimmed copy", which "misses its request, its taken commit and its route". `stateThen` (`summary.ts:130-133`) does that reading whenever the present work item carries no `inspection`. It drops the state the look kept (`ruleOnly`) and runs the rule over the look's copy. The daemon sends a work item with no `inspection`, `took` or `reviewed` until it has read the branch after it starts (`daemon-work-items.ts:554`, `:558`). `ready` carries such work items at that moment, and `changedSet` (`summary.ts:188`) fixes the summary's list from them for the whole load.

The look's copy keeps no `request` and no `paneStage` (`last-look.ts:189-216`). The rule reads `request` for rows 2, 3 and 10 and `paneStage` for row 9 (`line-state.ts:142-153`). `stateNow` (`:136-139`) runs the rule over the present work item, which carries both. So the two sides read different inputs, and a work item that did not change is listed. The probe shows it. A look recorded through the look's own `LastLook.record` and a work item waiting on another work item's batch question (row 3) keeps `waiting`, `request` on both sides. With the present branch reading absent, `changedSet` lists that work item. With the reading present, it lists none. The same asymmetry can hide a change, such as a line kept as `waiting`, `request` whose pane now works, where the rule over the copy reads the look's pane as working too. Two lists enumerate the class by taking it apart: the fields the rule reads, and the fields `lookOf` keeps. The rule reads `request`, `paneStage`, `took`, `reviewed` and `inspection` beyond what the copy holds. The copy drops `request`, `paneStage`, `took` and `reviewed`.

Phase 2's code (`24da5fe8`) compared the look's kept state with the sent one in this path, so these work items were not listed (read in the diff `24da5fe8..20f879c6`). That comparison had its own defect: the daemon's state composed with no reading cannot give `cleared` or `lapsed`, so a cleared work item read as changed. Phase 3 fixed that by reading both sides through the rule. Claimed in `trail/phases/phase-3.md`: "This keeps the earlier protection: an inspection that only one side read changes no state." Found: the protection holds, but the look's side is the trimmed copy, which the `chosen` row rules out.

No case covers this path. The H2 cases (`view-summary.test.ts:442-466`) give both sides an `inspection`, and their look is not trimmed as `lookOf` trims it.

The fix below replaces how `stateThen` and `stateNow` decide. The replaced lines handle three inputs:
- Both sides carry an `inspection`. The look's side reads the kept state, or the rule over the copy where an earlier build kept none, and the present side reads the line's state. The fix keeps this.
- The look carries no `inspection`, from a build before the look kept it. Both sides go through the rule, and the look's side borrows the present inspection. The fix keeps this.
- The present carries no `inspection`. Both sides go through the rule, and the present side borrows the look's inspection. The fix changes this. The look's side keeps its kept state. The present side still borrows the look's inspection, so an inspection that only one side read changes no state. The two rows that only the branch's reading gives, 5 and 19, stand as the look kept them.

The fix pass owes one case in `apps/desktop/test/view-summary.test.ts` *the summary against the look's state (H2)*. Its look holds a copy with no `request`, as `lookOf` writes it, with the state kept as `waiting`, `request`. Its present work item carries the request and the same state, and no `inspection`. It expects no change. It goes red against the target, as the probe did.

```ts
// apps/desktop/src/renderer/view/summary.ts
/**
 * A work item's state as the look holds it, which a change compares with the
 * present one: the state the look kept (H2), and the rule's over the look's
 * copy where it kept none, as a look an earlier build wrote. Where the look
 * carries no `inspection`, as one written before the look kept the inspection
 * reading, the rule reads both sides, this one with the present inspection,
 * so an inspection that only one side read changes no state (`stateNow`).
 */
function stateThen(look: Look, before: WorkItem, workItem: WorkItem, paneKinds: readonly PaneKindInfo[]): LineIs | null {
  if (before.inspection === undefined) return inboxLine(ruleOnly({ ...before, inspection: workItem.inspection }), look.sessions, paneKinds, look.workItems).state;
  return inboxLine(before, look.sessions, paneKinds, look.workItems).state;
}

/**
 * A work item's present state, as a change compares it with the look's
 * (`stateThen`): the line's. Where the look carries no `inspection`, the
 * rule's with the other side's. Where the present work item carries none, as
 * one the daemon has read no branch for since it started, the rule's over the
 * present work item with the look's inspection, so its request and its pane's
 * stage are read as the look's kept state read them. Rows 5 and 19 read only
 * the branch's reading, `took` and `reviewed`, which such a work item does not
 * carry: a state the look kept from row 5 stands, since rows 1 to 4 before it
 * wait as it does, and one kept from row 19 stands where the rule finds no
 * row, since only row 20, which finishes as it does, and row 21 come after it.
 */
function stateNow(before: WorkItem, workItem: WorkItem, line: InboxLine, workItems: readonly WorkItem[], sessions: readonly SessionInfo[], paneKinds: readonly PaneKindInfo[]): LineIs | null {
  if (before.inspection === undefined) return inboxLine(ruleOnly({ ...workItem, inspection: workItem.inspection ?? before.inspection }), sessions, paneKinds, workItems).state;
  if (workItem.inspection !== undefined) return line.state;
  const now = inboxLine(ruleOnly({ ...workItem, inspection: before.inspection }), sessions, paneKinds, workItems).state;
  if (before.state?.why === "took") return "waiting";
  if (before.state?.why === "reviewed" && now === null) return "finished";
  return now;
}
```

`changeOf`'s docstring (`summary.ts:95-97`) states the replaced reading in its sentence "Where one side carries no `inspection`, both are read through the rule, that side with the other side's inspection". The fix pass rewrites that sentence with the two functions. `changelog.md`'s sentence "Whether a work item changed compares the state the look kept with the present one" holds once the fix lands, and owes no change.

```iadd
verdict: fixed a893c7f8
answer: `stateThen` and `stateNow` in `apps/desktop/src/renderer/view/summary.ts` take the record's fix as written, after reading it against H2 and the `chosen` row of `frame/plan.md` on the look, and `changeOf`'s docstring now states the two readings. The look's side keeps its kept state where the present work item carries no `inspection`, and the present side runs the rule borrowing the look's inspection; a state kept from row 5 stands, and one kept from row 19 stands where the rule finds no row. Of the three inputs the replaced lines handled, both sides carrying an `inspection` is kept and held by the existing case "lists a work item whose state moved since the look" (scenario 13), and a look carrying none is kept and held by "reads a side that carries no inspection with the other side's inspection"; the present carrying none is the defect, changed. The cases are two new ones in `apps/desktop/test/view-summary.test.ts` *the summary against the look's state (H2)*, under "just after the daemon starts": the look's copies trimmed as `lookOf` writes them (no `request`, `paneStage`, `took` or `reviewed`) with kept states `waiting`, `batch` / `waiting`, `request` and `working`, `pane-stage`, against present work items with no `inspection` that give them again, expect no change, and went red against the code before the fix (the request's two work items listed); the rows-5-and-19 case passes there, as the old reading lost both sides alike, and is red against the mutants that take out each of those two lines. `agentic mutate` over the fix: the `took` line, the `reviewed` line, the look's side read through the rule again where the present carries no inspection, and the present side's borrowed inspection dropped, 4 mutants, all red; none survived. `changelog.md`'s sentence "Whether a work item changed compares the state the look kept with the present one" holds now and is unchanged. Runs at `a893c7f8`: the files `node apps/desktop/scripts/tests-reading.mjs` prints for the two paths (`citations`, `file-sizes`, `view-line`, `view-summary`) passed, 136 tests; `test/decisions-and-questions.test.ts`, the built-app file that opens the summary on a recorded look, passed alone, 4 tests; `pnpm run typecheck` exited 0.
```

### 2. `gaps.md` `## Not done` says "nothing", so `agentic pr-body` composes a body without a link to any of the 28 committed shots

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/gaps.md:11`
evidence: read `docs/design.md:547`, `agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/gaps.md:9-11`; executed `ls agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots | wc -l` (28), `git grep -n "raw=true" -- agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line` (nothing)
```

Why it matters: `docs/design.md` *A pull request that changes the window carries its screenshots* (`:547`) requires the pull request's body to hold one link for every file under the work item's `screenshots/`, written as `![what it shows](../blob/<commit>/<path>?raw=true)`. It says that `agentic pr-body` copies those links from the work item's `gaps.md` *Not done*. The pull request's check refuses a body that lacks one (`apps/desktop/src/daemon/shot-links.ts`, `apps/desktop/test/pr-check-shots.test.ts`). Phase 4 committed 28 shots at `7669a389`, and `## Not done` still reads "nothing" (`gaps.md:11`). The orchestrator acting on the section composes a body that the check refuses. That is the miss the same section records for release 0.3.0 (#412, #423, #511, #518) and that #537's inspection withheld on. The commit `7669a389` holds each file as the target holds it (executed, `git diff --stat 7669a389..20f879c6` on the folder printed nothing).

```markdown
## Not done

The shots of the summary, the inbox and its narrowed sidebar in each theme's dark and light appearances, and of the views of the cleared, the lapsed, the reviewed, the direct and the judged-direct work items in Night watch's two (`trail/phases/phase-4.md`).

- ![desk-dark-inbox](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/desk-dark-inbox.png?raw=true)
- ![desk-dark-narrowed](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/desk-dark-narrowed.png?raw=true)
- ![desk-dark-summary](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/desk-dark-summary.png?raw=true)
- ![desk-light-inbox](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/desk-light-inbox.png?raw=true)
- ![desk-light-narrowed](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/desk-light-narrowed.png?raw=true)
- ![desk-light-summary](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/desk-light-summary.png?raw=true)
- ![night-watch-dark-direct](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/night-watch-dark-direct.png?raw=true)
- ![night-watch-dark-finished](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/night-watch-dark-finished.png?raw=true)
- ![night-watch-dark-inbox](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/night-watch-dark-inbox.png?raw=true)
- ![night-watch-dark-judged-direct](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/night-watch-dark-judged-direct.png?raw=true)
- ![night-watch-dark-lapsed](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/night-watch-dark-lapsed.png?raw=true)
- ![night-watch-dark-narrowed](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/night-watch-dark-narrowed.png?raw=true)
- ![night-watch-dark-reviewed](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/night-watch-dark-reviewed.png?raw=true)
- ![night-watch-dark-summary](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/night-watch-dark-summary.png?raw=true)
- ![night-watch-light-direct](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/night-watch-light-direct.png?raw=true)
- ![night-watch-light-finished](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/night-watch-light-finished.png?raw=true)
- ![night-watch-light-inbox](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/night-watch-light-inbox.png?raw=true)
- ![night-watch-light-judged-direct](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/night-watch-light-judged-direct.png?raw=true)
- ![night-watch-light-lapsed](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/night-watch-light-lapsed.png?raw=true)
- ![night-watch-light-narrowed](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/night-watch-light-narrowed.png?raw=true)
- ![night-watch-light-reviewed](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/night-watch-light-reviewed.png?raw=true)
- ![night-watch-light-summary](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/night-watch-light-summary.png?raw=true)
- ![register-dark-inbox](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/register-dark-inbox.png?raw=true)
- ![register-dark-narrowed](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/register-dark-narrowed.png?raw=true)
- ![register-dark-summary](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/register-dark-summary.png?raw=true)
- ![register-light-inbox](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/register-light-inbox.png?raw=true)
- ![register-light-narrowed](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/register-light-narrowed.png?raw=true)
- ![register-light-summary](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/register-light-summary.png?raw=true)
```

A shot taken again after this moves each of its links to the commit that holds the new file.

```iadd
verdict: fixed a935ac4b
answer: `gaps.md` `## Not done` holds the record's sentence and one link for each of the 28 files under `screenshots/`, `![<file's name>](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/<path>?raw=true)`, the form `docs/design.md` *A pull request that changes the window carries its screenshots* gives, at the commit that holds each file as HEAD holds it. Re-running the finding's commands: `ls …/screenshots | wc -l` prints 28, and `git grep -c "raw=true" -- agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line` prints `gaps.md:28`, beside this record's own copy of the links; `agentic unverified .` still reads this memo, 1 open · 0 closed. A shot taken again moves its link to the commit that holds the new file.
```

### 3. Scenario 14 promises a summary sentence that counts all six states and the sidebar's places in `narrowed`, and the shots hold neither

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/frame/design.md:95`, `agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/frame/design.md:65`, `agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/frame/plan.md:76`
evidence: executed `git grep -n -e "counting all six" -e "counts every one of the six" -e "all six counted" -e "sidebar's places in" -- agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/frame`; read the shots `night-watch-light-summary.png`, `night-watch-dark-narrowed.png`, `desk-light-narrowed.png`, `night-watch-dark-inbox.png`, `register-dark-inbox.png` under the work item's `screenshots/`, and `apps/desktop/src/renderer/view/summary.ts:206`, `:218-224`
```

Why it matters: scenario 14 (`design.md:95`) is the row the inspector reads the shots against. It promises "the summary's sentence counting all six states" and "the sidebar's places in `narrowed`". *Scope* item 6 has the summary count five states, Cleared, Inspection lapsed, Needs you, Working and Finished, with a line asleep left out of the count (`summary.ts`, `SUMMARY_COUNTS`). The summary's shot shows that: "1 cleared, 1 inspection lapsed, 2 need you, 1 working, 3 finished", with the three asleep lines each saying "Asleep.". The view `narrowed` is a search that matches no work item, so its sidebar lists none and draws no inspection's place in any theme. The places stand in the inbox's shot of every theme. Read as written, the row has the inspector withhold on two promises the build was never asked to keep, or pass them unread. *Scope* item 10 (`design.md:65`, "the summary's shot counts every one of the six") and the fold's row of *Judgments of the run* (`plan.md:76`, "the summary shot all six counted") say the same of the summary. The command found those four statements. It is a sample, since a statement in other words escapes it. The fix covers each statement it printed.

```markdown
<!-- frame/design.md, scenario 14 -->
| 14. Screenshots in every theme | `OWLERY_SCREENSHOT_THEMES=all pnpm run screenshots` shows the groups above the inbox's fold in H3's order with the sidebar's places beside them, the summary's sentence counting the five states *Scope* item 6 counts with each asleep line saying "Asleep.", and the state's heading in each view *Scope* item 10 names; each shot is read against the rows `## Rule changes` writes | the run, from `apps/desktop`; read at review |

<!-- frame/design.md, Scope item 10, the sentence on the shots -->
The inbox's shot shows the groups that stand above the list's fold, with "Asleep" below it, and the sidebar's places; the summary's shot names every one of the six, its sentence counting five and each asleep line saying "Asleep."; the groups' order and the asleep lines are held by the logic cases of the lists and by the summary's shot, so the inbox's view gains no scroll and the scene no change.

<!-- frame/plan.md, Judgments of the run, the fold's row: replace "the summary shot all six counted" with -->
the summary shot all six named
```

```iadd
verdict: fixed f63b0777
answer: The framer's fold rewrote each statement the evidence command printed, in the words the finding proposes. `frame/design.md` scenario 14 now promises the groups above the inbox's fold with the sidebar's places beside them, and the summary's sentence counting the five states *Scope* item 6 counts with each asleep line saying "Asleep."; it no longer says `narrowed` shows the places. *Scope* item 10 now says the inbox's shot holds the sidebar's places of the cleared and the lapsed work item, and that the summary's shot names all six while its sentence counts five. The phase 4 fold's row of `frame/plan.md` *Judgments of the run* reads "the summary shot all six named", at the orchestrator's word. After `f63b0777` the evidence command, `git grep -n -e "counting all six" -e "counts every one of the six" -e "all six counted" -e "sidebar's places in" -- agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/frame`, prints nothing and exits 1 (executed). A wider search in other words, `git grep -n -i -e "all six" -e narrowed` over the same folder, printed only the corrected row and *Scope* item 10's list of the views shot, which names `narrowed` as a view committed and promises nothing of it; that search is a sample, as the finding says. No code, case or `## Rule changes` text changed: no `to` states what a shot shows.
```

## Confirmations

What matched: the summary counts each changed work item once, as *Scope* item 6 and scenario 12 state. `summarySentence` (`apps/desktop/src/renderer/view/summary.ts:218-224`) counts a change by `inspectionSince` where it stands and otherwise by the line's state. It counts in the order of `SUMMARY_COUNTS`, Cleared, Inspection lapsed, Needs you, Working, Finished, in the inbox's words through `line.ts#stateCounted`. The interim "1 cleared, 1 cleared" that round 2 left to this phase is gone. The new case at `test/view-summary.test.ts:345-348` fails against `24da5fe8`'s `inspectionsCounted` followed by `inboxSummary`, which would print "1 cleared, 1 inspection lapsed, 1 needs you, 1 cleared" (read). The case at `:450-456` reads scenario 12 through `changesSince` and the first control (executed).

What matched: a change's sentence names each of the six states, and a line asleep says "Asleep." (`summary.ts:104`, read and executed). The first control opens the first line that waits on an answer, and otherwise the first that waits or whose inspection lapsed (`summary.ts#summaryControls`), as phase 2 left it (read).

What matched: the comparison of the look's state holds for a look that kept a state with both sides read, and for a later build's look. Where both sides carry an `inspection`, `stateThen` reads the kept state and `stateNow` the line's. The case at `test/view-summary.test.ts:458-465` goes red where the look's side is read through the rule, since its `pane-stage` state has no `paneStage` in the copy (read). A look from a later build that holds an `is` or a `why` this build does not name is no look (`last-look.ts#isLineState`, carried from round 1). A later build's look that holds only known values is compared like this build's. A look an earlier build wrote holds no `state`, and its side is read through the rule over the trimmed copy. That is the `chosen` row's "that side is read through the rule, as today", and it costs one summary after the upgrade, which the row accepts. Finding 1 is the case where the look kept a state and the present work item carries no reading.

What matched: Shift+J and Shift+K move between the inbox's states as *Scope* item 7 and scenario 11 state, read and executed. `inboxKey` (`apps/desktop/src/renderer/view/lists.ts:256-266`) reads Shift apart from the other modifiers. J and K with Shift give `nextGroup` and `previousGroup`, and every other key with Shift is refused, Enter among them. A key with Shift and another modifier is refused. `moveGroup` (`:237-242`) moves to the first line of the next or the previous group from any line and stays at either end. `list.ts:217-218` keeps the inbox's groups as drawn, pinned lines first in their group. The history and the archived screen are one group (`list.ts:223`). On the summary, `renderer.ts:231-235` acts on Enter alone, so Shift+J there does nothing. The keys' hint is in the inbox alone (`lists.ts:209-211`) and shows in every inbox shot. The built-app case at `test/notification-click.test.ts:169-188` starts from the second line of a two-line group, so a move by line and a move by state part. Phase 3 reports that case red where `onKey` reads no Shift. This round read it and did not run it.

What matched: the committed shots cover what the change redraws, judged against `docs/design.md:539`. The inbox's shot of each theme shows the six groups' sentence, five groups above the fold, the state marks, the sidebar's inspection places of the cleared and the lapsed work item, and the keys' hint. Night watch dark and Register dark were opened: Register draws the filled square of a wait on the lapsed line and the checked box on the cleared one. The summary's shot shows the new sentence and the "Asleep." lines. `night-watch-dark-lapsed` shows the state's heading at the view's head and the sidebar's places. The 33 views not committed draw the sidebar as the inbox's shot of each theme draws it, and no other part of them changed. A shot of each would show a reviewer nothing the inbox's shot does not. The `left to the build` row on the views beyond *Scope* item 10 gives phase 4 this choice. Two parts are not shown, and both are recorded. `narrowed` shows no sidebar item (finding 3). The history screen's cleared lines are covered by logic cases and are out by the fold (#711).

What matched: the screenshot run's inbox wait reads "Cleared" on the finished work item's line (`apps/desktop/test/screenshots-views.ts:139`). That line's inspection is cleared and its pull request's checks passed, so H1 gives row 17 before row 18. The wait read the composition phase 2 removed, so the run stopped there, as `trail/phases/phase-4.md` says (read).

What matched: `changelog.md` says what the work did for a person and for a later client: the rule and its five values, the field and the look, the six groups and their marks, the bell, the history, the summary's count, the keys and the shots. Nothing in it contradicts the target except the sentence finding 1 names, which holds once that fix lands (read).

New tests against their group: `moveGroup`'s first case moves through six one-line groups, the facts of scenario 11. Its second case adds groups of two lines, the empty list and no selection, which the first does not cover. The `inboxKey` cases with Shift cover what no earlier case of that function does. Of the two scenario 12 cases, the one under `summarySentence` holds the count's order, and the one under *the summary against the look's state (H2)* holds the path through `changesSince` and `summaryControls`. None is a `should`.

No file the change grew stands past the 800-line guide. The largest changed source file is `apps/desktop/src/renderer/renderer.ts`, at 738 lines, and the largest changed test is `apps/desktop/test/view-lists.test.ts`, at 606 (executed, `wc -l`). `agentory/config.json` holds no `File length` key.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The typecheck, the full suite and `test:app` at the target. Phase 3 labels them executed at `744b1948`, and phase 4 the typecheck at `7669a389`. This round ran none of them (contract rule 2) | `apps/desktop` | the orchestrator, at its broad run |
| The built-app cases of `test/notification-click.test.ts` (Shift+J and Shift+K) and `test/decisions-and-questions.test.ts` (the summary's sentence on a recorded look), and the screenshot run. These were read and their shots opened, not run | `apps/desktop/test` | the orchestrator, at its runs on the real path |
| Done when 4 and 6 with a real Claude Code pane | `gaps.md` `## Not verified` | the orchestrator, by its run on the real path |
| Q1 of `frame/questions.md`, six states against the issue's four, stands open with its default | `frame/questions.md` | the owner |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round3_look.test.ts`, from `apps/desktop`, a probe that records a look through `LastLook.record` of two work items of one request, one with an open batch question and one whose question is answered, and compares the present work items with and without a branch reading | 2 tests, 1 failed, exit 1. With both sides read, `changesSince` gives no change. With the present `inspection` absent, `changedSet(...).ids` gives `[2]`, the work item kept and sent as `waiting`, `request`. The probe file was removed after the run |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/view-summary.test.ts test/last-look.test.ts test/view-lists.test.ts test/view-line.test.ts`, from `apps/desktop` | 4 files, 201 tests passed, exit 0 |
| `git log --oneline --merges 24da5fe8..20f879c6`; `git merge-base --is-ancestor origin/release/v0.3.3 HEAD` | no merge in the range; the base is an ancestor of the target |
| `git diff --stat 7669a389..20f879c6 -- agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots` | nothing: `7669a389` holds each shot as the target does |
