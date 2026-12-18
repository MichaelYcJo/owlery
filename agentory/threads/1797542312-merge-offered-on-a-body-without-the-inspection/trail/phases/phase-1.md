# Phase 1: 1797542312-merge-offered-on-a-body-without-the-inspection

## What this phase found

The frame held as written for the code it names. The adoption now stores `pushed` as `""` (H1), rewrites the body before it asks the delegated merge, and `mergeOwed` holds with H2's sentence between the hold on an inspection not cleared and the holds on the checks. The two operations of `## Rule changes` stand in `docs/aicd.md` and `docs/aicd.ko.md` item 7. Judged against `frame/design.md` *Scope* items 1 to 6 and `docs/aicd.md` *What holds for every workflow* item 7.

Gaps of the frame, filled (the reader is the proofer of the round that reads this phase):

- **A daemon with no client connected holds no reading of the branch, so the rewrite never went there.** G10 and the scenario *The delegated merge of a pull request found open* have the adoption write the body before the merge's reads in the case "merges, with no client connected, the cleared pull request a pane's session opened", but `rewriteOf` reads the branch's last reading (`daemon-reads.ts#scheduleCommitRead` reads no branch while no client is connected), and without it the first run of that case never rewrote and never merged (30 s timeout, no `pr list --head` call among the calls). Taken: `followHead` reads the branch's head (`branch-since-base.ts#branchHead`) and the inspection at it (`daemon-reads.ts#inspectionOf`) itself where the daemon holds no reading and the pull request is an open one whose head is not `pushed`, as `mergeRead` reads them. A reading the daemon holds is used as before. Grounds: contract rule 12 and the frame's own aim that the delegated merge goes at a found pull request with its body written; document: `docs/aicd.md` item 7.
- **The adoption's own next-read wait.** G7 states that a pull request found open is read each 30 seconds until its body is written, and *Alternatives considered* leaves the watch's wait as it is. The watch's wait (`readPullRequest`) already keys on `head !== pushed`, but the adoption sets the first due time with its own expression that read the checks alone, so a found pull request would wait the rest wait for its second read. Taken: the adoption's wait also takes the short wait where GitHub's head is not the stored `pushed`, the same expression the watch's read uses.
- **Two existing daemon cases kept their assertions by a longer short wait.** The two cases of `test/daemon-pull-request.test.ts` that follow a pull request found with a branch holding no cleared inspection assert `pushed` as `""` now, and run with `prPollMs` of a minute, since the second read the short wait brings would add a call to the lists the cases assert. A new case of the same file holds that short wait.

No `chosen` row or handover was unkeepable. The choice of *How the code spells the empty `pushed`* (a `left to the build` row) is the literal `""`, written in `adopt`; no reader breaks on either spelling (G4). No further place outside the policy root states the found head as the commit sent beyond *Scope* item 4's: the comments of `protocol-github.ts`, `merge-offer.ts`, `merge-pull-request.ts` (view), `daemon-merge-pull-request.ts`, and of the adoption, the read and the rewrite in `daemon-pull-request.ts` are rewritten. `pull-request-watch.ts`'s comment on `rewriteOf` states "a commit the daemon did not send" and holds for `""`.

`agentory/config.json` holds no `Fast checks` key, so no such command was run. `user-flow.md` is not written in this phase (the orchestrator resumes the builder for it once the rounds end).

The census of the phase's kinds: a new unit adds behaviour in `chain/pull-request.ts` (H2's hold) and in `daemon-pull-request.ts` (`adopt`'s store and wait, `followHead`'s reading); `merge-offer.ts` and `pull-request-watch.ts` changed in comments only and are read at `""` by cases added to their files.

Cases and their reds. Each break below ran with `agentic mutate` after the commit of the code and the cases, restored from its own copy.

- Mutation claim: H2's hold removed, and weakened to skip `pushed === ""`, in `src/daemon/chain/pull-request.ts`, against `test/pull-request-owed.test.ts` ("holds the merge with the sentence that says Owlery has not written the inspection ...").

```
agentic mutate apps/desktop/src/daemon/chain/pull-request.ts --replace 'if (pullRequest.head !== given.pushed) return held(bodyUnwrittenSays);' 'if (false) return held(bodyUnwrittenSays);' --replace 'if (pullRequest.head !== given.pushed) return held(bodyUnwrittenSays);' 'if (pullRequest.head !== given.pushed && given.pushed !== "") return held(bodyUnwrittenSays);' --tests "node apps/desktop/scripts/test-in-electron.mjs apps/desktop/test/pull-request-owed.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.6s)
```

- Mutation claim: in `src/daemon/daemon-pull-request.ts`, the adoption's store of `pushed` as the found head, the adoption's call of `followHead`, the adoption's short wait, the `pushed` the merge's decision is given, and `followHead`'s own reading, against `test/daemon-pull-request.test.ts` ("reads a pull request the look found open again after the short wait ...", "follows a pull request a person opened outside Owlery ...", "stores an event for each check failed at the head of a pull request the look found ...") and `test/chain-pull-request.test.ts` ("merges, with no client connected, the cleared pull request a pane's session opened ..." and "merges nothing of the pull request a pane's session opened where the rewrite of its body is refused ..."). Mutant 3 (the wait) was caught by the short-wait case alone, mutant 5 (the reading) by the two cases of the pane's pull request.

```
agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts --replace 'found = { ...shown, pushed: "", readAt: now(), failure: null };' 'found = { ...shown, pushed: viewed.head, readAt: now(), failure: null };' --replace '      found = await this.followHead(held, found, cli);' '' --replace 'const wait = found.checks === "pending" || found.head !== found.pushed ?' 'const wait = found.checks === "pending" ?' --replace 'pullRequest: viewed, head, pushed: read.pushed, inspection,' 'pullRequest: viewed, head, pushed: head, inspection,' --replace 'if (reading === undefined && read.state === "open"' 'if (false && read.state === "open"' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-pull-request.test.ts test/chain-pull-request.test.ts'"
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (1994.6s)
```

- Seen red, by removing the one guard each case names: the cases added to `test/merge-offer.test.ts` and `test/pull-request-watch.test.ts` hold code that stood before the change, which already read an empty `pushed` as a head Owlery did not send (G4), so they pass against the old code and are shown red by the guard they name removed.

```
agentic mutate apps/desktop/src/shared/merge-offer.ts --replace 'if (pullRequest.head !== pullRequest.pushed) return { is: "refused", why: bodyStaleSays(pullRequest.head) };' '' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/merge-offer.test.ts'"
red: the cases failed against the mutation (exit 1) (8.5s)
agentic mutate apps/desktop/src/daemon/pull-request-watch.ts --replace 'read.state !== "open" || read.head === read.pushed || branch === null' 'read.state !== "open" || read.head === read.pushed || read.pushed === "" || branch === null' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/pull-request-watch.test.ts'"
red: the cases failed against the mutation (exit 1) (7.8s)
```

- The case added to `test/pull-request-owed.test.ts` for `pullRequestOwed` at `pushed` as `""` also passes against the old code (`""` differs from the head); it is held by the existing comparison and no guard of this change, and no mutation was run for it. The stage's judgment is unchanged code.

Suite commands, run from `apps/desktop` under the launcher's slots: `node scripts/test-in-electron.mjs` over the 317 files `node apps/desktop/scripts/tests-reading.mjs` printed for `src/daemon/daemon-pull-request.ts`, `src/daemon/chain/pull-request.ts`, `src/daemon/chain/says.ts`, `src/shared/merge-offer.ts`, `src/shared/protocol-github.ts`, `src/daemon/daemon-merge-pull-request.ts` and `src/renderer/view/merge-pull-request.ts`, with `OWLERY_BACKGROUND=1`, which holds the 5 files of the *Verified by* cell's list too (`test/daemon-pull-request.test.ts`, `test/chain-pull-request.test.ts`, `test/pull-request-owed.test.ts`, `test/pull-request-watch.test.ts`, `test/merge-offer.test.ts`). `pnpm run typecheck` in `apps/desktop` and `node scripts/documents-check.mjs` at the top passed.

Runs at the phase's code commit, from `apps/desktop`:

- The 317-file run above: 306 files passed, 9 skipped and 2 failed, `test/chain-pull-request.test.ts` (the case of the stage's short wait, whose store a fixed pause reads, issue #1351) and `test/archive-dialogs.test.ts`. A second run of those two files passed 28 cases of 28, so each reads `failing in one run of two` and neither was chased. That run overlapped for a few seconds with the two `agentic mutate` runs on `src/shared/merge-offer.ts` and `src/daemon/pull-request-watch.ts`, started in the same worktree.
- `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-pull-request.test.ts test/chain-pull-request.test.ts`: 2 files passed, 63 cases of 63.
- `OWLERY_BACKGROUND=1 pnpm run test:app`: 51 files passed, 7 skipped, 1 failed, `test/machine-dialog.test.ts` (the case of six panes in three columns, "the window never showed 6 tabs"), which passed 15 cases of 15 when run alone again: `failing in one run of two`. It reads no file this work changes.
