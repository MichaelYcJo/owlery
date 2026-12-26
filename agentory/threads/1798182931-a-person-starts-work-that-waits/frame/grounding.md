# Grounding: a person starts work that waits (#1248)

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule that opens "A work item's build waits until the pull request of each work item its frame says it is built after" | The hold reads the plan's block at the branch's head and nothing else, and a person frees a work item by a commit that changes the block. So the control changes the block in a commit (*Scope* item 2) and keeps the block as the one source of the hold. |
| The same section, the rule that opens "A route the person changes in the work item's view is committed before the next step owed is read" | A person's word from the view is committed in the worktree's turn, with the trailer `AICD-Routing:`, and never while something runs in the worktree. H3 takes the turn, the trailer and the line's form from it. It also says that a chain a failure stopped is not started again by a later commit, which is why the stop of *Scope* item 3 is the state `stopped`. |
| The same section, the rule that opens "A hand-over's batch is written when it is ready" | The request's hold lasts until one message of the person's answers the whole request. The work adds no start past it (*Scope*, out). A work item that holds its batch keeps its request when its chain stops, so a stop leaves the request's other work items as they were (S11). |
| `docs/aicd.md` *The record blocks*, "A plan's prerequisites" | The block's grammar: one line, `build-after: none` or issues written `#<N>`, each once, separated by single spaces. H3 writes that grammar. |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | A change of the window carries a shot of each view it changed, and the scene's work items are stated there. *Scope* item 5 and the last two rows of each edition in `## Rule changes` follow. |
| `docs/architecture.md` *Overall layout*, with `scripts/file-sizes.mjs` | A new subject stands in a file of its own, and a file under `apps/desktop/src` or `apps/desktop/test` holds 1,000 lines at most. *Scope* items 2, 4 and 5 name the new files. |
| `docs/testing.md` *The layers* | A decision from values is a case of the layer `logic`, one over a daemon a case of `daemon`, and one that needs the window a built-app case. *Scope* item 6 places the cases so. |
| `apps/desktop/role-bundle/agents/inspector.md`, step 1 of its order | The inspector reads `routing.md` at every audit, and `decisions.md` only where its prompt names it. H3 writes the person's word into `routing.md`. |

## Facts

F1. **What the issue reports is a missing control, and what produces it is what the issue asks to change.** The daemon takes no message that changes the block: the client's messages of `apps/desktop/src/shared/protocol.ts` hold none for it, and the window shows the hold as the chain's one sentence. The issue asks for that control, so the frame frames it as asked.

F2. **The waits of a chain, and who ends each.** Read in `apps/desktop/src/shared/protocol-chain.ts`, `apps/desktop/src/daemon/chain-turn.ts`, `apps/desktop/src/daemon/daemon-chain-run.ts`, `apps/desktop/src/daemon/daemon-chain-start.ts`, `apps/desktop/src/daemon/request-hold.ts`, `apps/desktop/src/daemon/daemon-prerequisites.ts` and `apps/desktop/src/daemon/daemon-usage-hold.ts` at the commit `frame/design.md` names, and for the disk in `apps/desktop/src/daemon/disk-hold.ts` and `docs/architecture.md` of issue #1258's branch on 2026-12-25 (executed: `git show origin/fix/1258-parallel-work-does-not-fill-the-disk:apps/desktop/src/daemon/disk-hold.ts`).

| The chain | Waits for | Ends by itself | A person ends it today | What the wait protects | This work |
|---|---|---|---|---|---|
| `rested`, `waits: "prerequisites"` | the merge into the base of each issue the plan's block names | at each merge, where the daemon holds a work item for the issue | by a commit that changes the block | the build from starting on a base that lacks work it reads or changes | the list, the start without and the stop. The person may end it. What stops a careless end: grounds are required, the word is written where the inspector reads it, and the daemon refuses it where the chain no longer waits or something runs in the worktree. |
| `rested`, `waits: "request"` | the request's other work items to hold their batch, and every question of the batch to be answered | when the other frames end, or stop | by answering on the question screen | one message of the person's answers the whole request | the stop alone. The person ends the wait by the answers, which is the wait's own end, and this work adds no way past it. |
| `rested`, `waits: "usage"` | the reset of the account's usage limit | at the reset time | "Start now" in the view | the account's allowance: a stage that reaches the limit ends | none |
| `parked` | an answer to an open question of its record | no | by answering | a decision only the person makes | none |
| `running`, before a step | a session of the work item that works, or its worktree's setup command in its pane | when that ends | by ending the session or the command | the tree the next stage reads | none |
| `running`, a stage's session queued | a place under the cap on agents | when an agent ends | by raising the cap in the Machine dialog | the machine's memory | none |
| `running`, a stage's session queued | free disk space, on issue #1258's branch | when space is freed | by freeing space or lowering "Disk kept free" in the Machine dialog | the disk every work item shares, so no one work item passes it | none |
| `running`, a gate queued | a heavy command's turn | when a turn frees | by stopping the gate, or raising the limit | the machine's load | none |
| `stopped` | nothing: it starts at no wait's end | no | by "Continue chain" (`apps/desktop/src/shared/new-inspection.ts#inspectionOffer`, issue #927), which stands down where a chain waits | — | none |

Issue #1094's branch adds no wait of a chain: a setup command the person has not approved does not run, and the setup then reads `succeeded` with the mark `unapproved` (executed: `git diff origin/release/next...origin/feat/1094-a-repositorys-setup-is-seen-and-asked-about -- apps/desktop/src/shared/protocol-work-item.ts`, 2026-12-25).

F3. **The hold reads the plan at the head.** `apps/desktop/src/daemon/daemon-prerequisites.ts` reads `frame/plan.md` and `issue.md` through git at the worktree's head, and no file of the worktree. So the block has to change in a commit, and a change of the file alone frees nothing.

F4. **One turn starts a chain that rests on the hold.** The hold's turn of a repository reads git outside the repository's queue of changes, and then, in one step of that queue, starts a chain only where the store still holds the chain it read, no run of it stands and it is not archived. A start stores the chain `running` inside the worktree's turn. So a press that makes its commit in the worktree's turn and then asks for the hold's turn cannot start the chain a second time (S7).

F5. **A write of the store asks for the hold's turn only where a value of the store changed.** The values are each work item's base, branch, archive, chain's state and marks, and pull request. A commit changes none of them. So the word asks for the turn itself after its commit, and the daemon's start asks for one for each chain at rest (S8).

F6. **The hold's judgment already holds each issue's clause apart.** `apps/desktop/src/daemon/prerequisite-hold.ts` builds the sentence from one clause for each issue that holds the build, and one sentence for a ring that leaves the ring's own issue out of the clauses. H1 gives the clauses as a list, the ring's issue among them.

F7. **A stopped chain starts at no wait's end.** The hold's turn takes only chains that read `rested` with `waits: "prerequisites"`, and the request's turn starts a chain only where it is `parked` with no open question or rests on the request's hold (`apps/desktop/src/daemon/request-hold.ts`). A work item that holds its batch keeps its request at a stop.

F8. **The store keeps a chain's members by a list of names.** `apps/desktop/src/daemon/chain/store.ts` and `apps/desktop/src/daemon/repositories.ts` each name the members of a chain they keep, `waits` and `resumesAt` among them. H1's member is kept the same way, and a daemon of an earlier build keeps none it does not name.

F9. **The line of a route's change is written by one writer.** `apps/desktop/src/daemon/routing-declaration.ts` adds a line under *Why this way* in the form `Changed <day> by the person, in the work item's view: <words>. Grounds: <grounds>`. H3 takes the form and the writer.

F10. **A precedent for a person ending a wait.** `apps/desktop/src/daemon/daemon-usage-hold.ts` answers the message `startPastHold` through the repository's queue of changes, refuses it where the chain does not rest on its hold or a run stands, and starts the chain through the start a hold's turn uses. It writes no record, since the usage limit is no fact of the branch.

F11. **The limits a check of the tree holds the build to.** `scripts/file-sizes.mjs` refuses a file past 1,000 lines under `apps/desktop/src` and `apps/desktop/test`. At the commit `frame/design.md` names (executed: `wc -l`), `apps/desktop/src/renderer/renderer.ts` holds 963 lines, `apps/desktop/src/daemon/daemon-chain-start.ts` 844, `apps/desktop/src/daemon/repositories.ts` 790, `apps/desktop/test/screenshots-app.ts` 767 and `apps/desktop/test/screenshots-scene.ts` 679. At `d9f7a6af7` they hold 966, 860, 819, 791 and 690. `apps/desktop/src/renderer/index.html` is on the list of exceptions. `node scripts/documents-check.mjs` is the repository's `Fast checks`, run at each hand-back, and the `check:` lines of `## Rule changes` name files that the phase which writes each rule also writes.

F12. **The names the frame gives are free.** No file under `apps/desktop/src/daemon`, `apps/desktop/src/renderer` or `apps/desktop/src/renderer/view` holds `wait` in its name, and no file of `apps/desktop/test` opens with `wait-word`, `daemon-wait-word`, `view-wait`, `wait-app` or `screenshots-wait` (executed: `ls` of each folder through `grep -E`).

F13. **The frames of this release's other work items.** On 2026-12-25 the frames of issues #927, #1641, #1266, #1987 and #879 held no more than a title, and issue #2004's frame was written. What `frame/plan.md` *Overlap with the release* says of the first five is read from their issues. A chain whose start its request refused rests with `waits: "request"` at `d9f7a6af7` (`apps/desktop/src/daemon/chain-restart.ts#restartStopped`, issue #1987), as that table expected.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| The daemon keeps, in its store, the issues a person freed, and the hold reads the block less those | Another machine or session that takes the branch over reads the block alone and holds the build again, and no record on the branch says what the person did | The hold has one source, the plan at the head (F3), and the issue asks for a commit |
| A mark in memory that lets one run pass the hold, as "Start now" passes the usage limit | The daemon ends before the build starts, and the next daemon holds the build again | The usage limit is no fact of the branch, and this hold is |
| The person's word as a `decision` block of `decisions.md` | The view offers "Reverse" on each decision, and the inspector reads each decision as an item the tree must do, so a word that nothing in the tree can show is weighed as one | `decisions.md` holds what was decided in place of asking the person |
| The person's word as a line of `frame/plan.md`, or in the commit's message alone | The inspector opens the plan only for some audits, and reads no commit message | The issue asks that the inspector read it |
| The word is stored and committed later, as a route's change is where a stage runs | A person presses, leaves, and the commit lands hours later on a head they did not see | The chain rests, so nothing of its own runs, and a refusal with the reason reaches a person who is at the window |
| The press starts the chain itself after its commit | The hold's turn, which read the merge of the last issue meanwhile, starts the chain too. One of the two starts is refused, and the person reads a refusal for a press that worked | F4: the hold's turn is the one place that starts such a chain |
| The word is written over a `frame/plan.md` or a `routing.md` that holds a change no commit holds | The commit takes the person's unfinished edit of the plan with it, under the daemon's subject | A refusal that names the file costs one more press |
| The stop as a new rest, or a new mark on a rested chain | Each reader of a chain's state, the line's rule, the request's turn and each hold's turn among them, has to learn the mark, and a way to start it again has to be added beside issue #927's | `stopped` already starts at no wait's end (F7) |
| No stop: the person archives the work item to hold it back | An archive takes the work item off the lists and may remove its folder, and the hold then names it as archived to each work item built after it | The issue's comment asks for a stop of a chain that waits |
| A start past the request's hold, by which the work item leaves its request | The person's one message no longer covers the work item, and a rule of the hand-over changes on no one's request | Out of *Scope*; it is a part of *What the daemon could do beyond the issue* |
| The window reads the issues out of the hold's sentence | A change of the sentence's words changes which issues the dialog offers | Meaning is not read from words where a value can be sent (H1) |
| The list is read by a message of its own when the view opens | A second read stands beside the chain's sentence and can say another thing than it | The list and the sentence are written together (H1) |
| The shot is taken on a work item the scene already holds | That work item's line and view change in the shots other views commit | A work item of its own changes one line of the list |
