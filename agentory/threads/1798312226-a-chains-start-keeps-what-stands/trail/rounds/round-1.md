# Review round 1: 1798312226-a-chains-start-keeps-what-stands

```aicd
target: 31f6b9780404e532331e07f23313d71e66672365 against release/next
```

## Findings

### 1. Every held act but the start says that a session is working, beside a pane that the window shows as finished

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/comment-send.ts:29`, `apps/desktop/src/daemon/word-tries.ts:105`, `apps/desktop/src/daemon/cut-stage-files.ts:216`, `apps/desktop/src/daemon/decision-carry.ts:35`, `apps/desktop/src/shared/protocol-work-item.ts:401`, `agentory/threads/1798312226-a-chains-start-keeps-what-stands/changelog.md:19`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_says.test.ts` and `git grep -n -E "session of the work item (is working|works)|SESSION_WORKS" -- apps/desktop/src apps/desktop/test`
```

Why it matters: `apps/desktop/src/daemon/daemon-work-items.ts:762` now answers that a work item works while an agent of a pane's session has not ended. The start got a sentence of its own, which names the agent and says that closing the pane ends it. Each other act that asks the same question kept its old words. While the pane reads finished, a person who presses "Send comments" reads "A session of the work item is working. Send the comments once it has finished." The session has finished, by the same window, and nothing on the screen says what to wait for. The same words stand at the controls that stage, commit and save a file (`WorkItem.handHeld`), at an answer or a changed route that waits for its commit, and at a merge that Owlery first has to record something for. Before this work these acts went through in that state, so the wrong sentence is new there. `changelog.md` names the send and the commits of answers and routes, and does not say that staging, committing and saving a file in the work item's view are held back too.

The chosen row of `frame/plan.md` that gives the start alone a sentence of its own does not ask for a wrong sentence at the others. One wording that is true in both cases needs no new value. The search for the statements was `git grep -n -E "session of the work item (is working|works)|SESSION_WORKS" -- apps/desktop/src`. It is a sample of the wordings. The cases that hold the old text are the ones the same search prints under `apps/desktop/test`. `apps/desktop/src/daemon/chain/says.ts:415`, the line of a chain that waits, is #2076's and is left out here.

```ts
// apps/desktop/src/daemon/comment-send.ts
/** The sentence a send is refused with while a session of the work item, or an agent that a pane's session started, works. */
export const SESSION_WORKS = "A session of the work item, or an agent it started, is working. Send the comments once that has ended.";

// apps/desktop/src/daemon/word-tries.ts, in `owedWaits`
if (runs.works) return { waits: "session", why: "a session of the work item, or an agent it started, is working" };

// apps/desktop/src/daemon/cut-stage-files.ts, in `beforeMerge`
this.uses.workItems.works(item.id) ? "a session of the work item, or an agent it started, works"

// apps/desktop/src/daemon/decision-carry.ts, in `WORD_OWED_SAYS`
"... Owlery commits the word itself, once no session of the work item and no agent it started is working and its commit is not refused. ..."

// apps/desktop/src/shared/protocol-work-item.ts:401 and :403 quote the `why` above and follow it.

// changelog.md, the bullet that opens "A running chain waits for such an agent", its last sentence:
"Sending comments is refused while the agent works, and so are staging, committing and saving a file in the work item's view. Owlery commits your answers and a changed route once it has ended."
```

```aicd
verdict: fixed 85430e86e
answer: Every sentence that a read of `WorkItemsSubject.works` produces now names a session of the work item, or an agent it started: the refused send, the held hand acts and the waiting word and route, the merge that waits, the carry, and the line of a chain that waits (`chain/says.ts#paneWorksSays`). The round left that last line to #2076, but the body of #2076 does not name it, and it told the person to wait for a pane that reads finished. The comments, the protocol's documentation, the policy documents in both editions, the changelog and the pinned cases that state this hold follow; ac6737e4a and d81b8b987 finish the cases. The round's `git grep` still prints `comment-send.ts:63`, `daemon-line-comments.ts:67`, `daemon-route.ts:95`, `daemon-word.ts:132` and `word-tries.ts:37`, which name the agent in the same sentence, the uses of the constant, and titles and comments of cases that set a session at work and no agent. The start's own sentence (`chain-start-refusal.ts:193`) stands, since a start beside an agent is refused before it. The last item of `trail/phases/phase-3.md` that quotes the chain's line and says a refused act names a session was true at its commit and is not now. Seen red: 7 pinned cases fail over the source of 31f6b9780. The sentence `SESSION_WORKS` is read by its constant alone, as before. Cases that drive another program: `apps/desktop/test/daemon-pane-agents.test.ts` "is let go in the event of the agent's own end": the read of `handHeld` at line 93 stands on the turn's end, shown reached by the wait at line 91; the start at line 98 stands on the agent's end, delivered in the case's own process at line 95, shown reached by the wait at line 97; none in the other test files, where the text of a sentence changed and no act or wait did
location: `apps/desktop/src/daemon/chain-turn.ts`, `apps/desktop/src/daemon/chain/says.ts`, `apps/desktop/src/daemon/daemon-chain-run.ts`, `apps/desktop/src/daemon/daemon-clients.ts`, `apps/desktop/src/daemon/daemon-line-comments.ts`, `apps/desktop/src/daemon/daemon-route.ts`, `apps/desktop/src/daemon/daemon-wait-word.ts`, `apps/desktop/src/daemon/daemon-word.ts`, `apps/desktop/src/daemon/daemon-work-items.ts`, `apps/desktop/src/daemon/daemon.ts`, `apps/desktop/src/daemon/route-change.ts`, `apps/desktop/src/daemon/wait-word.ts`, `apps/desktop/src/daemon/word-commit.ts`, `apps/desktop/src/renderer/view/decisions.ts`, `apps/desktop/src/shared/protocol-chain.ts`, `apps/desktop/src/shared/protocol.ts`, `docs/architecture.ko.md`, `docs/architecture.md`, `docs/product.ko.md`, `docs/product.md`, `docs/roadmap.ko.md`, `docs/roadmap.md`, `apps/desktop/test/chain-store.test.ts`, `apps/desktop/test/cut-stage-files.test.ts`, `apps/desktop/test/daemon-hand-git-pane.test.ts`, `apps/desktop/test/daemon-hand-save.test.ts`, `apps/desktop/test/daemon-pane-agents.test.ts`, `apps/desktop/test/daemon-record-reads-pane.test.ts`, `apps/desktop/test/daemon-route-commit-panes.test.ts`, `apps/desktop/test/daemon-route-work-item-panes.test.ts`, `apps/desktop/test/daemon-word-cases.ts`, `apps/desktop/test/file-edit.test.ts`, `apps/desktop/test/hand-git-act.test.ts`, `apps/desktop/test/route-change.test.ts`, `apps/desktop/test/screenshots-edit.ts`, `apps/desktop/test/unsaved-edit-kept.test.ts`, `apps/desktop/test/view-decisions.test.ts`, `apps/desktop/test/view-file-edit.test.ts`, `apps/desktop/test/wait-word.test.ts`, `apps/desktop/test/word-taken.test.ts`, `apps/desktop/test/word-tries.test.ts`
```

### 2. No case fails where an agent in one work item's pane holds back the start of every other work item

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-work-items.ts:758`, `apps/desktop/test/daemon-pane-agents.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_item.test.ts` and `node scripts/test-in-electron.mjs test/test_tmp_pair.test.ts`
```

Why it matters: `paneAgentWorks` counts the agents of the asked work item's panes alone, by `info.workItemId === workItemId`. With that condition taken out, all 16 cases of `apps/desktop/test/daemon-pane-agents.test.ts` and `apps/desktop/test/chain-handover-pane.test.ts` passed, since each starts its pane on the one work item it asks for. A later change that loses the condition would have one background agent refuse the start of each work item on the machine, by a sentence that names a pane the other work item does not have. The code at the target is right. The case below passed at the target and failed on that break, at its last line. It takes the imports the file has.

```ts
// apps/desktop/test/daemon-pane-agents.test.ts, beside `builtWork` and in the file's one `describe`
/** Two work items of one repository, each with its one commit and no records. */
const pairWork = world(() => stageWorld("built", ["Cleared work", "Other work"]));

it("is refused for the pane's own work item alone, and taken for another (A1 of #2050)", async () => {
  const { c, d, workItems } = await standing(cleanups, ["Cleared work", "Other work"], { world: pairWork, roleAdapter: roles({ proofer: clean }), commandFor: () => ({ command: "/bin/sh", args: ["-c", "read line; exit 0"], env: {} }) });
  const [a, b] = workItems as [(typeof workItems)[0], (typeof workItems)[0]];
  c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 70, workItemId: a.id });
  const pane = (await c.message("started", (m) => m.requestId === 70)).session.id;
  tellPane(d, pane, [{ hook_event_name: "SubagentStart", agent_id: "a1" }, { hook_event_name: "Stop", background_tasks: [{ id: "a1", type: "subagent", status: "running" }] }]);
  expect(await c.startChain(a.id)).toBe(paneAgentWorksSays(a.id));
  expect(await c.startChain(b.id)).toBe("done");
});
```

```aicd
verdict: fixed 0ad33aa36
answer: The case of the round stands in `apps/desktop/test/daemon-pane-agents.test.ts` as "is refused for the pane's own work item alone, and taken for another". With `info.workItemId === workItemId &&` taken out of `paneAgentWorks` it fails at its last line, where the other work item's start gets the agent's sentence, and the file's other 8 cases pass. Cases that drive another program: `apps/desktop/test/daemon-pane-agents.test.ts` "is refused for the pane's own work item alone": the starts at lines 107 and 108 stand on the events delivered in the case's own process at line 106, after the pane's start, shown reached by the wait at line 105
```

## Confirmations

What matched: whether the change does what the issues ask. For #2054, a start over a loose `inspection.md` and over each of the other five kinds of record is refused by the press, by the daemon's own start and by `start` and `owed` of the chain command (`apps/desktop/src/daemon/chain-start-refusal.ts`, `apps/desktop/src/daemon/chain-command-setup.ts`, `apps/desktop/src/daemon/chain-command-stages.ts`), and the offer and the start both read the head's verdict (`apps/desktop/src/daemon/inspection-state.ts:134`). For #2055, a whole chain was run in a pane on seven odd names beside `main`, and each gave the same steps, the same verdict and the same answer of the pull request check. For #2050, the recording was replayed through the module, whole, with each event lost and with each two neighbours swapped.

What matched: whether a record of a person's or of a pane's session can still be lost, or a start be refused with no way on. `loose-records.ts#ownLeft` was read against each stage that writes a record. A settlement and a weighing of a round that carry the costs of #2106 were run, cut after the close was written: the round's record is Owlery's own and the start is taken. What a settlement puts into `decisions.md` is no record that the start reads as loose. Each refusal names the file and says to commit it or take it back, and either lets the start go on.

What matched: whether a hold on the start can last for good. In the replay the hold outlived its agent only where the end of a turn was the event that was lost, after an agent that was stopped, and the next turn's end lifted it. A lost `SubagentStop` or `SubagentStart` changed nothing after the next turn's end. The end of the pane's process, a cleared session, another conversation and an interruption lift it as well (`apps/desktop/src/daemon/pane-agents.ts:26`, `apps/desktop/src/daemon/daemon-panes.ts:684`), and no daemon keeps a hold of the one before it. A hold can end early in one order: a `SubagentStop` that a person's own hook blocks, after which the agent goes on. The list at the next turn's end brings it back.

What matched: whether the work reads the right base when it meets #1744's branch. `git merge-tree` of the two heads gives a tree with no conflict, and that branch reads the base's commit from the standing, which is the odd branch's where that branch stands. This was read and not run.

What matched: whether what the window offers and what the start decides cost a person more than a sentence. The offer decides by the head's verdict as the daemon last read it, by the chain's state and by the pull request. The start then reads the agents of the panes, the loose records and the head's records anew. Where the two part, over a loose record or beside an agent, the press is refused before anything is written or started, and the sentence names what to do. The chain's turn asks again whether an agent works before its first stage.

What matched: whether the tests protect the change, but for finding 2. The phase records name a red break for each seam between the new modules and their callers, and those claims were read. Three seams none of them names were broken here, in `daemon-panes.ts` and `daemon-work-items.ts`. One is finding 2. The other two broke no case and change nothing a person meets: the set told after the pane's state and not before it, which parts the two only inside one event, and an event taken from a kind of pane that registers no hook.

What matched: whether a pane's `owed` that refuses a record its own subagent edited leaves a way on. A subagent's close block written into the round's record was run: `owed` names the file and says to commit it or take it back, `fix-pass` names the line that differs, and once the edit was taken back both went on. A `fix-pass` whose commit a hook refused left the record as committed, so `owed` was not refused after it and the same `fix-pass` recorded the closes. The session loses its edit only by its own take-back, and before this work `owed` wrote over the edit and said so in the crafter's prompt alone. So the refusal is right.

Cases that drive another program:

- `apps/desktop/test/daemon-loose-records.test.ts` "refuses a person's press over an uncommitted `withheld` verdict": the read of the offer at line 52 stands on a pass that read the worktree after the verdict was written, shown reached by the wait at line 51 for the frame written after it; the press at line 60 stands on the daemon's read of the commit, shown reached by the wait at line 58; the read at line 62 stands on the chain's end, shown reached by the wait at line 61
- `apps/desktop/test/daemon-loose-records.test.ts` "refuses the start the daemon makes by itself after a change of the route": the edit at line 73 stands on the round's commit, shown reached by the wait at line 72; the reads at lines 76 to 78 stand on the refused start, shown reached by the wait at line 75
- `apps/desktop/test/daemon-loose-records.test.ts` "refuses the start over the verdict of an inspection that was cut": the read at line 90 stands on the chain's end, shown reached by the wait at line 89
- `apps/desktop/test/daemon-pane-agents.test.ts` "is refused once the session's turn ended": the presses at lines 69, 73 and 78 and the reads of the hold at lines 74 and 77 stand on the events delivered in the case's own process, shown reached by the waits for the pane's state at lines 68, 72 and 76
- `apps/desktop/test/daemon-pane-agents.test.ts` "is let go in the event of the agent's own end": the read at line 89 stands on the end of the turn, shown reached by the wait at line 88; the read at line 92 stands on the event at line 91, whose call returns with the lists sent
- `apps/desktop/test/daemon-pane-agents.test.ts` "is taken again where no event tells of the agent's end": the start at line 106 stands on the wait at line 105; the start at line 108 stands on the pane's end, state or interruption, shown reached by the waits at lines 97 to 101
- `apps/desktop/test/daemon-pane-agents.test.ts` "is taken by the next daemon": the start at line 115 stands on the wait at line 114; the start at line 120 on the next daemon's `ready`, awaited at line 118
- `apps/desktop/test/chain-handover-pane.test.ts` "waits between two stages for an agent": the events at lines 208 and 209 stand on the pane's start, shown reached by the wait at line 207; the read at line 215 on the chain's wait, shown reached by the wait at line 211; the read at line 218 on the chain at rest, awaited there
- `apps/desktop/test/daemon-odd-base.test.ts` "reads its inspection after a merge of the base": the merge at line 62 stands on the cleared verdict, shown reached by the waits at lines 58 and 59; the read at line 71 on the daemon's read of the merge, shown reached by the wait at line 64
- `apps/desktop/test/daemon-odd-base.test.ts` "hands the crafter of a phase the base branch": the read of the prompt at line 86 stands on the chain at rest, awaited at line 84
- `apps/desktop/test/daemon-odd-base.test.ts` "names, in the inspection sheet and in the body": the reads at lines 99, 102 and 107 stand on the stage, the press and the watch, shown reached by the waits at lines 98, 101 and 106
- `apps/desktop/test/daemon-line-comments.test.ts` "refuses a send where a file no commit holds stands at the next batch's record": the first send stands on the word's commit that holds the turn, shown reached by the wait for the held git at line 349; the write at line 361 on the second send queued, shown reached by the wait at line 360; the reads at line 364 on the send's answer at line 363
- `apps/desktop/test/daemon-panes-claude.test.ts` "names in a pane's environment a base branch": the read at line 187 stands on the pane's launch, awaited at line 186
- `apps/desktop/test/daemon-panes-claude.test.ts` "drops the stage a changed pane's session told": the read at line 445 stands on the change of the account, shown reached by the wait at line 442
- `apps/desktop/test/daemon-panes-alive.test.ts` "counts the panes that are alive": the reads after line 90 stand on the role session at work, awaited at line 89, and on events whose calls have returned
- `apps/desktop/test/daemon-record-reads.test.ts` "reads the records of a work item's directory at every pass": the reads of the verdicts stand on the daemon's read of each commit, shown reached by the waits at lines 380, 392 and 396
- `apps/desktop/test/daemon-record-reads.test.ts` "lists an archived work item under `archived`": the reads at lines 252 and 269 stand on the lists that carry it, awaited before each
- `apps/desktop/test/daemon-creation-panes.test.ts` "carries only the fields the protocol names": the case's commit stands on the daemon's own commit, shown reached by the wait at line 106; the read of the lists on the wait at line 110
- `apps/desktop/test/chain-judgment-cut.test.ts` "settles no finding of a new round of the same number": the reads stand on the chain's end, awaited after the start at line 183
- `apps/desktop/test/comment-stages.test.ts` "writes the batch's record back as committed": the write of the edited record stands on the failed pass, awaited at line 171; the reads of the second pass on the chain at rest, awaited after the second start
- none in `apps/desktop/test/chain-command-loose-records.test.ts`, `apps/desktop/test/chain-odd-base.test.ts`, `apps/desktop/test/chain-command-comments.test.ts`, `apps/desktop/test/chain-command-stages.test.ts`, `apps/desktop/test/chain-standing.test.ts`, `apps/desktop/test/build-stages.test.ts`, `apps/desktop/test/loose-records.test.ts`: git and the command's functions, each awaited to its end; `apps/desktop/test/chain-start-refusal.test.ts`, `apps/desktop/test/chain.test.ts`, `apps/desktop/test/comment-send.test.ts`, `apps/desktop/test/hooks-files.test.ts`, `apps/desktop/test/keep-awake-wants.test.ts`, `apps/desktop/test/odd-base.test.ts`, `apps/desktop/test/pane-agents.test.ts`: calls of functions with values; `apps/desktop/test/background-agents.ts`, `apps/desktop/test/fixtures/claude-background-agents.json`, `apps/desktop/test/chain-roles.ts`, `apps/desktop/test/merge-pull-request-cases.ts`, `apps/desktop/test/pr-check-cases.ts`, `apps/desktop/test/test-runner-merge-cases.ts`: data or a further argument of a helper, with no new act and no new wait

One subject: `apps/desktop/src/daemon/chain-command-stages.ts` holds the chain command's subcommands that hand a step and record its answer, and the six lines are the refusal of `owed`, whose judgment stands in `loose-records.ts`.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` holds the daemon's start of a chain, and the four lines wire the two new reads into it.

One subject: `apps/desktop/src/daemon/daemon-panes.ts` holds the panes of the daemon, and the thirteen lines tell each pane's events, interruption and end to `pane-agents.ts`, which holds the new subject.

One subject: `apps/desktop/test/chain.test.ts` holds the cases of the order of a chain's steps, and the two lines add the target of round 1 on an odd base beside the one on an ordinary base.

The one line of `case-candidates.mjs` pairs `apps/desktop/test/chain-judgments.test.ts:100` with `apps/desktop/test/comment-stages.test.ts:161`. Both stand: the first is the round's record and the pass on its findings (`build-stages.ts#fixPassStage`), the second the batch's record and the pass on its comments (`comment-stages.ts`), two writers in two modules. This is read.

The recording `apps/desktop/test/fixtures/claude-background-agents.json` was read in full, every string of it. It holds the shape of the 70 real events and no path, id, name or text of the person or of this machine.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The start beside an agent of a real session in the built app, the row of the memo that is open | `agentory/threads/1798312226-a-chains-start-keeps-what-stands/gaps.md` *Not verified* | the orchestrator, before the preflight |
| Whether the owner's words in `routing.md` stand as the owner's answer to the cases left out. A forced push of an odd base, a session typed into a terminal pane and a background command that runs an agent each give the harm their issue describes, and each issue's body excepts its case in the orchestrator's words | `agentory/threads/1798312226-a-chains-start-keeps-what-stands/frame/design.md` *Cases left out* | the orchestrator |
| What a stage gives at the base and at the target where a person changes a record while the chain runs, and where a person edits `trail/gate.md` after a cut gate. Both were read as unchanged by the work and run at neither commit | `agentory/threads/1798312226-a-chains-start-keeps-what-stands/frame/design.md` *Cases left out* | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts`, part A: the 70 recorded events through `agentsTold` and `PaneAgents`, whole, each one lost, each two neighbours swapped | The hold stood from each agent's start or launch to its end or the next turn's end. Of 70 losses two changed an answer: the loss of the `Stop` after an agent that was stopped, by the session and by the person. The hold then lasted to the next `Stop`. Of 69 swaps none left a hold past the next `Stop` |
| the same run, part B: a settlement and a weighing with costs and grounds of 3000 characters, the round's record edited after them | The round's record is loose and Owlery's own in both, and the start is not refused over it |
| the same run, part C: a whole chain of the chain command on `main`, `release/1.0+rc`, `release@2`, `fix#12`, `a,b`, `now!`, `topic-` and `a@b@c+d`, the base merged before round 1 and after it and moved on before the inspection | Each name gave round, gate, inspection, cleared. Each verdict named `<commit>@<commit>`, and `main` named `main@<commit>`. The pull request check refused no inspection |
| the same run, part D: the odd base after round 1 left as it stood, forced back, renamed, deleted, replaced by `main` as the stored base, and left on the remote alone | Read against the branch where it stands and on the remote alone, with the gate owed. Read against the recorded commit in the other four, with a round owed. No command was refused |
| `node scripts/test-in-electron.mjs test/test_tmp_says.test.ts`: a pane whose turn ended beside an agent of its own | The pane's state read `finished`, `handHeld` "A session of the work item is working.", and the offer `first`. The send was refused with "A session of the work item is working. Send the comments once it has finished." and the press with the sentence that names the agent. After the agent's end `handHeld` was null |
| `node scripts/test-in-electron.mjs test/test_tmp_pane.test.ts`: in a pane's chain, a close block written into round 1's record by hand, and then a hook that refuses the fix pass's record commit once | `owed` and `fix-pass` exited 1 over the edit and named the file. After `git checkout` of it `owed` handed the pass. The refused `fix-pass` left the worktree clean, `owed` handed the pass again, the same `fix-pass` recorded it, and `owed` handed round 2 |
| `node scripts/test-in-electron.mjs test/test_tmp_none.test.ts test/test_tmp_item.test.ts test/test_tmp_kind.test.ts test/test_tmp_after.test.ts`: the cases of `daemon-pane-agents.test.ts` with no break, with `paneAgentWorks` counting the panes of each work item (beside those of `chain-handover-pane.test.ts`), with an event of any kind of pane taken, and with the set told after the pane's state | No case failed on any of the three breaks |
| `node scripts/test-in-electron.mjs test/test_tmp_pair.test.ts`: finding 2's case, at the target and with `paneAgentWorks` counting the panes of each work item | Passed at the target. Failed on the break at the start of the other work item, which gave the agent's sentence |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | one line, `paired`, judged above |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | four lines, judged above |
