# Review round 1: 1797602918-a-push-for-a-branch-held-under-another-name

```aicd
target: 9c2dc8e65 against origin/release/v0.10.4
```

This is the first round, so it carries no fact from an earlier round. Each fact below was established at `9c2dc8e65`. The round read issue #1509 with its comment of 2026-12-18, the diff against `origin/release/v0.10.4`, and the code that diff calls, before it opened the work item's records other than `routing.md`.

## Findings

### 1. The protocol's comment on the push's answers lists none of the new refusals, and still reads as if every `error` means nothing was pushed

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/shared/protocol.ts:228`
evidence: read `apps/desktop/src/shared/protocol.ts:228`, `apps/desktop/src/daemon/hand-push.ts:63-74`, `apps/desktop/src/daemon/hand-push.ts:81`, `apps/desktop/src/daemon/hand-push.ts:101-105`, `apps/desktop/src/daemon/hand-push.ts:110-118`; executed `git grep -n -F "no remote to choose" -- apps docs`, which printed `apps/desktop/src/shared/protocol.ts:228` alone
```

Why it matters: the comment on the `pushWorkItem` request is the protocol's statement of what the daemon answers. It lists each case the daemon answers with an `error`. Each case it lists is one where nothing was pushed. This diff adds three more `error` answers and lists none of them.

- A branch whose refs git cannot read (`hand-push.ts#nameOf`, `UpstreamUnread`).
- An upstream of another name whose open pull requests `gh` cannot list, `gh` missing among the causes (`UpstreamUnlisted`).
- A push that went, after which the upstream could not be written (`hand-push.ts:101-105`).

The third case is new in kind. Before this diff every `error` meant that nothing reached the remote. Now one `error` comes after the commit reached the remote's branch. A later agent that writes a client of the protocol, or changes the commit bar, reads this comment for what an `error` means. Acting on the list, it would treat that answer as "nothing was pushed", for example by offering the push again or by showing it as a push git refused. The window reads it correctly today only because `commit-bar.ts#say` shows the sentence as it stands.

`frame/design.md` G6 read only the comment's first clause, "to the remote the pull request stage pushes to", which still holds. It concluded that no file under `apps/desktop/src/shared/` changes. Phase 1 repeated that reading under *Choice from the `left to the build` row on further places*. Neither of them read the comment's list of answers. The fix changes a file under `apps/desktop/src/shared/`, so G6's sentence that no file there changes then contradicts the target. The orchestrator answers that with a correction row of `frame/plan.md` *Judgments of the run*. The search on the fact's words found this comment alone. It is a sample, because a statement of the same list in other words escapes it. The case of a missing base commit (`hand-push.ts:81`) was already missing from the list before this diff, and the fix below adds it too, since the fix pass owes the whole list. The fix adds no field and no message, so the screenshot run and the window are untouched.

```ts
  // Pushes the work item's branch's tip, by its commit, to the remote and the branch the pull request stage pushes to (`daemon/push-name.ts#pushName`), with no force and `GIT_TERMINAL_PROMPT=0`, and then writes that branch as the local branch's upstream (`daemon/hand-push.ts`). Nothing that holds a `changeIndex` holds it. It answers with a `pushed`, and with an `error` with the daemon's sentence for an id it lists no work item under, a work item that is archived, being deleted or lost its folder, one with no branch, one with no base commit recorded, a branch whose commit since it last shares one with its base branch adds a path the ignore rules name, a clone with no remote to choose, a branch whose refs git cannot read, and an upstream of another name whose open pull requests `gh` cannot list; where git refused, `message` is git's output as git printed it, its error output before its standard output, its `hint:` lines among it, up to `PUSH_OUTPUT_CHARS` of `daemon/hand-push.ts`. In each of these nothing was pushed. Where git pushed and the upstream could not be written, the `error`'s `message` says that the commit was pushed, to which branch, and why the upstream was not written. A daemon of an earlier build answers with an `error` whose `unknown` is true.
```

```aicd
verdict: fixed 5f2ee85d8
answer: The comment on the `pushWorkItem` request in `apps/desktop/src/shared/protocol.ts` now names the branch the push goes to (`daemon/push-name.ts#pushName`) and the upstream it writes, and lists each `error` the push answers with, read from every `throw` of `apps/desktop/src/daemon/hand-push.ts` at `5f2ee85d8` and from `hand-git-act.ts#actTurn`: the round's three new cases (refs git cannot read, an upstream of another name whose pull requests `gh` cannot list, a push that went with the upstream not written), and the base commit not recorded that the round named, and also two the round's paste-ready text left out, a branch that is gone and a `git push` that did not start or that its bound or the daemon's close ended; it says that nothing was pushed in each case but the last, whose `message` says the commit was pushed, to which branch, and why the upstream was not written. The paste-ready comment was taken in these words with those two cases added. The evidence's `git grep -n -F "no remote to choose" -- apps docs`, run again at `5f2ee85d8`, prints `apps/desktop/src/shared/protocol.ts:228` alone, the fixed comment. Executed at `5f2ee85d8`: `pnpm run typecheck` exit 0, and `node scripts/test-in-electron.mjs test/citations.test.ts` in `apps/desktop`, 15 passed, which reads the comment's citation of `daemon/push-name.ts#pushName`. No case reads the comment, so the fix owes no mutation run. The sentence of `trail/phases/phase-1.md` that says this comment holds, under *Choice from the `left to the build` row on further places*, stays as it reads at `96676c1b1`; HEAD's comment now names the branch and the upstream. The `## Nits` row on `changelog.md` was corrected in the same commit: the fragment now says the two pushes pick the same branch unless GitHub's list of the upstream's branch changed between their two reads, as S7 bounds it.
```

## Confirmations

What matched: the change does what issue #1509 asks, as its comment of 2026-12-18 narrows it to the Changes tab's push. `hand-push.ts#pushWorkItem` reads the branch through `push-name.ts#pushName`, the rule `pull-request-send.ts#sendHead` now reads too. It pushes to that branch and returns it as `pushed.branch`. The *Done when* case in `apps/desktop/test/daemon-hand-git.test.ts` has the look adopt a pull request under `cleared-elsewhere`, then pushes through the socket. It reads that the remote holds that branch alone, at the new tip. Executed: the break of the wiring in `## Probes` failed that case, so the case can fail.

What matched: what worked before still works. The sending's read of the branch moved to `push-name.ts` with its sentences unchanged. `UpstreamUnread` carries the old sentence word for word, and `UpstreamUnlisted` carries `gh`'s message as the old code threw it. `sendHead` reuses the list `pushName` made, as before. Executed: the break of that reuse in `## Probes` failed two cases of `apps/desktop/test/pull-request-send-head.test.ts`, which the diff leaves unchanged. A push whose upstream is not another name asks for no `gh`. Read: `BOUNDS.github` throws in every older case of `apps/desktop/test/hand-push.test.ts`, and those cases still expect a push.

What matched: the tests protect the change at the seams it touches. These are the wiring of `githubCli` in `daemon-wiring-changes.ts`, its use in `daemon-hand-git.ts`, `sendHead`'s call of `pushName`, `pushBranch`'s call of `writeUpstream`, and `pushWorkItem`'s calls of `pushName` and `writeUpstream`. Executed: two breaks this round ran, in `## Probes`. Read: the build's breaks, recorded in `trail/phases/phase-1.md`, cover the others. One argument swap is equivalent and owes no case. Swapping `branch` and `name` in `hand-push.ts`'s call of `writeUpstream` changes nothing a reader sees: where the two differ, the upstream already names `name`, since that is the only case in which `pushName` gives another name (`pull-request-find.ts#upstreamOf`).

What matched: no case added or changed drives the daemon on a clock. Read: the *Done when* case waits for the adoption with `until`. It reads the remote and the configuration only after the daemon's `pushed` answer. The signal case of `hand-push.test.ts` waits until the stand-in for `gh` has recorded its second call before it aborts.

What matched: two pushes can run at once, and the result is acceptable. Read: the stage's `sendHead` (`daemon-pull-request.ts:286`) runs outside the worktree's turn that the Changes tab's push takes (`daemon-hand-git.ts:189`). Both pushes read the branch by one rule and write the same two keys with the same values. Where their `git config` calls meet in the same few milliseconds, one call fails on git's `config.lock` after its push went. That push then answers with a sentence that says why, as S5 gives for the Changes tab. This failure path is new, because the Changes tab wrote no configuration before. It needs two writes inside the same lock window, and nothing is lost, so the round opens no finding for it.

The line counts: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.4` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines. `apps/desktop/src/daemon/github.ts` stands at exactly 800 lines. That is at the guide and not past it, so the command named no file and no `One subject:` line is owed.

The case candidates: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.4` exited 0 and printed no line, so no case needs a line of why it stands.

The phase's runs: `trail/phases/phase-1.md` ran 7 of the 234 test files that `tests-reading.mjs` listed. It says so, and it gives the rest to the broad gate. The broad gate runs every file at its first run, so the files that were not run reach the orchestrator unrun and are labelled that way.

## Nits

| What differs | Location |
|---|---|
| The changelog says the stage and the Changes tab "never send one work item's commits to two branches". `frame/design.md` S7 says they pick the same branch "unless GitHub's list changed between the two reads", so "never" claims more than the target does. | `agentory/threads/1797602918-a-push-for-a-branch-held-under-another-name/changelog.md:5` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the Changes tab's push moves a real pull request on GitHub and leaves no branch of the local name there (S1 on the real path, bounded at 30 minutes). | `agentory/threads/1797602918-a-push-for-a-branch-held-under-another-name/gaps.md` *Not verified* | the orchestrator |
| Whether the 227 test files that read the change and that the phase did not run pass at the target. The suite stays `unverified` in this round. | `agentory/threads/1797602918-a-push-for-a-branch-held-under-another-name/trail/phases/phase-1.md` *The phase's runs* | the orchestrator, at its broad run |

## Probes

| Command | Result |
|---|---|
| In `<clone>/apps/desktop`, where `<clone>` is this round's clone at `9c2dc8e65`, with `daemon-wiring-changes.ts`'s `githubCli` given the worktree's path plus `/nowhere` as its folder: `node scripts/test-in-electron.mjs test/daemon-hand-git.test.ts -t 1509` | exit 1: the *Done when* case failed. The answer was the refusal opening `Nothing was pushed: Owlery pushes to …` and not `pushed`. The break was then restored. |
| In `<clone>/apps/desktop`, with `pull-request-send.ts`'s `there ?? (await openPullRequests(cli, branch))` made to list the local branch's open pull requests even where `pushName` listed the upstream's: `node scripts/test-in-electron.mjs test/pull-request-send-head.test.ts` | exit 1: 2 of 13 failed, the cases opening "pushes the head to the branch the remote holds the work item's branch under" and "takes the upstream of another name on the remote the base names". The break was then restored. |
| From `<root>`: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.4` | exit 0: no file grew past the guide of 800 lines. |
| From `<root>`: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.4` | exit 0, with no line printed. |
