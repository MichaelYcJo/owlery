# Review round 3: 1796339492-nothing-records-which-agenticseal-changes-the-bundle-took

```iadd
target: 93441263, fixes 3dcb28bb..93441263
```

This is a verifying round. It read the diff `3dcb28bb..93441263` in a clone made with `git clone --no-local` of the branch's worktree, checked out at `93441263`, with the base `origin/release/v0.4.0` at `6cfd2936`. The range holds the fix commit `02b73fe7`, the comment fix `b71a5480`, the close `8dc04669` and the fold `93441263` of `frame/design.md` H2, S6, S7 and *Scope* item 6. The range holds no merge of the base. The round read `routing.md`, the frame, `gaps.md`, `changelog.md`, both phase records and the records of rounds 1 and 2 whole at the target. The work item declares no `agentory/parity.json`.

Facts carried from earlier records and not re-established: the AgenticSeal clone at tag `v0.50.2` (`b4a449b6`) that phase 2 made is the clone the real path reads, and phase 2's output on it is the scratch file `phase-2/real-path-0.50.2.md`. Every verdict below was reached at the target.

The round holds the fixes to the frame's promises and the issue's *Done when* lines, as the spawn prompt states the owner's rule of 2026-11-30. It does not judge the wording of the frame or of the records, beyond a statement that contradicts the tree. By the owner's rule of 2026-12-01, a finding is raised as `must` only where it breaks a promise the frame states or changes the output on AgenticSeal's real range. A further edge case outside the frame's promise stands below as a follow-up candidate.

## Findings

### 1. No case holds S7's promise that a removed path a merge keeps, changed later on the main line, is listed

```iadd
severity: must
kind: promise not shown
location: `apps/desktop/test/agenticseal-changes.test.ts:72-159`, `apps/desktop/test/agenticseal-changes.test.ts:201-275`, `apps/desktop/test/agenticseal-changes.test.ts:286-292`
evidence: executed `sh test_tmp_merge_keeps.sh`, `node scripts/test-in-electron.mjs test/agenticseal-changes.test.ts` in `apps/desktop` with the mutant below, and `sh test_tmp_case_red_green.sh`, all in the round's scratch folder (rows of `## Probes`); read `scripts/agenticseal-changes.mjs:249-276`
reopens: round-2#1
recurs: round-2#1
```

Why it matters: the fold at `93441263` wrote a new promise into S7: "a removed path that a merge keeps, changed later on the main line, is listed as a change to the text". It also wrote into *Scope* item 6 that the cases build "a removed path that a merge keeps". The code keeps the promise, but no case holds it. A later change to `walk` can drop such a commit with every case green, and that commit is a change to the text's own file. Losing such a change unseen is what #545 exists to prevent (*Done when* item 2). S7's *Verifiable how* cell names *Scope* item 6's cases, and those cases do not build this history.

The grounds. Round 2's finding 1 was closed `fixed 02b73fe7`. Its `answer:` lists what the replaced lines handled. Item (9) is "A removed path that a merge keeps, changed later on the main line, is listed". The answer calls it "kept, through the same arm as item 3", and says the line of `besideRemoval` holds that arm against the mutant that skips a path with no put. The close holds for the defect round 2 found. The round re-ran round 2's probe world `round-2/readd-world-3` with the target's script. The branch's commit is listed under `skills/x.md` and `agents/renamed.md`, and neither main-line change of the other files is listed (`## Probes`). But item (9) is a kept item that no case holds, which `skills/code-review/SKILL.md` *A close is confirmed only where the fix covered its class* makes a finding.

The world of `built()` holds no path that the main line removes and a merge then keeps. In the merge of `parallel`, `skills/dropped.md` is resolved as a removal. `docs/forms/gone.md` and `agents/side.md` are resolved to the main line's other file (`apps/desktop/test/agenticseal-changes.test.ts:123-125`). So `besideRemoval` tells a branch commit from the main line, and no case tells a main-line commit made after the merge kept the text's file. The round planted the rule that the old S7 stated ("lists no later commit of the line for that path"), and that the fold reversed. A path a rename or a removal left, with no put in the commit's ancestry, is then the text's only where the commit does not descend from the commit that left the path:

```js
// scripts/agenticseal-changes.mjs, the mutant: leftBy records the commit of each rename or removal that put a path in `left`
const text = left.has(change.path) ? (last === undefined ? !above.has(leftBy.get(change.path)) : last.text) : at.has(change.path);
```

All 9 cases passed against that mutant. On the stand-in of `test_tmp_merge_keeps.sh`, the target lists the main line's change made after the merge, and the mutant drops it. The behaviour stays the same on the real path, where no text's path is removed and kept by a merge in `v0.38.4..v0.50.2`. The ground is the frame's promise, not the real output.

The fix adds one text to the world: a path that the main line removes, the branch changes, the merge keeps, and the main line changes later. The round applied it to a second clone at the target. With the target's script the file passed, 9 cases. With the mutant above, the three cases that read `listUpTo120` failed on the missing line of `later` under `## skills/kept.md` (`## Probes`). The fix pass also owes the file's opening comment (`apps/desktop/test/agenticseal-changes.test.ts:1-20`), which names what the world holds. The search `git grep -n -E 'merge keeps|a merge kept|merge undoes|kept it'` over `scripts`, `apps/desktop/test`, `docs` and the work item's records outside `trail/` printed only `frame/design.md:46` (*Scope* item 6) and `:69` (S7) for this fact. Both state what the fix makes true. The search is a sample, since a statement in other words escapes it.

```ts
// apps/desktop/test/agenticseal-changes.test.ts
// TAKEN.taken gains, after "skills/dropped.md":
    "skills/kept.md": { from: ["skills/kept.md"], release: "1.0.0" },
// built(): the base commit's files gain "skills/kept.md", after "skills/dropped.md".
// The removal of 2026-01-06 removes it too:
  git(repo, "rm", "--quiet", "docs/forms/gone.md", "skills/dropped.md", "skills/kept.md");
// On the branch `parallel`, before `const besideRemoval = commitOn(repo, 7, ...)`:
  write(repo, "skills/kept.md", `${body("skills/kept.md")}a rule fixed beside the removal the merge undoes\n`);
// In the merge of `parallel`, after `git(repo, "rm", "--quiet", "skills/dropped.md")`:
  // The merge keeps the branch's skills/kept.md, a path the main line removed.
  git(repo, "add", "skills/kept.md");
// Before `const later = commitOn(repo, 10, "a later template")`:
  write(repo, "skills/kept.md", body("skills/kept.md, changed after the merge kept it"));
// listUpTo120, after the section of skills/dropped.md:
    "## skills/kept.md",
    "",
    "Weighed up to 1.0.0, from `skills/kept.md`.",
    "",
    `- \`${hashes.removed}\` 2026-01-06, \`skills/kept.md\` removed, with no file added in its folder: gone goes`,
    `- \`${hashes.besideRemoval}\` 2026-01-07, \`skills/kept.md\` changed: dropped changes beside its removal`,
    // A removed path that a merge keeps, changed later on the main line, is a change of the text (S7).
    `- \`${hashes.later}\` 2026-01-10, \`skills/kept.md\` changed: a later template`,
    "",
// The case of --to 1.0.0 counts one section more:
    expect(sections).toHaveLength(10);
    for (const section of sections.slice(0, 9)) expect(section, section).toMatch(/\n\nNothing to weigh up to 1\.0\.0\.\n$/u);
    expect(sections[9]).toMatch(/^Files AgenticSeal added that no taken text records\n\n[^\n]+\n\nNone stands\.\n$/u);
```

```iadd
verdict: fixed e55a9baf
location: `apps/desktop/test/agenticseal-changes.test.ts:128`, `apps/desktop/test/agenticseal-changes.test.ts:259`
answer: Fixed as the paste-ready fix reads, which was read first against S7, *Scope* item 6 and the tree and wrote no count or universal of its own. The world of `built()` gains `skills/kept.md`, which the main line removes on 2026-01-06, the branch `parallel` changes on 2026-01-07, the merge keeps with `git add`, and the main line changes on 2026-01-10. `listUpTo120` lists the removal, the branch's commit and the later main-line change under `## skills/kept.md`, and the `--to 1.0.0` case counts 10 sections. The test file's opening comment names the history. The fix pass also rewrote the module's opening comment at `scripts/agenticseal-changes.mjs:23-29`, round 3's follow-up candidate 2, which said a left path is followed no further on the line that left it. It now says a rename or a removal alone does not stop the walk and that a commit is listed where the file it changes is the text's, which a branch forked before, a merge or a rename kept or brought back. The command's behaviour is unchanged: the command on the AgenticSeal clone with `--to 0.50.2` exited 0 with nothing on standard error and its output equals `real-path-0.50.2.md` by `diff`. Red shown: with the round's mutant in the script (`leftBy` records the commit of each rename or removal, and a left path with no put in the ancestry is the text's only where the commit does not descend from it), 3 cases failed, the three that read `listUpTo120`, each on the missing line `913470c` 2026-01-10 `skills/kept.md` changed: a later template; with the fix, 9 cases passed. The script was then restored from the pass's own copy. The search `git grep -n -E 'no further|merge keeps|a merge kept|kept it'` over `scripts`, `apps/desktop/test` and `docs` prints the case's own comments and, at `apps/desktop/test/agenticseal-changes.test.ts:241`, a comment on the other file that comes back at `docs/forms/gone.md`, which stands because the walk follows that other file no further. The records outside `trail/` were not searched again, since *Scope* item 6 and S7 state what the fix makes true.
```

## Confirmations

What matched: the part of round 2's finding 1 that the fix covers. `walk` decides whose file a commit changes at a path that was left by the commit's ancestry, reading the parents of the whole range, merges among them (`scripts/agenticseal-changes.mjs:173-185`, `:238-256`). The line of `besideReturn` under `docs/forms/kept.md` holds a branch commit dated after another file's add. The absence of the main line's change of `agents/side.md` under `agents/beside.md` holds another file renamed to a left path. The lines of `back` and `later` under `agents/renamed.md` hold the text renamed back. Executed: the case file passed at the target, 9 cases, and round 2's probe world `readd-world-3`, re-run with the target's script, lists what round 2's fixed copy listed. The round did not re-run the fix pass's 13 mutants. It ran the one mutant of finding 1, which survived.

What matched: the fold at `93441263` states in H2, S6 and S7 what `walk` does at the target. The last put the changing commit descends from decides, a rename back is the text, another file added or renamed there is not, and with no such put the change is the text's (`scripts/agenticseal-changes.mjs:249-256`). Read.

What matched: H2's sentence that the case placed outside, issue #798, has no such history in `v0.38.4..v0.50.2`. Issue #798 is open with that title. `git log --no-merges --diff-filter=A v<release>..v0.50.2 -- <path>` on every `from` path of `taken.json` printed nothing. On the two paths the walk reaches by a rename, `agents/inspector.md` and `templates/records/sdd-inspection.md`, it printed only the rename commit `801465cb`. Executed.

What matched: the real path to 0.50.2. The command at the target, run on the AgenticSeal clone at `v0.50.2`, exited 0 with nothing on standard error. Its 301 lines equal phase 2's output byte for byte (`diff` printed nothing). Executed.

What matched: the fix diff changes no `gaps.md` row and removes none, and `changelog.md:7` states what `walk` does at the target. The second git call, `git log --format=%H %P` over the same range, reads the same tags as the first and fails through the same refusal. The refusal case at `apps/desktop/test/agenticseal-changes.test.ts:356` reads the first call's new `--format`. Read.

What matched: the command's logic stays in `scripts/agenticseal-changes.mjs` (*Scope* item 5), and the fix adds none of it to another file. The fix pass extended the world of the existing case, and added no case that duplicates another of its group. Read.

One subject: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` in the clone named no file: "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.4.0." `agentory/config.json` holds no `File length` key, and the diff does not change one. Executed.

Follow-up candidates, none of them a broken promise or a change on the real range:

1. Two puts at one left path, each on its own branch, can both stand in a commit's ancestry with neither descending from the other. `walk` then takes the one that comes later in the date order (`scripts/agenticseal-changes.mjs:253`), and H2's "the last one the changing commit descends from" does not say which one that is. The merge's resolution decides which file survives.
2. The module's opening comment (`scripts/agenticseal-changes.mjs:23-27`) says a left path "is followed no further on the line that left it". S7 now lists a main-line change made after a merge kept the path. Only the next person who edits the comment reads it.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck. The round ran only `test/agenticseal-changes.test.ts`, which passed at the target. The suite stays `unverified` | `gaps.md` `## Not verified`, row 1 | the orchestrator, in the broad gate |
| S14 and *Done when* item 3: a settle names the list and marks each change as taken, filed or left | `frame/design.md` `## Rule changes` item 3; `gaps.md` `## Not verified`, row 2 | the orchestrator, at the settle of the release this work merges into |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` in the clone | named no file |
| `node scripts/agenticseal-changes.mjs --repo <the phase 2 AgenticSeal clone> --to 0.50.2` at the target | exit 0, standard error empty, 301 lines; `diff` with `phase-2/real-path-0.50.2.md` printed nothing |
| `node scripts/test-in-electron.mjs test/agenticseal-changes.test.ts` in `apps/desktop` at the target | 1 file, 9 cases passed |
| The target's script on round 2's probe world `readd-world-3` | the branch's commit `7020ed5` listed under `agents/renamed.md`, `skills/k.md` and `skills/x.md`; neither main-line change of the other files listed; under `skills/k.md` the removal, the branch's commit and the main-line change |
| `sh test_tmp_merge_keeps.sh`: a stand-in where the main line removes `skills/k.md` on 2026-01-02, a branch changes it on 2026-01-03, the merge keeps the branch's file, and the main line changes it on 2026-01-05; run with the target's script and with the mutant of finding 1 | the target lists the removal, the branch's commit and the main-line change. The mutant lists the first two and drops the main-line change |
| The same runner on `test/agenticseal-changes.test.ts` with the mutant of finding 1 in the clone's script; then `git checkout` of the script | 9 cases passed: the mutant survives (finding 1). The clone was clean after the restore |
| `sh test_tmp_case_red_green.sh`: the case of finding 1 applied to a second clone at the target, run with the target's script and then with the mutant; then `git checkout` of the script | with the target's script, 9 cases passed. With the mutant, 3 failed, the three that read `listUpTo120`, each on the missing line of `later` under `## skills/kept.md` |
| `git log --no-merges --diff-filter=A v<release>..v0.50.2 -- <path>` in the AgenticSeal clone, for every `from` path of `taken.json` and the two paths the walk reaches by a rename | nothing for the `from` paths; only `801465cb`, the rename, for `agents/inspector.md` and `templates/records/sdd-inspection.md` |
