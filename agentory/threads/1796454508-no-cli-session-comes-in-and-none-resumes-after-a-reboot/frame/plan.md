# Implementation Plan: 1796454508-no-cli-session-comes-in-and-none-resumes-after-a-reboot

## Technical context

The tree as read at `0eccac15`. Every path below is under `apps/desktop/` unless it starts with `docs/`.

The work builds on these files, each a structural assumption shown by a row of `frame/design.md` *Grounding*.

- `src/daemon/daemon-panes.ts`, the panes subject: it keeps each pane's latest id in memory and resumes it at a change of account (*Grounding*, the first fact).
- `src/daemon/hooks.ts`: a pane's command already takes an id to resume (*Grounding*, the second fact).
- `src/daemon/pane-kinds.ts` and `src/shared/protocol-sessions.ts`: the kinds and the session's shape the window reads (*Grounding*, the fifth fact).
- `src/daemon/daemon.ts`, the root, and `src/daemon/daemon-handlers.ts`, the handler table, which wire a new subject (`docs/architecture.md` *Overall layout*).
- `src/daemon/adapters/adapter.ts`, `src/daemon/adapters/fake.ts` and `src/daemon/adapters/claude-accounts.ts`: the adapter's interface, the fake, and the accounts' conversations folders (*Grounding*, the sixth fact).
- `src/daemon/daemon-work-items.ts`: a delete, an archive and a repository's removal end and drop a work item's panes.
- `src/shared/line-state.ts` and `src/daemon/daemon-clients.ts`: a pane that is not alive changes no line and keeps no daemon (*Grounding*, the fourth fact).
- `src/renderer/work-item-view.ts`, `src/renderer/view/stage.ts`, `src/renderer/view/pane.ts` and `src/renderer/view/accounts.ts`: the pane bar, a pane's screen and the offer of an account's change.

## Alternatives considered

The table keeps the daemon's in-memory id on a live pane (`daemon-panes.ts`) and weighs, in rows 1 and 2, the structures that would replace or move it.

| Approach | Failure scenario | Verdict |
|---|---|---|
| 1. A file of its own, `panes.json`, kept by `src/daemon/pane-records.ts` | A daemon of an earlier build ignores the file, so a record written by this build is offered only by this build and later ones; nothing is lost, since the earlier daemon offers nothing either | chosen: pane records change at every turn of an agent's state and at every name or colour, and a file of their own is rewritten alone. The premise that keeps the in-memory id on the live pane, that the panes subject reads it at a change of account, was checked by reading `src/daemon/daemon-panes.ts` at `0eccac15` |
| 2. Each work item's records inside `repositories.json` | Every turn of a pane's state rewrites the whole repositories file, which `src/daemon/repositories.ts` keeps for repositories and work items, and a file of an earlier build refused by its reader takes the panes aside with the repositories | rejected |
| 3. The record replaces the panes subject's in-memory id as the one place the id is read | A pane's account change reads the id at each change, and a read from the file at each event adds a write's failure to a live pane's path | rejected: the live pane keeps its id, and the record follows it |
| 4. Resume on the person's word, from the pane's offer | A person who comes back after a reboot presses once for each pane | chosen: `docs/architecture.md` *What a session survives* says it, a resume's cost is unmeasured, and a pane the person ended with `/exit` is not brought back unasked, which Orca's issue #14228 reports of its automatic restore (`frame/design.md` *The nearest product's surfaces*) |
| 5. Resume every recorded pane at the daemon's start, as Orca does | A reboot starts as many agents' processes as panes were open, each paying a resume whose time and tokens are unmeasured, and a conversation the person moved to another terminal meanwhile is opened in two processes until the check refuses | rejected |
| 6. The check that no process runs the conversation: this daemon's live panes, and the live listing under every config folder whose conversations folder is the conversation's | A Claude Code older than the listing, or a listing whose shape changes, refuses every resume until the adapter reads it | chosen: the listing is the CLI's own answer, per config folder (*Grounding*, the live listing), and #36's frame left it as the default (row J) |
| 7. The check by a process id recorded in the pane record | A process id is given again after a reboot, so a recorded id can name another process | rejected, as #36's frame row J weighed it |
| 8. The check by reading `sessions/<pid>.json` of each config folder | The files are the CLI's own and not documented, and a reader of them breaks where the CLI changes them | rejected |
| 9. A pane record's place read through its work item at each offer: the work item's worktree folder, and the branch the work item names | A worktree whose branch the person switched by hand keeps the offer, since the work item now names that branch | chosen: Owlery renames a work item's branch at its first commit and at a rename (`docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*), and the store follows both, so a place read through the work item never names a branch Owlery itself renamed as gone |
| 10. The folder and the branch kept in the record and checked as they were | A work item renamed after its pane's last event reads as a gone branch, and its pane offers no resume though nothing is wrong | rejected |
| 11. A listed conversation carries its id over the protocol as an opaque text; a pane record's id stays in the daemon | The window holds ids of conversations, which an earlier policy sentence kept in the daemon | chosen: the window must name the conversation it brings in, the text names no vendor (`docs/architecture.md` *Rules that keep it portable*), and the pane's offer needs no id; `## Rule changes` writes the narrower rule |
| 12. Each listed conversation named by a number the daemon gives at each listing | A second listing between the list and the choice gives the numbers again in another order, and the choice brings in another conversation | rejected |
| 13. The list reads a bounded part at the start and the end of each transcript, and places a conversation by its newest line naming a folder | A conversation whose newest folder line stands before the bounded end is placed by an older line, or not placed | chosen: a person's transcripts held 611 MB, the largest 57 MB, and a resumed conversation's file stays under its first folder (*Grounding*) |
| 14. The list reads whole transcripts | Each opening of the list reads hundreds of megabytes | rejected |
| 15. The list places a conversation by its project folder's name | Two paths share a name, and a conversation resumed into a worktree from elsewhere stays under the other folder's name | rejected |
| 16. Role sessions' conversations left out by the ids the ledger names | A role session that ended before its agent named its id has no id in the ledger, and its conversation is listed | chosen: the ledger is Owlery's own record of every stage's session (`src/shared/protocol-ledger.ts`) |
| 17. Role sessions' conversations left out by a field of the transcript's lines that names how the CLI was started | The format is not public, and one more field of Claude Code's is read and followed | rejected |
| 18. A brought-in conversation resumes by its id in the work item's worktree | The conversation's earlier turns name paths of another folder, which the agent reads as history | chosen: Claude Code 2.1.335 resumed a conversation of another folder by its id in a terminal (*Grounding*), and the issue asks for the conversation in the work item |
| 19. A brought-in conversation resumes in its own folder | The pane runs outside the work item's worktree, which no pane of Owlery does (`src/daemon/daemon-panes.ts` opens a pane in a work item's worktree alone) | rejected |
| 20. A brought-in conversation forks with `--fork-session` | The old id stays open to the person's own terminal, the two copies diverge, and a later bring-in of the old one finds the new pane on neither | rejected: a second writer is refused by the check of row 6 |
| 21. Records only for a kind that declares `resumes`, once an id came | A shell pane's tab, name and colour are gone after a restart | chosen: a shell's process is not brought back (`docs/architecture.md` *What a session survives*), and a new shell is one press of the pane bar |
| 22. Records for every pane, shells among them | A restored shell tab does nothing but open a new shell, and a record is written for each setup pane and each shell | rejected |
| 23. A new feature `resumes` of a pane kind | A window reading `resumes` alone would lose the offer of an account's change against a daemon of an earlier build, which sends no `resumes` | chosen, with the window reading `continues` where the field is absent (`frame/design.md` *Scope* item 8): starting on the latest conversation and starting on an id are two abilities a later CLI can have apart |
| 24. `continues` read as the mark of a kind that resumes | A later kind that continues and cannot resume by id is offered a resume it fails | rejected |
| 25. A resume runs in the same pane, keeping its id, its tab, its name and colour and its place among the tabs | The pane's earlier output, kept only where the daemon did not end, stands above the new process's output | chosen, as a change of account does in `src/daemon/daemon-panes.ts` |
| 26. A resume opens a new pane and leaves the ended one | The ended pane stays beside the new one until the person closes it, and the tab's name and colour move to neither | rejected |
| 27. The id taken only from events whose input names no `agent_id` | A subagent's event that carries the pane's own id is not read for it, and the next event of the pane's own carries it | chosen: a subagent's transcript names the parent's id with an `agentId` (*Grounding*), and whether its hook events do the same was not run on a real session, so neither answer moves the pane to a subagent's id |
| 28. The resume and the list in `src/daemon/daemon-panes.ts` | The file at 723 lines passes the guide of 800 and holds the panes' start, their events and their resume together | rejected, by `docs/architecture.md` *Overall layout*: the new subjects stand in `src/daemon/daemon-resume.ts` and `src/daemon/daemon-conversations.ts` |
| 29. The bound on the bytes read at each transcript's start and end | A bound too small places fewer conversations, and one too large reads more of each file | left to the build: no other person, program or later phase breaks on either bound, since `frame/design.md` S11 and S13 pin what the list holds and that no file is read whole |
| 30. Where the wiring of the two new subjects goes if `src/daemon/daemon.ts`, at 880 lines, passes 1,000 | A file past the limit that `scripts/file-sizes.mjs` does not list fails the suite | left to the build: the proofer, who judges each file `node scripts/file-sizes-notice.mjs --grew <base>` names, stands on the cut, and reads it in `trail/phases/phase-N.md` under `## What this phase found` |
| 31. Which views the screenshot run adds for the pane's offer and the list | A view left out ships a change the review never saw | left to the build: the proofer, who reads the shots against `docs/design.md`, stands on the views taken, and reads them in `trail/phases/phase-N.md` under `## What this phase found` |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The pane records and the resume: *Scope* items 1, 2, 3, 8 and 10, the part of item 6 that runs the live listing, the part of item 7 for H2 and H3, and the part of item 9 for a pane's offer, of `frame/design.md`. Handovers H1, H2, H3, and H6's member that answers the running ids. | `pnpm --filter @owlery/desktop run test` over the files `node apps/desktop/scripts/tests-reading.mjs` prints for the phase's paths; `pnpm run typecheck` in `apps/desktop`; `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`; `pnpm --filter @owlery/desktop run screenshots`. The promises of the issue's *Done when* 1, 2, 4 and 7 on the real path: a case of `test/daemon-resume.test.ts` starts a `Daemon` on the tree's own pane kinds (`src/daemon/pane-kinds.ts`) whose stand-in pane runs the hook command of the settings the daemon writes (`src/daemon/hooks.ts`) with an event that names an id, stops the daemon, starts another on the same run folder and reads its `ready` message, which holds the promise of *Done when* 1 and 7 whole. The run of *Done when* 2 and 4 with a real Claude Code login needs a `claude` login session, which no agent of this release runs, so the owner takes it (`frame/questions.md` Q1). | |
| 2 | H2, H3 and H6's member that answers the running ids | The list and the bring-in: *Scope* items 4, 5 and 6, the rest of item 7 for H4 and H5, and the rest of item 9 for the list. Handovers H4, H5, and H6's member that lists a config folder's conversations. | The same commands as phase 1, over the phase's paths. The promise of *Done when* 6 on the real path: a case of `test/claude-conversations.test.ts` runs the Claude adapter's reader on a config folder whose transcripts are files Claude Code itself wrote, made as the resume probe of `frame/design.md` *Grounding* made them, with no login and an endpoint on the loopback that refuses, and reads every file's bytes and time before and after. The run of *Done when* 3 with a real Claude Code login needs a `claude` login session, so the owner takes it (`frame/questions.md` Q1). | |

Phase 2 stands on phase 1 because a bring-in refuses by the same check before it starts a pane, and a brought-in pane gets its record by phase 1's rule.

## Overlap with the release

Read on 2026-12-05 after `git fetch --all --prune`: each branch below held its `routing.md` alone and no frame, so each row stands on the item's issue.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #863, the role bundle's weighing of AgenticSeal 0.51.0, which carries the release's version move | No file of this work's *Scope*; it moves the version | #863 | The release's first pull request carries the version move, and this work's changelog fragment is written against it (`skills/implement/merge-order.md`, as `routing.md` states) |
| #59, a new worktree's setup script and ports | `src/daemon/daemon-panes.ts` and `src/daemon/hooks.ts`, where a pane's start and command are made; a resumed pane starts through the same start, so it takes the worktree's ports where #59 gives them there | #59 | #59 is the milestone's first issue and changes the start every pane takes; merging it first puts its pane environment under the resume inside this work's rounds, which read the integration once the base is merged |
| #60, an archive that frees the disk and its restore | `src/daemon/daemon-work-items.ts`, where an archive ends a work item's panes; a restore returns a work item whose pane records this work keeps | #61 | This work's rule that an archive keeps a pane's records and offers them once the work item is restored holds under today's archive; #60's frame then reads the records and its restore offers them inside its own rounds, and a moved worktree is followed, since a record's place is read through its work item (`plan.md` *Alternatives considered*, row 9) |
| #62, a work item's diff view with the agent's last turn | `src/daemon/daemon-panes.ts`, where a pane's hook events are read, which #62 reads for the last turn's bounds and this work for the id; `src/renderer/work-item-view.ts` and `src/renderer/index.html`, where both add to the work item's view | #61 | #62's issue says it follows #61, and the four items after it stand on #62, so a later #62 reads this work's reading of the events once rather than this work reading #62's |
| #63, #64, #65, #66 and #67, the steps from the diff to the merge | `src/renderer/work-item-view.ts` and `src/renderer/index.html`, where each adds to the work item's view | #61 | Each stands on #62, which merges after this work, so each meets this work's view through the base |

## Operational impact

- A new file in the daemon's run folder, `panes.json` (`frame/design.md` H1). A missing file reads as no records, so no migration runs.
- The daemon runs `claude agents --json` under each config folder that keeps a conversation, once at each resume and each bring-in. Claude Code 2.1.335 answered in 0.12 to 0.14 seconds (2026-12-05).
- No new dependency and no new environment variable.
- A window and a daemon of different builds read a field the other does not send as a feature that is off, and a daemon of an earlier build refuses the three new requests as of a kind it does not know.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
