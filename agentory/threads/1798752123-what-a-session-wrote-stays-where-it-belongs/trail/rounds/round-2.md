# Review round 2: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: 533cc87ea, fixes 19edfed40..533cc87ea
```

The round reads the fix pass of round 1 and the code it calls. `<clone>` is a clone of the branch at the target. `<scratch>` is this round's scratch folder, and a file `test_tmp_*` is a probe that stands there alone. In the probes, `own` is a repository the session made outside the worktree.

## Findings

### 1. Where a folder of `PATH` is left out, the app says that no `gh` stands on the login shell's `PATH`, and one does

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-pull-request.ts:292`, `apps/desktop/src/daemon/worktree-starts.ts:232`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md:15`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_ways.test.ts` in `<clone>/apps/desktop`, the case "programs"
regression: round-1#2
recurs: round-1#2
```

Why it matters: the unit is `worktree-starts.ts#outsideWorktrees`, which both findings name. Since ca5db5aa5 it drops a folder of `PATH` whole where its `git` or `gh` is a link into a linked worktree. The frame's S3 speaks of a folder that stands in a worktree and says nothing of a linked program. The fix added that case and left the sentence a person reads as it was. With the one `gh` such a link, every act that needs `gh` answers "no gh stands on the PATH of the login shell, … GitHub's CLI is at https://cli.github.com". The person's terminal finds that `gh`, so the sentence is false and sends the person to install what they have. Nothing on the screen names the folder or the link.

The same folder is missing from an agent's session (`git-hooks.ts#pathAt`): a folder that held a linked `gh` and a `node` was gone from the `PATH` the session gets, so a crafter does not find `node`. `changelog.md` names a filter of git's alone as what is lost. Only `docs/architecture.md:316` says it of a session.

It takes a person who links a `git` or a `gh` into a linked worktree, or whose own folder of programs leads into a worktree of a bare repository. So it is a `should`. A folder that holds only links, such as a version manager's, loses nothing where the links lead to no worktree: the probe gave the environment back as it was, and the manager ran for `git` and `gh`, for the worktree and for the main checkout.

```diff
--- a/apps/desktop/src/daemon/daemon-pull-request.ts
+++ b/apps/desktop/src/daemon/daemon-pull-request.ts
@@ githubCli
-    if (found === null) throw new Error(`no gh stands on the PATH of the login shell, so Owlery cannot ${does}; GitHub's CLI is at https://cli.github.com`);
+    if (found === null) {
+      const passed = findOnPath("gh", env.PATH);
+      if (passed !== null) throw new Error(`Owlery does not start ${passed}, the gh on the PATH of the login shell, since that folder stands in a worktree or holds a git or a gh that is a link into one, so Owlery cannot ${does}`);
+      throw new Error(`no gh stands on the PATH of the login shell, so Owlery cannot ${does}; GitHub's CLI is at https://cli.github.com`);
+    }
```

```text
changelog.md:15
now:  A program beside it there, such as a filter `git` runs, is then not found.
new:  A program beside it there is then not found, by `git` or in an agent's session.
```

The diff ran in `<clone>` with the probe, which printed the new sentence. It owes a case. The cases that pin the old sentence have no `gh` on their `PATH` and keep it.

```aicd
verdict: fixed 705d18c39
answer: `github.ts#noGhSays` gives the sentence, since `daemon-pull-request.ts` has no lines left for it. Beside the record's words it says what mends it, that a `gh` in a folder of that `PATH` outside every linked worktree is started, and it says that the folder leads into a worktree, since a person who keeps a folder of programs in a worktree of a bare repository sees a link in the home and no worktree. A case holds the sentence for a linked `gh`, for such a folder, and for a `PATH` that also holds another `gh`, and the old sentence for a `PATH` with none. It was red with either half of the choice broken. The changelog took the record's words and one sentence on what the window then says. Cases that drive another program: none in `apps/desktop/test/worktree-starts.test.ts`, whose new case starts git alone and awaits it; `apps/desktop/test/role-session-submodules.ts`: shell that the session's one command runs in its order; `apps/desktop/test/role-session.test.ts`: a comment.
location: `apps/desktop/src/daemon/github.ts`, `apps/desktop/src/daemon/daemon-pull-request.ts`, `apps/desktop/test/worktree-starts.test.ts`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md`
```

### 2. Two sentences of the fix say that the first linked worktree decides where `gh` starts too, and others say more than the code

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/worktree-starts.ts:28`, `docs/architecture.md:171`, `docs/architecture.ko.md:171`, `apps/desktop/src/daemon/worktree-starts.ts:6`, `apps/desktop/src/daemon/git-hooks.ts:295`, `apps/desktop/src/daemon/git-hooks.ts:420`, `apps/desktop/src/daemon/adapters/claude.ts:699`, `apps/desktop/src/daemon/git-programs.ts:365`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_ways.test.ts` in `<clone>/apps/desktop`, the cases "where git and gh start" and "relative and ~/"; `git grep -n "no session writes\|first linked worktree on the\|in a linked worktree read as" -- apps/desktop/src docs`
regression: round-1#1
```

Why it matters: the unit is the head of `worktree-starts.ts`, which the fix of round 1's first finding wrote. H1 sends both programs to the main checkout, the fix made the first linked worktree decide for git and for `PATH`, and its sentences leave out that `gh` still goes by the folder's own repository. In the probe, a session's repository put over a submodule gave git the main checkout and gave `gh` the session's folder. `worktree-starts.ts#ghFolder` and the document's own sentence before it say the second. So rows 1 to 3 are sentences that disagree with another one of the tree, and that is why the finding is a `must`. Somebody can act wrongly on rows 1 and 2: whoever next adds a call of `gh` for a folder inside a worktree reads there that the session's repository cannot decide. On rows 3 to 7 nobody would. The search is on the words found, so a statement in other words escapes it.

```text
1. worktree-starts.ts:26-29
   now:  So where a path leads is read one folder at a time, and the first linked worktree on the way decides, not the one the path ends in.
   new:  So where a path leads is read one folder at a time, and the first linked worktree on the way, not the one the path ends in, decides where a `git` starts and what a folder of `PATH` stands for.

2. docs/architecture.md:171
   now:  So the first linked worktree on the way to a folder decides which main checkout stands for it, and not the one the path ends in.
   why:  a sentence before it has `gh` start in a repository inside a linked worktree of another one.
   new:  So the first linked worktree on the way to a folder, and not the one the path ends in, decides where git starts and which main checkout a folder of `PATH` is read from.
   docs/architecture.ko.md:171
   now:  그래서 어느 메인 체크아웃의 폴더로 읽을지는 경로가 끝나는 워크트리가 아니라 가는 길에 처음 만나는 연결된 워크트리로 정합니다.
   new:  그래서 git이 시작할 곳과 `PATH`의 폴더를 어느 메인 체크아웃의 폴더로 읽을지는 경로가 끝나는 워크트리가 아니라 가는 길에 처음 만나는 연결된 워크트리로 정합니다.

3. worktree-starts.ts:6
   now:  No session writes a repository's main checkout, and nothing tells a shim from a program.
   why:  lines 26 to 27 tell of a repository a session made, "whose main checkout it writes".
   new:  No session writes the main checkout its worktree was made from, and nothing tells a shim from a program.

4. git-hooks.ts:295
   now:  The environment in which git and what it starts are found past each folder a session writes: as `leadingNowhere` leaves it with `main`, and as `outsideWorktrees` does.
   why:  a filter that is a link into a worktree is still found, as `gaps.md` says.
   new:  The environment in which git and what it starts are found: as `leadingNowhere` leaves it with `main`, and as `outsideWorktrees` does.

5. git-hooks.ts:419-421
   now:  with each folder of `PATH` in a linked worktree read as the main checkout's.
   why:  a folder can also be left out.
   new:  with its `PATH` as `worktree-starts.ts#outsideWorktrees` gives it.

6. adapters/claude.ts:699
   now:  and one in a linked worktree the main checkout's (`worktree-starts.ts#outsideWorktrees`)
   why:  the same.
   new:  and one in a linked worktree is as `worktree-starts.ts#outsideWorktrees` gives it

7. git-programs.ts:365
   now:  The folder that a name in a variable of `FOLDERS` leads to for a program that starts in `from`
   why:  at a main checkout's start `~/bin` stays as it is written, and the system then looks for a folder named `~` there, not in the home.
   new:  The folder that a name in a variable of `FOLDERS` is read as for a program that starts in `from`
```

```aicd
verdict: fixed bdb163702
answer: All seven rows took the record's words, in both editions where there are two. The open question under *Not judged* is answered, and the sentence of `worktree-starts.ts#firstOn` now says what it stands on: the sandbox of Claude Code 2.1.358 refused a crafter's command each move of the worktree's own top, for a link and for a folder in its place, and of the folder above it. Three attempts of `pnpm run role:refusal:crafter:build` hold that, and one that fails for another reason than the system's refusal turns the run red. The document's rule on a crafter's commands says it with the run, and the rule on where git starts points there. The command of `evidence:` still prints `git-hooks.ts:273` and `worktree-starts.ts:183` and `docs/architecture.md:168`, which tell of the one main checkout no session writes, `git-programs.ts:512`, which is about the run folder, and `worktree-starts.ts:28` and `docs/architecture.md:171`, which are the corrected sentences.
location: `apps/desktop/src/daemon/worktree-starts.ts`, `apps/desktop/src/daemon/git-hooks.ts`, `apps/desktop/src/daemon/git-programs.ts`, `apps/desktop/src/daemon/adapters/claude.ts`, `apps/desktop/test/role-session-submodules.ts`, `apps/desktop/test/role-session.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `worktree-starts.ts#firstOn` decides by the first linked worktree on the way. Both attacks of round 1 and the further ones of the table under *Probes* ran the main checkout's program or none of the session's, for `git` and for `gh`, for the worktree and for the main checkout. The `answer:` names what the replaced walk handled and the broken units, and the cases over `PUTS` hold both ways a session takes.

```aicd
confirms: round-1#2
```
What holds: a folder whose `git` or `gh` leads into a linked worktree is left out, also through a second link, a link in other letters, a link that leads out of the worktree again, and 32 links in a row. Finding 1 is about what a person reads then.

```aicd
confirms: round-1#3
```
What holds: `fixtures/sample-gh/gh` reads the head by the file `sample-gh.of-<number>`, `screenshots-app.ts:500` writes that file for each stored pull request, and `test/sample-gh.test.ts` passes. Number 7, a closed release's pull request, is in no stored work item, so a read of it would now fail. Whether a view asks for it is the screenshot run's to show.

```aicd
confirms: round-1#4
```
What holds: each of the twelve rows is corrected where the record gave it, in both editions. `daemon-children.ts#deletesFiles` now knows a removal and a making whose `-C` folder holds a space. It also counts a commit whose message names `worktree remove` or `worktree add`, which its comment says, and a stop then waits for that commit.

What matched: none of the four things the fix pass leaves open is this phase's. Issue #2201 and *Scope* item 1 name `git` and `gh`. Another program behind a link is in neither, and S3 speaks of a folder. The folders `gh` is started for are a work item's worktree or a repository's folder, read at each caller of `githubCli`. `claude` is phase 2's, and the hooks of the push are phase 3's.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so there is none to judge.

Cases that drive another program: none in `apps/desktop/test/worktree-starts.test.ts`, `apps/desktop/test/sample-gh.test.ts`: a `git` or a `gh` that ends before the case reads; `apps/desktop/test/held-stop.test.ts`: a function over the text of a command line; `apps/desktop/test/git-programs.test.ts`, `apps/desktop/test/git-remote-programs.test.ts`, `apps/desktop/test/stand-ins.ts`: a comment alone; `apps/desktop/test/screenshots-app.ts`, `apps/desktop/test/fixtures/sample-gh/gh`: a file the scene writes before the app starts, and the stand-in that reads it.

One subject: `apps/desktop/test/git-programs.test.ts` the change adds two lines to it, and it still holds one subject, the programs a configuration names.

One subject: `apps/desktop/test/screenshots-app.ts` the change adds two lines to it, and it still holds one subject, the scene the screenshot run starts the app on.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether Claude Code's sandbox refuses a crafter's command that moves the whole worktree away and puts a link in its place. `firstOn` stands on it ("and not the top"). Under a profile that refuses `.git` alone the move went through, and with the link in place git started in the session's repository. Under one that also refuses the removal of the folder itself it did not. Which of the two Claude Code writes was not read or run, and the refusal run tries no such move. The base had the same | `apps/desktop/src/daemon/worktree-starts.ts:113`, `apps/desktop/test/role-session-submodules.ts:66` | the orchestrator, by one more attempt in `pnpm run role:refusal:crafter:build`, which starts Claude Code |
| The whole suite, and the built-app files with a stand-in for `git` or `gh`, are `unverified`, as `gaps.md` labels them | `gaps.md` *Not verified* | the orchestrator, by the broad run |
| The screenshot run with the changed stand-in was not taken | `apps/desktop/test/screenshots.test.ts` | the orchestrator, by the screenshot run |

## Probes

Each row of a way through `PATH` ran `git --version` and `gh --version` for the worktree and for the main checkout, through `github.ts#runProcess`.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_ways.test.ts` in `<clone>/apps/desktop`, case "PATH" | the main checkout's programs ran where the worktree's folder of `PATH` was a link to `own`, a chain of four links in and out, a link to itself, a moved linked worktree, one whose `.git` file names another worktree of the repository or `own`, where the path was written in other letters, and where a link outside, a relative name or `~/` led to it. None of the folder's programs ran for `..` after the link, and for a main checkout whose folder is itself a link into the worktree, where the folder is left out |
| The same, case "programs" | none of the worktree's programs ran through a link, in any form *Confirmations* names. A script in a folder of `PATH` that names the worktree's file ran that file. A hard link stays on `PATH`. A version manager's folder of links alone stays, and the manager ran. With the one `gh` a link, the sentence of finding 1 |
| The same, case "relative and ~/" | `rel`, `./rel`, `../project/rel` and an empty name are read below the main checkout for both starts. `~/homebin` is found for the worktree and not at the main checkout's start, as at the base. A folder that leads into a worktree of a bare repository is left out |
| The same, case "where git and gh start" | git: the main checkout for the worktree, in other letters too, and for a submodule, a link over it, a folder below that link and a moved worktree over it. `gh`: the main checkout for the worktree, and `own` for the folder a link or a moved worktree gave the session, which no call names. With the link put there between the read and the start, git still started in the main checkout and then ran the `core.fsmonitor` of the session's configuration. Owlery's look into a submodule gives git a configuration of its own, so no start of today meets it. With the worktree itself replaced, git started in the session's repository |
| The same, case "deletesFiles and the cost" | as *Confirmations* states; a start took 4.0 to 7.8 ms at the median with 6 folders and 8.9 to 10.8 ms with 47, beside other runs, so it neither shows nor contradicts the numbers of `gaps.md` |
| The case "programs" again, with the diff of finding 1 | the new sentence |
| `node scripts/test-in-electron.mjs test/sample-gh.test.ts` in `<clone>/apps/desktop` | exit 0 |
| `python3 <scratch>/test_tmp_box.py`, a folder with a `.git` moved and replaced by a link under `/usr/bin/sandbox-exec` | writes of `.git` refused alone: both went through. The removal of the folder refused too: the move failed |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, no line |
