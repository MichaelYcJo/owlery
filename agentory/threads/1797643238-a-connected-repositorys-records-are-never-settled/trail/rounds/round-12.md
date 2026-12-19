# Review round 12: 1797643238-a-connected-repositorys-records-are-never-settled

```aicd
target: 510b9200c, fixes 4218e7598..510b9200c
```

This is a verifying round. It answers the two findings round 11 closed, and it reviews the fix diff as code. The range holds `f01c9d5cb`, which records round 11. Then `884bd848e` narrows `MEMO_PROSE` in `settle.ts`, adds the local `reasonLine` inside `settle.ts#openGapsOf`, and rewrites the docstring and `docs/architecture.md:416` with its Korean edition. `bf384201c` adds memos `56-h` to `65-f` to the case at `settle-removal.test.ts:242` and changes memo `8-p`. `aeb7f123a` names the fix pass's built-app run in `gaps.md`. `510b9200c` records round 11's closes, rewrites the frame's two architecture `to` lines and adds a correction row to `frame/plan.md`. `git log --merges 4218e7598..510b9200c` printed nothing, so the range holds no merge of the base.

The issue was read with `gh issue view 139 --comments`, and #1609 with `gh issue view 1609`. As in rounds 5 to 11, the correction row of 2026-12-19 in `frame/plan.md` *Judgments of the run* brings the open gaps row of the issue's second *Done when* item into this work. So the round holds the fix to the first two *Done when* items. No `agentory/parity.json` is declared. Probes ran in a `git clone --no-local` of the worktree at `510b9200c`, written `<clone>` below. The worktree's two `node_modules` directories and `apps/desktop/dist` were copied into it, as in round 11. `<scratch>` below is the round's scratch directory, and `<root>` is the worktree. After the last run, `git -C <clone> status --porcelain` listed the round's edits of `settle.ts` and `settle-removal.test.ts` and its probe file, all in the clone alone.

Carried from rounds 1 to 11, not established again: where `settle.ts#readCommit`, `settle-removal.ts#planSettle` and `settle.ts#readSettledAt` stand, and that `readCommit` has two callers, `planSettle` and `readSettledAt`. Also carried: round 2's open question on the git of GitHub's runners. Round-3#1 stands closed `deferred #1605`, and it is not written up again. Raw HTML inside a line of prose that opens with a letter stays #1609's, as round 11 said, and this round writes it up nowhere. Each verdict below was reached at `510b9200c`.

The two newest rows of *Judgments of the run* were read as claims. The row at `frame/plan.md:78` says that round 11's two holes are fixed. That holds for the shapes each finding named: round 11's memos m to u, written again, are each kept at the target (executed). It does not hold for the line the fixed entry reads. The reader splits a memo at a line feed alone. Markdown also ends a line at a carriage return that no line feed follows. So `MEMO_PROSE` still admits a second `Not verified` heading over an open table under `## Not done`, which is round-11#1's own symptom (finding 1). The row's second claim, that a hole past the two goes to #1609, is a decision and not a fact the target contradicts. Finding 1 is graded as any finding, as the orchestrator asked, and it names #1609 as the home of the class: a removal decided from a form with no machine-readable shape. Whether it takes a fix pass is a row of `## Not judged`.

## Findings

### 1. A carriage return inside a closing memo's line ends a line for Markdown and not for the reader, so a heading or a table after it lets the directory go with an open row

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/settle.ts:215`, `apps/desktop/src/daemon/settle.ts:239`, `apps/desktop/src/daemon/settle.ts:240`, `apps/desktop/src/daemon/settle.ts:257`, `apps/desktop/src/daemon/settle.ts:271`, `apps/desktop/src/daemon/settle.ts:207-209`, `apps/desktop/test/settle-removal.test.ts:242`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round12.test.ts` in `<clone>/apps/desktop` at `510b9200c`, and again with `settle.ts` written from `git show 83d5d5ebe:apps/desktop/src/daemon/settle.ts`; executed `gh api -X POST markdown -F text=@<scratch>/render/a.md -f mode=gfm`, and the same for `b.md` and `c.md`; executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-removal.test.ts` in `<clone>/apps/desktop` with the snippet's memos and the target's reader, and `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-removal.test.ts test/settle.test.ts test/daemon-settle.test.ts test/test_tmp_round12.test.ts` with the whole snippet; executed `node <scratch>/test_tmp_crcount.mjs <clone>`; executed `git grep -n -i -F -e 'carriage return' -e "replace(/\r$/u" -- apps/desktop/src/daemon/settle.ts apps/desktop/test/settle-removal.test.ts docs agentory/threads/1797643238-a-connected-repositorys-records-are-never-settled ':!*/trail/rounds/*'` at `<root>`; read `apps/desktop/src/daemon/settle.ts:205-273`
reopens: round-11#1
recurs: round-11#1
```

Why the close does not hold: round-11#1 found that the prose entry admitted a heading, so a second `Not verified` heading over a table under `## Not done` let its directory go with the open row. The close says the narrowed entry lets a line go only where "no heading of any level stands" where its text opens. Its list of the paths into `openGapsOf` names "a line's carriage return and trailing spaces dropped (`10-c`)", which is a carriage return at a line's end. It names no carriage return inside a line. The function shared with round-11#1 is `settle.ts#openGapsOf`.

`openGapsOf` splits the memo at `\n` alone (`settle.ts:215`), and drops a carriage return only at a line's end. CommonMark, and GitHub's renderer, end a line at a line feed, at a carriage return with a line feed, and at a carriage return alone. So a line the reader reads as one can hold several lines for Markdown. Each entry tests only the opening of the reader's line, so what stands after a lone carriage return is never read:

- Memo a, under `## Not done`: the line `Nothing.\r## Not verified` opens with a letter, so `MEMO_PROSE` admits it (`:271`). A table at column 0 follows, with one open row. GitHub's renderer draws `<p>Nothing.</p>`, then `<h2>Not verified</h2>` over that table with its open row (executed). This is round-11#1's symptom.
- Memo b, the title: `# Closing memo: x\r\r## Not verified\r\r` and the form's table with an open row, each part split by carriage returns, on the title's line. The title's entry (`:240`) reads only its opening. The renderer draws `<h2>Not verified</h2>` over the table with the open row, before the form's own `## Not verified` (executed).
- Memo c, the field `why:` of `- nothing`: `  why: Every run was taken.\r\r` and the table with an open row. The field's entry (`:257`) reads only its opening, and its line passes no delimiter guard. The renderer draws the table with the open row directly under the form's own `<h2>Not verified</h2>`, after the list (executed).
- Memo d, a reason line: `    and more.\r    ## Not yet verified`. `reasonLine` admits it (`:260`), and a heading stands inside the item. No two-column table can follow there: its delimiter row would stand on the same line, which the delimiter guard refuses, or on a line of its own that opens with `|`. So d holds no open row, and round-11#2's close holds.

At `510b9200c`, `planSettle` removed a, b, c and d, and `readSettledAt` named each of them unsettled with no reason (executed). Memo e, a row of the `## Not done` table that holds a lone carriage return, was kept, since `.` in `/^\|.*\|$/u` (`:272`) matches no carriage return. At the reader of `83d5d5ebe`, a and b were kept by the letters rule, and c and d were removed (executed). So the defect for a and b came in with `48b1df8ab`, round 10's fix pass, which round 11 read. It did not come in with round 11's fix pass, whose commits change neither `:215` nor the title's or the field's entry. The line is `reopens:`, since round-11#1's symptom stands in the unit its fix narrowed. The frame, as its correction row at `frame/plan.md:77` and the `to` line at `frame/design.md:109` give it, lets a memo go only where every line is one the closing memo's form writes. The fix at `48b1df8ab` took a line to be what a line feed ends, which is not the line Markdown renders, and the defect comes from there. The cost is the one rounds 9 to 11 graded `must`: a directory removed that holds an open row. The module's rule is that "a record that cannot be read is not a record with nothing open" (`settle.ts:8-10`).

The fix replaces no mechanism. It adds one refusal before every entry: a line that still holds a carriage return after its end is trimmed gives its line's entry. Each entry keeps what it admits today on a line with no carriage return. A memo with lines ended by a carriage return and a line feed still reads as it does now, since `:215` drops that carriage return first (memo `10-c`). The cost, measured: of the 447 distinct `gaps.md` objects of `<clone>`'s history, none holds a carriage return, at a line's end or inside one (executed). So no directory of the history is newly kept.

The statements of the rule the fix reaches. The `git grep` above printed `settle.ts:215` and the comment at `settle-removal.test.ts:201`, which says a line that ends in a carriage return reads as the line without it, and which still holds. `docs/architecture.md:416`, its Korean edition and the frame's `to` lines at `frame/design.md:109` and `:114` say a directory is kept where its memo "holds any line the closing memo's form does not write". A line holding a lone carriage return is such a line, so those sentences hold after the fix and stay. The docstring at `settle.ts:207-209` lists the lines that give an entry, and the snippet adds this one. The search is a sample, since a statement in other words escapes it.

```ts
// apps/desktop/src/daemon/settle.ts, after the line :239, `if (line === "") continue;`:
    // A carriage return that no line feed follows ends a line in Markdown, so what follows it here could open a heading or a table that no entry reads.
    if (line.includes("\r")) return outside();

// apps/desktop/src/daemon/settle.ts, the docstring of `openGapsOf`, in place of the lines :207 to :209:
 * line, its `Item` cell and its `Who must answer` cell. Any other line, one
 * that opens with a space, `>`, `|`, `<`, a `#` of any other heading, a
 * fence, an underline, `* ` or a number, or that holds a carriage return
 * that no line feed follows, among them, gives one entry that names it, and
```

```ts
// apps/desktop/test/settle-removal.test.ts, after the memo `65-f` of the case at :242:
    // A carriage return that no line feed follows ends a line in Markdown, so the line after it can open a heading or a table that no entry reads: in prose, in the title and in the field `why:`.
    write(repo, `${T}/66-r/gaps.md`, memo("## Not verified", "", "- nothing", "", "## Not done", "", "Nothing.\r## Not verified", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/67-t/gaps.md`, [`# Closing memo: x\r\r## Not verified\r\r${TABLE.join("\r")}\r| The run on GitHub's runner | the orchestrator |`, "", "## Not verified", "", "- nothing", ""].join("\n"));
    write(repo, `${T}/68-w/gaps.md`, memo("## Not verified", "", "- nothing", `  why: Every run was taken.\r\r${TABLE.join("\r")}\r| The run on GitHub's runner | the orchestrator |`));
// and in its plan's keeps, after the row of `65-f`:
        { directory: `${T}/66-r`, rows: [outside(9)] },
        { directory: `${T}/67-t`, rows: [outside(1)] },
        { directory: `${T}/68-w`, rows: [outside(6)] },
```

With the snippet's memos and the target's reader, the case at `:242` failed at `settle-removal.test.ts:329`, with `66-r`, `67-t` and `68-w` among the plan's removals (executed). With the whole snippet in `<clone>`, the four files of the evidence line passed, 43 cases, and the probe's plan removed only its control memo f, whose lines end in a carriage return and a line feed (executed). Precondition: the memo is split at `\n`, and each line's trailing carriage return and spaces are dropped before the test, as `:215` already does. The fix touches no OS boundary. The class, a removal decided from a form with no machine-readable shape, has its home at #1609.

```aicd
verdict: fixed 8fb060f1b
answer: The round's snippet was taken exactly: `settle.ts#openGapsOf` gives a line that still holds a carriage return, after its trailing carriage return and spaces are dropped, its line's entry before any other entry reads it (`settle.ts:242`), the docstring names that line among those that give an entry (`settle.ts:207-210`), and memos `66-r`, `67-t` and `68-w` of the case at `settle-removal.test.ts:242` hold it in prose, in the title and in the field `why:`. The rule the path decides by: a line of the reader holds no carriage return, since Markdown ends a line there; no shapes are listed. The fix replaces no mechanism, it adds one refusal before every entry, and each entry admits what it admitted on a line with no carriage return; a memo whose lines end in a carriage return and a line feed still reads as before (memo `10-c`). The paths into and out of `openGapsOf` are those round-11#1's close lists, with this refusal before every entry held by `66-r`, `67-t` and `68-w`. Red before (executed): `agentic red --from 606273f5a` over `apps/desktop/src/daemon/settle.ts`, with the narrow set `settle-removal`, `settle`, `view-settle`, `daemon-settle`, `daemon-release-close` and `settle-dialog` as the command, ended `agentic red: red`, the case at `:242` failing at `settle-removal.test.ts:329` with `66-r`, `67-t` and `68-w` among the plan's removals. Mutant (executed, `agentic mutate` over `settle.ts` with `settle-removal.test.ts`): the new line struck is red, failing at `:329` with the same three removals. Green after (executed, at `8fb060f1b`): the same narrow set passed, 6 files and 66 tests, the built-app file `settle-dialog.test.ts` among them; `npx tsc --noEmit -p .` in `apps/desktop` exit 0. The evidence line's `git grep`, run again after the fix, prints `settle.ts:209`, `:216` and `:241`, which state the rule or split the lines, the comment at `settle-removal.test.ts:201`, which still holds for a carriage return at a line's end, the new memos' comment, and `gaps.md:7`, which names this pass's run. `docs/architecture.md:416`, its Korean edition, `changelog.md` and the frame's `to` lines keep a directory whose memo holds any line the form does not write, which this line is, so they stand unchanged. The class, a removal decided from a form with no machine-readable shape, has its home at #1609.
```

## Confirmations

```aicd
confirms: round-11#2
```
What holds: the field `why:` of `- nothing` takes a line four spaces in as its reason only where the line's text opens as prose opens at column 0 and holds no delimiter row (`settle.ts:227`, `:260`). Round 11's memos p, q and r, written again from its `## Probes` row, are each kept at `510b9200c` with "line 7 is no line the closing memo's form writes there" (executed). The snippet's regular expression stands as the local `reasonLine` in place of the module-level `MEMO_REASON`, with the same pattern, so the departure changes no line the reader admits (read). The close's mutation claims were read as claims. The two survivors it names, the number's `\d{1,9}` read as `\d+` and the two spaces before an image read without the image, are struck by `8-p`'s ten-digit line at `settle-removal.test.ts:199` and by `62-i` at `:315` (read). A lone carriage return after a reason line's opening puts no open row of the form's table inside the item, as finding 1's memo d shows. The field's own line is finding 1's path, not this close's.

What matched: whether what worked before still works, apart from finding 1. The fix diff changes only the body of `openGapsOf` and `MEMO_PROSE` above it, and its callers and its result's type are unchanged (`git diff 4218e7598..510b9200c -- apps/desktop/src`, read). Of what the narrowed entry admitted at `4218e7598`, it drops `### `, `* ` and a list's marker after an item's marker, and it now admits a number of ten digits or more and `.`, which CommonMark reads as no list's marker (read). Round 11 measured the snippets' plan over the history and found it equal to the target's. The fix took those snippets unchanged, apart from the name above, so that measure stands (read).

What matched: the fix diff touches no seam between modules. `openGapsOf`, `MEMO_PROSE` and `reasonLine` stand inside `settle.ts`, and `readCommit` and its two callers did not change, so the round owes no break of a seam. Its probe broke the whitelist's input instead, the memo's line endings, and found finding 1 there.

What matched: the `gaps.md` diff of the range rewords the one closed row in place, adding the built-app run of round 11's fix pass at `bf384201c` (`aeb7f123a`), and no row leaves it. The commits after `bf384201c` change no file under `apps/` (`git diff --stat bf384201c..510b9200c -- apps/`, executed, empty), so that run reads the code of the target. The round did not run the built-app file. The frame's `to` lines at `frame/design.md:109` and `:114` equal `docs/architecture.md:416` and `docs/architecture.ko.md:416` (executed, `diff`, no difference).

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0` printed one line, `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`, as at rounds 4 to 11. The case stands. `VIEWS` is exported at the merge base, this work only adds the view `settle` to it, and its reader is `screenshots.ts:44` in its own file. The fix diff changes neither file. The fix diff adds no case. It adds memos `56-h` to `65-f` to the case at `settle-removal.test.ts:242`, and each pins a refusal that no other memo of its case pins, as the close's mutation claims name them.

One subject: `apps/desktop/src/renderer/index.html` It is still the window page's markup and its style sheet, the 28 lines this work adds are the settle dialog's element and its rules, and the fix range does not change the file.

One subject: `apps/desktop/src/renderer/renderer.ts` It is still the window page's root, the table of the daemon's answers and the wiring of each dialog, and the 11 lines this work adds wire the settle dialog, which the fix range does not change.

One subject: `apps/desktop/test/screenshots-views.ts` It is still the screenshot run's table of views, the 4 lines this work adds join the `settle` view, which stands in `screenshots-settle.ts`, and the fix range does not change the file.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite stays `unverified`. The round ran its probe file at the target and at `83d5d5ebe`'s reader, `settle-removal.test.ts` with the snippet's memos against the target's reader, and four files with the whole snippet: `settle-removal`, `settle`, `daemon-settle` and its probe. It ran no other test file, no built-app file and no typecheck. | `apps/desktop/test/` | the orchestrator, through its broad run |
| Round 2's row, carried and not opened again at this target. The question is whether `git rev-parse --verify <id>^{commit}` says `fatal: Needed a single revision` on the git of GitHub's runners. The second built-app case of `settle-dialog.test.ts` waits for that message. | `apps/desktop/test/settle-dialog.test.ts` | the orchestrator, at the pull request's checks |
| Whether finding 1 takes a fix pass or a close `deferred #1609`. The correction row at `frame/plan.md:78` sends a hole past round 11's two to #1609. Its own grounds, that a removed directory with an open row is the defect this work exists to prevent and that a fix which keeps no history directory costs nothing, hold for this one too: none of the 447 history memos holds a carriage return. Deferred, the release ships a reader that removes a directory with an open row in these shapes. | `agentory/threads/1797643238-a-connected-repositorys-records-are-never-settled/frame/plan.md:78` | the orchestrator |
| Whether the reader of `decisions.md` splits a record at a lone carriage return as Markdown does. It stands outside the fix diff, and the round did not open it. | `apps/desktop/src/daemon/decision-record-text.ts` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.11.0`, at `<root>` | exit 0. It named `apps/desktop/src/renderer/index.html` (2012 lines, 1984 at the merge base), `apps/desktop/src/renderer/renderer.ts` (925, 914) and `apps/desktop/test/screenshots-views.ts` (918, 914). |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0`, at `<root>` | exit 0. It printed `unreached export apps/desktop/test/screenshots.ts:12 VIEWS` alone. |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round12.test.ts`, in `<clone>/apps/desktop` at `510b9200c`. The probe committed 15 directories, each holding a `gaps.md` alone under `# Closing memo: x`, and printed `planSettle`'s plan and `readSettledAt`'s list. a: under `## Not done`, `Nothing.\r## Not verified`, then a table with one open row. b: the title's line holding `\r\r## Not verified\r\r`, the table and an open row, then the form's `## Not verified` and `- nothing`. c: `## Not verified`, `- nothing`, then `  why: Every run was taken.\r\r` with the table and an open row on that line. d: a reason line `    and more.\r    ## Not yet verified`. e: a row of the `## Not done` table holding `\r\r## Not verified\r\r| c |`. f: a control memo whose lines end in `\r\n`. m to u: round 11's memos, written again from its `## Probes` row. | exit 0, 1 passed. The plan removed a, b, c, d and f, and `readSettledAt` named exactly those unsettled, each with no reason. It kept e and m to u, each with "line N is no line the closing memo's form writes there". |
| The same command with `settle.ts` written from `git show 83d5d5ebe:apps/desktop/src/daemon/settle.ts`, restored after, with memos a to f | exit 0, 1 passed. The plan removed c, d and f. It kept a, b and e for reading `Not verified` at two lines. |
| `gh api -X POST markdown -F text=@<scratch>/render/<memo>.md -f mode=gfm` for memos a, b and c | a: `<p>Nothing.</p>`, then `<h2>Not verified</h2>` over a table with the open row, under `<h2>Not done</h2>`. b: `<h2>Not verified</h2>` over a table with the open row, then the form's `<h2>Not verified</h2>` and its list. c: the form's `<h2>Not verified</h2>`, the list of `nothing`, then a table with the open row. |
| `node <scratch>/test_tmp_crcount.mjs <clone>`: every distinct `gaps.md` object of `git rev-list --all --objects`, read with `git cat-file blob`, its lines split at `\n` and trimmed at the end | exit 0. 447 objects, none holding `\r\n`, and none holding a carriage return inside a line. |
| Finding 1's test memos in `<clone>` with `settle.ts` at `510b9200c`, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-removal.test.ts` | exit 1, 1 failed and 11 passed. The case at `:242` failed at `settle-removal.test.ts:329`, with `66-r`, `67-t` and `68-w` among the plan's removals. |
| Finding 1's whole snippet in `<clone>`, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-removal.test.ts test/settle.test.ts test/daemon-settle.test.ts test/test_tmp_round12.test.ts` | exit 0, 4 files passed, 43 cases. The probe's plan removed f alone, and kept a, b, c, d, e and m to u. |
