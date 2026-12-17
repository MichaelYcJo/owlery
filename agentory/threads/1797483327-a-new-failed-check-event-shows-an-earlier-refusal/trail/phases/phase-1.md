# Phase 1: 1797483327-a-new-failed-check-event-shows-an-earlier-refusal

## What this phase found

The frame held as its one *Judgments of the run* row left it (no correction row). Each `chosen` row and handover was built as stated: the window's key is the work item, the check's name, the head and `since` (H2); `checkOutput` carries `since` (H1).

Choices taken from `left to the build` rows, judged against `frame/plan.md` *Alternatives considered*:

- The protocol member types `since` as optional (`since?: number`) in `apps/desktop/src/shared/protocol.ts`. H1 writes `since: number`. The optional type makes the window's reading of an answer without it (S6) a read the compiler holds, where a required type would make `message.since ?? since` an unnecessary condition. The daemon of this build sends it in every answer. No other program reads the type.
- Further places that state the key, beyond G12's list: the `since` description of `FailedCheck` in `apps/desktop/src/shared/protocol-github.ts` (*Scope* item 4 names it), the header comments of `askCheckOutput`, `takeCheckOutput` and `takeCheckOutputRefusal`, and the comment of `CheckRowOutput.head`, which no longer says the head tells an event from a later one of the same check. The search `git grep -E "its check's name at its head|the check's name and the head|the head the event failed at|whose row was pressed"` at HEAD prints the places that remain, which state the key correctly or name no key (`daemon/comment-batch.ts`, `docs/architecture.md`, `docs/iadd.md`, `test/memory.ts`, as G12 says they hold).

Departures from the frame: none. The press of "Show output" in `apps/desktop/src/renderer/column.ts` passes the row's `since`, which `CheckRowOutput` gained as a field (*Scope* item 1's "names the pressed row's event").

`frame/plan.md` *Phases* cell lists the `check-failed` then `pull-request-comments` screenshot views as reproducing the symptom. The view `pull-request-comments` waits for S9 now; the run at the base was not taken (not done, `gaps.md`).

Fast checks: `agentory/config.json` holds no `Fast checks` key and the repository holds no lint script, so the run the key names was not taken; `pnpm run typecheck` ran in `apps/desktop`.

Suites run, all in `apps/desktop` from the worktree, each under the launcher's slots (executed):

```
node scripts/test-in-electron.mjs test/view-check-output.test.ts test/check-output.test.ts test/daemon-pull-request.test.ts test/citations.test.ts test/file-sizes.test.ts
 Tests  82 passed (82)
pnpm run typecheck
exit 0 (tsc --noEmit, no output)
pnpm run screenshots   (OWLERY_SCREENSHOT_DIR in scratch)
 Tests  1 passed (1)
```

`node apps/desktop/scripts/tests-reading.mjs` over the changed paths printed `test/citations.test.ts`, `test/file-sizes.test.ts` and `test/role-bundle-shared-skills.test.ts` besides the files above; the third ran alone (`Tests  11 passed (11)`), the first two in the run above. ```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-pull-request.test.ts test/check-output.test.ts
 Tests  48 passed (48)
OWLERY_BACKGROUND=1 pnpm run test:app
 Tests  1 failed | 382 passed | 13 skipped (396)
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/usage-panel.test.ts
 Tests  6 passed (6)
```

The one failure of `test:app` is `test/usage-panel.test.ts`, the case ending "so the press opens the work item it was made on (S9)", which timed out waiting for a view the press opens (`the window never showed Alpha's view`) while the machine was loaded by other runs; the file passed alone at the same commit, so the failure is one in a run of two and the phase does not chase it. The phase changes nothing the case reads (the usage panel).

Mutation claims, from `agentic mutate` over the units the phase adds. The first run, of `facts.ts`, broke the key's `since` compare, and two cases of `test/view-check-output.test.ts` failed:

```
agentic mutate src/renderer/view/facts.ts --replace "read.head === event.head && read.since === event.since ? read" "read.head === event.head ? read" --tests "node scripts/test-in-electron.mjs test/view-check-output.test.ts"
red: the cases failed against the mutation (exit 1) (6.6s)
```

`src/renderer/check-output.ts`, two breaks in one call: the answer's `since` replaced by the pressed row's, and the refusal held with `since: 0`:

```
agentic mutate src/renderer/check-output.ts --replace "since: message.since ?? since" "since" --replace "read = { workItemId, name, head, since, refusal" "read = { workItemId, name, head, since: 0, refusal" --tests "node scripts/test-in-electron.mjs test/view-check-output.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (7.8s)
```

`src/daemon/check-output.ts`, the answer without `since`:

```
agentic mutate src/daemon/check-output.ts --replace "since: event.since, text" "text" --tests "node scripts/test-in-electron.mjs test/check-output.test.ts"
red: the cases failed against the mutation (exit 1) (4.3s)
```

The seam of `column.ts` passing `output.since` to `askCheckOutput` has no case in a layer that draws it outside the screenshot run, and `tsc` holds the argument's presence; the break `askCheckOutput(workItemId, name, output.head, 0)` was not run (see `gaps.md`).
