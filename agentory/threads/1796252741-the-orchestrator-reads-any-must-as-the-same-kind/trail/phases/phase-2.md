# Phase 2: 1796252741-the-orchestrator-reads-any-must-as-the-same-kind

## What this phase found

**The frame held for this phase.** The paths it names stood as read: `routePrompt` in `apps/desktop/src/daemon/chain/judgments.ts`, `routeStage` in `apps/desktop/src/daemon/stages-before-build.ts`, and `round-record.ts#readRoundRecord`, whose `Finding` carries `severity` and `located` and whose `Close` carries `located` (the fields H1 reads). `judgments.ts` stands at 515 lines and the new module at 70, under the 800-line guide. No `chosen` row or handover was left unkept, and the build filled no gap.

**Choices taken from `left to the build` rows.** The sentences of the definition: the third condition gains two, after the sentence on the `grounds:` line: "The prompt lists each earlier work item that holds a `must` finding with the files its findings name: read that list for the findings, and open a record only to read a finding's text." and "Where the prompt says Owlery read none of the records, you cannot tell, and the rule below stands." The `route: inspection` example's `grounds:` line now reads "the `must` finding of the earlier work item `agentory/threads/1795000000-trim-header` names `src/header.ts` and not `src/import.ts`, and the cost of the two latest work items, $0.60 and $0.45, shows one pass held a change of this size." Whether a `must` located in the work item's own records counts: H1 leaves it out (a path under the folder of the work items' records is dropped, and an item left with no path is not listed), which the module does and the case holds.

**Departures from H1, each a reading of what H1 leaves open** (read by the proofer):

- *The folder that leaves a path out.* H1 says "a path under `agentory/threads/`". The module drops a path under the folder that holds the judged work item's directory (`posix.dirname` of it), which is `agentory/threads/` where the records root is `agentory/`. A repository whose root has another name holds its work items' records in that root's `threads/`, and the same rule applies there.
- *Where the records are read.* The module reads them as the commit the standing names (`standing.head`) holds them, with `filesAt` and `fileAt`, as `standing.ts#standingOf` reads the judged work item's rounds, and not from the worktree's files. A record the head does not hold yet is not listed.
- *The three renderings.* A list: "The earlier work items whose round records hold a `must` finding, each with the files that its `must` findings and their close blocks name:" and a bullet each (`mustsShown` in `judgments.ts`). None: "No earlier work item holds a `must` finding." Not read: "Owlery read none of the earlier work items' round records, so no list of their `must` findings stands: where you cannot tell, the rule of your definition stands." The module returns null where `filesAt` throws on the folder of the records at the head (a commit that is none). A record the reader refuses (`firstRefusal`) counts for nothing, the whole record, and so does a work item with no `trail/rounds/`.
- *The chain command in a pane* passes no history, and the list is still given: `earlierMusts` reads git, not the ledger.

**The cases.** `apps/desktop/test/earlier-musts.test.ts` (layer `process`, a temporary repository's commit) holds the module with the reader the daemon has: a work item with two must findings across three rounds of ten, each path once in the rounds' numbers, a close block's `location:` among them, a `should` finding left out, a `must` naming only the work items' records left out, a record with a fence that never closes (it leaves its finding read, so only the refusal check drops it), a work item with no record, the judged work item left out, the judged directory given from the top or absolute, and null at a commit that is none. `apps/desktop/test/chain-orchestrator.test.ts` holds the prompt's text for a list, for none and for null, in place and in the full line-by-line case. `apps/desktop/test/chain-judgments-route.test.ts` holds `routeStage` giving the list from a commit. `apps/desktop/test/role-bundle.test.ts` pins the two new sentences and the example's tail, which phase 1 pinned only up to "protocol reads;".

**Seen red** (contract rule 15), each by `agentic mutate` over a committed file, with the failing line read:

- `src/daemon/chain/earlier-musts.ts`, run with `test/earlier-musts.test.ts`: the filter on `severity` deleted, the close block's `location:` read deleted, the filter on a path under the records deleted, the exclusion of the judged work item replaced by `true`, the dedupe of a path deleted, and the omission of an item with no path deleted: each red. Two survived the first fixture: the `firstRefusal` check, because a second round block inside the last finding's span dropped the finding itself, and the sort of the rounds, because rounds 1 to 3 sort alike by name and by number. The fixture was changed (an unclosed fence after the finding, which the reader keeps; a work item of ten rounds) and committed (`83ea6f4f`), and both mutants then went red.
- `src/daemon/chain/judgments.ts`, run with `test/chain-orchestrator.test.ts`: the null branch, the none branch, the call `...mustsShown(given.musts)` and the join of the paths (`paths[0]`) each red.
- `src/daemon/stages-before-build.ts`, run with the new case of `test/chain-judgments-route.test.ts`: `musts: []` in place of the read red (`AssertionError: expected 'The judgment of the route of the work…' to contain '\nThe earlier work items whose round …'`).
- `role-bundle/agents/orchestrator.md`, run with `test/role-bundle.test.ts`: each of the two new sentences, the example's clause "names `src/header.ts` and not `src/import.ts`" and the example's last clause deleted or cut, each red on the `toContain` of that sentence.

The first run of the new cases was green against the code written to make them pass; the mutants above are their red, as rule 15 allows for a case that asserts something is read, named or let through.

**The run of the set.** `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` printed 74 test files. They ran in one command, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the 74 files>` in `apps/desktop`: 72 files passed and 2 were skipped, 1279 cases passed and 7 skipped, exit 0. `pnpm run typecheck` in `apps/desktop` exited 0. `OWLERY_BACKGROUND=1 pnpm run test:app` is named in the hand-back with its result.

**The list as the prompt renders it for this repository's records**, from `earlierMusts` and `mustsShown` over the tree at `83ea6f4f`:

```
The earlier work items whose round records hold a `must` finding, each with the files that its `must` findings and their close blocks name:
- `agentory/threads/1796195986-a-merge-of-the-release-branch-lapses-every-inspection`: `pr-check/skills/code-review/scripts/chain_check.py`, `apps/desktop/src/daemon/commit-reads.ts`, `apps/desktop/test/pr-check-gate.test.ts`, `README.md`, `README.ko.md`, `pr-check/README.md`
- `agentory/threads/1796197070-a-one-finding-fix-pass-takes-a-whole-verifying-round`: `apps/desktop/src/daemon/chain/step.ts`, `apps/desktop/test/chain.test.ts`
```

It lists the two work items the frame's *Grounding* names and no other.

**Round 1's finding 1** is closed by a close block under it, `fixed 3e0ee7fc`, uncommitted for the orchestrator.

**Not run.** The real-login judgment (rows 2 and 3) is the orchestrator's after this phase, and the build started no real `claude`. The broad gate is the orchestrator's.
