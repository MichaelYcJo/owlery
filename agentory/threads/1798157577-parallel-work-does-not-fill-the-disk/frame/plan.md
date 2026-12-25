# Implementation Plan: parallel work does not fill the disk

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A role session clones with `git clone --shared` | A clone reads the repository's objects, so a removal of unreachable objects there could break a clone. The clone stands at a commit the work item's branch holds, and goes with its session | chosen: it takes away nine tenths of what a clone writes (F3, F4) and is a change of texts |
| The daemon removes a left scratch folder once no process's command line names it | A command that lost its session and does not name the folder loses its files, as it does today at a session's end | chosen: it needs no stored state, and it reaches the folders older builds left (F11) |
| The daemon looks again after each session's end and at each read of the disk under the hold | A look that finds only this daemon's folders reads no process | chosen: a folder kept at the start by L2 or L6 would otherwise stay until the next start, and could itself be what holds the disk |
| The hold is on headless sessions alone, in the queue they have | The disk still falls under what runs already | chosen: it is the least that keeps Owlery's unattended work from adding to a full disk, and the queue already lists, orders, stops and shows what waits (F10) |
| The person sets the number in the Machine dialog, and 0 turns the hold off | A person who sets it above the disk's size holds every session. The sentence at the foot names the number and where it stands | chosen: a person whose disk is always near 10 GB needs a way on that is asked once, and the path of a cap stands (F13) |
| Every reader of the fixed 10 GB takes the person's number | A person who lowers it also gets a ready worktree and a larger proposal of worktrees | chosen: one fact with two values would have the dialog and the form contradict each other |
| The disk the hold reads is the worktrees' | With `OWLERY_WORKTREES` on another volume, the scratch folders stand on a disk the hold does not read | chosen: it is the disk the dialog and the form state, and by default both stand on one volume |
| A held chain stays in the group of work in progress, and keeps the Mac awake as a running chain does | A person who is away is not notified of a hold only they can end | chosen: a chain held at the usage limit stands in that group too, and a sleeping Mac would not see the disk free again. *What the daemon could do beyond the issue* names the notification |
| The full text of the sentences, apart from "Waiting for disk space" and "Disk kept free" | | left to the build: no program matches them, and D2 and N1 say what each tells |
| How often the disk is read while the hold stands, and what sets off a further `machine` message for a changed figure | | left to the build: D3's minute is the only bound a person sees |
| How a look runs beside the daemon's start and its close | | left to the build: L1 says the start waits for none of it, and L6 says what a cut look leaves |
| Each further statement of a rewritten fact outside the policy root | | left to the build: the proofer reads what was found and changed in the phase record `trail/phases/phase-N.md` under `## What this phase found` |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | What Owlery's own sessions write and leave: a session's clone copies no objects, and a folder a dead daemon left goes. *Scope* items 1 and 2, R1, R2, the rows of `## Removes`, and the items of `## Rule changes` on *Agent adapters* and *에이전트 어댑터* | `pnpm --filter @owlery/desktop run test:unit <the touched files>`. C1 on the real path: `pnpm --filter @owlery/desktop run role:refusal`, `role:refusal:inspector` and `role:refusal:framer`, the person's own CLI in its real sandbox against the suite's stand-in for the model, which costs nothing. Where the crafter's session cannot start the CLI, the orchestrator takes these runs, bounded at 15 minutes for the three: the app's build, then one session for each. No limit outside the repository bounds them, since no model and no GitHub is asked. C2: the cases that read the two texts in the tree, and `git grep -n -F -e '--no-local' -- apps/desktop/role-bundle`, which prints nothing at this phase's close. L1 on the real path: the built app started on a run folder that holds a left scratch folder, with the real `ps` | 035548f37 |
| 2 | nothing | The person sees and sets how much disk is kept free, and every reader of the 10 GB takes it. *Scope* item 3, H1, R3, and the items of `## Rule changes` on the number: the list of the limits, the three places that say 10 GB in *Memory design*, the form's warning and the dialog's row, in both editions | `pnpm --filter @owlery/desktop run test:unit <the touched files>` and `pnpm --filter @owlery/desktop run test:app <the touched files>`. N1 to N3 on the real path: the built app, its Machine dialog, a Save and a restart of the daemon | 9287ca62c |
| 3 | H1 | No session starts on a disk that is nearly full, the work item says so, and the person has a way on. *Scope* item 4, H2, R4, the two `add` items of `## Rule changes`, and its items on the queue's line and on "Waiting for disk space" in both editions of `docs/design.md`; `user-flow.md` once no round follows | The suites of phase 2, and `pnpm --filter @owlery/desktop run screenshots` once, since the window's drawing changes. D1 to D4 on the real path: the built app with the machine's real reading and no `OWLERY_MACHINE`, the number set above what is free, a chain that then waits, and the number lowered, at which its stage starts. The session's start is the hold's end, so the stand-in for the CLI serves the run | 93a8a2079 |

Phase 1 stands and merges on its own. Phases 2 and 3 are one change to a person, and phase 2 merges alone only as a setting of what is there today.

## Overlap with the release

Read on 2026-12-25. The frames of #1094, #285 and #469 held a skeleton then, so their rows stand on their issues.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #285 | `docs/architecture.md` *Agent adapters* and its Korean edition, the paragraph on the sandbox; `apps/desktop/src/daemon/daemon-role-sessions.ts`, where the places of a session's commands are read; the run `role:refusal` | #285 | It changes what the sandbox refuses, and C1's run has to pass under that. This work changes one sentence of the paragraph and moves two units beside its change |
| #469 | the same section and the same run, on what the file tools write | #469 | As for #285 |
| #703, #735 | `pr-check/` reads `## Rule changes`, whose form in this frame is the one it reads today | #703, #735 | That work keeps this form, and nothing here reads what it adds. Either order costs nothing |

Neither #285 nor #469 is a prerequisite: where this work is cleared first, it merges first, and theirs take the paragraph's new sentence in. #1094 changes a repository's settings and the setup's run, and #1696 the close of a release, and neither meets this work.

Of release 0.19.7, #1981 changes `apps/desktop/src/daemon/daemon-wiring-sessions.ts`, `apps/desktop/src/daemon/daemon-parts.ts` and `apps/desktop/src/daemon/daemon.ts`, where this work wires its two modules, and #705 changes `apps/desktop/src/shared/protocol.ts`. #1977 and #1969 change other sections of `docs/architecture.md`. All four merge before this work, and the build starts on a base that holds them.

## Operational impact

No migration, no new dependency and no new environment variable. A Mac with less than 10 GB free holds the next stage of each chain from the first start of this build, until space is free or the person lowers "Disk kept free". The first start also removes the scratch folders earlier builds left. This work carries no version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-25 | What the reading of the frame against the issue proposed: 0 proposals. The issue has no Done when and lists three things the daemon could do; the frame takes the producers first, then the hold for headless sessions, and cuts the hold of heavy commands and of creations and the list of what holds the disk, each with its grounds in the frame. The build starts once release 0.19.7's items have merged, since #1981 and #705 change files it uses. | The frame as it stands in this work item's first commit, read against the issue | The plugin's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-25 | Which prefix the pull request's title takes: `fix:` | A person's machine fills through Owlery's own sessions; the number and the hold serve that repair. | `docs/roadmap.md` *Releases and the tracker*; the AgenticSeal plugin's `skills/commit-pr-convention/SKILL.md` |
