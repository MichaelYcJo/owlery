# Review round 1: 1796737160-the-daemons-decisions-on-a-work-items-rename-delete-archive-and-adoption-are-tested-through-a-running-daemon

```iadd
target: 5b49d2d4 against origin/release/v0.6.0
```

The round reviewed the branch against its merge base `b458d483`. The branch's own code commits are phase 1's (`95ff4254`, `b2a0e2bd`, `9d886e93`, `757eab8a`), phase 2's (`54c03d76`, `a47a9011`) and phase 3's (`f0ba7d9b`). The merge `5b49d2d4` brought in #1072, which changes `CLAUDE.md` and that work item's records alone, and holds no `frame/design.md`; the round reviewed none of its text. It holds this work item against the merged tree, the policy root among it. This is the first round, so no fact is carried from an earlier one.

## Findings

### 1. The rename's routing commit can lose its `IADD-Routing:` trailer and no case fails

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/daemon-word.test.ts:130-131`, `apps/desktop/src/daemon/daemon-work-items.ts:646`
evidence: executed `agentic mutate src/daemon/daemon-work-items.ts --replace "turn.subject, turn.trailers, this.commitBounds()" "turn.subject, [], this.commitBounds()" --tests "node scripts/test-in-electron.mjs test/daemon-word.test.ts test/daemon-work-items.test.ts test/chain-start.test.ts test/daemon-gate.test.ts --bail=1"` in a clone at `5b49d2d4`: SURVIVED; read `git show origin/release/v0.6.0:apps/desktop/test/daemon-word.test.ts` line 133, and `git grep -n "IADD-Routing: 1795388700" -- apps/desktop/test`
```

Why it matters: the commit of a renamed branch's `routing.md` carries the trailer `IADD-Routing: <directory>`. The pull request check reads that trailer (`docs/architecture.md` at the rule opening **A branch that took another work item's commits before its base held them**). A1 promises the daemon "writes, commits and removes the same files" for each input the part's cases gave at `cb37c8fd`. *Scope* item 5 says a case whose fact is partly the daemon's order of effects keeps that part where it stands.

The phase record claims the calls hold the commit's subject and trailer (`trail/phases/phase-1.md`, H1 row "rewrites the `Branch` row of the work"). `work-item-setting.test.ts:183` holds that `routingCommitTurn` returns the trailer. No call holds that `WorkItemsSubject.commitWord` passes `turn.trailers` to `commitPaths`. At the base, `daemon-word.test.ts:133` read the commit with `toEqual({ subject, body: "IADD-Routing: 1795388700-renamed", by, paths })`. The case still sends the rename, makes the commit and reads it with `newest()`. It now asserts `toMatchObject({ by: WHO, paths: [routing] })` (`daemon-word.test.ts:131`). Dropping the two fields saved no run time. It left the trailer the daemon writes pinned by no case of `daemon-word.test.ts`, `daemon-work-items.test.ts`, `chain-start.test.ts` or `daemon-gate.test.ts`, which are the files outside the layer `app` whose own cases send a `renameWorkItem`. The mutant ran over those four files alone, so this is a sample and no claim about the whole suite. The `git grep` printed no other test file that asserts this commit's trailer. The subject stays pinned by `chain-start.test.ts:430`.

The fix puts the subject and the trailer back into the case's read of the commit. It also removes the comment that says they are left to the call. The phase-1 H1 row's grounds for this case say "The calls hold the commit's path, its subject and its trailer". That is a record no later step acts on, so the fix does not owe a change to it.

```ts
    // The commit's subject and its trailer are decided by `work-item-setting.ts#routingCommitTurn`; this case reads that the daemon's commit carries them.
    expect(newest(a.worktree)).toEqual({ subject: RENAMED_ROUTING_SUBJECT, body: "IADD-Routing: 1795388700-renamed", by: WHO, paths: [routing] });
```

with `RENAMED_ROUTING_SUBJECT` added to the existing import from `../src/daemon/work-item-setting` (`daemon-word.test.ts:14`, which imports `CHAIN_RUNS_SAYS` there today). Before it is planted, show it red against the mutant above (contract rule 15).

```iadd
verdict: fixed c14a14f0
answer: The rename's case at `daemon-word.test.ts:130-131` reads the routing commit whole again with `toEqual({ subject: RENAMED_ROUTING_SUBJECT, body: "IADD-Routing: 1795388700-renamed", by: WHO, paths: [routing] })`, `RENAMED_ROUTING_SUBJECT` joins the import from `../src/daemon/work-item-setting`, and the comment that left the subject and the trailer to the call says the case reads that the daemon's commit carries them; the paste-ready fix was applied as written, read against *Scope* item 5 and A1. Seen red before the commit: `agentic mutate src/daemon/daemon-work-items.ts --cwd=<apps/desktop> --timeout=900 --tests="node scripts/test-in-electron.mjs test/daemon-word.test.ts --bail=1" --replace "turn.subject, turn.trailers, this.commitBounds()" "turn.subject, [], this.commitBounds()"` gave `red`, the case failing at its `toEqual` on the missing `"body": "IADD-Routing: 1795388700-renamed"`; no mutant of the fix survived. The finding's `git grep -n "IADD-Routing: 1795388700" -- apps/desktop/test` run again after the fix prints `daemon-word.test.ts:131`, this commit's read; `work-item-setting.test.ts:183`, the call of `routingCommitTurn`; and lines of `chain-command-comments.test.ts`, `chain-command-stages.test.ts`, `chain-standing.test.ts` and `chain-start.test.ts`, which read the trailers of other commits of the chain and stand. At HEAD `trail/phases/phase-1.md`'s H1 row "rewrites the `Branch` row of the work" says what stays is "the row's write, the commit of that file alone under the person's identity, and the reads by the new name after"; that was true at `9d886e93`, its Status cell's commit, and stays as it reads, while HEAD's case also reads the commit's subject and its trailer. `frame/design.md` G5's row of the same case, which says the subject and the trailer are calls, likewise holds less than HEAD's case reads; H1 stands over G5, so no fold is owed. Runs at `7419c66d`: `node scripts/test-in-electron.mjs test/citations.test.ts test/daemon-word.test.ts test/daemon-work-items.test.ts test/file-sizes.test.ts`, the files `tests-reading.mjs` lists for the pass's paths, 4 files and 62 tests passed; `OWLERY_TEST_SLOW=1` over `daemon-word.test.ts`, 20 tests passed; `pnpm run typecheck` and `node apps/desktop/scripts/citations.mjs` exited 0 (executed).
```

### 2. A rename of the name alone can make a branch the person picked Owlery's own, and no case fails

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/daemon-work-items.test.ts:262-276`, `apps/desktop/src/daemon/daemon-work-items.ts:296`
evidence: executed `agentic mutate src/daemon/daemon-work-items.ts --replace "{ title, branch, ownsBranch });" "{ title, branch, ownsBranch: true });" --tests "node scripts/test-in-electron.mjs test/daemon-word.test.ts test/daemon-work-items.test.ts test/chain-start.test.ts test/daemon-gate.test.ts --bail=1"` in a clone at `5b49d2d4`: SURVIVED; read `git show origin/release/v0.6.0:apps/desktop/test/daemon-work-items.test.ts` lines 308-313, and `apps/desktop/src/daemon/daemon-work-items.ts:54-55`
```

Why it matters: `removedBranch` (`daemon-work-items.ts:54-55`) gives a delete the branch to remove where `ownsBranch` is true. A rename of the name alone of a work item on a branch the person picked has to keep that branch and keep `ownsBranch` false. Otherwise a later delete removes the person's branch. The store's write at `daemon-work-items.ts:296` is the daemon's effect, and no function of `work-item-setting.ts` decides it: `renameTaken` returns the work item, the trimmed title and no plan, and the subject writes `branch` and `ownsBranch` as it read them.

At the base, the case "answers a `planRename` and a rename of the branch of a work item on a branch Owlery did not make" renamed the name alone and read `toMatchObject({ branch: "picked", ownsBranch: false })` from the lists (`daemon-work-items.test.ts:313` at the base). Phase 1 sorted the case `cut`. The H1 grounds name calls that hold the plan with `owned` false, the blocked plan's refusal, and "that a rename of the name alone asks for no plan and reads no chain". None of those calls holds what the store keeps after the rename. *Scope* item 5 keeps a cut case's part that is the daemon's effect where it stands, and this part was dropped instead. With the write changed to always store `ownsBranch: true`, no case of the four files fails. The mutant ran over those four files alone, so this is a sample. A `git grep -n "ownsBranch: false" -- apps/desktop/test` printed no other daemon case that renames a work item on a branch Owlery did not make.

The fix puts the rename of the name alone back into the case that stays, after the `planRename`, and names it in the title.

```ts
  it("answers a `planRename` of a work item on a branch Owlery did not make with the reason, renames nothing, and keeps the branch as the person's at a rename of its name alone", async () => {
    // ... the lines of the case as they stand, through the `planRename`'s answer ...
    c.send({ type: "renameWorkItem", requestId: 3, id: 1, title: "Second name", branch: false });
    await c.message("done", (m) => m.requestId === 3);
    expect((await c.message("inbox", (m) => m.workItems[0]?.title === "Second name")).workItems[0]).toMatchObject({ branch: "picked", ownsBranch: false });
    expect(git(made.repo, "for-each-ref", "--format=%(refname:short)", "refs/heads").trim().split("\n")).toEqual(["main", "picked"]);
  });
```

Before it is planted, show it red against the mutant above.

```iadd
verdict: fixed 7419c66d
answer: The case that stays of "answers a `planRename` and a rename of" sends, after the `planRename`'s answer, a rename of the name alone and reads from the lists that the store keeps `branch: "picked"` and `ownsBranch: false`, before its read that no branch moved, under the title "answers a `planRename` of a work item on a branch Owlery did not make with the reason, renames nothing, and keeps the branch as the person's at a rename of its name alone"; the paste-ready fix was applied as written, with the case's `requestId: 3` as at the base. Seen red before the commit: `agentic mutate src/daemon/daemon-work-items.ts --cwd=<apps/desktop> --timeout=900 --tests="node scripts/test-in-electron.mjs test/daemon-work-items.test.ts --bail=1" --replace "{ title, branch, ownsBranch });" "{ title, branch, ownsBranch: true });"` gave `red`, the case failing at its `toMatchObject` with `"ownsBranch": true` where `false` was expected; no mutant of the fix survived. The fix went to a path the finding's `location:` does not name, the phase 1 record: its H1 row for the case said what stays is `planRename`'s answer alone and dropped the rename of the name alone, which was false of its own commit `9d886e93`, since no call holds the store's write; the row now says that rename stays with the store's `branch` and `ownsBranch` after it, why, and the new title. `frame/design.md` G5's row of the case says the name alone taken where the branch is refused is a call and only the `planRename` answer stays; HEAD's case keeps the rename of the name alone for the store's write, and H1 stands over G5, so no fold is owed. A `git grep -n "ownsBranch: false" -- apps/desktop/test` run again after the fix prints `daemon-work-items.test.ts:277`, this read, and no other daemon case that renames a work item on a branch Owlery did not make. Runs at `7419c66d`: the four listed files passed, 62 tests; `OWLERY_TEST_SLOW=1` over `daemon-work-items.test.ts`, 18 tests passed; `pnpm run typecheck` and `node apps/desktop/scripts/citations.mjs` exited 0 (executed). The changelog states nothing these test fixes change, so `changelog.md` is unchanged.
location: `apps/desktop/test/daemon-work-items.test.ts:262-279`, `agentory/threads/1796737160-the-daemons-decisions-on-a-work-items-rename-delete-archive-and-adoption-are-tested-through-a-running-daemon/trail/phases/phase-1.md:31`
```

## Confirmations

What holds, the order of effects, read arm by arm against the base: `WorkItemsSubject.setWorkItem`, `planRename`, `renameWorkItem`, `deleteWorkItem`, `runningTold`, `deleteOne` and `commitWord` (`daemon-work-items.ts:235-305`, `:327-345`, `:374-379`, `:446-452`, `:640-652`) take each read, write, end of a session, removal, commit and message in the base's place and under the base's condition. The work item and then the chain are read before the first await of git. The routing commit reads the chain, then the sessions, then the branch, at its turn. The two loss reads stay around `endSessions`. `ArchiveSubject.archiveWorkItem`, `removing`, `restoreWorkItem` and `restoreRemoved` (`daemon-archive.ts:216-248`, `:262-287`, `:309-387`) keep the base's refusal order: the sessions, `chain`, `removeFolder`, the work item, the delete, done when archived or under way, then the chain. `heldOf`'s guard on a non-number id is the same as `archiveTaken`'s. The two plan reads stay around `endSessions` and `turns.written`. `cols ?? 80` is the base's `typeof cols === "number" ? cols : 80` once `restoreTaken` has refused any other type. `AdoptionsSubject.planned` and `commit` (`daemon-adoptions.ts:208-230`, `:251-330`) keep git's status asked only where the listing refuses nothing and the plan writes a path, the stamp's and the block's checks before the first write, the link check just before each path's write, and the rollback's skip through the same check (read).

What holds, the mutual import: `archive-delete.ts` imports `isRunning` from `daemon-work-items.ts`, and `daemon-work-items.ts` imports three functions of `archive-delete.ts`. Each module uses the other's names only inside function bodies (read). The daemon's bundle, built by esbuild with `build.mjs`'s format into the round's scratch folder, places `archive-delete.ts` (bundle line 18981) before `isRunning`'s definition (line 19050). It calls `isRunning` only inside `deleteTaken`, `archiveTaken` and `RepositoriesSubject`'s removal (lines 18985, 19008, 20063). So no statement that runs at load reads the other module, and the import changes nothing the daemon does at load (executed, see *Probes*).

What holds, `## Rule changes`: `agentic settle --draft --released-at HEAD`, run in a scratch clone at `5b49d2d4`, placed 106 of 106 operations of every design under `agentory/threads/`. The `check:` lines of `docs/product.md` *Foundation* and *What we deliberately don't do*, and of their `.ko.md` editions, end with #1020's files and then `work-item-setting.test.ts` and `archive-delete.test.ts`. So this work item's four operations apply after #1020's. #1072, which the merge brought in, has no design and adds no operation (executed).

What holds, the cases that left a daemon file: each removed assertion of a refusal is held by a call of the new functions in `work-item-setting.test.ts`, `archive-delete.test.ts` or `adoption.test.ts`, or by a function with cases already (G4). `planOf`'s refusals of a link the checkout's commit holds are at `adoption.test.ts:94-114`. Each stage keeps one refused arm end to end through the daemon, as `docs/testing.md` *A case that only reads an input is a call* asks. Findings 1 and 2 are the two removed assertions of an effect that no call holds (read; each diff of the six daemon files against the base).

What holds, *Scope* item 5's cases: each named case stands under its title in its file (executed: a `grep -F` of each title over `apps/desktop/test`). None of their bodies is in the diff (read).

What matched: *Scope* items 1 to 3 place each subject's decisions in `work-item-setting.ts`, `archive-delete.ts` and `adoption.ts`, and the diff put them there. The subjects keep the calls, which are wiring. *Scope* item 6's names keep their place, name and signature, and `daemon.ts` changes by no line (read). No citation of a moved unit (`daemon-archive.ts#ARCHIVE_CHANGED`, `#CHAIN_RUNS`, `#RESTORE_CHANGED`, `#isRemoval`, `daemon-adoptions.ts#named`) stands outside `agentory/threads/` (executed: `git grep`).

What matched, the wiring mutants the phases record as surviving, which #1074 gathers: each is a place where the subject hands a decision to its function. Its daemon case was moved or cut to a call, as the frame's G5 sorted it and as the policy above asks. The phase records say so: `trail/phases/phase-2.md` *Seen red and mutation*, the line opening "Three survivors are arms whose daemon cases this phase moved or cut", and `trail/phases/phase-3.md`, the line opening "These three are arms". This round raises no finding on them. #1074's opening sentence says that "in each one, the base had no case for that place either". For these wiring survivors that sentence does not hold, because the cut cases held them at the base: for example, `daemon-work-items-archive-panes.test.ts` sent the four delete messages whose fields are not the protocol's. #1074 is an issue and not a record of this branch, so the orchestrator can correct it there.

A gap of a case that holds no fact the frame states: none found.

The file-size notice, `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0`, named no file. So no file of the change grew past the guide of 800 lines, and there is no file to judge for one subject (executed).

## Not judged

| What | Location | Who answers |
|---|---|---|
| The 44 built-app files the listing names for the changed paths, the whole suite, the lint and the typecheck at HEAD; the suite stands `unverified` | `gaps.md` *Not verified* | the orchestrator, at its runs on the real path and then its broad run, as the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them; the inspector after them |
| Whether a case of the base pinned the archiving read (`ArchiveSubject.archiveWorkItem`'s `archiving` handed to `archiveTaken`), which phase 2 did not run at the base | `apps/desktop/src/daemon/daemon-archive.ts:219` | the orchestrator, for #1074's record |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/work-item-setting.test.ts test/archive-delete.test.ts test/adoption.test.ts test/daemon-work-items.test.ts test/daemon-word.test.ts test/daemon-work-items-archive.test.ts test/daemon-work-items-archive-panes.test.ts test/daemon-archive-panes.test.ts test/daemon-archive.test.ts test/daemon-adoptions.test.ts test/citations.test.ts test/file-sizes.test.ts`, in `apps/desktop` of a clone at `5b49d2d4` with the worktree's installed dependencies linked in | exit 0: 12 files and 167 tests passed; the three logic files ran under the guard of `logic` |
| The two `agentic mutate` runs of findings 1 and 2, as one batch over `daemon-word.test.ts`, `daemon-work-items.test.ts`, `chain-start.test.ts` and `daemon-gate.test.ts`, with `--bail=1` and `--timeout 1500`, in a second such clone | `2 mutants, 0 red, 2 SURVIVED`; the baseline passed; the file was restored |
| `esbuild src/daemon/main.ts --bundle --platform=node --format=cjs --external:node-pty --external:electron --outfile=<scratch>/daemon-bundle.js` | exit 0, no warning; the module order and the calls of `isRunning` are as *Confirmations* gives them |
| `agentic settle --draft --released-at HEAD`, in a scratch clone at `5b49d2d4` | "placed 106 of 106 operations in docs/"; the clone's documents were then restored |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0`, in the worktree | exit 0; it named no file |
