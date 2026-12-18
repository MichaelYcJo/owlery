# Implementation Plan: a read during an archive's folder removal stores a work item's issue as none (#1341)

## Technical context

The tree as read at `d0c815568`.

- `apps/desktop/src/daemon/daemon-record.ts`, the record subject: its read of a work item's record is the one every caller goes through (`frame/design.md` G2), and it is where the judgment of *Scope* item 1 stands.
- `apps/desktop/src/daemon/daemon-archive.ts`, the archive: its order of the store, git's removal and the archive mark (G1), and what it holds of the store from before git is asked (G3).
- `apps/desktop/src/daemon/daemon-wiring-word.ts`, where the root builds the record subject and passes it what it reads of other subjects (G8).
- `apps/desktop/src/daemon/daemon-reads.ts`, the interval read that meets the window (G1).
- `apps/desktop/src/daemon/daemon-prerequisites.ts`, the hold that falls back to the record last read (G1, G5), which the work does not change.
- `apps/desktop/test/daemon-prerequisites.test.ts`, the file of the issue's failed case, and `apps/desktop/test/chain-run.ts`, whose hold of a git call holds it before git runs (G9).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Keep the record last read in the one read of the record subject, while an archive removes the work item's folder (*Scope* item 1) | A span that outlives the archive would leave a work item whose removal git refused reading a stale record; S3 and S4 hold its two ends. | chosen: it covers every caller of G2 at the one place they all go through, and G8 showed it closes the window. It keeps the archive's order, which `docs/architecture.md` fixes, and it keeps the whole record, the times of its blocks among it, which the issue's own wording does not name and the same read drops. |
| Mark the work item archived before the folder is removed, the issue's second option | A removal refused after the sessions ended or after the plan changed would have to clear the mark again, so the inbox would list the work item archived and then not. The mark is written to `repositories.json`, so a daemon that ends between the mark and the removal starts with an archived work item whose folder still stands and no store, which the start reads as an archive that kept the folder. A second archive request during the removal would be answered done at once. | rejected: it moves the archive's state for every reader of the mark, the hold's turn and the inbox among them, to close a window that only the record's read meets. |
| Skip work items with an archive under way in the interval read of `apps/desktop/src/daemon/daemon-reads.ts` alone | A stage's end told on the turn socket, a fix pass's reversals or a word written during the window still read the removed folder and store the empty record (G2, G4). | rejected: it fixes one caller of the class, and the chosen row fixes all of them in one place. |
| Keep the issue alone where a read finds no directory of the records | The decisions, the questions, the steps, what the records say of the chain and the blocks' first-read times are still replaced and dropped in the window (G1). A work item whose records directory goes for another reason, such as a branch renamed to one no `routing.md` names, would keep a stale issue. | rejected: it keeps one field of the symptom and leaves the producer. |
| Keep the record for the whole time a work item's archive is under way, an archive that keeps the folder among it, from the request on | A decision a stage writes while an archive waits for its sessions to end is written into the record, and its read is skipped, so the write's caller reads the decision back as not written. | rejected: the window opens only when git starts to remove the folder (G3), so the span opens with the store and not with the request. |
| Hold the window in the case by a fast interval read, as #918's probe did with 5 ms | The case reads the machine's speed: at the base it failed 5 of 5 and 2 of 3 runs, as the issue records, so a run can pass the old code, and a loaded runner changes how often it fails. | rejected: the case holds git's removal after git ran (G7, G9), which fails every time at the base at the default interval. |
| How the record subject learns that an archive is removing a work item's folder: the set of archives under way the root holds, the archive's store, or a new field passed by name | | left to the build: no other person, program or later phase breaks on either way, since S1 to S5 hold the span's ends and the record subject's uses are passed by name inside the daemon alone. |
| Where the case of *Scope* item 2 and the cases of item 3 stand, and where the hold of git's removal after git ran stands | | left to the build: no other person, program or later phase breaks on either way. Each stands in a test file of the layer `daemon`, and `node apps/desktop/scripts/tests-reading.mjs` lists the file for the phase's run. |
| How the case of *Scope* item 2 observes that the interval read ran inside the hold | | left to the build: no other person, program or later phase breaks on either way, as long as the observation is an act of the read and not a wait of time alone, which *Scope* item 2 states. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | While an archive removes a work item's folder, a read of its record keeps what the daemon last read of it, so the archived work item keeps its issue and the work built after it starts. *Scope* items 1 to 3 of `frame/design.md`. Model: Sonnet. | In `apps/desktop`, `node scripts/test-in-electron.mjs` with the test files that `node apps/desktop/scripts/tests-reading.mjs <the phase's paths>` prints, run from the repository's top, `test/daemon-prerequisites.test.ts` and `test/daemon-archive.test.ts` among them, under the launcher's slots; each file of the layers `process`, `daemon`, `pty` and `app` the phase adds or changes once more under `OWLERY_TEST_SLOW=1`; `OWLERY_BACKGROUND=1 pnpm run test:app` once at the phase's end, since the phase changes `apps/desktop/src/` (`Check inputs` of `agentory/config.json`); `pnpm run typecheck`. The case of *Scope* item 2 is shown red against `d0c815568` with `agentic red`. The second *Done when* item, a case that holds the window open and passes, is that case. The first *Done when* item on the real path is the phase's: the daemon started as an agent starts the app (`docs/architecture.md` *Measure before building*), with no stand-in, on a scratch repository whose work item holds an `issue.md` in its records directory and an ignored folder large enough that git's removal of the folder outlasts one interval of the daemon's read, measured in the run; a client of the daemon's socket archives it with its folder removed and reads the lists during and after the removal, which carry the issue throughout. | 8b2476c9d |

## Overlap with the release

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1493, a call the close ends between the gh stand-in's lock and its first trap leaves the lock, which carries the version move | Its issue, read on 2026-12-18 with `gh issue view 1493`, changes the stand-in for `gh` in `apps/desktop/test/chain-run.ts`. This work's build may place its hold of git's removal in the same file (`frame/plan.md` *Alternatives considered*), beside the stand-in that holds a git call. Its branch stood on no remote on 2026-12-18. | #1493 | The release's brief orders the item that carries the version move first (unverified by this frame; the orchestrator answers it). Where both change `apps/desktop/test/chain-run.ts`, they change different stand-ins, and this work's build takes #1493 by merging the release branch and runs the test files that read that file. |

The release's other items, #1474, #1473, #1475, #1079, #1387, #1480, #1371, #1516, #1451, #1450 and the carried #1335, stood on no remote branch but #1335's on 2026-12-18. Read from their issues that day, #1474, #1473, #1475, #1079 and #1387 name the pull request's merge offer, look, checks and inspection in the daemon (`apps/desktop/src/daemon/daemon-merge-pull-request.ts`, `apps/desktop/src/daemon/pull-request-find.ts`, `apps/desktop/src/daemon/pull-request-send.ts`, `apps/desktop/src/daemon/check-failures.ts` and the views of the pull request); #1480 names the records root's marker (`apps/desktop/src/daemon/records-place.ts`, `apps/desktop/src/daemon/records-migration.ts`, `apps/desktop/src/daemon/chain/record-names.ts`, `docs/aicd.md`); #1371 names a bound on a wait for checks on the real path; #1516, #1451 and #1450 name cases of the views and of the built app; and #1335 names a case of `apps/desktop/test/daemon-merge-pull-request.test.ts`. None of them changes a file this work changes, and none reads the record of a work item under an archive.

## Operational impact

No migration, environment variable, dependency or compatibility break: no stored file and no message of the protocol changes its form (`frame/design.md` *Scope*).

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-18 | What did the orchestrator's reading of the frame against the issue propose? 0 proposals: 0 agreed, 0 agreed with a change, 0 rejected. | The frame as the framer handed it back on 2026-12-18, committed in the work item's first commit. The frame names what stores the issue as none (a 3 s read between the folder's removal and the archived mark) from a probe red at the base, and fixes it in the one record read every caller goes through; the cheap read at the archive it offers beyond the issue is not taken, since no run showed a block written in that last read's window. | `skills/implement/orchestration.md` *The frame is read against the issue at the spawn* |
