# Phase 2: 1798157581-the-check-names-a-line-or-a-record-it-cannot-read

## What this phase found

### The frame against the build

Each statement of the frame this phase builds to holds, and the items of `## Rule changes` on `docs/aicd.md` and its Korean edition stand there word for word. #1969 adds an opening to `pr-check/lib/left_steps.py#OPENINGS`. This phase changes that module nowhere.

- **A row of a table can pass as a sentence of `routing.md` (P1, H2).** H2 takes a line whose text stands in `routing.md`, and the delimiter row `|---|---|` stands there. The table's header row is still refused. The case writes a delimiter row `routing.md` does not hold.
- **What the check reads of a quote is its form (H2).** Whether its words stand in the record it names is read by the plugin's own command. `pr-check/README.md` says so.
- **Where a memo does not read in part (P4)**, the check names each open row that reads and each thing that does not. A work item with no `gaps.md` gets no notice.
- **A `Closes` with a sentence after it on its line** is refused as P1 has it, and is no line of issues, so no open row is named for it.

Choices of the rows `left to the build`: the words are in `chain_check.py` beside `first_part`, and in `FORM` of `pr-check/lib/first_part.py`. The arm is named `first part`.

### The statements of R2

The two marked `rewritten` are rewritten, with the arm in the list. Each marked `stands` was read against the arm and stands.

### Each fact the change removed or changed

Two facts of R2, that the check has ten arms and that it reads nothing of `pr.md`, and that it reads nothing of `gaps.md` and of the row on the title's prefix:

```
git grep -n -E 'arms are ten|copies into no body|report of the result|어느 본문에도 옮기지' -- . ':!agentory/threads' ':!docs/roadmap*'
git grep -n -i -E 'arms are|eleven arms|ten arms|two things' -- pr-check docs scripts apps/desktop/role-bundle apps/desktop/src ':!docs/roadmap*'
git grep -n 'pr\.md' -- . ':!agentory/threads' ':!docs/roadmap*'
git grep -n -i -E '(gaps\.md|closing memo)' -- pr-check docs scripts apps/desktop/role-bundle ':!docs/roadmap*'
git grep -n -i -E 'title takes its prefix|which prefix the pull' -- . ':!agentory/threads'
git grep -n -E 'no code of the check|check reads (no|neither)|check does not read' -- docs pr-check apps/desktop/role-bundle ':!docs/roadmap*'
```

- `pr-check/README.md`, "Of the pull request's body the check reads two things": stands, since `pr.md` is a file of the branch and not the body.
- `agentory/README.md`, the line `pr.md`: stands, since it says what the file is.
- `apps/desktop/role-bundle/agents/proofer.md`, on `pr.md`: stands, since a proofer reads a `pr.md` where one stands, whatever the check reads.
- The cases that commit a `pr.md` of any text (`pr-check-gate.test.ts`, `pr-check-records.test.ts`, `inspection-state.test.ts`): stand, since their verdict holds the daemon's `rules:` line or they ask about the lapse alone.
- `docs/architecture.md`, on the rows of `gaps.md`: stands, since it speaks of the daemon's reader.

### The runs on the real path

In a clone in the builder's scratch directory, with `<new>` this branch's worktree at 033201588, whose `pr-check/` no later commit changes. Each pull request's head was fetched from `refs/pull/<n>/head` and judged as ready against the first parent of its squash:

```
python3 <new>/pr-check/skills/code-review/scripts/chain_check.py --baseline <first parent of the squash>
```

- **#1992 at e4b9a04fb against 159326287** (AgenticSeal 0.69.2): exit 0. No refusal names `pr.md` or the prefix row. The check names row 1 of `gaps.md` beside the `Closes`, as a notice.
- **#1956 at cb21cde01 against cec55c4d5** (AgenticSeal 0.67.0): exit 1. `pr.md` is refused at lines 1, 3, 5, 7, 9 and 11, its paragraphs, each in the words below. Its plan holds the prefix row, so nothing is refused there.

```
…/pr.md:3  not a line of the file's form: a line of `pr.md` is blank, `Closes #<n>` or `Part of #<n>` with nothing else beside such references, a quote `- "<text>" (`<path>` <where>)`, a sentence of the work item's `routing.md`, or the attribution line. This check is Owlery 0.19.7-next's, and the work item's records name AgenticSeal 0.67.0 as what wrote them. Where AgenticSeal 0.67.0 wrote the line, `pr-check/` of Owlery's repository is what learns it.
```

- **P7**, over the pull requests of `release/next` whose `trail/gate.md` names AgenticSeal 0.69.2: #1966, #1972, #1973, #1974, #1975, #1976, #1979, #1980, #1983, #1984, #1989, #1990, #1991, #1992, #1993 and #1996. The frame's probe counted those merged by then, and #1993 and #1996 merged since. No refusal names `pr.md` or the prefix row in any of them. Each exits 0 but #1972 and #1991, which are refused for the links to their screenshots alone, since the run's payload holds a body of the builder's own.

No pull request of this repository's history that these runs read lacks the prefix row, so P3's refusal is shown by its case.

### Each new case shown able to fail

```
agentic mutate pr-check/lib/first_part.py --timeout 0 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/pr-check-first-part.test.ts --bail 1" <14 breaks: the whole line of issues, of a quote and of the attribution, the runs of white space, the `Closes` line, the section's end, the section, a fence, the cell, and each reading of the memo>
agentic mutate: 14 mutants, 13 red, 1 SURVIVED, 0 with no verdict (97.3s)
agentic mutate pr-check/skills/code-review/scripts/chain_check.py --timeout 0 --cwd apps/desktop --tests <the same> <7 breaks: the `rules:` line, no verdict, no plan, the releases, a `Part of` alone, the refusals and the notices of the arm>
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (55.5s)
agentic mutate pr-check/lib/first_part.py --timeout 0 --cwd apps/desktop --tests <the same> <the one that survived>
red: the cases failed against the mutation (exit 1) (17.7s)
```

The survivor is the end of the section *Judgments of the run*: the case's later table had one column, so its row was read under no break. It now has the plan's two.

### What the runs showed

At ad196a6f4 the files `node apps/desktop/scripts/tests-reading.mjs` prints for the phase's paths but `scripts/suite-reads.mjs`, with the files that read that module as their subject, passed: 44 files and 683 cases, none skipped. For `scripts/suite-reads.mjs` the listing prints nearly the whole suite, and the phase adds one name of a reader to it. The typecheck of `apps/desktop` and `node scripts/documents-check.mjs` passed.
