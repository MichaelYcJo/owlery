# Review round 1: 1796642116-the-daemon-pty-cases-move-to-the-lightest-layer-that-shows-them

```iadd
target: 7f207af5 against origin/release/v0.5.0
```

The round reads the whole branch against `origin/release/v0.5.0` at `c4d0adea`: phase 1 (`7b237d2b`), phase 2 (`fba033d4`), their records, the fold that moved phases 3 and 4 to #1020 (`795601f9`), the retargeted `## Rule changes` (`cde19194`) and the answer to Q2 (`7f207af5`). No earlier round exists, so no fact is carried and every verdict below is this round's. The repository declares no `agentory/parity.json`.

## Findings

### 1. A daemon that gives the framer the worktree in place of its frame folder passes every case

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/daemon-role-sessions-grants.test.ts:67-84`, `apps/desktop/test/role-grants.test.ts:227-334`, `apps/desktop/src/daemon/daemon-role-sessions.ts:298-301`
evidence: executed `node scripts/test-in-electron.mjs test/daemon-role-sessions-grants.test.ts test/role-grants.test.ts test/daemon-role-sessions.test.ts test/chain-frame.test.ts test/role-session.test.ts` in `apps/desktop` with `writableOf` patched to return the work item's directory, at `7f207af5` and with the grants file at `795601f9`; read `apps/desktop/src/daemon/daemon-role-sessions.ts:267`, `apps/desktop/src/daemon/daemon-role-sessions.ts:404`, `agentory/threads/1796642116-the-daemon-pty-cases-move-to-the-lightest-layer-that-shows-them/trail/phases/phase-1.md:18`, `agentory/threads/1796642116-the-daemon-pty-cases-move-to-the-lightest-layer-that-shows-them/frame/design.md:1322`
```

Why it matters: R7 (`frame/design.md:1322`) promises that a case moved to a call fails when the line of the unit that decides its fact changes. The framer's fact is that its writes land in the `frame/` folder of its work item's directory alone. Two units decide it. `role-grants.ts#verdictOn` judges a path against a folder it is given. `daemon-role-sessions.ts#writableOf` (`:298-301`) picks that folder from the role's grant, and the session carries it into `verdictOn` at `:404`.

Phase 1 claims (`trail/phases/phase-1.md:18`) that the build-stage case keeps the grants end to end, and that the eight other rows stand in `role-grants.test.ts` as calls of `verdictOn`. The framer cases there (`role-grants.test.ts:227-334`) pass the frame folder to `verdictOn` by hand. The one framer case left in `daemon-role-sessions-grants.test.ts:76` starts no session. So no kept case reads the folder the daemon itself gives a framer session.

The probe patched `writableOf` to return the work item's directory instead of its `frame/` folder. At `7f207af5`, all five files passed, and a framer session could then write its own `routing.md`. With the grants file as it stood at `795601f9`, the same patch turned three framer cases red. The phase's own grounds say a kept arm is needed where only the daemon shows the answer (`trail/phases/phase-1.md:18`). That holds for the framer's arm as much as for the crafter's, because the framer's folder is computed in the daemon and nowhere else.

The fix keeps one framer case end to end beside the build-stage case. Its rows stay few, because the light file holds each value. It needs `withFramedWorkItem` and `RoleAdapter` back in the file's imports, and the fix shows it red against the `writableOf` patch above.

```ts
    describe("of a framer, whose file tools write in the frame/ folder of the work item's directory alone (scenario 3 of #52)", () => {
      const FRAMER = { role: "framer", stage: "frame" } as const;
      const NAME = FRAMED;
      /** A daemon whose one work item has its directory (`withFramedWorkItem`), and no `frame/` folder yet. */
      async function framed(adapter: RoleAdapter) {
        const held = await withFramedWorkItem({ roleAdapter: adapter });
        return { ...held, worktree: held.workItem.worktree, frame: join(held.directory, "frame") };
      }
      const OUTSIDE_FRAME = (frame: string, path: string) => `Owlery lets the framer write only inside the frame/ folder of the work item's directory, ${frame}, and ${path} is outside it. Do not work around it: say in your report which step needed the write.`;

      it("answers a framer session's writes by the folder the daemon gives it: one inside the frame/ folder is allowed, and the work item's routing beside it is refused under the rule outside-frame", async () => {
        const { held, adapter } = asking();
        const { daemon: d, c, workItem, directory, frame } = await framed(adapter);
        const write = (path: string): FakeAsk => ({ tool: "Write", action: "write", path, text: path });
        held.asks = [write(join(frame, "design.md")), write(join(directory, "routing.md"))];
        expect(await answersOf(d, c, workItem.id, FRAMER)).toEqual([
          "allowed: Write",
          `refused: Write: ${OUTSIDE_FRAME(frame, join(directory, "routing.md"))}`,
        ]);
      });

      // The case "starts no framer where the worktree holds no directory ..." stays as it stands.
    });
```

```iadd
verdict: fixed b6456bff
answer: The finding holds: `daemon-role-sessions.ts#writableOf` picks the folder a framer's writes land in, and no kept case read it since phase 1. The case is the record's snippet as it stands, read against the tree: `withFramedWorkItem` and `RoleAdapter` were still imported, and `framed` returns `directory` and `frame`. It asks two writes of a framer session, one in `frame/` and one on the work item's `routing.md`, and holds the answers `allowed: Write` and the `outside-frame` sentence. Shown red through `agentic mutate` over `daemon-role-sessions.ts`, replacing `return directory === null ? null : join(directory, FRAME_FOLDER);` with `return directory;`: the run failed on the case's `toEqual` at `daemon-role-sessions-grants.test.ts:83`, with `allowed: Write` received where the refusal was expected, and the four other cases of the file passed. The file restored from the mutate's held bytes (`git status` clean). The file's header comment now names the framer's folder beside the framer it starts no session of. Mutants of the fix: that one died; the grant test (`grantOf(role).writes !== "frame"` returning the worktree) is held by the build-stage case's refusals of paths outside the worktree and was not run again, which the finding did not ask.
```

### 2. The sorting record gives `daemon` to cases that start a pane

```iadd
severity: should
kind: handover mismatch
location: `agentory/threads/1796642116-the-daemon-pty-cases-move-to-the-lightest-layer-that-shows-them/trail/phases/phase-1.md:177`, `agentory/threads/1796642116-the-daemon-pty-cases-move-to-the-lightest-layer-that-shows-them/frame/design.md:656`, `agentory/threads/1796642116-the-daemon-pty-cases-move-to-the-lightest-layer-that-shows-them/frame/design.md:427`, `agentory/threads/1796642116-the-daemon-pty-cases-move-to-the-lightest-layer-that-shows-them/frame/design.md:248`, `agentory/threads/1796642116-the-daemon-pty-cases-move-to-the-lightest-layer-that-shows-them/trail/phases/phase-2.md:73-81`, `agentory/threads/1796642116-the-daemon-pty-cases-move-to-the-lightest-layer-that-shows-them/gaps.md:15`
evidence: executed a search of every G9 row and phase 1 row whose `Stands in` reads `daemon` against its case's body, for `createWorkItem`, `withWorkItems(`, `daemonWithWorkItem` and a `START` message, over the files of G7 (a sample: the cases it matched were read by their bodies, and the cases it missed were not); read `apps/desktop/test/daemon-panes-agent-state.test.ts:228-239`, `apps/desktop/test/daemon-record-reads.test.ts:317-338`, `apps/desktop/test/daemon-machine-queue.test.ts:130-146`, `apps/desktop/test/daemon-conversations.test.ts:239`, `apps/desktop/src/shared/protocol.ts:60`, `agentory/threads/1796642116-the-daemon-pty-cases-move-to-the-lightest-layer-that-shows-them/frame/design.md:1333`
```

Why it matters: H1 (`frame/design.md:1333`) hands #1020 a sorting record whose `Stands in` value `daemon` means a case that starts a `Daemon` and no pane. #1020 builds that layer, and a pane start fails there (`frame/design.md:1301`). So #1020 moves every case whose row reads `daemon`, and each case below then fails in its new layer:

- `trail/phases/phase-1.md:177` is the row phase 1 amended over G9 for `daemon-panes-agent-state.test.ts`'s case that keeps 2000 characters of a question. The case starts a `claude` pane and reads the pane's session state (`daemon-panes-agent-state.test.ts:232-238`).
- `frame/design.md:656` is the row for `daemon-record-reads.test.ts`'s case that leaves `record-times.json` as it stood. The case creates a work item with a shell pane (`daemon-record-reads.test.ts:329`), because the creation is the fact it asserts, and `createWorkItem` takes a pane kind it cannot leave out (`protocol.ts:60`). Phase 2 rewrote this file and says that the `daemon` rows of its six files start no pane now (`trail/phases/phase-2.md:77`). It names one exception in that file, and not this case. `gaps.md:15` lists five files whose cases still create a pane, and not this case either.
- `frame/design.md:427` is the row for `daemon-machine-queue.test.ts`'s case that starts a session while one place under the cap is free. The case starts a `claude` pane and waits for the agent count it adds (`daemon-machine-queue.test.ts:135-137`).
- `frame/design.md:248` is the row for `daemon-conversations.test.ts`'s refusal case. The case starts a `claude` pane to show that a conversation a live pane runs is refused.

Phase 2's prose already names the first case of `daemon-record-reads.test.ts` as reading `pty` by H1's definition (`trail/phases/phase-2.md:77`), so its row is not part of this finding. Phase 2 also says the rows of other files that create a pane hold `daemon` as "the layer the case needs" (`trail/phases/phase-2.md:78`). That reading is not H1's, and the three cases of other files above read the pane they start.

The fix adds rows to phase 2's sorting record that stand over these four, as phase 2 did for the first case in prose. It also names the `record-times` case in the gaps row.

```markdown
- **Rows amended over G9 and phase 1, by H1's definition.** Each case below starts a pane, so its `Stands in` reads `pty`:

| Case | Sort | Stands in | Unit | Grounds |
|---|---|---|---|---|
| keeps 2000 characters of a question's text, of | after a split | pty | `apps/desktop/src/daemon/daemon-panes.ts#PanesSubject` | Amended over phase 1: it starts a `claude` pane and reads its session's state. |
| leaves `record-times.json` at its start as it stood, | running system | pty | - | Amended over G9: the creation it asserts opens a shell pane, which `createWorkItem` cannot leave out. |
| starts a session while one place under the | running system | pty | - | Amended over G9: it starts a `claude` pane and reads the agent count the pane adds. |
| refuses, with a sentence and nothing started, a | after a split | pty | `apps/desktop/src/daemon/daemon-conversations.ts#ConversationsSubject.bringIn` | Amended over G9: it starts a `claude` pane to show that a conversation a live pane runs is refused. |
```

In `gaps.md:15`, the sentence that lists the files whose cases still create a pane also names `daemon-record-reads.test.ts`'s case that leaves `record-times.json` as it stood, whose creation is its fact.

```iadd
verdict: fixed 6424939a
answer: The finding holds for all four rows. Each case read against the tree: `daemon-panes-agent-state.test.ts:228-239` starts a `claude` pane and reads its session's state, `daemon-record-reads.test.ts:317-332` creates a work item with `kind: "shell"`, `daemon-machine-queue.test.ts:130-137` starts a `claude` pane and waits for the agent count, and `daemon-conversations.test.ts:236-266` starts a pane through `claudePane`. `trail/phases/phase-2.md` H1 now carries a block of four rows over G9 and phase 1, each `pty` by H1's definition, and `gaps.md` `## Not done` names the `record-times` case beside the five files. `frame/design.md` is not edited, as the spawn prompt says. The search of this finding's `evidence:` is a sample, and the pass did not run it again: it rereads the four bodies only, so a row of a case under 1 s in a file neither phase rewrote may still give `daemon` to a case that starts a pane, as the round's `## Not judged` states, for #1020's frame. Statements HEAD contradicts and this pass leaves as they read: `trail/phases/phase-1.md:177` gives `daemon` to the question-text case, and `frame/design.md:656`, `:427` and `:248` to the other three, each over by the amended rows of `trail/phases/phase-2.md` H1; `trail/phases/phase-1.md:18` says the file keeps three more cases beside the build-stage case and that Scope item 3 keeps one arm end to end, and HEAD holds a framer case end to end too, so the file keeps four more cases (finding 1's fix).
```

## Confirmations

What matched: no file under `apps/desktop/src` changed between the base and `7f207af5`, as R9 asks (executed `git diff --stat origin/release/v0.5.0...HEAD -- apps/desktop/src`, empty).

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` named no file. It printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines since the merge base, and exited 0. `node scripts/file-sizes.mjs` exited 0 (executed). No file therefore needs a line on whether it still holds one subject.

What matched: R1 holds for the light files. The 19 files under `// layer: logic` or `// layer: process` that the branch adds or changes ran under their layers and passed 178 cases, among them `role-grants.test.ts`, `daemon-text.test.ts`, `heavy-run-command.test.ts`, `pr-check-records.test.ts`, `pr-check-body-section.test.ts`, `gate.test.ts` and `turn-bounds.test.ts` (executed `node scripts/test-in-electron.mjs` over the 19 files in `apps/desktop`). A search of the sorting records for rows sorted `logic` or `process` whose case stands in a `pty` file found one: `gate.test.ts`'s case that keeps the last characters of a longer output. Its row (`trail/phases/phase-1.md:391`) names both files, and the case stands in both, as a call in `gate.test.ts:63` and end to end in `chain-gate.test.ts:539`.

What matched: the phase 2 files and `daemon-creation.test.ts` pass at `7f207af5`. The seven files ran 120 cases, and all passed (executed `node scripts/test-in-electron.mjs` over `daemon-word-questions`, `daemon-record-reads`, `daemon-word`, `daemon-route-commit`, `daemon-route-work-item`, `daemon-hand-git` and `daemon-creation`).

What matched: the crafters' claim that cases moved without change of text holds. A search found the text of every case of the base's `pr-check`, `pr-check-body`, `heavy-run`, `gate`, `turn-bounds`, `daemon`, `pty`, `pull-request-send` and `daemon-panes-sessions` files, verbatim, in a file of `7b237d2b`. Of `daemon-word.test.ts`, it missed only the four cases `## Removes` names (executed, a script over the base and `7b237d2b`). Their facts stand in `word-tries.test.ts` through `tryDue`, `tryHeld` and `triedAgain` (read).

What matched: phase 2's claim that no case was added, removed or moved and no assertion changed holds for its six files. `parkedByHand` (`daemon-run.ts:502-516`) now sends `readLists` with a request id from a counter of its own, which no other id in the files meets, and waits for its `done`. Phase 2 set the read interval on six cases that set none: three at `commitPollMs: 30`, and three at `commitPollMs: 60_000`, whose cases wait on no interval read (executed `git diff 795601f9 fba033d4 -- apps/desktop/test`, filtered for `commitPollMs`). Each list of titles that a file passes to `storedWorlds` is used by one of its cases, and none is declared twice (executed, a script over the six files).

What matched: R10's grounds name the read a case asks for, and the helper's docstring says that the `readLists` leaves the interval's next read where it stood (`daemon-run.ts:506`). `daemon-reads.ts#scheduleCommitRead` returns where a timer stands, so `readCommitsNow` does not move the next interval read (read). Every remote branch holds either 15 calls of `parkedByHand(` or none (executed `git grep -c` over the remote branches), so no other work item's case waits on the earlier timing.

What matched: the two cases that phase 1 added in receiving files cover a fact their groups did not hold. `inspection-state.test.ts:410` holds that a commit after the round leaves `reviewed` null and keeps the route. `branch-since-base.test.ts:109` holds the bound of 20 listed commits beside the count of all (read). Scope item 2 names both.

What matched: each `from` line of `## Rule changes` reads in `docs/` at `7f207af5`, or in the `## Rule changes` of a design merged before it (executed, a script over the operations). The rows of `gaps.md` changed only in place across the branch, and one row reads `closed` (executed `git log -p` over the file).

What matched: G3, the 3.0 s that G7 gives `daemon-creation.test.ts`, and R10's grounds, which the crafters named as contradicted by the build, are coordinates of the commit the framer read, and the build does not contradict them. Each is dated grounding or an estimate, and the phase records give the measured values beside them (read `frame/design.md`, `trail/phases/phase-2.md`).

What matched: `gaps.md:15` says that Scope item 5 is built in six files alone. The five files it names create work items whose shape before the creation, or the creation itself, is the fact their cases assert. `createWorkItem` takes a pane kind it cannot leave out (`protocol.ts:60`), so those cases cannot start no pane without a source change, which R9 rules out. The round reads the row as disclosed, and finding 2 adds the one case it misses.

Two gaps of tests stand outside the findings. The comment at `daemon-record-reads.test.ts:287` says that the block is read at the archive because no pass reads an archived work item. Under `commitPollMs: 30`, an interval read before the archive likely reads it first, and the case passes either way. The daemon's wiring of the text and head inputs to `tryDue` (`daemon-word.ts:657`) is held by no kept case end to end. The frame's `## Removes` decision gives those facts to `word-tries.test.ts`.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck at `7f207af5` are `unverified`: the round ran the files above alone, and the broad gate is not the round's. | `apps/desktop` | the orchestrator |
| H2's times (123.0 s before, 73.6 s after) and the file times that answer Q2 were not measured again: a timed run of the 48 files is a heavy run that the round does not take. | `agentory/threads/1796642116-the-daemon-pty-cases-move-to-the-lightest-layer-that-shows-them/trail/phases/phase-2.md`, `agentory/threads/1796642116-the-daemon-pty-cases-move-to-the-lightest-layer-that-shows-them/frame/questions.md:13` | the orchestrator |
| The G9 rows of cases under 1 s in files neither phase rewrote were read by the search of finding 2 alone, and not by their bodies. A row the search missed may give `daemon` to a case that starts a pane. | `agentory/threads/1796642116-the-daemon-pty-cases-move-to-the-lightest-layer-that-shows-them/frame/design.md` | the orchestrator, for #1020's frame |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/daemon-role-sessions-grants.test.ts test/role-grants.test.ts test/daemon-role-sessions.test.ts test/chain-frame.test.ts test/role-session.test.ts`, in `apps/desktop`, at `7f207af5` with `daemon-role-sessions.ts#writableOf` patched to return the work item's directory | every case of the five files passed; the patch survives |
| the same command, with `daemon-role-sessions-grants.test.ts` as it stood at `795601f9` and the same patch | three framer cases of that file failed, and every other case passed; the patch and the file were restored after the run |
| the search of finding 2: each row reading `daemon` in G9 and in phase 1's record, against its case's body, over the files of G7 | four rows matched a case that starts a pane and are not amended by a later record; the match in `daemon-record-reads.test.ts`'s first case is amended in phase 2's prose |
