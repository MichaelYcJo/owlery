# Phase 4: 1798364831-a-pane-says-how-it-ended

## What this phase found

**What each surface reads.** One reading says of a pane whether it is at work, `apps/desktop/src/shared/pane-at-work.ts#paneAtWork`. The tab's mark and words, "More tabs", the close's question and the key of the Changes and Files tabs read it in the window, and the line's state and the notices read it in either process. `apps/desktop/src/daemon/pane-agents.ts#PaneAgents.paneWorks` calls it for the count at the daemon's stop, the hold that keeps the Mac awake and each held act. What the dialogs say of a pane, `apps/desktop/src/renderer/view/pane.ts#agentLeft`, stands on it and adds the state: the close's sentence, and the note in the dialogs of an archive, a delete, a removal, the daemon's end and an update.

**Gap filled, read by the proofer: what a close decides by where the lists move under the press.** An answer of the daemon that comes while the button is held is drawn once it is let go, so the tab a person presses can say another thing than the lists. The close asks where either says that a pane is at work (`apps/desktop/src/renderer/tabs.ts#closePanes`). The dialog's sentence is written from the lists as they are then. Judged against S9, by which a pane at work is never closed unasked, and against `docs/architecture.md` *Screen framework: Electron*, by which a press does what the button said.

**Gap filled, read by the proofer: the open dialog follows the lists.** S9 gives the dialog's words at its opening. An agent can end while the dialog is open, and "Closing the pane ends that agent" is then false. `apps/desktop/src/renderer/tabs.ts#showClosing` writes the sentence again at each list, as the other dialogs that name what runs do, and where the work of every pane has ended it says so. It closes nothing by itself.

**Gap filled, read by the proofer: a mark that comes makes a tab wider.** The strip scrolled the tab in front whole into sight as its pane came in front, and the mark, a moment later, cut it at the edge. The case "keeps the pane's tab in front inside the panes' part of the strip" of `apps/desktop/test/pane-tabs.test.ts` failed on it. The tab in front now stays whole in sight where it stood so before a drawing (`apps/desktop/src/renderer/tab-strip.ts#frontStands`), and a person's own scroll away from it stays as it was. A name that made a tab wider did the same before. Judged against `docs/design.md` *Components and their states*, "A pane's tab", whose row says it.

**A limit of the lists that the words carry.** `SessionInfo.state` is `waiting` while an agent asks, also where the session's own turn runs beside it. The dialogs then name the agent alone. The close asks first all the same.

**Taken from the row `left to the build`: the words.** The note is "(an agent it started is still working)", the tab says "Claude Code, Working, Blue", and an ended pane's offer opens "The pane's process ended with work under way."

**A statement R5 did not list.** The comment of the message that resumes a pane in `apps/desktop/src/shared/protocol.ts` said that the pane prints that a turn was cut. It says the work now.

**The base brought #2127, which gives merged work whose chain does not run the row of its merge.** The row of a pane at work stands above the merge's, so an agent left at work in a finished pane holds the line of merged work, with no time, and the merge gives it once the agent has ended. The one "Finished" comes of the pane, as #2127 has it for a pane that works, and none comes where the pane's end cut the agent. The cases stand in the two groups that name #2074, in `apps/desktop/test/line-state.test.ts` and `apps/desktop/test/notices.test.ts`.

**The base then brought #2130, which draws what changed inside a submodule.** Nothing it adds reads a pane's state. Its two screenshot views stand beside this phase's two, each in its own place of the run, and `apps/desktop/test/screenshot-command.test.ts` counts the shots of both. Each work had raised that count to the same number, so the merge met no conflict there and the case failed until the two were added.

**The mark's place.** On the tab of a pane on the stage the mark takes the terminal's ink, since the state's own ink is dark in the light appearances and the tab's ground is dark in both. Its margins keep the label's words at their height as it comes and goes.

**The runs.** `<launcher>` is `node scripts/test-in-electron.mjs`, run in `apps/desktop`, `<out>` a folder of the phase's scratch directory, and `<clone>` a clone of the branch there, in which the breaks ran.

Each ran over the tree with both merges in it:

- `OWLERY_BACKGROUND=1 <launcher> $(cat <list>)` over the built-app files that press a tab, open a dialog or tell a pane an event, with those #2127 and #2130 brought: 37 files passed and 5 were skipped, since they start a real agent or an editor and run only when asked to; 366 cases passed and 11 were skipped. `apps/desktop/test/workflow-edit.test.ts` passed among them.
- `<launcher> $(cat <list>)` over the files of the other layers that name a unit this phase or either merge changed, with `apps/desktop/test/citations.test.ts` and `apps/desktop/test/file-sizes.test.ts`: 44 files passed, 971 cases. `apps/desktop/test/screenshot-command.test.ts` is among them.
- `OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_THEMES=all pnpm run screenshots`: every view was drawn in every theme and appearance. The views `pane-at-work`, `close-asks`, `resume` and `file-held` were opened, and stand in `screenshots/` in the first theme's two appearances. The path in them is the scene's own folder, which is the same on every machine.
- `pnpm run typecheck` and `node scripts/documents-check.mjs` passed.

**A departure from the *Verified by* cell,** as in the phases before: `node apps/desktop/scripts/tests-reading.mjs` prints every built-app file for the changed paths. The files that press a tab, open a dialog or tell a pane an event ran, and the rest is left to the broad gate.

**The case in the built app passed with what it waits for slowed by 2 seconds:** the stand-in agent slept 2 s at its start, and each event the case tells the daemon was sent 2 s late.

**Each new case was seen red by a break of what it holds.** The first call breaks `apps/desktop/src/renderer/view/pane.ts#closeAsks`, `#agentLeft`, `#paneOffer` and `#closeSays`:

```
agentic mutate src/renderer/view/pane.ts --timeout <s> --replace 'return paneAtWork(session);' 'return session.alive && session.state === "working";' --replace 'return paneAtWork(session) && session.state !== "working";' 'return paneAtWork(session);' --replace 'return paneAtWork(session) && session.state !== "working";' 'return session.state !== "working";' --replace 'offer.cut ? "The pane' 'false ? "The pane' --replace 'if (atWork.length === 0) return' 'if (false) return' --replace 'says: count === 1 ? "The pane is no longer' 'says: true ? "The pane is no longer' --replace 'atWork.filter(({ agent }) => !agent)' 'atWork.filter(() => true)' --replace 'atWork.filter(({ agent }) => agent)' 'atWork.filter(() => false)' --replace 'const that = agents.length > 1' 'const that = false' --replace 'sessions.length === 0 ? that' 'false ? that' --replace 'agents.length > 1 ? `Agents that' 'false ? `Agents that' --replace '${labels.slice(0, -1).join(", ")} and' '${labels.slice(0, -1).join(" and ")} and' --tests "<launcher> test/view-pane.test.ts --bail 1" --out <out>
agentic mutate: 12 mutants, 12 red, 0 SURVIVED, 0 with no verdict (17.9s)
```

The next break `apps/desktop/src/renderer/view/stage.ts#tabSays`, the items of "More tabs", the key of the Changes tab, the sentence of a change of account, the note's place in each dialog and the mark's colour on the terminal's ground. The one that survived cut down the tooltip of a close item in a tab's menu, whose words no case holds, as before this work (`gaps.md`):

```
agentic mutate src/renderer/view/stage.ts --timeout <s> --replace '...(atWork ? [stateHeading("working")] : []), ...(colour' '...(colour' --replace 'Where a session among them or an agent one started is working, a dialog asks first.", others)' '", others)' --tests "<launcher> test/view-stage.test.ts --bail 1" --out <out>
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (4.1s)
```

```
agentic mutate src/renderer/view/tab-strip.ts --timeout <s> --replace 'tab.colour, tab.atWork)' 'tab.colour, false)' --tests "<launcher> test/view-tab-strip.test.ts --bail 1" --out <out>
red: the cases failed against the mutation (exit 1) (2.6s)
```

```
agentic mutate src/renderer/view/diff.ts --timeout <s> --replace ', paneAtWork(session)]' ']' --tests "<launcher> test/view-diff.test.ts --bail 1" --out <out>
red: the cases failed against the mutation (exit 1) (2.9s)
```

```
agentic mutate src/renderer/view/accounts.ts --timeout <s> --replace ', and so is an agent the session started that still works.' '.' --tests "<launcher> test/view-accounts.test.ts --bail 1" --out <out>
red: the cases failed against the mutation (exit 1) (3.4s)
```

```
agentic mutate src/renderer/view/removal.ts --timeout <s> --replace 'return agentLeft(session) ? ' 'return false ? ' --replace 'says: `${label} in ${workItem.title}${note}`' 'says: `${label} in ${workItem.title}`' --replace 'running: [...panes.map(({ label, note }) => `${label}${note}`)' 'running: [...panes.map(({ label }) => `${label}`)' --replace 'panes.map(({ label, note }) => `${label} in ${workItem.title}${note}`)),' 'panes.map(({ label }) => `${label} in ${workItem.title}`)),' --replace '${tabLabel(session, [session], paneKinds)}${noted(session)}' '${tabLabel(session, [session], paneKinds)}' --tests "<launcher> test/view-removal.test.ts --bail 1" --out <out>
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (8.2s)
```

```
agentic mutate src/renderer/index.html --timeout <s> --replace '#tabs .tab.shown .label .state-icon { color: var(--terminal-ink); }' '' --tests "<launcher> test/themes.test.ts --bail 1" --out <out>
red: the cases failed against the mutation (exit 1) (2.5s)
```

These break what the two works make together, the line of merged work beside an agent and its one "Finished":

```
agentic mutate src/shared/line-state.ts --timeout <s> --replace 'if (pane && paneAtWork(pane)) return' 'if (pane && !ended && paneAtWork(pane)) return' --replace 'if (pane && paneAtWork(pane)) return' 'if (pane && (ended ? pane.state === "working" : paneAtWork(pane))) return' --tests "<launcher> test/line-state.test.ts --bail 1 -t '#2074'" --out <out>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (13.3s)
```

```
agentic mutate src/shared/notices.ts --timeout <s> --replace '["request", "stopped", "prerequisites", "usage", "framing"]' '["request", "stopped", "prerequisites", "usage", "framing", "pane"]' --replace '&& !paneAtWork(session) ? "finished"' '? "finished"' --replace '(!session.alive && previous.state === session.state)' 'false' --tests "<launcher> test/notices.test.ts --bail 1 -t '#2074'" --out <out>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (12.3s)
```

The last ones break the seams of the page in the built app: which lists a close asks by, the mark on the tab, the redraw of the open dialog, what "More tabs" is given, and the tab in front kept in sight:

```
agentic mutate src/renderer/tabs.ts --timeout <s> --replace '[...sessions, ...listedAs(ids)].some' '[...sessions].some' --replace '[...sessions, ...listedAs(ids)].some' '[...listedAs(ids)].some' --replace 'if (atWork) label.prepend(stateIcon("working"));' '' --tests "<launcher> test/pane-tabs.test.ts --bail 1 -t '#2076'" --out <out>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (209.8s)
```

```
agentic mutate src/renderer/renderer.ts --timeout <s> --replace ' if (closeDialog.open) showClosing();' '' --tests "<launcher> test/pane-tabs.test.ts --bail 1 -t '#2076'" --out <out>
red: the cases failed against the mutation (exit 1) (39.5s)
```

```
agentic mutate src/renderer/tab-strip.ts --timeout <s> --replace 'atWork: paneAtWork(session) })' 'atWork: false })' --tests "<launcher> test/pane-tabs.test.ts --bail 1 -t '#2076'" --out <out>
red: the cases failed against the mutation (exit 1) (51.7s)
```

```
agentic mutate src/renderer/tab-strip.ts --timeout <s> --replace '&& !setAnew && !stood) return;' '&& !setAnew) return;' --replace '&& !setAnew && !stood) return;' '&& false) return;' --tests "<launcher> test/pane-tabs.test.ts --bail 1 -t 'keeps the pane.s tab in front'" --out <out>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (218.2s)
```

**The search for the old facts.** The facts are the frame's R3 and R5 to R7 as this phase changed them, each searched at its end by the frame's command, and these:

```
git grep -n -i -E "reads? (its|the) source again|changesKey" -- docs apps/desktop
git grep -n -i -E "(before|asks) [^.]{0,40}close|ends (its|the) session" -- docs apps/desktop
git grep -n -i -E "tab('s)? (tooltip|carries|says|name to a screen)|working mark" -- docs apps/desktop
git grep -n -i -E "turn under way|session is working|turn was cut" -- docs apps/desktop
git grep -n -i "keeps the same tab" -- docs apps/desktop
```

- `docs/product.md` "whether a session is working, waiting for the person or finished" stands: it says what the app reads of a session, which still holds.
- `apps/desktop/src/daemon/main.ts` "no headless session is working" stands: a headless session has no pane and no agent to outlive it.
- `apps/desktop/src/renderer/view/accounts.ts` and `apps/desktop/src/shared/protocol.ts` "A turn under way is cut", on the change of a pane's account, stand: the first names the agent beside it, and the second is as R5 gives it.
- `apps/desktop/test/terminal-basics.test.ts` "asks before a pane whose session is working closes" stands: that sentence of the dialog did not change.
- Three texts of the screenshot run, in `apps/desktop/test/screenshots.ts`, `apps/desktop/test/screenshots-app.ts` and `apps/desktop/test/screenshots-views.ts`, said that the offer says the turn was cut. They say work now.

Cases that drive another program:

- `apps/desktop/test/pane-tabs.test.ts` "marks the tab of a pane beside whose finished session an agent it started works": each event the case tells the daemon stands on the pane's session listed as working, shown reached by the wait for the line's "Working" with its time; each press stands on the tab as drawn, shown reached by the waits for the line at work by the agent alone and for the dialog closed; each release stands on the page having read the lists that moved, shown reached by the wait for them in what the page noted, so the click comes after them; the count of the tabs stands on each close, shown reached by the wait for the tabs left
- `apps/desktop/test/pane-tabs.test.ts` "keeps the pane's tab in front inside the panes' part of the strip": the scroll back stands on the tab with its mark whole in sight, shown reached by the wait for both
- `apps/desktop/test/screenshots-pane-at-work.ts`: each event stands on the second pane's tab, shown reached by the wait for one tab more; the press of the close mark stands on both marks, shown reached by the wait for them
- none in `apps/desktop/test/view-pane.test.ts`, `apps/desktop/test/view-stage.test.ts`, `apps/desktop/test/view-tab-strip.test.ts`, `apps/desktop/test/view-accounts.test.ts`, `apps/desktop/test/view-diff.test.ts`, `apps/desktop/test/view-removal.test.ts`, `apps/desktop/test/themes.test.ts`, `apps/desktop/test/line-state.test.ts` and `apps/desktop/test/notices.test.ts`: they call the modules with values or read a file

The fix pass over round 1 (2026-12-28) settled which event sets, ends or leaves each wait of a pane. The pane shows the first agent's ask that stands, then the wait of a notification, then what the session's own events left (`apps/desktop/src/daemon/pane-state.ts#PaneState`).

| Event | The session's own wait | An agent's ask | The wait of a notification | Its case in `apps/desktop/test/pane-state.test.ts` |
|---|---|---|---|---|
| The session asks for a permission or an answer, or its turn ends on an API error | sets it | leaves it | ends it | "answers by its start no other wait of the session's", "keeps what the session's own events leave meanwhile" and "makes the pane wait at a notification no longer from each event of the session's own on" |
| Another event of the session's own, such as a call or a call's end | ends it, but a call's end after an interruption leaves it | leaves it | ends it | "keeps the session's own ask through its notification", "keeps what the session's own events leave meanwhile" and "makes the pane wait at a notification no longer from each event of the session's own on" |
| The session's turn ends | ends it | ends that of an agent the end does not list | ends it | "asks no longer once a turn's end does not list it" and "makes the pane wait at a notification no longer from each event of the session's own on" |
| The person's prompt, or a session that begins anew | ends it | ends each | ends it | "holds the pane no longer once the person interrupts the turn or gives the next prompt", "asks no longer once a turn's end does not list it" and "makes the pane wait at a notification no longer from each event of the session's own on" |
| A prompt the session gives itself on a report | ends it | leaves it | ends it | "holds the pane no longer once the person interrupts the turn or gives the next prompt" and "makes the pane wait at a notification no longer from each event of the session's own on" |
| The person interrupts the turn, which the log tells | sets it, as interrupted | ends each | ends it | "holds the pane no longer once the person interrupts the turn or gives the next prompt" and "makes the pane wait at a notification with no ask beside it" |
| An agent asks | leaves it | sets that agent's, and keeps the first of two of one agent | ends it | "leaves the pane waiting with what it asks" and "shows the question an agent asks with its choices" |
| An agent starts | ends it where the session asked to use `Agent`, `Task` or `Skill`, and otherwise leaves it | ends that agent's | ends it | "answers by its start the session's own ask" and "answers by its start no other wait of the session's" |
| An agent's call, a call's end or an agent's failure | leaves it | ends that agent's, and leaves another's | ends it | "leaves the state, its words and its time", "stands beside another that asks", and "makes the pane wait at its notification only until an agent's next event" |
| An agent that counts as at work ends | leaves it | ends that agent's | ends it | "leaves the pane waiting with what it asks" and "makes the pane wait at a notification with no ask beside it" |
| An agent that Claude Code runs for itself ends | leaves it | leaves it | leaves it | "makes the pane wait at a notification with no ask beside it" |
| A notification | leaves it | leaves it | sets it where the session does not wait, and keeps the first of two | "keeps the session's own ask through its notification", "leaves the pane waiting with what it asks" and "makes the pane wait at a notification with no ask beside it" |

Two asks of the session's own at once share its one wait, so the end of the first call ends it. That is as at the base, and outside this work.
