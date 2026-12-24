# Phase 1: 1798075792-cases-read-before-what-they-read-has-arrived

## What this phase found

The frame held for this phase.

Choices taken, each judged against `frame/design.md` *Scope* items 1 and 2:

- From the `left to the build` row on how the offer learns of an archive under way: `apps/desktop/src/daemon/conversation-start.ts#OfferReads` holds a read `archiving`, asked for only of a work item the store holds as not archived. `apps/desktop/src/daemon/daemon-resume.ts` answers it from the set the archive writes.
- Each archive that was taken and then refused sends the lists after its refusal, whether or not it ended a pane. Lists sent meanwhile for another reason also held the offer back from a pane that had ended before the archive.
- The case of S2 stands in `apps/desktop/test/daemon-resume.test.ts`, beside the S9 cases. The case of S3 stands in a file of its own, `apps/desktop/test/daemon-pull-request-chain-run.test.ts`, since `chain-pull-request.test.ts` and `daemon-pull-request.test.ts` stand near the limit of 1000 lines.
- The chain itself asks `gh pr view` for a merge at each turn (`apps/desktop/src/daemon/merged-meanwhile.ts`), so a count of the calls does not show the watch's read. The case of S3 tells the watch's read by the check it stores.

The watch does not read in a loop. `daemon-pull-request.ts#watched` leaves out a work item whose chain runs, so no turn is arranged for it before the run's end, which the case of S3 asserts of the daemon's timer. After a run there is one read. A read that itself starts the chain, as one that hands the merge of the base over, also ends while the chain runs, and so is made again at that run's end. `daemon-bring-up.ts#BringUpSubject.onTip` starts no second chain at the same head and commit of the base, so that second read starts no run again there.

Both new cases were seen red with the daemon as it stood before the phase:

```
agentic red --from 0a93f920c --timeout 900 --tests "sh -c 'cd apps/desktop && exec node scripts/test-in-electron.mjs test/daemon-resume.test.ts test/daemon-pull-request-chain-run.test.ts -t \"1788|1008\"'" apps/desktop/src/daemon/conversation-start.ts apps/desktop/src/daemon/daemon-archive.ts apps/desktop/src/daemon/daemon-pull-request.ts apps/desktop/src/daemon/daemon-resume.ts apps/desktop/src/daemon/daemon-wiring-sessions.ts
agentic red: red (exit 1 with the paths as 0a93f920c holds them, exit 0 at HEAD ea5e50f74; 0 of 5 paths did not stand at 0a93f920c, and 0 files of HEAD's were taken out; 229.1s)
```

The mutants below drop the offer's read of an archive under way (`conversation-start.ts#resumeOffer`), the resume's answer to it (`daemon-resume.ts#ResumeSubject.offerOf`), the set the wiring hands it (`daemon-wiring-sessions.ts`), the lists after a refused archive (`daemon-archive.ts#ArchiveSubject.archiveWorkItem`) and the condition of the watch (`daemon-pull-request.ts#PullRequestSubject.readPullRequest`):

```
agentic mutate apps/desktop/src/daemon/conversation-start.ts --replace " || reads.archiving(info.workItemId)" "" --timeout 900 --tests "sh -c 'cd apps/desktop && exec node scripts/test-in-electron.mjs test/conversation-start.test.ts'"
red: the cases failed against the mutation (exit 1) (2.4s)
agentic mutate apps/desktop/src/daemon/daemon-resume.ts --replace "this.uses.archiving.has(workItemId)" "false" --timeout 900 --tests "sh -c 'cd apps/desktop && exec node scripts/test-in-electron.mjs test/daemon-resume.test.ts -t 1788'"
red: the cases failed against the mutation (exit 1) (6.8s)
agentic mutate apps/desktop/src/daemon/daemon-wiring-sessions.ts --replace "archiving: root.archiving," "archiving: new Set<number>()," --timeout 900 --tests "sh -c 'cd apps/desktop && exec node scripts/test-in-electron.mjs test/daemon-resume.test.ts -t 1788'"
red: the cases failed against the mutation (exit 1) (5.5s)
agentic mutate apps/desktop/src/daemon/daemon-archive.ts --replace "        if (begun) this.broadcastInbox();" "" --timeout 900 --tests "sh -c 'cd apps/desktop && exec node scripts/test-in-electron.mjs test/daemon-resume.test.ts -t 1788'"
red: the cases failed against the mutation (exit 1) (22.6s)
agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts --replace " && !this.chains.has(item.id)) this.pullRequestDue" ") this.pullRequestDue" --timeout 900 --tests "sh -c 'cd apps/desktop && exec node scripts/test-in-electron.mjs test/daemon-pull-request-chain-run.test.ts'"
red: the cases failed against the mutation (exit 1) (43.8s)
```

The mutant of `daemon-archive.ts` first survived, since the daemon's own read of git sent lists some seconds later. The case of S2 now reads the lists that come before the answer to the client's next message, and the line above is the run after that change.

The probes of S1 and S3 were built from the scenarios of `frame/design.md` and not from the text of `frame/grounding.md` F2 and F3, which a builder does not open. They ran in the worktree on temporary edits, put back from copies, and not in a clone, because the disk is shared:

- S1: 400 ms held between the panes' end and the stored archive, and 400 ms between the archive's answer and its lists. The two S9 cases of an archive in `daemon-resume.test.ts`, unchanged, passed with the change. With the offer's answer turned to `false` both failed with `expected { can: true, cut: true } to deeply equal { can: false, why: 'archived' }`. The first wait alone turned neither red: the case reads the newest lists after the answer, so the early lists fail it only where the archive's own lists come late.
- S3: the resumed chain's start held 1.5 s, its first turn 4 s, and the watch's first read, begun after the client's hello, held until the chain ran. A8 of `daemon-merge-pass.test.ts`, unchanged, passed with the change, and with the condition taken out timed out after 30000 ms waiting for the push.

The runs, in `apps/desktop`, exited 0: `pnpm run typecheck`, and `node scripts/test-in-electron.mjs` over the files of the *Verified by* cell with `daemon-pull-request-chain-run`, `layers`, `case-candidates`, `daemon-conversations`, `daemon-merge-pass-limit` and `daemon-merge-pass-left`. The other files `apps/desktop/scripts/tests-reading.mjs` gives for these paths are the broad run's, since the daemon's modules and the shared protocol reach most of the suite.
