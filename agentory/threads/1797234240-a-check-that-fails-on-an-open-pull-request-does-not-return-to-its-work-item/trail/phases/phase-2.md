# Phase 2: 1797234240-a-check-that-fails-on-an-open-pull-request-does-not-return-to-its-work-item

## What this phase found

**The frame holds, with the departures below.** It was judged against the tree at `8d62676b2`, after the correction row of `frame/plan.md` *Judgments of the run* on phase 1's screenshot cell. H1, H2 and H3 are built as `frame/design.md` *Data & interfaces* states them, and `apps/desktop/src/daemon/daemon.ts` gains no line, as row A8 chose: it stands at 990 lines before and after the phase.

**Operations of `## Rule changes` whose `from:` phase 1's edits took out of the docs.** The orchestrator's spawn prompt asked whether a `from:` text was among the sentences phase 1 edited in `docs/`. Four were, each with its `.ko.md` edition: the change of the sentence on the timed read ("The daemon then reads the open pull request again on a timer …"), the removal of the sentence on a merge read whether or not a client is connected ("A work item whose route takes the merge into its base …"), the change of the look ("Where the daemon stores no pull request for it …"), and the change of `docs/design.md`'s sentence on the screenshot run's `gh`. `git grep -c -F` of each `from:` text over `docs` at `8d62676b2` found none of them, because phase 1 wrote each operation's `to`, as `trail/phases/phase-1.md` records. The two removals of #917's sentences find no text either, since the base does not hold #917's work. Phase 2 wrote no operation into `docs/`, on the spawn prompt. The four `from:` texts of phase 2's operations stand once each: the sentence of `gh`'s calls and the sentence on the work item's line, in `docs/architecture.md` and `docs/architecture.ko.md`. `gaps.md` `## Not done` holds that decision for the orchestrator and the proofer.

**Departure: `apps/desktop/src/renderer/renderer.ts` gains an entry for `checkOutput` in phase 2.** *Scope* item 6 gives that entry to phase 3. The window's table of handlers is typed by every kind of `ServerMessage`, so H2's answer fails the typecheck without an entry. The entry lets the answer go, and its comment says that no view of this build asks for it. Phase 3's builder replaces it with the entry that hands the answer to `apps/desktop/src/renderer/check-output.ts`, and rewrites the comment.

**Departure: the judgment of `check-failures.ts` gives the events that stand and the outputs owed, and the removal of texts is a read of the standing events.** *Scope* item 3 has the judgment also say which events cleared and owe the removal of their text. A stage's push and a person's press of "Open pull request" store a pull request read with no events (`daemon-pull-request.ts#PullRequestSubject.runPullRequest`, `daemon-open-pull-request.ts`), so a list of the events cleared since the stored ones misses the texts of a pull request those stores replaced. `check-output.ts#KeptOutputs.keepOnly` removes, after each store of the watch and of the look, every text of the work item whose event does not stand. That covers a cleared event and a replaced one with one rule. Judged against `skills/core/SKILL.md` *The rule a mechanism is kept against*, one mechanism for one fact.

**Gap filled: the reads of the outputs run after the watch's turn, and no turn and no wait waits for them.** The frame does not say when within the watch the reads of H3 run. A read of an output takes up to four calls of `gh`, each bounded by `GITHUB_LIMIT_MS`, and a client's hello waits for the watch's next turn (`turnWaits`). So `PullRequestSubject.readOutputs` starts each read once the turn's reads of pull requests have ended, and the next turn is arranged at once. The daemon's close still waits for them: `PullRequestSubject.watching`, which `daemon.ts#Daemon.close` reads, is now a getter over the turn and the reads of outputs under way. A read of an output under way is not started a second time by a later read that owes it. Who reads the result: the proofer of round 1.

**Gap filled: when a read of an output that did not succeed is tried again.** P6 says at most once each 5 minutes while the event stands. This daemon notes a try at the machine's clock at which the read of the pull request judged the output owed. That clock comes before the next read's due time, so the next try is at the first read of the pull request `prRestPollMs` after it, and never at a client's hello or a refresh within that wait. A daemon started later holds no try, so it reads an `unread` output at its first read. Who reads the result: the proofer of round 1.

**Gap filled: where the reads of H3 find the repository.** H3 names the commit's whole id and not how the repository is named. `check-output.ts#readCheckOutput` takes the host, the owner and the name from the pull request's stored address, and passes `--hostname <host>` to `gh api` and `--repo <host>/<owner>/<name>` to `gh run view`. `gh api`'s `{owner}/{repo}` reads them from the worktree's remotes, which a clone with two remotes and no `origin` leaves undecided, as phase 1's case of such a clone holds. Who reads the result: the proofer of round 1.

**Gap filled: which check runs the read lists.** The read lists the check runs of the event's name only, with `?check_name=<name>&per_page=100`, so a commit with more than 100 check runs still lists the event's own, and matches among them by address before name, as H3 states. It reads a check run's annotations only where its `output.annotations_count` is above 0, and a commit's statuses only where no check run of that name matches. Who reads the result: the proofer of round 1.

**Gap filled: what removes the texts when a work item is removed.** H3 says the text goes when its work item is removed. The uses `dropGateOutput` of `daemon-work-items.ts#WorkItemsUses` and `daemon-creation.ts#CreationUses` became `dropKept`, and the root's two lines that give them call `GateSubject.dropGateOutput` and `PullRequestSubject.dropCheckOutputs` in one expression, so a delete and a creation that takes an earlier work item's id remove both. Each line was rewritten in place, as row A8 asks. Who reads the result: the proofer of round 1.

**Choice from row A10, left to the build.** The log's terminal control sequences are taken out (`check-output.ts#plainText`). The job's and the step's names and the time that lead each line are kept as `gh` prints them, since they say which step printed a line.

**Choice from row A11, left to the build.** A text stands in `check-output/<work item's id>/<sha256 of the JSON of the event's name and head>.txt` of the run folder, written whole and readable by the user alone. The hash is the file's name because a check's name may hold any character.

**Decision: a read of an output stores what `gh` gave after the daemon's close began.** The close waits for the read, so the text and the store are written before the close ends, and a call the close ended throws and stores nothing. The guard on the close that `67ed77bcc` held there was taken out in `3389636d7`. It refused only a read that `gh` answered after the close set the daemon closed and before it ended the calls under way, a moment no case can place a call in, so no case could hold it, and what it refused does no harm. Judged against `skills/core/SKILL.md` *The rule a mechanism is kept against*.

**Decision: two existing cases of `apps/desktop/test/daemon-pull-request.test.ts` were narrowed.** In the case `reads the pull request again at a readLists …`, the read of a failed check's output that follows the answer is no read of the pull request, so the case compares the calls of `gh pr` alone. The helper `answered` takes the inbox before the answer to request 1, and not before the last message, since a read of an output can send the lists after the answer. Neither change removes what the case held.

**For phase 3's builder.** H1 is `PullRequest.failedChecks`, absent where no check failed, in the order of `list`. H2's refusals are `check-output.ts#checkOutputAnswer`'s sentences. The stand-in `apps/desktop/test/fixtures/sample-gh/gh` answers none of the reads of H3 yet, as *Scope* item 7 leaves to phase 3, and a read it does not answer leaves the event `unread`. The chain cases' stand-in (`apps/desktop/test/chain-run.ts#ghStandIn`) keys those reads as `checks`, `annotations`, `status` and `log` (`GH_CALLS`), and `callKind` names a call's kind.

The cases seen red against the code before the change, with `agentic red`, run in `apps/desktop`. The store's case:

```
agentic red --from 8d62676b2 --tests "node scripts/test-in-electron.mjs test/repositories.test.ts -t 'failed-check events'" src/daemon/github.ts src/shared/protocol-github.ts
agentic red: red (exit 1 with the paths as 8d62676b2 holds them, exit 0 at HEAD 67ed77bcc; 0 of 2 paths did not stand at 8d62676b2, and 0 files of HEAD's were taken out; 6.3s)
```

The daemon cases of P4, P5 and P7, of P2, and the two of P6, and the case of `daemon-gate.test.ts` whose id is given to a new work item, each seen failing in the run's output:

```
agentic red --from 8d62676b2 --tests "node scripts/test-in-electron.mjs test/daemon-pull-request.test.ts test/daemon-gate.test.ts -t 'P4, P5|P6|reads its output no more|nor the texts'" src/daemon/daemon-pull-request.ts src/daemon/daemon-handlers.ts src/daemon/daemon.ts src/daemon/github.ts src/daemon/daemon-work-items.ts src/daemon/daemon-creation.ts
agentic red: red (exit 1 with the paths as 8d62676b2 holds them, exit 0 at HEAD 67ed77bcc; 0 of 6 paths did not stand at 8d62676b2, and 0 files of HEAD's were taken out; 126.4s)
```

The mutation claims of `check-failures.ts`, a unit the change adds, under `test/check-failures.test.ts`: each condition of `failuresAfter`, its kept event and its new event's time, `sameEvent`, `withFailures`, `withOutput`'s two guards, and each field `isFailedCheck` and `failedCheckOf` read:

```
agentic mutate src/daemon/check-failures.ts --replace … (17 pairs) --tests "node scripts/test-in-electron.mjs test/check-failures.test.ts --bail=1" --out <scratch>/mutants-failures
agentic mutate: 17 mutants, 17 red, 0 SURVIVED, 0 with no verdict (13.6s)
```

The mutation claims of `check-output.ts`, a unit the change adds, under `test/check-output.test.ts`: the address's reading, the check name's query, the two matches, the statuses' description, the reads of the annotations and of the log, the control sequences, the join and the order of the parts, the annotations' level and line, the check run's addresses and count, the cut, the keep, `keepOnly` and `drop` in the run folder and in memory, each arm of `checkOutputAnswer`, the file's name, and each reader's refusal. Mutant 29, the removal of `checkRunsOf`'s refusal of an answer that holds no list, survived:

```
agentic mutate src/daemon/check-output.ts --replace … (31 pairs) --tests "node scripts/test-in-electron.mjs test/check-output.test.ts --bail=1" --out <scratch>/mutants-output
agentic mutate: 31 mutants, 30 red, 1 SURVIVED, 0 with no verdict (23.1s)
```

The case `throws where a call fails, and where an answer of the check runs …` gained an answer of JSON that holds no list, and the surviving mutant seen red against it after:

```
agentic mutate src/daemon/check-output.ts --replace 'if (!isRecord(value) || !Array.isArray(value.check_runs)) return null;' '' --tests "node scripts/test-in-electron.mjs test/check-output.test.ts --bail=1" --out <scratch>/mutants-output-2
red: the cases failed against the mutation (exit 1) (1.5s)
```

The seams of `daemon-pull-request.ts` broken under the cases of P2, P3 with P4, P4 with P5, and P6 of `test/daemon-pull-request.test.ts`: the call of `PullRequestSubject.readOutputs` at the turn's end taken out; `readPullRequest`'s call of `PullRequestSubject.judgeFailures` taken out and given no stored events; `readPullRequest`'s and `adopt`'s calls of `PullRequestSubject.settleFailures` taken out; `adopt`'s judgment taken out; `judgeFailures`'s new event's time and its tries; `settleFailures`'s call of `KeptOutputs.keepOnly` and its forgetting of tries; `readOutputs`'s guard on a read under way, its try and its send of the lists; `watching`'s reads of outputs; `readOutput`'s `none` and its guard on an event that no longer stands; `answerCheckOutput`'s read of the text; and `dropCheckOutputs`'s call of `KeptOutputs.drop`. A first call of this batch timed out at 400 s with no verdict on its baseline, which waited for the machine's slots behind another worktree's screenshot run; the batch ran again with a longer bound:

```
agentic mutate src/daemon/daemon-pull-request.ts --replace … (18 pairs) --tests "node scripts/test-in-electron.mjs test/daemon-pull-request.test.ts --bail=1 -t 'P2|P3, P4|P4, P5|P6'" --timeout 1800 --out <scratch>/mutants-dpr-b
agentic mutate: 18 mutants, 18 red, 0 SURVIVED, 0 with no verdict (587.8s)
```

The store's reader in `github.ts#isPullRequest` and `github.ts#pullRequestOf`, broken under `test/repositories.test.ts`:

```
agentic mutate src/daemon/github.ts --replace … (4 pairs) --tests "node scripts/test-in-electron.mjs test/repositories.test.ts --bail=1" --timeout 1200 --out <scratch>/mutants-github
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (4.2s)
```

The chain cases' stand-in for `gh`, `test/chain-run.ts`, broken in its keys, its accepted calls, its default answers, `callKind` and `calls`'s check, under `test/gh-stand-in.test.ts`. Mutant 9, `callKind`'s match of a check run's path without its end, and mutant 10, `calls`'s check taken out, survived:

```
agentic mutate test/chain-run.ts --replace … (10 pairs) --tests "node scripts/test-in-electron.mjs test/gh-stand-in.test.ts --bail=1" --timeout 1200 --out <scratch>/mutants-stand-in
agentic mutate: 10 mutants, 8 red, 2 SURVIVED, 0 with no verdict (15.4s)
```

The case of `callKind` gained the path of one check run, and the case `refuses with exit 97 a gh api of a path …` was written for `calls`'s check; the two mutants seen red against them after:

```
agentic mutate test/chain-run.ts --replace … (2 pairs) --tests "node scripts/test-in-electron.mjs test/gh-stand-in.test.ts --bail=1" --timeout 1200 --out <scratch>/mutants-stand-in-2
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.2s)
```

The root's seams in `daemon.ts`: the removal of a deleted work item's texts, of a created work item's whose id was an earlier one's, and the handler of `readCheckOutput`, under the cases of P2 and of P4 with P5 and the case of `daemon-gate.test.ts` whose id is given to a new work item:

```
agentic mutate src/daemon/daemon.ts --replace … (3 pairs) --tests "node scripts/test-in-electron.mjs test/daemon-pull-request.test.ts test/daemon-gate.test.ts --bail=1 -t 'P2|P4, P5|nor the texts'" --timeout 1800 --out <scratch>/mutants-daemon
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (37.7s)
```

The entry of `readCheckOutput` in `daemon-handlers.ts#handlerTable` turned to nothing, under the case of P4 with P5:

```
agentic mutate src/daemon/daemon-handlers.ts --replace '    readCheckOutput: (socket, message) => pullRequest.readCheckOutput(socket, message),' '    readCheckOutput: () => undefined,' --tests "node scripts/test-in-electron.mjs test/daemon-pull-request.test.ts --bail=1 -t 'P4, P5'" --timeout 1800 --out <scratch>/mutants-handlers
red: the cases failed against the mutation (exit 1) (32.9s)
```

`<scratch>` is the phase's scratch directory outside the repository.

**The suite commands of the phase**, in `apps/desktop`, over the files `node apps/desktop/scripts/tests-reading.mjs` printed, run from the repository's top, for the 18 paths `git diff --name-only 8d62676b2 99f4e8fd1` names. The listing printed 214 files, among them `test/check-failures.test.ts`, `test/check-output.test.ts`, `test/daemon-pull-request.test.ts`, `test/pull-request.test.ts`, `test/gh-stand-in.test.ts`, the size case `test/file-sizes.test.ts`, the citations case `test/citations.test.ts`, and 52 built-app files:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the 214 files>
 Test Files  207 passed | 7 skipped (214)
```

The files of the layer `daemon` the phase changed, slowed:

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-pull-request.test.ts test/daemon-gate.test.ts
 Test Files  2 passed (2)
```

The project's typecheck, `pnpm run typecheck` in `apps/desktop`, exited 0 at `99f4e8fd1`. The screenshot run, `pnpm --filter @owlery/desktop run screenshots` from the repository's top, exited 0 at `99f4e8fd1`, as `gaps.md` records. Row P9's search, `git grep -n -i -E "actions|workflow|job|runner" -- apps/desktop/src/shared/protocol-github.ts` from the repository's top, printed nothing and exited 1 at `99f4e8fd1`. `agentory/config.json` declares no `Fast checks` key, so no such command ran.
