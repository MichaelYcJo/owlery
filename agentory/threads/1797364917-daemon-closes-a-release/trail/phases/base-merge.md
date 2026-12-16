# Base merge: 1797364917-daemon-closes-a-release

## What this phase found

**The release branch's cut of the daemon's root came into this work by a merge commit, `08d14e93e`.** The release branch stood at `a4625dfdb`, which holds #1345's pull request #1353. That work cut the root `apps/desktop/src/daemon/daemon.ts` into the record of its parts, `DaemonParts` in `apps/desktop/src/daemon/daemon-parts.ts`, and eight builders `daemon-wiring-*.ts`, which the root calls in order. Only `daemon.ts` conflicted. The merge kept the release branch's root and placed this work's hunks as #1345's `frame/design.md` H2 and H3 and its *Overlap with the release* row for #1107 give them, read at `origin/release/v0.9.0`. The lock file did not change, so no install ran.

**Where each hunk of this work's root went.** Each line below names the hunk as it stood in `daemon.ts` at `26640de0d` and where it stands after the merge.

- The import of `ReleaseCloseSubject` and `ReleaseCloseOptions`: the subject's import went into `daemon-wiring-pull-request.ts`, which builds it. The import of the type `ReleaseCloseOptions` stays in the root, for `DaemonOptions`.
- `DaemonOptions extends DraftsOptions, ReleaseCloseOptions`: in the root, where `DaemonOptions` stands. #1345's frame leaves `DaemonOptions` in the root (its *Scope*, Out).
- The doc of `DaemonOptions.runDir`, which names `releases.json`, `model-outcomes.jsonl`, `agent-memory.json` and `ready-worktrees.json` and states no count: in the root, word for word as at `26640de0d`.
- The field `releaseClose` and its comment: in `DaemonParts`, after `pullRequest`. At `26640de0d` the field shared the comment line of the releases' field, which the work had widened to hold the close. In the record each field carries its own line, so the releases' line reads as the release branch has it, and `releaseClose` takes a line of its own with the words that widening had added: "Each release's close: its pull request into the default branch, its merge where the person gave it and its tag." The record imports the type `ReleaseCloseSubject`.
- The construction of `ReleaseCloseSubject`: in `daemon-wiring-pull-request.ts`, right after `pullRequest`'s and before `mergePullRequest`'s, the place it took in the root's order. It hands the same uses, each reached through the record (`parts.store`, `parts.releases.releases`, `parts.pullRequest`'s environment, `gh` and merge turns, `parts.clientsSubject.broadcastInbox`). The builder's head comment now names the close among its parts.
- The use `releaseClose: this.releaseClose` of the clients' connection: in `daemon-wiring-clients.ts`, as `releaseClose: parts.releaseClose`, after `releases`.
- `this.releaseClose.start()` in `listen`: in the root, as `this.parts.releaseClose.start()`, after `this.parts.pullRequest.scheduleWatch()`.
- `this.releaseClose.close()` in `close`'s `githubAsked`: in the root, as `this.parts.releaseClose.close()`, after `this.parts.releases.close()`.

The work's other files, `daemon-clients.ts`, `daemon-handlers.ts` and `main.ts` among them, merged with no conflict. #1345 changed neither `daemon-clients.ts` nor `daemon-handlers.ts`.

**A case reached the root's field of the watch, which the cut moved into the record.** The case *merges into main only in its turn of the merges into main, after a merge that took its turn before it has ended (A16)* of `apps/desktop/test/daemon-release-close.test.ts` cast the daemon to read `pullRequest.mergeTurns`. After the merge the root holds no such field, and the case failed with `TypeError: Cannot read properties of undefined (reading 'mergeTurns')` in the run of the listed files at `08d14e93e`. `8b8deb1db` reads the same turns through the root's record, `parts.pullRequest.mergeTurns`. #1345's H1 names the members the cases reach on the instance, and this case is no member of its list: the case reads the record the root holds, as the record's type states.

**Counts after the merge, read by `wc -l` at `8b8deb1db`.** `daemon.ts` holds 512 lines, `daemon-parts.ts` 189, `daemon-wiring-pull-request.ts` 37 and `daemon-wiring-clients.ts` 38. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` names `apps/desktop/src/renderer/index.html` alone, at 1915 lines against 1908 at the merge base, a growth phase 3 made and the rounds have read.

**Runs.** Each ran in `apps/desktop` unless named otherwise.

- `pnpm run typecheck` at `08d14e93e`'s tree, before its commit: exit 0.
- `node apps/desktop/scripts/tests-reading.mjs` over the paths the merge and the placement changed against `26640de0d` (the nine `daemon*.ts` files of the cut and the placement, and the two architecture documents) printed 174 files: 119 of the layers `logic`, `process`, `daemon` and `pty`, and 55 of the layer `app`.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` over the 119 at `08d14e93e`: 118 files passed and `test/daemon-release-close.test.ts` failed the one case named above, 1,185 cases of 1,186 passing.
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-release-close.test.ts test/daemon-releases.test.ts` after the case's change: 2 files, 26 cases passed.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` over the 55 of the layer `app` at `8b8deb1db`: 48 files passed and 7 stayed skipped by their own variables; 360 cases passed and 13 were skipped.
- From the repository's top at `8b8deb1db`: `node scripts/documents-check.mjs` printed that the documents' leg passed, 8 documents, each with its Korean twin. `node apps/desktop/scripts/citations.mjs` printed that each citation of a unit names a file that declares it.
- `agentory/config.json` holds no `Fast checks` key, so that run was not taken.

**Seams broken.** The two calls the root makes of the close, each placed by this merge, were broken at `8b8deb1db`:

```
agentic mutate apps/desktop/src/daemon/daemon.ts --cwd apps/desktop --timeout 0 --replace '        this.parts.releaseClose.start();
' '' --replace 'this.parts.releases.close(), this.parts.releaseClose.close()]);' 'this.parts.releases.close()]);' --tests "node scripts/test-in-electron.mjs test/daemon-release-close.test.ts --bail 1" --out <scratch>/mut-root
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (85.5s)
```

The break of the start was red by *opens the release's pull request once its work merged and its branch reads settled, …*, and the break of the close by *ends the call of gh under way at the daemon's close, …*. The use of the clients' connection, `releaseClose: parts.releaseClose`, is a required member of `daemon-clients.ts#ClientsUses`, so the typecheck refuses its removal.

**Frame statements the merge leaves out of step with HEAD.** These stand in `frame/design.md` and `frame/plan.md`, which this build does not write, and the orchestrator's correction rows answer them: *Scope* item 8's "which the root builds", G11's and G12's reading of the root as the place that builds each subject, `frame/plan.md` row 22's "The root builds the close's subject", row 24 on the root's count, the *Technical context* line on `daemon.ts`, and the *Overlap with the release* rows of #1098 and #74, which read the root as the file every subject's construction meets in. Phase 2's choice on row 24, the shared comment line, no longer stands, as the record bullet above says.
