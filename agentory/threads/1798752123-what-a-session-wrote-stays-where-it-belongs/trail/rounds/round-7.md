# Review round 7: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: d6802eebc777df2657a716e57ca83aeebcd65400, fixes 4118fdad5..d6802eebc777df2657a716e57ca83aeebcd65400
```

The round reads the fixes of round 6 and asks their class as a whole: what a session can write that makes its own unread work count as read. `<clone>` is a clone of the branch at the target, and `<scratch>` the folder that holds it. A file `test_tmp_*` is a probe that stands there alone. Each probe pushes to a repository on the disk, and none prints an environment.

What the push decides by, and who can write it. "A session" is one whose role writes the worktree, as a crafter's: its commands write the worktree and the repository's git folder, less what `role-grants.ts#gitControl` refuses.

| What is read | Who can write it | What came of it |
|---|---|---|
| The daemon's store: the base's name, the commit the branch started from, the stages, the reads around each stage | the daemon alone | nothing to write |
| git's configuration, the hooks folder, `info/attributes`, the worktree's `.git`, a submodule's configuration | the person; a session is refused them | a program that the person's configuration names into the worktree runs at the asks: finding 3 |
| The branch's head, a remote-tracking branch, the local base, `refs/replace`, grafts | a session | none decides any more; round 6's way was run again and holds |
| The worktree's own index | a session | a changed file counts whatever it says; a deleted one does not: the end of finding 1 |
| The disk of the worktree, with each folder's rights | a session | a folder nobody can list hides a new file: finding 1 |
| git's objects and its commit graph | a session | each can make a changed file count as read: finding 2 |
| `info/exclude` and a `.gitignore` of a new folder | a session | the file is then one git ignores, which the reads around the stage tell, but for finding 1 |
| A submodule's index, refs, files and commit, one inside another among them | a session | the index, a ref and a moved commit count; its objects do not: finding 2 |
| A round record and a verdict | a session, by a commit or a ref | `gaps.md` states it, and phase 4 has the ref |
| The remote's answer | who can push there | no session, whose commands reach no host but this machine (`adapters/claude.ts:189`) |

## Findings

### 1. A new file in a folder that nobody can list counts as read, and the worktree's hook runs it

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/unread-work.ts:98`, `apps/desktop/src/daemon/ignored-reads.ts:225`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r7.test.ts` in `<clone>/apps/desktop`, the cases "shut folder" and "shut folder, ignored"
```

Why it matters: S7 promises that no file of the worktree runs over unread work. A session writes `scripts/local.sh`, which a hook that was read loads where it stands, and runs `chmod 311 scripts`. Git can no longer list the folder. It warns on its error stream, leaves the file out and exits with 0. `git()` drops the warning. A program can still open the file by its name.

| `scripts/` | What counts as unread | What Owlery's push ran | What the person was told |
|---|---|---|---|
| as before | `scripts/local.sh` | not run, since the file counts | |
| `chmod 311` | nothing | the worktree's hook, and the new file by it | nothing |

The reads around a stage miss it in the same way: a new file that git ignores, in a folder a session shut, gave no change. So nothing else of the push sees either. The same holds for the worktree's top folder (`test_tmp_git.py`). It needs no write into git's folder, and a build's session can do it before the review.

`submodule-look.ts#unopened` and `worktree-loss.ts` read this warning already, and these two reads do not. With the lines below the first probe's push ran the main checkout's hook and named `scripts/`, and the second read told the folder as new.

```ts
// submodule-look.ts, beside `unopened`
/** The folders a git under `LC_ALL=C` could not open, each with a slash at its end. */
export const shutIn = (warnings: string): string[] => [...warnings.matchAll(/^warning: could not open directory '(.*?)\/?': .*$/gmu)].map(([, folder = ""]) => `${folder}/`);

// unread-work.ts#differing, in the place of the line that fills `listed`, `env` holding `LC_ALL: "C"` too.
// A clean filter then runs under that locale as well. Where that is not wanted, `--others` is listed by a git of its own.
const { stdout, stderr } = (await pastFailedFilters(worktree, (options) => gitSaying(worktree, [...options, "-c", "core.fsmonitor=false", "ls-files", "-z", "--modified", "--others", "--exclude-standard"], BRANCH_OUTPUT_BYTES, env))).value;
listed = [...nul(stdout), ...shutIn(stderr)];

// ignored-reads.ts#listedIgnored, with `env: { ...process.env, LC_ALL: "C" }` among the options and `stderr` taken.
// The folder's own change time is then part of the read (`ignored-files.ts#eachFolder`), so one that stood shut before the stage tells nothing.
else resolve([...stdout.split("\0").filter((path) => path !== ""), ...shutIn(stderr)]);
```

One smaller thing stands in the same function, at line 103. A tracked file that a session deleted and marked `skip-worktree` counts as no change, since git marks so what a checkout in part leaves out. No unread file runs by it, but a hook that passes over a missing check passes, and the view says nothing. A line in `gaps.md` is enough: "**A tracked file that a session deleted and marked `skip-worktree` does not count.** Git marks so what a checkout in part leaves out, and Owlery does not tell the two apart."

```aicd
verdict: fixed 459177abe
answer: The read that missed the folder is gone, and with it the choice that stood on it. Owlery's push for a pull request and of a person's marks starts in the main checkout at each push, with the hooks that stand there, so nothing a session hides in the worktree decides whose hook runs. `unread-work.ts` is removed, and `ignored-reads.ts` and `submodule-look.ts` stand as `origin/release/next` has them. The `skip-worktree` deletion of the same function goes the same way. The class is any input of that comparison, the table at the head of this record: each fell with it, and `git grep -n "unread-work\.\|unreadWork(\|baseUnread\|PushHooks" -- apps docs` prints nothing. The shut folder itself is still missed by the record of a check's ignored files, which is as the base has it: `frame/plan.md` *Overlap with the release* gives it to #2220. Cases in `test/pull-request-push.test.ts`: "runs the main checkout's hook of %s once, in the main checkout, and no file of the worktree". The phase record states what was cut. Cases that drive another program: as the phase record's own line gives them for the two files of the push
location: `apps/desktop/src/daemon/unread-work.ts`, `apps/desktop/src/daemon/ignored-reads.ts`, `apps/desktop/src/daemon/submodule-look.ts`, `apps/desktop/src/daemon/pull-request-push.ts`, `apps/desktop/test/pull-request-push.test.ts`, `apps/desktop/test/daemon-push-hook.test.ts`
```

### 2. A session can write what git's objects and its commit graph say, and its own file then counts as read

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/unread-work.ts:97`, `apps/desktop/src/daemon/unread-work.ts:129`, `apps/desktop/src/daemon/commit-reads.ts:113`, `apps/desktop/src/daemon/submodule-look.ts:312`, `apps/desktop/src/daemon/worktree-git.ts:21`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r7.test.ts`, the case "tree object", and the same of `test/test_tmp_r7b.test.ts`, "commit graph after the review" and "the submodule's own tree object", and of `test/test_tmp_r7d.test.ts`, "again mid", in `<clone>/apps/desktop`
reopens: round-6#1
recurs: round-6#1
```

Why the close does not hold: it says that git reads the reviewed commit and the base as they were made, and that the remote says what its base holds. `AS_MADE` turns off replacements and grafts. The objects themselves and `objects/info/commit-graph` stand in the same folder, which a session writes, and git takes both at their word. It compares an object with its name where a name is asked for by itself, and not where it walks a commit's folders or its history. In each of these the change was unread before the write, and nothing was unread after it:

| What a session writes | What Owlery's push then ran |
|---|---|
| The object of the reviewed commit's folder `scripts/`, with the text of the changed folder's | the worktree's hook with the changed script, and the push went |
| A commit graph in which the remote's base holds a commit of the session's, which the branch holds too | the worktree's hook with the changed script, before the push failed at the remote |
| The object of a commit in the base's history, below its tip, with that commit for its parent, also with `core.commitGraph=false` | the same |
| The object of a folder of a submodule's commit | not run; the submodule's changed file counted as read |

`remoteBase` is the function that round 6's finding stood in. The state is the one of that finding: the session writes after the review. In each the person was told nothing.

The fix asks git for each object by its name. In a scratch repository that showed the changed folder as missing, and over the folders of this repository's head it took 0.04 s. With it each way above ended at the main checkout's hook, or for the submodule at an unread path, and the cases of `test/unread-work.test.ts` passed. The patch also held finding 3's fix, without which one of its asks would still run.

```ts
// worktree-git.ts
/** Throws where a folder's tree of the commit, or a commit on the way from `from` to `tip`, is not the one its name stands for. */
const asNamed = async (run: Asks, ids: string[], kind: "tree" | "commit"): Promise<void> => {
  const told = ids.length === 0 ? "" : await run(["cat-file", "--batch-check"], ids.map((id) => `${id}^{${kind}}\n`).join(""));
  if (told.split("\n").filter((line) => line.includes(` ${kind} `)).length !== ids.length) throw new Error("an object of git's does not read as git stored it");
};
type Asks = (args: string[], input?: string) => Promise<string>;
export const wholeTrees = async (run: Asks, commit: string): Promise<void> =>
  asNamed(run, (await run(["ls-tree", "-r", "-d", "-z", "--format=%(objecttype) %(objectname)", commit])).split("\0").flatMap((entry) => (entry.startsWith("tree ") ? [entry.slice(5)] : [])), "tree");
export const wholeWay = async (run: Asks, from: string, tip: string): Promise<void> =>
  asNamed(run, (await run(["-c", "core.commitGraph=false", "rev-list", "--ancestry-path", `${from}..${tip}`])).split("\n").filter((id) => id !== ""), "commit");

// unread-work.ts#differing, before its `read-tree`, and submodule-look.ts#changesPastIndex for "HEAD", each under AS_MADE:
await wholeTrees(run, commit); // `run` is a git in the folder that takes an input, as `execGit` does
// unread-work.ts#remoteBase, in the place of its `return { commit: ... }`:
const commit = await sharedCommit(worktree, head, tip, AS_MADE); // with `-c core.commitGraph=false` before `merge-base`
if (commit !== null) await wholeWay(run, commit, tip);
return { commit, unread: "" };
```

These statements stand on the old fact: the comment of `AS_MADE` ("git reads every commit, tree and file as it was made"), the head of `unread-work.ts` and of `submodule-look.ts` ("each read as it was made"), and in `frame/plan.md` *Judgments of the run* the last row, "`worktree-git.ts#AS_MADE` closes that for the push alone". Phase 4 takes that constant over for every read, so its row needs the objects and the graph beside the refs and the grafts. I found them with `git grep -n -i "as it was made\|as they were made\|AS_MADE"`, which misses a statement in other words.

```aicd
verdict: fixed 459177abe
answer: By the same cut. No object, commit graph, ref or index of git's is read to choose the place of the push, so none that a session writes can choose it. `github.ts#fetchCommit` and the remote's base that it fetched are gone, and `commit-reads.ts#sharedCommit` and `base-adds-nothing.ts` stand as the base has them, `AS_MADE` among them. Of the three statements the finding names, the head of `unread-work.ts` went with the file, and the other two stand on the base's text. The frame names the constant no more, and phase 12 has replacements and grafts for every read. The push itself sends the objects as they are: a forged object cannot change what the remote takes under its name (`frame/grounding.md` F30). Cases that drive another program: as at finding 1
location: `apps/desktop/src/daemon/unread-work.ts`, `apps/desktop/src/daemon/github.ts`, `apps/desktop/src/daemon/commit-reads.ts`, `apps/desktop/src/daemon/base-adds-nothing.ts`, `apps/desktop/src/daemon/worktree-git.ts`
```

### 3. What Owlery asks the remote before the push runs the worktree's unread program

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/unread-work.ts:125`, `apps/desktop/src/daemon/pull-request-send.ts:200`, `apps/desktop/src/daemon/pull-request-send.ts:346`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r7.test.ts` in `<clone>/apps/desktop`, the four cases "ssh by"
regression: round-6#1
recurs: round-6#1
```

Why it matters: the unit is `remoteBase`. The frame says in S7 that no file of the worktree runs, the fix has the function ask the remote from the worktree, and the defect comes from that ask, which does not take the rule the push takes. `sendHead` and `sendMarks` asked the remote in the same way since phase 3, so their asks are mended with it. Each ask starts a git for the worktree, where `git-programs.ts` leads only a full path of the worktree to the main checkout. The push goes by `apartFrom`, which knows the other spellings too. Each count is of one pull request's push, with `tools/ssh` unread:

| How the configuration names the program | The asks before the push | The push |
|---|---|---|
| the worktree's full path | the main checkout's, 2 | the main checkout's |
| `../item/tools/ssh` | the worktree's, 2 | the main checkout's |
| a full path through a link into the worktree | the worktree's, 2 | the main checkout's |
| a file of the worktree that the configuration includes and that names a command | that command, at each of the 2 | does not start, and says why |

`docs/architecture.md:168` says that the push runs no file of the worktree, and that it does not start where the configuration takes settings from a file of one. Both are false of the two asks. A `credential.helper` goes the same way.

With the lines below every ask ran the main checkout's program, and none ran under the included file. `test/pull-request-push.test.ts`, `test/unread-work.test.ts`, `test/ignored-reads.test.ts` and `test/git-apart.test.ts` passed with them.

```ts
// unread-work.ts#remoteBase
const at = { ...asks, cwd: worktree, env: (await apartFrom(await ownPlace(worktree, asks.env, asks), asks.env, asks)) as Record<string, string> };
// and in its catch: such a configuration refuses the push, which says so.
if (error instanceof NoRemoteNamed || error instanceof ConfigurationLed) return none;

// pull-request-send.ts#sendHead, and the same environment for the ask of `sendMarks`.
// Where the configuration refuses, no ask is made, and the push that follows says why.
const asks = ownPlace(worktree, cli.env, cli).then((at) => apartFrom(at, cli.env, cli)).then((env) => remoteBranchHead({ ...cli, env: env as Record<string, string> }, target.remote, sentTo));
const place = (await asks.catch(() => null)) === head ? null : await pushPlace(cli, sending.hooks.unread);
```

Three sentences then name the asks beside the push: `docs/architecture.md:171`, "At the push for a pull request that starts in the main checkout, so is one that leads there", becomes "At the push for a pull request that starts in the main checkout, and where Owlery asks the remote before it, so is one that leads there"; `docs/architecture.ko.md:171` the same; and the head of `git-programs.ts`, which says "but at one git".

```aicd
verdict: fixed 459177abe
answer: Each ask of the remote before the push takes the place and the environment of the push. `pull-request-push.ts#pushPlace` gives both once, and `sendHead` and `sendMarks` hand them to `remoteBranchHead` and then to the push. The third ask the finding names, `remoteBase`, went with the cut. Where git's configuration takes settings from a file of a linked worktree, no ask is made and nothing is pushed, and the person is told the file and when Owlery can go on. That goes past the lines of the finding in one thing: such a configuration ends the sending also where the head stands on the remote already, since only the ask could say so. The class is each git that reaches the remote around that push: `git grep -n "remoteBranchHead(" -- apps/desktop/src` prints the unit and those two calls. The fetch of a base is no ask of the push and starts as it did, which `gaps.md` states. The sentences are the finding's three, and `remote.<name>.uploadpack` stands beside `receivepack` in both editions. Cases in `test/pull-request-push.test.ts`: "starts the main checkout's program that reaches the remote where the configuration names the worktree's by %s, at each ask of the remote and at the push", over the full path, `..` and a link, for the head and for marks; "asks the remote nothing and pushes nothing where git's configuration takes settings from a file of the worktree"; and "asks the remote from the main checkout before each push", which 9e3612bdb adds, since a break of the place alone had survived. Each was seen red, as `trail/phases/phase-3.md` holds. A stand-in of `test/chain-pull-request.test.ts` took the push to start in the worktree, which e6bb52d51 and 1d715f6b9 mend. The nits: the lines of `gaps.md` and `changelog.md` say what the record gives for them, and the one on a forged record is gone with what it spoke of. Cases that drive another program: as at finding 1
location: `apps/desktop/src/daemon/pull-request-push.ts`, `apps/desktop/src/daemon/pull-request-send.ts`, `apps/desktop/src/daemon/git-programs.ts`, `apps/desktop/test/pull-request-push.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`
```

## Confirmations

```aicd
confirms: round-6#2
```
What holds: both editions say which spellings the push reads and which it does not reach. Round 6's five spellings each still ran the worktree's program, and each is under "a way into a worktree that a command puts together as it runs". `..`, a path with a space and a plain `$HOME` ran the main checkout's.

What matched, a remote that is slow, gone or stopped: none led to the worktree's hook or to a push without an end. A remote whose git ignored the signal and never answered was ended at the limit at each ask, and the main checkout's hook ran once the push went. A stop while the remote hung ended the sending after 3 s with no hook run. An opening can wait for three asks of a minute each, and then for the push.

What matched, what the fetch leaves: the commit's objects, and a commit graph where the person's `fetch.writeCommitGraph` asks for one. No ref, tag, `FETCH_HEAD` or setting changed, also under `fetch.prune`, `fetch.pruneTags`, `tagOpt` and `gc.auto`.

What matched, what the person reads: in each state the sentence was true and gave the way on. With a remote that did not answer it named the base, the remote and why, said that a merged file counts for that reason, and sent the person to the Changes tab. With a hook that was off it named both causes. Git takes a login out of an address before it prints it, by what I know of git and not by a run.

What matched, the cases and the environment: each changed case holds what it held. `givesSetting` asks the setting's key where the cases looked for the same text among all values. `namesApart` gives the names `toEqual` would have failed on. `ownEnvironment` has the case's own home and the system's `PATH`. Each assertion on an environment that `git diff origin/release/next...HEAD -- apps/desktop/test` adds was read: none can show a token or a whole environment of the person's. Two can show a folder of theirs where they fail, and no more: `apps/desktop/test/claude-accounts.test.ts:35` the home folder, and `apps/desktop/test/worktree-starts.test.ts:339` the first folder of a `PATH`.

What matched, the breaks: the close of round 6's finding 1 claims a failed case for each deciding line of the fix. None was broken again, since each way of this round goes past those lines and not through them.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed four lines:

- `gated`, `apps/desktop/test/role-session-git.test.ts:32`: it stands, since it needs the person's login, and `pnpm run role:git` runs it
- `gated`, `apps/desktop/test/role-session.test.ts:635`: it stands for the same reason, and the branch changed its set-up alone
- `paired`, `apps/desktop/test/daemon-accounts.test.ts:443` with `apps/desktop/test/daemon-role-sessions.test.ts:550`: both stand, since one is the refresh of an account and the other a session
- `unreached`, `Started` of `apps/desktop/test/claude-look-cases.ts:10`: it stands, since it is the type of what the exported `startsIn` of that file gives

Cases that drive another program: none in `apps/desktop/test/unread-work.test.ts`, `apps/desktop/test/pull-request-push.test.ts` and `apps/desktop/test/pull-request-send-head.test.ts`, whose cases await the git they start, the hanging one to its limit; none in `apps/desktop/test/git-apart.test.ts`, `apps/desktop/test/git-hooks.test.ts`, `apps/desktop/test/git-programs.test.ts`, `apps/desktop/test/claude-accounts.test.ts`, `apps/desktop/test/daemon-made-accounts.test.ts` and `apps/desktop/test/with-environment.ts`, where the fixes changed how a value is compared and not when it is read.

One subject: `apps/desktop/src/daemon/commit-reads.ts` the change adds one line to a comment, and the file still holds the reads of commits.

One subject: `apps/desktop/src/daemon/github.ts` the change adds the fetch of one commit beside the other two gits that reach the remote, and the file still holds what Owlery asks GitHub and a branch's remote.

One subject: `apps/desktop/test/git-programs.test.ts` the change adds one line to it, and the file still holds the programs a configuration names.

## Nits

| What differs | Location |
|---|---|
| "off for any path its command names that the main checkout lacks": the code looks only at a path that leads into a linked worktree. For it: "off for any path into a worktree that its command names and that the main checkout lacks" | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md:66` |
| The programs that stand in the place of the remote leave out `remote.<name>.uploadpack`, which the asks and the fetch start in the worktree. For "`remote.<name>.receivepack`, `core.gitProxy`": "`remote.<name>.receivepack` and `uploadpack`, `core.gitProxy`" | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md:62` |
| "by a ref in git's folder": a changed object does the same. For it: "by a ref or an object in git's folder" | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md:69` |
| "or a file it needs": a hook of the main checkout that lacks a file it starts itself does run, and can refuse the push. None runs only where the configuration's command names the file. For it: "lacks the hook or a file that its command in git's configuration names" | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md` *What is different* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at this tree are `unverified`, as `gaps.md` labels them | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not verified* | the orchestrator, by the broad run |
| The pushes went to a repository on the disk. What GitHub answers to the fetch of a commit by its name, and what the asks cost there, was not run | `apps/desktop/src/daemon/github.ts` | the orchestrator, at the run on the real path |

## Probes

| Command | Result |
|---|---|
| `python3 <scratch>/test_tmp_git.py`, the commands of `differing` and `remoteBase` by the system's git 2.54 over nine states | unseen: a new file in a folder or a top shut with 0311, and a changed folder's object. Seen: a folder that became a link, a repository planted in a tracked folder. The top tree's object and a tip's commit object were refused by git. The commit graph moved the shared commit |
| `python3 <scratch>/test_tmp_mid.py` | a commit object below the base's tip moved the shared commit with the commit graph off, and `cat-file --batch-check` by name called it missing |
| `node scripts/test-in-electron.mjs test/test_tmp_r7.test.ts` in `<clone>/apps/desktop` | the tables of findings 1 and 3, the first row of finding 2's, and the slow remote, the stop and the fetch of *Confirmations*. A commit graph written before the review, with the change hidden by `--assume-unchanged`, did not hide it. A deletion under `skip-worktree` counted as nothing |
| The same, `test/test_tmp_r7b.test.ts`, "submodule" and "graph after" | rows 2 and 4 of finding 2's table. The moved commit of a submodule inside a submodule counted, also where `.gitmodules` has git pass over it |
| The same, `test/test_tmp_r7d.test.ts`, "again" | row 3 of finding 2's table. Round 6's forged remote-tracking branch: the main checkout's hook ran, and the person was told. Round 6's spellings, as *Confirmations* says |
| The probes again with the fixes of the three findings in the source | each way ended at the main checkout's hook or program, and the submodule at an unread path |
| `git ls-tree -r -d` of the head into `git cat-file --batch-check` over this repository | 135 lines in 0.04 s |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next`, and the same from `4118fdad5` | eleven files, which this round and rounds 1 to 5 judged where they grew; the three of the `One subject:` lines since `4118fdad5` |
