# Phase 1: 1797893288-the-chains-withholds-stand-on-how-a-row-is-written

## What this phase found

**What phases 2 and 3 and issue #1793 import from `apps/desktop/src/daemon/memo-openings.ts`:**

- `ANSWERER_OPENINGS`: the five spellings of H1 as the form writes them, each with its place such as `<N>`, under the keys `broadGate`, `laterAct`, `pullRequestChecks`, `person` and `beforeInspection`. `Object.values` gives them in H1's order, for a sentence that names the openings.
- `CLOSURE_OPENINGS`: the two spellings of H2, under the keys `ran` and `recorded`.
- `answererOpening(value)`: the opening of an `answerer:` value, or `null`. Its type is `AnswererOpening`: a `kind` that is a key of `ANSWERER_OPENINGS`, with `phase`, a number, for `laterAct`, and `path` for `pullRequestChecks`.
- `closureOpening(value)`: the opening of a `closure:` value, or `null`. Its type is `ClosureOpening`: `{ kind: "ran", command, commit }` or `{ kind: "recorded", path }`.

The module reads spelling and resolves nothing. A `path` is any text without a backtick, so an absolute path, one that holds `..` and the memo's own `gaps.md` each read as an opening, and refusing them is phase 2's. The state of the row is not read either: the caller hands `answererOpening` an open row and `closureOpening` a closed one.

**Decisions taken, each judged against `frame/design.md`:**

- The names above are the choice of the plan's row that opens "The names a later phase imports". A caller tells the kinds apart by a key and not by a spelling, so a change of a spelling stays in the one module.
- `closureOpening` returns an opening whatever follows its last backtick, a missing colon among it, because H2 says the code reads nothing after the opening and stops no stage for what is missing there. `answererOpening` asks for the end of the value or a colon, because H1 gives those two.
- A run the cell gives the build and the build cannot take opens with `before the inspection` in `agents/crafter.md` and `skills/implement/fix-pass.md`, since it is a row of none of the other four kinds of H1.
- The form says that a row the settler closes takes neither opening, because `agents/settler.md` sends the settler to that section and *Scope* leaves the settler's close as it stands.

**Gap of the frame, filled:** the frame does not say how an open row opens that the settler rewrites from a memo of the form before this one (`agents/settler.md`, step 3). The phase left that text as it stands, so the settler follows the section's form for such a row. H3 holds no row at the settle, so nothing stops on it. The proofer of the round reads this.

**Each further place outside the policy root that states, cites or reads a row's `answerer:` or `closure:`, or when Owlery refuses a stage's record**, listed with `git grep -n -i -e 'answerer' -e 'closure' -e 'gaps\.md' -e 'closing memo'` over `apps/desktop/role-bundle` and `apps/desktop/src`. The list is a sample, since a text can state the fact in other words.

- Left as it stands, because it cites the form or states nothing the form changes: `skills/verify/SKILL.md` *The answerer has to exist* and *And something has to read the row afterwards*; `skills/code-review/SKILL.md`, the paragraph on what the diff removes from a closing memo; `agents/settler.md`, steps 2 and 3; `skills/implement/SKILL.md`, the rule on a record that names a commit, whose "names the person as its answerer" is a label of a claim and no row; `apps/desktop/src/daemon/closing-memo.ts` and `record-blocks.ts#CLOSING_MEMO_BLOCK`, which read both lines as text.
- For phase 2, on when a stage's record is refused: `apps/desktop/src/daemon/stage-commit.ts#memoStops` and `#MEMO_HOLDS`, `chain/prompts.ts#memoLine`, and the comments of `build-stages.ts`, `comment-stages.ts` and `gate-failure-stages.ts` that cite `memoStops`.
- For phase 2, a memo in free text that a case commits a stage's record over: `apps/desktop/test/chain-roles.ts#READING_MEMO`, whose open row reads `answerer: the orchestrator`.

**A difference from a policy document:** `docs/testing.md` *The runs of a work item* has a phase that changed what the built app is built from run `pnpm run test:app` whole, and the role bundle is part of that build. The phase's *Verified by* cell leaves that whole run to the broad gate, so the phase ran the five files of the layer `app` that the listing printed. `test/screenshots.test.ts` skips itself among them, and the change holds no path of the `screenshots` entry of `Check inputs`.

**Claims.** The changed cases of `role-bundle-frame.test.ts`, `role-bundle-texts.test.ts` and `role-bundle-review.test.ts` were seen red against the bundle as it stood before the phase:

```
agentic red --from c42507e9d --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/role-bundle-frame.test.ts test/role-bundle-texts.test.ts test/role-bundle-review.test.ts" apps/desktop/role-bundle
agentic red: red (exit 1 with the paths as c42507e9d holds them, exit 0 at HEAD 110abe6f5; 0 of 1 paths did not stand at c42507e9d, and 0 files of HEAD's were taken out; 5.5s)
```

The cases of `memo-openings.test.ts` were seen red under breaks of the module: the end each opening asks for, the start of the value, the number, the commit, the command and the path at their places, the white space dropped by each reader, and one spelling of each group. `<breaks>` stands for the eleven `--replace` pairs:

```
agentic mutate apps/desktop/src/daemon/memo-openings.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/memo-openings.test.ts test/role-bundle-frame.test.ts" <breaks>
agentic mutate: 11 mutants, 11 red, 0 SURVIVED, 0 with no verdict (20.7s)
```

S11's case was seen red under a break of each text it guards that the module does not hold: the template's closed row ending at its opening and its open row misspelt, a list item of each group and an example row of `skills/implement/SKILL.md`, and in the same way one spelling in `skills/code-review/SKILL.md` and `skills/implement/fix-pass.md`, and an `answerer:` that names a party in free text in `skills/verify/SKILL.md`:

```
agentic mutate apps/desktop/role-bundle/templates/records/sdd-gaps.md --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/role-bundle-frame.test.ts" <breaks>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.4s)
agentic mutate apps/desktop/role-bundle/skills/implement/SKILL.md --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/role-bundle-frame.test.ts" <breaks>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (4.2s)
```
