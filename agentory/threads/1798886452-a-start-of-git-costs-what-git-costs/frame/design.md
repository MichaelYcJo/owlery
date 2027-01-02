# Design: a start of git costs what git costs

The tree as read at `de0ca23b4`. The orchestrator planned this work in `frame/plan.md` before the build and wrote no design beside it. This file was written on 2027-01-02 after review round 3, from that plan, the issue and what the build recorded. It decides nothing that they do not hold.

## Scope

1. **A start of `git` or `gh` keeps, between two starts, the ways it found along the folders of `PATH`**, and asks the disk only whether each thing those ways stand on is what it was (A1, A2). What a way stands on, and which ways are not kept, is one subject, `apps/desktop/src/daemon/path-ways.ts`.
2. **The reader of a push sees each folder on a way** (A3), since a worktree that git lists counts there whatever stands in it, as #2292 has it.

Out: the bound of the issue's first *Done when* item, at most twice the CPU of a start with two folders. The build did not reach it. The work is a part of #2290, and the issue stays open for the item, as `gaps.md` and *Judgments of the run* in `frame/plan.md` say. The bound itself stays as the issue gives it.

### Cases left out

One case gives another result than the base: a change made beneath a disk that is mounted as a union over a folder of a way, which A2 names and `gaps.md` tells. Everywhere else, where nothing can be kept, a start costs what it cost before and sees what it saw.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1 a start after nothing changed | `PATH` names 47 folders and a start has read them. The next start takes a fifth to a quarter of the CPU it took at the base | the measurements in `trail/phases/phase-1.md` and in the close of round 1's finding 1 |
| A2 a start after a change | Between two starts a folder of `PATH`, a link on the way to one, or a `git` or a `gh` in one is added, replaced or taken away. The second start sees it, on each kind of disk. A change made beneath a disk mounted as a union over such a folder is not seen | `apps/desktop/test/path-ways.test.ts` and `apps/desktop/test/worktree-starts.test.ts`; `gaps.md` for the union mount |
| A3 a push beside a worktree that lost its `.git` | git's configuration names a program in a registered worktree with no `.git`. Owlery's push for a pull request runs the main checkout's in its place, as at the base | `apps/desktop/test/git-apart.test.ts` |
| A4 a folder that does not answer | A folder of `PATH` stands on a disk that hangs. A start ends at its limit, holds one look at most, and never the daemon's thread, as at the base | `apps/desktop/test/path-ways.test.ts` |

## User flow

The work changes no flow a user follows.

## Data & interfaces

The work has no handover to a later phase or another program.

## Rule changes

The work changes no rule: `docs/architecture.md` *Agent adapters* keeps its words on where a `git` starts, and its check line names one more file, in both editions.

## Statements of a rewritten fact

- nothing
  why: no document states how often a start reads the folders of `PATH`

## Removes

- nothing
  why: the walk of `read-steps.ts` moved to `path-ways.ts` with its one reader

Framed 2027-01-02 by the orchestrator: the plan before the build, this file after it.
