# Review round 9: 1797643238-a-connected-repositorys-records-are-never-settled

```aicd
target: 0a4319dc7, fixes ed4f3dbbd..0a4319dc7
```

This is a verifying round. It answers the one finding round 8 closed, and it reviews the fix diff as code. The range holds `352a5e111`, which records round 8 and the broad gate at `ed4f3dbbd`. Then `a04465c73` changes `settle.ts#openGapsOf`, the memos of one case of `settle-removal.test.ts` and the paragraph of `docs/architecture.md` and its Korean edition. `2a4a1bb4e` names the fix pass's built-app run in `gaps.md`. `0a4319dc7` records round 8's close, rewrites the frame's architecture `to` lines and adds a correction row to `frame/plan.md`. `git log --merges ed4f3dbbd..0a4319dc7` printed nothing, so the range holds no merge of the base.

The issue was read with `gh issue view 139 --comments`. As in rounds 5 to 8, the correction row of 2026-12-19 in `frame/plan.md` *Judgments of the run* brings the open gaps row of the issue's second *Done when* item into this work, so the round holds the fix to the first two *Done when* items. No `agentory/parity.json` is declared. Probes ran in a `git clone --no-local` of the branch at `0a4319dc7`, written `<clone>` below. The worktree's two `node_modules` directories and `apps/desktop/dist` were copied into it. `<scratch>` below is the round's scratch directory, and `<plugin>` is the root of the AgenticSeal plugin, release 0.63.2. After the last run, `git -C <clone> status --porcelain` listed the round's probe file and the round's edit of `settle-removal.test.ts`, both in the clone alone.

Carried from rounds 1 to 8, not established again: where `settle.ts#readCommit`, `settle-removal.ts#planSettle` and `settle.ts#readSettledAt` stand, and that `readCommit` has two callers, `planSettle` and `readSettledAt`. Also carried: the plugin's `lib/gaps.py#check_text` is the plugin's reader of the same form, and round 2's open question on the git of GitHub's runners. Round-3#1 stands closed `deferred #1605`, and it is not written up again. Each verdict below was reached at `0a4319dc7`.

## Findings

### 1. A second `Not verified` heading written with an entity, as a setext heading of two lines, or in look-alike letters still ends the section uncounted, so the open rows under it are dropped and the settle's commit removes their directory

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/settle.ts:196`, `apps/desktop/src/daemon/settle.ts:201`, `apps/desktop/src/daemon/settle.ts:195`, `apps/desktop/src/daemon/settle.ts:175-190`, `apps/desktop/test/settle-removal.test.ts:247-257`, `docs/architecture.md:416`, `docs/architecture.ko.md:416`, `agentory/threads/1797643238-a-connected-repositorys-records-are-never-settled/changelog.md:6`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round9.test.ts` in `<clone>/apps/desktop`, at `0a4319dc7` and with `settle.ts` at `ed4f3dbbd`; executed `python3 -I <scratch>/test_tmp_round9_plugin.py <plugin>/lib <clone>`; executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round9.test.ts test/settle-removal.test.ts test/settle.test.ts test/daemon-settle.test.ts test/daemon-release-close.test.ts` in `<clone>/apps/desktop` with the snippet below; executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-removal.test.ts` with the snippet's memos and the target's reader; executed `git grep -n -F -e 'notverified' -e 'on any line but' -e 'heading 한 줄 밖' -e 'fails closed by construction' -- apps docs agentory/threads/1797643238-a-connected-repositorys-records-are-never-settled ':!*/trail/rounds/*'` at `<root>`; read `apps/desktop/src/daemon/settle.ts:175-240`, `apps/desktop/test/settle-removal.test.ts:182-200`, `apps/desktop/role-bundle/skills/implement/SKILL.md:411-419`
reopens: round-8#1
recurs: round-8#1
```

Why the close does not hold: the unit is `settle.ts#openGapsOf`, the function round-8#1 and round-7#1 named. The close's `answer:` says that the reader "names every line of the whole memo whose letters alone (`\p{L}`), joined with their case folded, hold `notverified`, whatever their shape: a heading of any level or style, a setext heading's text, …". It also says that "a second heading with other words around the two words cannot end the first section unnamed". The code reads the letters of the line as the file spells it, not the words Markdown renders from it. Markdown renders a heading whose source letters do not hold `notverified` in several ways:

- An entity between the words: `## Not&nbsp;verified`. Its letters are `notnbspverified`. CommonMark (the Markdown standard the reader follows) renders `&nbsp;` as a no-break space, so a person reads `Not verified`. A numeric entity for a letter, `## N&#111;t verified`, gives the letters `ntverified`, since `&#111;` holds no letter.
- A setext heading of two lines: `Not`, then `verified`, then `---`. CommonMark renders the two lines as one heading of level 2, `Not verified`. No line's letters hold `notverified`.
- An inline tag between the words: `## Not<br>verified`, whose letters are `notbrverified`.
- Look-alike letters: `## N` U+043E `t verified`, whose second letter is a Cyrillic o, or the fullwidth letters U+FF2E and after. Their letters fold to letters other than ASCII.
- Other words: `## Not yet verified`, whose letters `notyetverified` do not hold `notverified`.

Each heading of level 1 or 2 among these ends the section at `settle.ts:201`, and none of them is named at `:196`. So the rows under it, or the rows of a table before the exact heading, stand outside the section, and no line of the reader reads them. The probe committed one memo of each kind (*Probes*). Each held `## Not verified` with `- nothing`, and a second heading over a table with one open row. At `0a4319dc7`, `planSettle` removed each of the nine directories: a (`## Not&nbsp;verified`), b (the two-line setext heading after `## Not done`), c (`## N&#111;t verified`), d (the Cyrillic o, U+043E), e (the fullwidth letters), f (`## Not<br>verified`), g (`## Not yet verified`), h (`Not&nbsp;verified` over `---` after `## Not done`), and n (`## Not&nbsp;verified` over the open table before the exact section). `readSettledAt` named each of them unsettled before the removal with no reason, so the close too reads them as settled once the commit removes them. The plugin's `check_text` gives no open row and no refusal for a, b, c, f, h and n (executed), so its gate stops none of them either. The reader of `ed4f3dbbd` removed the same nine, and j as well (*Probes*), so the fix pass's commits did not make them, and the line is `reopens:`. Memo j, `## Not&#160;verified` after a closed table, is now kept, since `&#160;` holds no letter. Memo i, one exact section with an open row, was kept with the row's line, item and answerer.

The same class costs the form's rule. The role bundle's form says that "any other spelling of the heading" fails the check "rather than reporting zero, because zero reads as 'everything has been closed'" (`role-bundle/skills/implement/SKILL.md:411-419`). The module's rule is that "a record that cannot be read is not a record with nothing open" (`settle.ts:8-10`). The cost is the one the orchestrator grades `must`: a directory removed that holds an open row. No `gaps.md` at the target holds such a memo (the history count below).

Rounds 6, 7 and 8 each found a spelling the last fix missed, and this fix moved the reading from the heading's words to its letters, which still reads the spelling. The rows themselves are what the settle loses. A row of the form is a row of a table, and the reader reads one only inside the section. So the fix below keeps the memo unread where any table stands outside the section, whatever heading stands over it and however that heading is spelt. Every table of the Markdown a memo is written in has a delimiter row, as `|---|---|` or `--- | ---`, with or without its outer bars, and an HTML table opens with `<table`. The one exception is a table under the form's own heading `## Not done`, exactly. The case at `settle-removal.test.ts:182` pins that such a table "is no row of it" (memos `1-g`, `2-g`, `3-g`, `5-i` and `6-o`), and the first version of the snippet, with no exception, failed there (*Probes*). The heading over a table is the nearest line above it that opens with up to three spaces and a `#`, or that stands, not blank, over a line of `=` or `-` alone, as the last line of a setext heading does. That reading takes some lines that CommonMark does not read as headings, such as `#tag`, and each of them keeps the memo: it fails closed.

The fix replaces no mechanism: the rule of `:196` and the exact heading at `:197` stay, and the guard is added after the section's end. A memo whose second `Not verified` line holds no table, as a prose mention, is still kept by the rule of `:196`. What the guard does not reach is a table that is neither a pipe table nor an HTML block opening with `<table`, such as an HTML table opened inside another tag on the same line. That part is a sample, and the fix pass's `answer:` should say so and name its home, as `skills/code-review/SKILL.md` *A finding is not closed too early* asks.

The cost of the guard. The history count read every distinct `gaps.md` object reachable in `<clone>`: 444 of them, of which 433 the rule of the target reads. Seven of those 433 hold a table's delimiter row outside the section (executed). Each of the seven stands under `## Not done` exactly (read: `git cat-file -p` of each, its headings listed), so the exception lets each go as the target does. The guard keeps no memo of the 11 at the target that the target lets go (executed).

The close's `answer:` also hands on a mutant that survived, "ASCII letters in place of `\p{L}`". `skills/code-review/SKILL.md` *A close is confirmed only where the fix covered its class* counts a surviving mutant handed on as part of this finding. At the target the mutant differs on a heading with a letter other than ASCII between the two words, which `\p{L}` leaves unnamed and whose rows are dropped. With the guard below, such a heading over a table keeps the memo either way, so the two differ only on a memo whose directory may go. The fix pass owes one memo in the case at `:182` that pins the choice it keeps, or a sentence in its `answer:` that names the mutant as equivalent under the guard with that memo's run.

Precondition: lines are split at `\n` alone, as the function already splits them. `findLastIndex` needs ES2023, which `apps/desktop/tsconfig.json` names as its `lib`. The fix touches no OS boundary.

The statements of the rule the fix reaches. The `git grep` above printed `settle.ts:181`, `:195` and `:196`, `docs/architecture.md:416`, `docs/architecture.ko.md:416`, `changelog.md:6`, `frame/design.md:109` and `:114`, and `frame/plan.md:75`. The comment at `settle-removal.test.ts:247` states the rule in other words. The fix pass owes the code, the test, the two documents and the changelog: each adds the clause "or holds a table outside that section, other than under the heading `## Not done`". The frame's `to` lines at `frame/design.md:109` and `:114`, and the correction row at `frame/plan.md:75`, which says that the reader "fails closed by construction", are the orchestrator's by a correction row. The search is a sample, since a statement in other words escapes it.

```ts
// apps/desktop/src/daemon/settle.ts, after the line at :201 that sets `after`, and before `const body = lines`:
  // A row is read only inside the section, so a table anywhere else keeps the memo unread, whatever heading stands over it and however that heading is spelt, except a table under the form's heading `## Not done`, whose rows are none of the section. Every table of the Markdown the memo is written in has a delimiter row, with or without its outer bars, and an HTML table opens with `<table`. The heading over a table is the nearest line above it that opens with up to three spaces and a `#`, or that stands, not blank, over a line of `=` or `-` alone, as the last line of a setext heading does.
  const isTable = (line: string): boolean => (line.includes("|") && /^ {0,3}\|?[ \t]*:?-+:?[ \t]*(?:\|[ \t]*:?-+:?[ \t]*)*\|?[ \t\r]*$/u.test(line)) || /^ {0,3}<table(?:[\s>]|$)/iu.test(line);
  const isHeading = (index: number): boolean => /^ {0,3}#/u.test(lines[index] ?? "") || ((lines[index] ?? "").trim() !== "" && /^ {0,3}(?:=+|-+)[ \t\r]*$/u.test(lines[index + 1] ?? ""));
  const headingOver = (index: number): string => (lines[lines.slice(0, index).findLastIndex((_, at) => isHeading(at))] ?? "").trim();
  const table = lines.findIndex((line, index) => (index < start || (after !== -1 && index >= after)) && isTable(line) && headingOver(index) !== "## Not done");
  if (table !== -1) return unread(`line ${String(table + 1)} holds a table outside the section, under no heading \`## Not done\``);
```

```ts
// apps/desktop/test/settle-removal.test.ts, after the memo `24-n` of the case at :229:
    // A table outside the section keeps the memo unread, under a heading whose letters do not hold `notverified` as an entity, a two-line setext heading or another word leave them, and before the section as after it.
    write(repo, `${T}/25-e/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not&nbsp;verified", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/26-s/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not done", "", "nothing", "", "Not", "verified", "---", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/27-b/gaps.md`, memo("## Not&nbsp;verified", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |", "", "## Not verified", "", "- nothing"));
// and in its plan's keeps, after the row of `24-n`:
        { directory: `${T}/25-e`, rows: [unread("line 10 holds a table outside the section, under no heading `## Not done`")] },
        { directory: `${T}/26-s`, rows: [unread("line 16 holds a table outside the section, under no heading `## Not done`")] },
        { directory: `${T}/27-b`, rows: [unread("line 6 holds a table outside the section, under no heading `## Not done`")] },
```

The round ran both in `<clone>`. With them, the five narrow files passed, 59 cases, and the probe's plan removed none of its eleven directories. With the memos and the target's reader, the case at `:229` failed at `settle-removal.test.ts:265`, with `25-e`, `26-s` and `27-b` among the removals (*Probes*).

## Confirmations

What matched: whether what worked before still works. The fix diff changes `openGapsOf` alone in the code, and its callers and its result's type are unchanged (`git diff ed4f3dbbd..0a4319dc7 -- apps/desktop/src`, read). The section's end at `settle.ts:201` reads the pattern `/^ {0,3}#{1,2}(?:[ \t\r]|$)/u`, which is the test the removed `headingOf` used. With the round's snippet in place, `settle.test.ts`, `daemon-settle.test.ts`, `daemon-release-close.test.ts` and `settle-removal.test.ts` passed (executed). A memo that names `Not verified` in prose outside its heading is now kept with its lines named. That keeps a directory that could go, which fails closed, and the fix pass's count of the history found such memos only in work items already settled.

What matched: whether the tests protect the fix diff, apart from finding 1. The diff touches no seam between modules: `openGapsOf` is a function inside `settle.ts`, and its one caller, `readCommit`, and that caller's two callers did not change. So the round owes no break of a seam. The round read the fix pass's mutation claims for the rule as claims, and its probe broke the reader's input at the fix's seam, the line that names a heading, and found finding 1 there.

What matched: the `gaps.md` diff of the range rewords the one closed row in place, adding the built-app run of round 8's fix pass at `a04465c73`, and no row leaves it. The commits after `a04465c73` change the work item's records alone (`git diff --stat a04465c73..0a4319dc7`, read), so that run reads the code of the target. The round did not run the built-app file.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0` printed one line, `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`, as at rounds 4 to 8. The case stands: `VIEWS` is exported at the merge base, this work only adds the view `settle` to it, and its reader is `screenshots.ts:44` in its own file. The fix diff changes neither file. The fix diff adds no case. It adds the memos `20-s` to `24-n` to the case at `settle-removal.test.ts:229`: `22-p` and `23-x` pin the containment over equality, and `20-s`, `21-w` and `24-n` pin a setext heading, marks around the words and a no-break space.

One subject: `apps/desktop/src/renderer/index.html` It is still the window page's markup and its style sheet, the 28 lines this work adds are the settle dialog's element and its rules, and the fix range does not change the file.

One subject: `apps/desktop/src/renderer/renderer.ts` It is still the window page's root, the table of the daemon's answers and the wiring of each dialog, and the 11 lines this work adds wire the settle dialog, which the fix range does not change.

One subject: `apps/desktop/test/screenshots-views.ts` It is still the screenshot run's table of views, the 4 lines this work adds join the `settle` view, which stands in `screenshots-settle.ts`, and the fix range does not change the file.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite stays `unverified`. The round ran its probe file at the target and at `ed4f3dbbd`'s reader, and the five files `test_tmp_round9`, `settle-removal`, `settle`, `daemon-settle` and `daemon-release-close` with its snippet. It ran `settle-removal.test.ts` alone with its memos against the target's reader. It ran no other test file, no built-app file and no typecheck. | `apps/desktop/test/` | the orchestrator, through its broad run |
| Round 2's row, carried and not opened again at this target. The question is whether `git rev-parse --verify <id>^{commit}` says `fatal: Needed a single revision` on the git of GitHub's runners. The second built-app case of `settle-dialog.test.ts` waits for that message. | `apps/desktop/test/settle-dialog.test.ts` | the orchestrator, at the pull request's checks |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.11.0`, at `<root>` | exit 0. It named `apps/desktop/src/renderer/index.html` (2012 lines, 1984 at the merge base), `apps/desktop/src/renderer/renderer.ts` (925, 914) and `apps/desktop/test/screenshots-views.ts` (918, 914). |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0`, at `<root>` | exit 0. It printed `unreached export apps/desktop/test/screenshots.ts:12 VIEWS` alone. |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round9.test.ts`, in `<clone>/apps/desktop` at `0a4319dc7`. The probe committed 11 directories, each holding a `gaps.md` alone under `# Closing memo: x`, and printed `planSettle`'s plan and `readSettledAt`'s list. a to h and j hold `## Not verified` over `- nothing`, or over a closed table for j, then a second heading over a table with one open row: a `## Not&nbsp;verified`; b `## Not done`, `nothing`, then `Not`, `verified`, `---`; c `## N&#111;t verified`; d `## N` U+043E `t verified`; e the fullwidth letters U+FF2E to U+FF44; f `## Not<br>verified`; g `## Not yet verified`; h `## Not done`, `nothing`, then `Not&nbsp;verified` over `---`; j `## Not&#160;verified`. i holds one exact section with an open row. n holds `## Not&nbsp;verified` over the open table, then `## Not verified` over `- nothing` | exit 0, 1 passed. The plan removed a, b, c, d, e, f, g, h and n, and `readSettledAt` named exactly those unsettled, each with no reason. It kept i (the open row at line 7) and j ("it reads `Not verified` at lines 3, 9"). |
| The same probe file, with `git -C <clone> checkout ed4f3dbbd -- apps/desktop/src/daemon/settle.ts` before the run, and the same checkout from `HEAD` after it | exit 0, 1 passed. The plan removed a, b, c, d, e, f, g, h, j and n, and kept i. |
| `python3 -I <scratch>/test_tmp_round9_plugin.py <plugin>/lib <clone>`: memos a, b, c, f, h and n through the plugin's `lib/gaps.py#check_text`, then every distinct `gaps.md` object of `git rev-list --all --objects` in `<clone>`, read with the target's rule and with a guard on table lines outside the section. It ran twice: the first run counted lines holding a bar, the second added the delimiter rows and the memos at `HEAD`. | exit 0 each time. Each memo gave no open row and no refusal. 444 objects, 433 read by the target's rule and 11 kept by its rule of named lines. A guard on any bar outside the section would keep 26 more, mostly prose under `## Not done`; a guard on a delimiter row outside the section keeps 7 more, each under `## Not done` exactly, and none of the 11 memos at `HEAD`. |
| Finding 1's guard without the exception for `## Not done`, with the memos `25-e` to `27-b`, in `<clone>`; then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round9.test.ts test/settle-removal.test.ts test/settle.test.ts test/daemon-settle.test.ts test/daemon-release-close.test.ts` in `<clone>/apps/desktop` | exit 1, 4 files passed, 58 of 59 cases. The case at `settle-removal.test.ts:182` failed: it kept `1-g`, `2-g`, `3-g`, `5-i` and `6-o`, whose tables stand under `## Not done`, which it removes. |
| Finding 1's snippet as written above, with the same memos; then the same command | exit 0, 5 files passed, 59 cases. The probe's plan removed none of its 11 directories. |
| The same test edits with `settle.ts` restored to `0a4319dc7`; then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-removal.test.ts` | exit 1, 1 failed and 11 passed. The case at `:229` failed at `settle-removal.test.ts:265`, with `25-e`, `26-s` and `27-b` among the plan's removals. |
