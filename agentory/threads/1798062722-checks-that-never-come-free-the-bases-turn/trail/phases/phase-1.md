# Phase 1: 1798062722-checks-that-never-come-free-the-bases-turn

## What this phase found

The frame held for this phase.

Decisions, each judged against `frame/design.md` *Scope* item 1:

- "GitHub says the pull request conflicts" is read by `apps/desktop/src/shared/merge-offer.ts#githubSays`, which the window's "Merge" already uses: `mergeable` reads `CONFLICTING`, or `mergeStateStatus` reads `DIRTY`. One reading keeps the daemon and the window from disagreeing.
- `UNKNOWN`, which GitHub answers while it works the merge out, is no conflict. The missing check's sentence holds the merge as before, nothing more is asked of GitHub, and the next read of the watch judges again. The daemon case of S1 begins with such a read.
- A pull request that lacks both the check named in `Test runner` and the check `inspection` goes on to the tip too, since a pull request in conflict usually lists neither. Where its head holds the tip, the hold is the named check's sentence, which is judged first today. The rule text of `frame/design.md` *Rule changes* names the two checks with "or" and stands in `docs/architecture.md` as the frame wrote it.
- A check `inspection` that GitHub lists in any state is not missing, so a skipped one, a neutral one and one Owlery could not read hold the merge as before.

What phase 2 needs:

- The stand-in `turnGh` of `apps/desktop/test/bring-up-world.ts` gained no mark here, since the daemon case of S1 stands on `apps/desktop/test/merge-pass-world.ts`, whose stand-in takes a whole answer of `gh pr view`. The marks of a pull request with no check and of one in conflict (*Scope* item 7) are phase 2's.
- `apps/desktop/src/daemon/daemon-pull-request.ts` stands at the count of lines it had before this phase.
- `mergeRead` calls `onRead` with the checks `none` before `onTip` on the new path. A holder in conflict therefore passes through `onRead` with nothing to wait for, and `onTip` in the same turn of the base then starts its chain or frees its turn. The memory of H1 has to take account of that read.

The daemon case of S1 in `apps/desktop/test/daemon-merge-pass.test.ts`, "starts nothing while GitHub lists no check", was seen red with `mergeOwed` as it stood before the phase. It timed out while the pull request read `CONFLICTING` and `held` read the missing check's sentence:

```
agentic red --from HEAD~1 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-merge-pass.test.ts -t 1903'" apps/desktop/src/daemon/chain/pull-request.ts
agentic red: red (exit 1 with the paths as eebe6b84c holds them, exit 0 at HEAD 9661447fb; 0 of 1 paths did not stand at eebe6b84c, and 0 files of HEAD's were taken out; 40.9s)
```

The mutants of `apps/desktop/src/daemon/chain/pull-request.ts#mergeOwed` read no conflict, read a conflict everywhere, drop the hold of the missing check after the tip, let a named check in any state through, let a listed `inspection` through, and give the inspection's sentence where both checks are missing:

```
agentic mutate apps/desktop/src/daemon/chain/pull-request.ts --replace 'const conflicts = githubSays(pullRequest.mergeState) === "conflict";' 'const conflicts = false;' --replace 'const conflicts = githubSays(pullRequest.mergeState) === "conflict";' 'const conflicts = true;' --replace 'if (missing !== null) return held(missing);' '' --replace 'if (state === "absent" && conflicts)' 'if (conflicts)' --replace 'pullRequest.inspectionCheck !== undefined || !conflicts' '!conflicts' --replace 'missing ??= says;' 'missing = says;' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/pull-request-owed.test.ts --bail 1'"
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (5.7s)
```

`apps/desktop/scripts/tests-reading.mjs` lists most of the suite for the paths this phase changed, since `apps/desktop/src/shared/protocol-github.ts` is among them. The phase ran, in `apps/desktop` with `node scripts/test-in-electron.mjs`, the files of its *Verified by* cell and those on the merge, the bring-up and the pull request stage: `pull-request-owed`, `daemon-merge-pass`, `daemon-bring-up`, `watch-merge`, `base-bring-up`, `daemon-stage-turn`, `merge-offer`, `pull-request-watch`, `daemon-merge-pass-limit`, `daemon-merge-pass-left`, `daemon-merge-leaves`, `chain-pull-request`, `test-runner-merge`, `inspection-apart`, `merge-reviews`, `file-sizes`, `citations`, `layers` and `case-candidates`. The rest is the broad run's.
