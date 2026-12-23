# Implementation Plan: a chain reads its pull request before each stage

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Change what produces the defect: the chain reads its stored pull request from GitHub at each turn, before anything else of the turn, and before each stage that starts later in it | GitHub answers slowly: each turn waits up to the limit of a call, and longer where the head's checks owe further calls (`frame/grounding.md` G8) | chosen: three places serve every start and every stage, the top of a turn, the start of a session and the start of a check's run (G6), and the state the chain decides from is then read and not remembered. |
| A turn's read that fails lets the chain go on | The pull request had merged: stages run on a merged branch until a read answers | chosen: rounds and gates need no GitHub, and the read before the create still holds back the second pull request. |
| The sending reads the stored pull request again right before `gh pr create`, and a merge or a failed read opens nothing | The merge comes in the instant between that read and the create: GitHub offers no create that is refused after a merge, so a second one opens. A stored pull request that can no longer be read at all, as after the repository moved out of the person's reach, holds back a new one until it can | chosen: it closes the window to one call, and costs a call only where another pull request would open beside a stored one. |
| The chain a merge ends is `stopped`, and not at the end of its route | The line waits for the person until the work item is archived | chosen: it is what the daemon does today where the merge came while the chain rested (G10). |
| The whole read of a pull request, stored through the one store the other places use | One read can take a few calls (G8) | chosen: the settle, the carry of a late reversal and the hold of a build read the merge commit and the head, and the watch never reads a merged pull request again. |
| `merged-meanwhile.ts` as a module of its own | None | chosen: `frame/grounding.md` *Alternatives dropped* names the files it would grow. |
| One pull request, for #1892 alone | None | chosen: #1510 leaves nothing to build (G2, G3). |
| The words of the new sentences | None | left to the build: S1, S7 and S9 say what each states, no program reads one, and the cases of the phase pin them. |
| Whether the module is given `gh` and the store as functions or as the subject's own parts | None | left to the build: no other module reads it. |
| Whether the read's extra answer, when GitHub last changed the pull request, also starts a last read of its comments | A comment written right before the merge is not listed in the window | left to the build: comments of a pull request that is not open hold no line, and no program reads them. |
| Each further comment or case that states that a running chain's pull request is read by nobody, or counts a running chain's calls of `gh` | A statement the phase does not reach | left to the build: read by the proofer in `trail/phases/phase-1.md` under `## What this phase found`. *Scope* items 5 and 6 and `## Removes` name the ones the frame's search gave. |

## Phases

The narrow runs are `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and, of the test files that `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints from the repository's top, those that start a chain or call the sending, each run in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>`. That command prints 240 files for the four large sources at `e5d831c61`, so the whole list is the broad gate's. The files that start a chain on a stored pull request there are `chain-pull-request`, `chain-pull-request-fork`, `daemon-bring-up`, `daemon-line-comments`, `daemon-merge-pull-request`, `daemon-new-inspection`, `daemon-open-pull-request`, `daemon-prerequisites`, `daemon-pull-request-retry`, `daemon-stage-turn`, `daemon-usage-hold` and `watch-merge`. The suites are `pnpm --filter @owlery/desktop run test:unit` and `pnpm --filter @owlery/desktop run test:app`.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A chain whose pull request merged on GitHub stops before its next stage, a start after the merge runs none, and neither the chain nor a press opens a second pull request. *Scope* items 1 to 7, S1 to S12, both rows of `## Removes`, and every item of `## Rule changes` in both editions. | The narrow runs, files of `test:unit`. No file of `test:app` is expected to change, and the broad gate runs that suite. For both *Done when* items of #1892, the cases of S1 and S2 on a running daemon and real git, with a stand-in for `gh` alone, each shown red against the code before the change. On the real path, with the machine's own `gh`, which only reads: a daemon on a temporary repository with a cleared work item whose store holds pull request #1896 of this repository, by its address, as closed, so the watch does not read it first. A start stops the chain with the sentence and stores the merge commit GitHub gives, and the repository's bare remote takes no push. | 498555455 |

The phase is one crafter's spawn. Where it grows past one, the cut is the read before the create (*Scope* item 2, S7 to S9), which stands alone and merges second.

## Overlap with the release

Read on 2026-12-24. #1875 had its whole frame in its worktree, not committed; #1876, #1271 and #1855 had a design begun; #1894 and #1884 had none, so their files are those their issues name.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1894 | `apps/desktop/src/daemon/daemon-pull-request.ts`, in the watch's merge read; this work changes the stage there. Perhaps a sentence of the same section of `docs/architecture.md`, on the turn of a base. | #1894 | It is the smaller change, and no rule of one reads the other's. |
| #1884 (with #1878, #1877) | `apps/desktop/src/daemon/daemon-pull-request.ts` and `apps/desktop/src/daemon/pull-request-watch.ts`, on who is read. Both add a reason a pull request is read outside the watch, and the first file has 37 lines left. | #1892 | It is the smaller change, and #1884 can read a merge through what this work stores. |
| #1875 | `apps/desktop/src/daemon/daemon-chain-start.ts` at most, which this work reads and does not change; another paragraph of the same section of `docs/architecture.md`. | whichever is cleared first | No rule of one reads the other's. |
| #1876, #1271 (with #1084), #1855 (with #1538) | None: a pane's input, the start of a daemon and an app, and the window's lists. | whichever is cleared first | No file is shared. |

Nothing merges into the release branch before `v0.19.1` is tagged (`routing.md`).

## Operational impact

No migration, no environment variable and no dependency. A chain whose work item stores a pull request asks GitHub once before each stage through the person's `gh`. The work carries no version move. The comment changed in `apps/desktop/src/shared/protocol-chain.ts`, and a sentence where the build puts one into `apps/desktop/src/daemon/chain/says.ts`, stand under paths that `screenshots` of `Check inputs` in `agentory/config.json` selects, though nothing the window draws changes, so the orchestrator takes that run once and the work item commits no shot.

Which prefix the pull request's title takes: `fix:`.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-24 | Which prefix the pull request's title takes: `fix:`. | #1892 reports a second pull request nobody asked for, and the work adds no capability. | `docs/roadmap.md` *Releases and the tracker* |
