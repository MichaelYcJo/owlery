# Review round 5: 1795920314-an-owl-chain-pane-asks-the-route

```iadd
target: 8f50c2e1, fixes e3700419..8f50c2e1
```

This round verifies round 4's fix pass and reads the merge of the base that took #51. The range `e3700419..8f50c2e1` holds one merge, `1f0b1117`, of `release/v0.3.0` after #51's squash merge (PR #449, `cad8c3c3`). The branch's own commits in it are `70cb2eab` (round 4's record), `b05f396c` (round 4's fixes in `gaps.md` and `frame/plan.md`), `f15aad64` (round 4's close blocks), `78e0b16d` (the gate record and `pr.md`), `c0e10a0b` (the changelog and the closing memo name `choose-route`) and `8f50c2e1` (the fold of the frame to the rename) (executed: `git log --oneline origin/release/v0.3.0..HEAD`). The resolution was read with `git show --remerge-diff --format= 1f0b1117`. It prints 17 files. Ten carry a conflict: the bundle's `skills/inspection/SKILL.md`, `chain-command.ts`, `chain.ts`, `daemon.ts`, `inspection-state.ts`, `view.ts`, `protocol.ts`, `test/chain.test.ts`, and `docs/architecture.md` with its Korean edition. The other seven are edits the merge made beyond git's own merge: `frame/keep-1.txt`, `pane-chain.ts`, `turn-socket.ts`, and the tests `chain-command.test.ts`, `pane-chain.test.ts`, `role-bundle.test.ts` and `view.test.ts` (executed). The rename of this work's subcommand from `route` to `choose-route` stands in the merge commit itself, and no commit of the branch's own makes it. `frame/plan.md:74` names the merge as where the rename was made. The rename was owed there, since both sides add a subcommand `route` and a function `route` to `SUBCOMMANDS` and `RUNS`, and no resolution keeps both under one name. What the merge brought in from the base was reviewed at #51's pull request, and this round reviews none of it. It holds this work's diff and records against the merged tree.

The records step 3 names were read whole at the target: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `frame/keep-1.txt`, `gaps.md`, `changelog.md`, `pr.md`, `trail/gate.md`, the three phase records, and rounds 1 to 4 for their coordinates. `Commit and pull request language` is English, so no `pr.<lang>.md` is owed. No `agentory/parity.json` stands.

Carried from round 4, and opened again at their new lines rather than searched for: `Daemon#routeKept` (`daemon.ts:3500`), `#routeAsked` (`daemon.ts:3482`), `RepositoryStore#answerRoute` (`repositories.ts:432`), `Daemon#owesMerge` (`daemon.ts:5135`), `approvalPlaces` and `approvalRoute` (`view.ts:792`, `:809`), `createWorkItem`'s refusal of an issue with the direct route (`daemon.ts:1191`), and `main.ts:106`. Every verdict below was reached again at the target.

The round ran in the branch's worktree that the spawn prompt names. It wrote one probe file there, ran it once and removed it, and changed nothing else there but this record (executed: `git status --short` printed nothing before this record). The unit suite as a whole, the built-app suite, the typecheck of the whole project and the broad gate are `unverified`, and the orchestrator answers them at the broad run. `trail/gate.md` records the run at `f15aad64`, which precedes `1f0b1117`, so the broad run is owed again at the head. Each finding below changes a file of this work's. Findings 2 and 4 change the work item's records alone, and findings 1 and 3 change the code or its tests.

## Findings

### 1. `choose-route` prints `whole` for a routing whose route the person left to the orchestrator and nobody judged, where #51's `routeAt` sends `left`

```iadd
severity: should
location: `apps/desktop/src/daemon/chain-command.ts:445-454`, `apps/desktop/test/chain-command.test.ts:732-742`, `agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame/design.md:132`
evidence: executed a probe, `node scripts/test-in-electron.mjs test/test_tmp_left_routing.test.ts` (*Probes*); executed `git grep -n -F 'from: "routing"' -- apps/desktop/src apps/desktop/test agentory/threads/1795920314-an-owl-chain-pane-asks-the-route`; read `apps/desktop/src/daemon/chain-command.ts:446-454`, `apps/desktop/src/daemon/inspection-state.ts:116-121`, `apps/desktop/src/daemon/decision-record.ts:109-110`, `apps/desktop/src/daemon/chain.ts:870`, `apps/desktop/src/daemon/chain.ts:889-894`
```

Why it matters: one subcommand gives two answers for one work item. Before `start`, a pane whose person left the route to the orchestrator gets `{"route":"left",…,"from":"pane"}` from `choose-route`. After `start`, the same pane gets `{"route":"whole",…,"from":"routing"}`, and `choose-route --answer` then refuses with `The work item's route stands: "Whole Owl Chain".` The probe printed both, and the refusal, in one run (*Probes*). The person chose "Leave it to the orchestrator", and the routing's `route` block still holds no judgment. So the session is told the route is the whole Owl Chain, and it may tell the person so. `owed` meanwhile owes the step `route` (the same probe printed `"owed":"route"`).

The grounds of the choice no longer hold. `trail/phases/phase-2.md` item 6 says `route` prints `"whole"` for such a routing "as `routeAt` gives `WorkItem.route` at `39fddaaa`". #51 changed that reader: `routeAt` now sends `{ route, destination, left: rows.left }` where the routing holds a `route` block (`inspection-state.ts:121`), and the probe read `{"route":"whole","destination":"pull-request","left":{"judged":null}}` from it. `routingStands` spreads `routeChoiceOf(rows)` alone (`chain-command.ts:453`), and that function's type leaves `left` out (`chain.ts:890`). The rows hold the whole Owl Chain only "until then" (`chain.ts:870`, `LEFT_SAYS`). Once the judgment rewrites the `Review` row, `routeChoiceOf` gives the route judged, which is right as it stands. The behaviour the session acts on is the same either way: a route stands, it asks nothing, and `owed` drives the step. So this is a `should` and not a `must`.

The search printed `frame/design.md:126` and `:132`, `chain-command.ts:405` and `:453`, and `chain-command.test.ts:741`. Line 126 is the type, which already allows `left`, and line 405 is the interface. No case holds a routing left to the orchestrator under `choose-route`: the case of scenario 3 starts on the inspection alone. This search is a sample under contract rules 12 and 19, since a statement in other words escapes it. `phase-2.md` item 6 is dated to `39fddaaa` and stays.

```ts
/** The route the `routing.md` of the one directory that names the worktree's branch declares, or null where HEAD names no branch, where no directory or more than one names it, and where the routing is no declaration. A route left to the orchestrator whose `route` block holds no judgment yet stands as `left`, as `inspection-state.ts#routeAt` sends `left` for it; once it is judged, it stands as the route judged. */
async function routingStands(worktree: string): Promise<Stands | null> {
  const branch = await gitSays(worktree, ["symbolic-ref", "--quiet", "--short", "HEAD"]);
  if (branch === null || branch === "") return null;
  const directories = workItemDirectories(worktree, branch);
  const [directory] = directories;
  if (directory === undefined || directories.length > 1) return null;
  const rows = routeRows(repositoryFileText(join(directory, ROUTING_FILE)) ?? "");
  if (rows === null) return null;
  const { route, destination } = routeChoiceOf(rows);
  return { route: rows.left !== null && rows.left.judged === null ? "left" : route, destination, from: "routing" };
}
```

In `apps/desktop/test/chain-command.test.ts`, at the end of the case of scenario 3, before its closing `});`:

```ts
    const left = await commandOn(cleanups, { world: greetWork });
    const leftRoute = '{"route":"left","destination":"pull-request","answered":"2026-11-29","in":"pane"}';
    await left.said(["start"], { OWLERY_ROUTE: leftRoute });
    // A routing whose `route` block holds no judgment yet stands as the route the person left, as `routeAt` sends `left` for it.
    expect(await left.said(["choose-route"], { OWLERY_ROUTE: leftRoute })).toEqual({ step: "choose-route", stands: { route: "left", destination: "pull-request", from: "routing" } });
    expect(await left.run(["choose-route", "--answer", "Inspection only"], { OWLERY_ROUTE: leftRoute })).toEqual({ code: 1, out: "", err: 'The work item\'s route stands: "Leave it to the orchestrator". A later change is an edit of its routing.md, which the next step owed follows.\n' });
```

In `frame/design.md:132`, the first sentence becomes: "A routing that names the branch gives `from: "routing"`, read through `decision-record.ts#routeRows`, and holds over the rest; where its `route` block leaves the route to the orchestrator and holds no judgment yet, the route is `left`."

The fix pass shows the case red against the code at the target before it commits the fix, as contract rule 15 asks. There its first new `expect` fails on `"whole"`, which the probe printed.

```iadd
verdict: fixed 6329ee30
answer: `routingStands` now gives `left` where the routing's `route` block leaves the route to the orchestrator and holds no judgment, and the route judged once it does, as the paste-ready fix gives it, with its docstring. The case of scenario 3 in `chain-command.test.ts` gains the paste-ready lines. They failed against the code at `725c7cd4`, the target's code, on `"route": "whole"` against `"route": "left"` (executed: `node scripts/test-in-electron.mjs test/chain-command.test.ts -t "prints the route that stands and asks nothing"`, exit 1, `1 failed | 41 skipped (42)`), and pass at `6329ee30`. `agentic mutate src/daemon/chain-command.ts` over two breaks first printed `2 mutants, 1 red, 1 SURVIVED`: a reading of `left` that ignored the judgment survived. So `4db656a6` adds to the case the routing judged through #51's `route <answer-file>`, which `choose-route` then prints as `inspection`, and the same run printed `2 mutants, 2 red, 0 SURVIVED, 0 with no verdict` (executed). The frame's sentence is the orchestrator's: `frame/design.md:132`'s first sentence, which the finding's paste-ready text rewrites to say that a routing whose `route` block leaves the route to the orchestrator and holds no judgment yet gives `left`. The evidence's search, `git grep -n -F 'from: "routing"' -- apps/desktop/src apps/desktop/test agentory/threads/1795920314-an-owl-chain-pane-asks-the-route`, run again after the fix, prints `chain-command.ts:405` and `:455`, `chain-command.test.ts:741`, `:746` and `:751`, `frame/design.md:126` and `:132`, and lines of this record. `:132` is the sentence the orchestrator folds, and the others hold. Runs at `880f6b12`, from `apps/desktop` with the worktree's own Electron, which now holds `path.txt` (executed): `test/chain-command.test.ts` alone, `Tests  42 passed (42)`; `OWLERY_BACKGROUND=1 … test/role-bundle.test.ts` alone, `Tests  28 passed (28)`. The typecheck of `chain-command.ts` and its test with their imports exited 0.
```

### 2. `frame/design.md` says a pane's route left to the orchestrator runs as the whole Owl Chain and keeps #372's sentence, which #51 replaced

```iadd
severity: should
location: `agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame/design.md:40`, `agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame/design.md:161`
evidence: executed `git grep -n -F "keeps #372's sentence" -- agentory/threads/1795920314-an-owl-chain-pane-asks-the-route`; executed `git grep -n -F 'As the whole Owl Chain, with' -- agentory/threads/1795920314-an-owl-chain-pane-asks-the-route`; executed `git show cad8c3c3^:apps/desktop/src/daemon/chain.ts`; read `apps/desktop/src/daemon/chain.ts:842`, `apps/desktop/test/chain-command.test.ts:838`, `docs/architecture.md:325`
```

Why it matters: these are the frame's statements of what the work does, so they are read against the target and not against the framer's commit. The inspector reads them against the code.

- `frame/design.md:40` says a route left to the orchestrator runs in a pane "As the whole Owl Chain". In the merged tree, `owed` owes the step `route` before any other step but a park, and the orchestrator's subagent judges the route there. The run then takes the route judged, which may be the inspection alone (`docs/architecture.md:325`). This work's own case now holds it: scenario 7 expects `route` as the first step under "Leave it to the orchestrator" (`chain-command.test.ts:838`). The merge changed that case from `round`.
- `frame/design.md:161` says a route left to the orchestrator "keeps #372's sentence". #372's sentence said "Owlery's code holds no judgment of the route yet (#51), so it wrote the rows of the whole Owl Chain" (line 743 of `chain.ts` at `cad8c3c3^`). The code now writes #51's sentences with this work's pane clause: "The run goes on without stopping for a question.", then the session's sentence and `LEFT_SAYS` (`chain.ts:842`).

The frame's fold `8f50c2e1` changed neither line. Each search printed only the line it names. This search is a sample under contract rules 12 and 19.

Line 40 becomes:

```markdown
| Left to the orchestrator | After `start`, `owed` owes the step `route` before any other step but a park, and the orchestrator's subagent judges the route there (#51). The run then takes the route judged, the whole Owl Chain or the inspection alone. `Automation` is `yes` from the answer on: the bundle's hook refuses a question from the moment the route is kept, before `start` writes the row (*Scope* item 4). The daemon's chain hands a question to its orchestrator agent. |
```

Line 161 becomes:

```markdown
| `routingText`, *Why this way* of a pane's answer | `The person chose the route "<words>" and "<words>" in a Claude Code pane of Owlery, before its first edit. The person's own session plans and builds the work.`, with #372's sentence on `Automation` after it where one was given. A route left to the orchestrator keeps the sentences #51 writes for it (`cad8c3c3`), with "in a Claude Code pane of Owlery" after "left the route to the orchestrator". |
```

```iadd
verdict: fixed 725c7cd4
location: `agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame/design.md:40`, `agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame/design.md:161`
answer: The orchestrator's fold `725c7cd4` rewrote both lines, as its spawn of this pass says. The fix pass changed neither. It read both at HEAD: `design.md:40` now says that after `start` the step `route` is owed and the run takes the route judged, and `:161` says a route left to the orchestrator keeps the sentences #51 writes for it.
```

### 3. The rename leaves `route` as the subcommand's name in a docstring and a case name of `chain-command.test.ts`

```iadd
severity: should
location: `apps/desktop/test/chain-command.test.ts:103`, `apps/desktop/test/chain-command.test.ts:767`
evidence: executed `git grep -n -E '`route`|\broute --answer|`route \[|run\(\["route"|said\(\["route"' -- apps/desktop/src apps/desktop/role-bundle apps/desktop/test docs`; executed `git grep -n -F 'a label `route` did not print' -- apps docs`; executed `git grep -n -F 'options of `route`' -- apps docs`; read `apps/desktop/test/chain-command.test.ts:103-104`, `apps/desktop/test/chain-command.test.ts:767-775`
```

Why it matters: the spawn asks whether the rename is complete across the code, the bundle's skill, `docs/architecture*.md`, the frame and the tests. It is complete in all but two lines of one test file. `answers` at `chain-command.test.ts:104` builds `["choose-route", …]`, and its docstring at `:103` still says "The `--answer` options of `route`". The case at `:767` is named for "a label `route` did not print", and its assertion at `:772` pins "is none of the labels `choose-route` printed". So the name claims a refusal the case does not pin. `skills/core/SKILL.md` *The rule a mechanism is kept against* and contract rule 19 ask a change to remove, in the same commit, what stood on the old fact, a comment among it.

The first search printed 77 lines, and each was read. Apart from the two this finding names, each line names #51's step `route` or its subcommand `route <file>` (such as `SKILL.md:70`, `:99`, `:135` and `chain-command.test.ts:663-683`), the routing's `route` block (such as `decision-record.ts:109` and `docs/iadd.md:71`), the decision kind `route` (`decision-record.test.ts:199`, `settle.test.ts`, `docs/iadd.md:112`), the turn socket's line `route` (`turn-socket.ts:17`, `:170`, `:192`, `chain-command.test.ts:81`), or a field or parameter named `route` (such as `inspection-state.ts:103`, `daemon.ts:2524` and `stage-records.ts:138`). `docs/architecture.md` and its Korean edition name `choose-route` in both paragraphs that named `route` (`git grep -c` printed 2 for each). This search is a sample under contract rules 12 and 19. The phase records and rounds 1 to 4 name `route` at their own commits, and they stay.

```ts
/** The `--answer` options of `choose-route` for the labels a person chose. */
```

At `:767`, the case's name reads "a label `choose-route` did not print" in place of "a label `route` did not print", and nothing else of the name changes.

```iadd
verdict: fixed 6329ee30
answer: `chain-command.test.ts:103`'s docstring now says "The `--answer` options of `choose-route`", and the case name at `:767` says "a label `choose-route` did not print". Nothing else of either line changed. The evidence's first search, run again after the fix over `apps/desktop/test/chain-command.test.ts`, prints `:81`, the turn socket's line `route`; `:663`, `:676` and `:683`, #51's subcommand `route <file>`; `:745`, the routing's `route` block; and `:750`, a call of #51's `route <file>` in the case finding 1 extends. None of them names this work's subcommand.
```

### 4. Round 4's close of finding 2 says the doubled clause of `frame/plan.md:59` was taken out, and it still stands twice

```iadd
severity: should
location: `agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame/plan.md:59`
evidence: executed `git show b05f396c -- agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame/plan.md`; executed `sed -n 59p` of `frame/plan.md` at `b05f396c`, `70cb2eab` and the target, with `grep -o 'so it merges first at no rework' | wc -l`; read `agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/trail/rounds/round-4.md:63-67`
```

Why it matters: the close block of round 4's finding 2 names `frame/plan.md:59` on its `location:` line, and its answer says "The doubled clause of `:59` is taken out." The commit it names, `b05f396c`, changes one line of `plan.md`, line 73 (executed). The clause "so it merges first at no rework" stands twice at line 59 at `70cb2eab`, at `b05f396c` and at the target (executed: 2 each time). Round 4 opened no finding for the doubled clause, since nothing it says is false. The close's claim is false, and the inspector reads the close as a claim about the tree. The row of round 4's finding 2 itself holds (see *Confirmations*), so this finding takes no `reopens:` line. Removing the second copy makes the close's words true.

```markdown
| #222, the approval line draws the route | #222 reads what this work stores: a pane's answer reaches the line only through `WorkItem.route`, so *Scope* item 3 stores every route a pane answers, the direct one among them, in `StoredWorkItem.route`, and *User scenarios* row 4 holds that the inbox sends it with no routing on the branch. Both change `renderer/view.ts`: #222's `approvalRoute` reads `ROUTE_OPTIONS`' labels, which phase 1 moves to `shared/protocol.ts`. | #222 | #222 changes the renderer alone and reads the field whatever writes it, so it merges first at no rework. Its `approvalRoute` stands in `view.ts` and reads `ROUTE_OPTIONS` through the import `view.ts` takes from `shared/protocol.ts` in phase 1. |
```

The fix pass puts this row in place of `frame/plan.md:59` whole.

```iadd
verdict: fixed 725c7cd4
location: `agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame/plan.md:59`
answer: The orchestrator's fold `725c7cd4` replaced `frame/plan.md:59` with the paste-ready row, as its spawn of this pass says, and the fix pass changed nothing there. Read at HEAD: `sed -n 59p` of the file, with `grep -o 'so it merges first at no rework' | wc -l`, prints 1 (executed).
```

## Confirmations

```iadd
confirms: round-4#1
```
What holds: `gaps.md:11` is round 4's paste-ready row word for word: `diff` of that line against `round-4.md:32` printed nothing (executed). The row names `07550058`, the merge the branch holds, and says the runs at `c29706c0` cover its `apps` and `docs`. `07550058` is an ancestor of the target (read: `git log`). The broad gate the row leaves to the orchestrator then ran at `f15aad64` (`trail/gate.md`), which descends from `07550058`.

```iadd
confirms: round-4#2
```
What holds: `frame/plan.md:73` is round 4's paste-ready row word for word: `diff` of that line against `round-4.md:58` printed nothing (executed). It names the old head by the commit `aec7986a` and gives the command that lists its 33 commits. The row names no tag and no record that is off the branch. The close's second claim, about `:59`, does not hold, and finding 4 takes it.

What matched: no commit in `origin/release/v0.3.0..HEAD` carries another work item's trailer. `git rev-list` printed 40 commits for the range, and `git interpret-trailers --parse` over each found `IADD-Routing: 1795920314-an-owl-chain-pane-asks-the-route` on 36 and `IADD-Routing: no work item` on 4, the merges `58a8fd78`, `de16792a`, `07550058` and `1f0b1117`. No commit message names another work item's id (executed). The list is whole, since the loop read every commit `git rev-list` printed. `1f0b1117` carries the rename of this work's subcommand under `no work item`, as every merge of the base carries that trailer. The base's check printed no trailer line (*Probes*).

What matched: #51's route judgment stands through the resolution. `SUBCOMMANDS` holds `owed`, `choose-route`, `start`, `route`, then the rest (`chain-command.ts:89`), and `RUNS` maps `"choose-route"` to `chooseRoute` and `route` to #51's `route` (read). `route <answer-file>` (`chain-command.ts:600-617`), `owed`'s step `route` (`chain-command.ts:389`) and `USAGE`'s line for it are #51's, and the remerge diff touches none of them (executed). `Daemon#judgeRoute` (`daemon.ts:3939`) and its call after a creation from an issue (`daemon.ts:1227`) stand outside the diff against the base (executed: `git diff origin/release/v0.3.0 HEAD -- apps/desktop/src/daemon/daemon.ts`). `routeAt` reads the route through `routeChoiceOf`, whose two expressions are #51's inline ones character for character, and it keeps #51's `left` (`inspection-state.ts:120-121`, read). `chain-judgments.test.ts` and `inspection-state.test.ts` passed (*Probes*). #51's frame says that where a pane's answer is the route left to the orchestrator, `start` writes #51's block through `routingText`. The probe shows `owed` owing `route` after such a `start`.

What matched: this work's `choose-route`, the pane's stored answer, and `ask` under a route left to the orchestrator stand. `chooseRoute` reads a routing, then `OWLERY_ROUTE`, then the daemon (`chain-command.ts:513-543`). `main.ts:106` passes `routeAsked` and `routeKept` to `TurnServer.listen`. `routeKept` stores through `answerRoute` with `in: "pane"`, and `routeAsked` answers with `in` (`daemon.ts:3482-3511`). `ask` refuses under a stored route left to the orchestrator where no directory or more than one names the branch, and where HEAD names none (`chain-command.ts:830-852`) (read). The merge touched `chain-command.ts` only in its imports, its two lists, the rename, and the docstrings that named `route` (executed: the remerge diff). `chain-command.test.ts`, `pane-chain.test.ts`, `view.test.ts`, `repositories.test.ts` and `daemon-work-items.test.ts` passed (*Probes*). The reading of a routing left to the orchestrator is finding 1.

What matched: #50's issue record stands. In `routingText`, `picked` closes *Why this way* in each arm, and the resolution of the left arm keeps it after `LEFT_SAYS` (`chain.ts:842`), as #51's side has it. `answeredBy` gives #50's form line where `in` is not `pane`. `createWorkItem` refuses an issue with the direct route at `daemon.ts:1191`, before `pickedIssue` and `createWorktree` (`daemon.ts:1194-1195`) (read). `chain.test.ts` passed whole (*Probes*).

What matched: #372's delegated merge stands. `owesMerge` (`daemon.ts:5135-5137`) is not in the diff against the base (executed). `routeKept` refuses the merge (`daemon.ts:3505`), and `answerRoute` refuses it too (`repositories.ts:434`) (read). So no pane stores a merge for `owesMerge` to read. The four refusals of `mergeBase` read `DESTINATION_LABELS["pull-request"]` (`daemon.ts:3282-3287`, read).

What matched: #222's places stand. `approvalRoute` reads `ROUTE_OPTIONS` from `shared/protocol.ts` through `view.ts:7`, and `approvalPlaces` reads `WorkItem.route` alone (`view.ts:792-812`, read). The resolution dropped #51's copy of `ROUTE_OPTIONS` from `view.ts` and kept the one in `protocol.ts:285`, with #51's hint for `left` written into it (executed: the remerge diff). `git grep` names no other declaration of `ROUTE_OPTIONS` or `DESTINATION_LABELS` in `apps/desktop/src` (executed). Phase 1's search with `frame/keep-1.txt` printed nothing, and the merge rewrote the line of `left` in `keep-1.txt` to #51's hint (executed). #51's case of the form's hint, `view.test.ts:5410`, passed with `ROUTE_OPTIONS` imported from `shared/protocol` (*Probes*).

What matched: the rename is complete in the code, the bundle's skill, both editions of `docs/architecture.md` and the frame. `SUBCOMMANDS`, `USAGE`, `RUNS`, the step `chooseRoute` prints, its refusals and docstrings, `pane-chain.ts#paneHead`, `#DIRECT_SAYS`, the comment of `turn-socket.ts:16`, the docstring of `Daemon#routeAsked`, the bundle's *The route, before the first edit* and the pane's paragraphs of `docs/architecture.md` with their Korean twins all name `choose-route` (executed: the search of finding 3, and `git grep -c 'choose-route'`). The turn socket's lines `route` and `keep-route` keep their names, as `frame/plan.md:74` says. The fold `8f50c2e1` renamed each subcommand use in `frame/design.md`, `plan.md` and `questions.md`. The two uses of `` `route` `` left in `design.md` are the socket's line (`:62`, `:199`). The exceptions are finding 3's two test lines.

What matched: the merge's edit of the scenario 7 case is no new test. It changes one expected step, from `round` to `route`, under "Leave it to the orchestrator" (`chain-command.test.ts:838`), and the case's name says so. It holds *User scenarios* row 7 on a pane's answer, which #51's own cases hold for a routing with an unjudged block.

What matched: the records read whole at the target hold no other sentence the merged tree contradicts. `changelog.md`'s four items match `chooseRoute`, `routeKept`, `ask` and the head as read above. `pr.md` quotes *Scope* items 1, 3, 4 and 8 word for word, and the AgenticSeal issue it names, #1685, stands open (executed: `gh issue view 1685 -R MichaelYcJo/AgenticSeal --json number,title,state`, a read). `c0e10a0b` edits two rows in place and removes no row of `## Not verified` (executed: `git show c0e10a0b`). The new row of `frame/plan.md:74` matches the remerge diff. The *Kept lines* row (`design.md:82`) and the comment of `design.md:105` name #51's hint for `left`, which `protocol.ts:287` holds. The phase records state `route` at their own commits and stay. Each `from:` line of the `## Rule changes` of the other work items in the tree still stands in `docs` (executed: `git grep -q -F` on each), and this range changes none of them.

What matched: `node scripts/documents-check.mjs` passed, and the typecheck of eight source files and five test files the merge changed, with their imports, through a `tsconfig.json` under this round's scratch directory, exited 0 (*Probes*).

## Not judged

| What | Location | Who answers |
|---|---|---|
| The unit suite as a whole, the built-app suite, the typecheck of the whole project and the broad gate at the target, `unverified`. `trail/gate.md` records the run at `f15aad64`, before `1f0b1117`, and `gaps.md` *Not verified* names no row for that merge. `role-bundle.test.ts`, `work-item-form.test.ts`, `approval-line.test.ts` and `screenshots.test.ts` are of the layer `app`, and the spawn prompt rules out every built-app file. `role-bundle.test.ts` pins two of the renamed sentences of the bundle's skill | the repository | the orchestrator, at the broad run |
| `Daemon#routeKept` refuses a work item that stores a route, and not one whose `routing.md` stands with no stored route. Only a `keep-route` line written to the turn socket by hand reaches that case. Carried from round 4's *Not judged*, and unchanged by this range | `apps/desktop/src/daemon/daemon.ts:3500-3511` | the orchestrator, with #50's `frame/design.md` *Scope* item 4 |
| Round 4's rows on a declined or free answer to the route question, and on `main.ts`'s wiring, which no case runs | `apps/desktop/role-bundle/skills/inspection/SKILL.md:28-53`, `apps/desktop/src/daemon/main.ts:106` | the orchestrator, in the built app with `frame/questions.md` Q3 |

## Probes

| Command | Result |
|---|---|
| From the repository's top, before this record was written: `PYTHONDONTWRITEBYTECODE=1 python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --worktree` | Exit 0. It printed that the pull request's state is unknown and not judged as a ready pull request, since `gh pr view` found no pull request for the branch. It printed that it reads the working tree, and that it does not read the body. It printed one notice, `inspection.md:0`, no inspection file yet. It printed no trailer line, no notice on `trail/gate.md` and no notice at a line of `frame/design.md` |
| From `apps/desktop`: `node scripts/test-in-electron.mjs test/chain-command.test.ts test/pane-chain.test.ts test/view.test.ts` | `Test Files  3 passed (3)`, `Tests  707 passed (707)`, exit 0, at the target |
| From `apps/desktop`: `node scripts/test-in-electron.mjs test/chain.test.ts` | `Test Files  1 passed (1)`, `Tests  126 passed (126)`, exit 0 |
| From `apps/desktop`: `node scripts/test-in-electron.mjs test/inspection-state.test.ts test/decision-record.test.ts test/repositories.test.ts` | `Test Files  3 passed (3)`, `Tests  158 passed (158)`, exit 0 |
| From `apps/desktop`: `node scripts/test-in-electron.mjs test/chain-judgments.test.ts` | `Test Files  1 passed (1)`, `Tests  31 passed (31)`, exit 0 |
| From `apps/desktop`: `node scripts/test-in-electron.mjs test/daemon-work-items.test.ts` | `Test Files  1 passed (1)`, `Tests  135 passed (135)`, exit 0 |
| From `apps/desktop`: `node scripts/test-in-electron.mjs test/test_tmp_left_routing.test.ts`, a probe of the layer `process` run once and then removed. It ran `choose-route` with `OWLERY_ROUTE` of a route left to the orchestrator from a pane, then `start`, then `choose-route` and `choose-route --answer "Inspection only"` again, then `inspection-state.ts#routeAt` at the head, then `owed` | Exit 0. Before `start`: `{"route":"left","destination":"pull-request","from":"pane"}`. After it: `{"route":"whole","destination":"pull-request","from":"routing"}`, and the refusal `The work item's route stands: "Whole Owl Chain".` `routeAt` sent `{"route":"whole","destination":"pull-request","left":{"judged":null}}`, and `owed` printed the step `route` |
| From `apps/desktop`: `tsc -p` over a `tsconfig.json` in this round's scratch directory that extends `apps/desktop/tsconfig.json`, with `files` set to `chain.ts`, `daemon.ts`, `view.ts`, `protocol.ts`, `chain-command.ts`, `inspection-state.ts`, `turn-socket.ts`, `pane-chain.ts` and the tests `chain`, `view`, `chain-command`, `pane-chain` and `role-bundle` | Exit 0, nothing printed |
| From the repository's top: `node scripts/documents-check.mjs` | "The documents' leg passed: 8 documents, each with its Korean twin.", exit 0 |
| From the repository's top: phase 1's search, `git grep --no-color --no-line-number -P '"(Whole Owl Chain\|Leave it to the orchestrator\|Inspection only\|Review only\|Direct, no records)"' -- apps/desktop/src apps/desktop/role-bundle ':!agentory/threads/1795920314-an-owl-chain-pane-asks-the-route' \| LC_ALL=C sort \| diff - agentory/threads/1795920314-an-owl-chain-pane-asks-the-route/frame/keep-1.txt` | Nothing printed, exit 0 |
| The base's check above again, and the plugin's `skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --root <the branch worktree> --worktree`, each with this record in the worktree | Each exit 0. Each prints this record's four findings as open, for having no close block, and the notice on `inspection.md`. Neither prints any other line on this record, or any notice at a line of `frame/design.md` |
