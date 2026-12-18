# Review round 2: 1797602921-a-stage-env-reaches-the-pushed-branch

```aicd
target: bc5c01be9, fixes 7c6b8167b..bc5c01be9
```

This round follows two merges of the base, so it reviews as the plugin's `skills/code-review/merge-round.md` states. It reviews the branch's own commits in the range and the resolution of each merge. It reads none of the text the merges brought in as code to review. It holds this work item's diff and its records against the tree as merged. The range's own commits before `82024161a` (`2c15254d5`, `f3b78e045`, `d9ce63612`, `7a1b01695` and `82024161a`) and after it (`598be2135`, `c6d2ad697` and `4bc4e8c6b`) touch the work item's records alone. `git log --no-merges --name-only 7c6b8167b..bc5c01be9 ^origin/release/v0.10.4` shows this. The merge `aabe5518a` brought #1517 (PR #1572) and resolved no path by hand: `git show --remerge-diff aabe5518a` printed nothing. The merge `bc5c01be9` brought #1509 (PR #1570), and `git show --remerge-diff bc5c01be9` names six paths resolved by hand. Every verdict below was reached at `bc5c01be9`. The probes ran in a clone of the round's own, `<clone>`, made with `git clone --no-local` from the worktree at `bc5c01be9`. `node_modules/` and `apps/desktop/node_modules/` were copied into it, since the runner reaches vitest by its path in `node_modules` and not through `.bin`.

Facts carried from earlier records, not re-established: the build's mutation claims over `env-files.ts`, `commit-reads.ts` and `hotfix-prefix.ts` (`trail/phases/phase-1.md`, `trail/phases/phase-2.md`), which the inspection re-ran in part at `82024161a`. Neither merge changes any of those files. Round 1's coordinate for the gap in `standing` was opened again below and not carried.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.4` named no file. It printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines since the merge base, so no file owes a one-subject line.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.4` printed one line, `unreached export apps/desktop/test/chain-run.ts:477 BuildOptions`. This is round 1's line at `:472`, moved down by the five lines #1509 added above it. The candidate stands. `BuildOptions` is no case and no helper a file must import. It is the type of the options of `standing`, `standingWorld` and `stageWorld` in the same file (`apps/desktop/test/chain-run.ts:420`, `:498`, `:566`). The change only adds its field `keys`, which `apps/desktop/test/chain-handover.test.ts:45` passes to `standingWorld`. The gap in a test helper that round 1 named still stands as it did, and no case meets it. `standing` at `apps/desktop/test/chain-run.ts:421-422` accepts `keys` through that type, but it builds its world from `{ root, gate, apart, linked, branchless, bound }` alone. A later case that passes `keys` to `standing` would get a world without the key, and the key would go to the daemon's options.

## Findings

## Confirmations

```aicd
confirms: round-1#1
```
What holds: at `bc5c01be9`, `frame/design.md` `## Removes` (`agentory/threads/1797602921-a-stage-env-reaches-the-pushed-branch/frame/design.md:137-144`) names the four cases moved from `apps/desktop/test/commit-reads.test.ts` to `apps/desktop/test/env-files.test.ts`, the narrowed case of `apps/desktop/test/stage-outcome.test.ts`, the split of `commit-reads.ts#ignoredSent` and the rename to `commit-reads.ts#envFileHashes`. The correction row and the raise of the route stand in `frame/plan.md` *Judgments of the run* (`agentory/threads/1797602921-a-stage-env-reaches-the-pushed-branch/frame/plan.md:75-76`). Neither merge touches `env-files.ts`, `commit-reads.ts`, `env-files.test.ts`, `commit-reads.test.ts` or `stage-outcome.test.ts`, so what the rows say still stands in the merged tree. Read.

What matched: the merge's resolution keeps what #547 asks of the Changes tab's push. In the merged `pushWorkItem` (`apps/desktop/src/daemon/hand-push.ts:85-87`), `env-files.ts#unsentPaths` runs and throws before `pushTarget`, before `nameOf`, which is where #1509's `push-name.ts#pushName` may call `gh`, and before the `git push` at `:97`. So a branch that commits an undeclared `.env` file is refused whichever branch name #1509's rule would have picked, and no upstream is written. Every conflict of the merge (`git show --remerge-diff bc5c01be9`) stood in a comment, a docstring, an import list or a sentence of the documents. The code of `pushWorkItem`'s body merged without a conflict. Read, and executed by the first break of `## Probes`. That break turned the S7 and S8 cases of `apps/desktop/test/hand-push.test.ts` and `apps/desktop/test/daemon-hand-git.test.ts` red. The second of these runs the daemon's push with #1509's `githubCli` wiring.

What matched: the pull request stage and both presses keep the refusal in the merged tree. #1509 rewrote the push half of `sendHead` to call `push-name.ts#pushName`, which may list pull requests through `gh` before the push. This work's refusal (`apps/desktop/src/daemon/pull-request-send.ts:106-109`) still runs first, before `pushTarget`, the body, `pushName` and `pushBranch` at `:114`. So S6's "nothing is pushed and no `gh` is called" holds. Read, and executed by the second break of `## Probes`.

What matched: #1509 brought no new call of `git push`. `git grep -n -E '"push"|git push|pushBranch\(|pushWorkItem\(|sendHead\('` over `apps/desktop/src`, run at the target, lists the calls that run `git push`. They are `hand-push.ts:97`, which is `pushWorkItem`'s, and `github.ts:320`, which is `pushBranch`'s and is called by `pull-request-send.ts#sendHead` alone. The other two, `daemon-releases.ts:326` and `release-close-github.ts:151`, push a release branch and a tag, as `frame/design.md` G2 and *Scope* out item 5 say. `sendHead` is called by `daemon-pull-request.ts:286` and `daemon-open-pull-request.ts:171`, and `pushWorkItem` by `daemon-hand-git.ts:135`. Each therefore passes through `unsentPaths` first. #1509 moved `pushedTo`'s use from `pull-request-send.ts` into `push-name.ts` and added `github.ts#writeUpstream`. Neither of them pushes. Executed, a search: a `git push` written in a way the pattern misses would escape it.

What matched: the resolved sentences say what the merged code does. The head comment and the docstring of `pushWorkItem` (`apps/desktop/src/daemon/hand-push.ts:1-10`, `:50-77`) and the comment of `pushWorkItem` in `apps/desktop/src/shared/protocol.ts:228` each name both #1509's branch name and upstream and this work's `.env` refusal, with nothing pushed in each refusal. They agree with the code above. The paragraph of `docs/product.md:151` and `docs/product.ko.md:151` holds #1509's sentence on the branch name and this work's `to` together. Read.

What matched: what worked before still works. The merge changes no line of this work's units outside the files named above, and the tests' resolution only joins the two sides' imports (`apps/desktop/test/hand-push.test.ts:15-21`, `apps/desktop/test/daemon-hand-git.test.ts:19-21`). This work's push cases pass `BOUNDS` (`apps/desktop/test/hand-push.test.ts:43-49`), whose `github`, added by #1509, throws that no `gh` stands. Their pushes of `.env.example` alone and of a removal still succeed, so #1509's `pushName` gave the local name there and asked for no `gh`. Read, and executed by the passing cases of the first break's run.

What matched: the diff touches seams the merge joined, and the round broke them. The `.env` arm of each push now sits in front of #1509's push. `## Probes` lists the two breaks, and each turned the cases on its own side red.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the whole suite, the typecheck and the built-app files pass at `bc5c01be9`. `trail/gate.md`'s last block reads `run: aabe5518a against 02071c567`, and the merge `bc5c01be9` follows it and changes `apps/desktop/src`. The orchestrator's typecheck and its run of `test/hand-push.test.ts`, `test/daemon-hand-git.test.ts` and `test/env-files.test.ts` are claims this round did not re-run. The suite stands `unverified`. | `agentory/threads/1797602921-a-stage-env-reaches-the-pushed-branch/trail/gate.md` | the orchestrator |
| Round 1's row on a writing stage that moves the local base branch, and through it the base's `Committed env files` and the merge base `changesFrom` reads. The merge does not change this, and the round leaves it where round 1 left it. | `apps/desktop/src/daemon/env-files.ts`, `apps/desktop/src/daemon/branch-since-base.ts` | the orchestrator |

The round leaves no finding open. What comes due is the orchestrator's broad run at `bc5c01be9`, in the order the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives it, and the inspector's spawn after it. The chain check, run over this record, refuses the inspection as lapsed: "merge bc5c01be after its commit changed `apps/desktop/src/daemon/hand-push.ts` in its resolution, outside the closing records". So the inspector runs again. The round found nothing in the merge that S17's run on the real path would read differently. The refusal stands before #1509's name and push, so the push S17 reads still refuses with nothing sent. Whether that run is owed again is the orchestrator's judgment.

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.4`, at the worktree's top | exit 0; it named no file past the guide of 800 lines |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.4`, at the worktree's top | exit 0; one line, `unreached export apps/desktop/test/chain-run.ts:477 BuildOptions` |
| `agentic mutate <clone>/apps/desktop/src/daemon/hand-push.ts --replace '...(unsent.env.length > 0 ? [envSentSays(unsent.env, unsent.unread)] : [])' '' --timeout 1500 --cwd <clone>/apps/desktop --out <scratch>/mut-hand --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/hand-push.test.ts test/daemon-hand-git.test.ts -t 547"`, which takes the `.env` arm out of the merged Changes tab's push | red, exit 1. The S7 and S8 case of `test/hand-push.test.ts` failed at `:184` with `promise resolved "{ remote: 'origin', …(3) }" instead of rejecting`. The S7 and S8 case of `test/daemon-hand-git.test.ts` failed at `:219` with the daemon answering `type: 'pushed'` in place of the refusal. The S11 and S12 cases passed. The file was restored, and `git -C <clone> status --porcelain` printed nothing. |
| `agentic mutate <clone>/apps/desktop/src/daemon/pull-request-send.ts --replace '...(unsent.env.length > 0 ? [envSentSays(unsent.env, unsent.unread)] : [])' '' --timeout 1500 --cwd <clone>/apps/desktop --out <scratch>/mut-send --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pull-request-send-head.test.ts test/chain-handover.test.ts -t 547"`, which takes the `.env` arm out of the merged `sendHead` | red, exit 1. The S6 and S8 case of `test/pull-request-send-head.test.ts` failed at `:123` with `expected 'sent'`. The two stage cases of `test/chain-handover.test.ts` passed, since they do not reach `sendHead`. The file was restored, and `git -C <clone> status --porcelain` printed nothing. |
