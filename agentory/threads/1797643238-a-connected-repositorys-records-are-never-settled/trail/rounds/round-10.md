# Review round 10: 1797643238-a-connected-repositorys-records-are-never-settled

```aicd
target: 83d5d5ebe, fixes 0a4319dc7..83d5d5ebe
```

This is a verifying round. It answers the one finding round 9 closed, and it reviews the fix diff as code. The range holds `b72363112`, which records round 9. Then `a5f4da292` adds the guard of the tables outside the section to `settle.ts#openGapsOf`, with the memos `25-e` to `28-y` of one case of `settle-removal.test.ts` and the clause of `docs/architecture.md` and its Korean edition. `33c2be7f0` adds the memos `29-g`, `30-h` and `7-k`. `32398f146` names the fix pass's built-app run in `gaps.md`. `83d5d5ebe` records round 9's close, rewrites the frame's architecture `to` lines and adds a correction row to `frame/plan.md`. `git log --merges 0a4319dc7..83d5d5ebe` printed nothing, so the range holds no merge of the base.

The issue was read with `gh issue view 139 --comments`, and #1608 with `gh issue view 1608`. As in rounds 5 to 9, the correction row of 2026-12-19 in `frame/plan.md` *Judgments of the run* brings the open gaps row of the issue's second *Done when* item into this work, so the round holds the fix to the first two *Done when* items. No `agentory/parity.json` is declared. Probes ran in a `git clone --no-local` of the branch at `83d5d5ebe`, written `<clone>` below. The worktree's two `node_modules` directories and `apps/desktop/dist` were copied into it. `<scratch>` below is the round's scratch directory, and `<plugin>` is the root of the AgenticSeal plugin, release 0.63.2. After the last run, `git -C <clone> status --porcelain` listed the round's edits of `settle.ts` and `settle-removal.test.ts` and its three probe files, all in the clone alone.

Carried from rounds 1 to 9, not established again: where `settle.ts#readCommit`, `settle-removal.ts#planSettle` and `settle.ts#readSettledAt` stand, and that `readCommit` has two callers, `planSettle` and `readSettledAt`. Also carried: the plugin's `lib/gaps.py#check_text` is the plugin's reader of the same form, round 2's open question on the git of GitHub's runners, and round 9's count of the history's `gaps.md` objects under `## Not done`. Round-3#1 stands closed `deferred #1605`, and it is not written up again. Each verdict below was reached at `83d5d5ebe`.

The orchestrator's newest row of *Judgments of the run* was read as a claim. Its grounds hold for the four kinds it names. The plugin's `check_text` gave no refusal for the entity, the inline tag and the two-line heading (round 9, executed), and none for the memos below either. The dialog lists each directory it removes (`docs/architecture.md:416`, read). Each removed file stays in history. The round takes an entity, a look-alike letter, an inline tag and an HTML table opened inside another tag as #1608's, and writes up none of them. An HTML heading (`<h2>`) and an HTML comment that hide a heading line are tags too, and the round counts them in #1608's class. The row's first sentence does not hold, though. It says the reader "fails closed for every second `Not verified` section or open table that a memo's source characters show". A table in a block quote or in a list item shows its delimiter row in the memo's source, and the reader does not see it there (finding 1). Finding 1 lies outside the class the row homes at #1608, and the round grades it as any other.

## Findings

### 1. A table in a block quote or a list item, or under a `## Not done` line inside a fence, still stands outside the section unread, so the open rows under a second heading are dropped and the settle's commit removes their directory

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/settle.ts:205`, `apps/desktop/src/daemon/settle.ts:206`, `apps/desktop/src/daemon/settle.ts:207`, `apps/desktop/src/daemon/settle.ts:208`, `apps/desktop/src/daemon/settle.ts:209`, `apps/desktop/src/daemon/settle.ts:204`, `apps/desktop/src/daemon/settle.ts:181-183`, `apps/desktop/test/settle-removal.test.ts:260-266`, `docs/architecture.md:416`, `docs/architecture.ko.md:416`, `agentory/threads/1797643238-a-connected-repositorys-records-are-never-settled/changelog.md:6`, `agentory/threads/1797643238-a-connected-repositorys-records-are-never-settled/frame/plan.md:76`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round10.test.ts` in `<clone>/apps/desktop` at `83d5d5ebe`; executed `python3 -I <scratch>/test_tmp_round10_plugin.py <plugin>/lib`; executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round10_history.test.ts test/test_tmp_round10.test.ts test/test_tmp_round10_r9.test.ts test/settle-removal.test.ts test/settle.test.ts test/daemon-settle.test.ts test/daemon-release-close.test.ts` in `<clone>/apps/desktop` with the snippet below; executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-removal.test.ts test/test_tmp_round10.test.ts` with the snippet's memos and the target's reader; executed `git grep -n -F -e 'table outside' -e 'a table anywhere else' -e '섹션 밖에 표' -e 'by construction' -- apps docs agentory/threads/1797643238-a-connected-repositorys-records-are-never-settled ':!*/trail/rounds/*'` at `<root>`; read `apps/desktop/src/daemon/settle.ts:175-240`
reopens: round-9#1
recurs: round-9#1
```

Why the close does not hold: the unit is `settle.ts#openGapsOf`, the function round-9#1 and round-8#1 named. The close's `answer:` says that "any table outside the section keeps the memo unread …, whatever heading stands over it and however that heading is spelt: a pipe table's delimiter row, with or without its outer bars, or an HTML block opening with `<table`". The guard reads a line as a table only where its delimiter row opens the line after up to three spaces (`settle.ts:205`). It reads a line as a heading only where it opens the same way (`:206`). Markdown's block containers move both away from the line's start, and a fence moves a heading line out of the headings:

- A block quote. `> |---|---|` is the delimiter row of a table inside the quote, and CommonMark (the Markdown standard the reader follows) renders the table. The guard does not read the line, since it opens with `>`.
- A list item whose content stands four columns in, as after `10. `. The table's lines stand four spaces in, so they are part of the item, and the guard's `^ {0,3}` does not read them.
- A heading inside a block quote, `> ## Not yet verified`, after `## Not done`. The guard does not read it as a heading, so the heading over the quoted table reads as `## Not done`, and the exception lets the table go.
- A fenced code block holding the line `## Not done`, between a heading such as `## Not yet verified` and a pipe table. The guard reads the fenced line as the heading over the table, and the exception lets the table go. An HTML comment holding that line does the same, and so does an HTML heading (`<h2>Not yet verified</h2>`) after `## Not done`. Both of those are tags, so they stand in #1608's class, and the snippet below holds them anyway.

The probe committed one memo of each kind, each with `## Not verified` over `- nothing` and then a table with one open row (*Probes*). At `83d5d5ebe`, `planSettle` removed a (a quoted table under `## Not yet verified`), b (a table in a list item four columns in), c (`<h2>` after `## Not done`), d (a fence holding `## Not done`), i (an HTML comment holding it), j (a quoted heading after `## Not done` over a quoted table) and k (a quoted setext heading after `## Not done`). `readSettledAt` named exactly those unsettled, each with no reason. The plugin's `check_text` gives no open row and no refusal for a, b, c and d. It refuses i for its comment line. At the reader of `0a4319dc7`, the same memos have no guard to meet, so the fix pass's commits did not make them, and the line is `reopens:`.

These memos are outside the class the orchestrator's row homes at #1608, apart from c and i. Their source characters show the table or the heading line, and the reader misses only Markdown's block structure. The same class costs the policy sentence this fix wrote. `docs/architecture.md:416` says a directory is kept where its memo "holds a table outside that section, other than under the heading `## Not done`", and the code removes a, b and j, which hold such a table. The module's rule is that "a record that cannot be read is not a record with nothing open" (`settle.ts:8-10`). The cost is the one round 9 graded `must`: a directory removed that holds an open row.

The fix closes the class by CommonMark's block grammar, not by spelling. The grammar has two containers, the block quote and the list item. Its leaf blocks that can hold a line reading as a heading without rendering as one are the fenced code block, the indented code block and the HTML block. The snippet reads each line after the marks of both containers and their indent are taken off (`bare`), for tables and for headings alike. It grants the exception of `## Not done` only to a heading of that exact text, indented up to three spaces and in no container. It grants none in a memo that holds a fence or a line opening with `<`. A table in an indented code block is then read as a table and keeps the memo, which fails closed. The first version of the snippet also took the indent off the heading line, and then let an indented code line `    ## Not done` grant the exception, which the target refuses. Memo `35-c` pins that, and the snippet reads the exception's heading on the raw line.

The fix replaces no mechanism. The rule of `:198-201`, the section's end at `:203` and the shape of the section stay, and the guard reads more lines, so every memo it kept, it keeps. The cost of the guard. The history count read every distinct `gaps.md` object reachable in `<clone>`, 445 of them, each committed as a directory of its own and read by `planSettle`. With the snippet, the plan removed the same 96 directories as the target, and the keeps and their reasons were the same (executed). The target and the reader of `0a4319dc7` also gave the same plan, so the fix range's guard keeps no history memo the reader before it let go (executed). What the snippet does not reach is a table that neither a delimiter row nor `<table` opens after the containers' marks, as an HTML table opened inside another tag, and markup that hides a heading inside a tag. Both stand in #1608's class. The fix pass's `answer:` should say so and name #1608, as `skills/code-review/SKILL.md` *A finding is not closed too early* asks.

The new reason names the case where a fence voids the exception, since "under no heading `## Not done`" would be false under a real `## Not done` heading. Contract rule 14 asks that a reason a person reads be pinned, and memo `33-f` pins it.

Precondition: lines are split at `\n` alone, as the function already splits them. `findLastIndex` needs ES2023, which `apps/desktop/tsconfig.json` names as its `lib`. The fix touches no OS boundary.

The statements of the rule the fix reaches. The `git grep` above printed `settle.ts:197`, `:204` and `:209`, `settle-removal.test.ts:196`, `:260` and `:291-297`, `docs/architecture.md:416`, `docs/architecture.ko.md:416`, `changelog.md:6`, `frame/design.md:109` and `:114`, and `frame/plan.md:75` and `:76`. The docstring at `settle.ts:181-183` states the rule in other words. The fix pass owes the code, the test, the docstring, the two documents and the changelog. The snippet below covers each of them. The frame's `to` lines at `frame/design.md:109` and `:114`, and the correction row at `frame/plan.md:76`, are the orchestrator's by a correction row. So is #1608's body, which says that "any table outside the section makes it unread, unless it sits under `## Not done`". The search is a sample, since a statement in other words escapes it.

```ts
// apps/desktop/src/daemon/settle.ts, in place of the lines :204 to :209:
  // A row is read only inside the section, so a table anywhere else keeps the memo unread, whatever heading stands over it and however that heading is spelt, except a table under the form's heading `## Not done`, whose rows are none of the section. Every table of the Markdown the memo is written in has a delimiter row, with or without its outer bars, and an HTML table opens with `<table`; each is read after the marks of a block quote or a list item and any indent before it are taken off (`bare`), so a table in a block quote or a list item is a table outside the section too. The heading over a table is the nearest line above it that, so read, opens with a `#`, or that stands, not blank, over a line of `=` or `-` alone, as the last line of a setext heading does. The exception holds only where that heading is `## Not done` itself, indented up to three spaces and in no block quote or list item, and the memo holds no fence and no line opening with `<`, inside either of which a line that reads as that heading is no heading. Markup that renders as a table some other way, an HTML table opened inside another tag among it, is not read here (#1608).
  const bare = (line: string): string => line.replace(/^(?:[ \t]*(?:>|[-+*](?=[ \t])|\d{1,9}[.)](?=[ \t])))*[ \t]*/u, "");
  const isTable = (line: string): boolean => (bare(line).includes("|") && /^\|?[ \t]*:?-+:?[ \t]*(?:\|[ \t]*:?-+:?[ \t]*)*\|?[ \t\r]*$/u.test(bare(line))) || /^<table(?:[\s>]|$)/iu.test(bare(line));
  const isHeading = (index: number): boolean => /^#/u.test(bare(lines[index] ?? "")) || (bare(lines[index] ?? "").trim() !== "" && /^(?:=+|-+)[ \t\r]*$/u.test(bare(lines[index + 1] ?? "")));
  const underNotDone = (index: number): boolean => /^ {0,3}## Not done[ \t\r]*$/u.test(lines[lines.slice(0, index).findLastIndex((_, at) => isHeading(at))] ?? "");
  const fenced = lines.some((line) => /^(?:```|~~~|<)/u.test(bare(line)));
  const table = lines.findIndex((line, index) => (index < start || (after !== -1 && index >= after)) && isTable(line) && (fenced || !underNotDone(index)));
  if (table !== -1) return unread(underNotDone(table) ? `line ${String(table + 1)} holds a table outside the section, and the memo holds a fence or an HTML line, so the heading \`## Not done\` over it is not read as one` : `line ${String(table + 1)} holds a table outside the section, under no heading \`## Not done\``);

// apps/desktop/src/daemon/settle.ts, the docstring of `openGapsOf` at :181-183, in place of "and where no table stands outside that section other than under the heading `## Not done`":
 * folded, hold `notverified`, and where no table stands outside that
 * section, in a block quote or a list item among them, other than under
 * the heading `## Not done` of a memo that holds no fence and no line
 * opening with `<`; the section runs up
```

```ts
// apps/desktop/test/settle-removal.test.ts, after the memo `24-n` of the case at :229:
    // A table inside a block quote or a list item is a table outside the section too, and a fence or an HTML line anywhere in the memo voids the exception of `## Not done`, whose heading may then stand in a block the reader does not render.
    write(repo, `${T}/31-q/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not yet verified", "", "> | Item | Who must answer |", "> |---|---|", "> | The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/32-l/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not yet verified", "", "10. The runs", "", "    | Item | Who must answer |", "    |---|---|", "    | The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/33-f/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not yet verified", "", F, "## Not done", F, "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/35-c/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not yet verified", "", "    ## Not done", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/34-j/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not done", "", "> ## Not yet verified", ">", "> | Item | Who must answer |", "> |---|---|", "> | The run on GitHub's runner | the orchestrator |"));
// and in its plan's keeps, after the row of `30-h`:
        { directory: `${T}/31-q`, rows: [unread("line 10 holds a table outside the section, under no heading `## Not done`")] },
        { directory: `${T}/32-l`, rows: [unread("line 12 holds a table outside the section, under no heading `## Not done`")] },
        { directory: `${T}/33-f`, rows: [unread("line 14 holds a table outside the section, and the memo holds a fence or an HTML line, so the heading `## Not done` over it is not read as one")] },
        { directory: `${T}/34-j`, rows: [unread("line 12 holds a table outside the section, under no heading `## Not done`")] },
        { directory: `${T}/35-c`, rows: [unread("line 12 holds a table outside the section, under no heading `## Not done`")] },
```

```text
docs/architecture.md:416, in place of "or holds a table outside that section, other than under the heading `## Not done`,":
or holds a table outside that section, in a block quote or a list item among them, other than under the heading `## Not done` of a memo that holds no fence and no line opening with `<`,

docs/architecture.ko.md:416, in place of "`## Not done` heading 아래가 아닌 곳에서 그 섹션 밖에 표가 있을 때도":
블록 인용이나 목록 항목 안을 포함해 그 섹션 밖에 표가 있을 때도(펜스도 `<`로 시작하는 줄도 없는 메모의 `## Not done` heading 아래는 빼고)

changelog.md:6, in place of "or holds a table outside that section other than under `## Not done`,":
or holds a table outside that section, in a block quote or a list item among them, other than under `## Not done` in a memo with no fence and no line opening with `<`,
```

The round ran both code blocks in `<clone>`. With them, the seven files of the evidence line passed, 61 cases. The probe's plan removed only memo e, a quoted table under `## Not done`, which may go. Round 9's memos, written again, were all kept, and the history's plan was unchanged. With the test's memos and the target's reader, the case at `:229` failed, with `31-q`, `32-l`, `33-f` and `34-j` among the plan's removals (*Probes*). `35-c` is kept at the target too, since it pins the snippet against its own first version.

## Confirmations

What matched: whether what worked before still works. The fix diff changes only `openGapsOf` in the code, and its callers and its result's type are unchanged (`git diff 0a4319dc7..83d5d5ebe -- apps/desktop/src`, read). The guard only adds a reason to keep a memo, so no memo the reader of `0a4319dc7` kept goes now. Over the 445 `gaps.md` objects of the clone's history, the target's plan and the plan at `0a4319dc7`'s reader removed the same 96 directories and kept the rest with the same reasons (executed). Round 9's probe memos, written again from its `## Probes` row, were each kept at the target, and the exact section's open row was named with its line, item and answerer (executed).

What matched: whether the tests protect the fix diff, apart from finding 1. The diff touches no seam between modules. `openGapsOf` is a function inside `settle.ts`, and its one caller, `readCommit`, and that caller's two callers did not change. So the round owes no break of a seam. The round read the fix pass's mutation claims for the guard as claims: ten mutants, eight red, and two survivors that `29-g` and `30-h` then turned red. It read the claim for `7-k`, which settles the surviving mutant round 8 handed on, as a claim. Its probe broke the guard's input, the memo's block structure, and found finding 1 there.

What matched: the `gaps.md` diff of the range rewords the one closed row in place, adding the built-app run of round 9's fix pass at `33c2be7f0`, and no row leaves it. The commits after `33c2be7f0` change the work item's records alone (`git diff --stat 0a4319dc7..83d5d5ebe`, read), so that run reads the code of the target. The round did not run the built-app file.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0` printed one line, `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`, as at rounds 4 to 9. The case stands. `VIEWS` is exported at the merge base, this work only adds the view `settle` to it, and its reader is `screenshots.ts:44` in its own file. The fix diff changes neither file. The fix diff adds no case. It adds the memos `25-e` to `30-h` to the case at `settle-removal.test.ts:229` and `7-k` to the case at `:182`. Each pins a path of the guard or of the letters' rule that no other memo of its case pins: an entity, a two-line heading, a table before the section, other words, a delimiter row with no outer bars, an HTML table, and a word of another script.

One subject: `apps/desktop/src/renderer/index.html` It is still the window page's markup and its style sheet, the 28 lines this work adds are the settle dialog's element and its rules, and the fix range does not change the file.

One subject: `apps/desktop/src/renderer/renderer.ts` It is still the window page's root, the table of the daemon's answers and the wiring of each dialog, and the 11 lines this work adds wire the settle dialog, which the fix range does not change.

One subject: `apps/desktop/test/screenshots-views.ts` It is still the screenshot run's table of views, the 4 lines this work adds join the `settle` view, which stands in `screenshots-settle.ts`, and the fix range does not change the file.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite stays `unverified`. The round ran its probe files at the target, the history probe at `0a4319dc7`'s reader, and seven files with its snippet: `test_tmp_round10_history`, `test_tmp_round10`, `test_tmp_round10_r9`, `settle-removal`, `settle`, `daemon-settle` and `daemon-release-close`. It ran `settle-removal.test.ts` with its memos against the target's reader. It ran no other test file, no built-app file and no typecheck. | `apps/desktop/test/` | the orchestrator, through its broad run |
| Round 2's row, carried and not opened again at this target. The question is whether `git rev-parse --verify <id>^{commit}` says `fatal: Needed a single revision` on the git of GitHub's runners. The second built-app case of `settle-dialog.test.ts` waits for that message. | `apps/desktop/test/settle-dialog.test.ts` | the orchestrator, at the pull request's checks |
| What finding 1's snippet costs in a connected repository. A memo that holds a fence or a line opening with `<` anywhere, with a table under `## Not done`, is kept. This repository's history holds no such memo that the target lets go (executed), and no other repository's memos were read. | `apps/desktop/src/daemon/settle.ts:209` | the fix pass, in its `answer:` |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.11.0`, at `<root>` | exit 0. It named `apps/desktop/src/renderer/index.html` (2012 lines, 1984 at the merge base), `apps/desktop/src/renderer/renderer.ts` (925, 914) and `apps/desktop/test/screenshots-views.ts` (918, 914). |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0`, at `<root>` | exit 0. It printed `unreached export apps/desktop/test/screenshots.ts:12 VIEWS` alone. |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round10.test.ts`, in `<clone>/apps/desktop` at `83d5d5ebe`. The probe committed 12 directories, each holding a `gaps.md` alone under `# Closing memo: x`, `## Not verified` and `- nothing`, and printed `planSettle`'s plan and `readSettledAt`'s list. a: `## Not yet verified` over a table whose three lines open with `> `. b: `## Not yet verified`, `10. The runs`, then the table indented four spaces. c: `## Not done`, `nothing`, `<h2>Not yet verified</h2>`, then a table. d: `## Not yet verified`, a fence holding `## Not done`, then a table. e: `## Not done` over a quoted table. f: `## Not done`, `### Phase 2`, then a table. g: `## Not yet verified`, `- The runs`, then the table indented two spaces. h: the heading and the table each inside a quote. i: `## Not yet verified`, an HTML comment holding `## Not done`, then a table. j: `## Not done`, then `> ## Not yet verified` over a quoted table. k: `## Not done`, then `> Not yet verified` over `> ---` and a quoted table. l: `## Not yet verified`, `    ## Not done`, then a table. Each table but e's and f's holds one open row. | exit 0, 1 passed. The plan removed a, b, c, d, e, i, j and k, and `readSettledAt` named exactly those unsettled, each with no reason. It kept f and g ("line 12 holds a table outside the section, under no heading `## Not done`"), h ("the block `- nothing` at line 5 holds more than its one field `why:`") and l. |
| `python3 -I <scratch>/test_tmp_round10_plugin.py <plugin>/lib`: memos a, b, c, d and i through the plugin's `lib/gaps.py#check_text` | exit 0. a, b, c and d gave no open row and no refusal. i was refused at its line 9, "the line begins with `<!--`, and a record carries no HTML comment". |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round10_r9.test.ts` in `<clone>/apps/desktop` at `83d5d5ebe`: round 9's memos a to j and n, written again from its `## Probes` row | exit 0, 1 passed. The plan removed none. It kept each of a to h and n for a table outside the section, j for its second named line, and i for its open row at line 7. |
| `test/test_tmp_round10_history.test.ts` through the same runner: every distinct `gaps.md` object of `git rev-list --all --objects` in `<clone>`, 445 of them, committed each as a directory and read by `planSettle`, once at `83d5d5ebe` and once with `settle.ts` written from `git show 0a4319dc7:apps/desktop/src/daemon/settle.ts` and restored after | exit 0 each time. Each run removed 96 directories, and the two runs kept the same directories with the same reasons. |
| Finding 1's two code blocks in `<clone>`, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round10_history.test.ts test/test_tmp_round10.test.ts test/test_tmp_round10_r9.test.ts test/settle-removal.test.ts test/settle.test.ts test/daemon-settle.test.ts test/daemon-release-close.test.ts` | exit 0, 7 files passed, 61 cases. The history's plan removed the same 96 directories as the target's, with the same keeps and reasons. The probe's plan removed e alone, and round 9's memos were all kept. |
| The same test edits with `settle.ts` restored to `83d5d5ebe`; then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-removal.test.ts test/test_tmp_round10.test.ts` | exit 1, 1 failed and 12 passed. The case at `:229` failed at the clone's `settle-removal.test.ts:277`, with `31-q`, `32-l`, `33-f` and `34-j` among the plan's removals. |
