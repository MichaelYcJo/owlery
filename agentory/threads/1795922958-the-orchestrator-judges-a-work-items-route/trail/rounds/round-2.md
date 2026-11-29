# Review round 2: 1795922958-the-orchestrator-judges-a-work-items-route

```iadd
target: fb5def9f, fixes 7ce69c0a..fb5def9f
```

This round verifies round 1's fix pass. The range `7ce69c0a..fb5def9f` holds the fix commits `89a6ccb6`, `abd04a46`, `60eae8f4`, `65edac60` and `b13bc1b5`, the orchestrator's fold `e7d949c3`, and the close commit `fb5def9f`. It holds no merge of the base. The round reviewed the code of that diff and read these files whole at `fb5def9f`: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `frame/keep-4.txt`, `gaps.md`, `trail/phases/phase-1.md` to `phase-4.md` and `trail/rounds/round-1.md`. No `changelog.md`, `pr.md` or `pr.en.md` stands at the target, so the round read none. No `agentory/parity.json` stands, so no legacy comparison applies.

The round carried these facts from round 1 as coordinates and did not establish them again: where the step `route` stands in `chain.ts#stepOwed`, the daemon's rest after a judgment made with nothing built (`daemon.ts:3923-3926`), and that `Daemon#judgeRoute` and *User scenarios* row 7 wait for #50 by `frame/plan.md` *Judgments of the run* rows 2 and 4. Round 1's probes were run again over the files the fix range changed (*Probes*).

The fix of finding 3 departs from the paste-ready fix round 1 gave, and the round judged the departure as asked. Claimed in the close: `Standing.built` now reads the head's tree against the commit it last shared with the base, as the prompt does, and the prompt takes the order's `built`. Found: `chain.ts:696` reads `pathsSinceFork`, which is `git diff --name-only <base>...<head>` (`worktrees.ts:1599`). `stage-records.ts:175` passes `standing.built` to `routePrompt`, and `chain.ts:1113` words the prompt's sentence on the build from that flag alone. Take a branch that changed a path outside the directory and then set it back. The tree diff over it is empty, so the branch reads as unbuilt. The probe `test_tmp_no_merge_base.sh` printed no path for it, where `git log --name-only` printed the path twice. Its route is owed with `built: false`. The prompt says that nothing is built. The judgment writes `read: nothing built`, and the daemon rests with `routeJudgedSays(judged, false)` (`daemon.ts:3926`). A real build then reads as built, and the arm owes `route` again only for the inspection alone. That second judgment writes `read: <head>`, and the arm asks `read === null` (`chain.ts:541`), so it does not owe the judgment a third time. The daemon judges once and rests, and it does not judge in a loop. The case `chain-judgments.test.ts` "reads a branch whose commits outside the directory set each other back as holding no build" holds this path up to the second `route`, and it passed (*Probes*). The departure removes the loop the close names. Round 1's proposed fix would have caused that loop, because `Standing.built` would still have read the commits. The departure also keeps *Scope* item 3's sentence "A judgment that skips the review rounds stands on the built diff". A later start of the chain on the set-back branch with nothing new built owes the gate or round 1. *User scenarios* row 3 states that ("with no build, the gate"), and the fix did not change it.

The fix adds one failure path. Where the base and the head share no commit, `git diff <a>...<b>` exits 128 with "no merge base" (the probe), while the `git log <a>..<b>` it replaced read such a branch. So `standingOf` now throws git's words for a routing with a `route` block on such a branch. The daemon's chain and the chain command refuse that branch earlier through `whyNoBase` (`daemon.ts:3836`, `chain-command.ts#baseHere`). The readers of the head in `inspection-state.ts` meet it, and the daemon logs their throw and shows no inspection for the work item (`daemon.ts#inspectionOf`). Before the fix, such a cleared inspection read as lapsed with a reason. The round classifies the path as no finding. The branch is one no chain can run on, and the daemon's handling of the throw is documented. `pathsSinceFork`'s docstring says it throws "where either names no commit" and does not name this case. Where the daemon's base is a branch whose name `ROUND_BASE` refuses, `Standing.built` reads against `baseCommit` while the prompt reads against `baseBranch` (`daemon.ts:4006-4007`). The two readings can then differ. The prompt's sentence still follows `built`, so the prompt never calls a head unbuilt that `read:` records as built. In that case, though, a prompt that says nothing is built could still list the paths that `chain.ts:1114` prints whatever `built` says. That needs a base merged into the branch and then set back, and the round opens no finding for it.

## Findings

### 1. The fix of finding 1 put `routeUnreadOf` between `readRecord` and its docstring, so the docstring now stands over the wrong method and `readRecord` has none

```iadd
severity: should
location: `apps/desktop/src/daemon/daemon.ts:884-913`
evidence: read `daemon.ts:884-913`, `git show 89a6ccb6 -- apps/desktop/src/daemon/daemon.ts`
regression: round-1#1
```

Why it matters: `89a6ccb6` added the unit `Daemon#routeUnreadOf` at `daemon.ts:901-911`. The docstring of `readRecord`, "Reads a work item's record of decisions and questions from its worktree, committed or not, and answers whether it reads otherwise than at the last read ...", stands at `daemon.ts:884-900`. The new method was inserted below that docstring and above `readRecord` at `daemon.ts:913`. So two doc comments now precede `routeUnreadOf`, the first of which describes another method, and `readRecord` has no docstring. That docstring still does not say that the method also reads the routing's `route` blocks, which it now does through `routeUnreadOf`. *Scope* item 2 asks the daemon to name a block that does not read "as `decisions.md`'s are". The fix built the naming as the paste-ready fix gave it, and the snippet put the call at `daemon.ts:926` without saying where the helper goes. The defect came from where the helper was placed. The next party that edits the reading of the record reads a description of `readRecord` over `routeUnreadOf`.

The fix moves the docstring back to `readRecord` and gives it the routing's part:

```ts
  /** What the reader does not read of the `route` blocks of the routing in the work item's directory, each naming `routing.md` (`decision-record.ts#routeUnread`), and nothing where no directory or no routing stands or the routing cannot be read. */
  private routeUnreadOf(directory: string | null): { line: number; why: string }[] {
    // unchanged
  }

  /**
   * Reads a work item's record of decisions and questions from its worktree,
   * committed or not, and answers whether it reads otherwise than at the last
   * read. ... (the text of `daemon.ts:885-899` as it stands) ... a work item
   * with no directory of its own says nothing of it. After the record's
   * unread lines it names each `route` block of the work item's routing
   * that the reader does not read, as the worktree holds the routing
   * (`routeUnreadOf`).
   */
  private readRecord({ item }: Held): boolean {
```

```iadd
verdict: fixed 3fd10c2a
answer: Moved `readRecord`'s docstring back from above `routeUnreadOf` onto `readRecord`, and ended it with the paste-ready fix's sentence: after the record's unread lines it names each `route` block of the work item's routing that the reader does not read, as the worktree holds the routing (`routeUnreadOf`). `routeUnreadOf` keeps its own one-line docstring. The same commit names in `worktrees.ts#pathsSinceFork`'s docstring that git refuses, with exit code 128, a base and a head that share no commit: the chain and the chain command never reach that, since `chain.ts#whyNoBase` refuses such a base first, and the reader of an inspection at a head gives git's words to its caller, which logs them. A comment's change: the typecheck of the changed files passed at `3fd10c2a`, and `test/daemon-inbox.test.ts` alone passed there, 108 cases.
location: `apps/desktop/src/daemon/daemon.ts`
```

### 2. No case holds that the judgment's prompt takes the order's reading of the build, so the guard of finding 3's fix can be undone with every case green

```iadd
severity: should
location: `apps/desktop/src/daemon/stage-records.ts:175`, `apps/desktop/test/chain-judgments.test.ts`
evidence: executed `git grep -n "routeStage\|read its commits" -- apps/desktop/test`, which prints `chain.test.ts:756`, a call of `routePrompt` alone; executed, in a clone at `fb5def9f` with `stage-records.ts:175` changed from `built: standing.built` to `built: changed.paths.length > 0`, `test-in-electron.mjs test/chain-judgments.test.ts`, `test/chain-command.test.ts test/inspection-state.test.ts` and `test/chain.test.ts`, each green
regression: round-1#3
```

Why it matters: `60eae8f4` changed the unit `stage-records.ts#routeStage` to pass `built: standing.built` to `routePrompt`. That one line is what makes the prompt follow the reading that `recordRouteJudgment` writes into `read:` (`stage-records.ts:209`). *Scope* item 13 asks for cases that hold each arm, each shown red. The fix pinned the new sentence's arm in `routePrompt` (`chain.test.ts:756`) and the order's reading in `chain-judgments.test.ts`. No case runs `routeStage` where the two readings differ. The probe, which is a probe and not a proof, swapped the line for the reading the prompt made before the fix. The three files that cover the route then passed: 30, 47 and 118 cases. With that line undone, a base that names no commit while `base.reads` does gives finding 3's defect back. The order reads a build and `read:` records the head, but the prompt says "Nothing is built yet". A judgment of the inspection alone made on that prompt is then never made again.

A case beside the case of the set-back branch in `chain-judgments.test.ts`, which `routed()` and the base `gone` at its line 598 already serve:

```ts
    it("gives the judgment's prompt the order's reading of the build, so a base that names no commit reads as a build in the prompt as in the `read:` line the judgment records", async () => {
      const { repo, place } = routed();
      const standing = await standingOf(repo, place.directory, head(repo), "gone", "worktree");
      expect(standing.built).toBe(true);
      // routeStage: add it to the file's import from "../src/daemon/stage-records", where recordRouteJudgment comes from (NAME IN TREE: stage-records.ts#routeStage)
      const prompt = await routeStage(place, standing, { named: "gone", commit: null, reads: "main", branch: null }, null);
      expect(prompt.shown).toContain("\nThe branch holds a build, and Owlery read no path it changed outside the work item's directory against `gone`: read its commits.\n");
    });
```

The case is shown red with the probe's change at `stage-records.ts:175`, and its failing line is the `toContain`.

```iadd
verdict: fixed d4a1fd29
answer: Added the case the record gives, beside the case of the set-back branch: `routed()`, `standingOf` with the base `gone`, whose `built` is true, and `routeStage` with `reads: main`, whose prompt says "The branch holds a build, and Owlery read no path it changed outside the work item's directory against `gone`: read its commits." `routeStage` joined the file's import from `stage-records.ts`. Shown red by `agentic mutate src/daemon/stage-records.ts --replace 'built: standing.built, paths: changed.paths,' 'built: changed.paths.length > 0, paths: changed.paths,'` against `test/chain-judgments.test.ts -t 'order.s reading of the build'`: red, exit 1, its failing line the `toContain`. `test/chain-judgments.test.ts` alone passed at `3fd10c2a`, 31 cases.
location: `apps/desktop/test/chain-judgments.test.ts`
```

### 3. `frame/plan.md` *Judgments of the run* still says `built` reads the commits the base lacks, and no row records the fold that changed it

```iadd
severity: should
location: `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/frame/plan.md:72`
evidence: executed `git grep -n -F "commits the base lacks"`, which prints `frame/plan.md:72` and no other line; read `frame/design.md:44`, `chain.ts:696`, `git show e7d949c3`
```

Why it matters: the fold `e7d949c3` rewrote *Scope* item 3. `built` is now "whether the tree of the head differs from the tree at the fork from the base at a path outside the work item's directory (`pathsSinceFork` ...)" (`frame/design.md:44`), and the code reads it so (`chain.ts:696`). The first row of *Judgments of the run* still gives the decision as "`built` reads the commits the base lacks" (`frame/plan.md:72`), and no row after it records the change. The fix pass chose that change against round 1's paste-ready fix, with its grounds in finding 3's `answer:`. It is a decision that changes what the frame says the order reads. `skills/implement/orchestration.md` *One fold reaches every statement of the fact it changes* names *Judgments of the run* among the sections where such a fact stands. The inspector and the settle read `plan.md` whole, and they would read a reading of the build that the design and the code no longer hold. The search covers only these words, and a statement of the fact in other words would escape it. The phase record `trail/phases/phase-1.md:14` states phase 1's own reading and stays.

The fix rewrites the clause of row 72 in place so it states no mechanism. It adds the decision with its grounds as a row of its own:

```md
| 2026-11-29 | The frame is folded after phase 1: the block's lines are replaced on a second judgment, `built` reads whether the branch changed a path outside the work item's directory against its base, `recordRouteJudgment` refuses over ... (the rest of the row as it stands) |
| 2026-11-29 | Round 1's finding 3 is taken by one reading of the build: `Standing.built` and the judgment's prompt both read the head's tree against the commit it last shared with the base, and the prompt takes the order's `built`, in place of the finding's write of `read:` from the prompt's paths. | With `Standing.built` left on the commits, a `read:` written from the prompt's paths would leave the second arm of `stepOwed` owing `route` again at once on a branch whose commits set each other back, and the daemon's chain would judge in a loop (`trail/rounds/round-1.md` finding 3, its `answer:`). | `frame/design.md` *Scope* item 3; `skills/implement/orchestration.md` *fold* |
```

```iadd
verdict: fixed b9bc0c59
answer: The orchestrator folded row 72 of *Judgments of the run* in place, so that it states no mechanism, and added beside it the row that records round 1's finding 3 taken by one reading of the build, in `b9bc0c59`, which `git log -1 --format=%h -- agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/frame/plan.md` prints. `git grep -n -F "commits the base lacks"` after the fold prints only this record. The read of the pass's range: `agentic range agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route --from fb5def9f --out <scratch>/fix-2/range.txt` printed `agentic range: fb5def9fca3516710bc12fe28b7871937772a3d8..3fd10c2a76d591617a8d6100ed2c2027f788b285`, `wrote: <scratch>/fix-2/range.txt, 6075 lines` and `not printed: .../changelog.md, absent`. The pass read the lines its two commits added and removed, a docstring moved with one sentence added, a docstring's sentence on `pathsSinceFork`, and one case, and not the 6075 lines whole.
location: `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/frame/plan.md`
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: a `route` block the reader refuses is named. `decision-record.ts#routeUnread` gives each refused block that opens with `route:`, with the reader's reason, and each block after the first that reads. `Daemon#routeUnreadOf` puts them in the work item's `unread` after the record's lines, each opening `routing.md: ` (`daemon.ts:938`). `protocol.ts#Unread` and `WorkItem.unread` say so. `leftOf` still gives null for a refused block (`decision-record.ts:190`). Executed: `decision-record.test.ts` "names each `route` block it does not read ..." and `daemon-inbox.test.ts` "sends a `route` block of the routing that the reader refuses as unread ...", both green. `gaps.md`'s *Not done* item on the naming left in `b13bc1b5`. That section holds prose decisions and not the rows of `## Not verified` that a closing memo marks `closed`, and the item stopped being true when `89a6ccb6` built the naming, so its removal is no finding. Finding 1 above is about where the helper stands, and the naming itself holds.

```iadd
confirms: round-1#2
```
What holds: the row `route` of the pane's skill now tells the session to build and commit before it runs `owed` again, and says the command does not wait for the build (`role-bundle/skills/inspection/SKILL.md:41`). That matches what `owed` does. Executed: `chain-command.test.ts` "records a judgment of the whole Owl Chain made with nothing built ..." is green, and the next `owed` prints round 1. Read: the two sentences `role-bundle.test.ts` pins stand in `SKILL.md:41` as the case spells them. The case itself was not run (*Not judged*).

```iadd
confirms: round-1#3
```
What holds: `read:` never records a head the prompt called unbuilt, since the prompt's sentence and `read:` take the same flag (`chain.ts:1113`, `stage-records.ts:175`, `stage-records.ts:209`). A branch whose commits set each other back reads as unbuilt and is judged again once a build lands. Executed: `chain-judgments.test.ts` and `chain.test.ts`, green. The opening of this record judges the departure. Finding 2 above names the missing case of the wiring.

```iadd
confirms: round-1#4
```
What holds: `recordRouteJudgment`'s `write` reads `routing.md` again in the worktree's turn and throws where it differs from the head's. `commitRecords` turns that into a `ChainStop` with the same sentence and commits nothing (`stage-records.ts:213-218`, `stage-records.ts:92-98`). Executed: `chain-judgments.test.ts` "is refused, with the routing as the person left it, ...", whose turn saves an edit before the act, is green. It asserts that the head did not move and that the file holds the person's text.

```iadd
confirms: round-1#5
```
What holds: `ROUTE_OWED_SAYS` reads "The route was left to the orchestrator, and its judgment is owed on the branch as it stands." (`chain.ts:185`), which holds for both arms of the step. `frame/design.md:149` and `SKILL.md:41` hold the same words. Executed: `git grep -n -F "has not judged"` prints only `trail/phases/phase-1.md:16` and `trail/phases/phase-4.md:7`, which state their phase, and round 1's record. `inspection-state.test.ts` pins the sentence and is green.

```iadd
confirms: round-1#6
```
What holds: `frame/design.md:83-84` name `chain.test.ts`, where the cases of `routeJudgmentOf` and `routePrompt` stand (`chain.test.ts:635-644`, `:718-756`, executed by `git grep`). `frame/plan.md:51` says three lines, which `wc -l` of `frame/keep-4.txt` gives. `gaps.md` closes the row of the screenshots with the word `closed` and `7ce69c0a` in place. Read.

What matched: no `## Not verified` row of `gaps.md` left in the range. The diff removes one line of that table and adds the same item opening with `closed`. It adds two rows for fix pass 1, each naming the orchestrator (read, `git diff 7ce69c0a..fb5def9f -- .../gaps.md`).

What matched: the docs state the reading of the build no more narrowly than the code. `docs/architecture.md:325` and `docs/iadd.md:71` say that a judgment of the inspection alone made with nothing built is made again once the branch holds a build, and neither names how `built` is read (read).

## Not judged

| What | Location | Who answers |
|---|---|---|
| `routeUnreadOf` reads `routing.md` as the worktree holds it, while `WorkItem.route.left` and the order read it at the head (`inspection-state.ts:118`, `chain.ts:690`). Take a broken block committed and then fixed by an edit not yet committed: it is named by nothing, and the order still reads it as no block. An edit that breaks a committed block is named before the order acts on it. *Scope* item 2's "as `decisions.md`'s are" supports the worktree, and whether the naming should follow the head is the frame's to say | `apps/desktop/src/daemon/daemon.ts:902-911` | the orchestrator, with the framer where it judges the head is meant |
| The built-app file `role-bundle.test.ts`, which pins finding 2's and finding 5's sentences of the bundle, was not run in this round. The round read the sentences against `SKILL.md:41` | `apps/desktop/test/role-bundle.test.ts` | the orchestrator, at the built-app batch or the broad gate |
| The suite, the typecheck and the broad gate, `unverified` | `agentory/config.json` | the orchestrator, at the broad gate |
| Carried from round 1: `frame/questions.md` Q1 stands `open`, and `Daemon#judgeRoute` with *User scenarios* row 7 waits for #50 | `agentory/threads/1795922958-the-orchestrator-judges-a-work-items-route/frame/questions.md:16` | the orchestrator, and a later round after #50's merge |

## Probes

| Command | Result |
|---|---|
| `test-in-electron.mjs test/decision-record.test.ts test/inspection-state.test.ts test/chain-command.test.ts`, in `apps/desktop` of the worktree at `fb5def9f` | 3 files, 142 cases passed, exit 0 |
| `test-in-electron.mjs test/chain-judgments.test.ts` | 1 file, 30 cases passed, exit 0 |
| `test-in-electron.mjs test/chain.test.ts` | 1 file, 118 cases passed, exit 0 |
| `test-in-electron.mjs test/daemon-inbox.test.ts` | 1 file, 108 cases passed, exit 0 |
| `sh test_tmp_no_merge_base.sh`, in `<scratch>/round-2/`: a repository with an orphan branch, and a branch whose second commit removes the file its first added | `git diff --name-only <a>...<b>` with no merge base exits 128 with "no merge base", and `git log --name-only <a>..<b>` lists the path and exits 0. On the set-back branch the three-dot diff prints no path and exits 0, and the log prints the path twice |
| In a `git clone --no-local` at `fb5def9f` under `<scratch>/round-2/clone`, `stage-records.ts:175` changed to `built: changed.paths.length > 0`, then `test-in-electron.mjs test/chain-judgments.test.ts`, then `test/chain-command.test.ts test/inspection-state.test.ts`, then `test/chain.test.ts` | 30, 47 and 118 cases passed, each exit 0: no case holds the wiring (finding 2) |
