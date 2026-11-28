# Review round 3: 1795860148-the-suite-is-layered-and-each-case-is-cheap

```iadd
target: 7ae1445c, fixes e2053795..7ae1445c
```

This is a verifying round. Its code is `git diff e2053795..7ae1445c`, which holds the fix commits `5d266c1e` (finding 1) and `9489e9ec` (findings 2 and 3), the record commit `2b58f8c1` and the close commit `7ae1445c`. The range holds no merge (`git log --merges e2053795..7ae1445c` printed nothing). The range changes no file under `apps/`, `pr-check/`, `scripts/` or `.github/`: it changes `docs/architecture.md`, `docs/product.md` and their twins, and the work item's records. The worktree of the branch stood clean at `7ae1445c` before this record. This round read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md` and `pr.md` whole at the target, and `trail/phases/phase-6.md` whole. No `pr.<lang>.md` stands, since the pull request's language is English. `<scratch>` is the session's scratchpad folder, and this round's scratch folder is `<scratch>/1795860148-the-suite-is-layered-and-each-case-is-cheap/round-3`. The round ran no test file: the range changes no code and no case, and the coordinates of `trail/phases/phase-6.md` *The check lines* name the test files as they stand at `5d266c1e`, which the range leaves unchanged.

Carried from round 2 as coordinates, and not re-established here: the class of finding 1, the lines of `docs/` that named `chain.test.ts` or `daemon.test.ts` before phase 6, as `trail/phases/phase-6.md:21` lists it at `9d7c6235`; round 2's two edges on the chain side, `chain-gate:448` and `chain-inspection:276` for line 341, and `chain-inspection:367` and `:397` for the rename's rules; and the commit `76a3fcb1` of whole run M3. Re-established at the target: that the table's 53 rows are the lines of `docs/architecture.md`, `docs/iadd.md` and `docs/product.md` whose `check:` names one of the nine split files, with `docs/architecture.md:149`, which names none of them (`diff` of the two lists printed that row alone); the twins' `check:` lines; the documents' leg; and the listing of the `check:` targets.

## Findings

### 1. Phase 6's record says its listing of the daemon's cases is whole, and the listing leaves out six cases

```iadd
severity: should
location: `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/trail/phases/phase-6.md:27`
evidence: executed `grep -c -E '^\s*(describe|it|test)(\.each\([^)]*\))?(\.skip|\.only)?\(' <file>` against `grep -c -E '^\s*(describe|it|test)(\.(each|skip|only))*\(' <file>` and `grep -c -E '^\s*(describe|it|test)\b' <file>` over the nine split files in `apps/desktop/test`, and `git grep -n -F "read by title is whole"`; read `apps/desktop/test/daemon.test.ts:1283-1286`, `apps/desktop/test/daemon.test.ts:1769-1774`, `apps/desktop/test/daemon.test.ts:1962-1965`, `apps/desktop/test/daemon.test.ts:2034-2038`, `apps/desktop/test/daemon.test.ts:2254-2261`, `apps/desktop/test/daemon-word.test.ts:1013-1016`
regression: round-2#1
```

Why it matters: the paragraph gives the method "which the next round can repeat", and says that its listing "lists every case with its title" and that "the read by title is whole". A round that repeats the command reads a listing that is short of six cases, and takes it as whole on the record's word.

The unit is the paragraph at `trail/phases/phase-6.md:27`, which `5d266c1e` added. `frame/plan.md`'s row of phase 6 asks that the record list "each `check:` line it changed with the file it now names", and `frame/design.md` *Scope* item 14 asks that each line name "each file that holds a case of its rule"; the fix pass recorded a method that makes the list of cases whole and called it whole, and the defect came from its pattern, whose `(\.each\([^)]*\))?` matches an `it.each(` only where its table closes on the same line.

Claimed: the command lists every case with its title. Found: over `daemon.test.ts` it prints 164 lines, against 169 lines that open with `describe`, `it` or `test`, and over `daemon-word.test.ts` 48 against 49. The cases it leaves out are each an `it.each([` whose table spans lines: `daemon.test.ts:1283`, `:1769`, `:1962`, `:2034`, `:2254` and `daemon-word.test.ts:1013`. Over the five chain files and the other two daemon files the counts are equal. The pattern `'^\s*(describe|it|test)(\.(each|skip|only))*\('` prints every such line in each of the nine files. For such a case the title stands on the line that closes the table, `daemon.test.ts:1286`, `:1774`, `:1965`, `:2038`, `:2261` and `daemon-word.test.ts:1016`. Round 2's close of its finding 1 makes the same claim, "every title of the four daemon files"; it stands in a close block, which no fix rewrites, so the fix owes the phase record alone.

The six cases change no line of the table. This round read each title against the 53 rules: `daemon:1283` is of *permission requests*, which line 96 rests on and which names `daemon.test.ts`; `daemon:1962` and `:2034` are of *keeping the Mac awake*, line 39, which names it; `daemon:2254` is of *the caps on the machine*, line 484, which names it; `daemon-word:1013` launches a pane with the settings alone, line 168, which names `daemon-word.test.ts`; and `daemon:1769`, of *OutputBuffer*, holds the rule of no line of the table. So the fix is to the method's sentence alone. `git grep -n -F "read by title is whole"` printed `phase-6.md:27` alone, a sample on its words.

```markdown
phase-6.md:27, from "Its method, which the next round can repeat:" to "lists every case with its title;", becomes:
Its method, which the next round can repeat: `grep -n -E '^\s*(describe|it|test)(\.(each|skip|only))*\(' <file>` over `daemon.test.ts`, `daemon-inbox.test.ts`, `daemon-word.test.ts` and `daemon-work-items.test.ts` lists every case, and the title of an `it.each([` whose table spans lines stands on the line that closes the table;

phase-6.md:27, after "That search is on words and a sample; the read by title is whole.", add:
The pattern this pass ran, `(\.each\([^)]*\))?` in place of `(\.(each|skip|only))*`, left out the six cases whose table spans lines, `daemon:1283`, `:1769`, `:1962`, `:2034`, `:2254` and `daemon-word:1013`. Review round 3 read their titles against the lines, and each holds a rule whose line names its file, or the rule of no line of the table.
```

```iadd
verdict: fixed 0bf719f5
answer: The orchestrator applied the record's two fixes to `trail/phases/phase-6.md:27`: the pattern that lists every case, with the note on the six cases the earlier pattern left out. The fix touches the work item's records alone and changes no line's verdict, so it goes to the inspector, by the row *No fix that no round reads*, rather than to a fourth round.
location: `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/trail/phases/phase-6.md:27`
```

## Confirmations

```iadd
confirms: round-2#1
```
What holds: the three lines and their twins name the files round 2 gave them (read): `docs/architecture.md:293` and `docs/product.md:78` name `chain-gate.test.ts`, and `docs/architecture.md:323` names `chain-inspection.test.ts`, each in both editions. The fix pass's added location, `docs/architecture.md:90` and its twin, holds: `daemon-work-items:1361`, `:2214` and `:2492` each assert a headless session `failed` with `stopped: "request"` and the sentence of what stopped it, a removal, an archive or a delete (read `daemon-work-items.test.ts:1361-1380`, `:2233`, `:2506`). That is line 90's last sentence, "A run stopped either way is `failed`, and its session says whether the limit or a request stopped it". The cells of lines 124 and 293, of `docs/iadd.md:144` and of `docs/product.md:78` read as round 2 gave them, and the cells the pass widened, of lines 65, 90, 102, 118, 250 and 478 and of `docs/product.md:59` and `:176`, each name the title line of a case of its rule at `5d266c1e` (read). `phase-6.md:25` and `gaps.md:31` no longer state a count of changed lines that the second pass made false. `git grep -l agentEventFor -- apps/desktop/test` still prints `apps/desktop/test/daemon.test.ts` alone (executed). Finding 1 above is a defect of the method's sentence, which this fix pass added, and leaves every line of the table as it stands.

For the class, this round repeated the method `phase-6.md:27` records, with the corrected pattern, on both sides. The listing of cases is whole: over each of the nine files the corrected pattern prints as many lines as open with `describe`, `it` or `test`. Each rule's bold sentence, the line above its `check:` line, was read against each title of the nine files, about 600 titles, and the paragraph was read where the bold sentence did not settle it. A file was weighed for a line only where the line once named its file's old name, as `phase-6.md:23` bounds the class. On the chain side, the titles of `chain-judgments`, `chain-gate`, `chain-inspection` and `chain-pull-request` were read against the lines that leave one of them out, 259, 290, 323, 326, 335, 338, 341, 344, 347, 487 and `docs/product.md:78`, and the titles of `chain.test.ts` against 344 and 347. On the daemon side, the titles of the four files were read against each line that leaves one of them out. The verdicts on the titles are judgment, and the read found no line short of a file. The bodies this round read are those of the line-90 cases, `daemon-work-items:64` and `daemon-word:696`. Phase 6's search of the daemon files by field is on words and a sample. This round counted 17 of its 22 fields in each daemon file, and read the hits outside a line's files for `interrupted`, `repositories.json` and `.worktreesetup`, each a fixture's setup or an `import`. Phase 6 records no such field list for the chain side, and this round's read there is by title alone. Three edges were read and are not findings:

- `daemon-work-items:64` asserts the keys of each message a shell pane's work item crosses the protocol with, "none of them a vendor's". Line 102 says "no field of Claude Code's" crosses the protocol, of an adapter's report of a turn's usage, and rests on `daemon:560` and `:631`, which carry a headless session's usage. The case carries no usage, and the table gives it to the rule of the protocol's fields (row 149).
- `daemon-word:696` asserts that the watch of an open pull request holds no hold on the Mac. That is line 344's sentence, "keeps no agent, no process and no hold on the Mac for it", and line 344 names `daemon-word.test.ts`. It is not line 39's.
- `chain:843` names the pull request stage in a chain's sentences. That is how the store reads a chain, and not the push or the opening of line 344.

```iadd
confirms: round-2#2
```
What holds: the notice at `frame/design.md:78` names "the words of *What phase 2 found* that *Scope* item 17 cuts the daemon's own git work" and "the last bullet of *What phase 3 found*" in place of the notes after phases 2 and 3, and says that the bullet on the daemon's close is this item's (read). The words it names stand at `frame/design.md:251`, "*Scope* item 17 cuts the first", and `:278`, the bullet that divides the daemon's git calls between phase 8 and what stays. The close's bullet stands at `:250`, and `4ce7d630`'s subject is "fix: the daemon's close waits for the reads of git under way" (executed `git show --stat 4ce7d630`). `src/daemon/daemon.ts#close` stands at `apps/desktop/src/daemon/daemon.ts:897` (read).

```iadd
confirms: round-2#3
```
What holds: `frame/questions.md:24` asks which reads phase 8 would cut, says that phase 8 left for #377 and that this item cuts none, and cites `frame/plan.md` *Judgments of the run*, whose row at `frame/plan.md:119` holds the move (read). `gaps.md:12` and `:14` say that the budget was held to whole run M4, which left with phase 8, and what M3 at `76a3fcb1` read. `apps/desktop/measurements/suite-times.md` gives `chain.test.ts` at 66.2 s at M3, `chain-judgments` at 48.5 s and `chain-gate` at 41.6 s, with `chain-inspection` and `chain-pull-request` below the tenth file's 41.6 s, and the four daemon files at 46.5 to 55.5 s (read). Each closed row keeps its item, and no row of `## Not verified` left without the word `closed`: `git diff e2053795..7ae1445c -- '*/gaps.md'` changes three lines, and each new line carries the same item (read).

What matched in the range, apart from the findings: each pair's `check:` lines are the same in `architecture`, `iadd`, `product` and `testing` (executed, `diff` exit 0 for each). The read of the records whole found no other sentence the target contradicts. `changelog.md` and `pr.md` are unchanged in the range. The quote at `pr.md:6` stands at `frame/plan.md:119` (read); the three quotes of issue #200 were not opened again this round.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Phase 6's search of the daemon files by field, for the 5 fields this round did not count and every hit outside a line's files but the three it read, and any search of the chain files by field. It is on words, a sample under contract rule 12 | the four daemon files and the five chain files | the fix pass of finding 1, where it extends the method, or the inspector |
| The whole suite, the typecheck and the built-app files, `unverified` | the tree at `7ae1445c` | the orchestrator, at the broad gate (contract rule 2) |
| `check` on GitHub, as rounds 1 and 2 left it: the matrix's one result, the shards and the step summary | `.github/workflows/check.yml` | the orchestrator, from the pull request's first `check` run (*Q3*, *Q7*) |

## Probes

| Command | Result |
|---|---|
| the three `grep -c` counts of finding 1's evidence over the nine split files in `apps/desktop/test` | recorded pattern 164 and 48 against 169 and 49 lines that open with `describe`, `it` or `test` in `daemon.test.ts` and `daemon-word.test.ts`, equal in the other seven; the corrected pattern equal in all nine |
| `node scripts/documents-check.mjs` at the worktree's top | "The documents' leg passed: 8 documents, each with its Korean twin.", exit 0 |
| `git grep -h -o -P '^\s*check: \K.*' -- 'docs/*.md' \| tr ' ' '\n' \| LC_ALL=C sort -u`, then `xargs ls` over the list | 78 paths, exit 0 |
| `diff` of each pair's `grep -n -P '^\s*check: '` for `architecture`, `iadd`, `product` and `testing` | exit 0 for each |
| `git grep -l agentEventFor -- apps/desktop/test` | `apps/desktop/test/daemon.test.ts` alone |
| `grep -c -F '<field>'` over the four daemon files for 17 of phase 6's fields | each count by file; the hits outside a line's files for `interrupted`, `repositories.json` and `.worktreesetup` are a fixture's setup or an `import` |
