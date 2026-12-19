# Review round 8: 1797643238-a-connected-repositorys-records-are-never-settled

```aicd
target: ed4f3dbbd, fixes f30fea9a9..ed4f3dbbd
```

This is a verifying round. It answers the one finding round 7 closed, and it reviews the fix diff as code. The range holds `177a77c77`, which records round 7. Then `419f24f3c` changes `settle.ts#openGapsOf` and adds memos to one case of `settle-removal.test.ts`, and `a56e4ff35` puts a tab into one of those memos. `7863c964b` names the fix pass's built-app run in `gaps.md`, and `ed4f3dbbd` records round 7's close. `git log --merges f30fea9a9..ed4f3dbbd` printed nothing, so the range holds no merge of the base.

The issue was read with `gh issue view 139 --comments`. The correction row of 2026-12-19 in `frame/plan.md` *Judgments of the run* brings the open gaps row of the issue's second *Done when* item into this work. So the round holds the fix to the first two *Done when* items, as rounds 5 to 7 did. No `agentory/parity.json` is declared. Probes ran in a `git clone --no-local` of the branch at `ed4f3dbbd`, written `<clone>` below. The worktree's two `node_modules` directories and `apps/desktop/dist` were copied into it. `<scratch>` below is the round's scratch directory, and `<plugin>` is the root of the AgenticSeal plugin, release 0.63.2. After the last run, `git -C <clone> status --porcelain` listed the round's probe file alone.

Carried from rounds 1 to 7, not established again: where `settle.ts#readCommit`, `settle-removal.ts#planSettle` and `settle.ts#readSettledAt` stand, and that `readCommit` has two callers, `planSettle` and `readSettledAt`. Also carried: the plugin's `lib/gaps.py#check_text` is the plugin's reader of the same form, and round 2's open question on the git of GitHub's runners. Round-3#1 stands closed `deferred #1605`, and it is not written up again. Each verdict below was reached at `ed4f3dbbd`.

## Findings

### 1. A second `Not verified` heading written as a setext heading, with a no-break space, in emphasis, or with a colon is still not counted, so the open rows under it are dropped and the settle's commit removes their directory

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/settle.ts:204`, `apps/desktop/src/daemon/settle.ts:203`, `apps/desktop/src/daemon/settle.ts:179-181`, `apps/desktop/test/settle-removal.test.ts:247-252`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round8.test.ts` in `<clone>/apps/desktop`, at `ed4f3dbbd` and with `settle.ts` at `177a77c77`; executed `python3 -I <scratch>/test_tmp_plugin_gaps.py <plugin>/lib`; executed `git grep -n -i -E '^[^a-z]*not[^a-z]*verified[^a-z]*$' -- '*gaps.md'` at `<root>`; executed `git grep -n -F 'any case or spacing' -- apps docs` at `<root>`; read `apps/desktop/role-bundle/skills/implement/SKILL.md:411-419`, `docs/architecture.md:416`, `apps/desktop/src/daemon/settle.ts:8-10`, `apps/desktop/role-bundle/templates/records/sdd-gaps.md`
reopens: round-7#1
recurs: round-7#1
```

Why the close does not hold: the unit is `settle.ts#openGapsOf`, the function round-7#1 named. Round 7 named the class as every spelling of a heading that CommonMark (the Markdown standard the reader follows) reads as `Not verified` and that the section's heading match misses. `419f24f3c` counts only the ATX headings among them, the headings opened by a run of `#`. The close's `answer:` says that "a spelling of the second heading can end the first section only where both readings miss it, and one reading now serves both". The code does otherwise. `settle.ts:204` counts a heading only where `headingOf` reads it and its words, split at spaces and tabs alone, are `not verified`. So four kinds of spelling a person reads as the same heading still escape the count:

- A setext heading, a line of text over a line of `-` or `=`. CommonMark reads it as a heading of level 2 or 1. `headingOf` reads no setext heading, so the line is never counted, wherever it stands.
- A no-break space between the words, as `## Not` U+00A0 `verified`. `headingOf` reads the line as a heading, so it ends the section, but the split at `[ \t\r]` keeps `Not` U+00A0 `verified` as one word, so the line is not counted.
- A mark around the words, as `## **Not verified**`.
- A mark after the words, as `## Not verified:`, or `## Not verified#`, whose `#` CommonMark keeps as text.

The probe committed one memo for each (*Probes*). Each holds `## Not verified` over a closed row, or `- nothing`, and a second heading over a table with one open row. At `ed4f3dbbd`, `planSettle` removed each directory: d (setext of level 2 after `## Not done`), e (the same of level 1), f (setext before the section, which reads `- nothing`), h (the no-break space), i (the colon), j (the emphasis) and o (the attached `#`). `readSettledAt` named each of them unsettled, with no reason. With `settle.ts` as `177a77c77` held it, the probe removed the same seven, so the fix pass's commits did not make them, and the line is `reopens:`. The plugin's `check_text` gives no open row and no refusal for any of the seven (executed), so its gate stops none of them either.

The memos round 7 listed now hold. Memos a, b and c, round 7's j, k and n written again from its row, were kept with "it holds that section at lines 3, 9", or "3, 8" for c. A CRLF memo with `##  Not \t verified` (memo l) and a level-1 `# Not verified` before the section (memo n) were kept the same way. A CRLF memo with one exact section and an open row (memo k) kept its directory with the row's line, item and answerer. That last one settles by a run the `\r` input the close's `answer:` held by reading alone.

The form keeps each of these directories. The role bundle's form says that "any other spelling of the heading" fails the check "rather than reporting zero, because zero reads as 'everything has been closed'" (`role-bundle/skills/implement/SKILL.md:411-419`). `docs/architecture.md:416`, which the correction row of 2026-12-19 brings into this work, keeps a directory whose `gaps.md` "holds that section in any shape but the table `| Item | Who must answer |` or the block `- nothing`". The module's own rule is that "a record that cannot be read is not a record with nothing open" (`settle.ts:8-10`). The cost of the defect is the one the orchestrator grades `must`: a directory removed that holds an open row. No `gaps.md` in the tree holds such a line today: the search for a line whose words read `not verified` with any marks around them printed nothing but the exact headings, which it filters out (executed). The template writes the heading as `## Not verified` (`role-bundle/templates/records/sdd-gaps.md`).

Each fix so far has chased a spelling: rounds 6 and 7 found one, the fix counted it, and the next round found another. The fix below stops counting by spelling. It counts every line whose letters alone, with their case folded, read `notverified`, whatever marks, spacing, underline or level stand around them. A second section in any of these spellings then keeps the memo unread. The section's end at `settle.ts:209` stays as it is.

The replaced line, `settle.ts:204`, handles these inputs, and the fix keeps each:

- An ATX heading of level 1 or 2, with up to three spaces before it, a space or a tab after the run of `#`, its inner spaces and tabs, its case, and a closing run of `#`. The letters of each read `notverified`, so each counts. The memos `15-i` to `19-h` of the case at `settle-removal.test.ts:229` still pass with the fix (executed).
- `## Not Verified` alone, with no exact heading, still gives "it holds no section headed `## Not verified`" (`1-h`), since the section is still found by the exact match at `:205`.
- Two exact headings still give "it holds that section at lines …" (`9-s`).
- A `\r` at a line's end is no letter, so a CRLF memo reads the same (memos k and l).

The replaced line counted no line that is not a heading of level 1 or 2. The fix counts these too, and each keeps its memo unread: a heading of level 3 or below whose letters read `notverified`, a line indented four spaces (which CommonMark reads as code), a prose line `Not verified.`, and a table row whose cells' letters read `notverified` together. Inside the section each of them was already unread as a line that is no row, so only the reason changes. Outside it, such a line keeps a directory that could go. That fails closed: the directory stays, and its `gaps.md` names why.

The fix's list is still a sample. A second heading with other words, as `## Not verified (phase 2)` or `## Still not verified`, ends the section and is not counted. The fix pass's `answer:` should say so, as `skills/code-review/SKILL.md` *A finding is not closed too early* asks, with the home that part takes.

Precondition: lines are split at `\n` alone, as the function already splits them. `\p{L}` needs the `u` flag, which the pattern carries. The fix touches no OS boundary.

The statements of the rule the fix reaches: `git grep -n -F 'any case or spacing' -- apps docs` printed `settle.ts:180` and `settle-removal.test.ts:247` (executed). The comment at `settle.ts:203` states it in other words. `docs/architecture.md:416` and its Korean edition already state the rule the fix keeps, so neither changes. The search is a sample, since a statement in other words escapes it.

```ts
// apps/desktop/src/daemon/settle.ts:203-204, in place of the comment and the line that count the headings of the section.
  // Every line whose letters alone, with their case folded, read `notverified` counts as a heading of the section, whatever marks, spacing, underline or level stand around them: a setext heading's text, a heading in emphasis or with a colon, a no-break space between the words. The section is the one spelt exactly `## Not verified`, and a second such line keeps the memo unread, so no spelling of it can end the first section, or stand outside it, and drop the rows under it.
  const named = lines.flatMap((line, index) => (line.replace(/[^\p{L}]/gu, "").toLowerCase() === "notverified" ? [index] : []));
```

The docstring at `settle.ts:178-181` then reads: "one section headed exactly `## Not verified`, with no second line whose letters alone, in any case, read `Not verified`, up to the next heading of level 1 or 2, …".

The round ran the snippet with the two memos below in the case at `settle-removal.test.ts:229`. The case passed, 12 cases of the file. Against the reader at `ed4f3dbbd`, the case failed at `settle-removal.test.ts:258`, with `20-s` and `21-w` missing from the plan's keeps (*Probes*). With the snippet, the probe kept every memo but q, whose second heading `##` is empty and is another section by the form.

```ts
// apps/desktop/test/settle-removal.test.ts:247, the comment over the memos `15-i` to `21-w`:
    // A second line whose letters alone, in any case, read `Not verified`, a heading in any spelling, counts as a second section, so it cannot end the first, or stand after another heading, and drop the open row under it.
// after the memo `19-h`:
    write(repo, `${T}/20-s/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not done", "", "nothing", "", "Not verified", "------------", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/21-w/gaps.md`, memo("## Not verified", "", "- nothing", "", "## **Not verified:**", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
// and in its plan's keeps, after the row of `2-p`:
        { directory: `${T}/20-s`, rows: [unread("it holds that section at lines 3, 11")] },
        { directory: `${T}/21-w`, rows: [unread("it holds that section at lines 3, 7")] },
```

```aicd
verdict: fixed a04465c73
answer: Spellings are no longer chased. Following the orchestrator's direction, `openGapsOf` is closed by construction at `a04465c73`, in the direction that fails closed. It names every line of the whole memo whose letters alone (`\p{L}`), joined with their case folded, hold `notverified`, whatever their shape: a heading of any level or style, a setext heading's text, emphasis, a colon, an attached `#`, words after the heading such as `## Not verified (phase 2)`, prose, a code line or a cell. The memo is read only where exactly one such line stands and it is the exact heading `## Not verified`. With no exact heading the memo gives "it holds no section headed `## Not verified`". With more than one such line it gives "it reads `Not verified` at lines …, where only its one heading `## Not verified` may", which names each line. Either way the directory is kept. The rest of the reader stays: the table or the block `- nothing`, the `closed` rows, and the section's end. The end goes back to its own pattern of level 1 or 2, since the local `headingOf` of round 7 now served it alone. The suggested fix of the round, letters equal to `notverified`, would have missed `## Not verified (phase 2)` and `## Still not verified`. The containment test names both, so a second heading with other words around the two words cannot end the first section unnamed. A heading whose words do not hold `not verified` at all, such as `## Phase 2`, still ends the section where it is of level 1 or 2. That is the form's next section, and its rows are none of this one. The case "keeps a directory whose `gaps.md` it cannot read in the form's shape…" gains the round's memos `20-s` (a setext heading after `## Not done`) and `21-w` (`## **Not verified:**`), with `22-p` (`## Not verified (phase 2)`), `23-x` (the prose line "is not verified yet" under `## Not done`) and `24-n` (a no-break space between the words). At `352a5e111`'s code the case was red at `settle-removal.test.ts:261`, with all five directories among the removals (executed), and it passes after the fix (executed). The memos `9-s` and `15-i` to `19-h` keep their directories with the new words. Mutants of the rule, executed, 7: a space kept in the letters, the case not folded, equality in place of containment, the count of named lines dropped, the exact heading not required, and the section's end back to `/^#{1,6} /`. Each was red. One survived: ASCII letters in place of `\p{L}`. It differs only on a line whose non-ASCII letters stand between `not` and `verified`, which `\p{L}` as the orchestrator gave it does not name; no case pins that choice. A probe over this repository at HEAD, `readCommit` over `agentory/threads/` with its file deleted after the run, read 11 directories (executed). The rule keeps no directory there that it did not keep before. The four it keeps each hold a real open row of `## Not verified`. The same probe read the 672 distinct `gaps.md` objects of the repository's history (executed). Eight hold another line whose letters hold `notverified`, so the rule would now keep their directories. Each is a prose mention of the section, such as "the row of *Not verified* above" or "(see *Not verified*)", or a cell that cites a round's record beside the words. None stands at HEAD, since each belongs to a work item already settled. `docs/architecture.md` *Records are committed to the repository* and its Korean edition now state this rule in place, and so does the changelog's *What stays*. The narrow set at `a04465c73`, `settle-removal`, `settle`, `view-settle`, `daemon-settle`, `daemon-release-close` and `settle-dialog`, passed, 6 files and 66 cases, with `settle-dialog.test.ts (2 tests)` among them (executed). `2a4a1bb4e` names that run in the closed row of `gaps.md`.
```

## Confirmations

What matched: whether the change does what the issue asks, for its first two *Done when* items as the correction row brings the open gaps row into this work. It does for each memo the round tried, except the spellings of finding 1. A memo in the form with an open row keeps its directory with the row's line, item and answerer. A memo of another shape keeps it with the reason. A memo whose rows are closed, or that reads `- nothing`, lets it go (executed, the probe).

What matched: whether what worked before still works. The fix diff changes `openGapsOf` alone, and its callers and its result's type are unchanged (`git diff f30fea9a9..ed4f3dbbd -- apps/desktop/src`, read). The section's end at `settle.ts:209` reads `headingOf(line) !== null`, which is the test the end used at `f30fea9a9`. With the round's snippet in place, `settle.test.ts` and `daemon-settle.test.ts` passed, and `settle-removal.test.ts` passed once the two keeps stood in the plan's order (executed).

What matched: whether the tests protect the fix diff. The diff touches no seam between modules: `openGapsOf` is a function inside `settle.ts`, and its one caller, `readCommit`, and that caller's two callers did not change. So the round owes no break of a seam. The round read the fix pass's mutation claims for `headingOf` and the count as claims. Its probe broke the reader's inputs at the seam of the fix, the count of the section's headings, and found finding 1 there.

What matched: the `gaps.md` diff of the range rewords the one closed row in place, adding the built-app run of round 7's fix pass at `a56e4ff35`, and no row leaves it. The commits after `a56e4ff35` change the work item's records alone (`git diff --stat a56e4ff35..ed4f3dbbd`, read), so that run reads the code of the target. The round did not run the built-app file.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0` printed one line, `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`, as at rounds 4 to 7. The case stands: `VIEWS` is exported at the merge base, this work only adds the view `settle` to it, and its reader is `screenshots.ts:44` in its own file. The fix diff changes neither file. The fix diff adds no case. It adds the memos `15-i` to `19-h` to the case at `settle-removal.test.ts:229`, and each pins a part of the heading no other memo pins: the indent, the tab after the run, the inner spacing, the closing run, and the level 1 with the case.

One subject: `apps/desktop/src/renderer/index.html` It is still the window page's markup and its style sheet, the 28 lines this work adds are the settle dialog's element and its rules, and the fix range does not change the file.

One subject: `apps/desktop/src/renderer/renderer.ts` It is still the window page's root, the table of the daemon's answers and the wiring of each dialog, and the 11 lines this work adds wire the settle dialog, which the fix range does not change.

One subject: `apps/desktop/test/screenshots-views.ts` It is still the screenshot run's table of views, the 4 lines this work adds join the `settle` view, which stands in `screenshots-settle.ts`, and the fix range does not change the file.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite stays `unverified`. The round ran its probe file at the target and at `177a77c77`'s reader. It ran `settle-removal.test.ts`, `settle.test.ts` and `daemon-settle.test.ts` with its snippet, and `settle-removal.test.ts` alone with its two memos against the target's reader. It ran no other test file, no built-app file and no typecheck. | `apps/desktop/test/` | the orchestrator, through its broad run |
| Round 2's row, carried and not opened again at this target. The question is whether `git rev-parse --verify <id>^{commit}` says `fatal: Needed a single revision` on the git of GitHub's runners. The second built-app case of `settle-dialog.test.ts` waits for that message. | `apps/desktop/test/settle-dialog.test.ts` | the orchestrator, at the pull request's checks |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.11.0`, at `<root>` | exit 0. It named `apps/desktop/src/renderer/index.html` (2012 lines, 1984 at the merge base), `apps/desktop/src/renderer/renderer.ts` (925, 914) and `apps/desktop/test/screenshots-views.ts` (918, 914). |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0`, at `<root>` | exit 0. It printed `unreached export apps/desktop/test/screenshots.ts:12 VIEWS` alone. |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round8.test.ts`, in `<clone>/apps/desktop` at `ed4f3dbbd`. The probe committed 17 directories, each holding a `gaps.md` alone, and printed `planSettle`'s plan and `readSettledAt`'s list. Memos a, b and c are round 7's j, k and n. The others: d, a closed table, `## Not done`, then the setext heading `Not verified` over `---` and an open table; e, the same over `===`; f, the setext heading and an open table before `## Not verified` with `- nothing`; g, the setext heading inside the section; h, `## Not` U+00A0 `verified`; i, `## Not verified:`; j, `## **Not verified**`; k, one exact section with an open row, CRLF; l, `##  Not \t verified`, CRLF; m, a fenced block holding `# run this` after the table; n, `# Not verified` with an open table before the section; o, `## Not verified#`; p, `## Not verified ##` alone; q, `##` alone after the table, CRLF | exit 0, 1 passed. The plan removed d, e, f, h, i, j, o and q, and `readSettledAt` named exactly those unsettled, each with no reason. It kept a, b, l, n (lines 3, 9), c (3, 8), g and m (line 9 is no row), k (the open row at line 7) and p (no section headed `## Not verified`). |
| The same probe file, with `git -C <clone> checkout 177a77c77 -- apps/desktop/src/daemon/settle.ts` before the run, and the same checkout from `HEAD` after it | exit 0, 1 passed. The plan removed a, b, c, d, e, f, h, i, j, l, n, o and q. It kept g, k, m and p as at the target. |
| `python3 -I <scratch>/test_tmp_plugin_gaps.py <plugin>/lib`: memos d, e, f, h, i, j and o through the plugin's `lib/gaps.py#check_text` | exit 0. Each gave no open row and no refusal; each but f gave the closed row alone. |
| Finding 1's snippet and its two memos applied in `<clone>`; then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round8.test.ts test/settle-removal.test.ts test/settle.test.ts test/daemon-settle.test.ts` in `<clone>/apps/desktop` | exit 1, 3 files passed, 42 of 43 cases. The one failure was the case at `settle-removal.test.ts:229`, on the order of the two keeps the round added, which the round had put before `2-p`. The probe kept every memo but q, d to j and o with "it holds that section at lines …". |
| The keeps put after `2-p`; then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-removal.test.ts` | exit 0, 12 passed. |
| The same test edits with `settle.ts` restored to `ed4f3dbbd`; then the same command; the test file restored after the run | exit 1, 1 failed and 11 passed. The case at `:229` failed at `settle-removal.test.ts:258`, with `20-s` and `21-w` missing from the plan's keeps. |
