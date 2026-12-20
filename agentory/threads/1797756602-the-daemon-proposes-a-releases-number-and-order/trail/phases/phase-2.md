# Phase 2: 1797756602-the-daemon-proposes-a-releases-number-and-order

## What this phase found

### The frame before the build

The frame holds against the tree at `340976fe5` in every part phase 2 builds. Each path the plan's *Technical context* names for phase 2 stands. The places G13 names for a headless session and a ledger's entry stood as G13 names them: the comment in `startRoleSession` and the docstring of `beginHeadless` in `apps/desktop/src/daemon/daemon-role-sessions.ts`, the docstring of `LedgerEntry` in `apps/desktop/src/shared/protocol-ledger.ts` and the docstring of `HeadlessInfo` in `apps/desktop/src/shared/protocol-sessions.ts`. The one correction row of `frame/plan.md` *Judgments of the run* moves the listing of H4's messages to phase 3 and touches nothing of phase 2.

### Decisions settled while writing the code, for phase 3

- **The unit phase 3 calls is `daemon-role-sessions.ts#RoleSessionsSubject.beginForRepository(repoId, prompt)`.** It gives the `HeadlessSession`, so the caller awaits `session.ended` and then reads `session.info`: its `state`, `answer`, `error` and `stopped`. The caller stops it with `stopHeadless(session, why, "request")`, as a request stops any headless session. It throws, and begins nothing, for an empty prompt, an adapter that cannot launch a role, and a repository the store does not keep (`no repository <id>`). It never throws a `BudgetReached`, since no work item's budget holds it. No message of a client reaches it, so the cases of `apps/desktop/test/daemon-role-sessions-repository.test.ts` call it on the daemon's role sessions.
- **The unit takes no role.** It begins the orchestrator at its judgment alone. Every other role's grant writes or runs a command in its folder (`role-grants.ts#GRANTS`), and a role passed in would let a later caller begin a crafter in the person's main checkout. Judged against H3 and G6.
- **0 has a name.** `protocol-sessions.ts#NO_WORK_ITEM` is the work item of such a session and of its entry. The role sessions, the ledger's export and an account's refusal read that name, not the number.
- **The stage is the role bundle's whatever the repository names.** `beginForRepository` launches from `workflow-choice.ts#bundleWorkflow(bundleDir)`, the Owl Chain as the bundle holds it, and from no stage where the daemon was given no bundle, as a launch with no workflow is. `RoleSessionsOptions` gained `bundleDir`, which `DaemonOptions` already carried. Judged against the plan's row on the role bundle's stage.
- **The budget.** A session of no work item is held by `launchHold` with the work item's budget taken away (`noBudget()`), so its stage's budget alone caps it.
- **What phase 3 meets on A10 and A13.** A stage's budget in this tree caps each session and holds no amount spent across sessions, so `launchHold` refuses a session only on a work item's budget (`budget-hold.ts#launchHold`). A10's arm "a stage's budget with nothing left" therefore has no refusal at a session's begin for a session of no work item; the session that reaches its stage's budget fails stopped at its limit, which is A10's arm of a session that reached its limit. The daemon's close already enters and stops such a session, since `daemon.ts#Daemon.close` runs over every headless session. A repository's removal does not: `daemon-work-items.ts#WorkItemsSubject.runningIn` and `#dropWorkItems` take the sessions of the repository's work items, and no work item carries 0. So the stop at a removal of A13 is phase 3's to build.

### The rows of *Alternatives considered* left to the build

- **What the proposal's session waits as in the queue.** It waits at `first-stage`, the queue's last rank, as a session a person asks in a work item does through `startRoleSession`, behind every stage of a chain that has run and in the order it joined among the rest. A proposal is a person's ask, as that session is. The case of `daemon-role-sessions-repository.test.ts` that opens "waits in the queue where the agents that run are at the cap" holds the order. The window reads the queue's order from the daemon.
- **Where the cases of A6 and A7 stand.** In a file of their own, `apps/desktop/test/daemon-role-sessions-repository.test.ts`, beside the files of the role sessions, since the subject is the role sessions and the files beside it hold other facts of that subject.
- **Each further place outside `docs/` that says a headless session or a ledger's entry belongs to a work item.** Two searches at HEAD, after the build, listed the places. `git grep -n -i -E "headless session[^.]{0,60}work item|entry of the ledger[^.]{0,40}work item|ledger'?s? entr[^.]{0,40}work item|one stage of a work item|in a work item's worktree" -- apps/desktop/src apps/desktop/role-bundle docs ':!docs/*.ko.md'` printed 25 lines, and `git grep -n -E "info\.workItemId|entry\.workItemId|line\.workItemId|\.workItemId\)" -- apps/desktop/src`, which lists the readers of the field, printed 94. Both are samples of the spellings: a reader that names the field another way, as a destructured `workItemId`, is outside them, and so is a sentence that says it in words neither search holds. Of what they printed, phase 2 changed what said something false of a session of no work item:
  - `apps/desktop/src/daemon/account-requests.ts#runningUnder` named a headless session by its work item's title, so a refused removal of an account would have said `the orchestrator's session in ""`. It now names a session of no work item `the orchestrator's session outside any work item` and reads no title for it, which a case of `apps/desktop/test/account-requests.test.ts` holds.
  - `apps/desktop/src/daemon/ledger-export.ts` opened its document with the sentence that each section is one work item, and counted every section as one in the `workItems` the window says. The opening now names the section of the judgments outside any work item, and the count leaves that section out.
  - The docstrings of `HeadlessInfo` and its `workItemId`, of `LedgerEntry`, its `workItemId` and its `branch`, and of `HeadlessSession.repo`.

  It kept the rest, each for its reason. The lines about a pane (`work-item-start.ts`, `protocol.ts`'s `start`, `daemon-panes.ts`), the chain command, `gh`, a chain's commit and a work item's own reads say nothing of a headless session of no work item. The readers that look a session or an entry up by its work item, as the window's lists (G5), `daemon-work-items.ts`, `comment-send.ts`, `word-tries.ts` and `daemon-line-comments.ts` do, find no work item for 0 and take the session or the entry for none, which is what H3 asks. `expected-spend.ts#historyOf` counts only the work items the record of the cleared work items names, which never names 0. `chain/judgments.ts` leaves out an entry of no chain's stage (G4). The proofer reads this list.
- **Whether a file the work grows stays whole past the guide.** `apps/desktop/src/daemon/daemon-role-sessions.ts` holds 724 lines after phase 2, under the guide of 800 of `scripts/file-sizes.mjs`.

### What the build met while writing the cases

- The account folder the adapter is given is the folder as the person added it, not its real path, so the case compares the folder as written.
- vitest takes no `-x`. The mutation runs stop each run at its first failure with `--bail=1`.

### Each new case seen red, and each break

The cases of `apps/desktop/test/daemon-role-sessions-repository.test.ts` were seen red under each break of `beginForRepository` and of the arms of `beginHeadless` and `holdOf` that a session of no work item takes: its work item, the account it reads, the budget of the work item taken away, its role, its folder, its rank in the queue, the bundle's workflow, the refusal of a repository not kept and the refusal of an empty prompt. The same call broke the seams the change touched in a session of a work item, which the cases of `apps/desktop/test/daemon-role-sessions-ledger.test.ts` that open "keeps one entry for each session that ends" and of `apps/desktop/test/daemon-accounts.test.ts` hold: the work item's id, its branch and its own account taken away. `<scratch>` is the phase's scratch directory. The twelfth pair spans two lines of the file, so the block names its text in angle brackets.

```
agentic mutate src/daemon/daemon-role-sessions.ts --replace 'workItemId: item?.id ?? NO_WORK_ITEM, prompt' 'workItemId: NO_WORK_ITEM, prompt' --replace 'workItemId: item?.id ?? NO_WORK_ITEM, prompt' 'workItemId: item?.id ?? 1, prompt' --replace 'branch: item?.branch ?? null,' 'branch: null,' --replace 'accountFor(own, item ?? { accountId: null }, repository' 'accountFor(own, { accountId: null }, repository' --replace 'accountFor(own, item ?? { accountId: null }, repository' 'accountFor(own, item ?? { accountId: null }, { accountId: null }' --replace 'launchHold({ ...this.budgets.get(), workItem: noBudget() }' 'launchHold({ ...this.budgets.get() }' --replace 'ORCHESTRATOR, null, repository.folder, repository.folder, null, "first-stage"' '{ role: "proofer", stage: "round" }, null, repository.folder, repository.folder, null, "first-stage"' --replace 'ORCHESTRATOR, null, repository.folder, repository.folder, null, "first-stage"' 'ORCHESTRATOR, null, tmpdir(), repository.folder, null, "first-stage"' --replace 'repository.folder, null, "first-stage", { routed: null' 'repository.folder, null, "running-chain", { routed: null' --replace 'workflow: bundleWorkflow(this.options.bundleDir) }' 'workflow: null }' --replace 'if (repository === undefined) throw new Error(`no repository' 'if (false) throw new Error(`no repository' --replace '<the method's opening line and its call of checkRoleStart>' '<the method's opening line alone>' --tests "node scripts/test-in-electron.mjs test/daemon-role-sessions-repository.test.ts test/daemon-role-sessions-ledger.test.ts test/daemon-accounts.test.ts --bail=1" --out "<scratch>/mutants-role-sessions-2"
agentic mutate: 12 mutants, 11 red, 1 SURVIVED, 0 with no verdict (39.0s)
```

The mutant that survived is the third, the branch of a session of a work item taken away: the work item of the ledger's case checked out no branch, so its entries named none either way. The seam stays held by that case, which now gives its work item the branch `owl` and asserts the work item holds it, committed before this run, which shows the case red after:

```
agentic mutate src/daemon/daemon-role-sessions.ts --replace 'branch: item?.branch ?? null,' 'branch: null,' --tests "node scripts/test-in-electron.mjs test/daemon-role-sessions-ledger.test.ts --bail=1" --out "<scratch>/mutants-role-sessions-3"
red: the cases failed against the mutation (exit 1) (8.7s)
```

The case of `apps/desktop/test/account-requests.test.ts` that opens "names a headless session of no work item by its role" was seen red under the break of its guard, which reads the title, and of its words:

```
agentic mutate src/daemon/account-requests.ts --replace '(info.workItemId === NO_WORK_ITEM ? `the' '(false ? `the' --replace "session outside any work item\` :" "session for no work item\` :" --tests "node scripts/test-in-electron.mjs test/account-requests.test.ts --bail=1" --out "<scratch>/mutants-account-requests"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.2s)
```

The cases of `apps/desktop/test/ledger-export.test.ts` that open "heads the section of the sessions of no work item" and "stands every entry of no work item in one section", and the case of `apps/desktop/test/daemon-ledger-export.test.ts` that opens "sets the entries of the sessions of no work item", were seen red under each break of `ledger-export.ts`: the heading, the count, the test of a section of no work item and the opening's words.

```
agentic mutate src/daemon/ledger-export.ts --replace 'outsideAny(entries) ? "## Outside any work item"' 'false ? "## Outside any work item"' --replace 'workItems: sections.filter(({ entries }) => !outsideAny(entries)).length' 'workItems: sections.length' --replace 'return entries[0]?.workItemId === NO_WORK_ITEM;' 'return false;' --replace ', or the judgments Owlery asked for the repository outside any work item, headed Outside any work item,' ',' --tests "node scripts/test-in-electron.mjs test/ledger-export.test.ts test/daemon-ledger-export.test.ts --bail=1" --out "<scratch>/mutants-ledger-export"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (17.0s)
```

The daemon's case was seen red where the daemon gives the section of no work item the sentence of a work item it no longer lists, which is the guard that no such sentence is said of it:

```
agentic mutate src/daemon/daemon-ledger-export.ts --replace 'why: outsideAny(section.entries) ? NOT_READ.outside : NOT_READ.unlisted' 'why: NOT_READ.unlisted' --tests "node scripts/test-in-electron.mjs test/daemon-ledger-export.test.ts --bail=1" --out "<scratch>/mutants-daemon-ledger-export"
red: the cases failed against the mutation (exit 1) (13.9s)
```

### The runs of the phase boundary

The typecheck of the project, in `apps/desktop`, exited 0:

```
pnpm run typecheck
> tsc --noEmit
```

`node apps/desktop/scripts/tests-reading.mjs` over the paths the phase changed printed 216 test files: 150 of the layers `logic`, `process`, `daemon` and `pty`, which hold `apps/desktop/test/file-sizes.test.ts` and `apps/desktop/test/citations.test.ts`, the files that read the tree whole, and 66 of the layer `app`. The 150 ran in one call in `apps/desktop`, `<list>` being the file that holds them, and the call exited 0:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs $(cat <list>)
      Tests  1686 passed (1686)
```

The three files of the layer `daemon` the phase added or changed ran slowed once, and the call exited 0:

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-role-sessions-repository.test.ts test/daemon-ledger-export.test.ts test/daemon-role-sessions-ledger.test.ts
      Tests  27 passed (27)
```

The documents' check, at the repository's top, exited 0:

```
node scripts/documents-check.mjs
The documents' leg passed: 8 documents, each with its Korean twin.
```

The 66 built-app files ran in one batch in `apps/desktop`, after 702 s of waiting for the machine's slots, which another worktree's whole suite held, and the call exited 1:

```
OWLERY_BACKGROUND=1 pnpm run test:app
      Tests  1 failed | 435 passed | 13 skipped (449)
```

The case that failed is in `apps/desktop/test/theme-controls.test.ts`, which phase 2 did not change: "adds an account at one press of Add an account, with no field to fill ...", where the account's row read `Signed in, the login may have ended` and the case expects a row that opens `Signed in, the login ends in `. It is the failure `trail/phases/phase-1.md` ran at the base's code, `18d93cb5e`, with the same message: the sign-in stand-in names a fixed end of its login, which issue #1683 changes. It fails on the base too, and phase 2 does not chase it.

The repository declares no `Fast checks` key in `agentory/config.json`, so no such run was taken.
