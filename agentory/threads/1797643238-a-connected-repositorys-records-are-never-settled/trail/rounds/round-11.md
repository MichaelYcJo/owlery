# Review round 11: 1797643238-a-connected-repositorys-records-are-never-settled

```aicd
target: 4218e7598, fixes 83d5d5ebe..4218e7598
```

This is a verifying round. It answers the one finding round 10 closed, and it reviews the fix diff as code. The range holds `ee8db42ea`, which records round 10. Then `48b1df8ab` replaces the letters rule, the table guard and the container handling of `settle.ts#openGapsOf` with one whitelist of lines, and rewrites the memos of the two cases of `settle-removal.test.ts` at `:182` and `:242`. `48392f47b` and `0b2efd016` add memos to those cases. `3112f746d` rewrites the clause of `docs/architecture.md:416`, its Korean edition and `changelog.md:6`. `04cad6c08` names the fix pass's built-app run in `gaps.md`. `4218e7598` records round 10's close, rewrites the frame's architecture `to` lines and adds a correction row to `frame/plan.md`. `git log --merges 83d5d5ebe..4218e7598` printed nothing, so the range holds no merge of the base.

The issue was read with `gh issue view 139 --comments`, and #1609 with `gh issue view 1609`. As in rounds 5 to 10, the correction row of 2026-12-19 in `frame/plan.md` *Judgments of the run* brings the open gaps row of the issue's second *Done when* item into this work, so the round holds the fix to the first two *Done when* items. No `agentory/parity.json` is declared. Probes ran in a `git clone --no-local` of the branch at `4218e7598`, written `<clone>` below. The worktree's two `node_modules` directories and `apps/desktop/dist` were copied into it. Their links are relative and resolve inside the clone, and the runner calls vitest by its path under `node_modules`, not through a script of `.bin`. `<scratch>` below is the round's scratch directory, and `<plugin>` is the root of the AgenticSeal plugin, release 0.63.2. After the last run, `git -C <clone> status --porcelain` listed the round's edits of `settle.ts` and `settle-removal.test.ts` and its two probe files, all in the clone alone.

Carried from rounds 1 to 10, not established again: where `settle.ts#readCommit`, `settle-removal.ts#planSettle` and `settle.ts#readSettledAt` stand, and that `readCommit` has two callers, `planSettle` and `readSettledAt`. Also carried: the plugin's `lib/gaps.py#check_text` is the plugin's reader of the same form, and round 2's open question on the git of GitHub's runners. Round-3#1 stands closed `deferred #1605`, and it is not written up again. Each verdict below was reached at `4218e7598`.

The orchestrator's newest row of *Judgments of the run* (`frame/plan.md:77`) was read as a claim. It says that "a whitelist keeps every shape it does not name". That holds of a line no entry names. It does not hold of what an entry names. Two entries admit a line that opens a Markdown block: a heading, or a list item whose content no entry reads. A heading or a table then renders inside that block (findings 1 and 2). Each finding is graded as any finding, as the orchestrator asked, and each names #1609 as the home of the class: a removal decided from a form with no machine-readable shape. Raw HTML inside a line of prose that opens with a letter, such as `See <h2>…`, stays #1609's (formerly #1608's), as the close's `answer:` says, and the round writes it up nowhere.

## Findings

### 1. The whitelist's prose entry admits a heading of level 3 and a list item that opens with another list's marker, so a second `Not verified` heading over a table under `## Not done` lets its directory go with the open row

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/settle.ts:178`, `apps/desktop/src/daemon/settle.ts:180`, `apps/desktop/src/daemon/settle.ts:198-201`, `apps/desktop/src/daemon/settle.ts:204-206`, `apps/desktop/src/daemon/settle.ts:266`, `apps/desktop/test/settle-removal.test.ts:199`, `apps/desktop/test/settle-removal.test.ts:242`, `docs/architecture.md:416`, `docs/architecture.ko.md:416`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round11.test.ts` in `<clone>/apps/desktop` at `4218e7598`, and again with `settle.ts` written from `git show 83d5d5ebe:apps/desktop/src/daemon/settle.ts`; executed `gh api -X POST markdown -F text=@<scratch>/render/m.md -f mode=gfm`, and the same for `o.md`, `s.md`, `t.md` and `u.md`; executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round11_history.test.ts test/test_tmp_round11.test.ts test/settle-removal.test.ts test/settle.test.ts test/daemon-settle.test.ts` in `<clone>/apps/desktop` with the snippets of findings 1 and 2; executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-removal.test.ts` with the snippets' memos and the target's reader; executed `git grep -n -F -e 'heading of level 3' -e 'level 3 heading' -e 'an item of a list' -e '목록 항목' -e 'indented four spaces' -e 'MEMO_PROSE' -- apps docs agentory/threads/1797643238-a-connected-repositorys-records-are-never-settled ':!*/trail/rounds/*'` at `<root>`; read `apps/desktop/src/daemon/settle.ts:174-275`
regression: round-10#1
recurs: round-10#1
```

The unit is `MEMO_PROSE` (`settle.ts:180`), which `settle.ts#openGapsOf` reads at `:266`. Round-10#1 named the same function. The correction row at `frame/plan.md:77` says that a memo lets its directory go only where every line is one the closing memo's form writes. The fix at `48b1df8ab` chose the prose entries by how many history memos hold each opening, so `### ` came in for 10 memos and the `*` opening for emphasis, and neither was read for the block it opens in Markdown. The defect comes from there. Three openings of that entry start a block whose content the whitelist does not read:

- `### ` followed by a letter is a heading of level 3. `### Not verified` passes.
- `*` at column 0 is the opening of emphasis, as in `*Both* phases.`. Followed by a space, it is a list's marker, and the item's content is not read: `* ## Not verified` passes, and so does `* > ## Not verified`.
- After `- ` or `  - `, the entry admits `*` and a digit, so `- * ## Not verified` and `- 1. ## Not verified` pass. Each opens a list inside the item, and the inner list's content is not read either.

Under `## Not done`, a table at column 0 is admitted (`:267`). So a memo whose `## Not verified` holds `- nothing`, and whose `## Not done` holds `### Not verified` over `| Item | Who must answer |` and an open row, is let go. GitHub's renderer draws `<h3>Not verified</h3>` over a table with that open row (memo m, executed). Memos o, t and u render an `<h2>Not verified</h2>` inside a list item over the same table (executed). At `4218e7598`, `planSettle` removed memos m, n (`### Not yet verified` over the table), o and s, and `readSettledAt` named each of them unsettled with no reason. Memo s holds `* > ## Not verified` over a list item under `## Scope confirmation`. The memos `57-s` and `58-l` of the snippet below are o's and u's shapes, and the target's reader removes both too (executed). At the reader of `83d5d5ebe`, m, o and s were kept by the letters rule and n by the table guard (executed). So the fix pass's commits made the defect, and the line is `regression:`. The cost is the one rounds 9 and 10 graded `must`: a directory removed that holds an open row. The module's rule is that "a record that cannot be read is not a record with nothing open" (`settle.ts:8-10`).

The fix replaces no mechanism. It narrows one entry of the whitelist. What the entry handles is each opening at column 0 and after `- ` or `  - `, and each one it admits now, it admits after the fix, apart from these: `### `, `*` followed by a space or the line's end, and a number with `.` or `)` and a space, after an item's `- `. The memo `8-p` holds `### A part`, so it moves to the kept memos, and the snippet puts `**Both** phases.` in its place. The refusal of a numbered item and of a fence of backticks at column 0 (`:266`) moves into the entry, where it also holds after an item's `- `. The cost of the fix, measured: over the 446 distinct `gaps.md` objects of `<clone>`'s history, the plan with findings 1 and 2's snippets removed the same 96 directories as the target and kept the same ones, and one kept memo's reason moved from its line 67 to its line 18 (executed). Of those memos, one holds a line opening with `### `, and none holds a line opening with `* `. A table under a `### ` heading in `## Not done` that holds no open row, such as round 10's memo f, is now kept, which fails closed.

The statements of the rule the fix reaches. The `git grep` above printed `settle.ts:178`, `:180`, `:197`, `:199` and `:266`, `docs/architecture.md:416`, `docs/architecture.ko.md:416`, `frame/design.md:109` and `:114`, and `apps/desktop/role-bundle/docs/forms/the-rule-changes.md:35` and `:75`. The two lines of the role bundle's form state the form's continuation and stay. The docstring at `settle.ts:204-206` states the refusals in other words. The fix pass owes the code, the test, the docstring and the two documents. The snippet below covers each of them. The frame's `to` lines at `frame/design.md:109` and `:114` are the orchestrator's by a correction row. `changelog.md:6` names no opening, and stays. The search is a sample, since a statement in other words escapes it.

```ts
// apps/desktop/src/daemon/settle.ts, in place of the lines :177 to :180:
/**
 * The opening of a line of prose under `## Scope confirmation` or `## Not done`: at column 0 a letter, a digit, `*`, `_`, a backtick, `(` or `"`; an image, `![`; an item of a list, `- `, or of a list inside one, `  - `, followed by one of those or an image; or an image inside an item, `  ![`. Where the line's text would open, no list's marker (`* `, or a number and `.` or `)`) and no fence of backticks stands, and no heading of any level, since each opens a block whose content no opening here holds, a heading or a table among it.
 */
const MEMO_PROSE = /^(?:(?: {2})?- | {2}(?=!\[))?(?!\*(?:[ \t]|$)|\d{1,9}[.)](?:[ \t]|$)|`{3})(?:[\p{L}\p{N}*_`("]|!\[)/u;

// apps/desktop/src/daemon/settle.ts, in place of the line :266:
    if (MEMO_PROSE.test(line) && !delimiter.test(line)) continue;

// apps/desktop/src/daemon/settle.ts, the docstring of `openGapsOf`, in place of the lines :198 to :201:
 * - in `## Scope confirmation` and `## Not done`, a line of prose that opens
 *   as `MEMO_PROSE` gives, so no heading and no list's marker or fence
 *   where its text opens, and that holds no delimiter row of a table; and
 *   in `## Not done`, a line of a table at column 0, opening and ending
 *   with `|`.

// and in place of the lines :205 and :206:
 * that opens with a space, `>`, `|`, `<`, a `#` of any other heading, a
 * fence, an underline, `* ` or a number among them, gives one entry that names it, and
```

```ts
// apps/desktop/test/settle-removal.test.ts:199, the memo `8-p`, in place of "### A part":
"**Both** phases."

// after the memo `55-c` of the case at :242:
    // A heading of any level, or a list's marker where an item's text opens, in prose: each opens a block that can hold a second section over an open table.
    write(repo, `${T}/56-h/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not done", "", "### Not verified", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/57-s/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not done", "", "* ## Not verified", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/58-l/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not done", "", "- 1. ## Not verified", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
// and in its plan's keeps, after the row of `55-c`:
        { directory: `${T}/56-h`, rows: [outside(9)] },
        { directory: `${T}/57-s`, rows: [outside(9)] },
        { directory: `${T}/58-l`, rows: [outside(9)] },
```

```text
docs/architecture.md:416, in place of "and under the other two lines that open with a letter, a digit, a mark of emphasis or code, an image, an item of a list or a heading of level 3, with a table under `## Not done`; so a line that opens with a space, `>`, `<`, a fence, a number or another heading keeps the directory, whatever it renders.":
and under the other two lines that open with a letter, a digit, a mark of emphasis or code or an image, or an item of a list whose text opens so, with a table under `## Not done`; so a line that opens with a space, `>`, `<`, a fence, a number, any other heading or a list's marker, at its start or where an item's text opens, keeps the directory, whatever it renders.

docs/architecture.ko.md:416, in place of "다른 두 섹션 아래에서 글자, 숫자, 강조나 코드의 표시, 이미지, 목록 항목, level 3 heading으로 시작하는 줄, 그리고 `## Not done` 아래의 표를 씁니다. 그러므로 공백, `>`, `<`, 펜스, 숫자나 다른 heading으로 시작하는 줄은 무엇으로 렌더링되든 작업 폴더를 남깁니다.":
다른 두 섹션 아래에서 글자, 숫자, 강조나 코드의 표시, 이미지로 시작하는 줄과 그 글이 그렇게 시작하는 목록 항목, 그리고 `## Not done` 아래의 표를 씁니다. 그러므로 공백, `>`, `<`, 펜스, 숫자, 다른 모든 heading, 목록 표시로 시작하는 줄은, 줄의 첫머리에서든 목록 항목의 글이 시작하는 자리에서든, 무엇으로 렌더링되든 작업 폴더를 남깁니다.
```

With the snippets of findings 1 and 2 in `<clone>`, the five files of the evidence line passed, 44 cases, and the probe's plan removed none of its memos (executed). With the snippets' memos and the target's reader, the case at `:242` failed, with `56-h`, `57-s`, `58-l`, `59-r` and `60-q` among the plan's removals (executed). Precondition: lines are split at `\n` alone, as the function already splits them. The fix touches no OS boundary.

### 2. A line four spaces in under the field `why:` of `- nothing` is read as the reason whatever it opens with, so a table or a heading inside that list item lets its directory go with the open row

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/settle.ts:255`, `apps/desktop/src/daemon/settle.ts:196-197`, `apps/desktop/test/settle-removal.test.ts:242`, `docs/architecture.md:416`, `docs/architecture.ko.md:416`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round11.test.ts` in `<clone>/apps/desktop` at `4218e7598`, and again with `settle.ts` written from `git show 83d5d5ebe:apps/desktop/src/daemon/settle.ts`; executed `gh api -X POST markdown -F text=@<scratch>/render/p.md -f mode=gfm`, and the same for `q.md` and `r.md`; executed the two runs with the snippets named on finding 1's `evidence:` line; read `apps/desktop/src/daemon/settle.ts:246-263`
reopens: round-10#1
recurs: round-10#1
```

Why the close does not hold: round-10#1 found that a table inside a list item stands unread, so its open rows are dropped and the directory goes. The close's `answer:` says that "any other line keeps the directory", and that the whitelist replaced the container handling. One entry still admits any content of a list item. In `## Not verified`, after `- nothing` and its field `why:`, every line that opens with four spaces is added to the reason (`settle.ts:255`, `/^ {4}\S/`). The item `- nothing` holds its content from column 2. A line four spaces in stands two columns into that content, so Markdown reads it as a block of the item: a table row, a delimiter row, a heading, a quote or a fence.

The probe committed three memos, each holding `## Not verified` and `- nothing` alone. p: `  why: Every run was taken.`, then `| Item | Who must answer |`, its delimiter row and an open row, each four spaces in. q: the same, with `    ## Not yet verified` over the table. r: p with `why:` at column 0. GitHub's renderer draws each table, with its open row, inside the `<li>` of `- nothing` under the `<h2>Not verified</h2>` of the memo, and draws q's `<h2>Not yet verified</h2>` there too (executed). At `4218e7598`, `planSettle` removed p, q and r, and `readSettledAt` named each unsettled with no reason (executed). At the reader of `83d5d5ebe` they were removed too, since its `- nothing` block took every line four spaces in (executed). So the fix pass did not make this defect. Its whitelist left it standing, and the line is `reopens:`. The cost is a directory removed that holds an open row inside the section the reader reads.

The fix narrows the entry to text. A line that continues the reason opens four spaces in with what a line of prose opens with at column 0, and holds no delimiter row. It keeps what the entry handles: the form's continuation of a value four spaces in (`apps/desktop/role-bundle/docs/forms/the-rule-changes.md:75`), as memo `2-g` of the case at `:182` holds. The history measure on finding 1 holds both snippets, and it kept and removed what the target does.

```ts
// apps/desktop/src/daemon/settle.ts, after `MEMO_PROSE`:
/** A line that continues the reason of the field `why:`: four spaces in, then text that opens as a line of prose does at column 0, so no heading, list, quote, fence or table stands inside the block `- nothing`. */
const MEMO_REASON = /^ {4}(?!\*(?:[ \t]|$)|\d{1,9}[.)](?:[ \t]|$)|`{3})[\p{L}\p{N}*_`("]/u;

// apps/desktop/src/daemon/settle.ts, in place of the line :255:
      } else if (shape === "why" && MEMO_REASON.test(line) && !delimiter.test(line)) reason += line;

// apps/desktop/src/daemon/settle.ts, the docstring of `openGapsOf`, in place of the lines :196 and :197:
 *   `- nothing`, its one field `why:` with a reason, at no indent or two
 *   spaces, and the lines that continue the reason indented four spaces,
 *   each opening as `MEMO_REASON` gives and holding no delimiter row;
```

```ts
// apps/desktop/test/settle-removal.test.ts, after the memo `58-l` of finding 1, in the case at :242:
    // Inside the block `- nothing`, a line four spaces in that opens no text can stand a heading or a table inside the item.
    write(repo, `${T}/59-r/gaps.md`, memo("## Not verified", "", "- nothing", "  why: Every run was taken.", "    | Item | Who must answer |", "    |---|---|", "    | The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/60-q/gaps.md`, memo("## Not verified", "", "- nothing", "  why: Every run was taken.", "    ## Not yet verified", "    The run on GitHub's runner waits for the orchestrator."));
// and in its plan's keeps, `59-r` after the row of `58-l`, and `60-q` after the row of `6-l`, as the plan sorts the paths:
        { directory: `${T}/59-r`, rows: [outside(7)] },
        { directory: `${T}/60-q`, rows: [outside(7)] },
```

```text
docs/architecture.md:416, in place of "under `## Not verified` the table `| Item | Who must answer |` or the block `- nothing`,":
under `## Not verified` the table `| Item | Who must answer |` or the block `- nothing`, whose reason continues four spaces in only on lines that open as prose does,

docs/architecture.ko.md:416, in place of "`## Not verified` 아래의 `| Item | Who must answer |` 표나 `- nothing` 블록,":
`## Not verified` 아래의 `| Item | Who must answer |` 표나, 이유가 네 칸 들여 산문처럼 시작하는 줄로만 이어지는 `- nothing` 블록,
```

The frame's `to` lines at `frame/design.md:109` and `:114` state the same clause, and they are the orchestrator's by a correction row. Precondition: as finding 1's.

## Confirmations

What matched: whether what worked before still works, apart from findings 1 and 2. The fix diff changes only `openGapsOf` and adds the two constants above it, and its callers and its result's type are unchanged (`git diff 83d5d5ebe..4218e7598 -- apps/desktop/src`, read). Round 10's memos a to l, written again from its `## Probes` row, were each kept at the target with "line N is no line the closing memo's form writes there" (executed). Over the 446 `gaps.md` objects of `<clone>`'s history, the target's plan and the plan at `83d5d5ebe`'s reader differ in three memos (executed). Two are newly kept. One is newly let go, and every row of its `## Not verified` is closed.

What matched: the fix diff touches no seam between modules. `openGapsOf`, `MEMO_SECTIONS` and `MEMO_PROSE` stand inside `settle.ts`, and `readCommit` and its two callers did not change, so the round owes no break of a seam. It read the fix pass's mutation claim as a claim: 48 mutants, 47 red, and one survivor, a row of three cells, which memo `55-c` turns red. Its probe broke the whitelist's input, the memo's block structure, and found findings 1 and 2 there.

What matched: the `gaps.md` diff of the range rewords the one closed row in place, adding the built-app run of round 10's fix pass at `0b2efd016`, and no row leaves it. The commits after `0b2efd016` change no file under `apps/` (`git diff --stat 0b2efd016..4218e7598 -- apps/`, executed, empty), so that run reads the code of the target. The round did not run the built-app file.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0` printed one line, `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`, as at rounds 4 to 10. The case stands. `VIEWS` is exported at the merge base, this work only adds the view `settle` to it, and its reader is `screenshots.ts:44` in its own file. The fix diff changes neither file. The fix diff adds no case. It adds memos `8-p` to `10-c` to the case at `settle-removal.test.ts:182`, and `36-e` to `55-c` to the case at `:242`. Each pins an entry or a refusal of the whitelist that no other memo of its case pins.

One subject: `apps/desktop/src/renderer/index.html` It is still the window page's markup and its style sheet, the 28 lines this work adds are the settle dialog's element and its rules, and the fix range does not change the file.

One subject: `apps/desktop/src/renderer/renderer.ts` It is still the window page's root, the table of the daemon's answers and the wiring of each dialog, and the 11 lines this work adds wire the settle dialog, which the fix range does not change.

One subject: `apps/desktop/test/screenshots-views.ts` It is still the screenshot run's table of views, the 4 lines this work adds join the `settle` view, which stands in `screenshots-settle.ts`, and the fix range does not change the file.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite stays `unverified`. The round ran its two probe files at the target and at `83d5d5ebe`'s reader, and five files with its snippets: `test_tmp_round11_history`, `test_tmp_round11`, `settle-removal`, `settle` and `daemon-settle`. It ran `settle-removal.test.ts` with the snippets' memos against the target's reader. It ran no other test file, no built-app file and no typecheck. | `apps/desktop/test/` | the orchestrator, through its broad run |
| Round 2's row, carried and not opened again at this target. The question is whether `git rev-parse --verify <id>^{commit}` says `fatal: Needed a single revision` on the git of GitHub's runners. The second built-app case of `settle-dialog.test.ts` waits for that message. | `apps/desktop/test/settle-dialog.test.ts` | the orchestrator, at the pull request's checks |
| Whether findings 1 and 2 take a fix pass or a close `deferred #1609`. The correction row says that "a hole a later round finds in the whitelist itself goes there, not into another fix pass", and `CLAUDE.md` *Review* gives the fix passes the open `must` findings. Deferred, the release ships a reader that removes a directory with an open row in these shapes. Measured, the two snippets change no plan of this repository's history. | `agentory/threads/1797643238-a-connected-repositorys-records-are-never-settled/frame/plan.md:77` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.11.0`, at `<root>` | exit 0. It named `apps/desktop/src/renderer/index.html` (2012 lines, 1984 at the merge base), `apps/desktop/src/renderer/renderer.ts` (925, 914) and `apps/desktop/test/screenshots-views.ts` (918, 914). |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0`, at `<root>` | exit 0. It printed `unreached export apps/desktop/test/screenshots.ts:12 VIEWS` alone. |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round11.test.ts`, in `<clone>/apps/desktop` at `4218e7598`. The probe committed 19 directories, each holding a `gaps.md` alone under `# Closing memo: x`, and printed `planSettle`'s plan and `readSettledAt`'s list. a to l: round 10's memos, written again from its `## Probes` row, each under `## Not verified` and `- nothing`. m: `## Not done`, `### Not verified`, then a table with one open row. n: the same under `### Not yet verified`. o: the same under `* ## Not verified`. p: `## Not verified`, `- nothing`, `  why: Every run was taken.`, then a table with one open row, each line four spaces in. q: p with `    ## Not yet verified` over the table. r: p with `why:` at column 0. s: `## Scope confirmation`, `* > ## Not verified`, a list item, then `## Not verified` and `- nothing`. | exit 0, 1 passed. The plan removed f, m, n, o, p, q, r and s, and `readSettledAt` named exactly those unsettled, each with no reason. It kept a to e and g to l, each with "line N is no line the closing memo's form writes there". |
| The same command with `settle.ts` written from `git show 83d5d5ebe:apps/desktop/src/daemon/settle.ts`, restored after | exit 0, 1 passed. The plan removed a, b, c, d, e, i, j, k, p, q and r. It kept m, o and s for reading `Not verified` at two lines, and n for a table outside the section. |
| `gh api -X POST markdown -F text=@<scratch>/render/<memo>.md -f mode=gfm` for memos m, o, p, q, r and s, and for t (`- * ## Not verified` under `## Not done`, over a table) and u (`- 1. ## Not verified` there) | m: `<h3>Not verified</h3>` over a table with the open row. o, t and u: `<h2>Not verified</h2>` inside a list item, then that table. p and r: the table inside the `<li>` of `nothing`. q: `<h2>Not yet verified</h2>` and the table inside that `<li>`. s: `<h2>Not verified</h2>` inside a quote inside a list item. |
| `test/test_tmp_round11_history.test.ts` through the same runner: every distinct `gaps.md` object of `git rev-list --all --objects` in `<clone>`, 446 of them, committed each as a directory and read by `planSettle`. Run at `4218e7598`, at `83d5d5ebe`'s `settle.ts`, and with findings 1 and 2's snippets | exit 0 each time. The target removed 96. `83d5d5ebe`'s reader removed 97. It removed two memos the target keeps, and it kept one memo the target removes, whose `## Not verified` rows are all closed. The snippets removed the same 96 as the target and kept the same memos, and one kept memo's reason moved from its line 67 to its line 18. |
| Findings 1 and 2's code blocks in `<clone>`, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round11_history.test.ts test/test_tmp_round11.test.ts test/settle-removal.test.ts test/settle.test.ts test/daemon-settle.test.ts` | exit 0, 5 files passed, 44 cases. The probe's plan removed none of its memos. |
| The same test edits with `settle.ts` restored to `4218e7598`, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-removal.test.ts` | exit 1, 1 failed and 11 passed. The case at `:242` failed, with `56-h`, `57-s`, `58-l`, `59-r` and `60-q` among the plan's removals. |
