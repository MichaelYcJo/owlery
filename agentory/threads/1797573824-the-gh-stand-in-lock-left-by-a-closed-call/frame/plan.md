# Implementation Plan: a call the close ends between the gh stand-in's lock and its first trap leaves the lock, and every later call waits (#1493)

## Technical context

The tree as read at `d0c815568`.

- `apps/desktop/test/chain-run.ts`, the script `writeGhStandIn` writes: where the lock is taken and the first trap armed (`frame/design.md` G1, G8).
- `apps/desktop/test/gh-stand-in.test.ts`: the stand-in's cases, with the helpers that start a call `detached` and end it as the daemon's close does (G3).
- `apps/desktop/src/daemon/github.ts`: how the daemon ends a call and words its end, which the work does not change (G2).
- `apps/desktop/package.json` and `.github/workflows/owlery-inspection.yml`, with `apps/desktop/test/records-place-workflow-text.test.ts` that reads them together (G5).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Take the lock in a subshell that ignores SIGTERM, with a trap armed before the wait that notes an end, and let the lock go where the noted end stands once the second trap is armed (round 3's lines, G8) | A signal that lands in the subshell before it ignores the signal ends the subshell with a code past 128 before its `mkdir` ran, so it made no lock, and the wait's next test of the noted end exits with 143. A call whose subshell's `mkdir` made the lock leaves the wait, arms the second trap and lets the lock go. G1's probe ran the three ends. | chosen: it closes the window by the same means the script already uses for the lock's release after the count, so one form takes and lets go the lock, and it keeps every end the script has where no signal comes (S3, S4). |
| Arm the first trap, which removes the lock, before the lock's wait | A call ended while it waits at a lock another call holds runs the trap's `rmdir` and removes that other call's lock, and a third call then takes the number the holder is about to write. | rejected: it trades a lock left standing for a lock taken from its holder, which S2 refuses. |
| Replace the folder lock with a lock the system lets go when its holder ends, such as a file-descriptor lock | The script runs under macOS's `/bin/sh`, which offers no `flock` command (G7), so the lock would need a helper program of the suite's own, started for each call, and every case that counts the stand-in's processes or holds a call in its lock would change with it. The folder lock stays on the premise that a call that arms its trap before it can hold the lock always lets it go on SIGTERM, which G1's probe showed. | rejected: the premise that keeps the folder lock holds once the trap stands first. |
| A waiter that removes a lock older than a time | Under a loaded machine a live holder keeps the lock past the time, a waiter removes it, and two calls take one number. What produces the lock left standing is the call's end before its trap (G1), which a time does not change. | rejected: it answers the symptom with a time and breaks the lock's one holder. |
| Where the first trap is armed, as long as it stands before the lock's wait | Either way, the lines before the wait run builtins only and take no lock, so a signal there ends a call that holds nothing, and no case can open a step between them. | left to the build: no other program and no later phase reads which builtin line arms it. |
| Whether the release at a noted end, once the second trap stands, runs in a subshell that ignores the signal, as the release after the count does | The daemon sends one SIGTERM per close and its kill is SIGKILL (G2), so no second SIGTERM reaches the call to end that release. | left to the build: no program sends a call a second SIGTERM, so either form lets the lock go once. |
| The wording of the script's comments and of the test file's header comment, and how the two cases of *Scope* item 2 are written | The comments state what the script does, and the cases hold S1 and S2. | left to the build: no program reads the wording, and the proofer reads it against H1. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The suite's stand-in for `gh` lets its lock go when the daemon's close ends a call around the lock's `mkdir`, so later calls no longer wait forever, and the app's version and the pull request check's pin move to the release's version. *Scope* items 1 to 4; H1, H2. The commit that closes the phase adds `changelog.md` with the version move. | In `apps/desktop`: `node scripts/test-in-electron.mjs test/gh-stand-in.test.ts`, and once more as `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/gh-stand-in.test.ts`. The files of the layers `logic`, `process`, `daemon` and `pty` that `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/chain-run.ts apps/desktop/test/gh-stand-in.test.ts` prints, with `test/records-place-workflow-text.test.ts`, as `node scripts/test-in-electron.mjs <files>`. The built-app files once at the phase's end as `OWLERY_BACKGROUND=1 pnpm run test:app`, since `apps/desktop/package.json` is an input of `test:app` (G5), which runs the built-app files that read `chain-run.ts` among them. `pnpm run typecheck`. At the repository's top, `pnpm install --frozen-lockfile` once after the version move, since `apps/desktop/package.json` is an input of `install` (G5). For `apps/desktop/package.json` the listing prints every test file (G5), which is the broad gate's run, the orchestrator's (contract rule 2). Red: the cases of S1 and S2 with `agentic red --from <the commit before the change> --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/gh-stand-in.test.ts" apps/desktop/test/chain-run.ts`, each failing on the call's end by the signal. The run on the real path of the issue's first and second *Done when* items: `test/gh-stand-in.test.ts` run through the launcher above, whose wrapper sources the stand-in under `/bin/sh` and whose cases end a call with SIGTERM to its group as the daemon's close does (G2). Of its third: the run of the readers above. The run on the real path of the pin, at most 1 minute: the two clone commands of H2 run in the crafter's scratch directory against GitHub, where the clone of the tag fails while no tag `v0.10.3` stands (G5) and the clone of the release branch succeeds. The clone of the tag is a later act: the orchestrator runs it at the close of the release, after it pushes the tag `v0.10.3`, and reads exit 0 and a tree holding `agentory`, `apps` and `docs`. | 6fac9df5a |

## Overlap with the release

Read on 2026-12-18 with `git branch -r` after `git fetch --all --prune`: no sibling of the release had a branch on `origin` but #1335's, which changes `apps/desktop/test/merge-pull-request-cases.ts` alone (`git diff --stat` against `origin/release/v0.10.3`), and #1335's pull request #1497 stood open into `release/v0.10.2` (`gh pr view 1497`). Each other row reads the item's issue. This item carries the release's version move, so it merges first in every row, and each later item merges the release branch and takes H2.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| Each other item of the release | `apps/desktop/package.json` `version` and `.github/workflows/owlery-inspection.yml`, which `apps/desktop/test/records-place-workflow-text.test.ts` reads together (G5) | #1493 | The release's first pull request carries the version move (`docs/roadmap.md` *Releases and the tracker*), and the spawn gives it to this item. |
| #1480 | `apps/desktop/src/daemon/records-place.ts`, whose setup text #1480's issue changes, writes the workflow text that H2 holds `.github/workflows/owlery-inspection.yml` to. | #1493 | This item carries the version move and changes no line of `records-place.ts`. Where #1480 changes the workflow text, it rewrites the workflow for the version the release branch holds, and `records-place-workflow-text.test.ts` holds the two together. |
| #1335 | Its cases of `apps/desktop/test/merge-pull-request-cases.ts` count the calls of the stand-in this item changes, through the files that read `chain-run.ts`. | #1493 | This item carries the version move, and its change of how an ended call ends touches no count of calls (H1). #1335 merges the release branch and runs the files `tests-reading.mjs` lists for its change. |
| #1516 | `apps/desktop/test/pull-request-comments-view.test.ts`, a built-app file that reads `chain-run.ts` (G3), whose case #1516's issue changes. | #1493 | This item carries the version move. Where #1516 changes the stand-in's answers, it edits lines of `writeGhStandIn` apart from the lock's lines, and merges the release branch with H1 in it. |
| #1474, #1473, #1475, #1079, #1387 | Their issues change the daemon's reads of a pull request and its checks, whose cases call the stand-in for `gh` (H1). | #1493 | This item carries the version move. Where one of them adds a kind of call to the stand-in, it edits the script's answer lines, apart from the lock's lines, after merging the release branch. |

The issues of #1371, #1341, #1451 and #1450 name no file this work changes and no rule or check that reads its change, so they meet it in the version move alone.

## Operational impact

- This pull request carries the release's version move. Phase 1's commit that adds `changelog.md` carries it, and the version is read from the `version` of `apps/desktop/package.json`.
- The inspection workflow clones the check from the tag of the version, and from the release branch until that tag exists (`frame/design.md` G5).

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-18 | What did the orchestrator's reading of the frame against the issue propose? 0 proposals: 0 agreed, 0 agreed with a change, 0 rejected. | The frame as the framer handed it back on 2026-12-18, committed in the work item's first commit. The frame names what holds the lock (the trap armed after the wait) from a probe, keeps the work to the lock the issue names, and carries the version move the milestone gives it. | `skills/implement/orchestration.md` *The frame is read against the issue at the spawn* |
| 2026-12-18 | Which prefix the pull request's title takes: `test:`, and the pull request carries `Closes #1493` | The work changes the suite's stand-in for gh and adds two cases; the version move it carries is the release's, not a change of what Owlery does. | `skills/commit-pr-convention/SKILL.md`, the prefixes; the issue's steps |
