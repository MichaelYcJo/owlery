# Implementation Plan: a refused read tells that the folder went (#1225)

## Grounding

What produces the symptom stands in this repository, in two places, and was shown by runs on one Mac on 2026-12-27:

- `apps/desktop/src/daemon/daemon-reads.ts#readCommits` compares what holds a work item every 3 s and sees a folder only where it stands or not at that moment. A folder that went and came back between two reads leaves nothing to tell.
- `apps/desktop/src/daemon/hand-save.ts#editOf` turns a git that could not start, "spawn git ENOENT", into an answer that says the file is read-only, and the reading of a draft does the same, so the window takes a refusal for an answer.

S12 and S16 of `apps/desktop/test/workflow-edit.test.ts`, looped as the file runs them, stood still in 1 round of 40: S12 had ended before the list of its commit, which came as S16 renamed the folder, so the tree's reads were refused, the file read as read-only by git's failure, and S16 put the folder back before any read of the counts. The page then stood as the hosted run left it: no row `agentory`, a head that says the folder is gone, and no list until the next commit. With the commit and the rename set at one another on purpose it stood still in the first round of 5 and the second of 4, and with a trial of this change in none of 24. That the hosted run took this order is inferred from its end state, since its log holds no list.

Excluded by runs: a read that is never answered (422 asks over 60 renames, each answered, the slowest in 4.5 s), an exception in the page, and a daemon whose reads stand still.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A refused read tells the lists, and a read whose folder moved is refused or made again | a folder that goes under a read of a large change is read twice | chosen: the window's one way to ask again is a list whose reason moved, and the refusal is the moment the daemon knows |
| The window asks a refused read again on a timer | a folder that stays gone is asked for as long as the tab stands, in every window | rejected |
| The daemon watches each worktree's folder | a watcher for each work item, which the rule on what Owlery spends in memory weighs against, for a state a read meets anyway | rejected |
| A longer wait or a rerun of S16 | the page stands still until a commit, however long the case waits | rejected: it answers the symptom |
| Whether a move of the folder is told by the time of its last change, by the failure of the read or by both | the first reads again where a new entry stands at the worktree's top | `left to the build`: S3 to S5 fix what a client is answered and what a read costs |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | *Scope* items 1 to 3, S1 to S6, R1 and the row of *Rule changes* | in `apps/desktop`: `node scripts/test-in-electron.mjs test/<file>` for each file `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, the built-app files `test/workflow-edit.test.ts` and `test/file-edit.test.ts` among them; a loop of S12 and S16 in their steps, 24 rounds with none that stands still, outside the tree; `pnpm run typecheck`; `node scripts/documents-check.mjs` | d119c8a55 |

## Overlap with the release

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #2071 | none: it changes the dialogs that remove work and their cases | either | no file is shared |
| #2073 | none: it changes `.github/workflows/check.yml` and `docs/testing.md` | either | neither reads what the other writes |

## Operational impact

None.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-27 | Which prefix the pull request's title takes: `fix:`. A file and a tree that stood refused after their folder came back are read again. | the diff: the daemon's answers to a read of a worktree | the plugin's `skills/commit-pr-convention/SKILL.md`, *Commit messages* |
