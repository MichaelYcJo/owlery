# Review round 5: 1797643238-a-connected-repositorys-records-are-never-settled

```aicd
target: 1c5131ccf, fixes cf32f6e9e..1c5131ccf
```

This is a verifying round. It follows the inspection at `a68e9289f`, which withheld its verdict. Round 4 closed no finding, so this round owes no `confirms:`, `reopens:` or `regression:` line. The round reviews the fix diff as code. That diff is `d7ea0d853`, which keeps a released directory whose `gaps.md` holds an open row, `c0c6a7784`, which draws `user-flow.md`, and `1df2be012`, which corrects the frame. The range also holds `2d8602254` and `371f29f6a`, which change the work item's records alone, and the merge `1c5131ccf` of `origin/release/v0.11.0` at `00f10c646`, which brings #1606. So the merge was read as the plugin's `skills/code-review/merge-round.md` states. `git show --cc 1c5131ccf` printed no hunk, so the merge resolved nothing by hand. #1606 changes `apps/desktop/test/worktree-snapshot.test.ts` and its own work item's records, and this work neither changes nor reads either. The round did not review #1606's text.

The issue was read with `gh issue view 139 --comments`. Its comment of 2026-12-19 left the open gaps row of the second *Done when* item to the rest of the issue. The inspection withheld on that point, and the orchestrator's correction row of 2026-12-19 in `frame/plan.md` *Judgments of the run* brings it into this work. So the round holds the fix to the first two *Done when* items for the open gaps row. No `agentory/parity.json` is declared. Probes and breaks ran in a `git clone --no-local` of the branch at `1c5131ccf`, written `<clone>` below. The worktree's two `node_modules` directories and `apps/desktop/dist` were copied into it.

Carried from rounds 1 to 4, not established again: where `settle.ts#readCommit`, `settle-removal.ts#planSettle` and `settle.ts#readSettledAt` stand. Also carried: that `readCommit` has two callers, `planSettle` and `readSettledAt`. Round-3#1 stands closed `deferred #1605`, and `gh issue view 1605` reads it open in the milestone `release: 0.11.0`. A `gaps.md` now passes through the same fallback of `readCommit` as a `decisions.md`, so a memo past 16 MiB beside an object git cannot read whole rejects the plan as round-3#1 states. That is #1605's class, and it is not written up again. Each verdict below was reached at `1c5131ccf`.

## Findings

### 1. A memo whose `## Not verified` is not in the form's shape, or whose row opens with `closed:`, reads as holding no open row, and the settle's commit removes its directory

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/settle.ts:174-199`, `apps/desktop/test/settle-removal.test.ts:182`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_gaps.test.ts` in `<clone>/apps/desktop`; read `apps/desktop/role-bundle/skills/implement/SKILL.md:411-433`, `apps/desktop/src/daemon/settle.ts:8-10`, `apps/desktop/src/daemon/settle.ts:182-199`
```

Why it matters: the issue's first *Done when* item removes "the released directories that hold no open row, and keeps and names the rest". `openGapsOf` (`settle.ts:182-199`) reads a memo in a loose way. It tracks the last line that opens with `## `, and it reads every line that opens with `|` under `Not verified`. It skips the first two such lines in the whole section, whatever they hold. It reads an `Item` cell as closed where the cell matches `/^closed\b/`. Where it finds nothing, it returns no entry, so the directory goes. The role bundle Owlery ships gives the section one shape, read by a machine, and a memo in another shape "fails the check rather than reporting zero, because zero reads as 'everything has been closed'" (`apps/desktop/role-bundle/skills/implement/SKILL.md:411-419`). The same file says the Item cell "opens with the word `closed`, lower case, then the item" (`:421-422`). The module's own rule says "a record that cannot be read is not a record with nothing open" (`settle.ts:8-10`). No check of Owlery's reads a connected repository's memos for that shape: `git grep -n "Not verified"` over `apps/desktop/src`, `apps/desktop/scripts`, `scripts` and `.github` names `settle.ts` and `settle-removal.ts` alone (executed). So a memo in another shape reaches this reader.

The probe committed ten directories, each with a `gaps.md` alone, and asked `planSettle` and `readSettledAt` (*Probes*). The control, a memo in the form with one open row, was kept, and so was the same memo with CRLF line ends. Seven memos that each hold an open row were removed, and the close's reader named each of them unsettled with no reason:

- the heading `## Not Verified`;
- the heading `### Not verified`;
- the table indented by one space;
- the row `| closed: the run on GitHub's runner is still to take | the orchestrator |`;
- the row `| closed | the orchestrator |`;
- the row `| closed-loop run of the hook, not yet taken | the orchestrator |`;
- prose in the section in place of the table.

The plugin's reader of the same form, `lib/gaps.py#check_text`, keeps each of these seven. It keeps the first three, the bare `closed` and the prose as a memo it cannot read, and the other two as open rows. A memo with two tables in the section was kept, but for the second table's head and line of dashes, which the probe printed as `item: Item` and `item: ---`. That memo's error falls the safe way, and its words are wrong. So each error of the parse removes a directory with an open row, or names a row that is none. Each removed file stays in the repository's history, but the person reads in the dialog that nothing keeps the directory.

The list of shapes comes from taking `openGapsOf` apart into each test it makes: the heading, the line that opens a table row, the count of lines skipped, the split into cells and the closed word. Each test has a probe case. The domain of spellings is unbounded, so the list is a sample. The fix below reads the section in the form's one shape and names every other shape as unread, which covers the class whatever the spelling.

The replaced function handles five inputs, and the fix keeps each of them:

- A memo with no `gaps.md` gives no entry. The fix keeps this, since `readCommit` calls the function only for a memo that stands.
- The table under the exact heading, with closed and open rows, gives each open row with its line, its `Item` cell and its `Who must answer` cell. The fix keeps this, with the same words.
- A `\|` inside a cell is a bar. The fix keeps this.
- The block `- nothing` gives no entry. The fix keeps this.
- A table of another section is no row. The fix keeps this, because the section ends at the next heading.

What it read as no entry, the shapes above, the fix gives one entry that says why, so the plan keeps the directory and the close's reader does too. The plugin's `lib/gaps.py#open_record_rows` reads such a memo the same way: "one entry saying so, never zero rows". A bare `closed` is read as open here, and it keeps the directory in both readings. Precondition: none beyond the code's own. The statements of the rule the fix reaches stand at `settle.ts:177`, the function's docstring, and at `settle.ts:301`, which says a directory has no entry where its memo holds no such row. `git grep -n -F 'open with `closed`' -- docs apps/desktop/src agentory/threads/1797643238-a-connected-repositorys-records-are-never-settled` printed `docs/architecture.md:416`, `docs/architecture.ko.md:416`, `settle.ts:177`, `frame/design.md:109` and `frame/plan.md:71` (executed). The documents' words "where either file is a link or cannot be read" then cover a memo out of the form's shape. Whether they name it in more words is the fix pass's to judge. The fix pass owes the docstring at `settle.ts:301` beyond the snippet. The search is a sample.

```ts
// apps/desktop/src/daemon/settle.ts:174-199, in place of openGapsOf.
/**
 * Why each open row of a closing memo's `## Not verified` keeps its
 * directory, in the memo's order, read in the one shape the role bundle's
 * form gives the section (`role-bundle/skills/implement/SKILL.md`, the
 * paragraph opening "`## Not verified` is read by a machine"): one section
 * headed exactly `## Not verified`, holding the table `| Item | Who must
 * answer |` or, alone, the block `- nothing`. A row is closed where the first
 * word of its `Item` cell is `closed` and the item follows it; every other
 * row is open, named with its 1-based line, its `Item` cell and its `Who
 * must answer` cell. A memo this cannot read in that shape gives one entry
 * that says why, and never no entry, so its directory is kept as a record
 * that cannot be read is kept.
 */
function openGapsOf(text: string): string[] {
  const lines = text.split("\n").map((line) => line.replace(/\r$/u, ""));
  const unread = (why: string): string[] => [`${GAPS_FILE}'s Not verified cannot be read: ${why}`];
  const headed = lines.flatMap((line, index) => (line.trimEnd() === "## Not verified" ? [index] : []));
  const [start] = headed;
  if (start === undefined) return unread("it holds no section headed `## Not verified`");
  if (headed.length > 1) return unread(`it holds that section at lines ${headed.map((index) => String(index + 1)).join(", ")}`);
  const after = lines.findIndex((line, index) => index > start && /^#{1,6} /u.test(line));
  const body = lines
    .slice(start + 1, after === -1 ? lines.length : after)
    .map((line, offset) => ({ line: line.trim(), at: start + offset + 2 }))
    .filter(({ line }) => line !== "");
  /** The cells of a line of a table, or null for a line that is none; a `\|` is a bar inside a cell. */
  const cellsOf = (line: string): string[] | null =>
    line.startsWith("|")
      ? line
          .slice(1)
          .replace(/(?<!\\)\|$/u, "")
          .split(/(?<!\\)\|/u)
          .map((cell) => cell.replaceAll("\\|", "|").trim())
      : null;
  const dashes = (cells: string[] | null): boolean => cells !== null && cells.length === 2 && cells.every((cell) => /^:?-+:?$/u.test(cell));
  const [first, second, ...rows] = body;
  if (first === undefined) return unread("the section is empty");
  if (first.line === "- nothing") return body.slice(1).some(({ line }) => line.startsWith("|")) ? unread(`the block \`- nothing\` at line ${String(first.at)} stands beside a table`) : [];
  if (cellsOf(first.line)?.join("|") !== "Item|Who must answer" || !dashes(cellsOf(second?.line ?? ""))) return unread(`line ${String(first.at)} opens no table \`| Item | Who must answer |\` and is not \`- nothing\``);
  const open: string[] = [];
  for (const { line, at } of rows) {
    const cells = cellsOf(line);
    if (cells === null || cells.length !== 2 || dashes(cells) || cells[0] === "Item") return unread(`line ${String(at)} is no row of two cells under the table's head`);
    const [item = "", who = ""] = cells;
    const [word, ...rest] = item.split(/\s+/u);
    if (word === "closed" && rest.length > 0) continue;
    open.push(`a row of ${GAPS_FILE}'s Not verified is open at line ${String(at)}; item: ${item}; who must answer: ${who}`);
  }
  return open;
}
```

The case the fix owes stands beside the case at `settle-removal.test.ts:182`. The round did not run it against the snippet. Each of its four memos was removed in the probe at the target.

```ts
// apps/desktop/test/settle-removal.test.ts, under "the plan of a settle", after the case at :182.
  it("keeps a directory whose `gaps.md` it cannot read in the form's shape, or whose row opens with a word that is not `closed`, naming why, in the plan and in the close's reader (A1, A3)", async () => {
    const { repo } = repository();
    const TABLE = ["| Item | Who must answer |", "|---|---|"];
    const memo = (...lines: string[]): string => ["# Closing memo: x", "", ...lines, ""].join("\n");
    write(repo, `${T}/1-h/gaps.md`, memo("## Not Verified", "", ...TABLE, "| The run on GitHub's runner | the orchestrator |"));
    write(repo, `${T}/2-p/gaps.md`, memo("## Not verified", "", "The run on GitHub's runner waits for the orchestrator."));
    write(repo, `${T}/3-c/gaps.md`, memo("## Not verified", "", ...TABLE, "| closed: the run on GitHub's runner is still to take | the orchestrator |"));
    write(repo, `${T}/4-t/gaps.md`, memo("## Not verified", "", ...TABLE, "| closed The screenshot run | seen |", "", ...TABLE, "| closed The other run | seen |"));
    commitAll(repo, "docs: the release's records");
    const plan = await planSettle(repo);
    expect([plan.removes, plan.keeps.map(({ directory, rows }) => [directory, rows.length])]).toEqual([[], [[`${T}/1-h`, 1], [`${T}/2-p`, 1], [`${T}/3-c`, 1], [`${T}/4-t`, 1]]]);
    expect(plan.keeps[2]?.rows).toEqual([{ line: null, why: "a row of gaps.md's Not verified is open at line 7; item: closed: the run on GitHub's runner is still to take; who must answer: the orchestrator" }]);
    expect((await readSettledAt(repo, "HEAD")).unsettled).toEqual([]);
  });
```

```aicd
verdict: fixed cec3d4ced
answer: The round's reader was read against the role bundle's form (`apps/desktop/role-bundle/skills/implement/SKILL.md`, the paragraph opening "`## Not verified` is read by a machine" and the one after it) and `settle.ts`'s rule that a record that cannot be read is not a record with nothing open. It was applied at `9cf5c0fa5` with one change: after `- nothing`, the section may hold at most the block's one field `why:` with a value, as the form says, and anything else there, a table among it, gives the entry "the block `- nothing` at line N holds more than its one field `why:`". `0f6366c55` took out the map of line ends, which the mutation run showed dead, since every line the reader compares is trimmed. Any shape other than the form's gives one entry that says why, so the plan keeps the directory and the close's reader does not name it, as for an open row. The round's case stands in `settle-removal.test.ts`, "keeps a directory whose `gaps.md` it cannot read in the form's shape…". It holds the round's four memos, and `f07983ce6`, `0f6366c55` and `cec3d4ced` add a `- nothing` beside a second item, a list entry `- none`, a table under another head, a head with no line of dashes, two `## Not verified` sections and a bare `closed`. Each directory's row is pinned word for word. Before the fix, at `ef6c5019f`'s code, the case was red at `settle-removal.test.ts:236`, with every directory removed (executed). It passes after the fix (executed). Mutants of the reader at `0f6366c55`, executed: 16, with 15 red at first. The survivor, a bare `closed` read as closed, was red after `cec3d4ced` added its memo (`settle-removal.test.ts:241`). The two earlier survivors, a list entry other than `- nothing` and a table head that is not the form's, were red after `f07983ce6`. The list of shapes comes from taking the reader apart into each test it makes: the one heading, the section's end, the empty section, the `- nothing` block and its field, the table's head and line of dashes, each row's two cells, the escaped bar, and the closed word. The domain of spellings is unbounded, and the reader names every shape it does not read, so no spelling gives zero rows. A probe over this repository's own memos at HEAD, `readCommit` over `agentory/threads/` with its file deleted after the run, read 11 directories (executed). It named four open rows and no memo it could not read. The documents' rule is rewritten in place in `docs/architecture.md` and its Korean edition, and so is the changelog's *What stays*. The docstrings of `openGapsOf`, of `DirectoryAt.gaps` and of `readSettledAt` now say an entry is given where the section is out of shape. The narrow set at `cec3d4ced`, `settle-removal`, `settle`, `view-settle`, `daemon-settle`, `daemon-release-close` and `settle-dialog`, passed, 6 files and 66 cases (executed).
```

### 2. Where the first built-app case fails before it releases the held commit, the second case's own commit waits in the hook with no bound

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/settle-dialog.test.ts:68`, `apps/desktop/test/settle-dialog.test.ts:92-116`, `apps/desktop/test/settle-dialog.test.ts:132`
evidence: read `apps/desktop/test/settle-dialog.test.ts:64-69`, `apps/desktop/test/settle-dialog.test.ts:92-132`, `apps/desktop/test/repositories.ts:50-52`
recurs: round-1#3
```

Why it matters: the crafter reported this to the orchestrator, and the round found the code that holds it. The `beforeAll` hook writes a `pre-commit` hook that loops `while [ ! -e '<go>' ]` (`settle-dialog.test.ts:68`). The first case writes the file `go` at `:116`, after its assertions on the plan, its press and its wait for the hook's mark (`:97-115`). The fix diff changed two of those assertions, at `:102` and `:114`, and the wait at `:117`, which comes after the release. Where an assertion before the press at `:108` fails, such as the one at `:102`, no commit of the daemon's is under way, and `go` never stands. The second case then commits with the test's own `git` (`:131-132`). That call is `execFileSync` with no timeout (`repositories.ts:50-52`). The commit runs the same `pre-commit` hook, which loops for ever. A synchronous call holds the worker's thread, so vitest's bound for a case cannot end it, and the file runs until a bound outside vitest ends the run. The crafter put that at about 20 minutes, and the round did not time it. Where an assertion after the press fails instead, as the one at `:114` can, the daemon's commit holds the index's lock in the hook, so the second case's `git add` should fail at once, and the daemon's commit then ends at its own bound. The round read this and did not run it. So a red first case, which is when a person needs the run's answer soonest, costs the run its longest wait.

This place recurs in the second case's function, where round-1#3 named `settle-dialog.test.ts:138-147` at its target, the step that read the plan's refusal.

The fix releases the hold whatever the first case gives. Precondition: none beyond the code's own. `existsSync` is imported already.

```ts
// apps/desktop/test/settle-dialog.test.ts:92-126: the first case's body, as it stands, inside a try whose finally lets every later commit of the repository through.
  it("opens from Settle the records… of the repository's menu ...", async () => {
    try {
      // ... the case's body from `const before = ...` to `await app.until(... "the dialog closed")`, unchanged, with its `writeFileSync(go, "")` where it stands
    } finally {
      // The hook holds every commit of the repository until `go` stands, the next case's own commit among them, and a case's git is synchronous, so no bound of vitest's ends that wait.
      if (!existsSync(go)) writeFileSync(go, "");
    }
  });
```

```aicd
verdict: fixed b43411b6a
answer: The round's fix was applied as written. The first built-app case's body stands in a `try`, and its `finally` writes `go` where it does not stand, so the repository's `pre-commit` hook lets every later commit through whatever the case gives. Shown before the fix: at `d7ea0d853`'s case against the code before that commit, the first case failed at `settle-dialog.test.ts:100`, before the press, and the file had not ended after about 21 minutes, when the crafter stopped it (executed). Shown after: `agentic mutate` over `settle-dialog.test.ts` with the first case's head assertion broken (`settle-dialog.test.ts:99`), before the press, ran the whole file in 32 s and exited 1 (executed). The first case failed there, and the second case ran and failed on the plan its fixture expects, because the first case made no commit. So the run ends at once, and the run no longer hangs on the held commit. The file passes whole at `cec3d4ced`, 2 cases (executed).
```

### 3. No record shows the built-app run on the real path of the fix that changed its case

```aicd
severity: should
kind: promise not shown
location: `agentory/threads/1797643238-a-connected-repositorys-records-are-never-settled/gaps.md`
evidence: executed `grep -rn "d7ea0d853\|settle-dialog" --include=*.md .` in the work item's directory, outside `trail/rounds/`; read `agentory/threads/1797643238-a-connected-repositorys-records-are-never-settled/frame/plan.md:44`, `agentory/threads/1797643238-a-connected-repositorys-records-are-never-settled/frame/plan.md:71`
```

Why it matters: the correction row of 2026-12-19 (`frame/plan.md:71`) promises that a directory whose `gaps.md` holds an open row is kept and named in the dialog with that row. Phase 2's *Verified by* cell (`frame/plan.md:44`) gives the run on the real path of the dialog to the build: the built-app case of `settle-dialog.test.ts`, which `d7ea0d853` changed to read the gaps row (`:102`, `:114`, `:117`). The search above printed the runs of phase 2 and round 2's fix pass, at `786733b1c` and `706769801`, and none at or after `d7ea0d853`. No phase record, close block or row of `gaps.md` labels a run of that file at the fix. So the promise's run on the real path does not show. The crafter's report of a hang in that file (finding 2) suggests the file ran, and no record says how the run ended. The fix pass of finding 2 runs this file anyway.

```text
The fix pass runs, in apps/desktop at its own commit, after the fix of finding 2:
  OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-dialog.test.ts
and writes in its close block of this finding the commit, the exit code and the
line of the cases the run printed. Where the run cannot be taken, the work item's
gaps.md gains a row of `## Not verified` that names the run and the party that
answers it.
```

```aicd
verdict: fixed e35407e34
answer: The built-app run on the real path, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-removal.test.ts test/settle.test.ts test/view-settle.test.ts test/daemon-settle.test.ts test/daemon-release-close.test.ts test/settle-dialog.test.ts` in `apps/desktop` at `cec3d4ced`, after the fix of finding 2, exited 0. It printed `✓ |app| test/settle-dialog.test.ts (2 tests)`, and 66 tests passed over the 6 files (executed). The case it ran pins `GAPS_ROW` under "Keeps", the row an open `gaps.md` row gives in the dialog. The file also passed at `b43411b6a`, beside `daemon-settle` and `daemon-release-close`, 23 tests (executed). `e35407e34` names the run in the closed row of `gaps.md` `## Not verified`, the row whose item holds the account of each pass's runs. A run of the file at `d7ea0d853` itself does not stand: the crafter's run before that commit took the tree before its last edit of `openGapsOf`, and that run is not named as one at the commit.
```

## Confirmations

What matched: whether the change does what the issue asks, for its first two *Done when* items as the correction row brings the open gaps row into this work. It does for a memo in the form's shape, with finding 1 standing for every other shape. A memo with an open row keeps its directory under "Keeps", named with its line, its item and its answerer, beside any row of its `decisions.md` (the probe's control). A memo whose rows are closed, or that reads `- nothing`, lets its directory go (`settle-removal.test.ts:182`). The close's reader keeps a directory by the same rule (`settle.ts:426`) (executed, read). The third *Done when* item, a reversed decision carried to an issue, stays open on the issue by its comment of 2026-12-19.

What matched: whether what worked before still works. In `readCommit`, a `decisions.md` reads as it did. The new `textOf` gives the same reasons for a link and for an object git cannot read, and a directory that is a link still gives its own reason and nothing else (`settle.ts:390-406`). In each break below, every case of `settle-removal.test.ts`, `settle.test.ts` and `daemon-settle.test.ts` other than the new gaps case passed: 40 of 41 (executed). The command `pnpm --filter @owlery/desktop run settle` (`readSettle`) still reads `decisions.md` alone. The correction row of 2026-12-19 keeps it so, and `docs/roadmap.md` *Releases and the tracker* states the command's reading as `decisions.md` alone. This repository's own settle stays the plugin's, which reads the memos itself. So the command's list is no plan of the window's settle, and the dialog shows its plan before anything is written. The roadmap's sentence on the window's removal, "the directories Owlery's settle reader does not keep", links to `docs/architecture.md` *Records are committed to the repository*, which states the rule with the gaps row (read).

What matched: whether the tests protect the fix diff. The round listed three seams from the diff. The first is the memo's object, which `headOf` collects into the batch (`settle.ts:167`). The second is the plan's keeping of each directory the memo's rows keep (`settle-removal.ts:160`). The third is the close's reader, which keeps such a directory (`settle.ts:426`). No claim of the build holds a break of any of them, so the round broke each in `<clone>`. Each break turned the case at `settle-removal.test.ts:182` red, and that case alone (breaks A, B and C, *Probes*). The dialog's words for the row come from the daemon, through `view/settle.ts#rowSays`, which the diff changes by its comment alone. The built-app case pins the row's text as `GAPS_ROW` (`settle-dialog.test.ts:37`, `:102`) (read). The parse's shapes are finding 1.

What matched: `user-flow.md` against the code. The menu opens from its button and from the right button on the repository's row (`renderer/menus.ts:140-153`). The entry stands where a records root stands. The sentences the drawing quotes stand at `view/settle.ts:33` (`NONE_REMOVED_SAYS`), `settle-removal.ts:32` (`SETTLE_CHANGED_SAYS`) and `view/connection.ts:23` (`UNKNOWN_REQUEST_SAYS`). The kept rows the drawing lists are those `planSettle` gives (`settle-removal.ts:160`). After "Settle", the dialog reads the plan again on each of the three answers (read).

What matched: the merge `1c5131ccf` against this work. `git show --cc 1c5131ccf` printed no hunk. `git diff 00f10c646 1c5131ccf --stat` printed no file #1606 changed, so the merge brought `worktree-snapshot.test.ts` and #1606's records unchanged. This work's diff and its records hold against the merged tree (read).

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0` printed one line, `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`, as at round 4. The case stands. `VIEWS` is exported at the merge base too, and this work only adds the view `settle` to it. Its reader is `screenshots.ts:44` in its own file, and `screenshot-command.test.ts` holds the whole list of shots. The fix diff changes neither file. The fix's new case at `settle-removal.test.ts:182` covers what no case of its group covered: an open row of `gaps.md`, a closed one, `- nothing`, a memo that is a link and a memo git cannot read whole.

One subject: `apps/desktop/src/renderer/index.html` It is still the window page's markup and its style sheet, the 28 lines this work adds are the settle dialog's element and its rules, the fix diff does not change the file, and `scripts/file-sizes.mjs` lists it as allowed past the bound.

One subject: `apps/desktop/src/renderer/renderer.ts` It is still the window page's root, the table of the daemon's answers and the wiring of each dialog, and the lines this work adds are the settle dialog's import, its redraw, its three answers and its start, which the fix diff does not change.

One subject: `apps/desktop/test/screenshots-views.ts` It is still the screenshot run's table of views, the 4 lines this work adds join the `settle` view, which stands in `screenshots-settle.ts`, and the fix diff does not change the file.

The `gaps.md` diff of the range replaces the block `- nothing` with a table of one closed row, which carries the block's account of the phases' runs, and no row leaves it. In `settle-dialog.test.ts:33-35`, the fix put `OPEN_GAPS` and its comment between `OPEN_RECORD` and that constant's comment, so the comment "A record whose one block is an open question" stands above another constant's comment. That case's comment is read by whoever next edits the case, and the round opens no finding for it.

## Nits

| What differs | Location |
|---|---|
| The fifth row of *Alternatives considered* still rejects keeping a directory whose `gaps.md` holds an open row, "and the close, which does not read either, waits for it at every read". The correction row of 2026-12-19 corrects the fourth row and *Scope* out item 2, and the build now keeps such a directory in the plan and in the close's reader. A `rejected` row directs no later step. | `agentory/threads/1797643238-a-connected-repositorys-records-are-never-settled/frame/plan.md:23` |
| H1 says a row's `line` is null for "the reader's reason of A1's Z, and the sentence of A1's W". The build also gives null for an open row of `gaps.md`, whose text names its own line. The window shows the row's words whatever the kind, so no reader of H1 acts otherwise. `protocol-settle.ts:9` states the third kind. | `agentory/threads/1797643238-a-connected-repositorys-records-are-never-settled/frame/design.md:100` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite stays `unverified`. The round ran its probe file, and `settle-removal.test.ts`, `settle.test.ts` and `daemon-settle.test.ts` against breaks A, B and C, and no other test file. It ran no typecheck. | `apps/desktop/test/` | the orchestrator, through its broad run |
| Whether the screenshot run is due again. The fix diff changes `apps/desktop/src/renderer/view/settle.ts` and `apps/desktop/src/shared/protocol-settle.ts`, which the `screenshots` entry of `Check inputs` selects, by their comments alone. The view's scene in `screenshots-settle.ts` commits no `gaps.md`, so the round reads no change to what the window draws. Whether a change of comments alone is a change of what the window draws, under `CLAUDE.md`, is the orchestrator's to say. | `agentory/threads/1797643238-a-connected-repositorys-records-are-never-settled/screenshots/` | the orchestrator |
| Round 2's row stands unanswered at this target. The question is whether `git rev-parse --verify <id>^{commit}` says `fatal: Needed a single revision` on the git of GitHub's runners. The second built-app case at `settle-dialog.test.ts:156` waits for that message. | `apps/desktop/test/settle-dialog.test.ts` | the orchestrator, at the pull request's checks |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.11.0`, at `<root>` | exit 0. It named `apps/desktop/src/renderer/index.html` (2012 lines, 1984 at the merge base), `apps/desktop/src/renderer/renderer.ts` (925, 914) and `apps/desktop/test/screenshots-views.ts` (918, 914). |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0`, at `<root>` | exit 0. It printed `unreached export apps/desktop/test/screenshots.ts:12 VIEWS` alone. |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_gaps.test.ts`, in `<clone>/apps/desktop`. The probe file committed ten directories, each holding a `gaps.md` alone, then printed `planSettle`'s plan and `readSettledAt`'s list. The memos were: a control in the form with one open row; the heading `## Not Verified`; the heading `### Not verified`; the table indented by one space; a row opening `closed:`; a bare `closed`; a row opening `closed-loop`; prose in the section; the control with CRLF line ends; and two tables of closed rows in the section | exit 0, 1 passed. The plan removed the seven memos from `## Not Verified` to the prose, and `readSettledAt` named each of the seven unsettled with no reason. It kept the control and the CRLF memo, each with "a row of gaps.md's Not verified is open at line 7". It kept the memo of two tables with "item: Item; who must answer: Who must answer" at line 11 and "item: ---; who must answer: ---" at line 12 (finding 1). |
| Break A: in `<clone>`, `&& directory.gaps.length === 0` taken out of `readSettledAt` (`settle.ts:426`); then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-removal.test.ts test/settle.test.ts test/daemon-settle.test.ts` in `<clone>/apps/desktop`; restored after the run | exit 1, 1 failed and 40 passed. The case at `settle-removal.test.ts:182` failed. |
| Break B: in `<clone>`, `...gaps.map((why) => ({ line: null, why }))` taken out of `planSettle`'s keeping (`settle-removal.ts:160`); the same command; restored after the run | exit 1, 1 failed and 40 passed. The same case failed. |
| Break C: in `<clone>`, `headOf` collects `decisions.md` alone, `file !== RECORD_FILE` in place of the two names (`settle.ts:167`); the same command; restored after the run | exit 1, 1 failed and 40 passed. The same case failed. After the restore, `git -C <clone> status --porcelain` listed the probe file alone. |
