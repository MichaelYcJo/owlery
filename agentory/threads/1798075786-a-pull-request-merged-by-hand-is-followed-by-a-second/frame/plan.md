# Implementation Plan: a branch's merged pull request is looked for before another opens

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Change what produces the defect: right before a create, list the merged pull requests of the branch's name, whether or not the work item stores one | The merge comes in the instant between that list and the create: a second pull request opens, as with a stored one today | chosen: it extends the read #1892 put there, both callers pass it, and it costs one call for each pull request opened (`frame/grounding.md` G2, G7). |
| Tell the branch's own merged work by when it merged, after the work item was made (amended 2026-12-24 by the orchestrator, by `trail/rounds/round-1.md`), and by what the branch holds: a commit of the pull request that the work's start lacks, and not its merge commit, in this repository alone | A person merges the base into the branch after the merge, while the chain runs: the branch then goes on from the merge, and the stage opens a pull request for what came after it | chosen: git reads it exactly after each of GitHub's three merges (G4), it held on GitHub's own answers with a work merged in two parts (G5), and that branch looks the same as a next part, which has to open. |
| Take one that merged into another base than the work item's too | A person merges the branch by hand into a second base first: the stage opens none into the first | chosen: the look follows an open pull request of the branch whatever its base, and a merge ends the work item there too. |
| A list or a read that fails opens nothing | GitHub answers the push and the first list and then not the second: the stage fails, and the person presses "Retry pull request" | chosen: it is what the read of a stored one does, and the create needs GitHub too. |
| `merged-of-branch.ts` as a module of its own, called by `merged-meanwhile.ts`, which stores | None | chosen: `frame/grounding.md` *Alternatives dropped* names the files it would grow. |
| The list keeps `gh`'s own limit of 30 | A branch name with more than 30 merged pull requests, this branch's not among the newest | chosen: GitHub refuses the query at 100 (G7). |
| The words of the new sentences | None | left to the build: S1, S2 and S5 say what each states, no program reads one, and the cases pin them. |
| How the head, the names and the work item's start reach the read, and how git is asked | None | left to the build: no other module reads them. |
| Whether the stand-in for `gh` answers the list of merged pull requests by a kind of its own in `GH_CALLS`, or by a field of the list's answer | None | left to the build: only cases read it. |
| Each further case that counts the calls of a sending that opens a pull request, and each further comment that says what is asked before a create | A case or a statement the phase does not reach | left to the build: read by the proofer in `trail/phases/phase-1.md` under `## What this phase found`. *Scope* items 6 and 7, `## Removes` and G8 name the ones the frame found. |

## Phases

The narrow runs are `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and, of the test files that `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints from the repository's top, those that send a head or count the calls of `gh`, each run in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>`: the files G8 names, `daemon-prerequisites`, `daemon-bring-up`, `watch-merge`, `gh-stand-in` and `file-sizes` among them. The rest of the list is the broad gate's. The suites are `pnpm --filter @owlery/desktop run test:unit` and `pnpm --filter @owlery/desktop run test:app`.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A chain or a press opens no pull request for a branch whose own pull request merged by hand, and a next part of a work merged in parts still opens its own. *Scope* items 1 to 8, S1 to S10, both rows of `## Removes`, and every item of `## Rule changes` in both editions. | The narrow runs, files of `test:unit`. `apps/desktop/test/open-pull-request-view.test.ts` is the file of `test:app` that changes, and the broad gate runs that suite. For the first *Done when* item, the case of S1 on a running daemon and real git, with a stand-in for `gh` alone, shown red against the code before the change. For the second, the cases of S3, each shown red with the test of the merge commit removed where the branch holds a commit of the pull request, and with the test of the commits removed where the branch holds neither. On the real path, with the machine's own `gh` behind a wrapper that lets `pr list` and `pr view` through and refuses every other call: a daemon on a temporary clone of this repository whose `origin` fetches from GitHub and pushes to a bare local remote. A cleared work item on #1914's branch name, at a head that holds #1914's head commit, stops at its pull request stage naming #1914 and stores its merge. One on #1813's branch name at a head that holds #1818's head commit reaches the create, which the wrapper refuses and notes. | 68ea6619f |

The phase is one crafter's spawn: one new module, one method that calls it, a field of the push's name, the cases and four sentences of a document. No cut is needed.

## Overlap with the release

Read on 2026-12-24. The designs of #1922, #1807, #1926, #1928 and #1008 were begun and named no file yet, and #1907 had none, so their files are those their issues name.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1008 (with #1788, #1847) | Perhaps `apps/desktop/test/chain-run.ts` or a case of `apps/desktop/test/chain-pull-request.test.ts` or `apps/desktop/test/daemon-open-pull-request.test.ts`, where a case reads too early. | #1899 | It is the smaller change, and a case it adds is then under #1008's reading. |
| #1926 (with #1873) | Perhaps `apps/desktop/src/daemon/github.ts`, in the writing of an upstream, which this work reads and does not change. | whichever is cleared first | No rule of one reads the other's. |
| #1807 (with #660), #1922, #1907 | Another paragraph of the section *Code runs the order, the orchestrator judges* of `docs/architecture.md` at most. Their code is the records and their commits, the readers of a removed folder, and the reads of a lapse. | whichever is cleared first | No source file is shared. |
| #1301 | Other paragraphs of `docs/architecture.md` and its Korean edition. | #1301 | It belongs to the release before. |
| #1928 (with #1778) | None: the dialog that opens a release. | whichever is cleared first | No file is shared. |

Nothing merges into the release branch before `v0.19.3` is tagged (`routing.md`).

## Operational impact

No migration, no environment variable and no dependency. Each pull request Owlery opens for a work item costs one more call of the person's `gh`, or two more where the branch was pushed under another name. The work carries no version move. One comment of `apps/desktop/src/shared/protocol-github.ts` changes, which stands under `screenshots` of `Check inputs` in `agentory/config.json`, so that run is owed once, and the work item commits no shot.

Which prefix the pull request's title takes: `fix:`.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-24 | Which prefix the pull request's title takes: `fix:`. | #1899 reports a second pull request nobody asked for, and the work adds no capability. | `docs/roadmap.md` *Releases and the tracker* |
