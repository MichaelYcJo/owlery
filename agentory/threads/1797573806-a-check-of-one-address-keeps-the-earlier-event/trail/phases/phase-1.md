# Phase 1: 1797573806-a-check-of-one-address-keeps-the-earlier-event

## What this phase found

**The frame held.** Each coordinate of `frame/design.md` G5, G7, G9 and G11 read at the base as the frame states it. The `from` of each operation of `## Rule changes` stood once in its section, so each `to` was written as the design states it. *Judgments of the run* holds no correction row.

**Departures from the frame.** None. *Scope* item 4 names the lookup in `apps/desktop/src/daemon/daemon-pull-request.ts` and the pass's prompt. The batch's number reaches the lookup through the prompt (`chain/comments-prompt.ts#commentsPrompt` calls `failureOf` with the check and `given.batch`), so the type of `failureOf` changed in `apps/desktop/src/daemon/comment-stages.ts` too, and the call in `apps/desktop/src/daemon/daemon-chain-run.ts` passes the batch on. G7 names both files, and neither grew.

**Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*.**

- How the daemon's memory names an event: `check-failures.ts#eventKey` names the start beside the name, the head and the address, and a start that is none as `null`, apart from every start. The grounds are these. A later run at the same address is a new event. Under a key without the start, it would take the earlier run's try of its output, and its read would wait out the rest wait. It would also find the earlier run's read under way and start none of its own. An event an earlier build stored is named anew once it takes its start, so its tries are forgotten and one more read of its output can follow while it is still `unread`. The row allows that cost. Judged against H1 and S4.
- The places outside the policy root that state when two events are one. I listed them from the callers of `sameEvent`, `eventKey` and `handedFailure` that `grep -rn "sameEvent\|eventKey\|outputFileName\|handedFailure(" apps/desktop/src` prints, the search of G9. I added `grep -n "address"` over `check-failures.ts`, `check-output.ts`, `daemon-line-comments.ts`, `comment-events.ts`, `comment-batch.ts` and the window's `notifications.ts` and `facts.ts`. The phase changed the comments on `PullRequestCheck` and `FailedCheck` (`apps/desktop/src/shared/protocol-github.ts`), on `sameEvent`, `eventKey`, `failuresAfter`, `isFailedCheck` and `failedCheckOf`, on `HandedFailure` and `handedFailure`, on `storeRead`, the two keys of the daemon's memory and `handedFailure` in `daemon-pull-request.ts`, on `commentsPrompt` and on `commentsStage`. It left four places, each still true: `KeptOutputs.keepOnly` and the comment in `settleFailures`, which say the file of an event's text is named by its name and its head; `readCheckOutput`, whose read the phase does not change (G3); and `docs/aicd.md` *What holds for every workflow*, which states the batch record's line of a handed check, whose grammar H2 keeps. The proofer reads these.
- The test file of the daemon's cases: `apps/desktop/test/daemon-pull-request.test.ts` holds both new cases and stands at 920 lines, under the limit of 1000.

**Decisions settled while writing the code.**

- `failuresAfter` gives a stored event with no start the start of the first listing that is its run, and keeps a start it already holds where the listing gives none. H1 states the first. The second follows from the rule that an event or a listing with no start is equal to any.
- `isFailedCheck` and the store's `isCheck` refuse a `startedAt` that is `null`. H1 says the field is absent where `gh` gives none as text. No build writes `null` there.
- The case of the store's copy and reader of a check's start stands in `apps/desktop/test/check-failures.test.ts`, under "an event as the store reads it". `apps/desktop/test/comment-events.test.ts` is the only other file that tests `isPullRequest` and `pullRequestOf`, and its subject is comment events.

**Seen red.** Each new case was seen red against the code at `711429e8b`, run in `<root>/apps/desktop`, with the test files at HEAD. Every new or changed case of the four logic files failed, and no other case did. The other failures were the changed case of the A3 list in `pull-request-checks.test.ts` and the changed hand cases of `check-output.test.ts`, `check-failures.test.ts` and `chain-prompts.test.ts`.

```
agentic red --from 711429e8b --tests "node scripts/test-in-electron.mjs test/check-failures.test.ts test/check-output.test.ts test/pull-request-checks.test.ts test/chain-prompts.test.ts" src
agentic red: red (exit 1 with the paths as 711429e8b holds them, exit 0 at HEAD 9161b607d; 0 of 1 paths did not stand at 711429e8b, and 0 files of HEAD's were taken out; 2.8s)
```

The two daemon cases failed there too. The status case failed on the stored event, which held no start. The case of an earlier build's event failed on its wait for the read that gives the event its start.

```
agentic red --from 711429e8b --tests "node scripts/test-in-electron.mjs test/daemon-pull-request.test.ts -t 1475" src
agentic red: red (exit 1 with the paths as 711429e8b holds them, exit 0 at HEAD 9161b607d; 0 of 1 paths did not stand at 711429e8b, and 0 files of HEAD's were taken out; 34.8s)
```

**Mutation claims.** Each was run after commit `9161b607d`, as typed in `<root>/apps/desktop`, `<root>` being the repository's top and `<scratch>` this phase's scratch directory. The units are the start a check of the read takes (`pull-request-checks.ts#startOf` and both calls in `checkOf`), the store's reader and copy of a check (`github.ts#isCheck`, `github.ts#pullRequestOf`), the comparison and its key, the start a stored event takes, the store's reader and copy of an event (`check-failures.ts`), the hand's lookup by its batch (`check-output.ts#handedFailure`) and the batch the prompt asks with (`chain/comments-prompt.ts#commentsPrompt`).

```
agentic mutate <root>/apps/desktop/src/daemon/pull-request-checks.ts --cwd <root>/apps/desktop --out <scratch>/mutants-pull-request-checks --replace '(typeof entry.startedAt === "string" ? { startedAt: entry.startedAt } : {})' '({})' --replace 'link: textOr(entry.detailsUrl), ...startOf(entry) };' 'link: textOr(entry.detailsUrl) };' --replace 'link: textOr(entry.targetUrl), ...startOf(entry) };' 'link: textOr(entry.targetUrl) };' --replace 'typeof entry.startedAt === "string" ? { startedAt' 'entry.startedAt !== undefined ? { startedAt' --tests "node scripts/test-in-electron.mjs test/pull-request-checks.test.ts"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (10.1s)
```

```
agentic mutate <root>/apps/desktop/src/daemon/github.ts --cwd <root>/apps/desktop --out <scratch>/mutants-github --replace ' && (value.startedAt === undefined || typeof value.startedAt === "string");' ';' --replace 'link, ...(typeof startedAt === "string" ? { startedAt } : {}) })),' 'link })),' --tests "node scripts/test-in-electron.mjs test/check-failures.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (6.6s)
```

```
agentic mutate <root>/apps/desktop/src/daemon/check-failures.ts --cwd <root>/apps/desktop --out <scratch>/mutants-check-failures --replace '(a.startedAt === undefined || b.startedAt === undefined || a.startedAt === b.startedAt)' 'true' --replace '(a.startedAt === undefined || b.startedAt === undefined || a.startedAt === b.startedAt)' '(a.startedAt === b.startedAt)' --replace 'event.link, event.startedAt ?? null]' 'event.link]' --replace 'kept.startedAt === undefined && run?.startedAt !== undefined ? { ...kept, startedAt: run.startedAt } : kept' 'kept' --replace 'link: each.link, ...(each.startedAt === undefined ? {} : { startedAt: each.startedAt }) });' 'link: each.link });' --replace '(event.startedAt === undefined || typeof event.startedAt === "string") && ' '' --replace '...(typeof startedAt === "string" ? { startedAt } : {}), head' 'head' --replace 'listed.find((each) => sameEvent(kept, each))' 'listed[0]' --tests "node scripts/test-in-electron.mjs test/check-failures.test.ts"
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (28.8s)
```

```
agentic mutate <root>/apps/desktop/src/daemon/check-output.ts --cwd <root>/apps/desktop --out <scratch>/mutants-check-output --replace ' && each.taken === batch' '' --tests "node scripts/test-in-electron.mjs test/check-output.test.ts"
red: the cases failed against the mutation (exit 1) (5.9s)
```

```
agentic mutate <root>/apps/desktop/src/daemon/chain/comments-prompt.ts --cwd <root>/apps/desktop --out <scratch>/mutants-comments-prompt --replace 'given.failureOf(check, given.batch)' 'given.failureOf(check, 0)' --tests "node scripts/test-in-electron.mjs test/chain-prompts.test.ts"
red: the cases failed against the mutation (exit 1) (11.5s)
```

The seams the change touches are the calls that carry the batch's number from the chain to the lookup: `daemon-chain-run.ts#ChainRunSubject`'s call of `handedFailure` and `daemon-pull-request.ts#PullRequestSubject.handedFailure`'s call of `check-output.ts#handedFailure`. Each was broken under `apps/desktop/test/daemon-line-comments.test.ts`'s case "starts the daemon's chain on a batch of a failed check". Under each break, that case failed because the prompt said "The check no longer reads failed at that head" in place of the failure's text. The first call of the first seam's run timed out at 300 s before it wrote the mutation. Another worktree's run held the machine's slots, so its baseline never started. The run below is the second call, with a longer bound.

```
agentic mutate <root>/apps/desktop/src/daemon/daemon-chain-run.ts --cwd <root>/apps/desktop --timeout 1500 --out <scratch>/mutants-daemon-chain-run-2 --replace 'handedFailure(held.item.id, check, batch)' 'handedFailure(held.item.id, check, 0)' --tests "node scripts/test-in-electron.mjs test/daemon-line-comments.test.ts -t W3"
red: the cases failed against the mutation (exit 1) (1086.9s)
```

```
agentic mutate <root>/apps/desktop/src/daemon/daemon-pull-request.ts --cwd <root>/apps/desktop --out <scratch>/mutants-daemon-pull-request --replace 'check, batch, (event) => this.outputs.read(workItemId, event)' 'check, 0, (event) => this.outputs.read(workItemId, event)' --tests "node scripts/test-in-electron.mjs test/daemon-line-comments.test.ts -t W3"
red: the cases failed against the mutation (exit 1) (288.4s)
```

**Runs, at `4a20e2324`, in `<root>/apps/desktop`.** `node apps/desktop/scripts/tests-reading.mjs` over the phase's changed paths, run from the repository's top, printed 241 files, since `apps/desktop/src/shared/protocol-github.ts` is read across the suite. This is the plan's last phase. Under `skills/verify/SKILL.md` *Scope: cheap and often, broad and once*, the files of that class that the plan row does not name, and that the phase did not change, go to the broad run, whose first gate runs every test file. The set ran as one command, `node scripts/test-in-electron.mjs test/pull-request-checks.test.ts test/check-failures.test.ts test/check-output.test.ts test/daemon-pull-request.test.ts test/chain-prompts.test.ts test/view-notifications.test.ts`, which printed `Tests  161 passed (161)` and exited 0. Of the changed files, `test/daemon-pull-request.test.ts` is the only one of the layers `process`, `daemon`, `pty` and `app`. Under `OWLERY_TEST_SLOW=1` it printed `Tests  42 passed (42)` and exited 0. `OWLERY_BACKGROUND=1 pnpm run test:app` printed `Test Files  53 passed | 7 skipped (60)` and exited 0. `pnpm run typecheck` exited 0 at `9161b607d`, and no source file changed after it. `agentory/config.json` declares no `Fast checks` key, so no run of one stands here.

The screenshot run ran because the diff holds paths that the `screenshots` entry of `Check inputs` selects: `apps/desktop/src/shared/protocol-github.ts` and `docs/design.md`. Its command was `pnpm --filter @owlery/desktop run screenshots`, from the repository's top, with `OWLERY_SCREENSHOT_DIR` set to a folder of `<scratch>`. It printed `Test Files  1 passed (1)`, ran for 211.4 s, exited 0, and wrote 176 shots into that folder and none into the tree. The work changes no view, so it commits no shot and compares none.

**Files past the guide.** `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3` names `apps/desktop/test/daemon-pull-request.test.ts`, 920 lines, 860 at the merge base. It holds the cases of the daemon's watch of a pull request, one subject, and stands 80 lines under the limit of 1000. The proofer judges it as `CLAUDE.md` *Review* asks.
