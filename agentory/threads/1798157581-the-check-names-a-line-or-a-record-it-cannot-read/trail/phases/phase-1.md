# Phase 1: 1798157581-the-check-names-a-line-or-a-record-it-cannot-read

## What this phase found

### The frame against the base with #1977

#1977 (94d1aa6d4) changed `pr-check/lib/fields.py`, `pr-check/skills/code-review/scripts/chain_check.py` and `pr-check/README.md`, and added `pr-check/lib/left_steps.py`. Each statement of the frame this phase builds to still holds, so no line of the frame is changed. The kinds of block the check refuses a line of are the ones the frame names: the step blocks of `decisions.md` decide whether the file closes a record, and refuse no line of it.

### Where the build differs from the frame, and what it filled

- **Which refusals carry the releases (V5).** V5 names a key, a first line, a value and an operation, and leaves out the Markdown and a state. Between the two stand a second line of one key, a missing key and a blank line inside a block. The build adds the releases to every refusal `pr-check/lib/fields.py` makes inside a block, since a newer writer may also repeat a key or leave one out. Two refusals carry none: one of the pull request body's inspection section, which is a copy and no record, and one of a rule's `check:` line, which speaks of a file that does not stand.
- **A fence in `## Rule changes` that never closes (F4, V5)** is refused at the fence's line, in the sentence every other record has for it. Before, it was refused as a line outside an item, at the first such line. In those words V5 could not tell it from a line of the form.
- **A fence whose first line of text is another fence** is not taken, since F6 takes a fence whose first line of text opens an operation. The section is refused at that line as before.
- **What a fence is taken out of (F6).** The reader takes one fence at a time and reads the rest again, so a fence inside a fence of operations is read as F6 has it.

Choices of the rows `left to the build`:

- The words are in `pr-check/lib/writer.py` and in `NO_OPERATION` of `pr-check/skills/settle/scripts/rule_changes.py`.
- `scripts/records-check.mjs` takes `apps/desktop/package.json` with patterns of `git sparse-checkout` that name one file. The setting `core.sparseCheckoutCone` is given with the command, since the option `--no-cone` stands only in newer releases of git.

The cases of F1 to F4 and F6 stand in `apps/desktop/test/pr-check-rule-changes.test.ts`, F5 and F7 in `apps/desktop/test/role-bundle-settle.test.ts`, and F8 in `apps/desktop/test/role-bundle-frame.test.ts`.

### What phase 2 needs

A refusal of P1 and P3 carries the releases through `releases(root, item)` of `chain_check.py`, after a full stop and a space. The items of `## Rule changes` on `docs/aicd.md` name a test file phase 2 writes, so until then the check refuses their two `check:` lines. `docs/architecture.md` and its Korean edition hold the phase's two items at the end of their section.

### The statements of R1 and R3

Each is rewritten or stands as its row says. The searches of the two facts printed no other statement of the old fact.

### The runs on the real path

In a clone of `release/next` in the builder's scratch directory `<scratch>`, with `<new>` a copy of this branch's `pr-check/` and `apps/desktop/package.json` and `<old>` the copy at 94d1aa6d4, on the branch of #1966 at f7d6de13b, the newest commit whose design holds the table. The old check refuses the table, and the new one names it and refuses nothing:

```
python3 <old>/pr-check/skills/code-review/scripts/chain_check.py --baseline b3a992390
…/frame/design.md:38  `## Rule changes` does not parse, so `settle` cannot group this design by the sections it names and the settle has to read it whole: a line outside an item
python3 <new>/pr-check/skills/code-review/scripts/chain_check.py --baseline b3a992390
…/frame/design.md:36  not read: `## Rule changes` holds no operation, so none of its lines were read as one: …
```

A run block with the key `weather:` and `plugin: 0.70.0`, committed there:

```
…/trail/gate.md:12  `weather: fair` is no field of a run block, which takes `run:`, `grew:`, `on-base:`, `on-base-by-hand:`, `plugin:` and `check:`, each written `<key>: <value>`. This check is Owlery 0.19.7-next's, and the work item's records name AgenticSeal 0.70.0 as what wrote them. Where AgenticSeal 0.70.0 wrote the line, `pr-check/` of Owlery's repository is what learns it.
```

With the section #1994 quotes, fence and all, in place of the table, the new check prints no line of the section, where the old one refuses its fence as a line outside an item. With an empty section the new check prints the notice above, where the old one refuses it: "the section is empty".

### Each new case shown able to fail

The reader of `## Rule changes`. The mutant that survived the first run is the guard of a fence that never closes: the design of the case went on with an operation of another section inside that fence. The case's design now holds none, and the second run shows it red. The other survivor of that run is the list of the Markdown's reasons, which the same commit gave rows of its own:

```
agentic mutate pr-check/skills/settle/scripts/rule_changes.py --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/pr-check-rule-changes.test.ts test/pr-check-writer.test.ts --bail 1" <12 breaks: each condition of the fence, the loop, each guard of a section with no operation, its notice, the unclosed fence, the Markdown's reasons>
agentic mutate: 12 mutants, 10 red, 2 SURVIVED, 0 with no verdict (73.4s)
agentic mutate pr-check/skills/settle/scripts/rule_changes.py --timeout 0 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/pr-check-rule-changes.test.ts --bail 1" <the two that survived>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (7.9s)
```

The releases, and the seams that add them to a refusal in `chain_check.py` and take the file into the copy in `scripts/records-check.mjs`. Three mutants of the first run on `chain_check.py` waited past the bound for the machine's slots, and the second run gives their verdicts:

```
agentic mutate pr-check/lib/writer.py --cwd apps/desktop --tests <as the first above> <5 breaks: the order, a pre-release, its numbers, the whole line, the absent file>
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (108.6s)
agentic mutate pr-check/skills/code-review/scripts/chain_check.py --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/pr-check-writer.test.ts --bail 1" <7 breaks: the calls of the three records, the Markdown's lines, every line, the design's operations, its Markdown>
agentic mutate: 7 mutants, 4 red, 0 SURVIVED, 3 with no verdict (958.4s)
agentic mutate pr-check/skills/code-review/scripts/chain_check.py --timeout 0 --cwd apps/desktop --tests <the same> <the three with no verdict>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (21.9s)
agentic mutate scripts/records-check.mjs --timeout 0 --cwd apps/desktop --tests 'node scripts/test-in-electron.mjs test/records-check.test.ts -t "its release stands in"' --replace ', `/${RELEASE}`]' ']'
red: the cases failed against the mutation (exit 1) (5.4s)
```

The texts of the role bundle, whose new cases of F5, F7 and F8 are the two that failed:

```
agentic red --from a26c98497 --timeout 0 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/role-bundle-settle.test.ts test/role-bundle-frame.test.ts" apps/desktop/role-bundle
agentic red: red (exit 1 with the paths as a26c98497 holds them, exit 0 at HEAD a691e9dfb; 0 of 1 paths did not stand at a26c98497, and 0 files of HEAD's were taken out; 9.4s)
```

### What the runs showed

At a691e9dfb the files `node apps/desktop/scripts/tests-reading.mjs` prints for the phase's paths but `scripts/suite-reads.mjs`, with the files that read that module as their subject, passed: 133 files and 1832 cases, with 3 files and 10 cases skipped. For `scripts/suite-reads.mjs` the listing prints nearly the whole suite, since the module every case opens a file of the repository through imports it, and the phase's change to it adds names of readers alone. `pnpm run typecheck` and `node scripts/documents-check.mjs` passed.
