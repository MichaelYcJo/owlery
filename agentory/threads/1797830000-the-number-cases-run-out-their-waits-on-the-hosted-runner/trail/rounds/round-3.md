# Review round 3: 1797830000-the-number-cases-run-out-their-waits-on-the-hosted-runner

```aicd
target: c9177aae5, fixes 7708bcf20..c9177aae5
```

This is the verifying round over `c9177aae5`, the one commit after round 2's target. It removes the `told` count, its comment and the then unused import from A7/A13 of `apps/desktop/test/daemon-release-settle-judgment.test.ts`, and rewrites `frame/plan.md` phase 1's Delivers and Verified by cells and rows 2 and 3 of *Judgments of the run*, and the second bullet of `changelog.md`. `4b104fb91`, in the range, adds round 2's record. No shipped code changes. Round 2 opened no finding, so this round has no close to answer; it answers what round 2 named in prose.

Carried from rounds 1 and 2 as coordinates, not re-established: the daemon starts the adapter after `commandsOf` and `worktreeHead` (`apps/desktop/src/daemon/daemon-role-sessions.ts`), and the settle judgment begins its session after `clear` and `makeSettleWorktree`, outside the read that began it (`apps/desktop/src/daemon/daemon-release-settle-judgment.ts`). Round 2's executed break of `forget` in that file, which A7/A13 caught only at its last `starts` line after the settle's sentence, was not run again: the lines the commit removes were passed by that break, and the line that caught it is unchanged in the range. That is read, not executed.

## Findings

## Confirmations

What holds: A7/A13 (`apps/desktop/test/daemon-release-settle-judgment.test.ts:274`) still holds what its name promises without the count. It waits for the working sentence, then for the fake adapter's start (`:282`), turns the setting off and on across two reads each, asserts one start (`:290`), waits for the settle's sentence `WAITS` and asserts one start again (`:292`). The last line is the one that caught a wrongly begun second session in round 2's break, and the count removed never caught one there. The file holds no `told` and the import is gone (`git grep -n told` prints only two sentences about a fake adapter told to fail), so the typecheck's unused-import refusal has nothing to refuse. The orchestrator's `pnpm run typecheck` and file run were handed over and not re-run, since a round takes no run whose only question is whether the cases pass.

What holds: the records state what the tree holds. Row 2 of *Judgments of the run* now gives the count of begun sessions to N4 alone and says why A7/A13 has none: its session begins outside the read, after its worktree is made, so the case's check stands on its last assertion. The changelog's second bullet says the same, with the count in N4. Phase 1's Delivers cell names the count for N4 alone. Its Verified by cell names the run of both files, which `daemon-release-number.test.ts` and `daemon-release-settle-judgment.test.ts` are the two test files of the range. Row 3 says four cases of two test files, which are N6, N4 and N13 in the first and A7/A13 in the second.

What holds: round 2's three nits are answered, each at the place it named: row 3 and its grounds, the Verified by cell, and row 2 with the changelog. `gaps.md` is unchanged and still gives the hosted run to the orchestrator's read of the `unit` jobs on release 0.15.0's pull request.

What stands from round 2 and stays no finding: the lines of the settle judgment's cases that say later reads start no second session read `starts` two reads after the session ended, so on a slow machine they can pass a wrong daemon and never fail a correct one. Round 2 located them outside its fix diff, and this commit does not touch them.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/next`, run from the repository's root, printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so there is no file to judge. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, run from the root, printed no line and exited 0, so there is no case to judge. Both exited 0 (`## Probes`).

The suite is `unverified` in this round. It ran no test file. The broad run answers it, and what comes due is the orchestrator's runs on the real path, then its broad run, then the inspector's spawn.

## Nits

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether `apps/desktop/test/daemon-release-number.test.ts` and `apps/desktop/test/daemon-release-settle-judgment.test.ts` pass on GitHub's hosted macOS runner | `agentory/threads/1797830000-the-number-cases-run-out-their-waits-on-the-hosted-runner/gaps.md:8` | the orchestrator, at the later act the row names |
| The whole suite, the repository-wide lint and the typecheck at the audited commit, labelled `unverified` here under contract rule 2 | the whole tree | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` from the repository's root | Exit 0. No file grew past the guide. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` from the repository's root | Exit 0. No line printed. |
