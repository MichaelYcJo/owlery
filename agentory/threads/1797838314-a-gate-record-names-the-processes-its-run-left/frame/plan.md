# Implementation Plan: a broad gate's record names the processes its run left (#602)

## Technical context

The tree as read at `0f12e4ff3`.

- `apps/desktop/src/daemon/gate.ts`: how the command is started and when its end settles (`frame/design.md` *Grounding*, **How the command is started**).
- `apps/desktop/src/daemon/gate-folder.ts`: the run's folder whose path a leftover's arguments hold (#1628, H1 of its frame).
- `apps/desktop/src/daemon/daemon-gate.ts` and `apps/desktop/src/daemon/chain-command-stages.ts`: the two runners, which go from the command's end to the record and the folder's removal (**What produces the symptom**).
- `apps/desktop/src/daemon/stage-records.ts`, `apps/desktop/src/daemon/inspection-records.ts` and `apps/desktop/src/daemon/record-blocks.ts`: the record's writer and reader (**What reads the gate's record**).
- `apps/desktop/role-bundle/agents/inspector.md` and `apps/desktop/src/daemon/chain/prompts.ts`: the inspector's paragraph on notes and the prompt's line that names it (**What reads the gate's record**).
- `apps/desktop/test/left-child.ts`: the command that leaves a detached child (**The cases that leave a child**).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A leftover is a process in the group the command's shell led, or one whose arguments name the run's folder, read once after the command's end (H1) | A process that left the group and names no folder in its arguments, such as a detached child started by a program with no path under `TMPDIR` in its line, is not named | chosen: the probe of **Which processes can be read, and how** found each of the two kinds the other reading misses, and #491's and release 0.11.0's leftovers were scripts whose arguments named their case's folder under `TMPDIR` |
| Tell a leftover by `TMPDIR` in its environment, which every process the command starts inherits | `ps` shows no environment for `/bin/sh` and `/bin/sleep`, so the shell scripts that make up the known leftovers are never found | rejected: **Which processes can be read, and how**, executed |
| Tell a leftover by the group alone | A child started detached, as `apps/desktop/test/left-child.ts`'s is and as a case's stand-in can be, leaves the group and is never named | rejected: the probe's script in a session of its own stood outside the group |
| Tell a leftover by the folder in its arguments alone | A background `sleep` or a stuck worker in the command's group, whose line names no path, is never named | rejected: the probe's `sleep` named no folder |
| Follow the command's descendants by the parents the memory watch reads during the run, and list those still alive at the end | A child born and orphaned between two readings is missed, and an id the system gave again after a descendant ended is named as a leftover unless each start time is read too | rejected: the watch reads at an interval and keeps no ids, so this adds a second reading with its own misses |
| Also list each child of a listed leftover | A looping script's short-lived children, such as the `sleep 0.05` of `apps/desktop/test/left-child.ts`'s child, are named at random from one reading to the next | rejected: the parent is named, and its children add nothing the reader acts on |
| Read the processes a second time after a wait, and list those present at both readings | Every gate waits for nothing a person asked for, and a process that ends a moment after the command still outlived it | rejected: a wait answers a symptom of what produces the leftover, which is the case that left it (**What produces the symptom**); the end the reading follows already waits for the command's streams |
| Name the leftovers in a field of the run block, such as `left:` | `pr-check/lib/fields.py` refuses a line of a block that is no field of its kind, so every pull request check of a connected repository that fetched the folder before this work fails on a record this build writes | rejected: **What reads the gate's record** |
| Name them in a paragraph below the run block | The next run of the same check appends its block below, and the notes rule then counts the paragraph as that later run's text | rejected: **What reads the gate's record** |
| Name them in a paragraph above the run block, below every other text Owlery writes there (H2) | The inspector's prompt names its paragraph on notes for every run that left a process, and the inspector gives the paragraph a row | chosen: the paragraph belongs to the run whose block stands below it, which is the run the notes rule reads it for, and a prose line reads alike in every reader of the record, older builds' among them |
| Copy each command line as `ps` prints it | A leftover whose arguments hold a line break, a fence of backticks or a comment's opener makes the record's reader refuse the record, and a run that passed fails its stage | rejected: **What reads the gate's record**; H2 states the command text that no reader refuses |
| Say nothing where `ps` could not be read | A reading that failed reads as a run that left nothing | rejected: a silence has two readings, and H2 and H3 give the failed reading its own words |
| The inspector reads the paragraph as a row and no reason | A work whose own new case leaks a process clears with the leak named in a row | chosen: the issue asks for the names, and no command line of a leftover tells the inspector which case of the diff started it; `frame/questions.md` Q1 offers the other reading to the owner |
| The daemon ends each leftover it names | A process the reading judged to be the run's, on a group id the system gave again, is ended on the person's machine | rejected: outside the issue (`frame/design.md` *What the daemon could do beyond the issue* item 1) |
| Place the reading and its words in a module of its own, `apps/desktop/src/daemon/gate-leftovers.ts` | None found | chosen: what a run left is a subject of its own (`docs/architecture.md` *Overall layout*), and the record and the failure name the leftovers in the same items, so the words of H2 and H3 stand beside the rule of H1 |
| Add the reading to `apps/desktop/src/daemon/gate-folder.ts` | The module of the run's folder answers for a second subject, the machine's processes | rejected: that module makes, reads and removes the folder and reads no process |
| Write the words of H2 and H3 in `apps/desktop/src/daemon/chain/says.ts`, beside the gate's other sentences | The items of H2 and H3 stand apart from the rule of H1 that decides what they name, so a change of what a leftover is named by changes two modules, and the work changes a path the screenshots run reads although no view's code changes | rejected: the items are the leftovers' subject, which the module of its own holds whole |
| The functions `gate-leftovers.ts` gives and their arguments | None: phase 2 calls them as phase 1 left them | left to the build: phase 2's builder stands on them, and reads them in `trail/phases/phase-1.md` under `## What this phase found` |
| Which test file holds the cases of the pane's chain command | `apps/desktop/test/chain-command-stages.test.ts` stands at 976 lines of the limit of 1,000 (`frame/design.md` *Grounding*, **The bound on a file's size**) | left to the build: no reader breaks on the file a case stands in, and the check of `scripts/file-sizes.mjs` holds the bound wherever the build puts them |
| Each further comment, docstring or case outside the policy root that states what a run does at its end or what stands above a run block, beyond those *Scope* item 7 names | A sentence the build did not re-word states the old account | left to the build: the proofer reads each one the build re-worded, and reads them in `trail/phases/phase-N.md` under `## What this phase found` |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The daemon's own gate names the processes each run left, in the record of a run that passed and in the failure of a run that failed. *Scope* items 1, 2, 4, 6 (the two operations on `docs/architecture.md` and `docs/architecture.ko.md`) and 7 for the files of items 2 and 4; H1, H2 and H3 for the daemon's chain | `pnpm run typecheck` in `apps/desktop`, and `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop` for each test file `node apps/desktop/scripts/tests-reading.mjs <paths>` names for the phase's paths (`docs/testing.md` *The runs of a work item*). On the real path: a case of the daemon's chain that runs the gate with the command `apps/desktop/test/left-child.ts` gives, which leaves a real process, reads it with the machine's `/bin/ps` and reads `trail/gate.md` as the head commits it (S1); its role sessions are stand-ins, and the gate's stage calls none of them | `8f15a5a4a` |
| 2 | H1, H2, H3 | A pane's chain command names its runs' leftovers as the daemon does, and the inspector reads that paragraph as a row. *Scope* items 3, 5, 6 (the two operations on `docs/aicd.md` and `docs/aicd.ko.md`) and 7 for the files of items 3 and 5 | `pnpm run typecheck` in `apps/desktop`, and `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop` for each test file the listing names for the phase's paths. On the real path: a case that runs the chain command's `gate` subcommand in a worktree with the command of `apps/desktop/test/left-child.ts` and reads the record it commits (S9); a case that reads `apps/desktop/role-bundle/agents/inspector.md` in the tree for the inspector's reading (S10). The inspector's reading under that text spawns an agent, so the orchestrator takes that run: a session whose plugin directory is a clone of the branch spawns the inspector on a work item whose `trail/gate.md` holds the paragraph of H2 | `621864d4f` |

## Overlap with the release

Read on 2026-12-21 from each issue (`gh issue view <N> --json body`), with no other frame committed or pushed at that date.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #603 (`feat/603-a-hold-for-load-names-the-leftovers-that-make-it`) | Both change the runs of `apps/desktop/src/daemon/daemon-gate.ts` and `apps/desktop/src/daemon/chain-command-stages.ts`, where a gate asks for its turn and runs again for load; #603's sentence names the leftovers this work's H1 defines | #602 | #603 reads `apps/desktop/src/daemon/gate-leftovers.ts` rather than defining a leftover a second time, and the milestone's description orders #602 first |
| #615 (`fix/615-a-killed-gates-notes-and-failures-folders-stay`) | Both change the end of a run in `apps/desktop/src/daemon/daemon-gate.ts` and `apps/desktop/src/daemon/chain-command-stages.ts`, where the folder is removed. This work changes the sentence of `docs/architecture.md` *Code runs the order, the orchestrator judges* on the folder's removal, and the sentence after it states the folder a killed run leaves, the subject of #615's issue | the one cleared first | Neither reads what the other adds. Where both change that paragraph, the later one merges the release branch and keeps both changes, as `skills/implement/SKILL.md` *Document layout* states for two operations on one section |
| #1620 (`feat/1620-a-suite-run-outside-a-gate-takes-a-folder-of-its-own`) | #1620 gives each run of `apps/desktop/scripts/test-in-electron.mjs` a folder of its own. Where a launcher runs inside a gate and makes that folder outside the `TMPDIR` the gate hands it, its leftovers' arguments no longer name the gate's folder, and H1 names them only by the group | no order | The two change no file in common by their issues. A launcher's folder made under the `TMPDIR` the launcher is handed keeps the gate's folder in its leftovers' arguments, so H1 is what #1620 reads where it places that folder |
| #1698, #1699 | none | no order | Their issues change the release's close, its settle and the open dialog, and no file this work changes |

## Operational impact

No migration, no new variable and no new dependency: the reading runs `/bin/ps`, which the daemon already runs. A record this build writes reads in an older build as prose (`frame/design.md` S11).

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-21 | What did the reading of the frame against the issue propose? 0 proposals; 0 agree, 0 agree with a change, 0 reject | The frame as the framer handed it back, committed with this row in the work item's first commit. Each part of the issue's ask, a process still in the gate's group or running under the run's folder, with its age and its CPU time, in the gate's record and in the chain's sentence, stands in *Scope* or in *Out* with grounds: the sentence after a passing gate is written over by the next stage at once, so the record names it there | `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
