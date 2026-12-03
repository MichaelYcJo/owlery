# Review round 1: 1796304196-the-check-refuses-the-plugin-line-of-a-gate-record

```iadd
target: 48b35402 against origin/release/v0.3.4
```

The work item has no frame, so stage 1 held the build to issue #734's *Done when*, which `routing.md` names as the plan, and to the policy documents. Nothing was carried from an earlier round: this is the first, and the work item has no phase record.

## Findings

### 1. The broad gate's own reader of the newest run still reads a run block with a `plugin:` line as no run, so after a merge of the base it runs the suite where only documents changed

```iadd
severity: should
kind: unforeseen defect
location: `scripts/gate.mjs:135`, `scripts/gate.mjs:154`, `scripts/gate.mjs:139`, `scripts/gate.mjs:17`, `apps/desktop/test/repository-gate.test.ts:198`
evidence: read `scripts/gate.mjs:135`, `scripts/gate.mjs:141-157`, `scripts/gate.mjs:200-210`, `scripts/gate.mjs:277-288`, `apps/desktop/test/repository-gate.test.ts:236-246`; executed `git grep -n -F -e 'run block of one line' -e 'is a run line' -e 'holds a second line' -- scripts apps docs CLAUDE.md` and `git grep -n 'plugin:' -- scripts apps/desktop/test/repository-gate.test.ts`
```

Why it matters: the build makes two readers of a gate record take the `plugin:` line, and a third reader in this repository does not. `scripts/gate.mjs` is the `Broad gate` command of `agentory/config.json`. Before it runs the suite, `newestRun` (`scripts/gate.mjs:200`) takes the commit of the work item's newest run as the base of the change, so a merge of the base that brought documents alone runs no suite. `lastRun` reads that run by hand. At `scripts/gate.mjs:154` it returns null for any last block that does not hold exactly one line (`last.length !== 1`). AgenticSeal 0.50.0's `agentic gate --record` writes `plugin: <version>` as the last line of every run block it appends to an Owlery work item, because the copy that ran is never Owlery's own tree. Each such block is then read as no run, and `main` (`scripts/gate.mjs:277-288`) falls back to the nearest remote-tracking branch. The change since that branch holds the branch's own code, so the gate runs `pnpm -r run check`, which takes about five minutes, at every later run of the gate on that branch. CLAUDE.md *A heavy check runs where its input changed* says the broad gate runs again only where code changed after its run. The failure goes toward running the suite and never toward skipping it, so this is a cost and not a hole in the gate. It reaches #733 and #528 as soon as their branches merge the base, since `routing.md` says their gate records carry the line.

Claimed in `routing.md` *Why this way* and `gaps.md` *Scope confirmation*: "two readers", the check's and the daemon's. Found: `git grep` for the record's path (`gate.md`, `GATE_FILE`, `BROAD_GATE_FILE`) over the code lists one more reader that parses the block itself, `scripts/gate.mjs#lastRun`. Every other file listed reads the record through `pr-check/lib/fields.py#read` or `inspection-records.ts#readGate`, or only names its path. A path search is a sample (contract rule 12): a reader that reaches the file under another spelling of its path would escape it.

`apps/desktop/test/repository-gate.test.ts:244` pins the fallback for "a run block that holds a second line", using a `by: a person` line that no reader takes. That case is still right. No case holds the gate to the new spelling: the second `git grep` above prints nothing.

The searches print three statements of the one-line rule: `scripts/gate.mjs:17`, `scripts/gate.mjs:139` and the case name at `apps/desktop/test/repository-gate.test.ts:244`. The case name stays as it is. The fix below covers the other two, the reader, the helper that writes the record in the test, a new case, and the changelog:

```js
// scripts/gate.mjs, the header at lines 14-18
// of the work item's newest run, where the one routing of `agentory/threads/`
// whose `Branch` row names HEAD's branch, in the spelling of the template
// `| Branch | <name> |`, has a `trail/gate.md` whose last `iadd` block, as
// HEAD holds the file, is a run line `run: <commit> against <commit>` of a
// commit HEAD holds, alone or with the one `plugin:` line AgenticSeal's gate
// writes below it (`newestRun`). So a merge of the base after a run that

// scripts/gate.mjs, lines 134-155
/** The run line of a run block (`apps/desktop/src/daemon/record-blocks.ts#RUN_BLOCK`). */
const RUN_LINE = /^run: ([0-9a-f]{7,40}) against [0-9a-f]{7,40}$/u;
/** The `plugin:` line a run block may hold once below its run line, a release's version as `record-blocks.ts#RUN_BLOCK` spells it, which AgenticSeal 0.50.0's gate writes. */
const PLUGIN_LINE = /^plugin: (?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)$/u;

/**
 * The run line of the last `iadd` block of a gate record's text, or null
 * where the last block is not a run line alone or a run line with one
 * `plugin:` line below it, or a fence is left open.
 */
function lastRun(/** @type {string} */ text) {
  // ... the walk over the fences stays as it stands ...
  const last = blocks.at(-1);
  if (open !== null || last === undefined || last.length > 2) return null;
  if (last.length === 2 && !PLUGIN_LINE.test(last[1] ?? "")) return null;
  return RUN_LINE.exec(last[0] ?? "")?.[1] ?? null;
}
```

```ts
// apps/desktop/test/repository-gate.test.ts, the helper at line 198
  /** Commits the gate's record with one run block naming `commit`, as the daemon writes it, or with a `plugin:` line below the run line where `plugin` is given, as AgenticSeal 0.50.0's gate writes it, and gives the commit it names. */
  const ranAt = (repo: string, commit = git(repo, "rev-parse", "HEAD").trim(), plugin: string | null = null): string => {
    write(repo, RUN_AT, `# Broad gate: 1-x\n\n\`\`\`iadd\nrun: ${commit} against ${git(repo, "rev-parse", RELEASE).trim()}\n${plugin === null ? "" : `plugin: ${plugin}\n`}\`\`\`\n`);
    commitAll(repo, "chore: record the broad gate's run");
    return commit;
  };

// a new case in the same describe, after the case at line 214
  it("names the run's commit as the base where its run block holds the plugin line AgenticSeal 0.50.0's gate writes, so a merge of the base that brought documents alone runs no suite (#734)", async () => {
    const copy = await repository.copy(cleanups);
    routed(copy.repo);
    write(copy.repo, "apps/desktop/src/x.ts", "export const x = 5;\n");
    commitAll(copy.repo, "feat: the branch's code");
    const run = ranAt(copy.repo, undefined, "0.50.0");
    mergedRelease(copy.repo, (repo) => write(repo, "CLAUDE.md", "# Notes\n\nA heavy check runs where its input changed.\n"));
    expect(gate(copy)).toEqual({ status: 0, stdout: `${LEG}${GREW_NONE}${SINCE_RUN(run)} is 2 paths, each a document the suite does not read, so the suite did not run.\n`, stderr: "", pnpm: [] });
  });

// and one more history in the case at line 236, beside "a run block that holds a second line"
      ["a run block whose plugin line names no release", (repo) => void ranAt(repo, undefined, "v0.50.0")],
```

One more bullet for `changelog.md`:

```markdown
- **The broad gate takes the newest run from a run block with a `plugin:` line** (`scripts/gate.mjs`), so a merge of the base that brought documents alone after a run AgenticSeal 0.50.0 recorded runs no suite.
```

The case's red is shown by reverting the `lastRun` change: with `last.length !== 1` back in place, the new case prints the nearest base's sentence and runs `pnpm -r run check`. The `gaps.md` *Scope confirmation* sentence "in both readers" is in no section a later step acts on, so the fix pass may leave it.

```iadd
verdict: fixed 37cf75c7
answer: `scripts/gate.mjs#lastRun` takes a last block that is a run line alone or a run line with one `plugin:` line below it, read by `PLUGIN_LINE` in the spelling of `record-blocks.ts#RUN_BLOCK`, and returns null for a block of more lines or a second line that is no such `plugin:` line; the header at lines 14-19 and the docstring say the same. `apps/desktop/test/repository-gate.test.ts` gains the round's case of a run block with `plugin: 0.50.0`, which failed before the change (the gate named the nearest base and ran the suite) and passes after it, and a history whose plugin line names no release, `v0.50.0`, among the cases that fall back to the nearest base. In `apps/desktop`, `node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts test/gate-reruns.test.ts test/repository-gate.test.ts`, the files `node apps/desktop/scripts/tests-reading.mjs scripts/gate.mjs apps/desktop/test/repository-gate.test.ts` lists, passed 4 files and 55 cases, and `pnpm run typecheck` exited 0. `changelog.md` gains the round's bullet, and `gaps.md` *Scope confirmation* and `routing.md` now name the three readers.
```

## Confirmations

What matched: `pr-check/lib/fields.py:315-337` reads a run block exactly as AgenticSeal 0.50.0's `lib/fields.py#RUN_BLOCK` reads one wherever the block holds no `grew:` line. The probe in `## Probes` read six run blocks with both readers and got the same blocks, the same refusal lines and the same refusal sentences: a valid line, the three values that name no release, a second line, a `plugin:` line above the `run:` line, an empty value, and `0.0.0`. The shape's `says` sentence is the same string in both readers. Executed.

What matched: the class of fields AgenticSeal 0.50.0's gate writes into a run block, listed by comparing the whole of `pr-check/lib/fields.py` at the target with 0.50.0's `lib/fields.py` (`diff`, executed). That comparison finds one more field, `grew:`, which Owlery's readers still refuse. 0.50.0 writes `grew:` only where `lib/file_length.py#read` reads a `File length` key in `agentory/config.json` (read: 0.50.0's `lib/file_length.py:304-330`, `skills/verify/scripts/gate_file.py:207-217`, `skills/verify/scripts/broad_gate.py:504-510`). Owlery's `agentory/config.json` has no such key, since `scripts/file-sizes.mjs` keeps the counts, so no gate writes that line here today. Every other difference makes Owlery's reader take more than 0.50.0's: the daemon's lines of a verdict block, and `confirms: none`.

What matched: the daemon reads the line through the changed `record-blocks.ts#RUN_BLOCK` alone, at `inspection-records.ts:104-115#readGate`. That function feeds `chain-records.ts#lastRun`, `chain/standing.ts:251`, `github.ts:497-504` (the body's *Broad gate* part, which now copies the `plugin:` line with the block), `inspection-sheet-records.ts` and `gateText` (`inspection-records.ts:170-186`). `gateText` now appends the daemon's own run below a block that holds the line where it refused the file before. `records-migration.ts:76` reads the earlier form's gate record with the same kind. The check reaches the line through `chain_check.py:2215#broad_gate` and `FIELDS.GATE`, and reads only `FIELDS.RUN` of the newest block (`chain_check.py:2220`). Read.

What matched: `apps/desktop/src/daemon/record-blocks.ts:234-242` spells the key, the count and the sentence as `pr-check/lib/fields.py:315-337` does, and the parity case `apps/desktop/test/record-blocks.test.ts:280-294` compares the two readers' blocks, groups, refusal lines and sentences on the three new fixtures. Read. This round did not run that case. The orchestrator's run over the 108 listed files at this commit is a claim, labelled in `## Not judged`.

What matched, with a correction to the build's account. The commit message claims: "The three fixtures of record-blocks.test.ts were seen red against both readers before the change". The probe found that the fixture "a run block whose plugin line names no release" is green against the base's reader. It refuses lines 3, 8 and 13 there too, with the sentence for a line that is no field, and the fixture asserts the lines only. So that fixture was not red before the change. It does pin the shape: with the shape loosened to `.*` the probe reads three blocks and no refusal. The fixture with two lines pins the count: raised to any number, it reads one block. The fixture with a valid line pins the key: the base refuses line 3. No finding stands on this: each guard has a fixture that fails without it, and the commit message is no record a later step acts on.

What matched: issue #734's *Done when* 1 is met in `pr-check/lib/fields.py`, and *Done when* 2 is met by the fixtures above, read through `fields.read`, which `chain_check.py#broad_gate` calls. `gaps.md` `## Not verified` names the orchestrator for *Done when* 3. Read.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.4`, run from the worktree's top, names no file: "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.3.4." Executed. So this round owes no one-subject line.

What matched: `changelog.md`, `routing.md` and `pr.md` say nothing the target contradicts that would lead their reader to act wrongly. The changelog names the two readers it changed and makes no claim about other readers. Read.

An installed Owlery app of an earlier build still refuses a gate record that holds the line until the release ships this change. That is the order of a release and not a defect of the diff.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The parity case and the 108 files the listing names for the three changed paths, at `48b35402`: 103 passed and 5 skipped, as the orchestrator's prompt and the commit message claim. This round ran no vitest file, because the clone holds no installed packages and an install is a heavy command | `apps/desktop/test/record-blocks.test.ts` | the orchestrator |
| The whole suite, the repository-wide lint and the typecheck in one run, labelled `unverified` here | the broad gate | the orchestrator, after the rounds |
| Whether #733's `records` check passes once this merges into the release branch (issue #734, *Done when* 3) | PR #733 | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `python3 -B -I test_tmp_plugin_line.py base=<the base's pr-check/lib> target=<clone>/pr-check/lib agenticseal-0.50.0=<plugin>/lib`, run once in the round's scratch directory, reading six run blocks with each reader, then with the target's `plugin:` shape loosened to `.*` and, separately, its count raised to any number | exit 0. The base refuses every block at its `plugin:` line as no field, the fixture with three bad values at lines 3, 8 and 13. The target and AgenticSeal 0.50.0 return the same blocks, refusal lines and sentences for all six. The loosened shape reads three blocks in the fixture with three bad values and one in the empty-value fixture. The raised count reads one block in the two-line fixture |
