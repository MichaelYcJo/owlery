# Review round 1: 1796339492-nothing-records-which-agenticseal-changes-the-bundle-took

```iadd
target: 9378789c against origin/release/v0.4.0
```

The round read the diff `origin/release/v0.4.0...9378789c` in a clone made with `git clone --no-local` of the branch's worktree, checked out at `9378789c`, with the base `origin/release/v0.4.0` at `6cfd2936`. It read issue #545 and its comments, `routing.md`, the frame, `gaps.md`, `changelog.md` and both phase records whole. This is the first round, so no fact is carried from an earlier record: every coordinate below was opened at the target. The work item declares no `agentory/parity.json`.

The round holds the diff to the frame's promises and the issue's *Done when* lines, as the spawn prompt states the owner's rule of 2026-11-30. It does not judge the wording of the frame or of the phase records.

## Findings

### 1. A change AgenticSeal makes to a text's old path on a branch beside a rename is left out of the list

```iadd
severity: should
kind: unforeseen defect
location: `scripts/agenticseal-changes.mjs:211-238`, `apps/desktop/test/agenticseal-changes.test.ts:66-122`, `apps/desktop/test/agenticseal-changes.test.ts:164-224`
evidence: executed `sh test_tmp_parallel_rename.sh` and `node test_tmp_fixed.mjs` in the round's scratch folder (their rows of `## Probes`); read `scripts/agenticseal-changes.mjs:167-191`, `scripts/agenticseal-changes.mjs:211-238`
```

Why it matters: the issue exists so that a rule AgenticSeal fixes after a text was taken does not go missing unseen. `## Rule changes` item 1 says the list keeps every such fix until a work item weighs it. The command can drop such a fix without any sign.

The grounds. `commitsBetween` (`scripts/agenticseal-changes.mjs:167-191`) lays the range's commits that are no merge out in one line, in reversed date order. `walk` (`scripts/agenticseal-changes.mjs:211-238`) then follows the text's paths along that line. At a rename it drops the old path from `at` and stands at the new one (`:222-227`). A commit made on a branch that forked before the rename, dated after it, and changing the old path, comes after the rename in that line. The walk no longer stands at the old path, so `if (!at.has(change.path)) continue;` (`:221`) skips it. The merge that carries the change into the new name is a merge commit, which `--no-merges` leaves out. So no line of the list names the change, though it reached AgenticSeal's file at the later tag. The same holds the other way round: a rename on a side branch, dated before a change to the old path on the main line.

The probe built that history: `agents/sealer.md` at `v1.0.0`; on branch `side`, a commit on 2026-01-05 that appends a rule to `agents/sealer.md`; on `main`, a rename to `agents/inspector.md` on 2026-01-03; the merge of `side` on 2026-01-06; `v1.1.0`. At `v1.1.0` `agents/inspector.md` holds the side's line (`grep -c` printed 1). The command, given a record that takes `agents/inspector.md` from `agents/sealer.md` at 1.0.0, exited 0 and listed the rename alone, and not the side's commit.

On the real path the defect does not show today. A second probe listed, for each taken text, `git log --no-merges v<release>..v0.50.2 -- <the text's paths and each path the command names as a rename's new one>` against the hashes the command printed for it. Every text matched. Ranges that #700 and each later settle read can hold such a branch, since AgenticSeal merges work branches (29 of the 130 commits from `v0.38.4` to `v0.50.2` are merges, `frame/design.md` *Grounding*).

The fix below keeps listing a path that a rename left, and is no mechanism replacement: the walk, the order, the removal's line and the added files' section stay as they are. A path a later commit adds outright under the old name is an unrelated file, and the fix stops following the old name there. A removal on one branch beside a change on another is left as it stands. Git cannot merge that change into anything, and the merge's resolution, which the list never names, decides what survives. The fix pass judges whether that part of the class needs more. A copy of the command with the `walk` below lists the side's commit on the stand-in, and prints on the real path to 0.50.2 the same bytes as the command at the target (`## Probes`).

```js
function walk(commits, from) {
  const at = new Set(from);
  // A path a rename left. A commit of a branch made before the rename can still change it, dated after the rename, and the merge carries the change to the new name.
  const left = new Set();
  const reached = new Set(from);
  /** @type {string[]} */
  const lines = [];
  for (const commit of commits) {
    /** @type {string[]} */
    const parts = [];
    // A path the text stands at was no path the commit added, and a rename's new path is no path the commit changed beside the rename.
    for (const change of commit.changes) {
      // A path the commit adds outright under a name a rename left is another file.
      if (change.status === "A") left.delete(change.path);
      if (!at.has(change.path) && !left.has(change.path)) continue;
      if (change.status === "R") {
        const to = /** @type {string} */ (change.to);
        parts.push(`${code(change.path)} renamed to ${code(to)}`);
        at.delete(change.path);
        left.add(change.path);
        at.add(to);
        reached.add(to);
      } else if (change.status === "D") {
        const folder = posix.dirname(change.path);
        const added = commit.changes.filter(({ status, path }) => status === "A" && posix.dirname(path) === folder).map(({ path }) => path);
        parts.push(`${code(change.path)} removed, ${added.length === 0 ? "with no file added in its folder" : `with ${named(added)} added in its folder`}`);
        at.delete(change.path);
        left.delete(change.path);
      } else parts.push(`${code(change.path)} changed`);
    }
    if (parts.length > 0) lines.push(`- ${code(commit.hash)} ${commit.date}, ${parts.join(", ")}: ${commit.subject}`);
  }
  return { lines, reached };
}
```

The case the fix owes, in the world of `apps/desktop/test/agenticseal-changes.test.ts`. It is a sketch: the fix pass checks that the merge takes the change with no conflict.

```ts
// In built(): add "agents/side.md" to the files of the base commit, and after `git(repo, "tag", "v1.0.0")`:
git(repo, "branch", "parallel");
// In the commit "old becomes new", beside the move of agents/old.md:
git(repo, "mv", "agents/side.md", "agents/beside.md");
// After mergeOn(repo, 5, "skewed"):
git(repo, "checkout", "--quiet", "parallel");
writeFileSync(join(repo, "agents/side.md"), `${body("agents/side.md")}a rule fixed beside the rename\n`);
const beside = commitOn(repo, 5, "side changes beside its rename"); // NAME NOT IN TREE: a new key of `hashes`
git(repo, "checkout", "--quiet", "main");
mergeOn(repo, 5, "parallel");
// TAKEN gains "agents/beside.md": { from: ["agents/side.md"], release: "1.0.0" }, and listUpTo120 gains, after the section of agents/a.md:
"## agents/beside.md",
"",
"Weighed up to 1.0.0, from `agents/side.md`.",
"",
`- \`${hashes.moved}\` 2026-01-04, \`agents/side.md\` renamed to \`agents/beside.md\`: old becomes new`,
`- \`${hashes.beside}\` 2026-01-05, \`agents/side.md\` changed: side changes beside its rename`,
"",
// The case of --to 1.0.0 then counts 9 sections, 8 of them texts.
```

```iadd
verdict: fixed 5487551d
answer: Fixed with the proofer's `walk`, read against the frame and the code first: it changes the body of `walk` and adds no unit, and it keeps the walk, the order, the removal's line and the added files' section. The replaced lines decided each commit's changes by `at.has(change.path)`. What they handle, each read from those lines: a change to a path the text stands at (kept, held by the cases of `agents/a.md` and `skills/two/SKILL.md`), a rename of such a path (kept, `agents/renamed.md`), a removal of such a path with the files added in its folder (kept, `docs/forms/kept.md` and `skills/dropped.md`), a path added outright after a removal (kept, `docs/forms/gone.md` comes back and changes, and the list stops at the removal), and a path the text never stood at (kept, the commits of `README.md`). The defect is the one dropped item: a commit dated after the rename that changes the old path. The decision on a removal beside a change on another branch is that it is covered the same way: a removal puts the path into `left` as a rename does, so a commit of a branch forked before the removal that changes the removed path is listed after the removal. Grounds: such a commit is the only way a path that no longer exists is changed, git cannot merge the change into anything, and the merge's resolution, which the list never names, decides whether the change survives, so a list that leaves it out can lose a fix and one that names it only asks a work item to weigh it. A path the commit adds outright is another file and leaves `left`. The decision stands in the changelog sentence this pass adds to `changelog.md`, in the comment of `walk`, and in the case of `skills/dropped.md` in `apps/desktop/test/agenticseal-changes.test.ts`. It contradicts one sentence of `frame/design.md`, H2 and S7 ("that path lists nothing after it"), which holds for a linear history and not for a branch forked before the removal, and which this pass does not fold: the orchestrator folds it. Cases: `agents/beside.md` (the rename) and the line under `skills/dropped.md` (the removal) in the first case of the list's describe block, each from a branch `parallel` forked at `v1.0.0` and merged with the removal's conflict resolved as a removal. Seen red: `git stash` of the script alone, the file run under `node scripts/test-in-electron.mjs test/agenticseal-changes.test.ts`, 3 cases failed (the three that read `listUpTo120`) with the two new lines missing from the output. `agentic mutate scripts/agenticseal-changes.mjs` over five mutants of the fix (the added-path `left.delete` removed, the rename's `left.add` removed, the removal's `left.add` removed, the guard `!left.has` removed, and the line-285 mutant of finding 2): 5 red, 0 SURVIVED. The real path: the command on the clone at `v0.50.2` with `--to 0.50.2` exits 0, prints nothing on standard error, and `diff` of its output with `phase-2/real-path-0.50.2.md` prints nothing.
```

### 2. No case holds that a text with no change in its range says it has nothing to weigh

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/agenticseal-changes.test.ts:254-259`, `scripts/agenticseal-changes.mjs:285`
evidence: executed `grep -n 'Nothing to weigh' apps/desktop/test/agenticseal-changes.test.ts` at the target, and `node scripts/test-in-electron.mjs test/agenticseal-changes.test.ts` in `apps/desktop` with `scripts/agenticseal-changes.mjs:285` mutated (the row of `## Probes`); read `apps/desktop/test/agenticseal-changes.test.ts:53-64`, `apps/desktop/test/agenticseal-changes.test.ts:164-224`, `apps/desktop/test/agenticseal-changes.test.ts:233-259`
```

Why it matters: S8's second sentence, which the fold at `9378789c` wrote from phase 2's gap, promises that a text whose release precedes `--to`, and whose paths no commit of the range changed, gets the line `Nothing to weigh up to <release>.` The settle and #700's framer read an empty section as something else, or as a fault of the command. S8's *Verifiable how* cell names the cases of *Scope* item 6.

The grounds. The search printed four expectations of the line, at `:205`, `:211`, `:240` and `:246`. Each is for a text whose release equals `--to` or comes after it: `templates/later.md` (1.3.0) and `templates/t.md` (1.2.0) against `--to 1.2.0`, and every text against `--to 1.0.0`. In those runs `logs.get(release)` is `undefined` (`scripts/agenticseal-changes.mjs:277`, `:282-283`), so the line comes from the first sentence of S8, whatever `:285` tests. The case of `--to 1.10.0` (`:254-259`) runs the one text that fits the second sentence, `templates/t.md` at 1.2.0, whose path no commit after `v1.2.0` changes. That case reads only the section of `templates/later.md`. So a change of `:285` that prints the line only where no log was read, for example `commits === undefined ? [...] : walked.lines`, leaves an empty section for `templates/t.md` and turns no case red. The round ran that mutant in its clone against the case file, and all 9 cases passed (`## Probes`).

```ts
  it("reads each number of a release as a number, so 1.3.0 comes before 1.10.0, and says a text whose range changed none of its paths has nothing to weigh (S5 and S8)", async () => {
    const copy = await stand.copy(cleanups);
    const ran = changes(copy.top, ["--repo", copy.repo, "--to", "1.10.0"], copy.base);
    expect([ran.status, ran.stderr]).toEqual([0, ""]);
    expect(ran.stdout).toContain(`## templates/later.md\n\nWeighed up to 1.3.0, from \`templates/later.md\`.\n\n- \`${copy.hashes.tenth}\` 2026-01-13, \`templates/later.md\` changed: the later template changes again\n\n`);
    // templates/t.md stands at 1.2.0, before 1.10.0, and no commit after v1.2.0 changes it.
    expect(ran.stdout).toContain("## templates/t.md\n\nWeighed up to 1.2.0, from `templates/t.md`.\n\nNothing to weigh up to 1.10.0.\n");
  });
```

```iadd
verdict: fixed 5487551d
answer: Fixed with the expect the round gave: the case of `--to 1.10.0` now also expects `## templates/t.md` with `Nothing to weigh up to 1.10.0.`, a text whose release 1.2.0 precedes `--to` and whose path no commit of the range changed. It changes no unit. Seen red with only its guard removed: `agentic mutate` replacing `walked.lines.length === 0 ?` by `commits === undefined ?` at `scripts/agenticseal-changes.mjs` was red (exit 1, the case's failing line is the new expect) and 0 mutants survived over the five mutants of both findings. Which sentence of the phase record the fixes make false of HEAD: none. The read of the range ran at `d7e132ea`, the changelog commit after the fix commit `5487551d`: `agentic range agentory/threads/1796339492-nothing-records-which-agenticseal-changes-the-bundle-took --from 9378789c --out <scratch>/fix-1/range2.md --fix-pass` printed `wrote: <scratch>/fix-1/range2.md, 528 lines` and `bound: 40 lines; no hunk prints a line of its paragraph or unit further than 40 lines from its own lines on either side`, and it was read to line 528. Each statement the read leaves standing: the changelog sentence the pass added and the `walk` comment state the decision; `frame/design.md` H2 and S7 ("that path lists nothing after it") stand outside the range's hunks and are named for the orchestrator's fold. The finding's `evidence:` search listed no place other than the files above.
```

## Confirmations

What matched: H1, the record. `apps/desktop/role-bundle/taken.json:1-26` holds the keys `taken` and `own` alone. It holds the 21 taken entries and the 2 `own` members of H1's initial content, each `from` and `release` as H1 lists them, the four renamed ones from their AgenticSeal paths among them. The 23 files of the four folders at the target are those 23 entries (`role-bundle-taken.test.ts:63-67` reads it so). Read, and the command's run on the real path, which refuses a `from` the release's tag does not hold, exited 0 (`## Probes`).

What matched: S1 to S4, the case of *Scope* item 3. `apps/desktop/test/role-bundle-taken.test.ts:37-56` names each fault of S1 to S4 by its file or entry. `:69-82` passes faulty records in memory, so each refusal stays able to fail without an edit of the tree. Phase 1 states how they were seen red (`trail/phases/phase-1.md`). Read.

What matched: H2, the command's interface and output, against `scripts/agenticseal-changes.mjs:72-93` (the arguments), `:103-124` (the record), `:250-304` (the list and its refusals) and `:306-320` (the exit status and standard error). It walks from the record's paths with `-M`, `--no-merges`, `--date-order` and `--reverse` (`:169`). The removal's line names each path the commit added outright in the folder (`:228-232`). The added files are read from the two tags' trees, and a rename's new path counts as added (`:288-302`). The case file's world holds S5 to S12 and S15 at `apps/desktop/test/agenticseal-changes.test.ts:227-334`, except the part of S8 that finding 2 names. Read.

What matched: S6, S7 and S15 on the real path, which phase 2's *Verified by* cell gives the build. The round ran the command on the AgenticSeal clone at `v0.50.2` with `--to 0.50.2`. It exited 0 with nothing on standard error and printed 301 lines. `agents/inspector.md` lists the rename at `801465cb` among 17 commits. `docs/forms/the-inspection.md` lists the removal of `docs/forms/the-guarantee.md` with `docs/forms/the-inspection.md` added in its folder. The last section names 28 files, `skills/implement/framing.md` at `72e6ffd0` among them. Executed (`## Probes`). The probe against each text's path log found no commit the command missed on this range.

What matched: H4 and S13, the version move. `apps/desktop/package.json:3` reads `0.4.0`. `.github/workflows/owlery-inspection.yml:33-39` names the step `the check, at Owlery 0.4.0` and clones `--branch v0.4.0`, falling back to `--branch release/v0.4.0`, in commit `49bc3cc9`, which adds `changelog.md`. `git grep -n '0\.3\.4' -- ':!agentory' ':!docs/roadmap*.md'` at the target prints nothing, so no other file states the old version. Executed.

What matched: *Scope* items 2, 4 and 7. `apps/desktop/role-bundle/README.md:27` cites `taken.json` and the command, keeps the source's address and the licence, and no longer states any file's release. `apps/desktop/test/role-bundle.test.ts` drops the pins of the per-file sentences and names `taken.json` among the files beside the four folders. Phase 1's departure 1 kept the framer stage's case with its pins of the launches, and dropped only its three provenance sentences. The title that `## Removes` names stands nowhere in the file, so the row still says what the pull request removes. `scripts/suite-reads.mjs` names both new case files as readers. The provenance search of *Grounding*, run at the target, prints only the places the frame leaves (`pr-check/`, its cases, and the policy documents). Read, and the search executed.

What matched: *Done when* items 1, 2 and 4 hold in the tree, through H1, H2 and the case of *Scope* item 3. Item 3 is the rule of `## Rule changes` item 3. The settle applies it, and `gaps.md` `## Not verified` names the orchestrator for it. Read.

What matched: the labels of the build. `gaps.md` labels the broad gate and the settle's application unverified and names the orchestrator for each. Read.

The frame placed the command in a module of its own (*Scope* item 5, `chosen` row 7). Its logic stands in `scripts/agenticseal-changes.mjs` alone, and the diff adds none of it to another file. Read.

Each new test file covers a subject no earlier case covered. `role-bundle-taken.test.ts` holds the record. `agenticseal-changes.test.ts` holds the command. No case in `role-bundle.test.ts` duplicates them. Read.

One subject: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` in the clone named no file: "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.4.0." `apps/desktop/test/agenticseal-changes.test.ts` (335 lines) and `apps/desktop/test/role-bundle-taken.test.ts` (83 lines) stand under the guide. `apps/desktop/test/role-bundle.test.ts` shrank. Executed.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck. The round ran only the four case files that `## Probes` names, which passed. The suite stays `unverified` | `gaps.md` `## Not verified`, row 1 | the orchestrator, in the broad gate |
| Whether the failure of the case of `test/work-item-form.test.ts` in phase 2's run of the built-app files was one of load, as phase 2 judges. The phase changed only the version among the paths that case reads | `trail/phases/phase-2.md`, the second bullet of *Other facts* | the orchestrator, in its run of the built-app files and the broad gate |
| S14 and *Done when* item 3: a settle names the list and marks each change as taken, filed or left | `frame/design.md` `## Rule changes` item 3 | the orchestrator, at the settle of the release this work merges into |

## Probes

| Command | Result |
|---|---|
| `node scripts/agenticseal-changes.mjs --repo <the phase 2 AgenticSeal clone> --to 0.50.2`, from the clone's top | exit 0, standard error empty, 301 lines. 17 commits under `agents/inspector.md` with the rename at `801465cb`. The removal at `801465cb` under `docs/forms/the-inspection.md`. 28 files in the last section, `skills/implement/framing.md` at `72e6ffd0` among them |
| `sh test_tmp_missed_commits.sh`: for each taken text, `git log --no-merges --format=%h v<release>..v0.50.2 -- <its from paths and each rename's new path the list names>` against the hashes the command listed | every one of the 21 texts matched: no commit in the path log that the list lacks, and the same count in both |
| `sh test_tmp_parallel_rename.sh`: a stand-in for AgenticSeal where a side branch changes `agents/sealer.md` on 2026-01-05, the main line renames it to `agents/inspector.md` on 2026-01-03, and the side merges on 2026-01-06 | `agents/inspector.md` at `v1.1.0` holds the side's line, and the command exited 0 listing the rename alone, without the side's commit (finding 1) |
| `node test_tmp_fixed.mjs`, a copy of the command in the round's scratch folder with finding 1's `walk` pasted in, on the stand-in of the row above and on the AgenticSeal clone with `--to 0.50.2` | on the stand-in it lists the side's commit as `agents/sealer.md` changed, after the rename. On the clone it exits 0, and its output equals the command's at the target, byte for byte (`diff` printed nothing) |
| `node scripts/test-in-electron.mjs test/agenticseal-changes.test.ts test/role-bundle-taken.test.ts test/role-bundle.test.ts test/records-place-workflow.test.ts` in `apps/desktop` of the clone at the target | 4 files and 56 cases passed |
| The same runner on `test/agenticseal-changes.test.ts` alone, with `scripts/agenticseal-changes.mjs:285` reading `commits === undefined ?` in place of `walked.lines.length === 0 ?`, then restored | 9 cases passed: the mutant survives (finding 2). `git status` in the clone was clean after the restore |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` | named no file |
| `git grep -n '0\.3\.4' -- ':!agentory' ':!docs/roadmap*.md'` | printed nothing |
