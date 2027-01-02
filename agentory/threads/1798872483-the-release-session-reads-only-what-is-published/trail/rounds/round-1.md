# Review round 1: 1798872483-the-release-session-reads-only-what-is-published

```aicd
target: 00b428db4 against origin/release/next
```

`<scratch>` below is this round's scratch folder, `<clone>` a clone of the repository there at the target and `<base>` one at 23cbe4525. `M` is the main checkout of a probe. Every secret a probe read is a made-up word.

## Findings

### 1. The start of a second daemon deletes the repository in which another daemon's judgment is working

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/judgment-worktree.ts:117`, `apps/desktop/src/daemon/judgment-worktree.ts:26`, `apps/desktop/src/daemon/judgment-worktree.ts:122`, `apps/desktop/test/judgment-worktree.test.ts:175`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_two.test.ts` in `<clone>/apps/desktop` and in `<base>/apps/desktop` (its row in Probes)
```

Why it matters: the start's look takes every folder `.owlery-judgment-<8 digits>` below Owlery's folder of worktrees that this daemon did not make itself. It asks neither who made the folder nor whether its maker still runs. That folder of worktrees is not the daemon's own. Without `OWLERY_WORKTREES` it is `~/.owlery/worktrees` for every daemon of the person (`apps/desktop/src/daemon/worktrees.ts:35`), whatever run folder each has.

In the probe, daemon A had a judgment working. Daemon B started on a run folder of its own and the same folder of worktrees, and kept no repository. A's folder was gone, while its session still read `working`. At the base the same order of events leaves A's folder, since the base read git's list of the repositories B keeps. So this is new with the change.

A person comes to it in three ways:

- They have a packaged Owlery and one started from a checkout, or a second one with `--user-data-dir`.
- An agent starts the app as `docs/architecture.md:1010` tells it to, with `--user-data-dir` and no `OWLERY_WORKTREES`.
- The suite runs on their Mac. `apps/desktop/test/daemon-run.ts:87` gives a daemon no `worktreesRoot` of its own, and many cases name none, such as those of `apps/desktop/test/daemon-accounts.test.ts`. The probe read that such a daemon's folder is the person's `~/.owlery/worktrees`.

The session should then find no document to read, which no run here showed with a real one. The release keeps its planned number, or takes one that was weighed without the repository's own rule, and nothing tells the person why.

The frame asks for the removal "once the next daemon that keeps the same folder of worktrees has started" (S6), and H1 makes each such folder "Owlery's to remove". Neither thinks of a daemon that runs beside. The tree has the rule already in two places. `apps/desktop/src/daemon/scratch-folders.ts` takes a folder "only where nothing is left to doubt, since a session at work loses its files with it". `apps/desktop/src/daemon/gate-folders-left.ts` reads the maker's process id from the name and asks `run-makers.ts#makerGone`.

The fix puts the maker into the name, so a daemon killed before it writes anything still leaves a folder that the next one knows. What the replaced test of the name handled stays: another prefix, another length, capitals, a link and another place are left. H1, `changelog.md` and the sentence "The next daemon removes at its start one that a killed daemon left" of `docs/architecture.md` with its Korean edition state the old shape or the old rule, and the fix pass owes them. No published release made a folder of the old shape.

```ts
// apps/desktop/src/daemon/judgment-worktree.ts
import { makerGone } from "./run-makers";

/** The start of the name of a judgment's folder, whose dot keeps it apart from every folder a title's slug gives. The id of the process that made the folder, a hyphen and eight hexadecimal digits follow it. A later daemon knows a folder that was left by its name alone, so the name does not change. */
export const JUDGMENT_PREFIX = ".owlery-judgment-";

/** Whether a name is that of a judgment's folder whose maker no process is any more. Another daemon of the person's can keep the same folder of worktrees, and its judgment would lose its files. */
const isLeft = (name: string): boolean => {
  const maker = name.startsWith(JUDGMENT_PREFIX) ? /^([1-9][0-9]*)-[0-9a-f]{8}$/u.exec(name.slice(JUDGMENT_PREFIX.length)) : null;
  return maker !== null && makerGone(Number(maker[1]));
};

// in look(): `isLeft(entry.name)` in the place of `isJudgment(entry.name) && !this.own.has(entry.name)`.
// A folder of this daemon's own names this process, which runs, so `own` can go.

// in run():
const name = `${JUDGMENT_PREFIX}${String(process.pid)}-${randomBytes(4).toString("hex")}`;

// The cases: a folder that names the process of a program the case started stays
// while that program runs, and goes at the start after the program ended.
// The cases at judgment-worktree.test.ts:76, :182 to :186 and :218 take the new shape.
```

```aicd
verdict: fixed 0aa79c689
answer: Not by the process's id in the name, but by a lock of macOS's on the folder itself, as `run-folder-hold.ts` takes one on the run folder. The system frees it however the daemon ends, so no id given out again can keep a left folder, and the name stays as it was, so a folder an earlier build left is taken too. What the replaced lines handled: another prefix, length or case of the name, a link and another place are left, held by "is removed at the next daemon's start"; the daemon's own folder is left, held by "is not taken for an earlier daemon's", now by the lock and no more by the set `own`. New: a folder held by a daemon beside it stays ("stays while the daemon that made it works in it"), one whose removal failed is held no more ("is held no more once its removal failed"), and one whose holder was killed is free ("is another process's until that one was killed"). The window between the folder's making and its lock is opened by the case "is taken on a folder as it is made", which has a look remove the folder there once and hold it there once. On a disk that takes no lock no look removes a folder, and the log names each. That answer was shown with the code the system gives, not on such a disk. Mutants: eight of `held-folder.ts` red; four of `judgment-worktree.ts`, of which the one that never frees the lock survived until the case on the failed removal turned it red. Cases that drive another program: `apps/desktop/test/held-folder.test.ts` "is another process's until that one was killed": the first read stands on the holder's lock, shown reached by the wait for the file it writes after it; the second stands on its end, shown reached by `untilGone`; `apps/desktop/test/judgment-worktree.test.ts` "stays while the daemon that made it works in it": the reads stand on the end of the second daemon's look, shown reached by its awaited close; `apps/desktop/test/judgment-worktree.test.ts` "is held no more once its removal failed": the second start stands on the failed removal, shown reached by the wait for its line in the log, and the last read on `gone`; none in the other cases of `apps/desktop/test/held-folder.test.ts`: calls in this process.
location: `apps/desktop/src/daemon/held-folder.ts`, `apps/desktop/src/daemon/judgment-worktree.ts`, `apps/desktop/src/daemon/commit-repository.ts`, `apps/desktop/test/held-folder.test.ts`, `agentory/threads/1798872483-the-release-session-reads-only-what-is-published/frame/design.md`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798872483-the-release-session-reads-only-what-is-published/changelog.md`
```

### 2. Another repository kept in Owlery gives out its stashes where it is the home, or where its git folder stands apart

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/unread-checkouts.ts:41`, `apps/desktop/src/daemon/daemon-role-sessions.ts:467`, `docs/architecture.md:164`, `docs/architecture.ko.md:164`, `agentory/threads/1798872483-the-release-session-reads-only-what-is-published/changelog.md:8`, `apps/desktop/test/unread-checkouts.test.ts:153`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts` in `<clone>/apps/desktop`, its case "others" (its row in Probes)
```

Why it matters: only the judged repository's git folder is refused by its own path. Every other kept repository is refused by its checkout's path alone. Where another kept repository is the person's home, as a repository of their settings is, `placesOf` leaves the whole path out and nothing of it is refused, its `.git` among it. Where another one's git folder stands apart from its checkout, the checkout is refused and the git folder is not. In both, a command of the judgment printed a file out of the stash under the launch's own lists.

S4 says "other repositories and work items in Owlery / When a command of the judgment reads in one of their folders / Then the system refuses it". *Cases left out* has the home for the judged main checkout alone. `docs/architecture.md:164` says of any "main checkout that is the home" that "the system refuses its git folder there", which is false for one that is not judged. `changelog.md` says macOS refuses every file "of every other repository you keep in Owlery", and its exception under "What to know" names only "the checkout".

The weight is `must` because a promise and a policy sentence of the change do not hold. The harm is rare and no worse than at the base: the daemon still refuses each command that asks. The fix costs one git for each repository Owlery keeps, as a judgment starts. A repository whose folder is gone must not stop the judgment, so its git folder is then taken to stand inside it. The judged one still throws.

```ts
// apps/desktop/src/daemon/unread-checkouts.ts
// `checkouts` are the main checkouts Owlery keeps, `kept` those with the folder of worktrees and each work item's.
export async function checkoutReads(folder: string, home: string, kept: readonly string[], checkouts: readonly string[], needed: readonly string[]): Promise<CheckoutReads | null> {
  const main = madeFrom(realpathSync(folder));
  if (main === null) return null;
  // A checkout that is the home is not refused whole, and a git folder can stand apart from its checkout, so each is named itself.
  const stores = await Promise.all(checkouts.map((checkout) => gitFolderOf(checkout).catch(() => join(checkout, ".git"))));
  const unread = outermost(placesOf([...kept, main, await gitFolderOf(main), ...stores], home));
  return { unread, again: heldIn(unread, placesOf(needed, home)) };
}

// apps/desktop/src/daemon/daemon-role-sessions.ts, in commandsOf
whole = await checkoutReads(cwd, home, kept, this.store.repositories().map(({ folder }) => folder), this.options.bundleDir === undefined ? [] : [this.options.bundleDir]);

// The cases owed: another kept repository that is the home, and one made with --separate-git-dir,
// each with its git folder among `unread`, and one whose folder is gone, which stops nothing.
```

```aicd
verdict: fixed 0aa79c689
answer: The git folder of each repository Owlery keeps is refused by its own path, and one that is gone holds up no judgment. Beyond the record's fix, a repository that is the home or a folder above it is refused whole, the judged one and any other, so *Cases left out* has no row any more and went. A probe under `/usr/bin/sandbox-exec` showed what the session needs back: its own folder, the folder of its names of programs, the role bundle and the shell snapshots, each of which the launch gives back. With these, zsh and bash started, the session's git, `git status`, `cat`, `grep`, `find`, `awk`, `mktemp` and `python3` ran, and each file of the home was refused. bash prints one line that it may not read `.bashrc`. Claude Code's temporary folder stands outside the home. The one place left out is the disk's own top, whose git folder is refused. A compiled program in a refused folder still starts by its full path, and in zsh by its name, so the policy and the changelog now say it of a script alone. `trail/phases/phase-2.md` *Gaps of the frame filled* still says "a program there does not start". Claude Code itself with the home refused is a new open row of `gaps.md`, for `pnpm run role:run:proposal`, whose second session is now refused the home too. Mutants: six of `unread-checkouts.ts`, all red. Cases that drive another program: none in `apps/desktop/test/unread-checkouts.test.ts`: the new cases run each command and each git to its end; `apps/desktop/test/role-session-proposal.test.ts` "reads the files of the main checkout's commit": the added command stands on the second session's end, as the others do, and was type-checked alone.
location: `agentory/threads/1798872483-the-release-session-reads-only-what-is-published/frame/design.md`, `agentory/threads/1798872483-the-release-session-reads-only-what-is-published/frame/plan.md`, `agentory/threads/1798872483-the-release-session-reads-only-what-is-published/frame/grounding.md`, `agentory/threads/1798872483-the-release-session-reads-only-what-is-published/gaps.md`, `apps/desktop/test/role-session-proposal.test.ts`
```

### 3. Four sentences say more than the tree holds, two of them in the changelog's first lines

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798872483-the-release-session-reads-only-what-is-published/changelog.md:1`, `agentory/threads/1798872483-the-release-session-reads-only-what-is-published/changelog.md:3`, `docs/architecture.md:179`, `docs/architecture.ko.md:179`, `apps/desktop/src/daemon/daemon-parts.ts:147`
evidence: executed `git grep -n -F -e "nothing else of yours" -e "your other folders" -e "may not read that file" -e "The worktrees the orchestrator judges" -- .` and `git grep -n -e "그 파일을 읽을 수 없으면" -- docs`, which print the places of `location:`; read `apps/desktop/src/daemon/session-path.ts:87`, `apps/desktop/test/session-path.test.ts:114`
```

Why it matters: a person reads the changelog to learn what an agent can reach, and a promise of more than the tree holds is the one sentence there that can hurt them.

1. The changelog's title says the agent reads "the commit and nothing else of yours". The system refuses it the folders Owlery keeps, and leaves the rest of the home and of the disk readable, a repository Owlery does not keep among them. The policy says so itself.
2. The changelog's first paragraph ends "macOS keeps its commands out of your other folders". The same holds.
3. `docs/architecture.md:179` says the session's `git` is "macOS's `/usr/bin/git` where the commands may not read that file". Where the main checkout's git stands in a refused folder, `gitOfMain` leaves that folder out of `PATH` and takes the next git there, as `test/session-path.test.ts` holds and as `changelog.md` says under "What to know". macOS's own comes only after that.
4. The comment in `daemon-parts.ts` still says the orchestrator judges for a repository in "worktrees". R1 of the frame lists the file's import alone.

The search is a sample: a sentence that says the same in other words escapes it. The round read the rest of `changelog.md`, both editions of the paragraphs the diff changes, and the orchestrator's definition, and found no other.

```text
changelog.md:1
# Changelog: the agent that judges a release reads one commit, and none of your other work in Owlery

changelog.md:3, the last sentence
It now works in a small repository of its own, and macOS keeps its commands out of every other folder you keep in Owlery.

docs/architecture.md:179, in the place of "It is macOS's `/usr/bin/git` where the commands may not read that file."
A folder of `PATH` that the commands may not read is not asked, so the next git on that `PATH` is taken, and macOS's `/usr/bin/git` where none is left that they may read.

docs/architecture.ko.md:179, in the place of "명령이 그 파일을 읽을 수 없으면 macOS의 `/usr/bin/git`을 띄웁니다."
명령이 읽을 수 없는 `PATH`의 폴더에는 묻지 않고 그다음 폴더의 git을 쓰며, 읽을 수 있는 git이 없으면 macOS의 `/usr/bin/git`을 띄웁니다.

daemon-parts.ts:147
/** The repositories of one commit the orchestrator judges for a repository in, at a release's proposal and at a release's number: each one's making, its session's begin and its removal. */
```

```aicd
verdict: fixed 43437bce7
answer: The four texts stand as the record gives them, the one of `daemon-parts.ts` in 0aa79c689. The two commands of `evidence:` ran again at 81a665864 and print no place but this record. The changelog also says now that what a person does not keep in Owlery is refused only where a command asks first.
```

### 4. No case fails where the judgment's repository is made without the person's own environment

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/judgment-worktree.ts:126`, `apps/desktop/test/judgment-worktree.test.ts`
evidence: executed `agentic mutate apps/desktop/src/daemon/judgment-worktree.ts` with the pair of the Probes row, over `judgment-worktree` and `daemon-release-proposal`: the mutant survived
```

Why it matters: the git that makes the repository runs with the environment of the person's login shell, which the two callers read for it. The app is mostly started from the Finder, whose environment holds neither the login shell's `PATH` nor its agent of SSH keys. With `judged.env` taken out at this line, a clone that leaves out objects cannot fetch them, and a version manager's git is not found, so a release keeps its planned number. `commit-repository.test.ts` holds what the making does with an environment it is given. That the judgment gives it the person's is held by nothing: both files passed with the daemon's own environment in its place.

```ts
// A case for apps/desktop/test/judgment-worktree.test.ts, beside "begins no session where the repository cannot be made".
// `standInAsStarted` is of ./stand-ins.
it("is made by the git of the environment the judgment is given, and not of the daemon's own", async () => {
  const { base, judge, gone } = await keeping();
  const bin = join(base, "bin");
  mkdirSync(bin);
  standInAsStarted(join(bin, "git"), `echo "$*" >> '${join(base, "asked")}'; PATH='${process.env.PATH ?? ""}' exec git "$@"`);
  const { folder } = await judge({ env: { ...environment(), PATH: `${bin}:${process.env.PATH ?? ""}` } });
  expect(readFileSync(join(base, "asked"), "utf8")).toContain("fetch");
  await gone(folder);
});
```

```aicd
verdict: fixed 0aa79c689
answer: The record's case stands in `apps/desktop/test/judgment-worktree.test.ts`. With the daemon's own environment in the place of the judgment's it is red. Cases that drive another program: `apps/desktop/test/judgment-worktree.test.ts` "is made by the git of the environment": the read stands on the end of the making, shown reached by the awaited judgment, and the folder's removal is waited for by `gone`.
```

## Confirmations

What matched: whether the change does what the issue asks. A command that reads the main checkout's ignored file is refused by its full path, by `..`, through a link the commit holds, by the firmlink of the data volume, in capitals, by the volume's inode path, after a `cd`, and by a copy or a hard link (the probe's "spellings", run here, beside the build's cases). The stash is refused through `-C`, `--git-dir`, a fetch of the main checkout, `GIT_ALTERNATE_OBJECT_DIRECTORIES` and an `alternates` file the session writes. The session's own repository names no other store, so the clone's objects are reached from nowhere in it. A file a filter would fill from `.env` reads as its committed text, which the issue's comment asks (`apps/desktop/test/commit-repository.test.ts:118`). The judged checkout that is the home is a row of *Not judged*.

What matched: whether what worked before still works, but for finding 1. A folder name with a space, both kinds of quote, `$`, `;`, a colon, a leading dash or Korean makes a repository whose files and git the session reads (the probe's "names"). `core.fsmonitor`, `submodule.recurse` with `submodule.active`, `core.sparseCheckout`, `safe.bareRepository=explicit`, and a default of reftable and SHA-256 in the person's configuration each leave the making whole (the probe's "person"), and git's monitor of the folder ends as the folder goes. A kept repository is never a linked worktree and never bare, since `worktree-repository.ts#repositoryOf` keeps the main checkout and refuses a bare one. The sessions of a work item and the settler's are given the base's lists, since `checkoutReads` gives null for them. A person's `claude` in a refused folder still starts, because the daemon starts it outside the sandbox. A `git` there gives way to the next one. A `node` there starts in no command of this session, which is told to run none.

What matched: whether the tests protect the change. The round broke the two seams no claim of the build holds, what a judgment hands to the making: its signal is held, and its environment is finding 4. The build's own mutation claims were read as claims. In `commit-repository.ts`, `GIT_TERMINAL_PROMPT` and the environment of the one `rev-list` survive a break too. Neither changes what a person gets: git's start has no terminal to ask on, and the commit's name is read from the clone alone.

What matched: the `git` script gives up the person's configuration, so a session loses aliases, `core.excludesFile`, a proxy and `safe.directory`. None is needed in a folder the daemon made for the same user with no remote, the system's own file of git's configuration is still read, and the changelog says that none of the person's settings is used.

What matched: the two gaps the build filled. Without the examples left out, `<folder>/**/.env.example` read again would win over a folder refused whole, so the choice holds S3. The policy, in both editions, and the changelog say it.

Judged from `case-candidates.mjs --new origin/release/next`:

- `paired`, `release-number.test.ts:97` and `release-proposal.test.ts:111`: both stand. Each holds the whole text of one of two prompts, and the two share their first line alone.
- `unasserted`, `commit-repository.test.ts:194`: it stands. Its assertions are in `holdsOnly`, and each row is a kind of clone that a setting of the fetch exists for.

One subject: `apps/desktop/src/daemon/adapters/claude.ts` is still the Claude adapter alone; its five new lines call `session-path.ts` and say what they give.

One subject: `apps/desktop/src/daemon/daemon-role-sessions.ts` still holds the life of role sessions; its seven new lines ask `unread-checkouts.ts` and join its answer to the lists.

Cases that drive another program:

- `apps/desktop/test/unread-checkouts.test.ts` "are refused by the system in the main checkout": the read of the launch and every command stand on the session's start, shown reached by the wait at line 96 for a file the stand-in moves into place whole; each command runs to its end before its read; the answer stands on the session's end, shown reached by the await at line 133; the folder's removal is waited for at line 135.
- `apps/desktop/test/judgment-worktree.test.ts` "is a repository of its own that holds": what the session saw stands on its end, shown reached by the await at line 78; the removal is waited for at line 85.
- `apps/desktop/test/judgment-worktree.test.ts` "goes once the session failed", "stands until the process" and "is gone once the daemon has closed": each read of a folder that went stands on its removal, shown reached by `gone`, by the wait at line 102 or by the awaited close at lines 150 and 170; the second start stands on the adapter's call, waited for at line 167.
- `apps/desktop/test/judgment-worktree.test.ts` "is removed at the next daemon's start", "is not taken for an earlier daemon's" and "is taken back where the daemon closes": each read stands on the end of the look or of the making, shown reached by the awaited close at lines 200, 209 and 246 and by the wait at line 226.
- `apps/desktop/test/judgment-worktree.test.ts` "begins no session where the repository cannot be made": the reads stand on the refused making, shown reached by the awaited rejection.
- `apps/desktop/test/commit-repository.test.ts` "is not made from a checkout with no commit": the abort stands on a fetch that hangs, shown reached by the wait at line 252; each other read stands on the end of the awaited making, in this case and in every other of the file.
- `apps/desktop/test/claude-program.test.ts` "is the main checkout's pick in a repository": the reads of the log stand on the session's end, shown reached by the awaited `session`.
- `apps/desktop/test/session-path.test.ts` "start, in a repository Owlery made": each read of the script stands on the awaited `namesFor` before it.
- `apps/desktop/test/daemon-release-proposal.test.ts` "begins no session for an ask withdrawn": the withdrawal stands on the fetch of the making, shown reached by the wait at line 329; the read of the folder stands on the awaited close.
- `apps/desktop/test/release-settle-worktree.test.ts` "is removed also where the daemon's close ends its reads": the end of the reads stands on the read of the configuration, shown under way by the assertion before it; the last read stands on the awaited removal.
- `apps/desktop/test/role-session-proposal.test.ts` "reads the files of the main checkout's commit": the two repositories stand on the daemon's `done`, waited for at lines 119 and 121; the reads of each session stand on its end, waited for at lines 140 and 171, and on its folder's removal, waited for at lines 141 and 172; the last reads stand on the awaited close and on the wait at line 195.
- `apps/desktop/test/role-session-release-number.test.ts`, its run with a real session: the reads of a start stand on the session's end and on the awaited `removed`.
- `apps/desktop/test/role-session-judged.ts`: each git of a start runs to its end before the session starts; `removed` waits until no folder stands, and `lettingRun` answers a command on the event that asks for it.
- `apps/desktop/test/launch-sandbox.ts` `commanded`: runs one command to its end.
- none in `apps/desktop/test/daemon-release-number.test.ts`, `apps/desktop/test/daemon-role-sessions-repository.test.ts`: words of titles and comments, and the name of a constant; `apps/desktop/test/credential-places.test.ts`: a list of places; `apps/desktop/test/release-number.test.ts`, `apps/desktop/test/release-proposal.test.ts`, `apps/desktop/test/role-bundle-texts.test.ts`: the text a case expects

## Nits

| What differs | Location |
|---|---|
| The row gives the rewrite to "the builder of phase 2", which has ended. #2290 is open and no pull request names it. The row should read: "The head comment of `apps/desktop/src/daemon/worktree-starts.ts` still says that a git for a folder in no linked worktree starts in the folder itself. For a judgment's repository it starts in the main checkout that repository was made from. Issue #2290 rewrites that file. The orchestrator hands the sentence to #2290's builder where this work merges first, and otherwise has it rewritten here as the branch takes the base." | `agentory/threads/1798872483-the-release-session-reads-only-what-is-published/gaps.md` *Not done* |
| The row lets the head of `claude-roles.ts` stand since "what it says of `.env` files stays true". It tells every role that an example, such as `.env.example`, is read anywhere, and a judgment now reads its own repository's alone. The session is told to run no command, so nothing follows from it. | `agentory/threads/1798872483-the-release-session-reads-only-what-is-published/frame/design.md` *R3 which reads a judgment's commands are refused* |
| The limit on a folder name with `*`, `?` or `[` is given as the base's own. One part is new: the folder of worktrees is now refused, and a session's folder whose path holds such a name is not read again, so a command there reads nothing of its own repository (the probe's "names"). | `agentory/threads/1798872483-the-release-session-reads-only-what-is-published/trail/phases/phase-2.md` *Limits* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the judged main checkout that is the person's home may stay as it is. The issue's first *Done when* item is not met in it: a command under the launch's lists read a file of it, and only the daemon's refusal of a command that asks stands before it. The row reads `chosen`, by the orchestrator, and no answer of the owner's is quoted. By the plugin's rule on a case the frame leaves out, that passes the case only as a deferral or by the owner's words. The spawn prompt holds a rare, named limit no worse than the base for no finding, so the round opens none. | `frame/design.md` *Cases left out* | the orchestrator, before the inspector reads the same rule; the owner where the item is to be cut |
| What Claude Code itself writes into the sandbox from the launch's lists. The round's probes ran the profile of `apps/desktop/test/launch-sandbox.ts`, which is a reading of its public source | `gaps.md` row 5 | the orchestrator, with `pnpm run role:run:proposal` |
| A real session's judgment of a number and of a proposal in such a repository | `gaps.md` rows 2 and 3 | the orchestrator, with its two runs |
| The whole suite, the lint and the typecheck, labelled `unverified` by the build, and honestly so | `gaps.md` rows 1 and 4 | the broad run |
| The time and the disk of a judgment in a repository larger than the one `frame/grounding.md` F6 measured, and a disk that is really full. Read alone: each write of the making stands inside the `try` that takes the folder back | `apps/desktop/src/daemon/commit-repository.ts` | nobody in this run: `changelog.md` tells a person both |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_two.test.ts` in `<clone>/apps/desktop` and `<base>/apps/desktop`: a daemon whose judgment works, then a second daemon on another run folder and the same folder of worktrees, with no repository, started and closed | `at the base:` the judgment's folder stands, its session `working`. `at the target:` the folder is gone, its session `working`. In both, a daemon of a case that names no folder of worktrees has the person's `~/.owlery/worktrees` |
| `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts`, "others": under the launch's profile, `git --git-dir` of another kept repository that is the home, and of one made with `--separate-git-dir`, each asked for a file of its stash | both print the stashed word, exit 0. `ls` of the second one's checkout: Operation not permitted |
| The same file, "spellings": fourteen commands on `M` with no sandbox and under the profile | each read of a file or of an object is refused. Two that first move `M` or its file into the session's folder read it, since the test's profile lets every write through. The launch lets a judgment's command write in no such place |
| The same file, "names": nine folder names | a space, quotes, `$`, `;`, a colon, a leading dash and Korean: refused outside and read inside. `*`, `?`: refused outside, and the session's own files refused too. `[ack]`: the main checkout is read, and the session's own files are refused |
| The same file, "person": six settings of the person's git | each making is whole. `uploadpack.packObjectsHook`, which a server's administrator sets, is the one program of the person's that runs |
| `node scripts/test-in-electron.mjs test/test_tmp_more.test.ts`: the judged checkout is the home | `cat ~/notes.txt` prints the word; its stash through `--git-dir` says "not a git repository" |
| The same file: a clone made with `--shared` from a repository Owlery does not keep | the lender's stash is read by its own git folder, as `trail/phases/phase-2.md` *Limits* says. The judgment's repository holds no `alternates` |
| `agentic mutate apps/desktop/src/daemon/judgment-worktree.ts --replace '{ env: judged.env, ended: judged.ended }' '{ env: process.env as Record<string, string>, ended: judged.ended }' --replace '{ env: judged.env, ended: judged.ended }' '{ env: judged.env }' --tests "pnpm --dir apps/desktop run test test/judgment-worktree.test.ts test/daemon-release-proposal.test.ts --bail 1"` | the first SURVIVED. The second red, at "begins no session for an ask withdrawn while git makes the session's repository" |
| `agentic mutate apps/desktop/src/daemon/commit-repository.ts`, three pairs: no `GIT_TERMINAL_PROMPT`, no `forgetMadeFrom`, and `env` for `reads` at the `rev-list`, over `commit-repository` | the second red; the first and the third SURVIVED, each with no effect a person gets |
| The first of those two breaks again, with finding 4's case in `<clone>` and `-t environment` | the case passes against the code as it is, and the break is red at its read of `asked` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` and `node scripts/file-sizes-notice.mjs --grew origin/release/next` | two candidates and two files, judged under *Confirmations* |
