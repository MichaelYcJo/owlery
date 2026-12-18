# Review round 1: 1797573824-the-gh-stand-in-lock-left-by-a-closed-call

```iadd
target: 101b9f144 against origin/release/v0.10.3
```

This is the work item's first round, so no fact is carried from an earlier round. The frame's G8, that its script lines come from round 3 of #1444's review, is carried as read and was not reopened: this round read the lines as code at the target.

## Findings

### 1. The phase hands back without the slowed run of `gh-stand-in.test.ts` that its *Verified by* cell and `docs/testing.md` ask for

```iadd
severity: should
kind: promise not shown
location: `agentory/threads/1797573824-the-gh-stand-in-lock-left-by-a-closed-call/trail/phases/phase-1.md`, `apps/desktop/test/gh-stand-in.test.ts:132`, `apps/desktop/test/gh-stand-in.test.ts:153`
evidence: executed `git grep -n -E "SLOW|slowed" -- agentory/threads/1797573824-the-gh-stand-in-lock-left-by-a-closed-call/trail agentory/threads/1797573824-the-gh-stand-in-lock-left-by-a-closed-call/gaps.md` (no line); read `frame/plan.md` *Phases* row 1, `docs/testing.md:188`
```

Why it matters: the *Verified by* cell of `frame/plan.md` *Phases* row 1 names `node scripts/test-in-electron.mjs test/gh-stand-in.test.ts` "and once more as `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/gh-stand-in.test.ts`". `docs/testing.md:188` makes this a rule: a phase that adds or changes a case of the layer `process` runs its file slowed once before it hands back. The broad gate runs no file slowed, so no later run makes up for it. The phase adds two cases of the layer `process`, at `gh-stand-in.test.ts:132` and `:153`, and they close the call with SIGTERM at marks that stand-ins on `PATH` write. The phase record names `agentic red`, `agentic mutate`, the install, the typecheck, the readers' run, `test:app` and the clone of the pin. It names no slowed run, and does not list one under what it did not run, so nothing shows the cases standing on the slower machine the rule stands in for. A run of `gh-stand-in.test.ts` at the phase's last change of a case, 6b33151ae, does not show either, apart from the mutation run against a mutant. The round did not take the slowed run: its only question is whether the build's cases pass, which contract rule 2 leaves to the builder.

```text
In apps/desktop, at HEAD:
  OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/gh-stand-in.test.ts
Then one bullet in trail/phases/phase-1.md, labelled executed, naming the command, the commit it ran at
and the count of cases it passed. Where a case fails, fix the case and say in the bullet what failed.
```

```iadd
verdict: fixed 58af8666a
answer: Ran `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/gh-stand-in.test.ts` in `apps/desktop` at 694fa071e: 1 file and 16 cases passed, after the run waited 943 s for the machine slots. The result stands in a bullet of `trail/phases/phase-1.md` labelled executed. The finding names no command that lists places stating a fact, so no list is rerun.
```

## Confirmations

What matched: the change does what #1493 asks. In the script `writeGhStandIn` writes, the trap that notes an end is armed before the lock's wait (`apps/desktop/test/chain-run.ts:262`). The `mkdir` runs as `(trap "" TERM; exec mkdir ...)` (`:263`). A noted end ends the wait with 143, and a noted end after the lock was made lets the lock go and exits with 143 once the second trap stands (`:266`, `:267`). The issue asks for a case that opens the window and shows the next call answering, and `gh-stand-in.test.ts:132` does this: a `mkdir` first on `PATH` makes the lock and waits, and the case then reads exit 143, no lock, no counted call and a later `gh pr view` exiting 0. Read.

What matched: what worked before still works. A call no signal reaches leaves the wait as before, and the lines from the count on are unchanged, apart from `ended=""`, which moved from `:279` to `:262`. A call whose folder is gone still ends with 1 at `[ -e "$0" ] || exit 1` (`:263`). Read, and the break of the moved line in `## Probes` shows the lines after the count still held.

What matched: the tests protect the change. The seam the diff touches is the post-count trap line it rewrote (`chain-run.ts:279`), which the cases of a close after the count hold. Taking that line out turned two cases red (`## Probes`). The units the diff adds are covered by the build's mutation claim in `trail/phases/phase-1.md`. The round read that claim against the script and found that each of the four mutants it names fails a case for the reason the record gives: the post-trap check removed lets the call reach its count, and `gh-stand-in.test.ts:149` reads no counted call. Executed for the seam, read for the units.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3` named no file: no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` printed no line, so no case of the change is a candidate to judge.

The records name no path, user or host of this machine, and the diff names no other product (`git grep` over the work item's directory for home, scratch and user paths printed nothing).

## Nits

| What differs | Location |
|---|---|
| The plan says that the version move stands in the commit that adds `changelog.md`. At the target, d7d9810b4 moves the version in `apps/desktop/package.json` and `.github/workflows/owlery-inspection.yml`, and 6fac9df5a adds `changelog.md` with no version change. The pull request merges by squash, so no reader acts on which commit carries the move. | `agentory/threads/1797573824-the-gh-stand-in-lock-left-by-a-closed-call/frame/plan.md` *Operational impact*, and the *Delivers* cell of *Phases* row 1 |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether every test file that reads `apps/desktop/test/chain-run.ts` passes with the new end of a call ended at its lock (S5, the issue's third *Done when* item). The phase record claims that the non-app readers pass. The round ran none of them, and the suite stays labelled `unverified`. | `frame/design.md` S5; `gaps.md` `## Not verified` row 1 | The orchestrator, at the broad gate |
| The clone of the tag `v0.10.3` by the inspection workflow, which cannot run while no tag stands (S7). | `.github/workflows/owlery-inspection.yml:41`; `gaps.md` `## Not verified` row 2 | The orchestrator, at the close of the release, after it pushes the tag |

## Probes

| Command | Result |
|---|---|
| Break: the line `trap ended=1 TERM` after the count, `apps/desktop/test/chain-run.ts:279`, taken out with the `Edit` tool; then `node scripts/test-in-electron.mjs test/gh-stand-in.test.ts` in `apps/desktop`; then the line restored, and `git status --porcelain` printed nothing | 2 failed, 14 passed. These failed: "keeps a counted call's body and held process id, and the lock a later call holds, when the daemon's close ends the call after its `rmdir` let the lock go …" (received no lock, no bodies, no held process id), and "lets the lock go, keeps a counted call's body and ends the call with 143 when the daemon's close ends the call after its count and before its `rmdir` lets the lock go" (received no body) |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3` | exit 0; named no file |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` | exit 0; printed nothing |
