# Review round 1: 1797234242-the-inbox-does-not-show-a-release-whose-github-release-still-waits-as-a-draft

```iadd
target: 2ae92c105 against origin/release/v0.8.0
```

This is the first round, so no fact was carried from an earlier round: every verdict below was reached at `2ae92c105`. The issue, its comment and `routing.md` were read before the code, and the frame, the closing memo, the changelog and both phase records after stage 1. The probes ran in a clone of the branch at `2ae92c105` under the round's scratch folder, written `<scratch>` here, with the worktree's `node_modules` copied in; the clone can go.

## Findings

### 1. A refresh pressed while a repository's draft read is under way is answered with that read, which began before the press

```iadd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-drafts.ts:10-11`, `apps/desktop/src/daemon/daemon-drafts.ts:147-159`, `apps/desktop/test/daemon-drafts.test.ts:193-203`
evidence: executed `node scripts/test-in-electron.mjs test/view-drafts.test.ts test/draft-releases.test.ts test/daemon-drafts.test.ts` in `apps/desktop` (31 passed, the case at `apps/desktop/test/daemon-drafts.test.ts:193` among them); read `apps/desktop/src/daemon/daemon-drafts.ts:147-159`, `docs/architecture.md:659`, `apps/desktop/src/daemon/daemon-clients.ts:249-255`
```

Why it matters: `queue` returns the promise of a read already under way for the repository (`daemon-drafts.ts:148-149`), so a `readLists` or a hello that arrives while that read's `gh` call runs takes its end and starts no read of its own. That call asked GitHub before the press. A person who publishes a draft on GitHub and then presses the sidebar's refresh while a timed read or another window's hello read is in flight sees the row stay. The row then goes only at the next timed read, up to 15 minutes later, or at another press.

`docs/architecture.md:659` states that every read the press asks for starts after the message arrived, and that a read of a pull request that was under way leaves that pull request to be read again at once. The press now asks for the drafts' reads through `daemon-clients.ts#readOutside`, so the same clause holds them. `frame/design.md` D3 promises that a published draft's row goes "at once at the refresh". D9 asks only that no second read of a repository starts while one runs, which a read queued after the running one keeps. The case at `daemon-drafts.test.ts:193` pins the defect: it asserts one call of `gh` after a hello and a `readLists` that came during the read. Phase 1's record names the gap and leaves it to the round.

The fix keeps D9: a look joins a read that still waits for its turn, since that read starts after the look arrived, and queues one more read behind a read whose call has started.

```ts
  // The read of each repository that is under way or waits for its turn, by the repository's id, and whether its call of gh has started.
  private readonly reading = new Map<number, { done: Promise<void>; started: boolean }>();

  /** The read of a repository, after every read queued before it. A look takes the read that waits for its turn, which starts after the look arrived, and queues one more after a read whose call has started, which may hold what GitHub gave before the look. */
  private queue(id: number): Promise<void> {
    const pending = this.reading.get(id);
    if (pending !== undefined && !pending.started) return pending.done;
    const entry = { done: Promise.resolve(), started: false };
    entry.done = this.tail
      .then(() => {
        entry.started = true;
        return this.read(id);
      })
      .catch(() => undefined)
      .then(() => {
        if (this.reading.get(id) === entry) this.reading.delete(id);
      });
    this.reading.set(id, entry);
    this.tail = entry.done;
    return entry.done;
  }
```

The case at `daemon-drafts.test.ts:193` then holds the new fact. The stand-in of `apps/desktop/test/github-stand-in.ts` prints its answer after its sleep, so the case counts the calls rather than reading which answer each gave:

```ts
  it("reads a repository once more, after the read under way, where a look comes during that read, and the hello and the readLists that come then take that one read (D9, D3)", async () => {
    const kept = await watching({ listsWaitMs: 20_000 });
    kept.gh.answer("api graphql", { out: draftsText("ADMIN", [NEWER]), sleep: 0.6 });
    await add(kept.c, kept.repo);
    await until(() => (kept.gh.calls().length === 1 ? true : undefined), "the read under way");
    const second = await client(kept.url);
    await second.message("ready");
    kept.c.send({ type: "readLists", requestId: 4 });
    await kept.c.message("done", (m) => m.requestId === 4);
    await until(() => (kept.gh.calls().length === 2 ? true : undefined), "the read that starts after the look");
    await repositoryWhere(second, (r) => r.drafts?.length === 1);
    // A wait that measures time on purpose: the hello and the readLists took one read between them, so no third call comes within twice the stand-in's sleep.
    await pause(1200, "no third read");
    expect(kept.gh.calls()).toHaveLength(2);
  });
```

The opening comment of `daemon-drafts.ts` (lines 10-11, "a look that comes while a repository's read is under way or waits for its turn takes that read's end") states the old fact and changes with the code.

```iadd
verdict: fixed cbbda4a8b
answer: `daemon-drafts.ts#queue` now keeps, for each repository, its read and whether the read's call has started. A look takes the read that still waits for its turn, which starts after the look arrived, and queues one more read behind a read whose call has started. The paste-ready fix was read against D9 and the code and applied as written, and the opening comment of the file states the new fact. The reads still run one repository at a time through `tail`, so no two reads of one repository run at once. What the replaced lines handled: a look with no read pending (starts one; held by the first cases of `test/daemon-drafts.test.ts`), a look while a read waits for its turn (takes it; held by the case "reads a repository once more ...", whose hello and readLists take one read between them and no third call comes within 1.2 s), a look while a read's call runs (the defect; it now queues one more), and the entry's removal when its read ends (kept, and guarded so that an older read's end leaves a later entry in place). The case at `daemon-drafts.test.ts` that pinned the defect is replaced by the paste-ready one. It was shown red against `daemon-drafts.ts` and `daemon-clients.ts` as `972c9d258` holds them: `agentic red --from 972c9d258 --tests "node scripts/test-in-electron.mjs test/daemon-drafts.test.ts" src/daemon/daemon-drafts.ts src/daemon/daemon-clients.ts` printed `agentic red: red`, with `timed out after 30000 ms waiting for the read that starts after the look` as the failing line, which is the race's line; the stand-in's `sleep: 0.6` holds the first read's call inside the window while the hello and the readLists arrive. Mutants: `agentic mutate src/daemon/daemon-drafts.ts` over the join's condition without `!pending.started`, and over the removal of `entry.started = true;`, ran with the case's name as its filter: `agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict`. A third mutant, the entry's removal without its guard (`this.reading.delete(id);`), survived the first suite: where the first repository's next read waits behind a second repository's read, an older read's end took the waiting entry out of the map, so a look queued a read more. It is not equivalent, so I wrote the case "takes the read of a repository that waits behind another repository's read ..."; against that mutant it printed `red: the cases failed against the mutation (exit 1)` with `expected [ …(5) ] to have a length of 4 but got 5`. The phase 1 record's sentence that a look takes a read under way and a refresh may be answered with a read one read's time old (`trail/phases/phase-1.md`, *Gaps of the frame filled*, the second bullet) stands as it reads of its own commit and is false of HEAD: HEAD queues a read after the look.
```

### 2. The refresh's answer now waits for every repository's draft read, one after another, which the policy's account of the refresh does not include

```iadd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-clients.ts:192-209`, `apps/desktop/src/daemon/daemon-clients.ts:236-255`, `apps/desktop/test/daemon-drafts.test.ts:75-94`
evidence: read `apps/desktop/src/daemon/daemon-clients.ts:255`, `apps/desktop/src/daemon/daemon-drafts.ts:147-159`, `docs/architecture.md:659`, `apps/desktop/test/daemon-pull-request.test.ts:176-189`; executed `git grep -n "listsWaitMs" -- apps/desktop/test`
```

Why it matters: `answerReadLists` waits for `Promise.all([pullRequests, drafts])` against `listsWaitMs` (`daemon-clients.ts:255`). The drafts' reads run one repository at a time behind every read already queued (`daemon-drafts.ts#queue`). With several repositories, each one call of `gh api graphql`, the refresh's arrows now turn until those calls end or 5 seconds pass, where they stopped once git and the pull requests were read. `docs/architecture.md:659` says the daemon answers "once git has been read and the reads of the pull requests have ended or 5 seconds have passed", and that a pull request read after that reaches every window in the watch's own `inbox`. The frame's `## Rule changes` holds no operation on that paragraph, so the settle leaves the policy stating a wait the code no longer has. The wait also buys nothing: `DraftsSubject.read` sends every client an `inbox` where a read changed what they show (`daemon-drafts.ts:177`), so a draft published before the press still goes at once.

The case at `daemon-drafts.test.ts:75` stands on that wait. It reads the last `inbox` before `done` for the read's answer, under the default `listsWaitMs` of 5 seconds. Where the stand-in's call and the read of git take longer under load, the daemon answers at its bound with the old drafts and the case fails for the machine's speed. `daemon-pull-request.test.ts:178` gives the same kind of assertion `listsWaitMs: 60_000` with a comment, as `docs/testing.md` asks of a wait bound shorter than the harness's 30 seconds.

The fix leaves the drafts out of the answer's wait, as the pull requests read after it are, and the case waits for the state. Where the fix pass keeps the wait in place of this, it owes an operation of `## Rule changes` on `docs/architecture.md` and `docs/architecture.ko.md` at that paragraph, and `listsWaitMs: 60_000` for the case.

```ts
  // daemon-clients.ts, readOutside: its doc comment drops "and reads each repository's draft releases (...)" and "and what settles once the drafts were read", and says it starts the read of each repository's draft releases (`daemon-drafts.ts#DraftsSubject.look`), whose change reaches every window in an `inbox` of its own.
  private readOutside(): { commits: Promise<void>; pullRequests: Promise<void> } {
    if (this.agentNotice !== null) void this.readAgentNotice();
    this.pullRequestDue.clear();
    this.pullRequestAsks++;
    const pullRequests = new Promise<void>((resolve) => this.turnWaits.push(resolve));
    this.pullRequest.scheduleWatch();
    // The drafts' reads run one repository at a time, and each read that changes what a window shows sends every client an `inbox`, so no answer waits for them.
    void this.drafts.look();
    return { commits: this.reads.readCommitsNow(), pullRequests };
  }

  // answerReadLists: its doc comment reads "the watch's reads of the pull requests have ended" again, without the drafts.
      const { commits, pullRequests } = this.readOutside();
      // ...
      await Promise.all([commits, Promise.race([pullRequests, waited])]);
```

```ts
    // daemon-drafts.test.ts, the case at line 75, in place of lines 86-93:
    // The read a readLists asks for reaches the client in an inbox, once it has ended.
    answer(kept, "ADMIN", []);
    kept.c.send({ type: "readLists", requestId: 7 });
    await kept.c.message("done", (m) => m.requestId === 7);
    await repositoryWhere(kept.c, (r) => r.drafts?.length === 0);
    expect(kept.gh.calls()).toHaveLength(3);
```

Its title's clause "a readLists whose inbox then carries what GitHub gives now" stays true of the state the case now waits for. Phase 1's record states the old wait under *What a look waits for*; no later step acts on that record.

```iadd
verdict: fixed cbbda4a8b
answer: Took the record's first fix. `daemon-clients.ts#readOutside` starts the drafts' reads with `void this.drafts.look()` and returns the commits and the pull requests alone, and `answerReadLists` waits for git and the pull requests as it did before this work item, so the policy sentence at `docs/architecture.md` about the answer time holds and no operation of `## Rule changes` is owed. The first fix is true: `DraftsSubject.read` sends every client an `inbox` where a read changed the drafts, the failure or the permission, so a draft published before the press still goes at once, and the case at `daemon-drafts.test.ts` ("reads each repository at a client's hello, and again at a readLists ...") now waits for that state through `repositoryWhere`, which reads through `waits.ts`, and asserts the third call. The case of D9 with a held read took `listsWaitMs: 60_000`, over the harness's 30 s, so an answer that waited for the held reads fails it; `agentic red --from 972c9d258 --tests "node scripts/test-in-electron.mjs test/daemon-drafts.test.ts" src/daemon/daemon-drafts.ts src/daemon/daemon-clients.ts` printed `agentic red: red`, and that case failed with `timed out after 30000 ms waiting for a message done` on its line for the answer. What the replaced wait handled: the refresh's answer carried the drafts of the read it asked for (dropped, since an inbox follows when they change), and a read that threw (kept; a read of drafts never throws into the answer, its failure is held and sent). The comments of `readOutside` and `answerReadLists` changed with the code. The phase 1 record's sentence under *What a look waits for* (`trail/phases/phase-1.md`) states the old wait and is false of HEAD.
```

### 3. The built-app case of the press waits for the opener with a 10-second poll outside the suite's waits

```iadd
severity: must
kind: unforeseen defect
location: `apps/desktop/test/draft-releases-view.test.ts:132`
evidence: executed `git grep -n -F "expect.poll" -- apps/desktop/test`, which printed this line alone at `2ae92c105` and nothing at the merge base; read `docs/testing.md:102`, `apps/desktop/test/diff-view.test.ts:331`
```

Why it matters: `docs/testing.md:102` states that every wait of a test file goes through `apps/desktop/test/waits.ts`, whose bound for a state is 30 seconds, and that a shorter bound is right only where the case's fact is the wait running out. `expect.poll(opened, { timeout: 10_000 })` waits for three runs of the opener, each a process the app's main process starts, under a bound a third of the suite's, and it records no wait in the run's record of times. This is the suite's only `expect.poll`. `diff-view.test.ts:331` waits for the same kind of opener's note through `until`.

```ts
import { until } from "./waits";
// ...
    const address = page("project", "v0.7.0");
    await until(() => (opened().length >= 3 ? true : undefined), "the opener's three addresses", { read: opened });
    expect(opened()).toEqual([address, address, address]);
```

```iadd
verdict: fixed cbbda4a8b
answer: `draft-releases-view.test.ts` waits for the opener's three addresses with `until` of `waits.ts`, bound by the suite's own, and reads the addresses with `read: opened`; `expect.poll` stands nowhere in `apps/desktop/test` (`git grep -n -F "expect.poll" -- apps/desktop/test` prints nothing at HEAD). The case ran green and slowed: `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/draft-releases-view.test.ts` passed 4 cases. It is a wait and no new fact, so no red is owed beyond the case it carries.
```

### 4. The guards that every call of `gh` is a known read now admit any `gh api graphql` call, a write among them

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/chain-run.ts:242`, `apps/desktop/test/screenshots.test.ts:283-284`, `apps/desktop/test/shared-github-dialog.test.ts:80`, `apps/desktop/test/draft-releases.test.ts:75-84`
evidence: executed, in `<scratch>/clone/apps/desktop` with `DRAFTS_QUERY` of `apps/desktop/src/daemon/draft-releases.ts:30` opening with `mutation(` in place of `query(`, `node scripts/test-in-electron.mjs test/draft-releases.test.ts test/daemon-drafts.test.ts test/gh-stand-in.test.ts` (24 passed, none failed); read the three guards named
```

Why it matters: before this change, `chain-run.ts#ghStandIn` failed a case's cleanup on any call outside six `pr` and `repo` reads ("Owlery writes no review"), and `screenshots.test.ts:284` asserted that every call of the scene was one of a listed set of reads. The diff widened each guard by the prefix `api graphql`: `chain-run.ts:242` drops every such call before the check, `screenshots.test.ts:284` admits every line that starts with `api graphql `, and `shared-github-dialog.test.ts:80` drops them all. `gh api graphql` carries mutations as well as queries, so a later change that publishes or edits a release through it, or makes any other call of that command, passes all three. No case pins that the one call is a query: the probe turned the query into a mutation and every case of the read, the daemon and the stand-in passed. The comment of `draft-releases.ts` states "Owlery publishes, edits and deletes no release, so this is the only call of `gh` it makes about a release", and the frame's `docs/product.md` operation states the same.

The fix admits the one call by its whole arguments, and pins that the call is a query. Each stand-in notes a call's arguments joined by one space (`fixtures/sample-gh/gh:28`, `github-stand-in.ts`), and `DRAFTS_QUERY` holds no newline; that is the precondition of the comparisons below.

```ts
// chain-run.ts
import { DRAFTS_ARGS } from "../src/daemon/draft-releases";
// ...
  const isDraftsRead = (args: readonly string[]): boolean => args.length === DRAFTS_ARGS.length && args.every((arg, index) => arg === DRAFTS_ARGS[index]);
  const listed = (): { args: string[]; number: number }[] => raw().flatMap((args, index) => (isDraftsRead(args) ? [] : [{ args, number: index + 1 }]));

// screenshots.test.ts and shared-github-dialog.test.ts
import { DRAFTS_ARGS } from "../src/daemon/draft-releases";
const DRAFTS_CALL = DRAFTS_ARGS.join(" ");
// screenshots.test.ts:283-284: `call === DRAFTS_CALL` in place of `call.startsWith("api graphql ")`, and `call !== DRAFTS_CALL` in place of `!call.startsWith("api graphql ")`
// shared-github-dialog.test.ts:80
  const calls = (): string[] => gh.calls().filter((call) => call !== DRAFTS_CALL);

// draft-releases.test.ts, in the case at line 75
    // The one call of gh about a release reads: Owlery publishes, edits and deletes none.
    expect(DRAFTS_QUERY.startsWith("query(")).toBe(true);
```

The comments of `chain-run.ts:150`, `chain-run.ts:181` and `chain-run.ts:239` that say the stand-in leaves out "the read of the draft releases (`api graphql`)" change to name the read by its arguments, `DRAFTS_ARGS`.

```iadd
verdict: fixed cbbda4a8b
answer: Each of the three guards admits the one call of the read by its whole arguments, `DRAFTS_ARGS` joined by a space, and `draft-releases.test.ts` pins that `DRAFTS_QUERY` opens with `query(` and holds no newline, the precondition of the comparison. The guards: `chain-run.ts#ghStandIn` (`isDraftsRead`), `screenshots.test.ts` (`DRAFTS_CALL`) and `shared-github-dialog.test.ts`; the comments of `chain-run.ts` name the read by `DRAFTS_ARGS`. The pin was shown red: `agentic mutate src/daemon/draft-releases.ts --replace 'query($owner: String!' 'mutation($owner: String!' --tests "node scripts/test-in-electron.mjs test/draft-releases.test.ts --bail 1"` printed `red: the cases failed against the mutation (exit 1)` with `expected false to be true`. The guards were shown red by a call that is none of the read: `agentic mutate src/daemon/draft-releases.ts --replace '[...first, ...DRAFTS_ARGS]' '[...first, ...DRAFTS_ARGS, "--paginate"]' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/shared-github-dialog.test.ts --bail 1"` printed `red: the cases failed against the mutation (exit 1)` with `expected [ …(2) ] to deeply equal [ Array(1) ]`, where the guard before this change dropped every `api graphql` call and passed. The file ran slowed with `draft-releases-view.test.ts`: `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/draft-releases-view.test.ts test/shared-github-dialog.test.ts` passed 5 cases. The screenshot run's guard (`screenshots.test.ts`) is held by that run, which the spawn leaves to the orchestrator, so it is `unverified` until then
```

### 5. A timed read whose only change is its failure reaches the window through no case

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-drafts.ts:67`, `apps/desktop/test/daemon-drafts.test.ts:136`
evidence: read `apps/desktop/src/daemon/daemon-drafts.ts:67`, `apps/desktop/src/daemon/daemon-drafts.ts:177`, `apps/desktop/test/daemon-drafts.test.ts:136-165`, `trail/phases/phase-1.md:53`
```

Why it matters: `frame/design.md` D7 promises that where a repository's latest read failed and it holds a draft, the group says why. While a window stays open, the timed read is the read that meets a `gh` logged out or a GitHub that fails, and its failure reaches the window only through the `failure` term of `changed` (`daemon-drafts.ts:67`), since the drafts and the permission stay those of the last read that succeeded. Phase 1's mutation run left that term with no case: every failure of the case at `daemon-drafts.test.ts:136` comes from a `readLists`, whose answer sends an `inbox` whatever changed. Without the term the window keeps the old rows unmarked until the next look.

```ts
  it("sends every client the sentence of a timed read that failed, with no look asking for it (D7)", async () => {
    const kept = await watching({ draftPollMs: POLL_MS });
    answer(kept, "ADMIN", [NEWER]);
    await add(kept.c, kept.repo);
    await repositoryWhere(kept.c, (r) => r.drafts?.length === 1);
    // Only the timer reads from here: no readLists and no hello, so the inbox that carries the sentence is the one the read's change sends.
    kept.gh.answer("api graphql", { err: "HTTP 502: Bad Gateway\n", exit: 1 });
    const failed = await repositoryWhere(kept.c, (r) => r.draftsFailure !== undefined);
    expect(failed.draftsFailure).toBe("gh api graphql exited with code 1: HTTP 502: Bad Gateway");
    expect(failed.drafts).toEqual([BOTH[0]]);
  });
```

The case is shown red by `agentic mutate src/daemon/daemon-drafts.ts --replace 'before?.failure !== after.failure || ' ''` against `test/daemon-drafts.test.ts`, as contract rule 15 asks.

```iadd
verdict: fixed cbbda4a8b
answer: Added the paste-ready case "sends every client the sentence of a timed read that failed, with no look asking for it (D7)" to `daemon-drafts.test.ts`. It differs from the paste in two lines I judged against the code: the case adds a remote to its repository, since without one the read's failure is the sentence for a missing remote and not `gh`'s own line, and it waits for the sentence of the answer it set, since a timed read that runs while the stand-in's answer files are being changed can print the old answer under the new exit code. Mutants: `agentic mutate src/daemon/daemon-drafts.ts --replace 'before?.failure !== after.failure || ' ''` against the case printed `red: the cases failed against the mutation (exit 1)`, with `timed out after 30000 ms waiting for` the repository carrying the sentence; the first run of this mutant, in a load of another session's whole run, ended with no verdict at its baseline, which waited for the machine's slots, and the second run is the one quoted.
```

## Confirmations

What matched: whether the change does what issue #811 asks, that the inbox shows each release whose GitHub Release is still a draft. `apps/desktop/src/renderer/list.ts:213` appends the group that `apps/desktop/src/renderer/view/drafts.ts#draftGroup` builds from every repository's `drafts`, which `apps/desktop/src/daemon/daemon-drafts.ts` reads through `apps/desktop/src/daemon/draft-releases.ts#readDrafts`. Executed: the three narrow files of the change passed, 31 cases. Read: the committed shots `screenshots/night-watch-dark-drafts.png` and `screenshots/night-watch-light-drafts.png` draw the head "Draft releases" with its count after "Asleep", three rows newest first, and the release with no title named by its tag.

What matched: whether what worked before still works where the diff moved a unit out of the root, `Daemon#workflowNow` into `apps/desktop/src/daemon/workflow-choice.ts#bundleWorkflow`, wired at `apps/desktop/src/daemon/daemon.ts:450`. Executed: with that wiring broken in the clone to give no workflow, two cases of `test/daemon-role-sessions.test.ts` failed (the stage's default and range launched on the workflow's model), so the moved unit's call is held.

What matched: a press on a row opens only an address of `http` or `https`, since `apps/desktop/src/main/links.ts:16-21` refuses every other scheme before the opener, and the address comes from GitHub's answer through the person's `gh`. Read.

One subject: `apps/desktop/src/daemon/github.ts` grew by the two lines of its opening comment that list the new call of `gh`, which *Scope* item 7 asks for, and the file still holds the calls of a pull request through `gh` alone.

One subject: `apps/desktop/src/renderer/index.html` grew by ten lines of the page's stylesheet for the rows `.draft` and the sentence `.draft-note`, and it holds the page's markup and styles alone, the subject `scripts/file-sizes.mjs` lists it past the limit for.

One subject: `apps/desktop/test/screenshots-views.ts` grew by the show and the leave of the view `drafts` and two constants they read, and it still holds how the screenshot run opens and leaves each view.

The lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed:

- `paired`, `draft-releases.test.ts:86` beside `issues.test.ts:96`: the case stands, since each holds the sentence of its own module's `failureOf`, "read the repository's releases" here and "list the issues" there, and a mutant of one module's sentence fails only its own case.
- `paired`, `draft-releases.test.ts:86` beside `github-search.test.ts:56`: the case stands, for the same reason, against `github-search.ts`'s sentence and its rate limit.
- `paired`, `draft-releases.test.ts:91` beside `issues.test.ts:102`: the case stands, since it holds the draft read's own call of `hasNoRemote` and its own sentence, plus the repository GitHub does not find, which the issues' case does not hold.
- `unreached`, `github-stand-in.ts:14` `GhCall`: the type is the parameter of `answer` in the same file, which every case of the stand-in calls; the diff added `api graphql` to it, and the `export` it carried at the merge base is no part of this change.
- `unreached`, `github-stand-in.ts:17` `GhAnswer`: the type of `answer`'s second parameter in the same file; the diff added `sleep` to it, and its `export` predates the change.
- `unreached`, `screenshots.ts:12` `VIEWS`: the same file's `View` type and `shots` read it, and the diff added `drafts` to it; its `export` predates the change.

The build's mutation claims, read as claims and judged. The mutant of phase 1 left with no verdict, `pushes: true` for every read, ran red in the clone: the D6 case at `daemon-drafts.test.ts:96` failed on a call count of 17 against 10. The survivors of `added`'s `clients.size` check and of `dropped`'s body change nothing a client reads: an `addRepository` comes from a connected client, and a removed repository's id is never asked of `shown` again, since the store gives no id twice. The survivor of the check after a read for a close or a removal stores an entry no client reads and sends one more `inbox`. The survivor of `tick`'s `clients.size` check costs one read of each repository the person can push to after the last window leaves, and `arm` then refuses the next timer; the case at `daemon-drafts.test.ts:120` cannot tell that read apart, and the gap is no `should` by itself, since its cost is one GraphQL point a repository each time the last window closes. Phase 2's survivor that gives a row the class `line` beside `draft` would draw the row with the line's height and bold title (`index.html:350` and the `.line .title` rules); the committed shots show the rows drawn as `.draft` alone, and a later change to the renderer runs the screenshot run again by `Check inputs`, so no case is owed. The survivor `a.at ?? 0` differs only for a time before 1970.

The phase 1 gap that the timed read keeps the push permission of the last read that succeeded through later failures is judged as code: a repository whose person could push stays on the timer while its reads fail, which shows the failure's sentence and costs no GraphQL point where `gh` is logged out. No view of the scene draws the group's sentence of a failed read; `docs/design.md` *A pull request that changes the window carries its screenshots* asks a shot of each view the change made or changed, and the sentence is a state of the view `drafts`, whose words `test/draft-releases-view.test.ts` reads in the built app, so no view is owed. The phase 2 case of the daemon at `daemon-drafts.test.ts:136` runs each failure sentence of `failureOf` again through the daemon, which `draft-releases.test.ts` already holds; its own fact, that the drafts and their time stay through a failure, would stand on one failure.

## Nits

| What differs | Location |
|---|---|
| The record names the absolute path of the person's `gh` on this machine in its account of the run on the real path, which contract rule 6 has a record write as a placeholder. | `agentory/threads/1797234242-the-inbox-does-not-show-a-release-whose-github-release-still-waits-as-a-draft/trail/phases/phase-2.md:66` |
| The changelog says the daemon reads every 15 minutes while a window is connected, and leaves out that the timer reads only the repositories whose person can push to them, as the code does at `apps/desktop/src/daemon/daemon-drafts.ts:141`. | `agentory/threads/1797234242-the-inbox-does-not-show-a-release-whose-github-release-still-waits-as-a-draft/changelog.md:5` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide typecheck and the screenshot run of the whole tree: `unverified`, since contract rule 2 gives the broad gate to the orchestrator | the work item's tree at `2ae92c105` | the orchestrator, at the broad gate |
| The shots of the view `drafts` in Register and Desk, which draw `--line-edge` differently from Night watch; the round did not run the screenshot command, as the spawn prompt asks | `agentory/threads/1797234242-the-inbox-does-not-show-a-release-whose-github-release-still-waits-as-a-draft/gaps.md:12` | the orchestrator, before the gate |
| The drawn form of the group's sentence of a failed read (`.draft-note`) against `docs/design.md`: no shot draws it, so its padding and wrap were read in the stylesheet alone | `apps/desktop/src/renderer/index.html:419` | the orchestrator, at its look on the real path |
| Which repository `gh api graphql` resolves `{owner}` and `{repo}` to in a checkout with several remotes, such as a fork with `upstream` beside `origin`, and whether it is the one `gh issue list` reads there; the frame's probes ran in a checkout of one remote | `apps/desktop/src/daemon/draft-releases.ts:33` | the orchestrator, by a run in such a checkout |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/view-drafts.test.ts test/draft-releases.test.ts test/daemon-drafts.test.ts`, in `<root>/apps/desktop` | 3 files, 31 cases passed |
| `node scripts/test-in-electron.mjs test/daemon-role-sessions.test.ts test/stage-models.test.ts`, in `<scratch>/clone/apps/desktop` with `daemon.ts:450` giving no workflow where a bundle stands | 2 cases of `test/daemon-role-sessions.test.ts` failed: the seam of the moved `bundleWorkflow` is held; restored |
| `node scripts/test-in-electron.mjs test/draft-releases.test.ts test/daemon-drafts.test.ts test/gh-stand-in.test.ts`, in `<scratch>/clone/apps/desktop` with `DRAFTS_QUERY` opening with `mutation(` | 3 files, 24 cases passed: no case fails where the read's call becomes a write (finding 4); restored |
| `node scripts/test-in-electron.mjs test/daemon-drafts.test.ts`, in `<scratch>/clone/apps/desktop` with `pushes: true` for every read that succeeds | 1 case failed, the D6 case, `expected [ …(17) ] to have a length of 10 but got 17`: phase 1's mutant with no verdict is red; restored |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0`, at `<root>` | named `apps/desktop/src/daemon/github.ts` (804, 802 at the merge base), `apps/desktop/src/renderer/index.html` (1762, 1752) and `apps/desktop/test/screenshots-views.ts` (993, 978) |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0`, at `<root>` | three `paired` lines and three `unreached` lines, each judged under *Confirmations* |
