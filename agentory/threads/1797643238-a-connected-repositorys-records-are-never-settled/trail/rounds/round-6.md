# Review round 6: 1797643238-a-connected-repositorys-records-are-never-settled

```aicd
target: 79255c45f, fixes 1c5131ccf..79255c45f
```

This is a verifying round. It answers the three findings round 5 closed, and reviews the fix diff as code. The range holds `ef6c5019f`, which records round 5, then `9cf5c0fa5`, `f07983ce6`, `0f6366c55` and `cec3d4ced`, which rewrite `settle.ts#openGapsOf` and pin its shapes, `b43411b6a`, which puts the first built-app case of `settle-dialog.test.ts` in a `try` whose `finally` writes `go`, `e35407e34`, which names the built-app run in `gaps.md`, and the orchestrator's `79255c45f`, which rewrites the frame's architecture `to` lines and adds two correction rows. `git log --merges 1c5131ccf..79255c45f` printed nothing, so the range holds no merge of the base.

The issue was read with `gh issue view 139 --comments`. Its comment of 2026-12-19 leaves the open gaps row of the second *Done when* item to the rest of the issue, and the correction row of 2026-12-19 in `frame/plan.md` *Judgments of the run* brings it into this work. So the round holds the fix to the first two *Done when* items, as round 5 did. No `agentory/parity.json` is declared. Probes and breaks ran in a `git clone --no-local` of the branch at `79255c45f`, written `<clone>` below. The worktree's two `node_modules` directories and `apps/desktop/dist` were copied into it. After each break, `git -C <clone> status --porcelain` listed the round's two probe files alone.

Carried from rounds 1 to 5, not established again: where `settle.ts#readCommit`, `settle-removal.ts#planSettle` and `settle.ts#readSettledAt` stand; that `readCommit` has two callers, `planSettle` and `readSettledAt`; and that the plugin's `lib/gaps.py#check_text` is the plugin's reader of the same form. Round-3#1 stands closed `deferred #1605`, and `gh issue view 1605` reads it open in the milestone `release: 0.11.0`. It is not written up again. Each verdict below was reached at `79255c45f`.

## Findings

### 1. A heading below level 2 inside `## Not verified` ends the section, so the open rows under it are dropped and the settle's commit removes their directory

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/settle.ts:195`, `apps/desktop/src/daemon/settle.ts:174-186`, `apps/desktop/test/settle-removal.test.ts:224`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round6.test.ts` in `<clone>/apps/desktop`, at `79255c45f` and with `settle.ts` at `1c5131ccf`; read `apps/desktop/src/daemon/settle.ts:187-226`, `docs/architecture.md:416`, `apps/desktop/role-bundle/docs/forms/the-rule-changes.md:89-97`
regression: round-5#1
recurs: round-5#1
```

Why it matters: the unit is `settle.ts#openGapsOf`, which the fix of round-5#1 rewrote at `9cf5c0fa5`. Its section now ends at the first line that matches `/^#{1,6} /` (`settle.ts:195`), which is any heading, a `###` among them. A memo whose `## Not verified` holds a `### Phase 2` heading, with a table of open rows under it, reads as the table above that heading alone. The probe committed two such memos (*Probes*). The first is a table with one closed row, then `### Phase 2` and a table with an open row. The second is `- nothing`, then `### Phase 2` and the same table. `planSettle` removed both directories, and `readSettledAt` named both unsettled, with no reason. The same probe, run with `settle.ts` as `1c5131ccf` held it, kept both directories and named the open row, because the replaced loop read every line of the section up to the next line opening with `## `. So the fix pass's own commit made this shape remove a directory with an open row.

The frame's correction row of 2026-12-19 (`frame/plan.md:73`) states that the paragraph of `cec3d4ced` "keeps a `gaps.md` of any other shape". That paragraph (`docs/architecture.md:416` and its Korean edition) keeps a directory while its `gaps.md` "holds an open row of `## Not verified`", or "holds that section in any shape but the table `| Item | Who must answer |` or the block `- nothing`". The fix's own docstring says that "a memo this cannot read in that shape gives one entry that says why, and never no entry" (`settle.ts:183-185`). A heading inside the section is in neither shape, and the open row under it is a row of that section. The code reads the memo as the form's shape with nothing open. The role bundle's form reads the sibling section the same way the fix below does: a heading "below level 2 inside the section is a line of the section, refused as any line outside an item is" (`the-rule-changes.md:94-96`). The plugin's `lib/gaps.py#check_text` also ends the section at any heading, so its settle would drop the same rows. That reading is no ground for this one, which `settle.ts:8-10` binds to keeping what it cannot read. Each removed file stays in the repository's history, but the dialog tells the person that nothing keeps the directory.

The replaced lines, the section's end at `settle.ts:195`, handle three inputs. The fix keeps each:

- the next `## ` heading ends the section, as `## Not done` does in every memo of the form;
- a table of another section is no row, which the case at `settle-removal.test.ts:182` holds;
- a memo with no heading after the section reads to its end.

The fix reads only a heading of level 1 or 2, with up to three spaces before it as CommonMark allows, as the section's end. A deeper heading then stays a line of the section, and the reader names it at its line as a line that is no row, or as a line beyond the `- nothing` block's field. Precondition: none beyond the code's own. The statements of the section's extent that the fix reaches are the docstring at `settle.ts:174-186` and the line at `:195`. `git grep -n -F '#{1,6}' -- apps/desktop/src/daemon/settle.ts` printed `:195` alone (executed). `docs/architecture.md:416` and its Korean edition already state the rule this fix keeps, so neither changes. The search is a sample.

```ts
// apps/desktop/src/daemon/settle.ts:195, in place of the line that finds the section's end.
  // The section runs to the next heading of its level or above. A deeper heading inside it is a line of the section, which no shape of the form holds, so the memo is unread and not cut short there.
  const after = lines.findIndex((line, index) => index > start && /^ {0,3}#{1,2}(?:[ \t\r]|$)/u.test(line));
```

The docstring at `settle.ts:179-181` then reads: "one section headed exactly `## Not verified`, up to the next heading of level 1 or 2, holding the table `| Item | Who must answer |` or, alone, the block `- nothing` with at most its one field `why:`; a deeper heading inside it is a line no such shape holds."

The case the fix owes stands in the case at `settle-removal.test.ts:224`, which holds the memos the reader cannot read. The round ran the snippet with this memo and its row, and the case passed. Against the reader at `79255c45f`, the case failed and listed `agentory/threads/11-u` under the plan's removals (*Probes*).

```ts
// apps/desktop/test/settle-removal.test.ts, in the case at :224, beside the memo `7-w`.
    write(repo, `${T}/11-u/gaps.md`, memo("## Not verified", "", ...TABLE, "| closed The screenshot run | seen |", "", "### Phase 2", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
// and in its plan's keeps, after the row of `10-b`:
        { directory: `${T}/11-u`, rows: [unread("line 9 is no row of two cells under the table's head")] },
```

```aicd
verdict: fixed fe8deafab
answer: The round's fix was applied as written at `949e8f19d`. Before, the section ended at the first heading of any level. Now `openGapsOf` ends `## Not verified` only at a heading of level 1 or 2, with up to three spaces before it, so a deeper heading such as `### Phase 2` is a line of the section that no shape of the form holds, and the memo is kept with the line named. The docstring says the section's extent in the round's words. The round's memo `11-u` stands in the case "keeps a directory whose `gaps.md` it cannot read in the form's shape…". At `acbd2a879`'s code the case was red at `settle-removal.test.ts:243` with `11-u` among the removals (executed), and it passes after the fix (executed). `fe8deafab` adds the memo `5-i` to the case "keeps a directory whose `gaps.md` holds an open row…": a ` ## Not done` indented by one space ends the section, so the open row of `## Not done` is none of it, and the directory goes in the plan and is named unsettled by the close's reader. Mutants of the section's end, executed: back to any heading, red (the mutant that recreates the finding); and a heading at the line's start alone, which survived at `949e8f19d` and was red after `fe8deafab`. The three inputs the round listed are each held: `## Not done` ends the section (every memo of both gaps cases), a table of another section is no row (`1-g`, `5-i`), and a memo with no heading after the section reads to its end (the round-5 memos). The documents already state this rule, so neither edition changes. The narrow set at `c376b9114`, `settle-removal`, `settle`, `view-settle`, `daemon-settle`, `daemon-release-close` and `settle-dialog`, passed, 6 files and 66 cases (executed).
```

### 2. A `- nothing` block whose `why:` continues on the next line, as the form lets a value do, keeps its directory, and the dialog says the block holds more than its one field

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/settle.ts:212-215`, `apps/desktop/test/settle-removal.test.ts:188`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round6.test.ts` in `<clone>/apps/desktop`, at `79255c45f` and with `settle.ts` at `1c5131ccf`; read `apps/desktop/role-bundle/docs/forms/the-rule-changes.md:43-46`, `apps/desktop/role-bundle/docs/forms/the-rule-changes.md:75-86`, `apps/desktop/role-bundle/skills/implement/SKILL.md:411-419`
regression: round-5#1
recurs: round-5#1
```

Why it matters: the unit is `settle.ts#openGapsOf`, in the block `- nothing` that `9cf5c0fa5` added. The role bundle's form gives `## Not verified` the block "`- nothing` with the reason in its one field `why:`" (`SKILL.md:411-414`). The form of that block says "a value continues on the lines below it indented four spaces", and "`## Not verified` reads the block the same way" (`the-rule-changes.md:75-86`). The reader takes the line after `- nothing` as the field and refuses any line after it (`settle.ts:213-214`). So a `why:` whose reason runs to a second line, indented four spaces, reads as a memo the reader cannot read. The probe's memo `- nothing`, `  why: every run of the phase was taken, the run on the real path`, `    among them, at the phase's commit.` was kept, with the row "gaps.md's Not verified cannot be read: the block `- nothing` at line 5 holds more than its one field `why:`". Before the fix pass, `settle.ts` as `1c5131ccf` held it removed that directory, since the memo holds nothing open. The plugin's `lib/items.py#items` reads the continued line into the field. The same row is also the probe's answer for `- nothing` with an empty `why:`, which holds no line beyond its field. So the person reads that the block holds a second line, when it holds none, and a directory with nothing open cannot be settled from the window until someone rewrites a released record. This repository's memos write the reason on one line (`git log --all -p` over the `gaps.md` files, read for a line after `  why:`, executed), so the defect reaches a connected repository that wraps its lines.

The replaced lines handle these inputs, and the fix keeps each, with the item each fix pass's case holds:

- `- nothing` alone lets the directory go;
- `- nothing` with `why:` and a reason lets it go (`settle-removal.test.ts:188`);
- a second item after the block is unread, named as more than its one field (the memo `5-n`);
- a line that is not `why:` after the block is unread, with the same words;
- an empty `why:` is unread, now with its own words.

Precondition: the lines keep their indentation as the file holds it, and a value continues on lines that open with four spaces, as the form gives it; a tab is no such indentation, as the plugin's reader reads it. The statements the fix reaches are the docstring at `settle.ts:180-181`, which gains the continued value, and the case's words for an empty `why:`. `git grep -n -F 'one field' -- apps/desktop/src apps/desktop/test docs` printed `settle.ts:180`, `settle.ts:214`, `settle-removal.test.ts:249`, and two lines of other subjects, `record-blocks.ts:588` and `docs/design.md:510` (executed). The search is a sample.

```ts
// apps/desktop/src/daemon/settle.ts:196-199: each line of the section keeps its text as the file holds it beside its trimmed text.
    .map((line, offset) => ({ raw: line, line: line.trim(), at: start + offset + 2 }))
// apps/desktop/src/daemon/settle.ts:213-214, in place of the two lines of the block `- nothing`.
    // The block's one field `why:` may continue on the lines below it indented four spaces, as the form gives every value of an item (`role-bundle/docs/forms/the-rule-changes.md`, "A value continues on the lines below it indented four spaces").
    const [field, ...more] = body.slice(1);
    if (field === undefined) return [];
    if (!field.line.startsWith("why:") || more.some(({ raw }) => !raw.startsWith("    "))) return unread(`the block \`- nothing\` at line ${String(first.at)} holds more than its one field \`why:\``);
    return [field.line.slice("why:".length), ...more.map(({ line }) => line)].join(" ").trim() === "" ? unread(`the block \`- nothing\` at line ${String(first.at)} holds its field \`why:\` with no reason`) : [];
```

The docstring at `settle.ts:180-181` then reads: "the block `- nothing` with at most its one field `why:`, whose value may continue on the lines below it indented four spaces".

The cases the fix owes: the memo `2-g` of the case at `settle-removal.test.ts:182` wraps its reason, and the case at `:224` gains an empty `why:`. The round ran the snippet with both, beside finding 1's memo, and `settle-removal.test.ts`, `settle.test.ts` and `daemon-settle.test.ts` passed, 42 cases. Against the reader at `79255c45f`, both cases failed, `2-g` kept with the row above and `12-e` with the old words (*Probes*).

```ts
// apps/desktop/test/settle-removal.test.ts:188, the memo `2-g`, whose reason continues on the line below.
    write(repo, `${T}/2-g/gaps.md`, memo("- nothing", "  why: Every run was taken,", "    the run on the real path among them."));
// in the case at :224, beside the memo `11-u` of finding 1.
    write(repo, `${T}/12-e/gaps.md`, memo("## Not verified", "", "- nothing", "  why:"));
// and in its plan's keeps, after the row of `11-u`:
        { directory: `${T}/12-e`, rows: [unread("the block `- nothing` at line 5 holds its field `why:` with no reason")] },
```

```aicd
verdict: fixed c376b9114
answer: The round's fix was applied as written at `949e8f19d`. Each line of the section keeps its text as the file holds it beside its trimmed text. The field `why:` after `- nothing` reads with the lines below it that open with four spaces, as `role-bundle/docs/forms/the-rule-changes.md` gives a value. A line that is not `why:`, or a line after the field that is no continuation, gives "holds more than its one field `why:`". An empty `why:` gives "holds its field `why:` with no reason". The docstring gains the continued value. The round's cases stand: the memo `2-g` wraps its reason and lets its directory go, and `12-e` holds an empty `why:`. At `acbd2a879`'s code both cases were red, at `settle-removal.test.ts:198` with `2-g` kept with the old words and at `:243` with `12-e` kept with the old words (executed). Both pass after the fix (executed). Mutants of the block, executed at `949e8f19d` and again after the pins: `- nothing` alone made unread, which survived and was red after `fe8deafab` added `6-o`; the field's name check dropped, which survived and was red after `fe8deafab` added `13-f` (`file:`); the continuation check dropped, which survived and was red after `c376b9114` added `14-m` (a second item after the field); continuation lines refused, red; the emptiness check changed, red. The inputs the round listed are each held: `- nothing` alone (`6-o`), with a reason (`2-g`), a second item (`5-n`, `14-m`), another field (`13-f`) and an empty `why:` (`12-e`). The narrow set at `c376b9114` passed, 66 cases, with `settle-dialog.test.ts (2 tests)` among them (executed), and `2d44d7060` names that run in the closed row of `gaps.md`.
```

## Confirmations

```aicd
confirms: round-5#1
```
What holds: every memo of round 5's probe keeps its directory at `79255c45f`. The probe was written again from its row of `## Probes` as `test_tmp_round5again.test.ts` (executed). The heading `## Not Verified` and the heading `### Not verified` each give "it holds no section headed `## Not verified`". Prose gives "line 5 opens no table", and two tables give "line 9 is no row of two cells under the table's head". The rows `closed:`, a bare `closed` and `closed-loop` each read as open rows with their words. The indented table and the CRLF memo read their open row, and `readSettledAt` named none of the ten. The close's `answer:` lists the shapes from the reader's tests, and the case at `settle-removal.test.ts:224` pins each of them word for word, a list entry `- none`, a head with no line of dashes and two sections among them. For the class the replaced code handled, the `answer:` and the cases hold each item round 5 listed: no memo, the open and closed rows, the escaped bar, `- nothing`, and a table of another section. Two items the replaced lines handled are lost, and each is a finding of this round with its `regression:` line: rows under a deeper heading inside the section (finding 1), and a `why:` that continues on the next line (finding 2). The class the round-5#1 finding named, a memo out of the form's shape read as holding no open row, holds for every other shape the round tried.

```aicd
confirms: round-5#2
```
What holds: the first built-app case's body stands in a `try` whose `finally` writes `go` where it does not stand (`settle-dialog.test.ts:93`, `:127-130`), so a failure before the press no longer leaves the second case's synchronous commit looping in the hook. The body is unchanged but for its indent (`git diff ef6c5019f..79255c45f -- apps/desktop/test/settle-dialog.test.ts`, read). The close's break, a failure at `:99` before the press with the file ending in 32 s, is the build's claim and was read as one. The round did not run the built-app file. One path stays outside the `finally`: where vitest's bound for a case, `CASE_MS` of 60 s (`scripts/state-bound.mjs:23`), ends the first case while an `await` of it is still pending, the second case starts before the `finally` runs. That takes waits that each end inside their own 30 s bound and together pass 60 s before the press, and a wait that runs to its bound throws into the `finally` first. The round reads that as no finding.

```aicd
confirms: round-5#3
```
What holds: the closed row of `gaps.md` `## Not verified` now names the built-app run of `settle-dialog.test.ts` at `cec3d4ced` with its exit code and its line of cases (`gaps.md:7`, read). The commits after `cec3d4ced`, `e35407e34` and `79255c45f`, change the work item's records alone (`git diff --stat cec3d4ced..79255c45f`, read), so that run reads the code of the target. Round 5's search, run again over the work item's records outside `trail/rounds/`, now prints that row (executed).

What matched: whether the change does what the issue asks, for its first two *Done when* items as the correction row brings the open gaps row into this work. It does for each memo the round tried except the two shapes of findings 1 and 2. A memo in the form with an open row keeps its directory with the row's line, item and answerer. A memo of another shape keeps it with the reason. A memo whose rows are closed, or that reads `- nothing`, lets it go (executed, both probes).

What matched: whether what worked before still works. A memo in the form reads as it did at `1c5131ccf`: in break D, every case of `settle-removal.test.ts`, `settle.test.ts` and `daemon-settle.test.ts` other than the one at `settle-removal.test.ts:224` passed, 41 cases, and the round's run of its snippet passed all 42 (executed). A `decisions.md` is read as before, since the fix diff changes `readCommit` and `readSettledAt` by their docstrings alone (read).

What matched: whether the tests protect the fix diff, the seams of the prompt broken. For the reader's refusal paths and the bare `closed`, the build's mutation claim of 16 mutants at `0f6366c55`, each red by `cec3d4ced`, was read as a claim, and round 5's ten memos ran again as above. The check of the field after `- nothing` was broken (break D, *Probes*), and the case at `:224` failed on the memo `5-n`. The field's own emptiness, an empty `why:`, is held by no case at the target, and finding 2's case holds it. Two `## Not verified` sections give their lines (the memo `9-s`). A second heading inside a fenced block reads as a second section, which keeps the directory (read). For the close's reader against the plan, the round's probe listed `readSettledAt`'s unsettled directories as exactly the plan's removals, and round 5's probe at the target listed none of either (executed). The seam the fix diff leaves unheld is finding 1's.

What matched: the documents' paragraph at `docs/architecture.md:416`, and its Korean edition at `docs/architecture.ko.md:416`, against the code. The two editions state one rule: a directory stays while its `gaps.md` holds an open row, one whose `Item` cell does not open with the word `closed` and the item after it, or holds the section in a shape other than the table or the block `- nothing` (read). The code keeps that rule except where findings 1 and 2 stand, and the fix of each brings the code to the paragraph, so neither edition changes. The frame's two `to` lines at `frame/design.md:109` and `:114` are the paragraphs word for word (`cmp` of each `to` against its paragraph, executed).

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0` printed one line, `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`, as at rounds 4 and 5. The case stands: `VIEWS` is exported at the merge base, this work only adds the view `settle` to it, and its reader is `screenshots.ts:44` in its own file. The fix diff changes neither file. The case at `settle-removal.test.ts:224`, added at `9cf5c0fa5`, covers what no case of its group covers: a memo out of the form's shape, each named with its reason.

One subject: `apps/desktop/src/renderer/index.html` It is still the window page's markup and its style sheet, the 28 lines this work adds are the settle dialog's element and its rules, and the fix range does not change the file.

One subject: `apps/desktop/src/renderer/renderer.ts` It is still the window page's root, the table of the daemon's answers and the wiring of each dialog, and the 11 lines this work adds wire the settle dialog, which the fix range does not change.

One subject: `apps/desktop/test/screenshots-views.ts` It is still the screenshot run's table of views, the 4 lines this work adds join the `settle` view, which stands in `screenshots-settle.ts`, and the fix range does not change the file.

The probe read three shapes that let a directory go and do not lose a row, so none is a finding. They are a table with its head and its line of dashes and no row, `- nothing` with `why:` at no indent, and a `why:x` with no space. The plugin's reader refuses the first two. Each holds nothing open, and the paragraph at `docs/architecture.md:416` lets the table and the block go. The probe also read a heading ` ## Not done`, indented by one space, which CommonMark reads as a heading. The reader at the target keeps that directory as a line that is no row, and finding 1's fix ends the section there.

The correction row of 2026-12-19 on the screenshot run (`frame/plan.md:74`) names "the fix pass's own screenshot run at `d7ea0d853`", which no other record of the work item names: `grep -rn d7ea0d853` over the work item's directory, its lines that hold `screenshot` read, printed that row and the closed row of `gaps.md`, whose screenshot run is the orchestrator's at `a68e9289f` (executed). The row's decision stands on its other ground, which holds: `git diff a68e9289f..79255c45f` over the `screenshots` entry of `Check inputs` changes two doc comments alone, in `renderer/view/settle.ts` and `shared/protocol-settle.ts` (executed).

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite stays `unverified`. The round ran its two probe files, `settle-removal.test.ts`, `settle.test.ts` and `daemon-settle.test.ts` against break D and against its own snippet, and `settle-removal.test.ts` alone with its snippet's cases against the target's reader. It ran no other test file, no built-app file and no typecheck. | `apps/desktop/test/` | the orchestrator, through its broad run |
| Round 2's row stands unanswered at this target. The question is whether `git rev-parse --verify <id>^{commit}` says `fatal: Needed a single revision` on the git of GitHub's runners. The second built-app case of `settle-dialog.test.ts` waits for that message. | `apps/desktop/test/settle-dialog.test.ts` | the orchestrator, at the pull request's checks |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.11.0`, at `<root>` | exit 0. It named `apps/desktop/src/renderer/index.html` (2012 lines, 1984 at the merge base), `apps/desktop/src/renderer/renderer.ts` (925, 914) and `apps/desktop/test/screenshots-views.ts` (918, 914). |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0`, at `<root>` | exit 0. It printed `unreached export apps/desktop/test/screenshots.ts:12 VIEWS` alone. |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round6.test.ts`, in `<clone>/apps/desktop` at `79255c45f`. The probe committed nine directories, each holding a `gaps.md` alone, and printed `planSettle`'s plan and `readSettledAt`'s list. The memos were: a: `- nothing` with a `why:` continued on a line indented four spaces; b: a table with a closed row, then `### Phase 2` and a table with an open row; c: `- nothing`, then `### Phase 2` and that table; d: `- nothing` with an empty `why:`; e: `- nothing` with `why:` at no indent; f: a table with no row; g: a table with a closed row and then ` ## Not done` indented by one space; h: `- nothing` alone; i: `- nothing` with the field `file:` | exit 0, 1 passed. The plan removed b, c, e, f and h, and `readSettledAt` named exactly those five unsettled, each with no reason (findings 1 and 2). It kept a, d and i, each with "the block `- nothing` at line 5 holds more than its one field `why:`", and g with "line 9 is no row of two cells under the table's head". |
| The same probe file, with `git -C <clone> checkout 1c5131ccf -- apps/desktop/src/daemon/settle.ts` before the run, and the same checkout from `79255c45f` after it | exit 0. The plan kept b with three rows, the second table's head, its line of dashes and the open row at line 13, and c with the open row at line 11. It removed a, d, e, f, g, h and i. |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round5again.test.ts`, in `<clone>/apps/desktop` at `79255c45f`: round 5's ten memos, written again from its row | exit 0, 1 passed. The plan removed none of the ten, and `readSettledAt` named none (*Confirmations*, round-5#1). |
| Break D: in `<clone>`, the check of the field after `- nothing` taken out (`(why !== undefined && !/^why:\s*\S/u.test(why.line))` made `(why !== undefined && false)`, `settle.ts:214`); then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-removal.test.ts test/settle.test.ts test/daemon-settle.test.ts` in `<clone>/apps/desktop`; restored after the run | exit 1, 1 failed and 41 passed. The case at `settle-removal.test.ts:224` failed, listing `agentory/threads/5-n` under the plan's removals. |
| The snippets of findings 1 and 2 applied in `<clone>` to `settle.ts` and to `settle-removal.test.ts`; then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-removal.test.ts test/settle.test.ts test/daemon-settle.test.ts` in `<clone>/apps/desktop` | exit 0, 42 passed. |
| The same test edits with `settle.ts` restored to `79255c45f`; then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-removal.test.ts`; both files restored after the run | exit 1, 2 failed. The case at `:182` failed with `2-g` kept, "holds more than its one field `why:`". The case at `:224` failed with `11-u` removed and `12-e` kept with the old words. |
