# Implementation Plan: a crafter shows a case red with git stash, whose list every worktree of the repository shares (#523)

## Technical context

The tree as read at `7748a144`.

- `apps/desktop/role-bundle/skills/agent-contract/SKILL.md`, rule 15 *A new case is not planted until it has been seen red*, and the place of the new rule 22 after rule 21. That every role holds the contract at every stage is `frame/design.md` *Grounding* G6.
- `apps/desktop/role-bundle/skills/verify/SKILL.md` *2. Able to fail*, and *A unit: a break by hand*, whose way rule 22 names for older code.
- `apps/desktop/role-bundle/agents/crafter.md` *The broad gate is not yours, and its label is*.
- `apps/desktop/test/role-bundle-shared-skills.test.ts`, the case that lists the contract's numbers (G10), and the bound on its size and its neighbours' (G11).
- `apps/desktop/src/daemon/daemon-role-sessions.ts` and `apps/desktop/src/daemon/role-grants.ts`, which this work leaves as they stand: where a crafter's commands write is G4, and that the daemon reads no command's text is G5.
- `apps/desktop/role-bundle/workflows/owl-chain.json`, which gives the fix pass no verify skill (G6).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A rule of its own in the contract, rule 22, that rule 15, `skills/verify/SKILL.md` *2. Able to fail* and `agents/crafter.md`'s run at the base cite | A party reads rule 15 and not rule 22. Rule 15 sends it there in the sentence that asks for the old code, so the failure needs a reader who stops mid-sentence. | chosen: the contract opens every role's rules file at every stage, so the crafter at a build and at a fix pass holds it, and a pane's session that makes a pass reaches it through `skills/implement/fix-pass.md`'s citation of rule 15 (G6). The class holds a member that is no new case, the run of a `new?` file at the base (G7), so the rule is not rule 15's alone. |
| A second paragraph of rule 15 alone | The crafter's run of a `new?` file at the base is no new case, so it reaches the base with no bar, and a crafter that reads rule 15 as the rule of new cases skips it there. | rejected |
| The rule in `agents/crafter.md` and `skills/verify/SKILL.md`, as the issue proposes | The fix-pass stage does not carry `skills/verify/SKILL.md` (G6), and a pane's session that makes a pass itself opens `agents/crafter.md` only at the rule `skills/implement/fix-pass.md` cites. Its red run then meets neither text. The two texts would also state one fact twice. | rejected |
| Keep the crafter's grant as it stands: its commands write the worktree, the common git folder less `hooks` and `config`, and its scratch folder | A crafter that ignores rule 22 can still write the stash in a role session of the daemon. The premise that keeps the grant, checked by reading `docs/architecture.md` *Agent adapters* and `apps/desktop/src/daemon/daemon-role-sessions.ts`: a commit in a linked worktree writes objects and its branch's ref in the common git folder, so the crafter needs that folder. | chosen: no narrower grant closes the defect, as the next two rows show. |
| Replace the grant: the sandbox refuses the crafter's commands the write of `refs/stash` and `logs/refs/stash` | A pop of another worktree's entry still writes that entry's files into the worktree, which the crafter must write, and fails only at the drop (G2). In a pane no sandbox of the daemon holds (G4). | rejected |
| Replace the grant: the sandbox refuses the read of `refs/stash` and `logs/refs/stash` | Once `git pack-refs --all`, which `git gc` runs, moves `refs/stash` into `packed-refs`, the pop applies and drops the entry with the reflog unreadable (G2). `packed-refs` holds every ref, so refusing it refuses the commit. | rejected |
| A permission rule of the launch that refuses a command whose text opens with `git stash` | The daemon's rule answers a command by the role and reads no text (G5), and a prefix misses `git -C <path> stash` and `sh -c 'git stash'`. A list of spellings is what `skills/core/SKILL.md` *The rule a mechanism is kept against* bars a script from holding. | rejected |
| Name `git worktree add` in the scratch folder as a way to older code, as the issue proposes | The daemon removes the session's scratch folder when its process ends, and the entry stays in every worktree's `git worktree list` as prunable (G3). The command writes the list the repository's worktrees and the daemon read. | rejected |
| The wording of rule 22's heading and sentences, and the place in each citing sentence where the citation stands | | left to the build: no reader breaks on either way, since the case of `frame/design.md` *Scope* item 6 reads the content that rows S1 to S3 state, and every other text cites the rule by its number. |
| A place of the bundle that sends a party to run code at another commit in words the search of G7 did not match | | left to the build: the proofer reads each such place the build found and what it did with it in `trail/phases/phase-1.md` under `## What this phase found`. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The contract gains a rule that every party reaches older code without writing what the repository's other worktrees read, the stash first among them, and the three texts that ask for older code send the reader to it. `frame/design.md` *Scope* items 1 to 6. | Each test file that `node apps/desktop/scripts/tests-reading.mjs <each path the phase changed>`, run from the repository's top, names, each run in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>` (in a role session of the daemon, in the `TMPDIR` form `docs/testing.md` *The runs of a work item* gives); `pnpm run typecheck`; and `OWLERY_BACKGROUND=1 pnpm run test:app`, since the `test:app` entry of `Check inputs` in `agentory/config.json` selects `apps/desktop/role-bundle/`, taken through the runner as a command of `Heavy commands`. Rows S1 to S4 of `frame/design.md` *User scenarios & acceptance*, each a promise a file of the tree states: the case of *Scope* item 6 and the case of item 5, each reading the bundle's files in the tree. Row S5 is read by the round. | `eda2ca00` |

## Overlap with the release

The spawn names #977, #67, #619 and #869. Only #869 meets this work.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #869 | Its issue, read on 2026-12-07, asks that the daemon place a fix pass's close blocks in the round record. `apps/desktop/role-bundle/agents/crafter.md` *Job* and *Order of work* step 9, and `apps/desktop/role-bundle/skills/implement/fix-pass.md`, state those blocks as the crafter's act at `7748a144`, so the two items meet in `agents/crafter.md` and in the role bundle's cases where #869 changes those texts. This work changes another paragraph of `agents/crafter.md`, *The broad gate is not yours, and its label is*. Its branch at `30658e52`, read on 2026-12-07, holds its `routing.md` alone and no frame. | #523 | This work's diff is a rule, three citations and two cases, so it is likelier to be cleared first. #869 takes it by merging the base, and any conflict stands in separate paragraphs of one file, which #869's rounds read anyway. |

#977 (read at `4db7c5cd`, and its side branch at `12f9ccd4`, on 2026-12-07) changes `apps/desktop/test/role-bundle-app.test.ts` and `docs/testing.md` *Waits*; this work adds no wait and changes neither file. #67 (read at `bb175401`) changes no file of the role bundle and no role-bundle case. #619 (read at `ad0b3812`) holds its `routing.md` alone, and its issue is the install of Electron in a new worktree. None of the three meets this work.

## Operational impact

None: no migration, no variable, no dependency. The bundle ships inside the app, so the role sessions of the first build that holds this work carry rule 22, and a session of an earlier build carries the bundle it was built with.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-07 | What did the reading of the frame against the issue propose? 0 proposals: 0 agreed, 0 agreed with a change, 0 rejected. The issue names a text-only home (`agents/crafter.md`, `skills/verify/SKILL.md`) and a sandbox refusal as options; the frame puts the rule in the bundle's contract, which every stage's rules file carries, cites it from both texts and rule 15, and rejects the sandbox on a probe that showed it does not stop another worktree's entry from being applied. | the frame as the framer left it on `7748a144`, uncommitted, committed with this row | `skills/implement/orchestration.md` *The frame is read against the issue at the spawn* |
| 2026-12-07 | Which rows move out: the two candidates of *What the daemon could do beyond the issue* are filed as #994 (the stash list read around each role session, milestone 9) and #995 (a repository's stash entries in the window, milestone 7); the AgenticSeal issue the frame owes beside this one is AgenticSeal#1868. | `frame/design.md` *What the daemon could do beyond the issue* | `CLAUDE.md` *Framing and research* |
| 2026-12-07 | Phase 1, judged by the orchestrator: the build holds to the frame, with contract rule 22 and its three citations, and the case that holds them; no `chosen` row changed and no frame statement is false, so no fold is owed. `test:app` after the white-space re-wrap of three citing paragraphs is left to the broad gate, which runs at the head the inspection reads. The rounds start. | `trail/phases/phase-1.md`; the phase's hand-back | `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* |
