# Inspection: 1798752123-what-a-session-wrote-stays-where-it-belongs

This inspects phase 7 alone, for #2107. The other phases are other issues' and are not built here.

## Claims re-run

Each break was run with `agentic mutate` and `--cwd apps/desktop` in a clone of the inspector's own at dddc26859. Since that commit the code differs from the audited one in one docstring alone.

| Claim | Source | Command | Result |
|---|---|---|---|
| A making waits for its own repository's look, and the case is red without the wait | `trail/rounds/round-1.md` finding 1 | `agentic mutate apps/desktop/src/daemon/judgment-worktree.ts --replace '    await this.looked.get(repo);' '' --tests "node scripts/test-in-electron.mjs test/judgment-worktree.test.ts --bail 1"` | holds: red in "is not taken for an earlier daemon's" |
| A making waits for no other repository's look | `trail/rounds/round-1.md` finding 1 | the same file and cases, `await this.looked.get(repo);` to `await Promise.all([...this.looked.values()]);` | holds: red in "begins for one repository while git does not answer", at the case's own limit |
| The worktree stands until the session's process has ended | `trail/phases/phase-7.md`, the breaks of `judgment-worktree.ts` | the same file and cases, `await Promise.race([session.over, this.closed]);` to nothing | holds: red in the file's first case, where `--bail` ended the run |
| The daemon's close has the run stopped before the removal | `trail/phases/phase-7.md`, the breaks of `judgment-worktree.ts` | the same file and cases, `if (this.closing.signal.aborted) await session.run?.stop();` to nothing | holds: red in "is gone once the daemon has closed" |
| The removal runs no hook, so it starts also where the close ends its reads | `trail/rounds/round-1.md` finding 2, `gaps.md` row 5 | `agentic mutate apps/desktop/src/daemon/session-worktrees.ts --replace ', env, hooks: "none" })(repo' ', env })(repo'` with the same cases | holds: red in "is removed also where the daemon's close ends its reads" |
| A left worktree is known by its lock's reason too | `trail/phases/phase-7.md`, the survivor made red | the same file and cases, `lockReason === kind.reason && ` to nothing | holds: red in "is removed at the next daemon's start" |
| The ask holds its session from the turn it began in | `trail/phases/phase-7.md`, the breaks of `daemon-release-proposal.ts` | `agentic mutate apps/desktop/src/daemon/daemon-release-proposal.ts --replace 'begun: (begun) => (ask.session = begun),' '' --tests "node scripts/test-in-electron.mjs test/daemon-release-proposal.test.ts --bail 1"` | holds: red in "stops the session of an ask that a newer ask for the same repository takes the place of" |
| An ask withdrawn during the making begins no session | `trail/phases/phase-7.md`, the breaks of `daemon-release-proposal.ts` | the same file and cases, `ended: ask.cut.signal,` to `ended: new AbortController().signal,` | holds: red in "begins no session for an ask withdrawn while git makes" |

The two runs with Claude Code of `gaps.md` rows 1 and 2, and the screenshot run of row 3, were not run again. They stand on the orchestrator's runs, at b973cbfc1 and bff16c597.

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| *Done when* 1: the session reads no file git ignores in the main checkout, or its judgment is made where no such file stands | `apps/desktop/src/daemon/judgment-worktree.ts` `run`; its two callers, `daemon-release-proposal.ts` and `daemon-release-number.ts`; `daemon-role-sessions.ts` `beginForRepository`, which takes the folder always | holds: the judgment is made in a worktree of the main checkout's commit |
| *Done when* 1: a case holds it | `apps/desktop/test/judgment-worktree.test.ts` "holds the files of the main checkout's commit alone", with the cases of the proposal and of the number that read where their session starts | holds |
| *Done when* 2: the comment of `beginForRepository` says what the session can read and run | `apps/desktop/src/daemon/daemon-role-sessions.ts` `beginForRepository` | holds: it says that a command Claude Code runs without asking still runs and reads what stands in that folder |
| *Done when* 2: `docs/architecture.md` and its Korean edition say it | `docs/architecture.md` and `docs/architecture.ko.md`, lines 159, 165, 697 and 748 | holds: both editions agree with each other and with the code, the stashes and other commits that git there can read among it |
| The release note | `changelog.md` against HEAD and the issue | holds: the milestone and the release's pull request are the two places the grounds reach |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/phases/phase-7.md` line 74, "No case of this phase is red without it" | The case "is removed also where the daemon's close ends its reads" of `apps/desktop/test/judgment-worktree.test.ts`, which the fix of round 1 added, is red without it |
| `routing.md` *Why this way*, which reads the mode for release 0.25.0 | #2107 stands in the milestone of release 0.24.1, which was cut from 0.25.0 |

```aicd
target: 05de4ddb11d0c4fd9dd0ad7f7af6bc6aba1b57ac against a0b87d113f9cdd772c26ddeda4b100a8d4dcffa4
Verdict: cleared
```
