# Review round 1: 1797573821-an-archive-read-stores-the-issue-as-none

```iadd
target: 207e9b2c1 against origin/release/v0.10.3
```

The round reviewed `d0c815568..207e9b2c1`, the branch against its merge base with the release branch. The release branch has moved since the branch was cut, by #1493's version move. `git merge-tree --write-tree HEAD origin/release/v0.10.3` exits 0, and the move touches none of this diff's code paths (`git diff --stat d0c815568 origin/release/v0.10.3`). This is the first round, so no fact is carried from an earlier round. Every verdict below was reached at this target.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so no file is judged for one subject. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` printed no line, so no case is judged as a candidate (both executed, exit 0).

The docstring of the new stand-in `removalHeld` at `apps/desktop/test/daemon-prerequisites.test.ts:58-66` says it notes each read of the branches as `READ_OF_THE_BRANCHES` defines it. Its script at `apps/desktop/test/daemon-prerequisites.test.ts:83` writes its own copy of that test and does not use the constant (`apps/desktop/test/daemon-run.ts:166`). A later change of the constant therefore does not reach this copy. That is a gap of a comment only and opens no finding.

## Findings

### 1. No case holds the moment the record's span opens: a span that opens at the archive's request passes every case

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-wiring-word.ts:20`, `apps/desktop/test/daemon-archive.test.ts:66`
evidence: executed `removingFolder: (workItemId) => root.archiving.has(workItemId),` put in place of `apps/desktop/src/daemon/daemon-wiring-word.ts:20` through the Edit tool, then `node scripts/test-in-electron.mjs test/daemon-prerequisites.test.ts test/daemon-archive.test.ts` in `apps/desktop`: `Tests  26 passed (26)`, exit 0, line restored after the run; read `agentory/threads/1797573821-an-archive-read-stores-the-issue-as-none/frame/design.md:43`, `agentory/threads/1797573821-an-archive-read-stores-the-issue-as-none/frame/plan.md:22`, `apps/desktop/src/daemon/daemon-archive.ts:220-245`, `apps/desktop/src/daemon/daemon-archive.ts:267-293`
```

Why it matters: *Scope* item 1 of `frame/design.md` promises that the span opens once the archive's store stands, before git is asked to remove the folder. In this record, the span is the stretch of time in which a read of the record keeps what the daemon last read. The plan's rejected row on keeping the record from the request onward (`frame/plan.md:22`) gives the reason. The archive waits for the work item's sessions to end (`daemon-archive.ts:275`) and only after that keeps the store. A decision a stage writes during that wait would land in the record, its read would be skipped, and the stage would read the decision back as not written. If the work item is then archived with its folder removed, the lists keep the record from before the wait for the life of the daemon.

The code keeps the promise. Its conjunct `parts.archive.folderRemovedOf(workItemId) !== null` holds the store's manifest only from `daemon-archive.ts:282` on. But no case can fail if that conjunct goes. With it removed, the span opens when `archiving` takes the work item at `daemon-archive.ts:228`, which is the request. Both test files then passed all 26 cases. The phase record's four mutants of the same line (`trail/phases/phase-1.md`, *Mutation of the unit and the seams it touches*) did not include this one. The S3 and S4 case at `daemon-archive.test.ts:66` holds where the span closes. No case holds where it opens. The frame's chosen row (`frame/plan.md:18`) says "S3 and S4 hold its two ends", and `changelog.md` says "Two cases hold the span's two ends". Each therefore states more than the cases hold (see `## Nits`).

The fix is a case in `apps/desktop/test/daemon-archive.test.ts` that holds the archive after the request and before the store's manifest stands. It writes a block into the record while the archive is held and waits for the lists to carry that block. Then it releases the hold. The hold below stops git's count of the commits no other ref holds, which `worktree-archive.ts#keepInStore` runs before it writes the manifest (`apps/desktop/src/daemon/worktree-archive.ts:309`). The round did not run this snippet. Whether any other command of the daemon matches the hold's test while the case runs is also unverified, and the fix pass shows the case red under the mutant above before it plants it.

```ts
// Beside the case at line 66, with `heldGit` added to the import from "./daemon-run" and `until` imported from "./waits".
it("reads a work item's record while an archive that removes its folder has not yet kept its store, a block written in that wait among it (Scope item 1)", async () => {
  const made = repositoryWithSetup();
  const { c, workItem } = await withWorkItem(made, { commitPollMs: 30 }, null);
  const file = join(withDirectory(workItem), RECORD_FILE);
  const decisions = async (count: number) => itemOf(await c.message("inbox", (m) => itemOf(m, workItem.id)?.decisions.length === count), workItem.id)?.decisions.map(({ says }) => says);
  // The keeping of the store counts the commits no other ref holds before its manifest stands (`worktree-archive.ts#keepInStore`): the archive is held there, after its request and before its store.
  const held = heldGit(made.root, '[ "$1" = rev-list ] && [ "$2" = --count ] && case "$*" in *" --not "*) true ;; *) false ;; esac');
  const plan = await archivePlanOf(c, workItem.id);
  const answered = answerTo(c, { type: "archiveWorkItem", id: workItem.id, running: NONE_RUNNING, removeFolder: { stamp: plan.stamp, keep: [] } });
  await until(() => (held.waiting() ? true : undefined), "the archive's keeping of the store, held");
  writeFileSync(file, withDecision(existsSync(file) ? readFileSync(file, "utf8") : "", { kind: "scope", decided: "Leave the phone out.", grounds: "docs/roadmap.md." }));
  expect(await decisions(1)).toEqual(["Leave the phone out."]);
  held.release();
  expect(await answered).toMatchObject({ type: "done" });
  expect(await decisions(1)).toEqual(["Leave the phone out."]);
});
```

```iadd
verdict: fixed efb5f355a37fe51506e620ad58876e964a7acb5f
answer: Added the case "reads a work item's record while an archive that removes its folder has not yet kept its store, a block written in that wait among it (Scope item 1)" to `apps/desktop/test/daemon-archive.test.ts`, with `heldGit` holding the `rev-list --count` that carries `--not` and `until` imported from `./waits`. The paste-ready case was read against `worktree-archive.ts#keepInStore` and applied as written. Shown red with `agentic mutate` on `apps/desktop/src/daemon/daemon-wiring-word.ts:20`, the conjunct ` && parts.archive.folderRemovedOf(workItemId) !== null` removed, so the span opens at the request: red (exit 1), the case timed out at `daemon-archive.test.ts:109`, the first `decisions(1)` read while the archive is held, the line that names the span's opening. With the line restored, the two files pass, 26 of 26, plain and under OWLERY_TEST_SLOW=1. The changelog's second bullet and its count of cases now name the span's two ends (the nit); the plan's chosen row says "S3 and S4 hold its two ends" and is the frame, which this pass does not edit.
```

### 2. The case that held the fallback to the record last read is now a duplicate of the new case, which runs each of its steps and ends on its assertion

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/daemon-prerequisites.test.ts:475-499`, `apps/desktop/test/daemon-prerequisites.test.ts:501`, `agentory/threads/1797573821-an-archive-read-stores-the-issue-as-none/frame/design.md:52`, `agentory/threads/1797573821-an-archive-read-stores-the-issue-as-none/frame/design.md:89`
evidence: read `apps/desktop/test/daemon-prerequisites.test.ts:475-499`, `apps/desktop/test/daemon-prerequisites.test.ts:501-545`, `apps/desktop/src/daemon/daemon-prerequisites.ts:309`, `docs/testing.md:34`; executed `git grep -n -F "by the issue the first's record last read"`, which printed only `apps/desktop/test/daemon-prerequisites.test.ts:475`, and `git grep -n "holds the fallback"` in the work item's directory, which printed `frame/design.md:52`, `frame/design.md:89` and `trail/phases/phase-1.md:9`
```

Why it matters: `docs/testing.md:34` says that a case stands only where no other case fails under every mutant it fails under, and calls a case that misses this a `duplicate`. The repository holds that rule because each case costs time on every run.

The new case at `daemon-prerequisites.test.ts:501` runs every step of the case at line 475, in the same order. Both hand over the same two work items. Both read the same two rests of the second. Both plan and archive the first with its folder removed and delete its branch. Both bring `main` up by a fast-forward and start the second's chain. Both end on the same assertion: no "Owlery holds no work item" and a `build` stage. The new case adds a committed decision before the archive, the hold of git's removal, and the checks made while the removal is held. The second's hold reaches the first's issue through one line in both cases, the fallback to the record last read at `daemon-prerequisites.ts:309`. So any mutant of the archive, of the record's read or of that fallback that fails the old case also fails the new one.

The two cases differ in one input: the old case's first record holds no block, and the new one's holds a decision. A mutant that drops the issue only from a record with no block would separate them. No code of the tree reads the two kinds of record differently on that path (`records-sent.ts#recordSent` takes the issue apart from the blocks).

*Scope*, out item 4 (`frame/design.md:52`) keeps the old case on the ground that "it holds the fallback, and the case of item 2 holds the window". The case of item 2 holds both. `## Removes` (`frame/design.md:89`) repeats that ground in its `why:` line, which a script reads. The phase record (`trail/phases/phase-1.md:9`) names the old case too, but no later step acts on it, so the fix does not owe it.

The fix folds the old case's tags into the new case and removes the old one. The frame's two sentences are the orchestrator's, through a correction row that rewrites *Scope* out item 4 and the `## Removes` entry, so the script-read part matches the tree. `git grep -n -F "(H1, P4)" -- apps docs` printed only the old case's title, so no `check:` line or comment cites it.

```ts
// apps/desktop/test/daemon-prerequisites.test.ts: delete the case that opens at line 475, whose title ends "by the issue the first's record last read (H1, P4)", through its closing `});` at line 499. Then retitle the case at line 501:
it("keeps the first's issue and the times of its record's blocks in the lists while git has removed its folder and the archive has not marked it archived, over reads of the work items inside that wait, and builds the second once the first's branch is deleted and its merge reaches `main`, by the issue the first's record last read (H1, P4, S1, S2, S5)", async () => {
```

```markdown
<!-- the correction row the orchestrator adds to frame/plan.md *Judgments of the run* -->
| 2026-12-18 | Which frame statement this corrects: `frame/design.md` *Scope*, out item 4, and the `## Removes` entry `nothing`. The case of `apps/desktop/test/daemon-prerequisites.test.ts` that held the fallback to the record last read is removed, and its tags move to the case of *Scope* item 2, which runs each of its steps and ends on its assertion. `## Removes` reads: that case, why: the case of *Scope* item 2 fails under every mutant it fails under (`docs/testing.md` *The layers*). | Round 1, finding 2. | `docs/testing.md` *The layers* |
```

```iadd
verdict: fixed efb5f355a37fe51506e620ad58876e964a7acb5f
answer: Removed the case of `apps/desktop/test/daemon-prerequisites.test.ts` whose title ended "by the issue the first's record last read (H1, P4)", and retitled the case of Scope item 2 with those tags: "... by the issue the first's record last read (H1, P4, S1, S2, S5)". `git grep -n -F "(H1, P4)" -- apps docs` is the finding's own check that no `check:` line cites the old title. The orchestrator's correction row of `frame/plan.md` rewrites the frame's *Scope* out item 4 and the `## Removes` entry, which this pass does not edit.
```

## Confirmations

What matched: whether the change does what the issue asks. The issue's first *Done when* item is met by its first option. `RecordSubject.readRecord` returns at `apps/desktop/src/daemon/daemon-record.ts:187` while `removingFolder` holds. Every caller goes through that one read: `grep -rn "readRecord(" apps/desktop/src` lists the callers in `daemon-reads.ts`, `daemon-work-items.ts`, `daemon-chain-run.ts`, `daemon-word.ts`, `daemon-creation.ts` and `daemon-archive.ts`. So the interval read of `daemon-reads.ts:202` keeps the issue that `daemon-prerequisites.ts:309` falls back to. The second *Done when* item is the case at `apps/desktop/test/daemon-prerequisites.test.ts:501`. It holds git's removal after git ran and waits for two reads of the branches inside the hold. With `removingFolder` made `false`, it failed at line 532 on `expected [ undefined, null, '{"workItems":{}}' ] to deeply equal [ 7, null, …(1) ]`, the issue's own symptom (executed, `## Probes` row 1).

What matched: whether what worked before still works. The span closes with no gap. `archiving.delete` in the `finally` at `apps/desktop/src/daemon/daemon-archive.ts:235` and the archive mark at line 238 run in one continuation, with no `await` between them, so no read falls between the two. A removal git refuses with nothing removed deletes the store (`daemon-archive.ts:287`), and the read resumes. A removal that stopped part way marks the work item archived in the same `catch` (line 288), and no read follows an archived work item. Both restores drop the store or never had one before they read the record (`daemon-archive.ts:321-328`, `daemon-archive.ts:367-371`). An archive that keeps the folder never sets a store, so its reads do not change. At construction the record subject asks the set first (`daemon-wiring-word.ts:20`), which short-circuits while `parts.archive` does not yet stand. No `await` falls between the check and the read inside `readRecord`, so the check is exact for that read (read).

What matched: the policy documents the diff touches. No other product is named. No record of the diff names a machine path, a user name or a host. A `grep` of `git diff d0c815568..HEAD` for the home folder's root, the system's temporary folders and the owner's user name printed nothing (executed).

## Nits

| What differs | Location |
|---|---|
| The chosen row says "S3 and S4 hold its two ends". The case of S3 and S4 holds where the span closes, after a refused removal and after a restore. No case holds where it opens (finding 1). | `agentory/threads/1797573821-an-archive-read-stores-the-issue-as-none/frame/plan.md` *Alternatives considered* |
| The second bullet says "Two cases hold the span's two ends and the window". The span's opening end is held by no case (finding 1). | `agentory/threads/1797573821-an-archive-read-stores-the-issue-as-none/changelog.md:6` |
| The first row of `## Not verified` gives the test files `tests-reading.mjs` lists, other than the two the build ran, and the one `pnpm run test:app`, to the orchestrator at the broad gate. The phase's *Verified by* cell gives the same runs to the phase. | `agentory/threads/1797573821-an-archive-read-stores-the-issue-as-none/gaps.md` *Not verified* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The repository's policy and the plugin's verify rule disagree on which runs the phase owed. The phase ran the two named test files, the same two under `OWLERY_TEST_SLOW=1`, `pnpm run typecheck` and a run on the real path. It left the other 182 test files that `tests-reading.mjs` listed, and the one `test:app`, to the broad gate. The build cites `skills/verify/SKILL.md` *Scope: cheap and often, broad and once*, which gives those files to the broad run for a plan's last phase wherever the `Broad gate` command runs their suite. That holds here: `docs/testing.md` *The runs of a work item* says a work item's first gate runs every file, the built-app files among them. The same section of `docs/testing.md` also says "A phase and a fix pass run the files they changed and the files that read what they changed", and that a phase changing what the built app is built from runs `test:app` at its end. `CLAUDE.md` names that document as the rule for which runs a work item takes. The plan's *Verified by* cell follows it. The deferral is labelled honestly: `gaps.md` names the orchestrator and no record calls the suite passed. Which rule binds this phase is the orchestrator's to decide. Under either reading, no file goes unrun before the inspection. | `agentory/threads/1797573821-an-archive-read-stores-the-issue-as-none/trail/phases/phase-1.md` *What the phase leaves to the broad gate, and why*; `docs/testing.md` *The runs of a work item* | The orchestrator |
| The suite, the repository-wide lint and the typecheck at the target are unverified by the build and by this round. When finding 1 is closed, the orchestrator's runs on the real path come due, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives, and the inspector's spawn after them. | `agentory/threads/1797573821-an-archive-read-stores-the-issue-as-none/gaps.md` *Not verified* | The orchestrator, through its broad gate |
| Whether the window draws the archived work item's issue during and after the archive. The run on the real path read the lists from a client of the daemon's socket and did not start the app's window. | `agentory/threads/1797573821-an-archive-read-stores-the-issue-as-none/gaps.md` *Not verified* | The orchestrator |

## Probes

| Command | Result |
|---|---|
| `removingFolder: (workItemId) => false && …` put in place of `apps/desktop/src/daemon/daemon-wiring-word.ts:20` through the Edit tool, then `node scripts/test-in-electron.mjs test/daemon-prerequisites.test.ts test/daemon-archive.test.ts -t "while git has removed its folder\|git refused the removal"` in `apps/desktop`, line restored after the run | exit 1. The case at `daemon-prerequisites.test.ts:501` failed at line 532 with the issue `undefined` and `record-times.json` emptied while held. The case at `daemon-archive.test.ts:66` passed. |
| `removingFolder: (workItemId) => root.archiving.has(workItemId),` put in place of `apps/desktop/src/daemon/daemon-wiring-word.ts:20` through the Edit tool, then `node scripts/test-in-electron.mjs test/daemon-prerequisites.test.ts test/daemon-archive.test.ts` in `apps/desktop`, line restored after the run | exit 0, `Tests  26 passed (26)`: no case failed when the span opens at the archive's request (finding 1). `git status --porcelain` printed nothing after the restore. |
| `git merge-tree --write-tree HEAD origin/release/v0.10.3` | exit 0: the release branch merges into the branch with no conflict. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3` | exit 0. It said no file grew past the guide of 800 lines. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` | exit 0, no line printed. |
