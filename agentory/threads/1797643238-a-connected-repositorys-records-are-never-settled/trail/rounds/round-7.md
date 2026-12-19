# Review round 7: 1797643238-a-connected-repositorys-records-are-never-settled

```aicd
target: f30fea9a9, fixes 79255c45f..f30fea9a9
```

This is a verifying round. It answers the two findings round 6 closed, and it reviews the fix diff as code. The range holds `acbd2a879`, which records round 6. Then `949e8f19d` changes `settle.ts#openGapsOf`, and `fe8deafab` and `c376b9114` add memos to two cases of `settle-removal.test.ts`. `2d44d7060` names the fix pass's built-app run in `gaps.md`, and `f30fea9a9` records round 6's closes. `git log --merges 79255c45f..f30fea9a9` printed nothing, so the range holds no merge of the base.

The issue was read with `gh issue view 139 --comments`. The correction row of 2026-12-19 in `frame/plan.md` *Judgments of the run* brings the open gaps row of the issue's second *Done when* item into this work. So the round holds the fix to the first two *Done when* items, as rounds 5 and 6 did. No `agentory/parity.json` is declared. Probes ran in a `git clone --no-local` of the branch at `f30fea9a9`, written `<clone>` below. The worktree's two `node_modules` directories and `apps/desktop/dist` were copied into it. `<scratch>` below is the round's scratch directory, and `<plugin>` is the root of the AgenticSeal plugin, release 0.63.2. After the last run, `git -C <clone> status --porcelain` listed the round's probe file alone.

Carried from rounds 1 to 6, not established again: where `settle.ts#readCommit`, `settle-removal.ts#planSettle` and `settle.ts#readSettledAt` stand, and that `readCommit` has two callers, `planSettle` and `readSettledAt`. Also carried: the plugin's `lib/gaps.py#check_text` is the plugin's reader of the same form. Round-3#1 stands closed `deferred #1605`, and it is not written up again. Each verdict below was reached at `f30fea9a9`.

## Findings

### 1. A second `## Not verified` heading with an indent or a tab now ends the first section, so the open rows under it are dropped and the settle's commit removes their directory

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/settle.ts:193-196`, `apps/desktop/src/daemon/settle.ts:198`, `apps/desktop/src/daemon/settle.ts:174-188`, `apps/desktop/test/settle-removal.test.ts:229`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round7.test.ts` in `<clone>/apps/desktop`, at `f30fea9a9` and with `settle.ts` at `acbd2a879`; executed `python3 -I <scratch>/test_tmp_plugin_gaps.py <plugin>/lib`; read `docs/architecture.md:416`, `apps/desktop/role-bundle/skills/implement/SKILL.md:411-419`, `apps/desktop/src/daemon/settle.ts:8-10`
regression: round-6#1
recurs: round-6#1
```

Why it matters: the unit is `settle.ts#openGapsOf`, whose section end `949e8f19d` rewrote for round-6#1. Two lines of that function disagree about what a heading is. The section's heading is found only where a line, with its end trimmed, is exactly `## Not verified` (`settle.ts:193`). The section's end is now any heading of level 1 or 2, with up to three spaces before it and a space, a tab or the line's end after the run of `#` (`settle.ts:198`). So a second `## Not verified` written with one to three spaces before it, or with a tab after `##`, is not counted as a second section. It ends the first section instead. The rows under it are read as rows of another section, which keep nothing.

The probe committed one memo for each shape (*Probes*). Each memo holds `## Not verified` with a table of one closed row, and then a second `Not verified` heading over a table of one open row. At `f30fea9a9`, `planSettle` removed each directory whose second heading was ` ## Not verified` (memo j), `##\tNot verified` (memo k), or `   ## Not verified` after a `- nothing` block (memo n). The CRLF edition of memo j (memo w) was removed too. `readSettledAt` named each of them unsettled, with no reason. The same probe, run with `settle.ts` as `acbd2a879` held it, kept j, k, n and w. Each was kept with "line 9 is no row of two cells under the table's head", or with the `- nothing` block's words for n. That is because the old end, `/^#{1,6} /`, did not read an indented heading or a heading followed by a tab as an end. So the fix pass's own commit made these shapes remove a directory that holds an open row. The plugin's `check_text` refuses j and n with "more than one `## Not verified` section". Two more spellings were removed at both commits: `##  Not verified` with two spaces (memo l), and `## Not verified ##` with a closing run (memo m). They are no regression, and the class owes them too.

The frame and the documents keep such a directory. `docs/architecture.md:416`, and the frame's `to` at `frame/design.md:109` that states it word for word, keep a directory while its `gaps.md` "holds that section in any shape but the table `| Item | Who must answer |` or the block `- nothing`". The correction row of 2026-12-19 (`frame/plan.md:73`) brings that paragraph into the work. The role bundle's form says that "any other spelling of the heading" fails the check, "because zero reads as 'everything has been closed'" (`role-bundle/skills/implement/SKILL.md:411-419`). The module's own rule is that "a record that cannot be read is not a record with nothing open" (`settle.ts:8-10`). The fix of round-6#1 widened the section's end to every heading CommonMark reads at level 1 or 2. It left the section's own heading matched at the line's start alone. The defect came from round 6's snippet, which the fix pass applied as written. Its list of the inputs the replaced end handled named three inputs. It missed a fourth: the replaced end kept an indented heading, or a heading with a tab, as a line of the section, so such a memo was unread and kept.

The class is every spelling of a level-2 heading that CommonMark reads as `Not verified` and that `settle.ts:193` does not take as that heading. The round listed it by taking apart the grammar of a CommonMark ATX heading (a heading opened by a run of `#`): the indent of up to three spaces, the run `##`, the space or tab after the run, the text with its inner spaces and its case, a closing run of `#`, and the end of the line. Each part has a probe memo: the indent (j, n, w), the tab (k), two spaces (l), the closing run (m). The case was read: `## Not Verified` after the section is another heading by the form, and it ends the section at both commits. A heading of level 1, `# Not verified`, is a different heading, and the fix leaves it out. A setext heading, a text line over `---`, stands inside the section as a line that is no row, so the memo is kept. The list is a sample of spellings, since the heading's text is open-ended. The fix counts every spelling the grammar gives.

The replaced lines, `settle.ts:193-196`, handle these inputs, and the fix keeps each:

- A memo with no line `## Not verified` gives "it holds no section headed `## Not verified`". That covers `## Not Verified` and `### Not verified` alone (`1-h` of the case at `:229`, and round 5's memos).
- Two lines `## Not verified` give "it holds that section at lines …" (`9-s`).
- `## Not verified` with spaces or `\r` after it is the heading (the CRLF memo of round 5).

The fix counts as that section each heading of level 2 whose text, in any case and spacing, is `Not verified`. The section is the one spelt exactly `## Not verified` at the line's start, and a second heading in any spelling gives the reason for two sections. Precondition: lines are split at `\n` alone, as the function already splits them, so a `\r` stays at a line's end, and the pattern allows it there. The statements of the section's heading that the fix reaches are the docstring at `settle.ts:178-180` and the lines at `:193-196`. `git grep -n -F 'headed exactly' -- apps/desktop/src docs` printed `settle.ts:179` alone (executed). `docs/architecture.md:416` and its Korean edition already state the rule this fix keeps, so neither changes. The search is a sample.

```ts
// apps/desktop/src/daemon/settle.ts:193-196, in place of the four lines that find the section's heading.
  // Each heading of level 2 that CommonMark reads as `Not verified`, in any case: up to three spaces, `##`, a space or a tab, the words, and a closing run of `#`. The section is the one spelt exactly so at the line's start, and a second in any spelling keeps the memo unread, since the section's end below reads it as a heading.
  const named = lines.flatMap((line, index) => (/^ {0,3}##[ \t]+not[ \t]+verified(?:[ \t]+#*)?[ \t\r]*$/iu.test(line) ? [index] : []));
  const [start] = named.filter((index) => lines[index]?.trimEnd() === "## Not verified");
  if (start === undefined) return unread("it holds no section headed `## Not verified`");
  if (named.length > 1) return unread(`it holds that section at lines ${named.map((index) => String(index + 1)).join(", ")}`);
```

The docstring at `settle.ts:178-180` then reads: "one section headed exactly `## Not verified`, with no second heading of level 2 that reads as `Not verified` in any case or spacing, up to the next heading of level 1 or 2, …".

The cases the fix owes stand in the case at `settle-removal.test.ts:229`. The round ran the snippet with these two memos and their rows, and the probe beside them. `settle-removal.test.ts`, `settle.test.ts` and `daemon-settle.test.ts` passed, 42 cases. The probe kept each of j to n and w with "it holds that section at lines 3, 9", or "3, 8" for n. Against the reader at `f30fea9a9`, the case failed and listed `15-i` and `16-t` under the plan's removals (*Probes*).

```ts
// apps/desktop/test/settle-removal.test.ts, in the case at :229, after the memo `14-m`.
    write(repo, `${T}/15-i/gaps.md`, memo("## Not verified", "", ...TABLE, "| closed The screenshot run | seen |", "", " ## Not verified", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/16-t/gaps.md`, memo("## Not verified", "", "- nothing", "", "##\tNot verified", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
// and in its plan's keeps, after the row of `14-m`:
        { directory: `${T}/15-i`, rows: [unread("it holds that section at lines 3, 9")] },
        { directory: `${T}/16-t`, rows: [unread("it holds that section at lines 3, 7")] },
```

```aicd
verdict: fixed a56e4ff35
answer: The round's fix was taken and widened to the whole class at `419f24f3c`, as the orchestrator asked. `openGapsOf` now reads a heading through one local reading, `headingOf`, which both rules share. A line is a heading of level 1 or 2 where it has up to three spaces, `#` or `##`, then a space, a tab or the line's end, which is the test the section's end already used. Its words are what follows, with a closing run of `#` and the spaces at either end taken off. Each heading whose words, with their inner spaces and tabs folded to one space, case-fold to `not verified` counts toward the one-section rule, `# Not verified` of level 1 among them. The section is the one spelt exactly `## Not verified`, and two or more such headings give "it holds that section at lines …". The section's end reads `headingOf` too, so no line can end the section without also being read as a heading of it where its words are `Not verified`. A spelling of the second heading can end the first section only where both readings miss it, and one reading now serves both. The docstring states the rule in the round's words, widened to level 1 or 2. The round's memos `15-i` (one space of indent) and `16-t` (a tab after `##`) stand in the case "keeps a directory whose `gaps.md` it cannot read in the form's shape…". The pass adds `17-l` (`##  Not \t verified`), `18-m` (`## Not verified ##`) and `19-h` (`#   NOT VERIFIED  #`). At `177a77c77`'s code the case was red at `settle-removal.test.ts:256`, with all five directories among the removals (executed), and it passes after the fix (executed). Mutants of the reading, executed: no indent allowed, a space alone after the run, level 2 alone, the closing run kept, the inner spacing not folded, the case not folded, the exact spelling not required for the section, the count of sections dropped, and the end back to `/^#{1,2} /`. Each was red, but for the inner spacing, which survived until `a56e4ff35` put a tab between the words of `17-l`, and was then red. Two of the inputs the replaced lines handled are held by a case: a memo with no exact heading (`1-h`, with `## Not Verified`) and two exact headings (`9-s`). The third, a heading with `\r` after it, is held by no committed case: it was read, since `headingOf` allows `\r` after the run and trims the line's end, and the exact match trims it too (read). The documents already state this rule, so neither edition changes. The narrow set at `a56e4ff35`, `settle-removal`, `settle`, `view-settle`, `daemon-settle`, `daemon-release-close` and `settle-dialog`, passed, 6 files and 66 cases, with `settle-dialog.test.ts (2 tests)` among them (executed). `7863c964b` names that run in the closed row of `gaps.md`.
```

## Confirmations

```aicd
confirms: round-6#1
```
What holds: a heading below level 2 inside `## Not verified` no longer ends the section. Round 6's probe was written again from its row of `## Probes` as part of `test_tmp_round7.test.ts` (executed). Memo b, a closed table, `### Phase 2` and an open table, was kept with "line 9 is no row of two cells under the table's head". Memo c, `- nothing`, `### Phase 2` and the table, was kept with the `- nothing` block's words. `readSettledAt` named neither. Memo g, whose ` ## Not done` is indented by one space, ends its section there and lets its directory go, as the close's `answer:` states and the memo `5-i` pins. The three inputs the close lists are each held: a `## Not done` ends the section, a table of another section is no row, and a memo with no heading after the section reads to its end. The class the replaced end handled lost one item, the indented or tabbed heading that the old end kept as a line of the section. That item is finding 1, with its `regression:` line.

```aicd
confirms: round-6#2
```
What holds: a `- nothing` block whose `why:` continues on lines indented four spaces lets its directory go. Memo a of round 6's probe went at `f30fea9a9`, and `readSettledAt` named it unsettled with no reason, as a memo with nothing open (executed). An empty `why:` (memo d) was kept with "holds its field `why:` with no reason". A field other than `why:` (memo i) was kept with "holds more than its one field `why:`". The round also tried the seams of the new continuation. A table row indented four spaces after `why:` (memo o) is read as the value's text, as the form gives a value. A continuation after a blank line (memo p) and an empty `why:` continued on the next line (memo r) let their directories go. A continuation indented by a tab (memo q) and a `### Phase 2` after the field (memo s) were kept with "holds more than its one field `why:`". None of these drops a row the form reads as open. The close's `answer:` lists each input round 6 listed, with the memo that holds it: `6-o`, `2-g`, `5-n`, `14-m`, `13-f` and `12-e`. The cases stand in the two cases at `settle-removal.test.ts:182` and `:229` (read). The mutation claims in the `answer:` were read as claims.

What matched: whether the change does what the issue asks, for its first two *Done when* items as the correction row brings the open gaps row into this work. It does for each memo the round tried, except the shapes of finding 1. A memo in the form with an open row keeps its directory with the row's line, item and answerer. A memo of another shape keeps it with the reason. A memo whose rows are closed, or that reads `- nothing`, lets it go (executed, the probe).

What matched: whether what worked before still works. The fix diff changes `openGapsOf` alone, and its callers and its result's type are unchanged (`git diff 79255c45f..f30fea9a9 -- apps/desktop/src`, read). With the round's snippet in place, every case of `settle-removal.test.ts`, `settle.test.ts` and `daemon-settle.test.ts` passed. Against the target's reader, only the case at `:229` failed, on the two memos the round added (executed).

What matched: whether the tests protect the fix diff. The diff touches no seam between modules: `openGapsOf` is a function inside `settle.ts`, and its one caller, `readCommit`, and that caller's two callers did not change. So the round owes no break of a seam. The round read the fix pass's mutation claims for the section's end and for the `- nothing` block as claims. Its probe broke the reader's inputs at the seams of the two fixes, the section's end and the block's continuation, and found finding 1 at the first.

What matched: the reader against `docs/architecture.md:416`, its Korean edition at `docs/architecture.ko.md:416`, the role bundle's form at `apps/desktop/role-bundle/skills/implement/SKILL.md:411-419`, and the plugin's `lib/gaps.py`. The code keeps the paragraph's rule except where finding 1 stands, and the fix of finding 1 brings the code to the paragraph, so neither edition changes. The plugin's reader ends its section at any heading, and it counts a second section only where its heading, stripped, is exactly `## Not verified`. So it drops the rows of memos k, l and m (executed). `settle.ts:8-10` binds this reader to keep what it cannot read, so the plugin's reading is no ground to drop them here.

What matched: the `gaps.md` diff of the range rewords the one closed row in place, adding the fix pass's built-app run at `c376b9114`, and no row leaves it. The commits after `c376b9114` change the work item's records alone (`git diff --stat c376b9114..f30fea9a9`, read), so that run reads the code of the target. The round did not run the built-app file.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0` printed one line, `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`, as at rounds 4 to 6. The case stands: `VIEWS` is exported at the merge base, this work only adds the view `settle` to it, and its reader is `screenshots.ts:44` in its own file. The fix diff changes neither file. The fix diff adds no case. It adds memos to the two cases at `settle-removal.test.ts:182` and `:229`, and each memo pins a shape no other memo of its case pins.

One subject: `apps/desktop/src/renderer/index.html` It is still the window page's markup and its style sheet, the 28 lines this work adds are the settle dialog's element and its rules, and the fix range does not change the file.

One subject: `apps/desktop/src/renderer/renderer.ts` It is still the window page's root, the table of the daemon's answers and the wiring of each dialog, and the 11 lines this work adds wire the settle dialog, which the fix range does not change.

One subject: `apps/desktop/test/screenshots-views.ts` It is still the screenshot run's table of views, the 4 lines this work adds join the `settle` view, which stands in `screenshots-settle.ts`, and the fix range does not change the file.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite stays `unverified`. The round ran its probe file at the target, at `acbd2a879`'s reader and with its snippet. It ran `settle-removal.test.ts`, `settle.test.ts` and `daemon-settle.test.ts` with its snippet, and `settle-removal.test.ts` alone with its cases against the target's reader. It ran no other test file, no built-app file and no typecheck. | `apps/desktop/test/` | the orchestrator, through its broad run |
| Round 2's row stands unanswered at this target. The question is whether `git rev-parse --verify <id>^{commit}` says `fatal: Needed a single revision` on the git of GitHub's runners. The second built-app case of `settle-dialog.test.ts` waits for that message. | `apps/desktop/test/settle-dialog.test.ts` | the orchestrator, at the pull request's checks |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.11.0`, at `<root>` | exit 0. It named `apps/desktop/src/renderer/index.html` (2012 lines, 1984 at the merge base), `apps/desktop/src/renderer/renderer.ts` (925, 914) and `apps/desktop/test/screenshots-views.ts` (918, 914). |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0`, at `<root>` | exit 0. It printed `unreached export apps/desktop/test/screenshots.ts:12 VIEWS` alone. |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round7.test.ts`, in `<clone>/apps/desktop` at `f30fea9a9`. The probe committed 23 directories, each holding a `gaps.md` alone, and printed `planSettle`'s plan and `readSettledAt`'s list. Memos a to i are round 6's, written again from its row. The others: j, a closed table then ` ## Not verified` over an open table; k, the same with `##\tNot verified`; l, with `##  Not verified`; m, with `## Not verified ##`; n, `- nothing` with `why:` then `   ## Not verified` over an open table; o, `why:` continued by a table row indented four spaces; p, a continuation after a blank line; q, a continuation indented by a tab; r, an empty `why:` continued below; s, `why:` then `### Phase 2` over an open table; t, a closed table then `##` alone over an open table; u, the same with `#` alone; v, the same with `    ## Not verified` indented four spaces; w, memo j with CRLF line ends | exit 0, 1 passed. The plan removed a, e, f, g, h, j, k, l, m, n, o, p, r, t, u and w, and `readSettledAt` named exactly those unsettled, each with no reason. It kept b, v (line 9 is no row), c, i, q, s (more than its one field) and d (no reason). |
| The same probe file, with `git -C <clone> checkout acbd2a879 -- apps/desktop/src/daemon/settle.ts` before the run, and the same checkout from `HEAD` after it | exit 0, 1 passed. The plan removed b, c, e, f, h, l, m and s. It kept g, j, k, t, u, v and w with "line 9 is no row of two cells under the table's head", and a, d, i, n, o, p, q and r with the `- nothing` block's words. |
| `python3 -I <scratch>/test_tmp_plugin_gaps.py <plugin>/lib`: memos j, k, l, m and n through the plugin's `lib/gaps.py#check_text` | exit 0. j and n were refused with "more than one `## Not verified` section". k, l and m gave the closed row alone, with no open row and no refusal. |
| Finding 1's snippet and its two memos applied in `<clone>`; then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round7.test.ts test/settle-removal.test.ts test/settle.test.ts test/daemon-settle.test.ts` in `<clone>/apps/desktop` | exit 0, 4 files and 43 cases passed. The probe kept j, k, l, m and w with "it holds that section at lines 3, 9", and n with "lines 3, 8". Every other memo read as at the target. |
| The same test edits with `settle.ts` restored to `f30fea9a9`; then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-removal.test.ts`; the test file restored after the run | exit 1, 1 failed and 11 passed. The case at `:229` failed with `15-i` and `16-t` under the plan's removals. |
