# Review round 2: 1797643238-a-connected-repositorys-records-are-never-settled

```aicd
target: 774fa9853, fixes b627e078c..774fa9853
```

This is a verifying round. It answers the four findings round 1 closed, reviews the fix diff `b627e078c..ca45f8fe0` as code, and reads the merge of the base `774fa9853` as a merge round. The issue was read with `gh issue view 139` and `gh issue view 139 --comments`. Its comment of 2026-12-19 narrows this work item to the removal a person starts from the repository's menu. Probes ran in a `git clone --no-local` of the branch at `774fa9853`, written `<clone>` below, with the worktree's two dependency directories and `apps/desktop/dist` copied in. No `agentory/parity.json` is declared.

Carried from round 1, not established again: where `settle.ts#readCommit`, `settle-removal.ts#declaredAt` and `settle-removal.ts#settleRecords` stand, and which git calls of `settleRecords` take a planned path. Each verdict below was reached at `774fa9853`. Round 1's `evidence: executed` lines for findings 1 and 2 were run again from its *Probes* rows: the probe's "glob" and "time" cases, written again in one probe file.

## Findings

### 1. One record whose object is corrupt now refuses the whole plan and makes the close's reader throw, where it kept that one directory with git's words

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/settle.ts:317-331`, `apps/desktop/src/daemon/settle.ts:289-295`, `apps/desktop/src/daemon/settle-removal.ts:79`, `apps/desktop/test/settle-removal.test.ts:136`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round2_probe.test.ts` in `<clone>/apps/desktop`, the case opening "corrupt"; executed `printf '%s\n%s\n' <truncated object> <whole object> | git cat-file --batch` in a scratch repository, git 2.54.0; read `apps/desktop/src/daemon/settle.ts:317-331`, `apps/desktop/src/daemon/daemon-release-close.ts:192-199`, `apps/desktop/src/daemon/daemon-release-close.ts:226`
regression: round-1#2
recurs: round-1#2
```

Why it matters: the unit is `settle.ts#readCommit`, and the read it does in one `git cat-file --batch` (`settle.ts:317-331`). The frame's A1 keeps a directory "whose record git cannot read" under "Keeps" with the reader's reason. *Scope* item 1 has the close's reader give what it gave. The fix of round-1#2 replaced one `git cat-file blob` for each record, where a failure kept that one directory unread, with one batch whose failure rejects the whole read. So the defect came from the batch's error path, which the close's `answer:` lists as dropped.

Git ends the whole batch at an object whose header it can read and whose bytes it cannot. The scratch repository held a loose object cut to half its bytes: `git cat-file --batch` printed that object's header line, then `fatal: unable to stream <id> to stdout`, and exited 128. It printed nothing for the whole object after it. The probe committed `1-r` with a decided record, `1-s` with an open question and `2-x` with no record, then cut `1-r/decisions.md`'s loose object to half. One `git cat-file blob` of that object failed, which is what the code before the fix ran. At `774fa9853`, `planSettle` rejected with `git cat-file --batch failed: fatal: unable to stream 01f46aec9478f847597306162dc145ba056bea88 to stdout`, and `readSettledAt` rejected with the same words. Before the fix, `1-r` stood under "Keeps" with git's words, `1-s` with its row, and `2-x` under "Removes".

What a person gets after the merge:

- The dialog shows git's words in place of the parts, and no directory can be settled until the store is repaired.
- The close of a release keeps `closeSays.failed` with those words (`daemon-release-close.ts:197-198`), where before it named the directory as unsettled with its reason.

The policy text this work adds says a directory is kept "where its record is a link or cannot be read" (`docs/architecture.md` *Records are committed to the repository*), and so does `changelog.md`. The code at the target refuses the plan for this kind of unreadable record. The fix makes the sentences true again, so it owes none of them a change.

Claimed in round-1#2's `answer:`: "git exits other than 0 there only where it cannot open the repository". The probe shows git exits 128 on a corrupt object of a repository it opened. The comments at `settle.ts:317` and `settle-removal.ts:79` say git prints `<object> missing` for "a corrupt one among them", which holds only for an object whose header git cannot read, the kind the case at `settle-removal.test.ts:136` writes. `declaredAt` refused the plan for a `routing.md` it could not read before the fix too, so only its comment is wrong.

The fix reads each object alone where the batch fails, so a corrupt record keeps its directory with git's words and the other records still read. A failed batch is rare, so the extra reads cost nothing on the usual path. They are awaited one at a time, so they neither block the daemon's thread nor start one process for each record at once. `gitAt` is `records-place.ts#git`, which `settle.ts` does not import yet.

```ts
// apps/desktop/src/daemon/settle.ts: the import.
import { git as gitAt, opensWithMarker, rootOf } from "./records-place";

// apps/desktop/src/daemon/settle.ts, in readCommit, in place of `settle.ts:317-347` (the comment, the batch, and the loop that fills `texts` and `why`). Precondition: none beyond the code's own.
  // One git prints every record, as "<object> <type> <size>\n<bytes>\n" for each object on its input in their order, and "<object> missing\n" for one the store lacks. Git ends the whole batch, exiting other than 0, at an object whose head it reads and whose bytes it cannot, as a truncated loose object does; each object is then read alone, so that record keeps its directory with git's words and every other one still reads.
  const objects = [...new Set(entries.flatMap(({ id }) => head.records.get(id) ?? []))];
  const printed =
    objects.length === 0
      ? Buffer.alloc(0)
      : await new Promise<Buffer | null>((resolve) => {
          const child = execFile("git", ["-C", folder, "cat-file", "--batch"], { encoding: "buffer", maxBuffer: BRANCH_OUTPUT_BYTES }, (error, stdout) => resolve(error ? null : stdout));
          // A git that exits before it read all of its input closes the pipe, and the write's error is its exit's to tell (`hotfix-prefix.ts#fileAtName`).
          child.stdin?.on("error", () => undefined);
          child.stdin?.end(`${objects.join("\n")}\n`);
        });
  /** Each object's text where git holds it as a file, and otherwise why it is no record. */
  const texts = new Map<string, string>();
  const why = new Map<string, string>();
  if (printed === null) {
    for (const object of objects) {
      const one = await gitAt(folder, ["cat-file", "blob", object]);
      const said = one.stderr.trim();
      if (one.code === 0) texts.set(object, one.stdout);
      else why.set(object, `git cannot read its object ${object}${said === "" ? "" : `: ${said}`}`);
    }
  } else {
    let at = 0;
    for (const object of objects) {
      const end = printed.indexOf(10, at);
      const [, type = "", size = ""] = printed.subarray(at, end).toString("utf8").split(" ");
      at = end + 1;
      if (!/^\d+$/u.test(size)) {
        why.set(object, `git cannot read its object ${object}`);
        continue;
      }
      if (type === "blob") texts.set(object, printed.subarray(at, at + Number(size)).toString("utf8"));
      else why.set(object, `git holds ${object} there as a ${type}, not a file`);
      at += Number(size) + 1;
    }
  }
```

```ts
// apps/desktop/src/daemon/settle-removal.ts:79, the comment, since a `routing.md` git cannot read refuses the plan as it did before the fix.
  // One git prints every file, as "<object> blob <size>\n<bytes>\n" for each object on its input in their order, and "<object> missing\n" for one the store lacks; each object is a file's, so git holds it as a blob. Git ends the whole batch at an object whose bytes it cannot read, as a truncated loose object, and the plan is then refused with git's words.
```

```ts
// apps/desktop/test/settle-removal.test.ts, under "the plan of a settle", beside the case at :136; `chmodSync` joins the file's import from "node:fs".
  it("keeps a directory whose record git holds and cannot read whole, with git's words, and reads every other record, in the plan and in the close's reader (A1, A3)", async () => {
    const { repo } = repository();
    // Words that do not repeat, so the object compresses to more than its head, and half of it still holds the head git reads first.
    const grounds = Array.from({ length: 400 }, (_, n) => `word${String((n * 7919) % 1009)}`).join(" ");
    write(repo, `${T}/1-r/decisions.md`, record(["decision: 1 scope", "decided: No push.", `grounds: ${grounds}`, "state: decided"]));
    write(repo, `${T}/1-s/decisions.md`, record(OPEN));
    commitAll(repo, "docs: the release's records");
    // The record's loose object is cut to half its bytes.
    const object = git(repo, "rev-parse", `HEAD:${T}/1-r/decisions.md`).trim();
    const file = join(repo, ".git", "objects", object.slice(0, 2), object.slice(2));
    const bytes = readFileSync(file);
    chmodSync(file, 0o644);
    writeFileSync(file, bytes.subarray(0, Math.floor(bytes.length / 2)));
    const why = expect.stringMatching(new RegExp(`^${T}/1-r/decisions\\.md cannot be read: git cannot read its object ${object}: `, "u")) as unknown as string;
    expect((await planSettle(repo)).keeps).toEqual([
      { directory: `${T}/1-r`, rows: [{ line: null, why }] },
      { directory: `${T}/1-s`, rows: [OPEN_ROW] },
    ]);
    expect((await readSettledAt(repo, "HEAD")).unsettled).toEqual([{ directory: `${T}/1-r`, why }]);
  });
```

The case is red at `774fa9853`: the probe's "corrupt" case shows `planSettle` and `readSettledAt` rejecting on the same input.

```aicd
verdict: fixed 706769801
answer: The round's fix was applied after reading it against A1 and the code: where `git cat-file --batch` exits other than 0, `settle.ts#readCommit` now reads each record's object alone through `records-place.ts#git` (imported as `gitAt`, no new unit), awaited one at a time, so a record git cannot read whole keeps its directory with git's words and every other record still reads; the batch's usual path is unchanged. The comments at `settle.ts`'s batch and at `settle-removal.ts#declaredAt`'s batch now say git prints `missing` for an object whose head it cannot read and ends the whole batch at one whose bytes it cannot, and `readCommit`'s docstring says the record is then read alone with git's words; `declaredAt` keeps refusing the plan there, as before round 1. The round's case stands in `settle-removal.test.ts`, "keeps a directory whose record git holds and cannot read whole"; it was red before the fix, `planSettle` rejecting with `git cat-file --batch failed: fatal: unable to stream 01f46aec9478f847597306162dc145ba056bea88 to stdout`, executed, and passes after it. Mutants of the fix, executed: the fallback taken out, the text of a record read alone dropped, and git's words dropped from the reason, each red on that case at `settle-removal.test.ts:175`; none survived. The stall holds: the 400-directory probe gave plans of 270, 262 and 273 ms with the longest gaps of a 5 ms timer at 73, 65 and 72 ms, executed beside other files. Paths into and out of `readCommit`, each with the case that holds it: a revision git cannot read throws (`settle.test.ts` "throws with what git said", `daemon-settle.test.ts`'s A13); a commit with no records root, a README that is no root's or a folder, reads no directory (`settle.test.ts` "reads every directory as the release's" and "reads the newest release tag reachable"); a `threads` that is a link reads as one unread entry (`settle.test.ts` "names a directory that is a link"); `released` false leaves out what the newest tag holds (`settle-removal.test.ts` A4, `settle.test.ts` H2); a file or a submodule under `threads/` is no directory (A1's `notes.md`, A5 "a file"); a directory that is a link, a `decisions.md` that is a link, no record, a record with rows and one with none (A1's `9-l`, `4-z`, `1-x`, `3-y`, `2-x`); a commit with no record object starts no batch (`settle.test.ts`'s fixture `unsettled`, routing files alone); in the batch, an object git holds as no file (A1's `5-z`) and one its store lacks (`settle-removal.test.ts` "keeps a directory whose record's object git cannot read"); where git ends the batch, a record read alone that reads (`1-s`) and one that does not (`1-r`), in the new case, which also reads the exit through both callers, `planSettle` and `readSettledAt`. The path where git ends the batch takes an open set of objects, and the rule it decides by is that each object is then read alone and decides only its own directory. The narrow set, `settle-removal`, `settle`, `daemon-settle` and `daemon-release-close`, passed at `706769801`, 57 cases with the probe, and the built-app run on the real path, `settle-dialog.test.ts`, passed there, 2 cases, executed.
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `settle-removal.ts:196` hands each planned directory to git as `:(literal)<path>`, and the five calls that take a planned path read that one list: `rm` at `:199`, `commit` at `:201`, `diff --cached` at `:204`, `reset` at `:208` and `checkout` at `:209`. `grep -n '"--"'` over `settle.ts`, `settle-removal.ts` and `daemon-settle.ts` lists every other pathspec of the removal's path. Each of those takes the records root's own constant path, and `settle.ts:146` belongs to the command's reader, which this work does not call. Round 1's probe, run again, removed `agentory/threads/1-a*` alone, and `1-ab/decisions.md` still stood (executed, *Probes*). The case at `settle-removal.test.ts`, "removes a directory whose name git would read as a pattern", holds it.

```aicd
confirms: round-1#3
```
What holds: the second built-app case at `settle-dialog.test.ts` now takes the commit's loose object out of git's store in place of renaming the folder. The records root still stands in the working tree, and the daemon's read of the records place every 3 s reads the working tree (`records-place.ts#rootOf`), so that read no longer closes the dialog. The case was read as `skills/code-review/when-a-case-acts.md` asks. Each of its presses follows an `app.until` on the dialog being open with "Settle" enabled and the plan's paths drawn. The refusal is awaited on the reading line's text. The `scrollWidth` read stands after the redraw it reads. So its next act or read stands on a state it waited for, and on no span of time. The break of the window's route of a refusal is the build's claim, and its replaced text is the seam (read).

```aicd
confirms: round-1#4
```
What holds: `#settle-parts .path` sets `white-space: normal` at `index.html:968`. An id with a class outranks the page's `.path` rule, so the page's `nowrap` no longer applies, and `overflow-wrap: anywhere` of `#settle-parts li > span` breaks the path. The case's `LONG` path holds 165 characters, which is wider than the dialog at its 720 px bound, and the case reads each path's `scrollWidth` against its `clientWidth`. The build's revert of the rule turning the case red is its claim, and the replaced text is the seam (read).

Round-1#2 takes no `confirms:` line, because finding 1 above is its regression. The defect round-1#2 named, the stall, holds as fixed: the round-1 probe's 400 directories gave plans of 263, 276 and 288 ms, with the longest gaps of a 5 ms timer at 85, 86 and 97 ms, against round 1's 5660 ms and 4397 ms (executed, *Probes*). The crafter flagged that the case "keeps a directory whose record's object git cannot read" was never shown red against the code before the fix. That case holds behaviour the replaced code had, a directory kept unread and the records after it read. The build's mutation claims of the batch's parsing are what show that it can fail, so the round raises no finding on it.

What matched: whether the change does what the issue asks, for the part the comment of 2026-12-19 gives this work item. It does, with finding 1 standing. The fix diff changes how the plan reads and how the commit names its paths. It does not change what the dialog shows or what the commit holds (read: the diff of `b627e078c..ca45f8fe0`).

What matched: whether what worked before still works, apart from finding 1. `readSettledAt` is awaited at both of its callers, `daemon-release-close.ts:226` and `daemon-release-close.ts:301`. `planSettle` awaits `readCommit` at `settle-removal.ts:151`. `git grep -n "readCommit\|readSettledAt" -- apps/desktop/src` lists no other caller (executed).

What matched: whether the tests protect the fix diff. The round listed these seams from the fix diff: `planSettle`'s `await readCommit`, the close's two `await readSettledAt`, the window's route of a plan's refusal, which the changed built-app case now reaches by another input, and the `#settle-parts .path` rule. The close blocks of round-1#2, #3 and #4 state a break of each, with its replaced text the seam and its tests running both sides of the seam, so the round did not run those breaks again. The batch's parsing is a unit the fix added, which the build's mutation claim covers. Finding 1 names the path that claim did not reach.

What matched: the merge `774fa9853`. `git show --ignore-submodules=none 774fa9853` prints no resolution. Its merged-in files are the status-line work of the base. They touch no file of this work's settle except `daemon-parts.ts`, where the base adds the member `statusLines` and this work adds `settle`, in separate hunks. `git diff ca45f8fe0 774fa9853 -- apps docs` holds no line about `readCommit`, `readSettledAt`, `settle-removal` or `cat-file` (executed). The merged `docs/architecture.md` changes *Reading usage limits* and its rows, and no sentence this work's rule changes write or read.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0` printed one line, `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`. The case stands. `VIEWS` is exported at the merge base too, and this work only adds the view `settle` to it. Its reader is `screenshots.ts:44` in its own file, and `screenshot-command.test.ts` holds the whole list of shots. The fix diff changes neither file.

One subject: `apps/desktop/src/renderer/index.html` It is still the window page's markup and style sheet. The fix range changes one line in place, the settle dialog's `.path` rule, and `scripts/file-sizes.mjs` lists the file as allowed past the bound.

One subject: `apps/desktop/src/renderer/renderer.ts` It is still the window page's root, the table of the daemon's answers and the wiring of each dialog. The 11 lines this work adds wire the settle dialog, and the fix range does not change the file.

One subject: `apps/desktop/test/screenshots-views.ts` It is still the screenshot run's table of views. The 4 lines this work adds join the `settle` view, and the fix range does not change the file.

The crafter's third note, that `trail/phases/phase-2.md:7` still names the folder-gone path of A13, stands in a phase record's account of the build, which no later step acts on. The changed case's title and its file's head comment say what the case now does.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite stays `unverified`. The round ran only its probe file, and no run of the round reached the other test files. That includes `unsaved-edit-kept.test.ts`, which round 1 left with the broad run. | `apps/desktop/test/` | the orchestrator, through its broad run |
| Whether `git rev-parse --verify <id>^{commit}` says `fatal: Needed a single revision` for a commit missing from the store on the git of GitHub's runners, as it does on this Mac. The changed built-app case at `settle-dialog.test.ts` waits for those words. | `apps/desktop/test/settle-dialog.test.ts` | the orchestrator, at the pull request's checks |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.11.0`, at `<root>` | exit 0. It named `apps/desktop/src/renderer/index.html` (2012 lines, 1984 at the merge base), `apps/desktop/src/renderer/renderer.ts` (920, 909) and `apps/desktop/test/screenshots-views.ts` (918, 914). |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0`, at `<root>` | exit 0. It printed `unreached export apps/desktop/test/screenshots.ts:12 VIEWS` alone. |
| In a scratch repository: one file of 20000 random letters and one short file committed, the first one's loose object cut to half its bytes, then `printf '%s\n%s\n' <the cut object> <the short file's object> \| git cat-file --batch`, git 2.54.0 | exit 128. Stdout held the cut object's header line, `<id> blob 20000`, and nothing for the short file. Stderr held `fatal: unable to stream <id> to stdout` (finding 1). |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round2_probe.test.ts`, in `<clone>/apps/desktop`, case "corrupt": `1-r` with a decided record of 980 bytes as an object, `1-s` with an open question, `2-x` with no record, `1-r`'s loose object cut to half | exit 0, 3 passed. `git cat-file blob <id>` alone failed. `planSettle` rejected with `git cat-file --batch failed: fatal: unable to stream 01f46aec9478f847597306162dc145ba056bea88 to stdout`, and `readSettledAt` rejected with the same words (finding 1). |
| The same run, case "glob", round 1's probe written again from its row | The plan printed `removes` `["agentory/threads/1-a*"]` and `keeps` `["agentory/threads/1-ab"]`. The settle's commit held `D agentory/threads/1-a*/frame/design.md` alone, and `1-ab/decisions.md` still stood (round-1#1). |
| The same run, case "time", round 1's probe written again from its row: 400 committed directories, each with a decided `decisions.md` and a `routing.md`, three plans timed against a 5 ms `setInterval` | It printed `{"tookMs":263,"longestStallMs":85}`, `{"tookMs":276,"longestStallMs":86}` and `{"tookMs":288,"longestStallMs":97}`, with 400 removes each, while other test files ran on the machine. |
