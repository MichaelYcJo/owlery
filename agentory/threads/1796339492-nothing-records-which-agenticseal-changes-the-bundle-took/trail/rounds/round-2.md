# Review round 2: 1796339492-nothing-records-which-agenticseal-changes-the-bundle-took

```iadd
target: cbff332a, fixes a56cc87e..cbff332a
```

This is a verifying round. It read the diff `a56cc87e..cbff332a` in a clone made with `git clone --no-local` of the branch's worktree, checked out at `cbff332a`, with the base `origin/release/v0.4.0` at `6cfd2936`. The range holds the fix commit `5487551d`, the changelog sentence `d7e132ea`, the closes `bd2a4d2c` and the fold `cbff332a` of `frame/design.md` S6, S7, H2 and *Scope* item 6. The range holds no merge of the base. The round read `routing.md`, the frame, `gaps.md`, `changelog.md`, both phase records and round 1's record whole at the target, and issue #545's *Done when* lines. The work item declares no `agentory/parity.json`.

Facts carried from round 1 and not re-established: the AgenticSeal clone at tag `v0.50.2` (`b4a449b6`) that phase 2 made is the clone the real path reads, and phase 2's output on it is the scratch file `phase-2/real-path-0.50.2.md`. Every verdict below was reached at the target.

The round holds the fixes to the frame's promises and the issue's *Done when* lines, as the spawn prompt states the owner's rule of 2026-11-30. It does not judge the wording of the frame or of the records, beyond a statement that contradicts the tree. By the owner's rule of 2026-12-01, a new finding is raised as `must` only where it breaks a promise, and anything less stands below as a follow-up candidate.

## Findings

### 1. A change of a text's old path on a branch forked before its rename or removal is left out of the list where the main line has put another file at that path

```iadd
severity: must
kind: promise not shown
location: `scripts/agenticseal-changes.mjs:211-244`, `scripts/agenticseal-changes.mjs:21-23`, `scripts/agenticseal-changes.mjs:167-191`, `scripts/agenticseal-changes.mjs:283-289`, `apps/desktop/test/agenticseal-changes.test.ts:101-114`, `apps/desktop/test/agenticseal-changes.test.ts:210-216`, `apps/desktop/test/agenticseal-changes.test.ts:335`
evidence: executed `sh test_tmp_readd.sh` and `sh test_tmp_readd_more.sh` in the round's scratch folder, and `node scripts/test-in-electron.mjs test/agenticseal-changes.test.ts` in `apps/desktop` with the candidate fix and the case below in place (rows of `## Probes`); read `scripts/agenticseal-changes.mjs:211-244`
reopens: round-1#1
recurs: round-1#1
```

Why it matters: S6 and S7, as the fold at `cbff332a` wrote them, promise that a commit of a branch forked before a rename or a removal, dated after it, that changes the old path is listed. `changelog.md` tells the release the same. The command drops such a commit whenever a commit of the main line, dated before it, has added another file at the old path or renamed another file to it. The dropped commit can carry a rule AgenticSeal fixed in the text's file, which is the loss #545 exists to prevent (*Done when* item 2).

The grounds. The fix pass's close of round 1's finding 1 claims: "A path the commit adds outright is another file and leaves `left`." `scripts/agenticseal-changes.mjs:224` does that for every commit read after the add, on any branch: `if (change.status === "A") left.delete(change.path);`. The walk reads one line of commits in reversed date order. So a commit of the branch forked before the removal, dated after the add, reaches `:225` with the path no longer in `left` and is skipped. That commit's parent holds the text's old file, not the added one. The frame's two sentences of S7 tell these apart by the commit's branch, and the date order the walk reads does not.

So the close holds only in part. The cases of `agents/beside.md` and `skills/dropped.md` show the part that holds (`## Confirmations`). The probe `test_tmp_readd.sh` built the part that does not. `skills/x.md` and `agents/old.md` stand at `v1.0.0`. The main line removes `x.md` and renames `old.md` to `agents/new.md` on 2026-01-02, then adds other files at both names on 2026-01-03. A branch forked at `v1.0.0` changes both old paths on 2026-01-04 and merges. The command at the target listed the removal and the rename alone. It did not list the branch's commit under either text.

The same unit also lists the wrong file. A rename of another file to a path that was left does not clear `left`, since `:224` reads only an `A`. The main line's later changes to the renamed file are then listed as changes of the text. On the real path to 0.50.2 neither case shows: no path a taken text left is added again in the range (`git log --diff-filter=A v0.38.4..v0.50.2` on the left paths printed nothing), and the candidate fix prints the same bytes as the target there.

The fix replaces how the walk decides a change of a path that was left: by the commit's ancestry, and not by what an earlier-dated commit did. What the replaced lines at `:224-225` handle, each kind of input they decide:

1. A change of a path the text stands at is listed. The fix keeps it.
2. A rename or a removal of such a path is listed, and puts the path in `left`. The fix keeps it.
3. A change of a path that was left, by a commit that does not descend from any later outright add of it, is listed. The fix keeps it, the branch-forked-before commit dated after the add among them, which is the defect.
4. An outright add of a path that was left is not listed. The fix keeps it: the add descends from itself.
5. A later change of the added file by a commit that descends from the add is not listed. The fix keeps it.
6. A removed path that a merge keeps is changed later on the main line. The replaced lines list that change, since no `A` clears the path. The fix keeps that: no outright add stands on that line. Probe `test_tmp_readd_more.sh`, file `skills/k.md`, shows both list it.
7. A path the text never stood at is not listed. The fix keeps it.

The fix's one new item is the rename of another file to a path that was left, which it now treats as the add of item 4. The OS boundary: the fix makes a second read-only call of git, `git log --format=%H %P` over the same tags. Its precondition is that the two tags do not move between the two calls, which the first call already assumes of its own range.

```js
// scripts/agenticseal-changes.mjs
// 1. The Commit typedef gains the full hash:
//  * @typedef {{ full: string, hash: string, date: string, subject: string, changes: Change[] }} Commit
// 2. commitsBetween reads it first:
const out = git(repo, ["log", "-z", "--reverse", "--date-order", "--no-merges", "-M", "--name-status", "--format=%x01%H%x00%h%x00%cs%x00%s", `refs/tags/${from}..refs/tags/${to}`]);
//      const [full, hash, date, subject, ...rest] = record.split("\0");
//      return { full: /** @type {string} */ (full), hash: ..., date: ..., subject: ..., changes };

// 3. Beside commitsBetween:
/** The parents of each commit between the tags `from` and `to`, merges among them, by full hash. */
function parentsBetween(/** @type {string} */ repo, /** @type {string} */ from, /** @type {string} */ to) {
  /** @type {Map<string, string[]>} */
  const parents = new Map();
  for (const line of git(repo, ["log", "--format=%H %P", `refs/tags/${from}..refs/tags/${to}`]).split("\n")) {
    const [hash, ...of] = line.split(" ");
    if (hash !== undefined && hash !== "") parents.set(hash, of);
  }
  return parents;
}

/** Whether the commit `commit` is `ancestor` or descends from it, through the parents `parents` holds. */
function descends(/** @type {Map<string, string[]>} */ parents, /** @type {string} */ commit, /** @type {string} */ ancestor) {
  const seen = new Set();
  const stack = [commit];
  while (stack.length > 0) {
    const at = /** @type {string} */ (stack.pop());
    if (at === ancestor) return true;
    if (seen.has(at)) continue;
    seen.add(at);
    stack.push(...(parents.get(at) ?? []));
  }
  return false;
}

// 4. walk(commits, from, parents), with `@param {Map<string, string[]>} parents`:
  // A path a rename or a removal left. A commit of a branch made before it can still change the path, dated after it, and the line of commits then holds the change after the rename or the removal.
  const left = new Set();
  // Each commit that put another file at a path that was left, by adding it outright or by a rename. A commit that descends from one changes that other file; a commit that descends from none changes the text's file, whatever its date.
  /** @type {Map<string, string[]>} */
  const others = new Map();
  // ... in the loop over commit.changes, in place of the two lines at :223-225:
      const put = change.status === "A" ? change.path : change.status === "R" ? /** @type {string} */ (change.to) : undefined;
      if (put !== undefined && left.has(put)) others.set(put, [...(others.get(put) ?? []), commit.full]);
      if (!at.has(change.path) && (!left.has(change.path) || (others.get(change.path) ?? []).some((other) => descends(parents, commit.full, other)))) continue;
  // The rename and removal arms keep `left.add(change.path)` as they stand.

// 5. changesList reads the parents beside each log, at :283:
  /** @type {Map<string, Map<string, string[]>>} */
  const ancestry = new Map();
  for (const release of releases)
    if (compare(release, to) < 0) {
      logs.set(release, commitsBetween(repo, `v${release}`, `v${to}`));
      ancestry.set(release, parentsBetween(repo, `v${release}`, `v${to}`));
    }
  // and at :289:
  const walked = commits === undefined ? { lines: [], reached: new Set() } : walk(commits, from, /** @type {Map<string, string[]>} */ (ancestry.get(release)));

// 6. The module's opening comment, :21-23, in place of "and the walk follows it no further":
// in its folder. The walk follows a removed or renamed path no further on the
// line that removed or renamed it, and goes on listing a commit of a branch
// forked before, which changes the text's file there, whatever its date.
```

```ts
// apps/desktop/test/agenticseal-changes.test.ts
// In built(), on the branch `parallel`, after the commit `besideRemoval`:
write(repo, "docs/forms/gone.md", `${body("docs/forms/gone.md")}a rule fixed after the name came back\n`);
const besideReturn = commitOn(repo, 9, "gone changes beside its return");
// After `git(repo, "rm", "--quiet", "skills/dropped.md")` in the merge of `parallel`:
git(repo, "checkout", "--quiet", "--ours", "--", "docs/forms/gone.md");
// `hashes` gains besideReturn. In listUpTo120, under the removal's line of `## docs/forms/kept.md`:
`- \`${hashes.besideReturn}\` 2026-01-09, \`docs/forms/gone.md\` changed: gone changes beside its return`,
// The regex of the failing log at :335 reads the new format:
//   --format=%x01%H%x00%h%x00%cs%x00%s
```

The search for the fact's statements, `git grep -n -E 'no further|adds outright|added outright|forked before|that was left|stood at or left'` over `scripts`, `apps/desktop/test`, `docs` and the work item's records outside `trail/`, printed the module's opening comment at `scripts/agenticseal-changes.mjs:23`, the comment at `:223`, the case comments at `apps/desktop/test/agenticseal-changes.test.ts:199`, `:214` and `:222`, the first case's title at `:257`, `changelog.md:7`, and `frame/design.md` *Scope* item 6, S6, S7 and H2. The snippet covers `:23` and `:223`. The changelog, *Scope* item 6, S6, S7 and H2 state what the fix makes true, and need no edit. The case comments and the title are names of a case (follow-up candidate 2 below). The search is a sample, since a statement in other words escapes it.

```iadd
verdict: fixed 02b73fe7
location: `agentory/threads/1796339492-nothing-records-which-agenticseal-changes-the-bundle-took/changelog.md:7`
answer: Fixed in the pass's own words. The paste-ready fix was read first against S6, S7, H2, *Scope* item 6 and phase 2's row of `frame/plan.md`. Its `parentsBetween` and `descends` are function names that neither the frame nor the tree at `cbff332a` holds, which `skills/implement/fix-pass.md` *A fix that needs a unit the frame does not name waits for the fold* stops, so the pass wrote their code into bodies the tree holds. `commitsBetween` now reads the full hash in its log, and the parents of every commit of the range, merges among them, with a second read-only call `git log --format=%H %P` over the same tags. `walk` reads a commit's ancestry inline, only where one of the commit's changes meets a path that was left. The pass took the whole class the spawn prompt names, a path that leaves and comes back on another line, and not only the outright add. At a path a rename or a removal left, the last commit the walk read that put a file there, of those the commit descends from, decides whose file the commit changes. It is the text's where that commit renamed the text there, as a rename back does, and another file where it added one outright or renamed another file there. Where no such commit stands, the file is the text's, which the commit's line kept, whatever the dates. The replaced lines, `scripts/agenticseal-changes.mjs:224-225` at `cbff332a`, decided by a status `A` and by membership in `at` and `left`. The pass's own list of what they handle, read from those two lines and from what the log hands them: (1) a change of a path in `at` that was never left is listed; kept, held by the lines of `agents/a.md` and `skills/two/SKILL.md` in `listUpTo120`. (2) A path in neither set is skipped; kept, held by the absence of the `README.md` commits. (3) A change of a path in `left` that no earlier-dated `A` cleared is listed; kept, held by the lines of `beside` and `besideRemoval`. (4) An outright add of a path in `left` is not listed; kept, held by the absence of the add of `docs/forms/gone.md` at `split` and of the other `agents/old.md` the world now adds on 2026-01-06; that case passed before the change and was seen red before it with `left.delete` at `:224` replaced by nothing, where the section of `agents/renamed.md` gained the other file's add and removal. (5) A later change of the added path by a commit that descends from the add is skipped; kept, held by the absence of the change of `docs/forms/gone.md` on 2026-01-10 and of the other file's removal on 2026-01-07. (6) The same change by a commit that does not descend from the add is skipped; dropped, since it is the defect. The line of `besideReturn` under `docs/forms/kept.md` now holds it, and it was red at the target. (7) A change of a path in `left` after another file was renamed to it is listed as the text's; dropped, since that file is another as an outright add is. The absence of the main line's change of `agents/side.md` on 2026-01-10 under `agents/beside.md`, after `lib/other.md` was renamed there on 2026-01-07, holds it, and it was red at the target. (8) A change of a path in both `at` and `left`, after the text was renamed back to a path it left, is listed through `at`; kept, held by the lines of `back` and `later` under `agents/renamed.md`, which passed against the code before the change, where only the lines of items 6 and 7 and the refusal case's `--format` differed. No break of `:225` reaches this item without reaching item 1, so its red is shown on the new code, by the mutants of the `last.text` arm and of the rename put's `text` below. (9) A removed path that a merge keeps, changed later on the main line, is listed; kept, through the same arm as item 3, since no put stands at the path. The line of `besideRemoval` holds that arm against the mutant that skips a path with no put, and on the round's probe world `round-2/readd-world-3` this pass's script lists `skills/k.md` exactly as the round's fixed copy does (executed). The `recurs:` class of `walk`, each path read from its code at HEAD with its case: not entered where a text's release is not before `--to` (`templates/later.md`, `Nothing to weigh up to 1.2.0.`); a change at a left path with no put in its ancestry, listed (`beside`, `besideRemoval`, `besideReturn`); with the last put the text's, listed (`later` under `agents/renamed.md`); with the last put another file's, skipped (2026-01-10 under `docs/forms/kept.md` and `agents/beside.md`); a path in `at` alone, listed (`agents/a.md`); a path in neither, skipped (`README.md`); the rename arm (`moved`, `back`); the removal arm with a file added in its folder and with none (`removed` under `docs/forms/kept.md` and under `skills/dropped.md`); a commit of two paths as one line (`two`); a walk with no line (`templates/t.md`, `Nothing to weigh up to 1.10.0.`); and `reached`, which keeps a renamed-to path out of the added files (`agents/beside.md` absent there). Mutation: `agentic mutate scripts/agenticseal-changes.mjs` at `02b73fe7`, under `node scripts/test-in-electron.mjs test/agenticseal-changes.test.ts` in `apps/desktop`, over 13 mutants: the outright add's put removed; its `text` made true; the ancestry filter removed; `.at(-1)` made `.at(0)`; `last === undefined || last.text` made `last !== undefined && last.text`, and made `last === undefined`; the `left` arm of `text` made false; the rename put removed; its `text` made false, and made true; the ancestry read skipped; its step to the parents removed; the map of parents left empty. It printed 13 red, 0 SURVIVED. Runs: `node apps/desktop/scripts/tests-reading.mjs scripts/agenticseal-changes.mjs apps/desktop/test/agenticseal-changes.test.ts` named `test/agenticseal-changes.test.ts`, `test/citations.test.ts` and `test/file-sizes.test.ts`, and `node scripts/test-in-electron.mjs` on the three in `apps/desktop` passed at `b71a5480`, 33 cases. The real path, `node scripts/agenticseal-changes.mjs --repo <the phase 2 clone of AgenticSeal> --to 0.50.2` at `02b73fe7` with `v0.50.2` at `b4a449b6`, exited 0 with standard error empty and 301 lines, and `diff` with `phase-2/real-path-0.50.2.md` printed nothing. Follow-up candidate 2 is done: the first case's title reads "lists a change of a path a rename or a removal left where the commit descends from no other file put there since" in place of "follows that path no further". `changelog.md:7` gains the sentences of the class, which this block's `location:` line names. The finding's search, rerun at `b71a5480`, printed `changelog.md:7`, `frame/design.md:46`, `:68`, `:69` and `:84`, `apps/desktop/test/agenticseal-changes.test.ts:12`, `:78`, `:216`, `:234` and `:243`, `apps/desktop/test/daemon-panes-sessions.test.ts:77`, and `scripts/agenticseal-changes.mjs:23`, `:25`, `:218`, `:231`, `:238` and `:253`. Each place of this work states what HEAD does. `daemon-panes-sessions.test.ts:77` is another subject, a client that "detached no further output". S7 and H2 state the outright add, and say nothing of another file renamed to a left path or of the text renamed back; S7's "lists no later commit of the line for that path" does not foresee item 9. The pass fills those gaps as above and does not edit the frame, so the fold is the orchestrator's to send to the framer. Not reached: another file put at a path the text stands at and never left, by a branch forked before the text arrived there, is listed as the text's, as at the target, since that path is in `at` alone and outside the class of a path that leaves and comes back. No sentence of `trail/phases/phase-2.md` is false of HEAD after the fix. The read of the range ran at `02b73fe7`: `agentic range agentory/threads/1796339492-nothing-records-which-agenticseal-changes-the-bundle-took --from cbff332a --out <scratch>/fix-2/range.md --fix-pass` printed `wrote: <scratch>/fix-2/range.md, 789 lines` and `bound: 40 lines, printed hunks cut at it: 1`, and named `routing.md`, `frame/design.md`, `frame/plan.md` and `frame/questions.md` as not printed whole; the range holds no hunk of those four. The file was read to line 789. The hunk the bound cut, the test file's `@@ -183,115 +200,119 @@`, printed its own lines whole, and no statement it printed needed the lines the bound kept out. The read found one statement HEAD contradicted, the comment at `apps/desktop/test/agenticseal-changes.test.ts:109` saying the parallel branch changes "the renamed path and the removed one". `b71a5480` corrects it, and `git -C /Users/michael/Documents/GitHub/owlery-wt-545 show b71a5480 -- apps/desktop/test/agenticseal-changes.test.ts` printed its hunk. The read leaves standing `gaps.md` as it reads, since the suite and the settle stay the orchestrator's and nothing is left undone, and `changelog.md` as amended. The sample's searches: `git grep -n -l 'agenticseal-changes' -- . ':!agentory/threads'` printed `apps/desktop/role-bundle/README.md`, the test file, the script and `scripts/suite-reads.mjs`, of which only the script and the test state the walk's rule; `git grep -n -E 'renamed back|rename back|renames? another|put (a|another) file' -- scripts apps/desktop/test docs` printed this pass's lines and `docs/architecture.md:192`, another subject. Both are a sample: a statement in other words escapes them, and the part they did not reach stands in the frame, which the next round reads whole.
```

## Confirmations

```iadd
confirms: round-1#2
```
What holds: the case at `apps/desktop/test/agenticseal-changes.test.ts:284-291` expects `## templates/t.md` with `Nothing to weigh up to 1.10.0.`, a text whose release 1.2.0 precedes `--to` and whose path no commit of the range changed. Executed: with `scripts/agenticseal-changes.mjs:291` mutated to `commits === undefined ?`, that case failed on the line of `templates/t.md`. The class of round 1's finding 2 is the second sentence of S8, and this case holds it.

What matched: the part of round 1's finding 1 that the fix covers. Under `agents/beside.md` the list names the rename, then the branch's change of `agents/side.md` on 2026-01-05 (`apps/desktop/test/agenticseal-changes.test.ts:194-200`). Under `skills/dropped.md` it names the removal, then the branch's change on 2026-01-07 (`:217-223`). Executed: the file passed at the target, 9 cases. With the removal arm's `left.add` at `scripts/agenticseal-changes.mjs:238` removed, the three cases that read `listUpTo120` failed on the line of `skills/dropped.md`. With the mutant of finding 2 above, the round confirms two of the fix pass's five mutant claims, and did not re-run the other three.

What matched: the real path to 0.50.2 stands as phase 2 left it. The command at the target, run on the AgenticSeal clone at `v0.50.2`, exited 0 with nothing on standard error. Its 301 lines equal phase 2's output byte for byte. Executed.

What matched: the fold at `cbff332a` writes into S6, S7, H2 and *Scope* item 6 what the fix does in a history where no file is put at the old path. Finding 1 is where the code stops keeping it. The fix diff changes no `gaps.md` row and removes none. Read.

What matched: the case the fix added extends the world of the existing case of S6 and S7. It adds no case that duplicates another of its group. Read.

One subject: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` in the clone named no file: "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.4.0." Executed.

Follow-up candidates, none of them a broken promise:

1. A removed path that a merge keeps, then changed on the main line, is listed (probe `test_tmp_readd_more.sh`, `skills/k.md`). The fix pass made that true at `5487551d`, and S7's "lists no later commit of the line for that path" does not foresee it. The listed change is a change of the text's file that survived, which the weighing work item should see, so a fold of S7 that says so is enough.
2. The first case's title at `apps/desktop/test/agenticseal-changes.test.ts:257` still says the walk "follows that path no further". It is a case name, which no party acts on at a step.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck. The round ran only `test/agenticseal-changes.test.ts` and `test/role-bundle-taken.test.ts`, which passed at the target. The suite stays `unverified` | `gaps.md` `## Not verified`, row 1 | the orchestrator, in the broad gate |
| S14 and *Done when* item 3: a settle names the list and marks each change as taken, filed or left | `frame/design.md` `## Rule changes` item 3; `gaps.md` `## Not verified`, row 2 | the orchestrator, at the settle of the release this work merges into |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` in the clone | named no file |
| `node scripts/agenticseal-changes.mjs --repo <the phase 2 AgenticSeal clone> --to 0.50.2` at the target | exit 0, standard error empty, 301 lines; `diff` with `phase-2/real-path-0.50.2.md` printed nothing |
| `node scripts/test-in-electron.mjs test/agenticseal-changes.test.ts test/role-bundle-taken.test.ts` in `apps/desktop` at the target | 2 files, 12 cases passed |
| The same runner on `test/agenticseal-changes.test.ts` with two mutants at once: `:291` reading `commits === undefined ?`, and the removal arm's `left.add` at `:238` removed; then `git checkout` of the script | 4 failed, 5 passed. The case of `--to 1.10.0` failed on the line of `templates/t.md`, and the three cases that read `listUpTo120` failed on the line of `skills/dropped.md`. The clone was clean after the restore |
| `sh test_tmp_readd.sh`: a stand-in where the main line removes `skills/x.md` and renames `agents/old.md` on 2026-01-02, adds other files at both names on 2026-01-03, and a branch forked at `v1.0.0` changes both old paths on 2026-01-04 and merges | exit 0. The command at the target listed the removal and the rename alone, without the branch's commit (finding 1) |
| `sh test_tmp_readd_more.sh`: the stand-in above with `skills/k.md` removed and kept by the merge, and a main-line change of all three paths on 2026-01-06; the command at the target and a copy with finding 1's fix in the round's scratch folder, on the same stand-in | the target dropped the branch's commit under `skills/x.md` and `agents/renamed.md`. The copy listed it under both, and listed neither main-line change of the other files. Under `skills/k.md` both listed the removal, the branch's commit and the main-line change |
| The copy with finding 1's fix, `--repo <the phase 2 AgenticSeal clone> --to 0.50.2` | exit 0, standard error empty, output equal to the target's byte for byte |
| `node scripts/test-in-electron.mjs test/agenticseal-changes.test.ts` with the copy's script and the case of finding 1 put into the clone, then the same with the target's script and that case; then `git checkout` of both files | with the fix, 9 cases passed. With the target's script, 4 failed: the three cases that read `listUpTo120` lacked the line of `besideReturn`, and the refusal case of the failing log read the old `--format`. The clone was clean after the restore |
