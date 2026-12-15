# Phase 2: 1797233188-the-daemon-starts-a-work-item-when-a-place-frees

## What this phase found

**The frame holds.** It was read against HEAD `9279e3929`, the merge of the release branch that brought #919's work into this branch before the phase's first edit. *Judgments of the run* holds one correction row, on where the sentences of a wait stand. It holds: phase 1 put them in `apps/desktop/src/daemon/prerequisite-hold.ts`, and this phase adds the one sentence it needs there. #919 has merged, so `apps/desktop/src/shared/protocol-release.ts#ofRelease` stands on the base, and the root and the run pass `chainStage: this.chainStage` as #919 left them.

**The merge of the base.** Git stopped in two files. In `apps/desktop/src/daemon/chain/prompts.ts#framePrompt` the merge keeps both changes: each other work item's `issue` from phase 1, and #919's `versionMove` field and its line. In `apps/desktop/src/daemon/stages-before-build.ts` it keeps both imports. `daemon.ts` merged with no conflict.

**Choice taken from row 11: the lines of the root.** Who reads it: the round's proofer. `apps/desktop/src/daemon/daemon.ts` held 991 lines after the merge. The phase writes the construction of `RecordSubject` on one line, as the root already writes `DraftsSubject` and `AdoptionsSubject`, and frees 5 lines. The new subject's import, field, construction and its two uses take 6, so the root holds 992 lines. No line leaves `daemon-chain-run.ts`. It grows from 882 to 892 lines by the hold's use and the run's docstring, under the limit of 1,000 and past the guide of 800.

**Choice taken from row 12: the read of a base without its remote's name.** Who reads it: the round's proofer. #919's work stood on the base when the phase began, so the phase takes `protocol-release.ts#ofRelease` and writes no second read. `prerequisite-hold.ts#sameBase` asks it both ways, since `ofRelease` reads its first argument without a remote's name and compares it with the second as given. `prerequisite-hold.ts#besideOn` uses it to choose the work items the hold looks an issue up in.

**Choice taken from row 13: the places that state which pull requests the watch reads with no client, or which rests a chain takes before its build.** Who reads it: the round's proofer. The phase rewrote the places G18 names: the comment of `Chain.waits` in `apps/desktop/src/shared/protocol-chain.ts`, `chain/store.ts#chainOf` and its comment, the opening comment of `chain-turn.ts` and `stepAct`'s docstring, `pull-request-watch.ts#watchedNow`, the comment of the watch's schedule in `daemon-pull-request.ts#scheduleWatch`, and the case of `apps/desktop/test/pull-request-watch.test.ts` that G18 names. It found and rewrote three places that G18 does not name: the docstring of `daemon-chain-run.ts#ChainRunSubject.runChain`, the comment of the run's call of `stepAct` in the same function, and the docstring of `daemon-pull-request.ts#PullRequestSubject.watchedNow`. It read one more place and left it as it stands: the case of `apps/desktop/test/daemon-pull-request.test.ts` titled "calls gh for no work item while no client is connected, nor once its client left, nor for an archived work item". Its world holds no chain that rests on the hold, so its title still states what it shows. The search was `grep -rn -i -e 'no client is connected' -e 'no client connected' -e 'while none is' -e 'owes a merge' -e 'owe a merge' apps/desktop/src apps/desktop/test apps/desktop/role-bundle README.md`. It is a sample of the facts' words.

**Row 10, as phase 1 took it.** The sentences of a wait stand in `prerequisite-hold.ts`, and `apps/desktop/src/daemon/chain/says.ts` is unchanged by this phase. The phase adds `prerequisite-hold.ts#notStartedSays` there, the sentence of a chain whose start was refused once its hold passed. Who reads it: the orchestrator, which owes no screenshot run for `says.ts`.

**Decision: what runs the hold's turn.** The turn runs at each write of the store that changes what the hold reads, and at the daemon's start. `apps/desktop/src/daemon/repositories.ts#RepositoryStore.onWrite` tells the subject of each write. The subject keeps the last value of what the hold reads of the store, and queues a turn only where that value changed and a chain rests on the hold. That value is each work item's repository, base, branch and archive, its chain's state and marks, the sentence of a stop, and its pull request's number, state and merge commit. Each trigger *Scope* item 5 names is such a write: a chain's rest or stop at the end of its run, a pull request the watch stores in another state, a creation, an archive, a restore and a removal. The turn also runs at writes that item 5 does not list, such as another chain's start, since each changes a chain's state. Grounds: an explicit call at each site would add a line of wiring to the root for each subject that writes, and the root stands at its limit (G15). Judged against *Scope* item 5 and G15. Who reads it: the round's proofer.

**Decision: a read of the hold that throws starts the chain.** The turn starts a chain whose hold read throws, as for a plan whose block a later commit left unreadable. The chain's run then reads the hold again and stops before the build with the sentence that names the plan and the line. Grounds: P10, and P11's "read at the next turn of the hold". The case of P10 commits such a block while no daemon runs, and the next daemon's turn stops the chain. Who reads it: the round's proofer.

**Decision: what the hold reads of another work item.** The hold takes the issue of another work item from the `issue.md` its worktree holds. Where that file cannot be read, as after an archive that removed the folder, it takes the issue the record last read named. The hold reads the other work item's plan and routing at its branch through the clone's git, `fileAt` in the repository's folder, so a worktree that no longer stands reads no file of the other's. The other's plan is read only where its pull request has not merged, and its routing's `Destination` row only where its chain rests at the end of its route, since the judgment reads each in those states alone. The base is the waiting work item's stored base branch. It is local where `worktree-bases.ts#baseRef` reads the name as a branch under `refs/heads/`. Git's answer that the base holds a merge commit is false where git cannot say. Judged against H1, P5, P6 and P16. Who reads it: the round's proofer, and the builder of phase 3.

**Decision: a person's start is not refused for the hold.** `chain-start-refusal.ts#whyNoStart` is unchanged. A person's start runs the chain, and the step `build` reads the hold again and rests with the sentence as it stands (P12). Judged against P12.

**Decision: the merge commit is kept only for a pull request that reads merged.** `github.ts#viewPullRequest` asks `gh` for `mergeCommit` and keeps its `oid` only where the state is `MERGED`. Judged against H4.

**What phase 3 builds on.** Who reads it: the builder of phase 3.

- `daemon-prerequisites.ts#PrerequisitesSubject.holdOf` gives the hold, `Hold` of `prerequisite-hold.ts`, whose `commits` phase 3 reads. `waitsAt` gives the sentence alone, so phase 3 widens it or adds a read that gives the commits.
- The turn starts a chain whose hold passed through `daemon-chain-start.ts#ChainStartSubject.startBuiltAfter`, inside the turn's step of the queue of changes. The run reads the hold through `waitsAt` at the build of each phase. Either place can hold the fetch and the merge of the base.
- Until phase 3, `baseHolds` reads the base as the clone holds it. A remote's base takes a merge commit only once a fetch moves it, so with a remote base the hold keeps the sentence "merged as `<commit>`, which `<base>` does not hold yet" until something fetches.

**Each new case was seen red.** Each unit the phase adds was broken through `agentic mutate`. The commands were typed in `apps/desktop`, and `<cases X>` is `node scripts/test-in-electron.mjs test/X`. The hold's subject was broken in its listener on the store, its turn at the daemon's start, its read of the pull request's state, its write of the sentence again, its start, its stop of a refused start, the watch's turn after the awaited pull requests changed, its choice of those pull requests, the local base, the base's hold of a merge commit, the route that opens no pull request and the start after a read that throws. The batch ran before the commit `acfeec7e6` moved the subject's filter of the work items into `prerequisite-hold.ts#besideOn`. It left three mutants green: the filter of another base, the filter of another repository, and the reset of the store's last value when no chain rests. The filters now stand in `besideOn`, held by a logic case and, through the subject's call, by a case of the daemon. No state the store holds told the reset apart from the value kept, so the reset was taken out.

```
agentic mutate src/daemon/daemon-prerequisites.ts --replace … (15 pairs) --tests "<cases daemon-prerequisites.test.ts>"
agentic mutate: 15 mutants, 12 red, 3 SURVIVED, 0 with no verdict (975.3s)
```

The turn's rest on the hold was broken in its read at each step, its rest and its mark.

```
agentic mutate src/daemon/chain-turn.ts --replace … (3 pairs) --tests "<cases chain-turn.test.ts>"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (4.5s)
```

The store's load was broken in its keep of the mark `prerequisites`.

```
agentic mutate src/daemon/chain/store.ts --replace … (1 pair) --tests "<cases chain-store.test.ts>"
red: the cases failed against the mutation (exit 1) (2.2s)
```

The merge commit was broken in the field `gh` is asked for, its read of a pull request that is not merged, the store's check of its kind and its keep.

```
agentic mutate src/daemon/github.ts --replace … (4 pairs) --tests "<cases pull-request.test.ts> test/repositories.test.ts"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (47.8s)
```

The watch was broken in its read of the awaited pull requests with no client connected.

```
agentic mutate src/daemon/pull-request-watch.ts --replace … (1 pair) --tests "<cases pull-request-watch.test.ts>"
red: the cases failed against the mutation (exit 1) (2.4s)
```

The work items the hold looks an issue up in were broken in the filter of another repository, the filter of another base, the read of a base both ways and the guard of a null base, and the sentence of a refused start was broken too. The guard's mutant stayed green, since `ofRelease` reads a null base as no match. The guard stays because the type of `ofRelease`'s second argument asks for it.

```
agentic mutate src/daemon/prerequisite-hold.ts --replace … (5 pairs) --tests "<cases prerequisite-hold.test.ts>"
agentic mutate: 5 mutants, 4 red, 1 SURVIVED, 0 with no verdict (5.5s)
```

**Each seam the change touches was broken, and each break was seen red.** The first is the subject's call of `prerequisite-hold.ts#besideOn`, held by the case of `test/daemon-prerequisites.test.ts` that opens "looks the named issue up among the work items of the same base alone". The others, held by the cases of the same file, are `daemon-chain-run.ts#ChainRunSubject.runChain`'s read of `waitsAt`, the root's wiring of `awaited`, `startBuiltAfter` and `scheduleWatch`, `repositories.ts#RepositoryStore.onWrite`'s call of its listeners, and `daemon-chain-start.ts#ChainStartSubject.startBuiltAfter`'s start. The last is `prerequisites-record.ts#planUnreadSays`, which the frame's commit and the build both call.

```
agentic mutate src/daemon/daemon-prerequisites.ts --replace … (1 pair) --tests "<cases daemon-prerequisites.test.ts>"
red: the cases failed against the mutation (exit 1) (66.9s)
```

```
agentic mutate src/daemon/daemon-chain-run.ts --replace … (1 pair) --tests "<cases daemon-prerequisites.test.ts>"
red: the cases failed against the mutation (exit 1) (175.3s)
```

```
agentic mutate src/daemon/daemon.ts --replace … (3 pairs) --tests "<cases daemon-prerequisites.test.ts>"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (251.8s)
```

```
agentic mutate src/daemon/repositories.ts --replace … (1 pair) --tests "<cases daemon-prerequisites.test.ts>"
red: the cases failed against the mutation (exit 1) (150.9s)
```

```
agentic mutate src/daemon/daemon-chain-start.ts --replace … (1 pair) --tests "<cases daemon-prerequisites.test.ts>"
red: the cases failed against the mutation (exit 1) (147.6s)
```

```
agentic mutate src/daemon/prerequisites-record.ts --replace … (1 pair) --tests "<cases chain-frame.test.ts> test/daemon-prerequisites.test.ts"
red: the cases failed against the mutation (exit 1) (33.2s)
```

**The phase's runs, in `apps/desktop`.** `<paths>` is the list of paths that `git diff --name-only 9279e3929 HEAD -- apps` printed. `<files>` is the files of the layers `logic`, `process`, `daemon` and `pty` among those that `node apps/desktop/scripts/tests-reading.mjs <paths>` printed: 244 of its 296 files. The other 52 are the files of the layer `app`, which `test:app` ran. In the run of `<files>`, 2 files failed. Each pinned the fields a read of a pull request asks `gh` for, written without `mergeCommit`. The commit `5f9427b77` rewrote the two cases, and the runs after it show them passing. The 2 files the run skipped are `test/pane-memory.test.ts` and `test/pane-first-start.test.ts`.

```
pnpm exec tsc --noEmit -p .
exit 0
```

```
node scripts/test-in-electron.mjs <files>
Tests  2 failed | 3066 passed | 5 skipped (3073)
```

```
node scripts/test-in-electron.mjs test/chain-pull-request.test.ts test/daemon-open-pull-request.test.ts
Tests  34 passed (34)
```

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-prerequisites.test.ts test/pull-request.test.ts
Tests  25 passed (25)
```

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/chain-pull-request.test.ts test/daemon-open-pull-request.test.ts
Tests  34 passed (34)
```

The run of the layer `app` failed 1 file of 52: `test/running-case.test.ts`. Its case starts a fixture suite of the built app, and in that suite the late start of the app waited 85 s while the run held the machine's slots with 6 files at once, then its stop met `ENOTEMPTY` on the app's temporary folder. The file reads the built app, which holds the daemon this phase changes, and alone at the same commit it passed in 3.7 s. It failed in one run of two, so the phase does not chase it (`agents/crafter.md` *The broad gate is not yours, and its label is*).

```
OWLERY_BACKGROUND=1 pnpm run test:app
Test Files  1 failed | 44 passed | 7 skipped (52)
Tests  1 failed | 340 passed | 13 skipped (354)
```

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs --project app test/running-case.test.ts
Tests  1 passed (1)
```

The screenshot run wrote its shots into the crafter's scratch folder, and the phase commits none: phase 2 changes no view, and the paths of `apps/desktop/src/shared/` it changes add a field to a pull request and a mark to a chain, and no file under `apps/desktop/src/renderer` reads either. The file ran 159.6 s, past the layer's budget of 100 s a file.

```
OWLERY_SCREENSHOT_DIR=<scratch>/shots pnpm --filter @owlery/desktop run screenshots
Tests  1 passed (1)
```
