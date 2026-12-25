# Implementation Plan: the folder's return is told whatever was composed

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Keep as told what a sent list carried: a list to every client replaces what was kept, a list to one client adds to it, and the read sends the lists where any reason kept is not the reason now | A client that was told another reason and has left since costs one list more than needed, and the next list to every client ends that | chosen: no client can stay on an old reason, whichever list told it, and composing keeps nothing. `frame/grounding.md` F1 and F4 |
| A module of its own for what was told | None: the daemon builds one more small part | chosen: `docs/architecture.md` *Overall layout* |
| Leave the cases that stand on a failed one as they are | A case that fails with the folder's return untold takes the later ones of its file with it, 30 s each | chosen: making them stand alone needs a page loaded anew before each case, and in `workflow-edit.test.ts` the commits of the earlier cases made again. The built-app layer would pay that at every run, and a page loaded anew is told the lists, so it would hide the fault these cases caught |
| How the module is asked and who builds it, and whether the `looked` case is one of its own or two | Nobody outside the daemon reads either | left to the build: no other person, program or later phase stands on it |
| A further statement of R1 outside `docs/` that its search did not print | A comment goes on saying that the composing keeps the reason | left to the build: the proofer stands on it, and reads what was found in `trail/phases/phase-1.md` under `## What this phase found` |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | Every window is told that a work item's folder went or came back, also where a window lost the focus, or one window alone was sent a list, before the daemon's next read. *Scope* items 1 to 3, R1 | `pnpm --filter @owlery/desktop run test:unit` with the files the change touches. The first promise of *Done when*, that no composing changes what is kept: S1 to S4 as cases of a real `Daemon` with real clients over its socket, no read running by itself, each shown red as its row says. The second, a case with `looked` between the return and the read: S1's. For S3 and S4 the list to one client is the answer to a `readLists` whose read of the pull request is held by the stand-in for `gh`, as `apps/desktop/test/chain-pull-request.test.ts` holds one, while the folder moves. S6: `file-edit.test.ts` and `workflow-edit.test.ts` whole, through the script `test:app`. Then one run that is not committed: the case E10 of `file-edit.test.ts` with a `blur` of the window sent right after the folder is put back, red at the base's daemon and green at HEAD. Its result goes into the phase record, since it is what stands for the hosted failure | f3631c146 |

## Overlap with the release

Read on 2026-12-26 in each worktree: the frames of the release's other work items stand, and the ones not named here change none of the files this work changes and no rule it reads.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1266 | `apps/desktop/src/daemon/daemon-clients.ts`, at the same three sends of the lists, and `daemon-wiring-clients.ts`. Its notices take the lists of each of them just before they are sent, which is the place this work keeps what was told | #1266 | It stood in its review rounds on that day, and this work was not built. The later one meets a conflict of a few lines at each send, and both acts stay. Neither changes what the other reads, so where this work is cleared first it merges without waiting |
| #470 | `apps/desktop/src/daemon/daemon-wiring-work-items.ts`, in other lines | either | No line of one is read by the other |
| #548 | none in its frame's *Scope*. It changes who reads the last look, and leaves the window's `looked` and the look's writing as they stand | either | This work takes from `looked` only what it kept by the way |

## Operational impact

None. No migration, setting, dependency or message changes.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
| 2026-12-26 | How the frame reads against the issue: it holds both items of *Done when* of the reopening, cuts none, and adds that a second window is told too where one window alone was sent a list | The frame as it stands in this work item's first commit, read against the issue | The plugin's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-26 | Which prefix the pull request's title takes: `fix:` | A window that says a folder is gone after it came back is a defect a person meets | `docs/roadmap.md` *Releases and the tracker*; the AgenticSeal plugin's `skills/commit-pr-convention/SKILL.md` |
