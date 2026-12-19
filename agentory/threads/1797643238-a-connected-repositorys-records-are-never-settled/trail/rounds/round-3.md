# Review round 3: 1797643238-a-connected-repositorys-records-are-never-settled

```aicd
target: 408980fcd, fixes ab6be0815..408980fcd
```

This is a verifying round. It answers the one finding round 2 closed, and reviews the fix diff `ab6be0815..408980fcd` as code. The range holds no merge, and `origin/release/v0.11.0` still stands at the merge base `953fa82c2`, so no merge round was owed. The issue was read with `gh issue view 139 --comments`. Its comment of 2026-12-19 narrows this work item to the removal a person starts from the repository's menu. Probes and breaks ran in a `git clone --no-local` of the branch at `408980fcd`, written `<clone>` below, with the worktree's two `node_modules` directories and `apps/desktop/dist` copied in. No `agentory/parity.json` is declared.

Carried from rounds 1 and 2, not established again: where `settle.ts#readCommit`, `settle-removal.ts#declaredAt` and `settle-removal.ts#planSettle` stand, and that `readCommit`'s callers are `planSettle` and `readSettledAt`, whose callers are `daemon-release-close.ts:226` and `daemon-release-close.ts:301`. That list was checked again with `git grep -n "readCommit\|readSettledAt("` over `apps/desktop/src`, which printed no other caller. Each verdict below was reached at `408980fcd`. Round 2's `evidence: executed` line for its finding 1 was run again as the probe's "missing" case, which cuts one record's loose object to half as round 2's "corrupt" case did.

## Findings

### 1. Where git ends the batch, one record that git reads but whose text passes 16 MiB, or one read whose start fails, refuses the whole plan and the close again

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/settle.ts:332-339`, `apps/desktop/src/daemon/settle.ts:37`, `apps/desktop/src/daemon/records-place.ts:443-450`, `apps/desktop/test/settle-removal.test.ts:161`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round3_probe.test.ts` in `<clone>/apps/desktop`, the case opening "big"; read `apps/desktop/src/daemon/records-place.ts:443-450`, `apps/desktop/src/daemon/settle.ts:322-353`
regression: round-2#1
recurs: round-2#1
```

Why it matters: the unit is `settle.ts#readCommit`, which round-2#1 also named, and the defect stands in the fallback that commit `706769801` added to it (`settle.ts:332-339`). Frame A1 keeps a directory "whose record git cannot read" under "Keeps" with the reader's reason, and removes a directory whose record holds no open row. *Scope* item 1 has the close's reader give what it gave. The fix of round-2#1 reads each object alone where the batch fails, and the close's `answer:` states the rule it decides by: "each object is then read alone and decides only its own directory". The fallback reads each object through `records-place.ts#git`. That function resolves only where git ran and exited. It rejects where Node gives an error code that is no number (`records-place.ts:446`), which happens when git's output passes its `maxBuffer` of 16 MiB or when git cannot be started. Nothing in the fallback catches that rejection, so one object decides the whole plan again.

The probe committed `1-b` with a decided record of more than 17 MiB, `1-r` with a decided record and `1-s` with an open question. With the store whole, the batch read all three: the plan removed `1-b` and `1-r` and kept `1-s`. Then it cut `1-r`'s loose object to half its bytes. Both `planSettle` and `readSettledAt` rejected with `RangeError [ERR_CHILD_PROCESS_STDIO_MAXBUFFER]: stdout maxBuffer length exceeded`, the message Node gives when output is too large. The batch takes up to `BRANCH_OUTPUT_BYTES`, 256 MiB, so only the fallback fails on that record.

What a person gets after the merge, in a store that holds a cut object and a record past 16 MiB:

- The dialog shows Node's sentence in place of the parts. Nothing can be settled until the store is repaired, and the sentence names neither object.
- The close of a release keeps that sentence as its failure, where it should name the unreadable directory as unsettled with its reason.

The same holds for any start of git that fails inside the fallback, such as a process limit reached under load. That cause was read in `records-place.ts:446`, and no probe produced it. The input the probe used is rare: a record past 16 MiB beside an object git cannot read whole. So the severity is `should`, and the defect fails closed, because nothing is removed.

The close's list of paths into and out of the unit lacks this path, which is a rejection out of the fallback, and no case holds it. The other paths it lists hold. The new case is red where the fallback is never entered (*Probes*, break A). The probe's "missing" case shows the fallback keeping a directory whose object the store lacks, beside the cut one, with git's words for each.

This finding is the third of one chain: round-1#2, then round-2#1, which carries `recurs: round-1#2`, then this one, all in `settle.ts#readCommit`. `CLAUDE.md` *Review* gives the orchestrator what follows from that.

The fix reads each object alone with the batch's own buffer, and turns any failure of that read into the object's reason, so each object decides only its own directory. It replaces the call to `records-place.ts#git`. The replaced call handles four inputs. An exit of 0 gives the text, decoded as UTF-8, and the fix keeps that. An exit other than 0 with words on stderr gives the reason with git's words, and the fix keeps that. An exit other than 0 with no words gives the reason without words, and the fix keeps that. A rejection, from output past 16 MiB or from a start that failed, threw out of `readCommit`; the fix turns it into the reason, with Node's message where git said nothing. Each read is still awaited one at a time. Precondition: none beyond the code's own.

```ts
// apps/desktop/src/daemon/settle.ts:37, the import, since the fallback no longer calls `records-place.ts#git`.
import { opensWithMarker, rootOf } from "./records-place";

// apps/desktop/src/daemon/settle.ts:332-339, in place of the fallback's loop.
  if (printed === null) {
    for (const object of objects) {
      // Read with the batch's own buffer, so a record the batch would read is read here too; any failure of the read, git's exit or a start that failed, is this object's reason alone.
      const one = await new Promise<{ text: string } | { said: string }>((resolve) => {
        execFile("git", ["-C", folder, "cat-file", "blob", object], { encoding: "buffer", maxBuffer: BRANCH_OUTPUT_BYTES }, (error, stdout, stderr) =>
          resolve(error ? { said: stderr.toString("utf8").trim() || error.message } : { text: stdout.toString("utf8") }),
        );
      });
      if ("text" in one) texts.set(object, one.text);
      else why.set(object, `git cannot read its object ${object}${one.said === "" ? "" : `: ${one.said}`}`);
    }
  } else {
```

The docstring of `readCommit` (`settle.ts:284-297`) and the comment at `settle.ts:318` already say each record is then read alone and decides only its own directory, so the fix makes them true and owes them no change. The case below joins the one at `settle-removal.test.ts:161`. It was not run against the code at the target. The probe's "big" case holds the same input and shows the rejection.

```ts
// apps/desktop/test/settle-removal.test.ts, under "the plan of a settle", beside the case at :161.
  it("reads a record past 16 MiB alone where git ends the batch, and keeps only the directory whose record git cannot read whole (A1, A3)", async () => {
    const { repo } = repository();
    // Words that do not repeat, so the object compresses to more than its head, and half of it still holds the head git reads first.
    const grounds = Array.from({ length: 400 }, (_, n) => `word${String((n * 7919) % 1009)}`).join(" ");
    write(repo, `${T}/1-b/decisions.md`, record(["decision: 1 scope", "decided: No push.", `grounds: ${"g".repeat(17 * 1024 * 1024)}`, "state: decided"]));
    write(repo, `${T}/1-r/decisions.md`, record(["decision: 1 scope", "decided: No push.", `grounds: ${grounds}`, "state: decided"]));
    commitAll(repo, "docs: the release's records");
    const object = git(repo, "rev-parse", `HEAD:${T}/1-r/decisions.md`).trim();
    const file = join(repo, ".git", "objects", object.slice(0, 2), object.slice(2));
    const bytes = readFileSync(file);
    chmodSync(file, 0o644);
    writeFileSync(file, bytes.subarray(0, Math.floor(bytes.length / 2)));
    const why = expect.stringMatching(new RegExp(`^${T}/1-r/decisions\\.md cannot be read: git cannot read its object ${object}: `, "u")) as unknown as string;
    const plan = await planSettle(repo);
    expect([plan.removes, plan.keeps]).toEqual([[`${T}/1-b`], [{ directory: `${T}/1-r`, rows: [{ line: null, why }] }]]);
    expect((await readSettledAt(repo, "HEAD")).unsettled).toEqual([
      { directory: `${T}/1-b`, why: null },
      { directory: `${T}/1-r`, why },
    ]);
  });
```

```aicd
verdict: deferred #1605
answer: The finding is the third of its chain, round-1#2 → round-2#1 → round-3#1, so under `CLAUDE.md` *Review* the orchestrator files the open `should` as a follow-up issue in this repository and closes it deferred. #1605 holds the finding, the round's probe, its ready fix and its *Done when*. The plan fails closed meanwhile: nothing is removed where the read rejects.
```

## Confirmations

Round-2#1 takes no `confirms:` line, because finding 1 above is its regression. The defect round-2#1 named holds as fixed. A record whose loose object is cut keeps its directory with git's words, and every other record still reads, in `planSettle` and in `readSettledAt`. The probe's "missing" case showed that, and so does the case at `settle-removal.test.ts:161`. In the same run, a record whose object the store lacks, read alone, kept its directory with git's words (executed, *Probes*). The stall the crafter measured, 65 to 73 ms over 400 directories, stands on the batch's usual path, which the fix diff does not change. The round read that claim and did not run it again.

What matched: whether the change does what the issue asks, for the part the comment of 2026-12-19 gives this work item. It does, with finding 1 standing. The fix diff changes only what the plan and the close's reader do where git ends the batch. It does not change what the dialog shows or what the commit holds (read: `git diff ab6be0815 408980fcd -- apps`).

What matched: whether what worked before still works. The batch's usual path is the round-2 target's loop, moved unchanged into the `else` arm (`settle.ts:340-353`). The batch's promise now resolves `null` on any error and never rejects, so the one new path into the fallback is a failed batch. `settle-removal.ts#declaredAt` changes only its comment. That comment now says that git ends the batch at an object whose bytes it cannot read, and that the plan is then refused with git's words. The reject at `settle-removal.ts:86` does that, as it did at the round-2 target (read).

What matched: whether the tests protect the fix diff. The round listed these seams from the fix diff. The first is the fallback's entry, the batch's error becoming `null` at `settle.ts:324`. The second is the fallback's call into `records-place.ts#git`, a file the diff does not change. The third is the fallback's exit through `texts` and `why` into the loop that builds each directory. The callers `planSettle` and `readSettledAt` were not changed. The entry was broken in `<clone>` (break A), and the new case failed: `1-r` went from "Keeps" to the removed directories. The crafter's close states mutants of the exit, the text dropped and git's words dropped, each red on that case. Their replaced text is the seam, and the round did not run them again. The break of the call into `records-place.ts#git` is finding 1: its rejection reaches no case.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0` printed one line, `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`. The case stands. `VIEWS` is exported at the merge base too, and this work only adds the view `settle` to it. Its reader is `screenshots.ts:44` in its own file, and `screenshot-command.test.ts` holds the whole list of shots. The fix diff changes neither file. The new case at `settle-removal.test.ts:161` is not among the lines. It covers a path its group did not cover: the case at `:136` covers an object the store lacks, which git answers with `missing` and does not end the batch.

One subject: `apps/desktop/src/renderer/index.html` It is still the window page's markup and its style sheet: the 28 lines this work adds are the settle dialog's element and its rules, the fix diff does not change the file, and `scripts/file-sizes.mjs` lists it as allowed past the bound.

One subject: `apps/desktop/src/renderer/renderer.ts` It is still the window page's root, the table of the daemon's answers and the wiring of each dialog: the lines this work adds are the settle dialog's import, its redraw, its three answers and its start, and the fix diff does not change the file.

One subject: `apps/desktop/test/screenshots-views.ts` It is still the screenshot run's table of views: the 4 lines this work adds join the `settle` view, which stands in `screenshots-settle.ts`, and the fix diff does not change the file.

The `gaps.md` diff rewords its one row of `## Not verified`, `- nothing`, in place, and no row leaves it. The row's account of round 2's fix pass, a built-app run at `706769801`, gives no later step a wrong act.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite stays `unverified`. The round ran its probe file and `settle-removal.test.ts` with `settle.test.ts` against break A, and no other test file. | `apps/desktop/test/` | the orchestrator, through its broad run |
| Round 2's row stands unanswered at this target: whether `git rev-parse --verify <id>^{commit}` says `fatal: Needed a single revision` on the git of GitHub's runners, which the second built-app case at `settle-dialog.test.ts` waits for. The fix diff does not touch that case. | `apps/desktop/test/settle-dialog.test.ts` | the orchestrator, at the pull request's checks |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.11.0`, at `<root>` | exit 0. It named `apps/desktop/src/renderer/index.html` (2012 lines, 1984 at the merge base), `apps/desktop/src/renderer/renderer.ts` (920, 909) and `apps/desktop/test/screenshots-views.ts` (918, 914). |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0`, at `<root>` | exit 0. It printed `unreached export apps/desktop/test/screenshots.ts:12 VIEWS` alone. |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round3_probe.test.ts`, in `<clone>/apps/desktop`, case "big": `1-b` with a decided record of more than 17 MiB, `1-r` with a decided record, and `1-s` with an open question, committed; one plan with the store whole, then `1-r`'s loose object cut to half and the plan and the close's reader asked | exit 0, 2 passed. With the store whole, the plan removed `1-b` and `1-r` and kept `1-s`. After the cut, `planSettle` and `readSettledAt` each rejected with `RangeError [ERR_CHILD_PROCESS_STDIO_MAXBUFFER]: stdout maxBuffer length exceeded` (finding 1). |
| The same run, case "missing": `1-m` whose record's loose object was removed, `1-r` whose loose object was cut to half, `1-s` with an open question, and `2-x` holding no record | The plan removed `2-x`. It kept `1-m` with `git cannot read its object ae96d784028decfe4116c2f9f30cb438bbc9fc39: fatal: git cat-file ae96d784028decfe4116c2f9f30cb438bbc9fc39: bad file`, `1-r` with `git cannot read its object 01f46aec9478f847597306162dc145ba056bea88: fatal: unable to stream 01f46aec9478f847597306162dc145ba056bea88 to stdout`, and `1-s` with its open question at line 3 (round-2#1). |
| Break A: in `<clone>`, `settle.ts:324` resolves with `stdout` on an error too, so the fallback is never entered; then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-removal.test.ts test/settle.test.ts`; the break was restored after the run | exit 1, 1 failed and 34 passed. The case "keeps a directory whose record git holds and cannot read whole" failed: the plan kept `1-s` alone, and `1-r` was missing from "Keeps". |
