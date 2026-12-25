# Inspection: 1798157581-the-check-names-a-line-or-a-record-it-cannot-read

The rows are of the second inspection, at a5f34565c. The first verdict block below stands on the audit of d0f00acf5, whose rows and mending texts the commit 718b3cce6 holds.

`<scratch>` below is the inspector's scratch directory, and `<scratch>/clone` a clone at the audited commit with the worktree's dependencies copied in. `<three files>` are `test/pr-check-first-part.test.ts test/pr-check-writer.test.ts test/pr-check-rule-changes.test.ts`, run in `<scratch>/clone/apps/desktop` with `node scripts/test-in-electron.mjs <three files>`.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The new cases were red against the code before the change | `trail/phases/phase-1.md` and `trail/phases/phase-2.md`, *Each new case shown able to fail* | `<three files>` with `pr-check/` of 7f7d22083 in the clone and the two new modules taken out | holds: 19 of 20 cases fail. The one that passes asserts that a state's refusal names no release (V5) |
| The case of a `Part of` was red before 244aea8ef | the first reason of the first verdict block below | `<three files>` with `pr-check/` of d0f00acf5 in the clone | holds: the new case of P4 and P2's changed line fail, and no other |
| "No open row" is said only where the memo reads whole | `trail/rounds/round-5.md`, the table of the notices | `<three files>` with `and not unread` taken out of `chain_check.py#first_part` | holds: P4's new case fails |
| A section with no operation is refused for a comment line and a fence that never closes, and not for a heading below level 2 | `apps/desktop/role-bundle/docs/forms/the-rule-changes.md`, the item on such a section and the one on the heading | `python3 <scratch>/test_tmp_probe.py`, and the rows of F1 to F4's cases in `<three files>` at the audited commit | holds, and 20 of 20 cases pass |
| The section #1994 quotes reads as its items | `trail/phases/phase-1.md`, *The runs on the real path* | the same probe | holds: no error and no notice |
| Each operation of `## Rule changes` stands word for word in its document | `trail/rounds/round-5.md`, the list of statements | a script that reads each `to` of `frame/design.md` and looks for it in the file it names | holds for the four |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #703, first item: a `pr.md` line outside the form's list is refused, naming the file, the line and the list | `pr-check/lib/first_part.py#outside`, `pr-check/skills/code-review/scripts/chain_check.py#first_part`; for the daemon, `apps/desktop/test/daemon-hand-save.test.ts`, which holds that a save of the file is refused, and `apps/desktop/src`, where no code writes the file | holds |
| #703, second item: a missing prefix row is refused where the work item has a frame, and a `Part of` or `Closes` is read against the open rows of `gaps.md` | `chain_check.py#first_part`, `first_part.py#prefix_row`, `first_part.py#issue_line`, `first_part.py#open_rows` | holds: the row's lack is refused, an open row beside a `Closes` and a `Part of` with no open row are each a notice |
| #703, third item: cases hold each refusal, and a `pr.md` of the form passes | `apps/desktop/test/pr-check-first-part.test.ts` | holds |
| #735, first item: which release's reader judges a record, with the grounds | `docs/architecture.md` *Records are committed to the repository* and its Korean edition | holds |
| #735, second item: a newer writer's record is refused with a sentence that names the version gap | `pr-check/lib/writer.py#sentence`, `chain_check.py#with_releases` | holds |
| #1994, first item: items inside one code fence read as the same items, in the check and in the settle's reading, with a case | `pr-check/skills/settle/scripts/rule_changes.py#without_fences`, `apps/desktop/role-bundle/agents/settler.md` step 1, `apps/desktop/test/pr-check-rule-changes.test.ts`, `apps/desktop/test/role-bundle-settle.test.ts` | holds |
| #1994, second item: a section with no items is met before the build, or the frame says why that stays with the check | `frame/plan.md` *Alternatives considered*, the row on what stays with the check | holds |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/phases/phase-2.md`, "A work item with no `gaps.md` gets no notice" | since 244aea8ef such a work item gets the notice that no open row stands, where its `pr.md` holds a `Part of` |

```aicd
target: d0f00acf5d5f52b6b5e47e59d31fdb2d03c41b81 against 7f7d220833ced93d1a0dbfea9b82db1bde2c05c2
Verdict: withheld reason: (1) #703's Done when asks that a `Part of` be read against the open rows of `gaps.md`, and `pr-check/skills/code-review/scripts/chain_check.py#first_part` reads the memo beside a `Closes` alone; (2) `apps/desktop/role-bundle/docs/forms/the-rule-changes.md:88`, with `pr-check/README.md:11`, `apps/desktop/role-bundle/agents/proofer.md:187`, `apps/desktop/role-bundle/skills/code-review/SKILL.md:137`, `chain_check.py:40` and `changelog.md`, says that a section with no operation is refused for nothing, and `rule_changes.py#parse` refuses one that holds a comment line or a fence that never closes, while the form's line 109 says a heading inside such a section is refused, and it is not
```

```aicd
target: a5f34565c4ad1fd8644bac2ad7f22143cd3ba134 against 7f7d220833ced93d1a0dbfea9b82db1bde2c05c2
Verdict: cleared
```
