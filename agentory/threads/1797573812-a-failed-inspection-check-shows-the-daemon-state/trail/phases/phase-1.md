# Phase 1: 1797573812-a-failed-inspection-check-shows-the-daemon-state

## What this phase found

**The frame held, read on the tree the phase built on.** The frame was written at `d0c815568`, and the phase built on `f0e385fb0`, which holds two items of the release merged since. `a8d9c5b9a`, the merge of pull request #1524 for #1475, added `startedAt` to `PullRequestCheck` and `FailedCheck`, and changed `check-failures.ts`, `check-output.ts#handedFailure` and the comparison of two events. `11e63369b`, the merge of pull request #1532 for #1474, added `WorkItem.branchHead` and rewrote the merge button's row of `docs/design.md` *Components and their states*. The `from` of each operation of `## Rule changes` stood once in its section at `f0e385fb0`, the row "The inspection's place" among them, which #1474 did not touch. So each `to` was written as the design states it. *Judgments of the run* holds no correction row.

**Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*.**

- How the window tells that the branch's head is the pull request's head: by the whole `WorkItem.branchHead` that #1474 added. `inspectionApartSays` says nothing where the daemon sends no `branchHead`, as a daemon of an earlier build does, and such a daemon sends no `inspectionCheck` either. Judged against S4 and G6.
- The sentence's words: `The check "inspection" failed on GitHub at the pull request's head: <title>`, or `The check "inspection" failed on GitHub at the pull request's head, and Owlery holds no title of that run.` A title that holds only white space counts as none. The window alone reads them. `apps/desktop/test/inspection-apart.test.ts` and the built-app case pin them (contract rule 14). Judged against S1 and S2.

**Gaps of the frame filled.** Each is a choice the frame names nowhere, and the reader is the round.

- The window needs the name of the check. The constant `INSPECTION_CHECK` stood in `apps/desktop/src/daemon/chain/pull-request.ts`, and no module of `apps/desktop/src/renderer` imports a module of the daemon. The phase moved it to `apps/desktop/src/shared/protocol-github.ts` beside `InspectionCheck`, and `chain/pull-request.ts`, `release-close.ts` and `pull-request-checks.ts` import it from there. This is a move. The existing cases of `pull-request-checks.test.ts`, `chain-pull-request.test.ts` and `daemon-release-close.test.ts` passed at the new place. The census is `grep -rn "export const INSPECTION_CHECK\|INSPECTION_CHECK } from\|INSPECTION_CHECK, " apps/desktop/src apps/desktop/test`. It printed one definition, in `shared/protocol-github.ts`, and four imports from it.
- `inspectedIn` now reads `inspectionCheckIn(rollup)?.state === "passed"`. So the sentence and Owlery's delegated merge read one pick of the newest run, which S5 and the `chosen` row of H1 ask for. The cases of `inspectedIn` that stood hold the pick unchanged.
- The store's reader of H1, `isInspectionCheck`, stands in `apps/desktop/src/daemon/pull-request-checks.ts` and not in `github.ts`, which stands at 793 lines. `github.ts#isPullRequest` calls it.
- The watch's read keeps no `inspectionCheck` of the pull request stored before it (`daemon-pull-request.ts#readPullRequest`). The press of "Merge" keeps none either (`daemon-merge-pull-request.ts#afterRead`). So a read that lists no run of `inspection` stores none, as H1 states. A read that failed keeps the stored one, which S9 asks.
- The watch's read stores only where the stored pull request differs from the one it began from in its events' outputs, hands and comment events alone. A read of an output now also writes the event's `title` (H2). The comparison now leaves the title out, as it leaves the output out. Without that, the read that spans an output's read stored nothing. The case "stores a read of the pull request whose call of gh spans the store of an output's read" of `daemon-pull-request.test.ts` failed until the phase made this change.
- `readCheckOutput` asks the log only where the app is GitHub's Actions and an address of the run names a job (`JOB_ADDRESS`), so the read keeps both the app's check and the address's. `matched` reads a check run by any of its two addresses, so the read tests both. The `chosen` row names the address alone. Keeping the app's check asks no log of a check run another app gives at a job's address.

**Departures from the frame.**

- The built-app case of S1 and S10 stands in `apps/desktop/test/pull-request-comments-view.test.ts`, as its first case, with that file's own stand-in for `gh`. It does not use the screenshot run's stand-in, `apps/desktop/test/fixtures/sample-gh/gh`, which the row of #1516 in `frame/plan.md` *Overlap with the release* names. The file already starts a cleared work item with an open pull request, and its stand-in answers what each case sets. Only the command `screenshots` runs the screenshot run's stand-in. So the work changes no file of `fixtures/sample-gh/`, and the overlap that row names with #1516 does not arise. The case stands first because the cases after it hand a batch of comments, which may lapse the inspection.
- `frame/design.md` G8 says the case gives its stand-in a job's address. The phase kept the check list's address of `build`, `https://github.com/owner/project/runs/build`, which the events' cases compare. It gave the stand-in's check run a second address, its `html_url`, at a job's address: `https://github.com/owner/project/actions/runs/7/job/21` (`buildRuns`). The cases of the log read through the watch hold as before.
- H1 carries no start, and the window finds the event of the title by the check's name, the head and the newest run's address. Since #1475, two posts of a commit status can share one address. For a commit status the read of the output gives no title (H2), so the sentence then says Owlery holds none. A check run a workflow posts gets an address of its own at each post (G3).
- The press of "Merge" had no case that failed where it kept the stored newest run. The phase extended the case "sets the fields its reads give on a pull request an earlier build stored" of `apps/desktop/test/daemon-merge-pull-request.test.ts`, the S8 case of #1342.

**Suites.** The phase ran, in `<root>/apps/desktop`, `node scripts/test-in-electron.mjs test/check-output.test.ts test/check-failures.test.ts test/pull-request-checks.test.ts test/inspection-apart.test.ts test/daemon-pull-request.test.ts test/daemon-merge-pull-request.test.ts`, then `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-pull-request.test.ts test/daemon-merge-pull-request.test.ts test/pull-request-comments-view.test.ts`, then `pnpm run typecheck`. It ran `OWLERY_BACKGROUND=1 pnpm --filter @owlery/desktop run test:app` and `pnpm --filter @owlery/desktop run screenshots` from `<root>`. `node apps/desktop/scripts/tests-reading.mjs` over the phase's paths prints 276 test files. Beyond the files above, they are the broad run's, which runs every test file at a work item's first gate.

**Seen red and mutation claims.** Each run below was typed in `<root>/apps/desktop` after the commit `4b66f9b57`, and the case in `daemon-merge-pull-request.test.ts` after `a9f239951`. `<root>` is the repository's top, and `<scratch>` is this phase's scratch directory. Each new case was seen red against a break of a unit the phase adds or of a guard it names.

The read of a posted check's output asks no log and gives its title: `check-output.test.ts`, the case "asks no log of a check run a workflow posted through GitHub's API", failed on mutants 1, 3, 4 and 5, and "asks no annotations of a check run that counts none" failed on mutant 2.

```
agentic mutate src/daemon/check-output.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/check-output.test.ts --bail 1" --out <scratch>/mut-check-output --replace 'const job = run.app === ACTIONS_APP && run.links.some((link) => JOB_ADDRESS.test(link));' 'const job = run.app === ACTIONS_APP;' --replace 'const job = run.app === ACTIONS_APP && run.links.some((link) => JOB_ADDRESS.test(link));' 'const job = run.links.some((link) => JOB_ADDRESS.test(link));' --replace '\/job\/\d+(?:[/?#]|$)/u;' '\/job\/\d+$/u;' --replace '...annotations, log]), title: run.title };' '...annotations, log]), title: null };' --replace '?? null]), title: null };' '?? null]), title: "status" };'
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (4.7s)
```

The title on the event, its store and its read back: `check-failures.test.ts`, the cases "takes a read output, with the title the read gave", "takes the title a read of the output stored meanwhile", "reads an event with its five fields" and "reads and copies an event's title".

```
agentic mutate src/daemon/check-failures.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/check-failures.test.ts --bail 1" --out <scratch>/mut-check-failures --replace '(sameEvent(each, event) ? { ...each, output, title } : each)' '(sameEvent(each, event) ? { ...each, output } : each)' --replace '{ output: stands.output, ...(stands.title === undefined ? {} : { title: stands.title }) }' '{ output: stands.output }' --replace '(event.title === undefined || event.title === null || typeof event.title === "string")' 'true' --replace 'output, ...(title === undefined ? {} : { title }), ...(typeof taken' 'output, ...(typeof taken' --replace 'output, ...(title === undefined ? {} : { title }), ...(typeof taken' 'output, ...(typeof title === "string" ? { title } : {}), ...(typeof taken'
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (5.1s)
```

The newest run of `inspection` and the store's reader of it: `pull-request-checks.test.ts`, the new cases "gives the newest run of inspection by its name alone" and "reads and copies the newest run of inspection a store holds", and the cases of `inspectedIn` that stood.

```
agentic mutate src/daemon/pull-request-checks.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/pull-request-checks.test.ts --bail 1" --out <scratch>/mut-checks --replace 'const read = passed ?? newest ?? named[0];' 'const read = newest ?? passed ?? named[0];' --replace 'const read = passed ?? newest ?? named[0];' 'const read = passed ?? newest;' --replace '(kept === undefined || startedAt(each.entry) >= startedAt(kept.entry' '(kept === undefined || startedAt(each.entry) > startedAt(kept.entry' --replace '  return { state, link };' '  return { state, link: null };' --replace 'return inspectionCheckIn(rollup)?.state === "passed";' 'return inspectionCheckIn(rollup) !== undefined;' --replace 'isRecord(value) && INSPECTION_STATES.includes(value.state) && ' 'isRecord(value) && ' --replace '&& (value.link === null || typeof value.link === "string");' ';' --replace '|| (entry.__typename === "StatusContext" && entry.context === INSPECTION_CHECK)));' '|| false));'
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (7.5s)
```

The store's reader and copy of H1 in `github.ts`, under the case "reads and copies the newest run of inspection a store holds". The first `--replace` text was typed with the line break that ends its line in the file, written `<line break>` here.

```
agentic mutate src/daemon/github.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/pull-request-checks.test.ts test/check-failures.test.ts --bail 1" --out <scratch>/mut-github-logic --replace '    (value.inspectionCheck === undefined || isInspectionCheck(value.inspectionCheck)) &&<line break>' '' --replace '...(inspectionCheck === undefined ? {} : { inspectionCheck: { state: inspectionCheck.state, link: inspectionCheck.link } }), ' '' --replace '{ inspectionCheck: { state: inspectionCheck.state, link: inspectionCheck.link } }' '{ inspectionCheck }'
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (3.5s)
```

The read of a pull request gives H1 (`github.ts#viewPullRequestUpdated`): `daemon-pull-request.test.ts`, the case "reads the output of the check inspection a workflow posted with no log asked", failed at its line `expect(kept?.inspectionCheck)`.

```
agentic mutate src/daemon/github.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-pull-request.test.ts --bail 1 -t 1387" --out <scratch>/mut-github-daemon --replace '...(inspectionCheck === undefined ? {} : { inspectionCheck }), ' ''
red: the cases failed against the mutation (exit 1) (3.4s)
```

The watch's store of H1 and H2 (`daemon-pull-request.ts`). The first mutant failed the #1387 case on `not.toHaveProperty("inspectionCheck")`. The second failed the P8 case "stores a read of the pull request whose call of gh spans the store of an output's read". The third failed the P4 case "stores a check failed at the head as an event".

```
agentic mutate src/daemon/daemon-pull-request.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-pull-request.test.ts --bail 1 -t '1387|P8'" --out <scratch>/mut-dpr-2 --replace 'rewriteFailure: _____, inspectionCheck: ______, ...kept' 'rewriteFailure: _____, ...kept' --replace '.map(({ taken: _, title: __, ...event }) =>' '.map(({ taken: _, ...event }) =>' --replace 'read.text === "" ? "none" : "kept", read.title);' 'read.text === "" ? "none" : "kept", null);'
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (43.0s)
```

The press of "Merge" lets H1 go. The same break survived the files `daemon-merge-pull-request.test.ts`, `merge-pull-request.test.ts` and `pull-request.test.ts` before the phase extended the S8 case of #1342. After that commit, the extended case failed at `not.toHaveProperty("inspectionCheck")`.

```
agentic mutate src/daemon/daemon-merge-pull-request.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts test/merge-pull-request.test.ts test/pull-request.test.ts --bail 1" --out <scratch>/mut-dmpr --replace 'mergeState: __, inspectionCheck: ___, ...rest' 'mergeState: __, ...rest'
SURVIVED: the cases passed against the mutation, so nothing they run watches this unit (52.8s)
```

```
agentic mutate src/daemon/daemon-merge-pull-request.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts --bail 1 -t S8" --out <scratch>/mut-dmpr-2 --replace 'mergeState: __, inspectionCheck: ___, ...rest' 'mergeState: __, ...rest'
red: the cases failed against the mutation (exit 1) (7.9s)
```

The judgment of the two answers: `inspection-apart.test.ts`. Each mutant failed one of its cases of S1, S2, S3 or S4.

```
agentic mutate src/renderer/view/inspection-apart.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/inspection-apart.test.ts --bail 1" --out <scratch>/mut-apart --replace 'workItem.inspection?.state !== "cleared" || ' '' --replace 'pullRequest.state !== "open" || ' '' --replace ' || workItem.branchHead !== pullRequest.head) return null;' ') return null;' --replace '  if (check?.state !== "failed") return null;' '' --replace 'event.name === INSPECTION_CHECK && ' '' --replace 'event.head === pullRequest.head && ' '' --replace ' && event.link === check.link)' ')' --replace 'title.trim() !== ""' 'true' --replace 'title === null ? `${said}' 'false ? `${said}'
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (7.4s)
```

The seam of the foot (`column.ts#showInspection`), its call of `inspectionApartSays` taken out, broken under the built-app case "says under the cleared head of the view's foot that GitHub's check inspection failed" of `pull-request-comments-view.test.ts`. The case failed with "the window never showed the check's sentence with its title under the foot's head".

```
OWLERY_BACKGROUND=1 agentic mutate src/renderer/column.ts --timeout 600 --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/pull-request-comments-view.test.ts --bail 1 -t 1387" --out <scratch>/mut-column --replace 'inspectionWhy.textContent = shown.why === "" ? (inspectionApartSays(workItem) ?? "") : shown.why;' 'inspectionWhy.textContent = shown.why;'
red: the cases failed against the mutation (exit 1) (40.5s)
```
