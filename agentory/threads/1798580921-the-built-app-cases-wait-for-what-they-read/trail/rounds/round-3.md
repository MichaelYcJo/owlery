# Review round 3: 1798580921-the-built-app-cases-wait-for-what-they-read

```aicd
target: c282a8ce5 against release/next
```

This round reads the second pull request of the work item: phases 2 and 3, which finish #2067, #2093, #2094, #2137 and #1219. Rounds 1 and 2 read the first one. No finding of theirs is open.

## Findings

### 1. The case of the kept findings' place fails where the daemon's first lists come after the helper holds the rows back

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/test/reading-place.ts:31`, `apps/desktop/test/kept-findings-view.test.ts:91`
evidence: executed `node scripts/test-in-electron.mjs test/kept-findings-view.test.ts test/test_tmp_kept_fixed.test.ts test/test_tmp_wt_case.test.ts test/heavy-decision-view.test.ts -t "are counted, listed|is brought into sight as|ends a wait|not yet at"` with the daemon's `ready` 2 s late, the probe "late lists" of `## Probes`; read `apps/desktop/src/daemon/daemon-clients.ts:343`, `apps/desktop/src/renderer/renderer.ts:455`, `apps/desktop/src/renderer/refresh.ts:68`
```

Why it matters: this is #2137's own case, and it fails again for the machine and not for the app. The round met it by chance, in a run beside three other built-app files: `the view shows the rows already that were to come in above the reader's place`. No break of that run touches the rows.

`holdRows` takes the workflow out of the daemon's `inbox` alone. The daemon's first lists come as `ready`, and that message holds each work item's workflow where the branch was read in time: the daemon waits up to 500 ms for that read before it sends `ready` (`daemon-clients.ts#greet`). `BuiltApp.start` returns once the page has loaded and does not wait for `ready`. `kept-findings-view.test.ts` calls `holdRows` right after the start. Where `ready` comes after that, two things go wrong at once. The refresh of `holdRows` does nothing, since the window drops a press before its `ready`, and `ready` then puts the two rows into the page. No later list takes them out before `letRowsIn` looks. `heavy-decision-view.test.ts` waits for the inbox's lines first, so it does not meet this.

The helper holds the rows back from both messages:

```ts
// apps/desktop/test/reading-place.ts, in `holdRows`
      const message = JSON.parse(text);
      // The first lists come as `ready`, which can arrive after this where the case asks right after the app's start.
      if (message.type !== "inbox" && message.type !== "ready") return text;
```

```aicd
verdict: fixed 0d6e56def
answer: `holdRows` leaves the rows out of `ready` as well as `inbox`. With the daemon's `ready` 2 s late, "are counted, listed, copied and marked" of `apps/desktop/test/kept-findings-view.test.ts` passes, and fails with the old condition put back: "the view shows the rows already that were to come in above the reader's place". The delay lies in the daemon, so no case kept in the tree opens that moment. The class is each helper and case that replaces what the page reads or sends, and each that presses the sidebar's refresh, which the window drops before its `ready`. Its built-app files that can meet a late `ready` ran in one run with that delay, and only `apps/desktop/test/unsaved-edit-kept.test.ts` failed, in four cases. The first of them waits for the daemon to end after a press of "Restart Daemon…", and the app signals a daemon only where its `ready` comes within the 1 s of `apps/desktop/src/main/daemon-client.ts#answers`, so the delay itself broke that press, and the three after it stood on what it left; with a delay of 0.8 s that file passes. That second run failed in one case, "opens the finding's file at the finding's lines at the release" of `apps/desktop/test/held-answers.test.ts`, whose press of a finding's place on the inspection sheet brought no Changes tab. The case passed 14 times of 14 alone under the same delay, so the delay is not shown to be its cause. The app drops such a press while the sheet reads its records anew, `apps/desktop/src/renderer/sheet.ts#openPlace`, which a probe that held that answer back showed; it is a defect of the app, handed back and not changed here. No helper of the class but `holdRows` needed a change. Commit 37b592ebe corrects a sentence of the helper's comment. Cases that drive another program: `apps/desktop/test/reading-place.ts` "holdRows": the refresh pressed at line 40 stands on the window's lists, which come as `ready` or as `inbox`, both without the rows from line 35 on, and is shown answered by `pressRefresh`'s wait for the button at rest, `apps/desktop/test/refresh-press.ts:31`. A press before `ready` sends nothing, and that `ready` then brings the lists without the rows.
```

### 2. A failure says that the daemon ended "under the case" where an earlier case of the file ended it on purpose

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/daemon-ends.ts:14`, `apps/desktop/test/built-app-failures.test.ts:48`, `apps/desktop/test/built-app-failures.test.ts:53`, `agentory/threads/1798580921-the-built-app-cases-wait-for-what-they-read/frame/design.md:66`
evidence: executed `git grep -n -F "ended under the case" -- apps docs agentory/threads/1798580921-the-built-app-cases-wait-for-what-they-read`; read `apps/desktop/test/daemon-ends.ts:27`, `apps/desktop/test/built-app.ts:568`, `apps/desktop/test/unsaved-edit-kept.test.ts:685`
```

Why it matters: the clause counts from the start of the app, and a file's cases share one app. `unsaved-edit-kept.test.ts:685` restarts the daemon on purpose. Every later wait or press of that file's app that fails, whatever the cause, then ends with "; the daemon ended under the case: owlery daemon N stopped at …: signal SIGTERM". That was the asked-for stop of a case that passed. The reader is told of an end under the case they look at, which did not happen, and looks for the fault there. `machine-dialog.test.ts` has the daemon replaced on purpose too, in its last group. The clause on the page beside it says what it counts from ("since the app's start or the case's last reload through `reload`"), and this one does not. Phase 2's record knows the case and leaves the reader the time in the line, which the reader can compare with nothing in the message.

H2 of the frame gives these words, so the orchestrator rewrites H2 with them. H2 also says less than the build does, and rightly so by phase 2's record: the clause stands as well where no other daemon has started yet, and it gives the ended daemon's own line where it wrote one. The command prints each statement of the words but two: *Scope* item 3 and S3 of `frame/design.md` say the same in other words and stay true enough to stand.

```ts
/** What the clause of a failure opens with, before the line that says how the daemon ended. It counts from the app's start, so in a file whose cases share one app the end can be one an earlier case asked for. */
export const DAEMON_ENDED = "; a daemon of the app has ended since the app's start: ";
```

In `built-app-failures.test.ts:48` and `:53` the two patterns take `; a daemon of the app has ended since the app's start: ` in place of `; the daemon ended under the case: `. The row H2 of `frame/design.md`:

```markdown
| H2 | The message of a failed wait or call of the harness holds, after the clause on the page and where a daemon of the app's run folder has ended since the app's start, `; a daemon of the app has ended since the app's start: ` and how the last of them ended: its own line of the log where it stopped, otherwise the line of the daemon that started after it, or, where neither stands yet, its process and that no line tells | A person or an agent who reads a failed run, and the kept failure records |
```

```aicd
verdict: fixed aadabb793
answer: The clause opens "; a daemon of the app has ended since the app's start: ", and its comment says that the end can be one an earlier case of the file asked for. The two patterns of `apps/desktop/test/built-app-failures.test.ts` take the words, and the old kind of words put back turns them red. The finding's search still prints two lines of `frame/design.md`, its *Scope* item 3 and its row H2, which are the orchestrator's to correct. Phase 2's record says that "Under the case" counts from the app's start, which was true of its commit and stands as that phase's account; HEAD holds the new words. Cases that drive another program: `apps/desktop/test/built-app-failures.test.ts` "says nothing of the daemon while the daemon the app started runs": the read of the clause at line 50 stands on the end of the killed daemon, shown reached by `untilGone` at line 49; the reads after it stand on the next daemon, shown reached by the waits at lines 51 and 52; none in `apps/desktop/test/daemon-ends.ts`: it holds the clause's words and reads files.
```

### 3. The poll of the ready worktree still throws at two sentences git gives for the same moment, and a list that always fails ends without git's words

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/worktrees-listed.ts:13`, `apps/desktop/test/worktrees-listed.ts:16`, `apps/desktop/test/worktrees-listed.ts:1`, `apps/desktop/test/menu-dialogs.test.ts:107`, `apps/desktop/test/menu-dialogs.test.ts:234`, `apps/desktop/test/menu-dialogs.test.ts:238`, `apps/desktop/test/menu-dialogs.test.ts:249`, `apps/desktop/test/menu-dialogs.test.ts:253`, `apps/desktop/test/menu-dialogs.test.ts:283`, `apps/desktop/test/menu-dialogs.test.ts:288`, `apps/desktop/test/worktrees-listed.test.ts:15`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round3.test.ts`, the probe "a list that always fails", and the probes of an entry's files, of `## Probes`
```

Why it matters, first the sentences. `MEANWHILE` takes two, and git gives two more for a list that met the daemon's git:

- `fatal: failed to read '.git/worktrees/<name>/locked': No such file or directory`. The lock's file went between git's look and its read. The app's ready worktrees are locked, and the daemon removes them and unlocks them (`src/daemon/ready-worktree.ts:353`). Another branch's builder met it once in 15,955 lists beside a locked worktree added and removed. The round's probe, whose loop writes and removes that file alone, met it in 15 lists of 1,500.
- `fatal: failed to read .git/worktrees/<name>/commondir: No such file or directory`. The same moment for the file the module names already, as the entry goes: 7 lists of 1,500 where that file alone was written and removed.

A poll that meets either throws, and its case fails for its reading and not for the app, which is what the module was written to end. `gitdir` and `HEAD`, coming and going the same way, failed no list. The list of sentences is from these probes under git 2.54 and is a sample.

Then the list that always fails. An entry whose `commondir` stays empty, as a `git worktree add` that was killed leaves it, makes every list fail with the second of the two sentences. The daemon's own reads of that repository fail with it, which is the app's fault to name. At the base the poll threw git's sentence at its first reading. Now each reading is taken as "not yet", and the case ends after 30 s with `timed out after 30000 ms waiting for the ready worktree listed; the last value read was undefined`. Nothing in the message says that git failed. The sentence stands on the run's error stream alone, which the kept failure does not hold. Any failure outside the listed sentences is thrown at once with git's words, as it should be.

The six polls ask for one of two states, so one wait takes their place and keeps the last thing git said:

```ts
// apps/desktop/test/worktrees-listed.ts
import { until } from "./waits";

/** The words of git for a list that met another git's change of `.git/worktrees`: the folder gone with its last entry, an entry's `commondir` gone or not written yet, and its `locked` gone. An empty file that git reads gives no error of the system's, which macOS names `Undefined error: 0` and Linux `Success`. */
const MEANWHILE = [
  /^fatal: Invalid path '.*\/\.git\/worktrees': No such file or directory$/mu,
  /^fatal: failed to read .*\.git\/worktrees\/[^/]+\/commondir: (?:Undefined error: 0|Success|No such file or directory)$/mu,
  /^fatal: failed to read '.*\.git\/worktrees\/[^/]+\/locked': No such file or directory$/mu,
];

/** What `git worktree list --porcelain` prints for the repository, or nothing where the list met another git's change of it, so a poll reads again; `met` is handed git's words then. Any other failure is thrown. */
export function worktreesListed(repo: string, list = (): string => git(repo, "worktree", "list", "--porcelain"), met: (words: string) => void = () => undefined): string | undefined {
  try {
    return list();
  } catch (error) {
    if (!(error instanceof Error) || !MEANWHILE.some((words) => words.test(error.message))) throw error;
    met(error.message);
    return undefined;
  }
}

/** Waits until what git lists of the repository's worktrees holds `words`, or no longer holds them where `stands` is false. A wait that runs out names what git listed or said last, so a list that never comes is told by git's words. */
export async function untilWorktreesHold(repo: string, words: string, stands: boolean, what: string, ms?: number): Promise<void> {
  let last = "";
  await until(
    () => {
      const listed = worktreesListed(repo, undefined, (said) => (last = said));
      if (listed === undefined) return undefined;
      last = listed;
      return listed.includes(words) === stands ? true : undefined;
    },
    what,
    { read: () => last, ...(ms === undefined ? {} : { ms }) },
  );
}
```

```ts
// apps/desktop/test/menu-dialogs.test.ts, in place of `readyListed` and its six polls
/** Waits until git lists the ready worktree of the repository of `second`, or lists it no more. */
const untilReady = (stands: boolean, what: string): Promise<void> => untilWorktreesHold(second.repo, "locked owlery ready worktree", stands, what);
```

The head of the module says that a list fails "once for the folder" and "once for an entry's `commondir`". It then names the lock as well:

```ts
// read, so the list can fail for the moment of the reading alone: for the
// folder, which goes with the last linked worktree, for an entry's
// `commondir`, which `git worktree add` makes empty before it writes it and
// which goes with the entry, and for its `locked`, which goes as the worktree
// is unlocked or removed.
```

```ts
// apps/desktop/test/worktrees-listed.test.ts
it.each(["fatal: failed to read .git/worktrees/beside/commondir: No such file or directory", "fatal: failed to read '.git/worktrees/beside/locked': No such file or directory"])("gives nothing where a file of an entry went during the list, as git words it: %s", (words) => {
  const list = (): string => {
    throw new Error(`Command failed: git worktree list --porcelain\n${words}\n`);
  };
  expect(worktreesListed("/r/project", list)).toBeUndefined();
});

it("ends a wait whose every list fails with git's words", async () => {
  made = temporaryRepository();
  git(made.repo, "worktree", "add", "--quiet", "--detach", join(made.root, "beside"));
  writeFileSync(join(made.repo, ".git", "worktrees", "beside", "commondir"), "");
  await expect(untilWorktreesHold(made.repo, "beside", true, "the worktree listed", 200)).rejects.toThrow(/waiting for the worktree listed; the last value read was .*failed to read .*commondir/u);
});
```

```aicd
verdict: fixed b92011ea5
answer: `worktreesListed` keeps its name and what it returns, and takes git's two further sentences, for an entry's `commondir` and its `locked` that went during the list. `untilWorktreesHold` waits on it and ends with what git listed or said last, and the six polls of `apps/desktop/test/menu-dialogs.test.ts` go through it. The header says that the sentences are a sample and that an entry a killed `git worktree add` left fails every list. Each new part has a case that is red with the part taken out: each sentence, the hand-over of git's words, the wait's reading of the list, and what the wait compares. Cases that drive another program: `apps/desktop/test/menu-dialogs.test.ts` "keeps a worktree ready from a repository's settings": the reads of git's list at lines 234, 238, 249 and 253 stand on the daemon's git having added or removed the worktree, shown reached by the wait each of them is, `apps/desktop/test/worktrees-listed.ts#untilWorktreesHold`; `apps/desktop/test/menu-dialogs.test.ts` "sets a setup of the person's own and turns keeping on in one Save": the reads at lines 283 and 288 stand on the same, shown reached by the same wait; none in `apps/desktop/test/worktrees-listed.test.ts`: each case runs git to its end before it reads.
```

### 4. The hook that puts the app at rest can still be cut at its own limit

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/test/built-app.ts:859`, `apps/desktop/test/built-app.ts:837`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round3.test.ts`, the probe "the hook's time" of `## Probes`
```

Why it matters: *Scope* item 4 gives the hook a limit computed from its presses, and `docs/testing.md` asks a limit to stand past the sum of the bounds it encloses, so that the inner bound names its step. The hook's limit is 55 s and what it encloses is more. The first press may take 30 s, and the ones after it may take what is left of the 50 s. A press past that is still sent with a bound of 0 ms and still waits up to 2 s for what it closes. With a page that takes a key just inside its bound, four open things took 55.3 s and eleven took 66.1 s. Vitest then ends the hook with its own message, which names neither the press nor what stands open, and which is what the limit was to end. It needs a page that hangs twice, so it is rare. The comment "The bound of all the presses together" is false until the loop holds it.

With the loop below, no press starts past the bound, so the hook ends within 50 s, one last wait of 2 s and its reads, and says what stands open:

```ts
    for (let press = 0; open.length > 0 && press < REST_PRESSES && Date.now() < by; press += 1) {
```

```aicd
verdict: fixed 95d0d2e66
answer: The loop starts no press once its time has passed, so the hook ends inside its limit and names what still stands open. The record's change is taken as it stands, with the two comments beside it, one of them set in its lines by commit 37b592ebe, which also names the new case in the opening comment of its file. "ends inside its own limit over a page that takes each key just inside its bound" of `apps/desktop/test/built-app.test.ts` shows it on a clock the case moves, with four things open and with eleven, and both rows are red without the condition. Cases that drive another program: none in `apps/desktop/test/built-app.test.ts`: the new case drives a stand-in for the app on a clock it moves itself; `apps/desktop/test/built-app.ts`: the loop's bound alone changed, and each press's wait stands as it did.
location: `apps/desktop/test/built-app.test.ts:191`
```

### 5. Two sentences of the release note say more than the tree holds

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798580921-the-built-app-cases-wait-for-what-they-read/changelog.md:16`, `agentory/threads/1798580921-the-built-app-cases-wait-for-what-they-read/changelog.md:17`
evidence: executed `git grep -n -F -e "has ended under it" -e "computed from the waits" -- agentory/threads/1798580921-the-built-app-cases-wait-for-what-they-read`, and a listing of each hook and case whose body calls `BuiltApp.start`, with its limit
```

Why it matters: the changelog goes into the pull request's body and the release note.

- "A failed test says when Owlery's background process has ended under it, and how." Only a failed call of the window's harness says it. A failed assertion, or a wait on git or on a file, says nothing of it. It counts from the app's start and not from the test (finding 2), and where a daemon was killed it can say only that no line tells how. "The failure used to name only what the window did not show" leaves out that it named the page that loaded anew.
- "Their limits are computed from the waits inside them." Only the 16 cases, five hooks and the hook at rest are. Most hooks that start an app hold a typed 120 or 180 s, which stand past the sum, as phase 2's record says.

```markdown
- **A wait, a press or a read of the window that fails says whether Owlery's background process has ended since the test started the app.** It gives the line of the log that tells how, or says that none does yet. The failure used to speak of the window's page alone.
- **A test that starts the app has the time that a start and a stop may take.** Where its limit was shorter than that, the limit is now computed from the waits inside it, so the wait that ran out is the one the failure names.
```

```aicd
verdict: fixed 97d4a153e
answer: Both sentences are rewritten from the record's text. The first says "says so where Owlery's background process has ended" and not "says whether it has ended", since the failure says nothing of a daemon that still runs. The finding's search prints the second sentence, which now names the limits that were shorter as the ones computed, and this record's own lines. Cases that drive another program: none.
```

## Confirmations

```aicd
confirms: round-2#1
```

What holds: `trail/phases/phase-1.md` holds the paragraph on the start the system refuses, with the red run of the two cases and the two presses in the built app, before its line on the cases that drive another program.

What matched: does the change do what the issues ask. Read in these cases:

- **#2067.** A value that is a promise, one that is a promise on one branch, an expression that throws, one with a comma and one that acts before it asks, for `until`, `reload` and `readKeyboard`. A promise fails at once with the expression, and every other value reads as `Boolean` read it. A `then` that is no function is not taken for a promise. That the built-app files pass is the broad gate's.
- **#2093.** What brings the two orders is named from phase 3's probe. The case of the card that stays passes with the link's going first, second or absent, and fails where the app hides the card (`## Probes`).
- **#2094 and #2137.** The rows are named, 67 px, and the text stood still. The two cases read the text. `heavy-decision-view.test.ts` does so at any order of the lists, and `kept-findings-view.test.ts` not yet (finding 1). A view that comes back 67 px off its place is #2006's.
- **#1219.** What moved the keyboard is the case's own `focus()`, and the case now goes there by a key. Scenario 7 holds that a reading keeps the keyboard on the row a person moved it to. Two readings for one change pass, and a tab that does not read again fails.

What matched: what worked before still works. The diff changes no file under `apps/desktop/src`. The clause on the daemon cannot take the place of the first failure: each read of the log and of `daemon.json` is caught, a log that was cut, that is gone or that is 60 MB long gives a clause or nothing, and the first message stays in front with the first error as its cause. No code of the suite asks the class of an error that `BuiltApp` throws. It names no other app's daemon, since each app has a run folder of its own.

What matched: the tests protect the change. The round broke the app in three places that the cases claim to hold, and each went red at the line that names it (`## Probes`). It ran again none of the build's breaks of the harness, whose replaced text is the seam in each.

What matched: no assertion got weaker without a ground. The cases that name a move of another now take the link's going on either side of it. Phase 3's probe gave one order alone where no card stands, as in `pane-links.test.ts:457`, so there the second order is more than was seen. What is lost is the order of two notes of the harness and nothing of the app, and the same case still orders the leaving of the page before the link's going. A place may move by less than 1 px, which S5 fixes, and the views moved 0.1 px. The Files tab's cases no longer count, and hold in its place which folders and files were read, in the press's own order for a press.

What matched: `held-answers.test.ts` and #2067. No *Done when* item asks what failed in the release run, so #2067 does not wait for it. The records are honest: phase 3 says that no run showed a case the old helper failed and that the release run's failure is not named. The changelog claims no repair of it. The change is sound by itself, since a view that is open is now left first, and it cannot hide an app's fault: every fact a case holds is read after its own press. The fourth late reading, the second archive's plan kept back for good, is a fault of the case that the slowed run showed.

What matched: the limits. Each hook whose body starts an app holds at least `START_STOP_MS`, and each of the 16 cases `CASE_MS` beside it, read from a listing of every hook and case that calls `BuiltApp.start`. The limit of the hook at rest alone stands under the sum of what it encloses (finding 4). Each file that takes `atRestAfterFailure` spreads the hook and its limit, and no file calls it otherwise but `work-item-form.test.ts:648`, which calls the hook itself.

What matched: the new rule stands in both editions of `docs/testing.md` with the same facts, and each of them holds against the issues and the code. The first row of the frame's `## Rule changes` is met. The other sentences of the changelog's second part hold.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed four lines:

- `paired`, "reads %s as %s" of `page-truth.test.ts` with cases of `merge-message`, `quiet-text` and `routing-declaration`: the case stands, since the shape of the table alone is alike and the units are others.
- `paired`, "lets an expression that throws fail as it failed" with a case of `screenshot-command.test.ts`: it stands for the same reason, and it holds that a page's error is not read as false.
- `unasserted`, "sets a setup of the person's own and turns keeping on in one Save" of `menu-dialogs.test.ts`: it stands, since each of its waits fails where the state does not come.
- `unreached`, `page-truth.test.ts`: it stands, since its unit is the suite's own helper and no file of the app.

One subject: `apps/desktop/test/built-app.ts` It holds the start, the calls and the stop of the built app, and the 36 lines are the limits of those and the calls' clause; what the clause reads stands in a module of its own.

One subject: `apps/desktop/test/menu-dialogs.test.ts` It holds the dialogs the window's menus open, and the three lines are one helper of its polls.

One subject: `apps/desktop/test/screenshots-app.ts` It holds the scene the screenshots are taken of, and the nine lines are one wait of that scene.

Cases that drive another program:

- `apps/desktop/test/kept-findings-view.test.ts` "are counted, listed, copied and marked as the person needs them": the holding back at line 91 stands on the daemon's first lists having come, shown reached by nothing: finding 1; each reading of a place stands on the page's frame, shown reached by the wait in `places`; the reading after the rows stands on the view drawn anew, shown reached by the waits at lines 121 and 122
- `apps/desktop/test/reading-place.ts` `holdRows` and `letRowsIn`: the press of `holdRows` stands on the window's `ready`, shown reached by nothing: finding 1; the end of `letRowsIn` stands on the rows drawn, shown reached by its wait at line 45
- `apps/desktop/test/heavy-decision-view.test.ts` "is brought into sight as the view opens, once": the holding back at line 408 stands on the first lists, shown reached by the waits of `scene` for the two lines of the inbox; the reading at line 418 on the frame after the scroll, by `readingNow`; those at lines 422 and 428 on the view drawn, by the waits at lines 420, 421 and 427
- `apps/desktop/test/built-app-failures.test.ts` "fails a wait, a reload and a read of the keyboard": its calls stand on the loaded page alone, shown reached by the start and by each reload's own wait
- `apps/desktop/test/built-app-failures.test.ts` "says nothing of the daemon while the daemon the app started runs": the kill stands on `daemon.json`, shown reached by the wait at line 42; the calls from line 54 on stand on the page loaded anew and on the next daemon's line, shown reached by the waits at lines 51 and 52, since the page's load is what starts that daemon and the daemon writes its line before the file
- `apps/desktop/test/files-view.test.ts` "asks nothing until its tab is in front", "walks the tree by keyboard", "reads its open folders and its file", "lets its tree, its file" and "opens a changed file of the right column": each read of what was asked stands on the drawing it speaks of, shown reached by the wait before it, at lines 212, 247, 315, 344, 347 and 381; each key stands on the keyboard on its row, shown reached by `BuiltApp#key` and by the waits at lines 273 and 300; what a press asked stands on the click handled, shown reached by the wait in `askedByPress`
- `apps/desktop/test/late-reversal-carry.test.ts` "carries the decision while the dialog stands": the row and git stand on the carry's end, shown reached by the waits at lines 198 to 200
- `apps/desktop/test/held-answers.test.ts` `openView` and "opens the archive dialog after the click": the press of the line stands on the inbox in front, shown reached by the wait at line 55; the read of the dialog's head stands on the dialog open, shown reached by the wait at line 544
- `apps/desktop/test/pane-links.test.ts` "fails at a card that stays" and "names a move the harness did not send": the way off stands on the card over the cell, shown reached by `restOn`; the messages are of waits that run out on purpose, after the wait at line 456 for the second
- `apps/desktop/test/pointer-notes.test.ts` "names a move of another": the message stands on no link and no card, shown reached by the wait at line 48
- `apps/desktop/test/menu-dialogs.test.ts` "keeps a worktree ready" and "sets a setup of the person's own": each turn-off stands on the worktree listed and each end on it gone, shown reached by the polls at lines 234, 238, 249, 253, 283 and 288, which finding 3 is of
- `apps/desktop/test/line-comments-view.test.ts` "shows the same pending comments in the same order": each read after the second start stands on the tab drawn, shown reached by the waits for the count, the cards and the list
- `apps/desktop/test/built-app-user-data.test.ts` "removes the folder of a random name it made at the stop": the stop stands on the daemon's process, shown reached by `untilDaemonRuns`
- `apps/desktop/test/work-item-form.test.ts` "is left at rest by the hook": the hook stands on the list open, shown reached by the wait at line 646
- `apps/desktop/test/screenshots-app.ts`, the scene: the look stands on the second inspection read, shown reached by the wait at line 627, which asks for that round's commit
- none in `apps/desktop/test/adoptions-dialog.test.ts`, `apps/desktop/test/answer-dialog.test.ts`, `apps/desktop/test/carry-dialog.test.ts`, `apps/desktop/test/decisions-and-questions.test.ts`, `apps/desktop/test/dialog-foot.test.ts`, `apps/desktop/test/dialog-keeps-place.test.ts`, `apps/desktop/test/draft-releases-view.test.ts`, `apps/desktop/test/expected-spend-line.test.ts`, `apps/desktop/test/failing-cases-view.test.ts`, `apps/desktop/test/held-dialogs.test.ts`, `apps/desktop/test/keyboard-place.test.ts`, `apps/desktop/test/ledger-copy.test.ts`, `apps/desktop/test/machine-dialog.test.ts`, `apps/desktop/test/notification-click.test.ts`, `apps/desktop/test/open-pull-request-view.test.ts`, `apps/desktop/test/publish-draft-view.test.ts`, `apps/desktop/test/question-screen.test.ts`, `apps/desktop/test/records-dialog.test.ts`, `apps/desktop/test/release-dialog-word.test.ts`, `apps/desktop/test/release-dialog.test.ts`, `apps/desktop/test/settings-budgets.test.ts`, `apps/desktop/test/settle-dialog.test.ts`, `apps/desktop/test/setup-approval-window.test.ts`, `apps/desktop/test/shared-github-dialog.test.ts`, `apps/desktop/test/theme-controls.test.ts`, `apps/desktop/test/update-app.test.ts`, `apps/desktop/test/usage-panel.test.ts`, `apps/desktop/test/work-item-form-choice.test.ts`, `apps/desktop/test/menus-app.ts`, `apps/desktop/test/terminal-pane.ts`: the one line of the hook at rest and no case; `apps/desktop/test/built-app-gh.test.ts`, `apps/desktop/test/built-app-presses.test.ts`, `apps/desktop/test/daemon-restart.test.ts`, `apps/desktop/test/keep-awake.test.ts`, `apps/desktop/test/page-scale.test.ts`, `apps/desktop/test/role-bundle-app.test.ts`, `apps/desktop/test/run-folder-hold-app.test.ts`, `apps/desktop/test/slowed-page.test.ts`: the limit of a group or a hook and no line of a case; `apps/desktop/test/daemon-ends.test.ts`, `apps/desktop/test/page-truth.test.ts`: files the case writes and expressions run in its own process; `apps/desktop/test/worktrees-listed.test.ts`: git run to its end in the case's thread; `apps/desktop/test/built-app.ts`, `apps/desktop/test/daemon-ends.ts`, `apps/desktop/test/page-truth.ts`, `apps/desktop/test/page-documents.ts`, `apps/desktop/test/keyboard-trail.ts`, `apps/desktop/test/pointer-notes.ts`, `apps/desktop/test/worktrees-listed.ts`: helpers that send no new act, whose waits the cases above go through

## Nits

| What differs | Location |
|---|---|
| F22 names eight files for its 16 cases, two of which had a computed limit already, and leaves out `built-app-gh` and `line-comments-view`. *Scope* item 4 cites F22 for the list, and phase 2's record corrects it | `agentory/threads/1798580921-the-built-app-cases-wait-for-what-they-read/frame/grounding.md:40` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, `unverified`, and with it the second half of #2067's last *Done when*, "the built-app files pass" | `gaps.md` rows 1 to 3 | the orchestrator, by the broad gate |

## Probes

Each ran in a clone at the target. A probe's file is named `test_tmp_*`, and the launcher is `node scripts/test-in-electron.mjs` in `apps/desktop`.

| Command | Result |
|---|---|
| The launcher over `heavy-decision-view`, `kept-findings-view`, `pane-links` and `files-view`, with three breaks of the app in one build: `overflow-anchor: none` on `#view-scroll`, a card of a link that goes at any move outside it, and a Files tab that reads its folders and not its file at a move of the head | `heavy-decision-view` red at `expectInPlace`: the text "Changes" moved, `expected 67.09375 to be less than 1`. `pane-links` red at "fails at a card that stays": the wait resolved instead of rejecting. `files-view` red at scenario 7: `the window never showed the long file read again once the head moved`. `kept-findings-view` red before its break could show, with the message of finding 1 |
| "late lists": the launcher over `kept-findings-view`, a copy of it on a `holdRows` that takes `ready` too, and `heavy-decision-view`, each by its case of the place, with 2 s put before the daemon's `ready` in `daemon-clients.ts#greet` | `kept-findings-view` red: `the view shows the rows already that were to come in above the reader's place`. The copy with the fix and `heavy-decision-view` passed |
| "a list that always fails": the launcher over a probe that polls as `menu-dialogs.test.ts` does, over a repository whose entry has an empty `commondir` | `timed out after 500 ms waiting for the ready worktree listed; the last value read was undefined`, while git said `fatal: failed to read .git/worktrees/beside/commondir: Undefined error: 0` |
| The launcher over the code finding 3 gives, with its cases | 3 passed: git's words in the message, and both new sentences read as "not yet" |
| An entry's files: a script that runs `git worktree list --porcelain` 1,500 times while one file of a locked worktree's entry is written and removed in a loop, once each for `locked`, `commondir`, `gitdir` and `HEAD` | `locked`: 15 failed, all with `failed to read '.git/worktrees/w/locked': No such file or directory`. `commondir`: 108 failed with `Undefined error: 0` and 7 with `No such file or directory`. `gitdir` and `HEAD`: none |
| "the hook's time": the hook of `atRestAfterFailure` on a clock the case moves, over a stand-in for the app that takes each key 100 ms inside its bound and closes one thing 1.8 s later | Limit 55000 ms. Four things open: ended at 55302 ms. Eleven: threw at 66108 ms |
| `DaemonEnds` over a log that was cut, one that is gone, half a `daemon.json` and a log of 60 MB | It never threw. Cut and gone: the process and that no line tells. Half a file: no clause. The long log: the stop's line, in 38 ms |
| `truthOf` beside `Boolean(…)` over `false, true`, `true, false`, an empty text, a spread, a template and a function | The same truth in each |
