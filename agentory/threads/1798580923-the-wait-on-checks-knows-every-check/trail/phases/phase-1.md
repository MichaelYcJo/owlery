# Phase 1: 1798580923-the-wait-on-checks-knows-every-check

## What this phase found

**The frame.** Two of its lines read differently on one state: a head that lists no check and whose workflow run ended without passing. `frame/design.md` A7 has the wait go on where no check is listed, "whether or not a run is listed". H1 puts the end at 1 before that and does not ask whether a check is listed. The build ends at 1 there, since H1 is the handover and A4 gives a workflow file GitHub could not start as its example. The case "ends the wait at 1 where GitHub lists no check" holds it.

**The choices taken from the `left to the build` rows of `frame/plan.md` *Alternatives considered*.**

- The call that gives the runs is `gh api --hostname <host> repos/<owner>/<name>/actions/runs?head_sha=<head>&per_page=100`. The host and the repository come from the pull request's address, which the call for its head now asks for beside the head's id. So a number, an address and `--repo` are served alike, in any folder.
- One page is read. Where GitHub counts more runs than it gave, the wait ends at 2, as A8 has it.
- A run with no id, workflow, event, status or time ends the wait at 2. `apps/desktop/src/daemon/head-runs.ts` takes a run with no time as the oldest. The script refuses it, since the wrong run of two could then count, and A8 has nothing that does not read pass.
- The words of the lines. Exit 1: `a workflow ended without passing: <name>, <conclusion> <address>`, for each such workflow. Exit 3 joins with `;` what the last read stood on: no check listed, a check still running, `a workflow waits for a person's approval on GitHub: <name>, action_required <address>`, `a workflow had not ended: <name>, <status> <address>`. Exit 0 beside no workflow run says that GitHub lists none, so a reader sees that the wait stood on the list alone.
- Further places that state a fact of R1: `git grep -l checks-wait` outside `agentory/threads/` names only files the frame's table of R1 holds.

**The runs**, at `1049c400a`:

- `test/checks-wait.test.ts` passed as the baseline of the second mutation run below.
- `node apps/desktop/scripts/tests-reading.mjs CLAUDE.md scripts/checks-wait.mjs apps/desktop/test/checks-wait.test.ts` names four more files. `test/citations.test.ts`, `test/file-sizes.test.ts` and `test/case-candidates.test.ts`: 43 passed. `test/case-candidates-new.test.ts`: 3 passed, at `03b4ae57b`, which differs from `1049c400a` in `test/checks-wait.test.ts` alone.
- `pnpm run typecheck` in `apps/desktop` and `node scripts/documents-check.mjs` exited 0.
- `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line.

**The real path, the builder's part.** `node scripts/checks-wait.mjs 2177 8776723bce6a73b1e554f41dcc0512b345189d4e --until <time>` ended at 0, with lines for `check / check`, `inspection / records` and the status `inspection`. The same pull request by its address, from a folder outside the repository, printed the same lines and ended at 0. #2124, #2014 and #1916 each hold a cancelled run of `inspection` and a newer one that passed, and the command said of each that every check passed (A6). #2165 ended with its failed check `check / reading`. GitHub counted no run of this repository that waits for an approval, so A3 stands on its cases. No run here met a check still to come: that is the orchestrator's run, an open row of `gaps.md`.

**Mutants.** `agentic red` shows nothing of the new cases: the old script's first call has another key than the stand-in answers, so every case fails at that call whatever it asserts. Each new unit was broken in the new script instead, at `03b4ae57b`. The breaks in `scripts/checks-wait.mjs`: in `#decide`, the hold on a run not ended, the hold on an approval, the end at 1, a failed check before a failed run, the hold on an empty list and the words beside no run; in `#PASSING`, `neutral` and `skipped`; in `#workflowRuns`, the newer attempt, the later id, the workflow and the event of the key, the count against the list, the checks of the list, the count, the status and the time, `run_started_at`, the host and the repository; in `#main`, the runs before the checks; in `#stoodOn`, each of its four parts; in `#waitsForApproval`, the status and the conclusion; in `#named`, the conclusion; in `#ask`, the bound; in `#checks`, the answer for a head with no check; in `#head`, the address.

```
agentic mutate scripts/checks-wait.mjs --replace <31 pairs, the breaks above> --tests "node scripts/test-in-electron.mjs test/checks-wait.test.ts --bail 1" --cwd apps/desktop --timeout 2400 --out <scratch>/mutants
agentic mutate: 31 mutants, 29 red, 2 SURVIVED, 0 with no verdict (552.5s)
```

The two survivors took out the check that the runs are a list and the check that the head has an address. The case "ends at 2 where the answer holds no list" now answers a count with no list, and "ends at 2 for an answer that does not read as JSON, and for a head with no id or no address" gained the head with no address. Each was seen red against its break at `1049c400a`:

```
agentic mutate scripts/checks-wait.mjs --replace "!Array.isArray(answer?.workflow_runs) || " "" --replace 'oid === "" || address === null' 'oid === ""' --tests "node scripts/test-in-electron.mjs test/checks-wait.test.ts --bail 1" --cwd apps/desktop --timeout 2400 --out <scratch>/mutants-2
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (74.8s)
```

`<scratch>` is the builder's scratch directory. Both calls ran inside one case of a probe file, since removed, which the launcher ran as any test file. A launcher that a case starts takes no slot of its own, so the mutants waited for the machine once and not once each.

**The time of the test file.** Each read costs four starts of the stand-in. With 64 cases the file took 36 s of its layer's budget of 60 s, so the cases over statuses and conclusions were cut to those the code tells apart. The new cases that end at the bound give a bound already past, for which the command allows its first read 20 s, so they do not race the clock, but for the one named below.

Cases that drive another program:

- `apps/desktop/test/checks-wait.test.ts` "ends at the bound with 3 and lists each check of its last read": the read of the lines stands on the command's first read being whole before its bound, 4 s away, at line 283. No wait shows it: the bound's coming is the case's fact, and 4 s keeps the room `docs/testing.md` *Waits* records over the added call. The asserted calls fail the case where the first read was cut.
- `apps/desktop/test/checks-wait.test.ts` "ends at the bound with the call of the workflow runs still out": the read stands on the call for the head having ended before the bound, 3 s away, at line 315, on the same ground, and the asserted calls fail the case where it had not.
- none in `apps/desktop/test/checks-wait.test.ts` for its other changed cases: each starts the command, waits for its end, and then reads what it printed and the calls the stand-in noted.
