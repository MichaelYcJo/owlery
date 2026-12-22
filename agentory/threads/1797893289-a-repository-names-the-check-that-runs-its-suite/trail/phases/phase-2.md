# Phase 2: 1797893289-a-repository-names-the-check-that-runs-its-suite

## What this phase found

### Departures from the frame

- **The line of row 20 does not say "in place of a local run".** The broad gate still runs on the machine under a name until phase 4 changes the order, so those words would be false now. The sheet's row reads "`suite`, which runs the suite on the pull request's head" (`apps/desktop/src/shared/test-runner-says.ts#testRunnerRow`), and the body's line says the check runs the suite on the head commit (`testRunnerBodySays`). Phase 4 decides whether to add the words where no local run stands.
- **The rule in `docs/aicd.md` *The root and its configuration* names the daemon and the chain command as the key's readers, and not the pull request check.** `chain_check.py` does not read the key at this commit. Phase 3 adds the check to that sentence, in both editions.
- **The rule in `docs/aicd.md` *The inspection and its check* names one more thing the inspection's prompt does not name: a changed workflow file.** Rows 32 and 36 make the prompt name such a file, in phase 4, which then takes it out of the sentence. The sentence that the broad gate runs before the inspection whatever the key holds becomes false in phase 4 too.
- **Documents beyond the three rows of *Rule changes*.** The change made statements false or short in `docs/product.md` *The inspection* (the cases where "Merge" stands disabled at a cleared head), `docs/design.md` (the merge button's row, the list of views and the screenshot run's scene) and `docs/architecture.md` (the press, the sheet and the body's section). Each is rewritten in both editions.
- **The view leaves out why Owlery held a merge where the disabled "Merge" under it says the same sentence.** The screenshot run showed the sentence twice for a work item whose merge the person gave Owlery. `apps/desktop/src/renderer/view/facts.ts#pullRequestFacts` now leaves the first one out. Judged against `docs/design.md`, the merge button's row, which holds the new sentence.
- **The screenshot run draws one more view, `merge-check`.** `docs/design.md` *A pull request that changes the window carries its screenshots* asks for a shot of each view the change draws, and no view named a check. The base's commit names a check the stand-in for `gh` lists nowhere.
- **`user-flow.md` is drawn at this phase, as *Phases* row 2 gives it.** The plugin draws that file once the rounds end. It shows the local run of the broad gate, which phase 4 takes away under a name, so it has to be drawn again.

### Choices the plan left to the build

- **The commit the press reads the base's answer at** (`frame/plan.md` *Alternatives considered*, the row that opens "Which commit the watch and the press"). The press reads it as phase 1's watch does, through `baseTestRunner`: at the work item's stored base, and since the fix pass over round 1 also at the base the pull request merges into. The sheet has read it at the chain's base since that fix pass. The chain command's `body` reads it at the base its other steps read, through `apps/desktop/src/daemon/test-runner.ts#testRunnerAt`. Judged against H1, whose bound is that the branch's head is never read.

### Gaps of the frame filled

- **The stored state judges nothing before the press's own read.** The check may have passed since the watch read it. The press takes the stored `testRunner` out of its first look at the offer, reads the pull request, and refuses on what that read gave.
- **What the press stores.** It stores the check's state at the head it read, and again after the merge, so the note of phase 1 that a press drops the state no longer holds. A press on a hotfix branch without a cleared inspection reads no named check and stores none until the watch reads again.
- **A base git cannot read.** The press refuses with the sentence the daemon's merge holds with: before it calls `gh` where the stored base does not read, and after its one `gh pr view` where the base the pull request merges into does not. The sheet and the body then name no check.
- **The press reads the check once.** A run of the check that starts at the same head while the press waits for its turn of the base is not seen. `frame/design.md` *Scope* item 5 gives the verdict at the press's own read.
- **A body is not written again where the base names a check later.** Owlery writes the body at a new head, so a pull request open before the key reached the base takes the line at its next head.

### What the next phases need

- `BodyRecords.testRunner` in `apps/desktop/src/daemon/github.ts` is null from `bodyRecords`, and the composer sets it, since no record at the head holds it.
- `BackRecords.testRunner` in `apps/desktop/src/shared/protocol-back-records.ts` is the member the sheet reads. The row stands after `Gate`, or in its place where the inspection's record holds no gate.
- `apps/desktop/src/shared/code-span.ts#asCode` moved there from `apps/desktop/src/renderer/view/inspection.ts`. The cases that held it before the move hold it at the new path (`apps/desktop/test/view-inspection.test.ts`). `git grep -n "asCode"` over `apps/desktop` finds no reader of the old path.
- `apps/desktop/src/daemon/daemon-pull-request.ts` holds 932 lines and `apps/desktop/src/daemon/github.ts` 859, against the limit of 1,000.

### Runs

The test files that read the change, less those of the layer `app`, ran from `apps/desktop` at `4046bc27c` and exited 1, on a case that indexes the list of views by position:

```
xargs node scripts/test-in-electron.mjs < <scratch>/run.txt
      Tests  1 failed | 3789 passed (3790)
```

`<scratch>/run.txt` is what `node apps/desktop/scripts/tests-reading.mjs` printed for the paths changed since `4b05359c7`. That case was corrected, and the files that read what changed after `4046bc27c`, less those of the layer `app`, exited 0 at `74c98cd51`:

```
grep -vxFf <scratch>/app.txt <scratch>/r2.txt | xargs node scripts/test-in-electron.mjs
      Tests  75 passed (75)
```

The changed files of the layers `process` and `daemon` ran slowed, and exited 0:

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/test-runner-press.test.ts test/test-runner-merge.test.ts test/daemon-open-pull-request.test.ts test/daemon-reads-records.test.ts test/pull-request-send-head.test.ts test/pr-check-records.test.ts
      Tests  92 passed (92)
```

The built-app files that read the merge button, the control it shares its place with and the sheet exited 0:

```
node scripts/test-in-electron.mjs test/merge-pull-request-view.test.ts test/merge-pull-request-way-back-view.test.ts test/open-pull-request-view.test.ts test/open-pull-request-way-back-view.test.ts test/inspection-sheet-view.test.ts
      Tests  15 passed (15)
```

The screenshot run exited 0 on the tree of `b8e36b682`, whose shots stand in `screenshots/`. The typecheck and `node scripts/documents-check.mjs` exited 0 too.

### Mutations

Each new case was seen red against a mutant of the code it holds. `<scratch>` stands for the build's scratch folder.

```
agentic mutate apps/desktop/src/shared/merge-offer.ts --replace 'if (testRunner !== undefined && testRunner.state !== "passed") return' 'if (testRunner !== undefined && testRunner.state === "failed") return' --replace 'testRunner.state !== "passed") return {' 'testRunner.state !== "passed" && inspection === null) return {' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/merge-offer.test.ts test/view-merge-pull-request.test.ts --bail 1'"'"'' --timeout 900 --out <scratch>/mut-offer
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (33.6s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-merge-pull-request.ts --replace 'const named = sought === "hotfix" ? null : await baseTestRunner(item);' 'const named = await baseTestRunner(item);' --replace 'if (named?.is === "unreadable") throw new Refused(named.says);' '' --replace 'pullRequest: { ...unjudged, head: stored.pushed }' 'pullRequest: { ...stored, head: stored.pushed }' --replace 'await viewPullRequest(cli, stored.url, runner)' 'await viewPullRequest(cli, stored.url)' --replace 'await viewPullRequest(cli, read.url, runner)' 'await viewPullRequest(cli, read.url)' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/test-runner-press.test.ts --bail 1'"'"'' --timeout 900 --out <scratch>/mut-press
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (61.4s)
```

```
agentic mutate apps/desktop/src/shared/test-runner-says.ts --replace '`${asCode(name)}, which' '`\`${name}\`, which' --replace '`The check ${asCode(name)} runs' '`The check \`${name}\` runs' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/inspection-sheet.test.ts test/pull-request-sections.test.ts --bail 1'"'"'' --timeout 900 --out <scratch>/mut-says
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.9s)
```

```
agentic mutate apps/desktop/src/shared/inspection-sheet.ts --replace '...(records.testRunner === undefined ? [] : [{ label: "Test runner", value: testRunnerRow(records.testRunner) }]),' '' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/inspection-sheet.test.ts --bail 1'"'"'' --timeout 900 --out <scratch>/mut-sheet
The run's failures are kept in <main checkout>/.git/owlery-run-failures/1797898995303-78183.json
```

```
agentic mutate apps/desktop/src/daemon/records-sent.ts --replace 'testRunner: cutText(records.testRunner)' 'testRunner: records.testRunner' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/records-sent.test.ts --bail 1'"'"'' --timeout 900 --out <scratch>/mut-sent
The run's failures are kept in <main checkout>/.git/owlery-run-failures/1797898997063-78492.json
```

```
agentic mutate apps/desktop/src/daemon/daemon-reads.ts --replace '...(runner === null ? {} : { testRunner: runner })' '' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-reads-records.test.ts --bail 1'"'"'' --timeout 900 --out <scratch>/mut-reads
The run's failures are kept in <main checkout>/.git/owlery-run-failures/1797899019328-84173.json
```

```
agentic mutate apps/desktop/src/daemon/github.ts --replace '...(records.testRunner === null ? [] : ["", testRunnerBodySays(records.testRunner)]), ' '' --replace '["", testRunnerBodySays' '[testRunnerBodySays' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/pull-request-sections.test.ts --bail 1'"'"'' --timeout 900 --out <scratch>/mut-body
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.1s)
```

```
agentic mutate apps/desktop/src/daemon/pull-request-send.ts --replace 'await sending.body(sending.testRunner)' 'await sending.body(null)' --replace 'relative(worktree, directory))), testRunner };' 'relative(worktree, directory))) };' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/test-runner-merge.test.ts --bail 1'"'"'' --timeout 900 --out <scratch>/mut-send
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (23.3s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts --replace 'read = await this.followHead(held, read, cli, namedCheck(runner));' 'read = await this.followHead(held, read, cli, null);' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-open-pull-request.test.ts --bail 1'"'"'' --timeout 900 --out <scratch>/mut-follow
The run's failures are kept in <main checkout>/.git/owlery-run-failures/1797899100774-13263.json
```

```
agentic mutate apps/desktop/src/daemon/chain-command-stages.ts --replace 'testRunner: namedCheck(await testRunnerAt(at.worktree, [base.reads]))' 'testRunner: null' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/pr-check-records.test.ts --bail 1'"'"'' --timeout 900 --out <scratch>/mut-cmd
The run's failures are kept in <main checkout>/.git/owlery-run-failures/1797899227779-68226.json
```

```
agentic mutate apps/desktop/src/renderer/view/facts.ts --replace 'offer.why === heldSays ? "" : heldSays' 'offer.why === heldSays ? heldSays : heldSays' --replace 'offer?.is === "refused" && offer.why === heldSays' 'offer?.is === "refused"' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/view-line.test.ts --bail 1'"'"'' --timeout 900 --out <scratch>/mut-facts
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.7s)
```

```
agentic mutate apps/desktop/src/shared/code-span.ts --replace '.length)) + 1);' '.length)));' --tests 'sh -c '"'"'cd apps/desktop && node scripts/test-in-electron.mjs test/view-inspection.test.ts --bail 1'"'"'' --timeout 900 --out <scratch>/mut-span
The run's failures are kept in <main checkout>/.git/owlery-run-failures/1797899270055-80881.json
```

The body written into a pull request Owlery finds open had no case that failed without the name. The case was extended, and then seen red:

```
agentic mutate apps/desktop/src/daemon/daemon-pull-request.ts --replace 'found = await this.followHead(held, found, cli, namedCheck(runner));' 'found = await this.followHead(held, found, cli, null);' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/test-runner-merge.test.ts --bail 1'" --out <scratch>/mut-adopt2
The run's failures are kept in <main checkout>/.git/owlery-run-failures/1797899320256-94297.json
```
