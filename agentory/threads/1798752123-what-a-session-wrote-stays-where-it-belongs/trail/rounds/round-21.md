# Review round 21: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: fdd55c18b against release/next
```

The round reviews phase 7 (#2107) alone. The other ten phases are not built.

## Findings

### 1. A judgment of one repository waits until git has answered the daemon's start in every other repository

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/judgment-worktree.ts:56`, `apps/desktop/src/daemon/judgment-worktree.ts:70`, `apps/desktop/src/daemon/judgment-worktree.ts:106`, `apps/desktop/test/judgment-worktree.test.ts:244`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_judgment.test.ts` in the clone, case B of `## Probes`
```

Why it matters: `start` keeps one promise for the looks into all repositories, and `run` waits for it before it makes a worktree. Where git does not answer in one repository, as on a network volume that is gone, its look ends at the daemon's limit for one git, which is 10 minutes (`apps/desktop/src/daemon/bounded-git.ts` `GIT_LIMIT_MS`). Until then no release of any other repository is proposed, and the window says nothing of why. A release's number waits inside the read of its close, and those reads run one after another (`apps/desktop/src/daemon/daemon-release-close.ts` `queue`), so no release of any repository is closed either. Before this phase neither waited for another repository. A look can only take a worktree of its own repository, so a making has to wait for that one alone. The settle's judgment has it so, by the clone's folder (`apps/desktop/src/daemon/daemon-release-settle-judgment.ts` `cleared`).

What the replaced lines handle, all kept: a look that fails is named in the log and keeps no other look from running; the daemon's close waits for each look; a making takes no worktree of its own daemon for a left one. The head comment of `start` stays true. The fix was run in the clone with the two cases that hold those three, and with the case below.

```diff
--- a/apps/desktop/src/daemon/judgment-worktree.ts
+++ b/apps/desktop/src/daemon/judgment-worktree.ts
@@
-  // The removal of what an earlier daemon left, which each making waits for, so it takes no worktree of this daemon's.
-  private looked: Promise<void> = Promise.resolve();
+  // The removal of what an earlier daemon left, by the repository's folder. A making waits for its own repository's, so that one takes no worktree of this daemon's, and a repository whose git does not answer holds up no other.
+  private readonly looked = new Map<string, Promise<void>>();
@@
   start(): void {
-    this.looked = this.tracked(
-      Promise.all(
-        this.uses.repositories().map(async ({ folder }) => {
-          try {
-            for (const left of await leftSessionWorktrees(JUDGMENT, folder, this.uses.worktreesRoot)) await removeSessionWorktree(JUDGMENT, folder, left);
-          } catch (error) {
-            console.error(`the judgments' worktrees an earlier daemon left in ${folder} were not read: ${wordsOf(error)}`);
-          }
-        }),
-      ).then(() => undefined),
-    );
+    for (const { folder } of this.uses.repositories()) this.looked.set(folder, this.tracked(this.look(folder)));
   }
@@
+  /** Removes what an earlier daemon left in one repository, as `start` states it. */
+  private async look(folder: string): Promise<void> {
+    try {
+      for (const left of await leftSessionWorktrees(JUDGMENT, folder, this.uses.worktreesRoot)) await removeSessionWorktree(JUDGMENT, folder, left);
+    } catch (error) {
+      console.error(`the judgments' worktrees an earlier daemon left in ${folder} were not read: ${wordsOf(error)}`);
+    }
+  }
+
   /** The judgment as `begin` states it. */
   private async run({ id, folder: repo }: Pick<StoredRepository, "id" | "folder">, judged: Judged): Promise<HeadlessSession | null> {
-    await this.looked;
+    await this.looked.get(repo);
--- a/apps/desktop/test/judgment-worktree.test.ts
+++ b/apps/desktop/test/judgment-worktree.test.ts
@@
-    await (subject as unknown as { looked: Promise<void> }).looked;
+    await (subject as unknown as { looked: Map<string, Promise<void>> }).looked.get(repo);
@@ before "begins no session where git makes none"
+  it("begins a judgment of one repository while git does not answer the start's look in another", async () => {
+    const { repo, root, base, remove } = temporaryRepository();
+    const other = temporaryRepository();
+    cleanups.push(remove, other.remove);
+    const { hung } = gitThat(cleanups, base, `[ "$1 $2" = "worktree list" ] && [ "$(pwd -P)" = "$(cd '${other.repo}' && pwd -P)" ]`, "hang");
+    const over = new Promise<void>(() => undefined);
+    const subject = new JudgmentWorktrees({ repositories: () => [{ folder: other.repo }, { folder: repo }], worktreesRoot: root, roleSessions: { beginForRepository: (_id, prompt) => ({ info: { prompt }, over, run: undefined }) as unknown as HeadlessSession } });
+    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
+    try {
+      subject.start();
+      await until(() => (hung().length === 1 ? true : undefined), "the look that git does not answer");
+      const session = await subject.begin({ id: 2, folder: repo }, judged());
+      expect(existsSync(session?.info.prompt ?? "")).toBe(true);
+      for (const pid of hung()) process.kill(pid, "SIGKILL");
+      await subject.close();
+    } finally {
+      log.mockRestore();
+    }
+    expect(linked(repo)).toEqual([]);
+  });
```

```aicd
verdict: fixed f657d4ce0
answer: The looks are kept by the repository's folder, and a making waits for its own repository's alone. The case "begins for one repository while git does not answer the start's look in another" is red where a making waits for every look. The case "is not taken for an earlier daemon's" passed without any wait for the look in a run of this pass, since its held listing ended after 1.5 s. Commit f7398cc3f has the case let the listing go itself, and it is now red without the wait. Cases that drive another program: `apps/desktop/test/judgment-worktree.test.ts` "begins for one repository": the begin stands on the look git does not answer, shown reached by the wait for the hung program; the last read stands on `subject.close`; `apps/desktop/test/judgment-worktree.test.ts` "is not taken for an earlier daemon's": the begin stands on the held listing, shown reached by the wait for the folder `listed`; the reads stand on the look's end, shown reached by `looked`, and on `subject.close`
```

### 2. No case holds that a worktree is removed where the daemon's close ends its reads during the removal

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/session-worktrees.ts:55`, `apps/desktop/test/judgment-worktree.test.ts:270`
evidence: executed `node scripts/test-in-electron.mjs test/judgment-worktree.test.ts -t "is removed also where"` in the clone, with the break of `gaps.md` row 5 and without it
```

Why it matters: this answers row 5 of `gaps.md`, and a case is owed. The phase added `hooks: "none"` to `removeSessionWorktree` for a defect it had seen: the daemon's close ended the reading of git's configuration, the removal was then refused, and the worktree stood until the next start. With the break no case fails, so the next edit can take the repair out, for a settle's worktree too. The case needs no timing. The reading is under way from the turn the removal is called in, so the case ends the reads in that same turn. With the break it is red at its last line, with the log's line "git worktree remove was ended as Owlery's daemon closed". Without the break it passes.

```ts
// apps/desktop/test/judgment-worktree.test.ts, before "begins no session where git makes none"
import { makeSessionWorktree, removeSessionWorktree } from "../src/daemon/session-worktrees"; // in place of the import of makeSessionWorktree alone
import { closeEnded, endReads, namesUnderWay } from "../src/daemon/under-way";

  it("is removed also where the daemon's close ends its reads while the removal reads the configuration for the hooks it turns off (S24)", async () => {
    const { repo, root, remove } = temporaryRepository();
    cleanups.push(remove, closeEnded);
    const folder = await makeSessionWorktree(JUDGMENT, repo, root, "HEAD", { env: environment() });
    const removing = removeSessionWorktree(JUDGMENT, repo, folder);
    // The reading is under way from the turn the removal was called in, so the reads end during it.
    expect(namesUnderWay()).toEqual(["git config"]);
    endReads();
    await removing;
    expect([existsSync(folder), linked(repo)]).toEqual([false, []]);
  });
```

```aicd
verdict: fixed f657d4ce0
answer: The case "is removed also where the daemon's close ends its reads while the removal reads the configuration for the hooks it turns off" is added as given. It is red without `hooks: "none"` in `removeSessionWorktree` and passes with it, which closes row 5 of `gaps.md`. Cases that drive another program: `apps/desktop/test/judgment-worktree.test.ts` "is removed also where the daemon's close ends its reads": the end of the reads stands on the reading under way, shown reached by `namesUnderWay` in the same turn; the read stands on the removal the case awaits
```

### 3. The release note and the policy say the session has the committed files alone, and git there still gives the repository's stashes and other commits

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md:1`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md:13`, `docs/architecture.md:694`, `docs/architecture.ko.md:694`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_judgment.test.ts` in the clone, case D of `## Probes`; `git grep -n -i "no uncommitted change\|커밋하지 않은 변경도" -- docs`, which prints the two lines of `docs/`
```

Why it matters: a linked worktree shares the clone's store of objects. No ignored file stands in the worktree, so the issue's *Done when* is met. But git there reads each commit the clone holds, and a stash is one. A stash can hold uncommitted changes, and it holds ignored files where the person stashed those too. The title of the release note says "the committed files of your repository alone", and the policy gives "no uncommitted change" as what keeps the grounds clean. A person who reads either takes a stash for out of reach. The base gave the same, so the code stands, and the two texts name the limit. The search is a sample: a statement in other words escapes it. The title is such a one, found by reading.

```text
changelog.md, line 1:
# Changelog: a release is proposed where no ignored file of your repository stands

changelog.md, one more item under "What to know", after the one on `CLAUDE.md`:
- The agent can still read what git keeps of your repository: its history, its other branches and your stashes. A file git ignores is in none of them unless you once committed it, or stashed it with the ignored files.

docs/architecture.md, line 694, after "and no uncommitted change.":
Git's store is the repository's own, so a command there can still read its other commits, a stash among them.

docs/architecture.ko.md, line 694, after "아직 커밋하지 않은 변경도 없습니다.":
다만 git의 저장 공간은 저장소의 것이므로, 거기서 돌리는 명령도 스태시를 포함한 다른 커밋은 읽을 수 있습니다.
```

```aicd
verdict: fixed f657d4ce0
answer: The release note's title says what does not stand in the folder, and one more item says that git there still reads the history, the other branches and the stashes. Both editions of the policy say the same after the sentence on what the worktree holds. `git grep -n -i "no uncommitted change\|커밋하지 않은 변경도" -- docs` prints those two lines alone, each now followed by that sentence. The cure is #2247.
```

## Confirmations

What matched: whether the change does what the issue asks. Yes, in each case its words cover: the proposal and the number, a command and a file tool, an ignored, an unknown and a changed file, and `.env` against any other name. Both callers begin their session through `JudgmentWorktrees.begin`, and `beginForRepository` takes no default folder any more. The worktree is made with no hook. The sandbox's rules follow the folder: the `.env` files of the worktree alone are given back, and those of the main checkout stay refused to commands. A link the commit holds to a path inside the repository leads nowhere in the worktree, and one to a refused file is refused. The session's environment names no folder of the main checkout. The comment of `beginForRepository` and both editions of `docs/architecture.md` say what the session reads and runs, but for finding 3. That a read of any other ignored file at the main checkout's own path asks, rests on Claude Code and is under `## Not judged`.

What matched: whether what worked before still works. Yes, but for finding 1. The settle keeps its name, its lock, its limit and signal for the making, and its look by the clone. Its removal and its list now run under the daemon's limit for one git in place of the release's, and the removal runs no hook. A close goes on after a worktree that could not be made, and a proposal is answered with git's words. A person's word during the making keeps a session from beginning. The ledger, the account, the budget and the queue are those of before.

What matched: whether the tests protect the change, but for finding 2. The seams are the daemon's start and close, the two callers' `ended`, `owed` and `begun`, `session.leave`, and the settle's use of `session-worktrees.ts`. The build's breaks hold the first three groups, and `apps/desktop/test/release-settle-worktree.test.ts` holds the last by its limit, its close, its list and its removal.

What the removal can take: a worktree git lists in the repository, locked with the judgment's reason, with the judgment's start of a name, in the repository's folder of this daemon's folder of worktrees. The person makes none such. A work item's folder takes its name from a title and never opens with a dot, a ready worktree has another name and another reason, and the sweep of ready worktrees goes by its own reason. The window lists work items from Owlery's store and not from git's list, so a judgment's worktree is in no list of the window. It holds no branch, so no branch is left behind and none is taken for in use.

Two daemons that share one folder of worktrees and one repository: the limit stands. A person comes to it with two apps on two user data folders, both at the default folder of worktrees and both keeping the repository, where the second starts while the first judges. The second takes the first's worktree (case C of `## Probes`). The loss is the judgment: the session's reads fail from then on, and it can still answer, from its prompt alone. No file, branch or commit of the person's goes. The settle has had the same since it was built.

Case candidates, by `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`:

- `release-number.test.ts:113` beside `release-proposal.test.ts:131`: both stand, since each prompt has its own text for an absent input, and the proposal's has the ledger's costs beside.
- `release-number.test.ts:75` beside `release-opening.test.ts:145`: both stand, since one reads a prompt and the other a milestone, each through its own unit.
- `release-number.test.ts:97` beside `release-proposal.test.ts:111`: both stand, since the two first lines are two texts that this phase changed, each in its own module.

Cases that drive another program:

- `apps/desktop/test/judgment-worktree.test.ts` "holds the files of the main checkout's commit alone": the read of what the session saw stands on its end, shown reached by `session.ended`; the reads of the hook and the checkout's status stand on the removal, shown reached by `gone`
- `apps/desktop/test/judgment-worktree.test.ts` "goes once the session failed": each read of a removal stands on git's list, shown reached by `gone` and by the wait in `none`
- `apps/desktop/test/judgment-worktree.test.ts` "stands until the process of a stopped session": the stop stands on the run, shown reached by `session.started`; the read that the folder stands stands on a later judgment's whole removal, shown reached by `gone`; the queue stands on the cap, shown reached by the daemon's `done`
- `apps/desktop/test/judgment-worktree.test.ts` "is gone once the daemon has closed": the close stands on three sessions, shown reached by `session.started`, the wait for the second start and the states read; the reads stand on `d.close`. Its pause of 1 s can only let a wrong removal through, and fails no right one
- `apps/desktop/test/judgment-worktree.test.ts` "is removed at the next daemon's start": the read of the refusals stands on both lines of the log, shown reached by the wait for them; the last read stands on the whole look, shown reached by the daemon's close
- `apps/desktop/test/judgment-worktree.test.ts` "is not taken for an earlier daemon's": the read stands on the look's end, shown reached by `looked`. Its 1.5 s can only let a wrong order through
- `apps/desktop/test/judgment-worktree.test.ts` "is taken back where the daemon closes" and "begins no session where git makes none": each read stands on a promise the case awaits
- `apps/desktop/test/daemon-release-proposal.test.ts` "begins no session for an ask withdrawn while git makes": the withdrawal stands on git's hang, shown reached by the wait for it; the reads stand on the program's end and the close, shown reached by `ended` and `d.close`
- `apps/desktop/test/daemon-release-proposal.test.ts`, its other changed cases: each read stands on the daemon's message, shown reached by `c.message`
- `apps/desktop/test/daemon-release-number.test.ts` "keeps the planned number with its sentence" and the case of the first close: each read stands on the release's state, shown reached by `run.release`
- `apps/desktop/test/daemon-release-number.test.ts` "keeps nothing where the daemon's close ended the making": the close stands on the making, shown reached by the wait for it
- `apps/desktop/test/daemon-role-sessions-repository.test.ts`, its changed cases: each read stands on the session's end or the machine's message, shown reached by `endOf` and `c.message`
- `apps/desktop/test/role-session-proposal.test.ts` and `apps/desktop/test/role-session-release-number.test.ts`, with `apps/desktop/test/role-session-judged.ts`: the reads stand on the session's end and on the removal, shown reached by the wait for the state and by `removed`
- none in `apps/desktop/test/release-number.test.ts`, `apps/desktop/test/release-proposal.test.ts`, `apps/desktop/test/role-bundle-texts.test.ts`, `apps/desktop/test/claude-roles.test.ts`: texts; `apps/desktop/test/fixtures/sample-cli.sh`: the words by which the screenshot run's stand-in knows the prompt

One subject: `apps/desktop/src/daemon/daemon-role-sessions.ts` still holds the headless sessions alone, since the 13 lines are the session's own end, `over`, and the worktree stands in modules of its own.

## Nits

| What differs | Location |
|---|---|
| The row of `apps/desktop/test/release-number.test.ts` reads `stands`, and the build rewrote the prompt's first line there and in `release-proposal.test.ts` | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/design.md` *R3 where the orchestrator judges for a repository, and what it can read* |
| H4 has a daemon remove each worktree that bears the name and the reason. The build removes those below its own folder of worktrees, in the repositories it keeps, which is the narrower and the safer of the two | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/design.md` *Data & interfaces* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| That Claude Code asks before it reads an ignored file at the main checkout's own path, by a command and by a file tool, while it works in a worktree of that same repository. The run behind F12 showed it for another repository | `gaps.md` rows 1 and 2, `changelog.md` line 8 | the orchestrator, with the run of row 1, whose first case reads exactly that |
| Which of git's own commands Claude Code runs there without asking, which finding 3 takes from its documented behaviour | `docs/architecture.md` line 694 | the orchestrator, where it wants it shown by the same run |
| The proposal's views of the screenshot run | `gaps.md` row 3 | the orchestrator |
| The suite, the lint and the typecheck, and the typecheck of the cases and the fix given above | `gaps.md` row 4 | the orchestrator, by the fix pass's commands and the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_judgment.test.ts`, case B: two repositories, git's `worktree list` held in one, a judgment begun in the other | Red at the target: the judgment still waited after 10 s. It began once the held git was ended |
| The same run, case C: the subject of a second daemon started on the same folder of worktrees while a session of the first stands | The first's worktree was gone, and the main checkout's status was clean |
| The same run, case D: an ignored file stashed in the main checkout, then a judgment's worktree made | The file did not stand in the worktree, and git's history read there gave its text |
| `node scripts/test-in-electron.mjs test/judgment-worktree.test.ts -t "is removed also where\|begins a judgment of one\|is not taken for"`, with finding 1's fix, both new cases and the break of `gaps.md` row 5 | 1 failed: "is removed also where the daemon's close ends its reads", at its last line. 2 passed |
| The same command with the break taken back | 3 passed |
| `node scripts/test-in-electron.mjs test/test_tmp_judgment.test.ts test/judgment-worktree.test.ts -t "A: goes\|B: begins\|is not taken for\|is taken back\|is removed at the next"`, with finding 1's fix | B and the three cases of the look passed. A, an earlier form of finding 2's case with the break still in, failed on a wait for a git that is not started there, and was written again as finding 2 gives it |
