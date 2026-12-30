# Review round 5: 1798557994-a-stop-ends-the-daemon-while-git-hangs

```aicd
target: 61adbd1a9, fixes 4ea2aed69..b8f41e11b
```

The round answers round 4's one finding and reads the last look of a settle's commit, `6c2a4ecea` and `b8f41e11b`, with the frame's rows folded at `765ce953d`. The base `c0d620d06` is merged in. `<run>` is `node scripts/test-in-electron.mjs` in `apps/desktop` of a clone at the target. `<electron>` is the installed Electron, run as Node, and `<probe>` the round's folder of probes, which holds the settle bundled from three sources: `base.js` from the merge base of round 4, `target.js` from this target, and `mended.js` from the target with finding 1's repair.

Carried from the rounds before and not read again: phase 3's readers, the close of a release, and what the daemon's close waits for.

## Findings

### 1. A settle that git refuses, since a file was edited after the plan was read, writes the commit's text over the edit

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/settle-removal.ts:271`
evidence: executed `RUN=<source> WHAT=edit <electron> <probe>/<source>.js` for each of the three sources
```

Why it matters: the unit is `settleRecords`. The new look compares the commit and the branch, so a file that was edited and not committed passes it. `git rm` then refuses that file, as it should, and removes nothing. The `catch` below takes the refusal for a removal that was half done. It runs `git checkout <commit> -- <paths>` over every path of the plan, and the person's text is gone. Unlike a removed commit, it stands nowhere in git. The comment there says why it is thought safe, that the plan found each path as the commit holds it, and that is the reading this work now says can be old.

The person, or an agent in a pane of the main checkout, meets it where a file of a directory the settle removes is saved between the plan's last git, which reads the status, and `git rm`. That is a fraction of a second, to which the new look adds its two gits. The dialog then says that the file "has local modifications", though it no longer has any. The merge base does the same, so no fix of this work brought it in.

Run with an edit right after the plan's `git status`: at the merge base and at the target the settle was refused, and the edited line was gone. With the repair it was refused, and the line stood.

The repair puts back only the files that are gone:

```diff
--- a/apps/desktop/src/daemon/settle-removal.ts
+++ b/apps/desktop/src/daemon/settle-removal.ts
   } catch (error) {
-    // The plan found each path in the checkout as the commit holds it, so the commit's is what is put back.
+    // The plan found each path in the checkout as the commit holds it, so the commit's is what is put back where the file is gone. One that stands is the person's, who can write it once the plan was read.
     await git(folder, ["reset", "--quiet", "--", ...paths]).catch(() => undefined);
-    await git(folder, ["checkout", plan.commit, "--", ...paths]).catch(() => undefined);
+    const gone = await git(folder, ["ls-files", "--deleted", "-z", "--", ...paths]).then(({ stdout }) => stdout.split("\0").filter((path) => path !== ""), () => []);
+    if (gone.length > 0) await git(folder, ["checkout", plan.commit, "--", ...gone.map((path) => `:(literal)${path}`)]).catch(() => undefined);
     throw error;
--- a/apps/desktop/test/settle-removal.test.ts
+++ b/apps/desktop/test/settle-removal.test.ts
+  it("keeps what the person writes into a directory it removes after its plan was read, where git then refuses the removal (#2156)", async () => {
+    const { base, repo } = repository();
+    const file = join(repo, `${T}/1-x/routing.md`);
+    write(repo, `${T}/1-x/routing.md`, "# Routing\n");
+    const commit = commitAll(repo, "docs: the release's records");
+    const { stamp } = await planSettle(repo);
+    const done = join(base, "done");
+    gitThat(cleanups, base, `[ ! -e '${done}' ] && case " $* " in *" status "*) true ;; *) false ;; esac`, `echo > '${done}'\necho 'a line of the person' >> '${file}'\nexit 0`);
+    await expect(settleRecords(repo, stamp)).rejects.toThrow("local modifications");
+    expect([head(repo), readFileSync(file, "utf8")]).toEqual([commit, "# Routing\na line of the person\n"]);
+  });
```

The case passed with the repair, and the edit was lost in the probe without it.

```aicd
verdict: fixed 641691a9f
answer: The `catch` of `settleRecords` takes the paths back into the index, as before, then asks `git ls-files --deleted` which of them are gone and writes those alone. The writer is `git checkout-index` with the names on its input, where the record's repair has `git checkout <commit>` with a pathspec for each: it writes over no file that stands, also one written between the two gits, and thousands of names meet no limit of a command's length. What it replaced, the commit's text over every path, handled three things. A file `git rm` removed before the commit failed or was ended is put back (`settle-removal.test.ts` "puts each removed file back in the index and the working tree"): `git ls-files` names it since the `reset` before it put it into the index again, and where git was ended between the disk and the index, the index held it all along. Where that `reset` itself fails, such a file is not put back; the checkout before needed the same lock of the index. A file the person deleted in that moment is put back too, since nothing tells it from one git removed, and its text is the commit's, so nothing is lost. An edit is the third, and stays now. The case "keeps what the person wrote after its plan was read" holds the edit and the deleted file in one directory. With the commit's text written over every path it failed for the lost line, and with nothing put back for the deleted file. Cases that drive another program: `apps/desktop/test/settle-removal.test.ts` "keeps what the person wrote after its plan was read": what the person does stands in the plan's last git, before it ends; the reads stand on the refusal, awaited in the line before
```

### 2. A new case of the second thread fails where a timer comes a millisecond early

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/stop-limit.test.ts:219`
evidence: executed `<run> test/held-stop.test.ts test/stop-limit.test.ts test/settle-removal.test.ts` and `<electron> <probe>/early.js`
```

Why it matters: the case "reads and ends nothing before its own time" sets the thread's time to 200 ms and holds that the first reading came after 200 ms or more. Node's timers count whole milliseconds and can come up to about one and a half early against `performance.now()`. The case failed in this round's one run with 199.75. The probe took the same measure 60 times, and 18 were under 200, the least 198.56. So the case can turn the broad run or a pull request's checks red for no fault. The daemon loses nothing by it: 11 seconds that come a millisecond early change nothing.

Without the wait the case is there for, the first reading comes at about 20 ms, so a bound of 150 still tells the two apart:

```diff
--- a/apps/desktop/test/stop-limit.test.ts
+++ b/apps/desktop/test/stop-limit.test.ts
-    expect(readMs).toBeGreaterThanOrEqual(200);
+    // A timer can come a millisecond early, and without the wait the reading comes at about 20 ms.
+    expect(readMs).toBeGreaterThan(150);
```

The two other new measures of the file, at 226 and 233, hold as they are: `endHeld` reads the clock again there and goes on only once the time has passed.

```aicd
verdict: fixed f49d65e21
answer: The bound is 150, as the record has it. With the wait taken out the case failed with a first reading at 21 ms. The other bounds on time in the file were read against the code: the two of the latest time and of a first thread that runs, and the one of a deletion's 300 ms, each stand on a loop that reads the clock again and goes on only once the time has passed, so none can come early. Cases that drive another program: `none in` `apps/desktop/test/stop-limit.test.ts`: notes, readings and ends the case gives itself
```

## Confirmations

```aicd
confirms: round-4#1
```
What holds: `endHeld` leaves the process to a first thread that runs no longer than to `HELD_TIMES.latestMs` (`apps/desktop/src/daemon/held-stop.ts:116`), so a git that never ends no longer keeps both threads waiting. The close's table was read against the loop. The process is left alone where the time is before 11 seconds, or where the first thread runs and the latest time has not come. In every other state the second thread ends it, at once or, with a held thread and a git that deletes, 3 seconds after that git was last seen and at the latest at the latest time. Those are all the states the loop has, and each has the case the table names. The line in the log is true of both waits, and more exact than round 4's words.

What matched: the end at the latest time while the first thread stores what became of a removal. Read. A git that deletes has ended by its own limit and SIGKILL about 10 minutes and 2 seconds after it started, so one that ran when the stop came leaves about 26 seconds before the latest time, and its act has 2. Only a second deletion, which starts more than about 24 seconds into the stop as the act of a first, or a git that no signal ends for that long, can end within the last 2 seconds. That person loses the stored result of the one removal, and perhaps a branch that stays, and the next daemon goes on from what stands. A second deletion that still runs then is not cut: `apps/desktop/src/daemon/daemon-children.ts#endChildren` sends a git that deletes no signal. A longer latest time would move this edge and not remove it.

What matched: whether the shape of `endHeld` is right after three records on it. It is. The first two findings were each the lack of one of two questions: whether the first thread runs, and whether the latest time has come. The loop now asks both in one place, `runs`, and nothing in it depends any more on which wait of the first thread it is. No other state is left for a further condition.

What matched: the settle's last look. A commit on the branch, an amended one and a switch at the same commit are refused with "The checkout changed since the plan was read. Read the plan again.", with nothing removed. The dialog reads the plan again by itself then (`apps/desktop/src/renderer/settle.ts#takeSettled`), and the press is there once it is read. A new branch, a tag and a new file beside the records refuse nothing, and the settle commits (run). A look that hangs or fails throws before the first write. An edit that is not committed is finding 1.

What matched: the folded rows. H1 (d), H3, S23, S25 and the refusal in *Scope* item 5 of `frame/design.md` are true of the code. The changelog's new sentence holds, its last one on the moment that is still not seen included.

What matched: whether the tests protect the change. Read: the first thread's note alone, the latest time alone and the line's two reasons each have a case that fails without them, and of the two rows of the settle's new case one holds the commit and the other the branch. In this round's run the comparison of the branch taken out turned the second of those rows red, "switches the branch".

One subject: `apps/desktop/test/daemon-release-close.test.ts` and `apps/desktop/test/settle.test.ts`, which `node scripts/file-sizes-notice.mjs --grew origin/release/next` still names, stand as round 4 judged them, and no fix touched them.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints the one line round 4 judged, for `apps/desktop/test/daemon-files-starts.test.ts:126`, which stands.

Cases that drive another program:

- `apps/desktop/test/held-stop.test.ts` "is ended at the latest time where the git it waits for never ends": the read of the log stands on the process's end, awaited in the line before
- `apps/desktop/test/settle-removal.test.ts` "is refused, with nothing removed, where the person": what the person does stands in the plan's last git, before it ends; the reads stand on the refusal, awaited in the line before
- none in `apps/desktop/test/stop-limit.test.ts`: notes, readings and ends the case gives itself

## Nits

| What differs | Location |
|---|---|
| *Scope* item 5 gives as the reason for the last look that the thread is free between the reads. A commit of the person's was lost the same way while the reads held the thread, since the person's git runs beside the daemon (round 4's probe at the base) | `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/frame/design.md:15` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite | `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/gaps.md` | the orchestrator, by the broad gate |

## Probes

| Command | Result |
|---|---|
| `RUN=<source> WHAT=question <electron> <probe>/<source>.js`, a commit that adds an open question after the plan's `git status` | `at the base:` committed, the directory removed. `at the target:` refused, the directory kept |
| the same with `WHAT=edit`, a line written into the file and not committed | `at the base:` and `at the target:` refused, and the line gone. With the repair: refused, and the line kept |
| the same with `WHAT=elsewhere`, a new branch, a tag and a new file | `at the base:` and `at the target:` committed |
| `<run> test/held-stop.test.ts test/stop-limit.test.ts test/settle-removal.test.ts`, with finding 1's repair and its case, and with the comparison of the branch taken out | 2 failed, 66 passed: the row of the branch, by the break, and finding 2's case, which neither change reaches. Finding 1's case passed |
