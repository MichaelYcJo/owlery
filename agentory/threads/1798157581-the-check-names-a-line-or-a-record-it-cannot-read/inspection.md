# Inspection: 1798157581-the-check-names-a-line-or-a-record-it-cannot-read

`<scratch>` below is the inspector's scratch directory, and `<scratch>/clone` a clone at the audited commit with the worktree's dependencies copied in. `<three files>` are `test/pr-check-first-part.test.ts test/pr-check-writer.test.ts test/pr-check-rule-changes.test.ts`, run in `<scratch>/clone/apps/desktop` with `node scripts/test-in-electron.mjs <three files>`.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The new cases were red against the code before the change | `trail/phases/phase-1.md` and `trail/phases/phase-2.md`, *Each new case shown able to fail* | `<three files>` with `pr-check/` of 7f7d22083 in the clone | holds: 16 of 19 cases fail, each on its own fact. Of the 3 that pass there, two assert that nothing is refused (P2) or that no release is named (V5's state), and the third reads `writer.py` alone, a new file the restore left in place, which the break below shows red |
| The guard on the `rules:` line is held by a case | `trail/phases/phase-2.md`, the 7 breaks of `chain_check.py` | `<three files>` with `or FIELDS.RULES in newest[1].fields` taken out of `chain_check.py#first_part` | holds: P5 and P6's case fails |
| The order of a pre-release is held by a case | `trail/phases/phase-1.md`, the 5 breaks of `writer.py` | the same run, with `not parts` of `writer.py#order` made `True` | holds: V3 and H1's case fails |
| Each condition of a fence of operations is held by a case | `trail/phases/phase-1.md`, the 12 breaks of `rule_changes.py` | the same run, with the condition that the fence opens at the start of a line taken out of `rule_changes.py#without_fences` | holds: F3 and F4's case fails at the indented fence |
| The section #1994 quotes reads as its items | `trail/phases/phase-1.md`, *The runs on the real path* | `python3 <scratch>/test_tmp_probe.py`, which calls `rule_changes.py#parse`, `first_part.py#outside` and `writer.py#sentence` | holds: no error and no notice, as with no fence. An indented fence, prose beside a fence and a heading in one are refused, as the form says |
| "A section that holds no operation is refused for nothing" | `apps/desktop/role-bundle/docs/forms/the-rule-changes.md:88` | the same probe, over the plugin's table with an HTML comment line above it, and over that table in a fence that never closes | does not hold: both are refused at that line. The second reason below |
| "Such a heading below level 2 inside the section is a line of the section, refused as any line outside an item is" | `apps/desktop/role-bundle/docs/forms/the-rule-changes.md:109` | the same probe, over `### Rule changes` and a table inside the section | does not hold since this work: nothing is refused, and the section is named as not read. The second reason below |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #703, first item: a `pr.md` line outside the form's list is refused, naming the file, the line and the list | `pr-check/lib/first_part.py#outside`, `pr-check/skills/code-review/scripts/chain_check.py#first_part`; for the daemon, `apps/desktop/test/daemon-hand-save.test.ts`, which holds that a save of the file is refused, and `apps/desktop/src`, where no code writes the file | holds: the form agrees with AgenticSeal 0.69.2's own text of `pr.md`, and no inspection reads the file any more |
| #703, second item, first sentence: a missing prefix row is refused where the work item has a frame | `chain_check.py#first_part`, `first_part.py#prefix_row` | holds |
| #703, second item, second sentence: "A `Part of` or `Closes` is read against the open rows of `gaps.md`" | `chain_check.py#first_part`, where `memo` is read only where `FIRST_PART.closes(text)` gives a line; `apps/desktop/test/pr-check-first-part.test.ts`, the case of P4, "names none beside a `Part of` alone" | does not hold for `Part of`: a `Part of` is compared with nothing, so one that no open row supports passes with no word. That is one of the two events the issue was filed on ("a `Part of` the records no longer supported"). `Closes` holds, as a notice |
| #703, third item: cases hold each refusal, and a `pr.md` of the form passes | `apps/desktop/test/pr-check-first-part.test.ts` | holds for each refusal that was built |
| #735, first item: which release's reader judges a record, with the grounds | `docs/architecture.md` *Records are committed to the repository* and its Korean edition | holds, and the two editions say the same |
| #735, second item: a newer writer's record is refused with a sentence that names the version gap | `pr-check/lib/writer.py#sentence`, `chain_check.py#with_releases` | holds |
| #1994, first item: items inside one code fence read as the same items, in the check and in the settle's reading, with a case | `rule_changes.py#without_fences`, `apps/desktop/role-bundle/agents/settler.md` step 1, `apps/desktop/test/pr-check-rule-changes.test.ts`, `apps/desktop/test/role-bundle-settle.test.ts` | holds |
| #1994, second item: a section with no items is met before the build, or the frame says why that stays with the check | `frame/plan.md` *Alternatives considered*, the row on what stays with the check | holds: the frame says why, and such a section is refused no more |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `frame/design.md` P4, "A `Part of` alone gives no notice" | #703 asks that a `Part of` be read against the open rows too, and no record says why it is left out |

### What mends each reason

**`Part of` (#703).** In `chain_check.py#first_part`, read `gaps.md` where `pr.md` holds a line of issues of either kind. Keep the notices beside a `Closes` as they are. At the first line that holds a `Part of`, where the memo reads whole and `first_part.py#open_rows` gives no row, add a notice that refuses nothing:

```text
`Part of` stands here, and `gaps.md` lists no open row but the broad gate's own. Whether something else keeps the issue open is a judgment, and the check refuses nothing for it
```

A memo that does not read in part is named there as beside a `Closes`. With it go the last assertion of P4's case, a new case seen red, P4 and its row in `frame/plan.md`, and these sentences:

```text
docs/aicd.md, after "refuses nothing for it, because whether the row keeps the issue open is a judgment":
Beside a `Part of` line it says where no such row stands, and refuses nothing for that either.

docs/aicd.ko.md, at the same place:
`Part of` 줄이 있는데 그런 행이 하나도 없으면 그것도 알리되 거절하지는 않습니다.

pr-check/README.md, after "prints each open row of `gaps.md` as a notice at the first `Closes` line, …":
At the first `Part of` line it prints a notice where the memo holds no such row.

changelog.md, before "and fails nothing for it":
and where the file says `Part of` an issue and nothing there is open, it says so,
```

The same operations of `## Rule changes` in `frame/design.md`, and the docstrings of `chain_check.py` (the arm *first part*, and `first_part`), move with them. The other way is the owner's: an answer that takes `Part of` out of the item, written into the issue and `frame/questions.md`.

**What the check refuses in a section with no operation.** One wording is true in every state: such a section is *not refused for holding none*.

```text
apps/desktop/role-bundle/docs/forms/the-rule-changes.md:88
- **A section that holds no operation is not refused for holding none.** …
and at the end of that item:
  A line that begins with `<!--` and a fence that never closes are refused in
  any section, since either hides lines from the reader.

apps/desktop/role-bundle/docs/forms/the-rule-changes.md:109
  Such a heading below level 2 inside the section is a line of the section,
  refused as any line outside an item is where the section holds a line of
  the form.

apps/desktop/role-bundle/agents/proofer.md:187 and apps/desktop/role-bundle/skills/code-review/SKILL.md:136, for "is refused for nothing":
is not refused for holding none

pr-check/README.md:11, for "It names a section that holds no operation as not read, and refuses nothing for it":
It names a section that holds no operation as not read, and does not refuse it for holding none; a comment line and a fence that never closes are refused there as in any record

pr-check/skills/code-review/scripts/chain_check.py:39, for "is named as not read and refused for nothing":
is named as not read and not refused for holding none

pr-check/skills/settle/scripts/rule_changes.py:209 and :230, after "refused as the items refuse a line outside them":
where the section holds a line of the form

changelog.md, for "and so does a fence that never closes":
and so do a comment line and a fence that never closes, in any section
```

The cases of `apps/desktop/test/role-bundle-review.test.ts` and `apps/desktop/test/role-bundle-settle.test.ts` that pin the old words move with them.

```aicd
target: d0f00acf5d5f52b6b5e47e59d31fdb2d03c41b81 against 7f7d220833ced93d1a0dbfea9b82db1bde2c05c2
Verdict: withheld reason: (1) #703's Done when asks that a `Part of` be read against the open rows of `gaps.md`, and `pr-check/skills/code-review/scripts/chain_check.py#first_part` reads the memo beside a `Closes` alone; (2) `apps/desktop/role-bundle/docs/forms/the-rule-changes.md:88`, with `pr-check/README.md:11`, `apps/desktop/role-bundle/agents/proofer.md:187`, `apps/desktop/role-bundle/skills/code-review/SKILL.md:137`, `chain_check.py:40` and `changelog.md`, says that a section with no operation is refused for nothing, and `rule_changes.py#parse` refuses one that holds a comment line or a fence that never closes, while the form's line 109 says a heading inside such a section is refused, and it is not
```
