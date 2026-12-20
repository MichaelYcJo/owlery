# Review round 2: 1797756602-the-daemon-proposes-a-releases-number-and-order

```aicd
target: 10e2d2cbe, fixes c96386442..10e2d2cbe
```

This is a verifying round. It read the range `c96386442..10e2d2cbe`: the fix of finding 1 at `54446432e`, the fix of finding 2 at `7b9b6262a`, the orchestrator's correction row and rewrites at `db056e885`, and round 1's record at `10e2d2cbe`. The issue is #1237 as its section *Cut on 2026-12-20* narrows it. The code the round reviewed is the fix diff alone: `apps/desktop/src/daemon/daemon-release-proposal.ts` and its new case in `apps/desktop/test/daemon-release-proposal.test.ts`. The round read every record at the target, with `git show 10e2d2cbe:<path>` and in the clone. The worktree's head moved past the target during the round, to `8c4ffd479`, by the orchestrator's commits `34b4649d7`, `bd870ccbc` and `8c4ffd479`. This round reviewed none of them. `<scratch>` below is the round's scratch directory. The probes ran in a clone of the branch at `10e2d2cbe`, made in `<scratch>` with `git clone --no-local`, with the worktree's two dependency folders, `node_modules` and `apps/desktop/node_modules`, copied in. The runner reaches vitest by its path in the clone's `node_modules`, so no file of the copy that names the worktree is on the run's path.

Carried from round 1 and not established again: where the subject of a proposal lives, the coordinates of the A12 case and of the subject's describe *the subject of a proposal, called on its own*, and the shape of round 1's probe, written again from its row of `## Probes`. Every verdict below was reached at the target.

The command `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed one line at the target, the same line round 1 judged. That case stands. `gated apps/desktop/test/role-session-proposal.test.ts:52 a release's proposal on the person's login describe.skipIf(!PROPOSAL_RUN)` is the run on the real path of A15 that H5 names. It starts a real session of the orchestrator on the person's login and spends that login's usage, so the suite must not run it. `pnpm run role:run:proposal` sets the variable, and the row of `gaps.md` `## Not verified` gives that run to the orchestrator before the preflight. The command printed no line for the case the fix added.

The case the fix added, at `apps/desktop/test/daemon-release-proposal.test.ts:358`, was read against the other cases of the subject. The A12 case at line 244 sends its second ask only once the first ask's session is working, so the first ask already holds its repository there. The case at line 346 withdraws an ask while git names its repository. Neither holds the order in which two reads of git end, and the new case holds that order alone. The module mock at line 49 hands every other case of the file the real `repositoryOf`, since `reads.held` is null outside the new case and its `finally` at line 378 sets it back.

## Findings

No finding.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: at `apps/desktop/src/daemon/daemon-release-proposal.ts:114` each ask takes its place `arrived` from a count that only grows. At lines 190-194, an ask whose read of git ends after a newer ask named the same repository cuts itself with `PROPOSAL_SAYS.replaced` and returns. That holds whether the newer ask still runs or has already ended. Otherwise the ask records its place in `newest` and cuts every older ask that holds the repository. The fix replaced the way one ask's place is decided against another's, so the round read the four kinds of ask the answer lists against the code. An older ask under way for the repository is still cut by line 195. An ask for another repository has another key of `newest` and another `repositoryId`. An ask whose read has not ended holds no `repositoryId`, so it is not cut and decides for itself when its read ends. An ask already cut returns at line 184 before it writes `newest`, and `cut` at line 159 answers no ask twice. The defect is a race, and the new case opens its window: ask 1's read is held until ask 2 has asked for the environment. Read against the code before the fix, ask 2 cuts nothing at its read and goes on. Ask 1's read then cuts ask 2 and goes on, so the case's line `expect(answered(1)).toMatchObject({ message: PROPOSAL_SAYS.replaced })` fails, as the answer claims. The answer's five mutants each break a line the case reaches. Round 1's probe, written again, passed at the target, with three more orders of the same race (`## Probes`). Executed and read.

```aicd
confirms: round-1#2
```
What holds: `docs/architecture.md:522` ends its sentence with "and the dialog that asks is issue #1677.", and `docs/architecture.ko.md:522` with "대화상자가 묻게 하는 일은 이슈 #1677입니다.". Each is the `to` of `frame/design.md` *Rule changes* as the correction row of 2026-12-20 on round 1's finding 2 states it, and the `to` lines were rewritten in place to match, as the plugin's `skills/implement/decisions-after-the-frame.md` asks for `## Rule changes`. Issue #1677, read with `gh issue view 1677`, is the dialog's ask, open in release 0.15.0's milestone. The changelog's opening now names #1677 as the issue that gives the dialog its ask. The finding's searches, run again at the target: `git grep -n -F 'remaining part of issue #1237' 10e2d2cbe -- .` printed only round 1's own record, which quotes the old words. `git grep -n -F '남은 부분' 10e2d2cbe -- docs apps` printed nothing. `git grep -n -F '#1677' 10e2d2cbe -- docs apps` printed `apps/desktop/src/renderer/renderer.ts:814` and the two lines 522. These searches are a sample of the words. A sentence that places the dialog in #1237 in other words would escape them. Executed and read.

What matched: whether the change does what the issue asks. A12 of `frame/design.md` and the paragraph of `docs/architecture.md` on a window's ask say a newer ask for the repository takes the place of the one that runs. The fix makes the ask that arrived last take that place whichever read of git ends first, which is the daemon's half of *Done when* item 4 for two asks. Read at `apps/desktop/src/daemon/daemon-release-proposal.ts:187-195`, and executed through the probe of `## Probes`.

What matched: whether what worked before still works. Where the newer ask's read ends last, the order the A12 case holds, the code takes the path it took before the fix: `newest` holds the older ask's place, the newer ask passes the check at line 190, and line 195 cuts the older ask. A newer ask that is withdrawn before its read ends writes no place, so the older ask goes on, as it did before the fix in either order. The probe's fourth case ran that order. `newest` holds one number for each repository an ask has named, so it grows with the repositories the daemon holds and not with the asks. Read, and executed for the withdrawal.

What matched: whether the tests protect the change, its seams broken. The fix diff touches no seam between two modules: it changes the logic of `run` inside the subject and adds a field to `Ask`, whose callers are the subject's own methods. The module mock the case adds is a seam of the test file alone. The answer's mutation run covers the logic the fix added, and no mutant survived. No break was owed and none was run.

One subject: `apps/desktop/src/renderer/renderer.ts` grew by the three lines of the window's handler of `releaseProposal` in the table of the daemon's messages, which is the file's own subject: the window's connection and the table that sends each message to its handler. The fix range did not change it.

One subject: `apps/desktop/test/role-bundle-texts.test.ts` grew by the case of A14, which reads the orchestrator's definition and the bundle's README beside the file's other cases of those two files, so it still holds one subject, the texts of the role bundle. The fix range did not change it.

## Nits

| What differs | Location |
|---|---|
| The bullet of *Operational impact* still opens "**This pull request finishes the first part of #1237** and reads `Part of #1237`", then ends "whether this pull request closes #1237 is judged once the run of A15 has been taken". The correction row of 2026-12-20 on round 1's finding 2 and its nit states only the second, and the row is the frame's statement. `agentic pr-body` copies *Operational impact* into the body and reads no correction row, so at the target the body would say the pull request reads `Part of #1237` whatever the orchestrator judges. The worktree's head past the target, at `bd870ccbc`, rewrites the bullet; this round did not review that commit. | `agentory/threads/1797756602-the-daemon-proposes-a-releases-number-and-order/frame/plan.md` *Operational impact* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite past the probe file the round ran. The crafter labelled it `unverified` and the fix pass ran `apps/desktop/test/daemon-release-proposal.test.ts` alone, and the label is honest: `gaps.md` names the broad run for it. | `agentory/threads/1797756602-the-daemon-proposes-a-releases-number-and-order/gaps.md` | the orchestrator, by its broad run `node scripts/gate.mjs` |
| Whether a proposal on a real login answers within the plan's bound, what it costs, and whether its answer reads (A15, and `frame/questions.md` Q2). No round starts a real session. | `apps/desktop/test/role-session-proposal.test.ts:52` | the orchestrator, by its run on the real path of `frame/plan.md` *Phases*, phase 3 |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/next`, in the worktree | Named `apps/desktop/src/renderer/renderer.ts`, 942 lines against 939 at the merge base, and `apps/desktop/test/role-bundle-texts.test.ts`, 823 against 792; exit 0. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, in the worktree | Printed the one `gated` line of `apps/desktop/test/role-session-proposal.test.ts:52`; exit 0. |
| `node scripts/test-in-electron.mjs test/test_tmp_proposal_race.test.ts --reporter=default`, in the clone's `apps/desktop`. The probe mocks `repositoryOf` so that each read of the repository ends when the case ends it, on the subject called on its own. Its four cases: round 1's probe written again from its row, where ask 2's read ends first and ask 1's read ends once ask 2 has asked for the environment; ask 2 answered whole before ask 1's read ends; three asks whose reads end in the order 3, 1, 2; ask 2 withdrawn before its read ends, then both reads ended. | Four passed (exit 0). Round 1's probe: ask 1 alone was answered with `PROPOSAL_SAYS.replaced`, ask 2 got the one sentence of the missing `gh`, and the environment was asked for once. An ended newer ask: ask 1 was answered with `PROPOSAL_SAYS.replaced` once. Three asks: asks 1 and 2 were each answered with `PROPOSAL_SAYS.replaced` once, and ask 3 alone went on. A withdrawn newer ask: ask 2 got `PROPOSAL_SAYS.withdrawn`, and ask 1 went on, with no sentence of replacement. The probe file stays in the clone under `<scratch>`. |
