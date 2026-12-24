# Grounding: cases that read before what they read has arrived

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *Waits* | A case waits for a sign of the daemon and not for a length of time, so *Scope* items 3 to 6 add signs and no bound grows |
| `docs/testing.md` *Git in the tests* | The red runs of S5 hold git with the suite's stand-in and not with a load |
| `docs/architecture.md`, the paragraph opening *A conversation comes back by its session id, after any end of its process.* | What the daemon offers an ended pane follows what it would refuse, which *Scope* item 1 restores during an archive |
| `docs/design.md` *Components and their states*, the row *What an ended pane offers* | `archived` is the refusal the window already draws, so *Scope* item 1 adds no new one |
| `CLAUDE.md` *Framing and research*, the item on what produces a symptom | *Scope* items 1 and 2 change the daemon, and not the cases that met it |
| `docs/architecture.md` *Overall layout*, with `scripts/file-sizes.mjs` | `apps/desktop/src/daemon/daemon-pull-request.ts` stands close under the limit of lines, so *Scope* item 2 changes a condition there and adds no unit |

## Facts

Each run below is one test file at a time, in a clone at the design's commit, on 2026-12-24. Each probe delays one read or one message by hand, and none makes a load. All of them are `executed`, unless a row says `read`.

| # | Fact | Shown by |
|---|---|---|
| F1 | The daemon waits for its read of git at a client's connection no longer than `readyWaitMs`, sends `ready`, and sends what the read finds in a later `inbox`. With that wait at 0 and the late `inbox` held until the case clears its messages, sends a `readLists` or 4 s pass, seven cases failed: in `daemon-work-items.test.ts` the one that renames the branch too, with `newCommits` null for 2, as #1847 reports; in `daemon-reads-branches.test.ts` the work item from before the base commit was recorded; in `daemon-creation-panes.test.ts` the list after a restart; in `daemon-repositories.test.ts` the start from the work items of a build before the repositories; in `daemon-unsaved-edits.test.ts` the one that keeps a hand-over, which counts the lists sent; in `daemon-diffs.test.ts` the first, which compares the branch's changed files with those in `ready`; and in `daemon-work-items-archive-panes.test.ts` the archive that names its pane, whose first message after the clear was the late `inbox` and not `done`. With each reading through a trial of `listsRead`, the seven files passed whole under the same probe: 18, 21, 8, 21, 10, 8 and 10 cases | the probe, `OWLERY_PROBE_MODE=send`, before and after the trial |
| F2 | With 400 ms put between the end of an archive's panes and the lists that carry the archive, both S9 cases of `daemon-resume.test.ts` that archive failed with #1788's own words, `{ can: true, cut: true }` for `{ can: false, why: "archived" }`. With the offer reading the archive under way as well, that file's 14 cases passed under the same delay, and so did `daemon-archive-panes.test.ts`, `daemon-archive.test.ts`, `daemon-work-items-archive.test.ts` and `daemon-work-items-archive-panes.test.ts`, with lists sent after a refused archive in the trial too. The case of S2 was not written | the probe, `OWLERY_PROBE_ARCHIVE`, before and after the trial |
| F3 | With 3 s put at the start of a chain's run, A8 of `daemon-merge-pass.test.ts` timed out after its 30 s. With the next read's time left as it was where the chain runs as the read ends, that file's 8 cases passed under the same delay. With the same change and no delay, `daemon-pull-request.test.ts`, `daemon-bring-up.test.ts` and `chain-pull-request.test.ts` passed: 45, 27 and 31 cases | the probe, `OWLERY_PROBE_CHAIN`, before and after the trial |
| F4 | With each message handed to the client of `chain-run.ts` 400 ms late, the three rows of H4 in `chain-gate-closed.test.ts` read no stage, and one case of `chain-gate.test.ts` read the second gate's stage as still waiting. Both files passed whole under the same delay once the two cases waited for a gate at work that no longer waits for the machine. `gateRuns` of `chain-gate.test.ts` is not that wait, since a gate that waits reads as `working` too. `chain-gate-leftovers.test.ts`, `chain-merged-meanwhile.test.ts` and `daemon-line-comments.test.ts` passed under the delay unchanged | the probe, `OWLERY_PROBE_DELIVER` |
| F5 | With the stand-in for `gh` answering the read of the drafts 1 s late, K4 of `keyboard-place.test.ts` failed with 3 rows for 2, as the hosted run did, and the file's 13 other cases passed. With K4 waiting for the row to go, all 14 passed. The daemon starts the read of the drafts at a `readLists` and does not wait for it before `done` (`read`), so the draw K4 met is the refresh's own and not one of an earlier read | the probe, `OWLERY_PROBE_DRAFTS`, before and after the trial |
| F6 | The daemon already refuses a resume while an archive is under way, by the set of archives under way that `work-item-start.ts` reads. The offer reads the stored archive alone | `read` |
| F7 | A `readLists` waits for the read of git under way, reads again, and sends the lists and then `done` | `read` |
| F8 | The end of a chain's run arranges the watch's next turn, and that turn starts at once where the time a read is due has passed. While the chain runs the watch leaves the work item out, so a due time that has passed starts no read in a loop | `read` |
| F9 | `git grep 'messages.length = 0' -- apps/desktop/test` gives 61 lines in 26 files at the design's commit, where #1008 counted 45 in 19. After the merge of the base with #1955 it gives 63 in 27 | `git grep` |
| F10 | The files of the clears below each ran under F1's probe, and one clear failed its case, the one named to be fixed. The other files whose cases count the client's messages, or read `ready` for more than its arrival, ran under it too, but for those a search showed reading there only fields that no read of git gives, such as the headless sessions or whether the machine is held awake | the probe, `OWLERY_PROBE_MODE=send` |

Neither search is a census. F4's read the cases that wait for a file or for a held command and read the client's lists in the next three lines. F10's went by the spelling of the reads, so a case that reads `ready` through a helper of another file under another name could be left out.

### The clears

| Sort | Clears, by file under `apps/desktop/test/` | Why |
|---|---|---|
| To be fixed | `daemon-work-items-archive-panes.test.ts`: the one in the case that archives a work item whose pane runs only where the archive names the pane | Another client's connection has a read of git under way at the clear, and the case reads the first message after it |
| Safe: the case reads the newest lists | `chain-gate-failures.test.ts` 5, `chain-gate.test.ts` 2, `chain-inspection.test.ts` 1, `chain-judgments-route.test.ts` 1, `chain-judgments.test.ts` 7, `chain-memo.test.ts` 1, `chain-pull-request.test.ts` 1, `chain-start.test.ts` 1, `chain-workflow.test.ts` 2, `daemon-gate.test.ts` 1, `shot-links-stage.test.ts` 3, and `chain-judgment-cut.test.ts` 2, which the merge of the base with #1955 brought | A late `inbox` can follow the clear. The case waits for a state in the newest lists, and that `inbox` carries the state as it stands |
| Safe: the read finds nothing | `daemon-run.ts` 1, in `withWorkItems`, `daemon-work-items-cases.ts` 1, `daemon-ready-worktree.test.ts` 3, `daemon-archive-panes.test.ts` 3, `daemon-repositories-panes.test.ts` 1, `daemon-work-items-archive.test.ts` 2, `daemon-work-items.test.ts` 5, `daemon-reads-branches.test.ts` 1 | The client was the first of a daemon that held no work item, so its read had nothing to send |
| Safe: a `readLists` ended before it | `daemon-run.ts` 2, in `withStoredWorkItems` and `handedOver`, `daemon-record-reads.test.ts` 5, `daemon-record-reads-pane.test.ts` 2, `daemon-word-questions.test.ts` 3, `daemon-reads-records.test.ts` 3, `daemon-work-items-archive-panes.test.ts` 1, in the case that deletes a work item | F7. #1933 repaired one of these by clearing before the record is written, and it stands |
| Safe: `ready` waits for the read | `daemon-inbox-reads.test.ts` 1 | The case gives its daemon a `readyWaitMs` of 5 s |
| Safe: the case waited for what the read carries | `daemon-pull-request-retry.test.ts` 1 | It waits for the cleared inspection before the clear |

Of the neighbours, #1277 and #1155 are closed and repaired cases that read a file or a pane's output, and #1755 is out of the scope.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| The S9 cases wait for the archived work item's lists | The window still draws a resume button that the daemon refuses | It repairs the reader and leaves the wrong lists |
| The archive sends its lists before `done` | A client reads the archive before it knows its request was carried out | Cases and the code's own order hold the answer first |
| The offer is null while an archive is under way | The pane reads as one that never resumes, and changes again a moment later | `archived` is what the lists say next |
| The daemon holds back the lists of a pane's end during an archive | A pane that ended is shown running until the archive ends, which can take the wait for a process | It hides one true state to avoid one false one |
| A8 waits longer, or its world sets a shorter wait of the watch | After a restart in the middle of a run, the merge still comes one rest wait late | What produces the failure stands in the daemon |
| The watch does not start a read while a chain is about to run | It cannot know of a run that starts after the read | The read's end is where the run is known |
| `ready` waits for the read of git without a bound | A slow git keeps the window empty | The bound is a decision of the daemon that the window relies on |
| The suite sets a longer `readyWaitMs` | A slower machine passes that bound too | It is a longer limit |
| A repair of its own at each case | One more copy, at each, of the same three lines is written | #1008 and the orchestrator ask for one helper |
| The helper in a module of its own | A file of one function that needs the client's type and its two callers from `daemon-run.ts` | It is part of how a case runs a daemon, which that file answers for |
| Each safe clear moved onto the helper | Each of those cases costs one more read of git, and none gets safer | The sort says why each is safe |
