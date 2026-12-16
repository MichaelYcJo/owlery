# Review round 1: 1797396192-daemon-root-wiring

```iadd
target: 1ae269a98 against origin/release/v0.9.0
```

This is the first round, so it carries no fact from an earlier round and re-derives each verdict below. `<clone>` in the commands below is a `git clone --no-local` of the branch at `1ae269a98` in the round's scratch directory, with the worktree's dependency directories copied into it. `<scratch>` is that scratch directory.

## Findings

The round found no defect.

## Confirmations

What matched: the change does what the issue asks. The root, `apps/desktop/src/daemon/daemon.ts`, stands at 510 lines, under the issue's example of 900 and under the guide of 800, and each new module stands between 25 and 186 lines (executed: `wc -l` over `daemon.ts`, `daemon-parts.ts` and `daemon-wiring-*.ts`). `docs/architecture.md` *Overall layout* and `docs/architecture.ko.md` *전체 구성* now say that a subject's wiring stands in its group's builder `daemon-wiring-<group>.ts` and its name in `daemon-parts.ts#DaemonParts`. Each edition's text is the `to` of its operation in `frame/design.md` `## Rule changes`, found whole in the document (executed: a Python containment check of each `to` in its file). The issue's third item, the merge order, is the orchestrator's (`## Not judged`).

What matched: the daemon is built as before, and nothing else of the class changed. The round normalised the base's constructor (lines 308 to 724 of `daemon.ts` at `origin/release/v0.9.0`) and the eight builders' bodies, read in the order the root calls them. It mapped `this.<part>` and `parts.<part>` to one token, the root's shared state to another, and the three shared arrows to one name each, then ran `diff` (executed). It printed two differences and nothing else. The first is the `const workflowOf = workflowReader(options.bundleDir)` line, which moved into the root's `Wiring` literal at `daemon.ts:202`. The second is the line comments' `startChain` use, judged below. So every construction takes the same uses and the same values, in the same order. The order is that of `frame/design.md` H3: store to comments, machine to role sessions, record, route and word, work items to reads, the Changes tab, the pull request, the chain, then handlers and the connection. The same check over the rest of the class (base lines 728 to 995 against `daemon.ts:243-510`, with `this.parts.` read as `this.`) printed nothing, so `listen`, `close`, `queueChange`, `stopCounts`, `commitBounds` and each forward are unchanged. The fields the diff removes are the 43 parts, and the one it adds is `parts` (`daemon.ts:143`).

What matched: `isClosed`, `queueChange` and `commitBounds` are now one arrow each (`daemon.ts:227-229`), and no code reads their identity or their `this`. Each arrow calls `this.closed`, `this.queueChange(step)` or `this.commitBounds()` of the root when it is called, as each per-subject arrow of the base did. Every subject that keeps one copies it into a field and calls it, as `daemon-chain-stage.ts:93` and `daemon-word.ts:169-179` do. An arrow ignores the receiver it is called on, so the call through a subject's field reads the root as before. A search over `apps/desktop/src/daemon` and `apps/desktop/test` printed no comparison of these members with `===`, no use of one as a key of a map or a set, and no `spyOn` or assignment that replaces one on the daemon (executed: `grep -rnE` for `isClosed`, `queueChange` and `commitBounds` used other than as a call, and for `spyOn(` and `.queueChange =`, `.commitBounds =`, `.startChain =`).

What matched: the line comments' `startChain` use now calls `parts.chainStart.startChain` (`daemon-wiring-changes.ts:14`) where the base called the root's `this.startChain`. `Daemon.startChain` is the one line `return this.parts.chainStart.startChain(workItemId, byPerson)` (`daemon.ts:502-504`), so the call reaches the same method with the same arguments. No case replaces `startChain` on a daemon (the search above). The doc of the use, `daemon-line-comments.ts:65`, cites `daemon.ts#Daemon.startChain` for what the call does, and that member still does it. A break of the use fails the suite (`## Probes`).

What matched: each member a test reaches on the daemon by name stands on the instance. The casts are `startRequest` (`apps/desktop/test/chain-handover.test.ts:306`), `changing` and `branchReads` (`apps/desktop/test/chain-route-change.test.ts:189`), and `headless` (`apps/desktop/test/daemon-role-sessions.test.ts:416`, `apps/desktop/test/daemon-role-sessions-end.test.ts:128`). Beside them, `apps/desktop/test/daemon-inbox-reads.test.ts:30-31` reaches `clients` and `readingCommits` by bracket access. All six stand on `Daemon` at the target (`daemon.ts:136-196`, `daemon.ts:507`). The search was `grep -rnE` over `apps/desktop/test` for `as unknown as {`, for a bracket access such as `d["clients"]` and for `as any`, and it is a sample of the spellings that reach a private member (executed).

What matched: the tests protect the change. The diff adds and changes no case, so the seams it touches are the calls that wire each part from the builders. The phase's two breaks, the root's call of `wireChanges` and the root's `commitBounds`, are the build's claims, read here. The round broke two seams no claim held, each in `<clone>` and each restored after its run. The line comments' `startChain` failed one case of `apps/desktop/test/daemon-line-comments.test.ts`. The shared `isClosed` failed four cases of `apps/desktop/test/daemon-role-sessions-end.test.ts` and `apps/desktop/test/daemon-panes-agent-state.test.ts` (`## Probes`).

The root still builds two things itself: `sources = new SourceReads()` (`daemon.ts:151`) and the reader `workflowOf` (`daemon.ts:202`). `frame/design.md` H2 does not count either as a part, and row 11 of `frame/plan.md` *Alternatives considered* leaves to the build where the shared state and the reader stand. The base held both in the same places. So the new rule's words "the root holds no construction of a part" hold of the 43 parts H2 names.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0`, run from the worktree's top, printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so it named no file to judge. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0` printed nothing and exited 0, since the diff adds and changes no case, so it printed no line to judge.

On #74's hold, which this branch does not place yet: H2 and H3, as the correction row of `frame/plan.md` *Judgments of the run* reads them, give its place without ambiguity. The round read #74's diff of the root (`git diff <merge base> origin/feat/74-run-near-the-usage-limit -- apps/desktop/src/daemon/daemon.ts`, executed). It holds five hunks, and each has one builder.
- `accounts: this.accounts` and `machine: this.machine`, added to the chain's stage, go into `daemon-wiring-chain.ts` as `parts.accounts` and `parts.machine`.
- The prerequisites' `startResting` use, which replaces `startBuiltAfter`, goes into `daemon-wiring-chain.ts` too.
- The construction of `UsageHoldSubject` stands after `chainRun` and before the handler table at #74's tip. H3 puts it last in `daemon-wiring-chain.ts`, which the root calls just before `daemon-wiring-clients.ts`, so the hold is still built after the chain's run and before the table.
- Its entry in `handlerTable`'s call goes into `daemon-wiring-clients.ts`.
- The import moves with the construction.

#74 holds the hold in a local `const usageHold` and not in a field. Its comment says "No field holds it: nothing reaches it after the table of handlers." H2 puts it in the record under `usageHold`, so `DaemonParts` gains that member, and the merge that places the hold has to rewrite that comment, since the record then holds it. That comment stands on #74's branch, outside this target, so it is no finding of this round.

## Nits

| What differs | Location |
|---|---|
| H1 names four members that test files reach on the daemon by a cast, and G5 names the same four. `apps/desktop/test/daemon-inbox-reads.test.ts:30-31` also reaches `clients` and `readingCommits` by bracket access, and neither H1 nor G5 names them. Both stand on the instance at the target, so no behaviour differs, but a later build that moves the root's fields could read H1 as the whole list. | `agentory/threads/1797396192-daemon-root-wiring/frame/design.md` *Data & interfaces* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the typecheck and the lint over the tree after the rounds. The phase labels its runs of the listed files, of `test:app` and of `typecheck` `executed`, and `gaps.md` hands the whole suite to the orchestrator, so the label is honest. This round re-ran none of the build's cases. | `apps/desktop` | the orchestrator, by its broad run |
| The issue's third *Done when* item: that this work merges before the second of #74, #1107 and #71. | `agentory/threads/1797396192-daemon-root-wiring/frame/plan.md` *Overlap with the release* | the orchestrator, by its merge order |
| *Scope* item 6, #74's hold placed as `usageHold`. It waits for the first merge of the release branch that holds #74, as the correction row states, and the round that reads that merge judges it. | `apps/desktop/src/daemon/daemon-wiring-chain.ts`, `apps/desktop/src/daemon/daemon-wiring-clients.ts`, `apps/desktop/src/daemon/daemon-parts.ts` | the orchestrator, at that merge and its round |

## Probes

| Command | Result |
|---|---|
| In `<clone>/apps/desktop`, with `startChain: (id, byPerson) => parts.chainStart.startChain(id, byPerson),` in `src/daemon/daemon-wiring-changes.ts` replaced by `startChain: async (id, byPerson) => void [id, byPerson],` through the `Edit` tool: `node scripts/test-in-electron.mjs test/daemon-line-comments.test.ts` | Red: 1 failed and 12 passed. The case that failed is "sends three comments on two files as one batch: ... the daemon's chain started ...". Restored afterwards, and `git status --porcelain` in the clone printed nothing. |
| In `<clone>/apps/desktop`, with `isClosed: () => this.closed,` in `src/daemon/daemon.ts` replaced by `isClosed: () => false,`: `node scripts/test-in-electron.mjs test/daemon-role-sessions-end.test.ts test/daemon-panes-agent-state.test.ts -t "daemon closed"` | Red: 4 failed and 1 passed. The four that failed are "calls no pane waiting after the daemon closed ...", "stops a run whose adapter was asked to start before the daemon closed ...", "starts nothing more for a session whose commands git was still reading when the daemon closed ..." and "asks the adapter for no run where the daemon closed while git read the head ...". Restored afterwards, and `git status --porcelain` in the clone printed nothing. |
| `diff <scratch>/base-norm2.txt <scratch>/new-norm.txt`: the base constructor's lines 308 to 724 and the eight builders' bodies, in the root's order of calls, each normalised by `sed -E` as `What matched` describes | Two differences: the `workflowOf` declaration and the line comments' `startChain` use. |
| `diff <scratch>/base-tail.txt <scratch>/new-tail.txt`: base `daemon.ts` lines 728 to 995 against lines 243 to 510 at the target, with `this.parts.` read as `this.` | Nothing printed. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0`, from the worktree's top | "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.9.0.", exit 0. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0`, from the worktree's top | Nothing printed, exit 0. |
