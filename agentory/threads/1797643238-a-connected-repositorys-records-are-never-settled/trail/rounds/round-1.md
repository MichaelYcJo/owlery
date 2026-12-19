# Review round 1: 1797643238-a-connected-repositorys-records-are-never-settled

```aicd
target: ec780f656 against origin/release/v0.11.0
```

This is the first round of the work item, so no fact was carried from an earlier round: every verdict below was reached at `ec780f656`. The issue was read with `gh issue view 139 --comments`. Its comment of 2026-12-19 narrows this work item to the issue's first part, a removal a person starts from the repository's menu. The rows of `gaps.md`, the rule changes and the carried reversals stay open on the issue, so the round does not count them as missing here. Probes and breaks ran in a `git clone --no-local` of the branch, written `<clone>` below, with the worktree's two dependency directories copied in. No `agentory/parity.json` is declared.

## Findings

### 1. A removed directory whose name git reads as a pattern takes a kept directory with it into the settle's commit

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/settle-removal.ts:174`, `apps/desktop/src/daemon/settle-removal.ts:176`, `apps/desktop/src/daemon/settle-removal.ts:179`, `apps/desktop/src/daemon/settle-removal.ts:183-184`, `apps/desktop/test/settle-removal.test.ts`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_settle_probe.test.ts` in `<clone>/apps/desktop`, the case opening "glob"; read `apps/desktop/src/daemon/worktree-archive.ts:533-534`, `apps/desktop/src/daemon/hand-save.ts:257`
```

Why it matters: `settleRecords` hands each directory of the plan to git as a pathspec: `git rm -r`, `git commit --`, `git diff --cached`, `git reset` and `git checkout` (`settle-removal.ts:174-184`). Git reads `*`, `?` and `[` in a pathspec as a pattern. The probe committed a directory `agentory/threads/1-a*` with no record, and a directory `agentory/threads/1-ab` whose `decisions.md` holds an open question. The plan read them right: `removes` was `["agentory/threads/1-a*"]` and `keeps` named `agentory/threads/1-ab`. The settle's commit then deleted `1-ab/decisions.md` and `1-ab/frame/design.md` as well, and `1-ab` no longer stood in the working tree. So the dialog tells the person a directory stays, and the commit removes it, open row and all. The issue's own case is a connected repository, whose directory names Owlery did not choose. The daemon already guards this class elsewhere: `worktree-archive.ts:533` says "so `app/[id]/page.tsx` adds no `app/i/page.tsx`" and passes `--literal-pathspecs`, and `hand-save.ts:257` commits `:(literal)${path}`. The list of git calls that take a plan path was made by reading every `git(` and `bounded(` call of `settle-removal.ts`: the five above. The `ls-tree` and `status` calls take the records root's own constant path and need no change. No case of `settle-removal.test.ts` holds a directory name with a pattern character.

```ts
// apps/desktop/src/daemon/settle-removal.ts, in settleRecords: each path is the path itself and no pattern, as hand-save.ts commits one.
  const paths = [first, ...rest];
  const literal = paths.map((path) => `:(literal)${path}`);
  const bounded = commitRunner(bounds);
  try {
    const removal = await git(folder, ["rm", "-r", "--quiet", "--", ...literal]);
    if (removal.code !== 0) throw new Error(removal.stderr.trim() || "git rm failed");
    const committed = await bounded(folder, ["commit", "-m", SETTLE_SUBJECT, "-m", SETTLE_TRAILER, "--", ...literal]);
    if (committed.ended !== null) {
      // A commit ended in a hook that runs after it was made: the index then holds each path as the new commit does.
      if ((await git(folder, ["diff", "--cached", "--quiet", "--", ...literal])).code !== 0) throw new Error(committed.ended);
    } else if (committed.code !== 0) throw new Error(committed.said || "git commit failed");
  } catch (error) {
    // The plan found each path in the checkout as the commit holds it, so the commit's is what is put back.
    await git(folder, ["reset", "--quiet", "--", ...literal]).catch(() => undefined);
    await git(folder, ["checkout", plan.commit, "--", ...literal]).catch(() => undefined);
    throw error;
  }
```

```ts
// apps/desktop/test/settle-removal.test.ts, under "the settle's commit": the case the fix owes.
  it("removes a directory whose name git would read as a pattern, and no directory the pattern would match", async () => {
    const { repo } = repository();
    write(repo, `${T}/1-a*/frame/design.md`, "# Design\n");
    write(repo, `${T}/1-ab/decisions.md`, record(OPEN));
    const commit = commitAll(repo, "docs: the release's records");
    const plan = await planSettle(repo);
    expect([plan.removes, plan.keeps.map(({ directory }) => directory)]).toEqual([[`${T}/1-a*`], [`${T}/1-ab`]]);
    await settleRecords(repo, plan.stamp);
    expect(git(repo, "diff", "--name-status", commit, "HEAD")).toBe(`D\t${T}/1-a*/frame/design.md\n`);
    expect(existsSync(join(repo, `${T}/1-ab/decisions.md`))).toBe(true);
  });
```

```aicd
verdict: fixed 156fd3c4e
answer: `settleRecords` now hands each planned directory to git as `:(literal)<path>`, as `hand-save.ts` commits a file, so the five git calls that take a plan path (`rm`, `commit`, `diff --cached`, `reset`, `checkout`) read each as itself and no pattern; the `status` and `ls-tree` calls take the records root's constant `agentory/threads` and stay as they were. The round's case stands in `apps/desktop/test/settle-removal.test.ts`, "removes a directory whose name git would read as a pattern", with `--no-renames` on its diff and the status read clean after the commit; it was red against the code before the fix on its diff line (`settle-removal.test.ts:277`, the commit also deleting `1-ab/decisions.md`), executed, and green after it, executed in the run of the narrow set at `137d6ebd6`. The rule the fix decides by is that a planned path is a path and no pattern, so the case holds one pattern character, `*`, for the open set.
```

### 2. The plan of a repository that was never settled holds the daemon's event loop for seconds

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/settle.ts:317`, `apps/desktop/src/daemon/settle.ts:80`, `apps/desktop/src/daemon/settle-removal.ts:78-82`, `apps/desktop/src/daemon/settle-removal.ts:127`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_settle_probe.test.ts` in `<clone>/apps/desktop`, the case opening "time"; executed `grep -rln "execFileSync" apps/desktop/src/daemon/`; read `apps/desktop/src/daemon/settle.ts:292-331`
```

Why it matters: `planSettle` calls `settle.ts#readCommit` with `released` true (`settle-removal.ts:127`), so it reads the `decisions.md` of every directory the commit holds, those of every earlier release among them. Each read is its own `git cat-file blob`, run through `execFileSync` (`settle.ts:80`, `settle.ts:317`), which holds the daemon's one thread until git exits. Before this work, only the close of a release used that reader, and it reads only the directories since the newest tag. The issue's case is a connected repository whose records were never settled, so the plan reads every directory the repository ever made. The probe committed 400 directories, each with a `decisions.md` and a `routing.md`, and timed one `planSettle` against a 5 ms timer: the plan took 5.7 s, and the timer saw one gap of 4.4 s. The machine was running other test files at the same time, so the number is an upper reading and not a measurement of an idle Mac. During that gap the daemon relays no pane's output and answers no other window. The plan runs at each opening of the dialog, again after each commit's answer, and again inside `settleRecords`. `declaredAt` (`settle-removal.ts:78-82`) also starts one `git cat-file` for each `routing.md`, all at once, which is 400 processes for the same repository. `grep -rln "execFileSync" apps/desktop/src/daemon/` names `settle.ts`, `machine.ts` and `worktree-repository.ts` alone, so blocking git calls are not the daemon's usual path.

The fix reads every blob the plan needs, each record and each `routing.md`, through one `git cat-file --batch` process that the daemon awaits. One way: make the removal's reading asynchronous and keep `readCommit`'s rule. Either give `readCommit` an asynchronous twin that `planSettle` awaits, or make `readCommit` asynchronous and await it at its two callers in `daemon-release-close.ts:226` and `daemon-release-close.ts:301`. The helper below reads the blobs; `headOf`, `newestTag` and `entryAt` stay as they are, since each is one git call for the whole commit.

```ts
// apps/desktop/src/daemon/settle.ts: every blob named, through one git process, without holding the daemon's thread.
import { spawn } from "node:child_process";

/** The text of each blob named, by its object id, read by one `git cat-file --batch`. Throws with git's words where git fails; an object git cannot read as a blob is left out, and its reader then reads the record as unread. */
export function blobsOf(folder: string, objects: readonly string[]): Promise<Map<string, string>> {
  return new Promise((resolve, reject) => {
    const child = spawn("git", ["-C", folder, "cat-file", "--batch"], { stdio: ["pipe", "pipe", "pipe"] });
    const chunks: Buffer[] = [];
    let said = "";
    child.stdout.on("data", (chunk: Buffer) => chunks.push(chunk));
    child.stderr.on("data", (chunk: Buffer) => (said += chunk.toString("utf8")));
    child.on("error", reject);
    child.on("close", (code) => {
      if (code !== 0) return reject(new Error(`git cat-file --batch failed${said.trim() === "" ? "" : `: ${said.trim()}`}`));
      const out = Buffer.concat(chunks);
      const texts = new Map<string, string>();
      let at = 0;
      for (const object of objects) {
        const end = out.indexOf(10, at);
        const head = out.subarray(at, end).toString("utf8").split(" ");
        at = end + 1;
        if (head[1] !== "blob") continue; // "<object> missing", or a submodule's commit id, which is no blob
        const size = Number(head[2]);
        texts.set(object, out.subarray(at, at + size).toString("utf8"));
        at += size + 1;
      }
      resolve(texts);
    });
    child.stdin.end(objects.map((object) => `${object}\n`).join(""));
  });
}
```

A case for the fix holds what the daemon shows: in `apps/desktop/test/daemon-settle.test.ts`, a repository with some hundreds of directories, where a second request sent while the plan is read is answered before the plan.

```aicd
verdict: fixed 137d6ebd6
answer: `settle.ts#readCommit` is now asynchronous and reads every record the commit holds through one `git cat-file --batch` it awaits, and `settle-removal.ts#declaredAt` reads every `routing.md` the same way; both reads are written into the bodies of those two functions, so no unit outside the frame was added and the round's `blobsOf` was not built. `readSettledAt` awaits `readCommit`, and `daemon-release-close.ts` awaits `readSettledAt` at its two callers. Measured with the round's probe, 400 directories with a `decisions.md` and a `routing.md`, three plans timed against a 5 ms timer, beside six other test files: before the fix the plan took 5349, 5616 and 6621 ms and the longest stall was 3952, 4499 and 5664 ms; after it the plan took 257, 218 and 290 ms and the longest stall was 82, 70 and 95 ms, executed. The stall left comes from the fixed set of blocking calls `headOf`, `newestTag` and `entryAt` make (rev-parse, describe, ls-tree, the README's blob), one each per plan whatever the count of directories, which the round's sketch kept. No daemon case of a second request was written: the plan awaits git twice before `readCommit` starts, so whether such a request is answered first against the code before the fix turns on when it lands, and the measurement stands for the case. What the replaced lines handled, each kept: a record that reads, with its rows (the A1 case's `3-y`); one with no row (A1's `2-x`); a directory with no record (A1's `1-x`); a record git holds as no file, a submodule's commit (A1's `5-z`, whose reason now reads `... cannot be read: git holds <id> there as a commit, not a file` in place of git's `git cat-file blob <id> failed: ...`); a record whose object git cannot read (the new case "keeps a directory whose record's object git cannot read", green before the fix while it asserted only that the reason names the object, then tightened to the new sentence); a `routing.md` that declares the checkout's branch or another (A1's `6-w`, `7-w`, `8-o`); a `routing.md` whose object git cannot read, which still refuses the plan naming the object (the same new case, a corrupt object, which git's batch reports as `missing`). Dropped: the old `catch` around the reader, since `readDecisionRecord` throws on no text; and a git that fails the whole batch now throws `git cat-file --batch failed: <git's words>` where the old read kept each directory unread, a path no case reaches, since git exits other than 0 there only where it cannot open the repository, which the calls before it read first. Mutants, executed: 7 of `settle.ts` (the missing object's skip, the blob's type, the step past an object, no record, the rows, both reasons) all red, 5 of `settle-removal.ts` (the missing object's skip, the text kept, the step past an object, the throw, the seam `await readCommit`) all red, and 2 of `daemon-release-close.ts` (each `await readSettledAt`) red on `daemon-release-close.test.ts:230`; none survived. The narrow set, `settle-removal`, `settle`, `daemon-settle`, `daemon-release-close`, `release-close`, `release-close-github` and `settle-dialog`, passed at `137d6ebd6`, 98 cases, executed.
location: `apps/desktop/src/daemon/daemon-release-close.ts`, `apps/desktop/test/settle.test.ts`, `apps/desktop/test/settle-removal.test.ts`
```

### 3. The built-app case's read of a plan the daemon could not read races the daemon's read of the records place, which closes the dialog

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/settle-dialog.test.ts:138-147`
evidence: read `apps/desktop/test/settle-dialog.test.ts:138-147`, `apps/desktop/src/daemon/daemon-reads.ts:160-169`, `apps/desktop/src/daemon/daemon-reads.ts:220`, `apps/desktop/src/daemon/daemon-repositories.ts:327-336`, `apps/desktop/src/daemon/records-place.ts:209-211`, `apps/desktop/src/renderer/renderer.ts:379`, `apps/desktop/src/renderer/settle.ts:40-45`, `apps/desktop/src/renderer/settle.ts:82-85`
```

Why it matters: the second case renames the repository's folder away (`settle-dialog.test.ts:141`), presses "Settle", and waits for the dialog's reading line to say that the folder is gone (`settle-dialog.test.ts:144`). The daemon reads each repository's records place every 3 s while a window is connected (`daemon-reads.ts:162`, `daemon-reads.ts:220`). A folder that is gone reads as no records root (`records-place.ts:210`), which `daemon-repositories.ts:336` counts as a change, so the daemon sends the lists again. The window's `drawLists` then calls `showSettle` (`renderer.ts:379`), which closes the dialog of a repository with no records root (`renderer/settle.ts:42-44`). A plan's refusal that arrives after that close is let go (`renderer/settle.ts:85`), so the reading line never says it. The case's wait then runs to its bound and fails. That happens on each run where the 3 s read lands between the rename and the refusal's arrival. The span is short on an idle machine and longer under the load of `test:app`, where several built-app files run at once. The cause is the case's input: its last step shows that the same read closes the dialog on purpose. The folder's loss is held at the daemon layer already (`daemon-settle.test.ts`, the case of A13), and the view's words for a refusal at the logic layer (`view-settle.test.ts`). What the built-app case adds is the window's routing of a plan's refusal to the dialog (`renderer.ts`, the `error` handler), and any refusal that leaves the records place standing shows that.

```ts
// apps/desktop/test/settle-dialog.test.ts, in place of the rename: git cannot read the commit the checkout stands at, and the records place still stands in the working tree, so the daemon's read every 3 s keeps the dialog open.
    const moved = git(made.repo, "rev-parse", "HEAD").trim();
    const object = join(made.repo, ".git", "objects", moved.slice(0, 2), moved.slice(2));
    const kept = readFileSync(object);
    rmSync(object);
    try {
      await app.click("#settle-submit");
      await app.until(`document.getElementById("settle-reading").textContent === ${JSON.stringify(`git rev-parse --verify ${moved}^{commit} failed: fatal: Needed a single revision`)}`, "the plan's refusal in place of the parts");
      expect(await value<unknown[]>(`[document.getElementById("settle-parts").hidden, document.getElementById("settle-commit").hidden, document.getElementById("settle-submit").disabled]`)).toEqual([true, true, true]);
    } finally {
      writeFileSync(object, kept, { mode: 0o444 });
    }
```

The precondition is that `moved` is a loose object, which it is in a repository the case just committed to and never packed. `renameSync` then leaves the file's imports. The case's title, and the file's head comment, which name the folder that is gone, take the refusal of a commit git cannot read in its place.

```aicd
verdict: fixed 6bbde49f2
answer: The second built-app case now takes the commit's loose object out of git's store, as the round proposed, in place of renaming the repository's folder, so the records root still stands in the working tree and the daemon's read of the records place every 3 s leaves the dialog open; the case's title, its comment and the file's head comment say so, and `renameSync` left the imports. The fix changes the case's input, not a race of the code, so no window is held open. The step can fail: with the window's route of a plan's refusal to the dialog taken out of `renderer.ts`'s `error` handler, the case was red at `settle-dialog.test.ts:150`, "the window never showed the plan's refusal in place of the parts", executed by `agentic mutate`; it passed at `137d6ebd6`, executed. The sentence of `trail/phases/phase-2.md:7` that names "a plan the daemon could not read because the repository's folder is gone (A13)" stays as it reads; at HEAD the case's A13 step is a commit git cannot read, and the folder's loss stays held by `daemon-settle.test.ts`'s case of A13.
```

### 4. A directory's path in the dialog is cut with an ellipsis where it is wider than the dialog

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/index.html:967-968`
evidence: read `apps/desktop/src/renderer/index.html:240`, `apps/desktop/src/renderer/index.html:245`, `apps/desktop/src/renderer/index.html:262`, `apps/desktop/src/renderer/index.html:960-971`, `apps/desktop/src/renderer/settle.ts:29`; executed `git log --all --format= --name-only -- agentory/threads | awk -F/ 'NF>=3 {print $1"/"$2"/"$3}' | sort -u | awk '{print length($0)}' | sort -n | tail -3`
```

Why it matters: each directory of "Removes" and "Keeps" is a `span.path` (`renderer/settle.ts:29`). The page's rule for `.path` (`index.html:245`) sets `white-space: nowrap`, `overflow: hidden` and `text-overflow: ellipsis`. The dialog's own rules (`index.html:967-968`) set the span's display, its `overflow-wrap`, its face and its colour, and nothing that undoes `nowrap`. So a path wider than the dialog shows its start and an ellipsis, and the person cannot read whole which directory the commit deletes. The dialog's comment (`index.html:960`) says the directories are "all read whole". The page already undoes the rule where a path is read whole: `.not-copied .path { white-space: normal; overflow-wrap: anywhere; }` (`index.html:262`). The dialog is at most 720 px wide, and the path is in `--size-caption`. This repository's own history holds directory paths of 128, 129 and 136 characters, which the command above printed. The dialog of the records place has the same pattern (`index.html:955-957`); it stands outside this diff and the round did not judge it.

```css
      #settle-parts .path { font-family: var(--font-fact); color: var(--ink); white-space: normal; }
```

```aicd
verdict: fixed 6bbde49f2
answer: `#settle-parts .path` now sets `white-space: normal`, the round's rule, so the page's `nowrap` no longer cuts a path, and the span's `overflow-wrap: anywhere` breaks a path wider than the dialog. The second built-app case now moves the checkout to a directory whose path is wider than the dialog (`LONG`, 168 characters) and reads each path's `scrollWidth` against its `clientWidth`; with the rule reverted it was red at `settle-dialog.test.ts:142`, `[true, false, true]`, executed by `agentic mutate`, and it passed at `137d6ebd6`, executed. The screenshot run at `137d6ebd6` exited 0; its settle shots draw the dialog as the committed ones do, since the view's paths are short, and differ only in the scene behind it (a commit's short id and an age), so no shot was committed. The records dialog's like rule was left, as the round's scope says.
location: `apps/desktop/test/settle-dialog.test.ts`
```

## Confirmations

What matched: whether the change does what the issue asks. It does for the part the issue's comment of 2026-12-19 gives this work item, with findings 1 and 2 standing. The menu's entry opens a dialog that names each directory the commit removes, and each it keeps with its rows. "Settle" makes one commit on the main checkout's branch with the repository's hooks, and nothing is pushed. The round read `settle-removal.ts`, `daemon-settle.ts`, `renderer/settle.ts`, `view/settle.ts` and the handler wiring, and the probe's first case ran a plan and a commit end to end.

What matched: whether what worked before still works. `settle.ts#readSettledAt` now reads through `readCommit` with `released` false. The round broke that seam, leaving `released` true at `settle.ts:338` in `<clone>`. Five cases of `test/settle.test.ts` and the case of A4 in `test/settle-removal.test.ts` failed, so the close's reader is held as it was (executed, *Probes*).

What matched: whether the tests protect the change. The round listed these seams from the diff: the removal's reading of every directory, `settle-removal.ts:127` calling `readCommit`; the daemon's queue of main-checkout changes, `daemon-settle.ts:55`; and the close's reader. It broke each in `<clone>`, and each break was red: A4 against the first, and the cases of A9 and of the daemon's close against the second (executed, *Probes*). The breaks of the window's handlers, the menu's press and the handler table are the build's claims in `trail/phases/phase-1.md` and `trail/phases/phase-2.md`. Each claim names a command whose replaced text is the seam and whose tests run both sides of it, so the round did not run those breaks again.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0` printed one line, `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`. The case stands. `VIEWS` is exported at the merge base too, and this diff only adds the view `settle` to it. Its one reader is `screenshots.ts:44` in its own file, through `shots`, and the whole list and count of `shots` are held by `screenshot-command.test.ts`. The export keyword is no case and is not this change's.

What matched: the one line `agentory/config.json` changes adds `apps/desktop/test/screenshots-settle.ts` to the `screenshots` entry of `Check inputs`, as *Scope* item 7 asks. The file draws the view `settle`, so a change to it changes what the screenshot run draws. No other key changes.

What matched: `apps/desktop/test/screenshot-command.test.ts` names `night-watch-dark-settle.png` and `night-watch-light-settle.png` after the files of `release`, which is where `settle` stands in `VIEWS`. Its count moves from 528 to 534, which is one view in three themes and two appearances.

One subject: `apps/desktop/src/renderer/renderer.ts` It is still the window page's root, the table of the daemon's answers and the wiring of each dialog, and the 11 lines this work adds are the settle dialog's import, its redraw, its three answers and its start, with the dialog itself in `renderer/settle.ts`.

One subject: `apps/desktop/src/renderer/index.html` It is still the window page's markup and its style sheet, and the 28 lines this work adds are the settle dialog's element and its rules; `scripts/file-sizes.mjs` lists the file as allowed past the bound.

One subject: `apps/desktop/test/screenshots-views.ts` It is still the screenshot run's table of views, and the 4 lines this work adds join the `settle` view, which stands in `screenshots-settle.ts`.

## Nits

| What differs | Location |
|---|---|
| *Scope* item 6 gives one built-app case, and `apps/desktop/test/settle-dialog.test.ts` holds two. The second holds the window's routing of a refused commit, of a refused plan, and of the lists' redraw, which only the window shows, so the extra case changes no behaviour the frame states. | `agentory/threads/1797643238-a-connected-repositorys-records-are-never-settled/frame/design.md` *Scope* |
| The `add` of `docs/design.md` *Components and their states* writes a row of two cells into a table of seven columns. The build wrote the `to` and then five cells of `—`, as the shared workflows dialog's row stands. The `to` stands in the file as written. | `agentory/threads/1797643238-a-connected-repositorys-records-are-never-settled/frame/design.md` *Rule changes* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether `unsaved-edit-kept.test.ts`, which failed under `test:app` beside other files in both of phase 2's runs and passed alone at HEAD and at the phase's start, fails because of this change. No run of the round reached it, and the suite stays `unverified`. | `agentory/threads/1797643238-a-connected-repositorys-records-are-never-settled/trail/phases/phase-2.md:93` | the orchestrator, through its broad run |
| How the dialog's lines meet the window when issue #76 adds a ledger item to the same repository menu. #76 is not merged into the base. | `apps/desktop/src/renderer/view/menus.ts` | the orchestrator, at the merge of whichever item lands second |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.11.0`, at `<root>` | exit 0. It named `apps/desktop/src/renderer/index.html` (2012 lines, 1984 at the merge base), `apps/desktop/src/renderer/renderer.ts` (920, 909) and `apps/desktop/test/screenshots-views.ts` (918, 914). |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0`, at `<root>` | exit 0. It printed `unreached export apps/desktop/test/screenshots.ts:12 VIEWS` alone. |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_settle_probe.test.ts`, in `<clone>/apps/desktop`, with a probe file that committed `agentory/threads/1-a*` with no record and `agentory/threads/1-ab` with an open question, then ran `planSettle` and `settleRecords` | exit 0. The plan printed `{"removes":["agentory/threads/1-a*"],"keeps":["agentory/threads/1-ab"],"blocked":null}`. `git show --name-status` of the commit printed the deletion of `1-a*/frame/design.md`, `1-ab/decisions.md` and `1-ab/frame/design.md`, and `1-ab/decisions.md` no longer stood (finding 1). |
| The same run, second case: 400 committed directories, each with a decided `decisions.md` and a `routing.md`, one `planSettle` timed against a 5 ms `setInterval` | It printed `{"removes":400,"tookMs":5660,"longestStallMs":4397}`. The run took 7.6 s with seven files at once, after 203 s of waiting for the machine's slots (finding 2). |
| Break A: in `<clone>`, `settle.ts:338` reads `readCommit(folder, revision)`, so the close's reader reads every directory; then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle.test.ts test/settle-removal.test.ts` | exit 1. Five cases of `settle.test.ts` under "a release's branch read as settled at a commit" failed, those opening "names each directory of the release", "reads the commit's objects", "lets a directory a settle keeps stand", "names a directory that is a link" and "reads the newest release tag reachable", and so did the case of A4 in `settle-removal.test.ts`. The edit was restored. |
| Breaks B and C, one run: in `<clone>`, `settle-removal.ts:127` reads `readCommit(folder, atHead.stdout.trim(), false)`, and `daemon-settle.ts:55` reads `void settle();`; then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-removal.test.ts test/daemon-settle.test.ts`. No fixture of `daemon-settle.test.ts` holds a tag, so break B reaches only `settle-removal.test.ts`. | exit 1, 3 failed and 9 passed. Break B failed the case of A4. Break C failed the A9 case "makes the second of two presses of one plan" and the case "ends the commit where the daemon closes". Both edits were restored, and `git -C <clone> status --porcelain` then listed the probe file alone. |
