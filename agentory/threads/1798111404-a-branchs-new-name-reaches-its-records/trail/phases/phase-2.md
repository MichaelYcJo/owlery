# Phase 2: 1798111404-a-branchs-new-name-reaches-its-records

## What this phase found

Gaps of the frame, each filled as said here:

- J1 to J3 change a rule, and `## Rule changes` held no item for it. The phase wrote one `add` item for each edition: `docs/architecture.md` *Code runs the order, the orchestrator judges* and `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가*, the paragraph that opens "Where another commit takes a judgment of the route to the branch's head" and its Korean twin. Each stands after the paragraph #1941 wrote on a judgment left uncommitted. The proofer reads them.
- The frame does not say what the daemon's chain does with a work item whose picked branch, or an earlier build of Owlery, holds a judged routing and an issue's record and no batch. The chain wrote that no judgment was owed. It now asks the route question, since nothing in the tree tells that record from one the daemon's end cut, and a question asked late costs less than one never asked. The proofer reads it in `apps/desktop/src/daemon/stages-before-build.ts#commitRouteOwes`.
- J1 to J3 speak of the chain, and the rule says the daemon's chain. In a pane, `owed` and `route` of the chain command write nothing of what such a judgment owes: the pane reads the head's judgment as made and goes on. The orchestrator's report names it.
- The press reads the head's `routing.md` by a new read, `apps/desktop/src/daemon/commit-reads.ts#fileReadAt`, since `fileAt` gives null both where the head holds no file and where git could not read it, and P4 needs the two told apart.

Choices taken from the rows `left to the build`:

- The sentences: the chain's in `apps/desktop/src/daemon/word-commit.ts#nameRefusedSays`, the press's in `apps/desktop/src/daemon/pull-request-press.ts#pressPlan`.
- The files of the cases: C1 to C4, C7, C8, J1 and one case of J3 stand in the new `apps/desktop/test/chain-branch-name.test.ts`; C6 in `apps/desktop/test/word-commit.test.ts`; C5 in the case that stood in `apps/desktop/test/chain-start.test.ts`; P1 to P3 in `apps/desktop/test/daemon-open-pull-request.test.ts`; P4 in `apps/desktop/test/pull-request-press.test.ts` and `apps/desktop/test/commit-reads.test.ts`; J2 and the rest of J3 in `apps/desktop/test/stages-before-build.test.ts`.

What the build met that the frame does not say:

- C4's one commit holds where no pass turns between the change's failed commit and the chain's start. While that commit runs, `routing.md` holds the change's text, and a pass that reads the file then takes it for a new text and tries the name again on its own. The name then has its own commit before the change's. Both reach the head either way. The case sets the pass a minute apart.
- C8's case fails the pull request stage at the push, since a branch that was pushed has an upstream and keeps its name.
- The window says of a name that waits for a running chain "Owlery commits it once that has ended", as it says of a word and of a change of the route. The chain commits the name sooner, at its next turn. The frame leaves what the lists say as it stands, so the sentence of `apps/desktop/src/renderer/view/decisions.ts#wordOwedSays` was not touched.
- `apps/desktop/src/daemon/daemon-word.ts` passed the guide of 800 lines, and still holds one subject: what is owed a commit, and its tries. `apps/desktop/src/daemon/daemon-chain-run.ts` gained one call for the name and one for the judgment's part, so #1940's finishing can stand before the first.

The mutation runs broke each unit the phase added and each call that joins one to its caller. Each ran in `apps/desktop`, on the commit `5ca058684`:

```
agentic mutate src/daemon/word-commit.ts \
 --replace 'if (!owed || directory === null || branch === null) return { is: "goes on" };' 'if (directory === null || branch === null) return { is: "goes on" };' \
 --replace '{ ...runs(), chain: false }' 'runs()' \
 --replace '? { is: "turns" } :' '? { is: "goes on" } :' \
 --timeout 1500 --tests "node scripts/test-in-electron.mjs test/word-commit.test.ts"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (6.3s)
```

```
agentic mutate src/daemon/pull-request-press.ts \
 --replace 'return { refused: sendFailedSays(error) };' 'routing = null;' \
 --replace 'if (nameOwed(routing, branch)) {' 'if (false) {' \
 --replace 'offer.offers === "hotfix" ? "press' 'offer.offers !== "hotfix" ? "press' \
 --replace ', nameWaits: true }' ' }' \
 --timeout 1500 --tests "node scripts/test-in-electron.mjs test/pull-request-press.test.ts"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (7.0s)
```

```
agentic mutate src/daemon/commit-reads.ts \
 --replace 'if ((await git(worktree, ["ls-tree", "-z", "--name-only", commit, "--", path], BRANCH_OUTPUT_BYTES)) === "") return null;' '' \
 --timeout 1500 --tests "node scripts/test-in-electron.mjs test/commit-reads.test.ts -t 'text of a file at a commit'"
red: the cases failed against the mutation (exit 1) (2.7s)
```

```
agentic mutate src/daemon/stages-before-build.ts \
 --replace 'if (judgment === null || ["parked", "route"].includes(stepUnder(skeleton, standing).is)) return false;' 'if (judgment === null || ["parked"].includes(stepUnder(skeleton, standing).is)) return false;' \
 --replace 'const asks = holdsBatch(readDecisionRecord(repositoryFileText(file) ?? "")) ? [] :' 'const asks = false ? [] :' \
 --replace 'const looks = judgment.route === "direct" && lookOwed(judgment, await atHead(RECORD_FILE)) !== null;' 'const looks = false;' \
 --replace 'if (standing.planning === "framer" || (await' 'if ((await' \
 --replace '(record) => lookOwed(judgment, record));' '() => null);' \
 --timeout 1500 --tests "node scripts/test-in-electron.mjs test/stages-before-build.test.ts -t 'left in the worktree'"
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (161.1s)
```

```
agentic mutate src/daemon/chain/record-names.ts \
 --replace 'ROUTE_SUBJECT, ROUTE_OWES_SUBJECT, INSPECTION' 'ROUTE_SUBJECT, INSPECTION' \
 --timeout 1500 --tests "node scripts/test-in-electron.mjs test/stages-before-build.test.ts -t 'J2'"
red: the cases failed against the mutation (exit 1) (8.2s)
```

```
agentic mutate src/daemon/daemon-chain-run.ts \
 --replace 'const named = await this.word.commitName(workItemId);' 'const named = { is: "goes on" } as Awaited<ReturnType<WordSubject["commitName"]>>;' \
 --replace 'if (named.is === "stops") throw new ChainStop(named.says);' '' \
 --replace 'if (await commitRouteOwes(this.placeOf(held.item, directory), standing, skeleton, this.turnOf(held.item))) continue;' '' \
 --timeout 1500 --tests "node scripts/test-in-electron.mjs test/chain-branch-name.test.ts"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (180.9s)
```

The call's answer that the chain reads its turn again, `if (named.is === "turns") continue;`, was broken by no run: its decision is C6's case, and the wait it goes to is the turn's own.

```
agentic mutate src/daemon/daemon-word.ts \
 --replace 'NO_WORDS, true);' 'owed.words, true);' \
 --replace '      if (this.ending.signal.aborted) return null;
      const said' '      const said' \
 --replace '      this.wordTries.set(workItemId, tries);' '' \
 --timeout 1500 --tests "node scripts/test-in-electron.mjs test/chain-branch-name.test.ts"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (303.1s)
```

```
agentic mutate src/daemon/daemon-open-pull-request.ts \
 --replace 'if (sends.nameWaits === true) this.tryWord(held);' '' \
 --timeout 1500 --tests "node scripts/test-in-electron.mjs test/daemon-open-pull-request.test.ts -t 'new name waits'"
red: the cases failed against the mutation (exit 1) (176.1s)
```

The search for the facts the two phases changed, from the repository's top. The facts are where a rename goes on, who commits a waiting name and when, what a press is refused for, what a failed commit of a route's change writes back, and which record is told that no judgment was owed:

```
git grep -nE "routeRenamed" -- apps docs scripts pr-check ':!apps/desktop/test'
git grep -nE "new name" -- apps docs scripts pr-check ':!apps/desktop/test'
git grep -nE "새 이름" -- apps docs scripts pr-check ':!apps/desktop/test'
git grep -nE "commitOwed|its chain is not running|체인이 돌고 있지 않을 때" -- apps docs scripts pr-check ':!apps/desktop/test'
git grep -nE "pressPlan|Open pull request.*refus|press is refused" -- apps docs scripts pr-check ':!apps/desktop/test'
git grep -nE "batch: none|NO_BATCH|batchOwedBeforeBuild" -- apps docs scripts pr-check ':!apps/desktop/test'
git grep -nE "taken back|writes the whole file|file back" -- apps docs scripts pr-check ':!apps/desktop/test'
git grep -nE "commitRouteChange" -- apps docs scripts pr-check ':!apps/desktop/test'
```

One place stands though it states less than HEAD does:

- `apps/desktop/src/renderer/view/decisions.ts`, "Owlery commits it once that has ended", as said above.

The other lines the search printed speak of another fact, or hold at HEAD.
