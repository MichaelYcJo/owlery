# Phase 1: 1795922966-a-role-session-frames-the-work

## What this phase found

**The phase was built twice, and what stands is the second build.** It was first built at `5e5a6e46` on a merge of #51's branch (`24e3f6b5`), as `frame/plan.md` *Judgments of the run* had it. Such a merge carries #51's commits and their `IADD-Routing:` trailers, which the pull request check refuses, so the orchestrator had the branch rebuilt after #51's squash merge (`cad8c3c3`). The branch was reset to `78e94d5f`, `release/v0.3.0` was merged again (`937151d2`), and `5e5a6e46` was cherry-picked as `374ae0f7`. The tables where #51's `route` and this work's `frame` meet, `CHAIN_STAGE_KINDS`, `view.ts#STAGES`, `inspection-sheet.ts#STAGE_NAMES` and `chain.ts#stageName`, took the pick with no conflict: `frame` follows `route` in each. The earlier head is kept as the local tag `wt52-before-rebuild`.

**`verdictOn` takes the worktree and the folder a write may land in: `verdictOn(role, request, worktree, writable)`.** `frame/design.md` *Data & interfaces* gives `verdictOn(role, request, writable)`. A relative path must still be read from the worktree, where the session works. Read from the `frame/` folder, the framer's `Write design.md` would be allowed and would land at the top of the worktree. So the rule reads every path from the worktree and asks whether it lands in `writable`. The `daemon.test.ts` case pins it: `design.md` written relative is refused under `outside-frame`. Judged against `frame/design.md` *Scope* item 2, which asks that the framer write "inside the `frame/` folder of the work item's directory and nowhere else".

**The folder need not stand, and a link on its path refuses every write.** The daemon resolves `<worktree>/<directory>/frame` at the session's start (`Daemon#writableOf`), and the folder does not exist until the first write makes it. So the rule reads the folder's place as `realLocation` reads the part of a path that is not there. A `frame` that is a link, such as a committed link to the worktree's sources, would let the file tools write those sources through it. So the rule refuses every write unless the folder's real place is the one its path names below the worktree's real place. A `..` through the folder while it is not there is refused, as it is for every grant, since no reading places it. Judged against `role-grants.ts#insideWorktree`'s own rule, which this phase renamed `insideFolder`, and *Scope* item 2.

**Where the worktree holds no directory whose `routing.md` names the branch, no framer starts.** `startRoleSession` rejects, and `runStage` stops the chain, with `NO_FRAME_FOLDER`, and the adapter is not called. The frame names no such case. Without it the framer would hold no folder to write in. `writableOf` reads the directory only for a grant that writes the frame, so no other stage reads the records root again.

**The rows the stage kind forces stand in this phase, in the words *Scope* item 13 and *Data & interfaces* give them.** `CHAIN_STAGE_KINDS` gaining `frame` is *Scope* item 1, and `view.ts#STAGES` and `inspection-sheet.ts#STAGE_NAMES` are typed over every kind, so they do not compile without a row. Their rows, "Framer, frame" with the note and label "Framing", and "Framer", went in with item 1. So did `stageName("frame", 0)`, "The frame stage", since otherwise a frame stage would be named as a judgment. No stage of the kind runs before phase 2's `runFrame`, so no view draws them yet. Their cases, `docs/design.md`'s row and the screenshots stay phase 2's, as item 13 gives them.

**Other choices of the build.**
- The rules head names the framer's one place in one sentence after "no person is asked" (`claude-roles.ts#FILES_WRITE`). Every other grant's head is unchanged, and `claude-adapter.test.ts` pins the head of each pair.
- The bundle's `README.md` says that the three templates came from AgenticSeal 0.41.0 (tag `v0.41.0`, commit `596c79a`, which `git rev-parse --short=7 'v0.41.0^{commit}'` printed in a clone of AgenticSeal, executed). The form came from 0.38.4's section, and the framer's definition is Owlery's own.
- `templates/records/sdd-plan.md` says "the frame stage's prompt" and "the prompt" where 0.41.0's says "the spawn", since a framer of Owlery's is no spawn.
- The bundle's `skills/implement/SKILL.md` cited the no-change block's home as `skills/settle/rule-changes.md`, which the bundle does not hold, and now cites `docs/forms/the-rule-changes.md`.
- `chain.ts#routingText`'s comment said "the bundle holds no framer and no crafter stage". It now says that a first start and a creation make the directory of a branch the person's own session frames and builds.
- `workflow.test.ts`'s case for a missing stage dropped every stage but two. It now drops `frame` alone and `judgment` alone, so each refusal names its own key.
- The four cases of `daemon.test.ts` that start a session of every pair now take a work item that holds its directory (`withFramedWorkItem`). They pin the framer's scratch folder, its refused places and its prompt's paragraph (`0ce94fe2`).
- The read of the range found two comments that HEAD contradicts, and `55d2406d` corrects both, with no change of code. `Daemon#runStage`'s comment did not say that a framer with no directory starts no stage. `view.ts#STAGES`'s comment said "the orchestrator's two kinds", where #51 gave it a third, `route`.

**Q2 is measured: Claude Code 2.1.332 asked the daemon before each `Write`, the one inside the session's folder among them.** `pnpm run role:refusal:framer` printed seven `can_use_tool` requests: the command, the two `Write`s and the four reads (executed, at `5e5a6e46` and again at `0ce94fe2`). The daemon allowed the design in `frame/` and refused `source.ts` at the top of the worktree under `outside-frame`. So *Scope* item 2 holds as written. `frame/questions.md`'s row is the orchestrator's to close.

**Seen red.**
- `workflow.test.ts`: its two changed cases failed before the code (executed).
- The plan's own red: the grant's `frame` check was removed with `Edit`, by having `verdictOn` ask about the worktree in place of `writable`. `pnpm run role:refusal:framer` then failed at `role-session.test.ts:468`, the assertion that the source file was refused under `outside-frame` (executed). The check was put back with `Edit`.
- `agentic mutate`, each run once at `5e5a6e46`, every mutant red (executed):
  - `role-grants.ts`: the check against `writable`, and the check of a link on the folder's path. Two mutants against `daemon.test.ts -t 'of a framer'`.
  - `daemon.ts#writableOf`: the worktree in place of null, and the directory in place of its `frame/`. Two mutants, same cases.
  - `claude-roles.ts#FILES_WRITE`'s sentence emptied, against the head's case of `claude-adapter.test.ts`, which failed on the framer's line at `:729`.
  - `workflow.ts#WORKFLOW_PAIRS` without the framer, against `workflow.test.ts`.
  - The form's `file: docs/architecture.md` written `architecture.md`, against `pr-check.test.ts -t 'role bundle'`, which failed on the parser's refusal of that `file`.
  - The README's "and no framer, since the command hands no frame stage", and two sentences of `agents/framer.md`, against `role-bundle.test.ts -t 'framer'`.

**The phase boundary, at `0ce94fe2`, each command alone from `apps/desktop` (executed):**
- `node scripts/test-in-electron.mjs test/workflow.test.ts test/fake-adapter.test.ts test/claude-adapter.test.ts`: 141 passed.
- `node scripts/test-in-electron.mjs test/daemon.test.ts`: 174 passed. At `374ae0f7` alone it failed four, the cases `0ce94fe2` changed.
- `node scripts/test-in-electron.mjs test/pr-check.test.ts`: 31 passed.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle.test.ts`: 30 passed.
- `pnpm run role:refusal:framer` and `pnpm run role:refusal:crafter`: each 1 passed, 1 skipped.

The phase also changed `view.ts`, `inspection-sheet.ts` and `chain.ts`, whose files the *Verified by* cell does not name. They ran under the same runner: `node scripts/test-in-electron.mjs test/view.test.ts test/inspection-sheet.test.ts test/ledger.test.ts` (layer `logic`), 681 passed, and `node scripts/test-in-electron.mjs test/chain.test.ts` alone (layer `pty`), 122 passed (executed).

**The keep search does not print nothing: it prints 14 lines, none of them a kind `frame/design.md` *Kept lines* names.** The command of phase 1's *Verified by* exits 1 at `0ce94fe2` (executed). The lines came with `release/v0.3.0`'s merges, and are of three kinds:
- Records of other work items, each dated to its own frame, phase or round: one line of #372's `frame/design.md`, ten of #222's directory (`1795920321-fix-222-the-approval-line-draws-the-route`), and one of #51's `trail/rounds/round-6.md`.
- `docs/design.md` *Components and their states*, row *The approval line*: "No route holds the framer's place, since the role bundle holds no framer." The bundle holds the framer from this phase on, so the clause after "since" is false at HEAD. *Scope* item 13 rewrites the same row in phase 2, and names only the note "Framing".
- `docs/design.md` *A pull request that changes the window carries its screenshots*: "on the whole Owl Chain, which holds no framer's place". It holds at HEAD.
These are new kinds, so this phase wrote none of them into `frame/keep-1.txt`. They are the framer's to fold, with the kind of each line and which phase changes the second kind.

**Frame lines HEAD contradicts, which this phase does not write:**
- `frame/design.md` *Data & interfaces*, the line of `role-grants.ts`: `verdictOn(role, request, writable: string)`. HEAD has `verdictOn(role, request, worktree, writable)`, for the reason above.
- `frame/plan.md` *Phases*, phase 1's *Verified by*: the keep search "prints nothing". At HEAD it prints the 14 lines above.
- `frame/plan.md` *Judgments of the run*, the newest row: "The build starts before #51 merges, on #51's branch at its head". The branch no longer holds #51's branch. It holds #51's squash merge through `release/v0.3.0`.
- `frame/design.md` *Scope* item 13 and `## Rule changes`: neither names the sentence of `docs/design.md`'s row *The approval line* above, nor its Korean edition's.

**What phase 2 needs.**
- `workflow.ts#SKELETON`'s comment still names the order without the frame, as `stepOwed` still runs it. Phase 2's step `frame` makes it false.
- The bundle `README.md`'s first paragraph says that the Owl Chain "runs review rounds, a broad gate and an inspection". Phase 2 makes the frame a step of it.
- `runStage` resolves the framer's folder from the worktree and the work item's branch (`writableOf`). `runFrame` can call it as it stands, with the directory `whyNoChain` found for the same branch.
- `view.ts#ROUTE_PLACES`, which #222 added, holds no framer's place on any route. A frame stage marks the framer's place through `STAGES.frame`, so its place stands while the stage runs or failed, as for every place out of the route.
