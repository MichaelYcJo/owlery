# Review round 1: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: 19edfed40 against origin/release/next
```

The round reviews phase 1 of `frame/plan.md`, the first part of issue #2201. `<clone>` is a clone of the branch at the target, `<clone-fix>` a second one, and a file `test_tmp_*.test.ts` is a probe of this round that stands in the round's scratch folder alone.

## Findings

### 1. A session still chooses the `git` and the `gh` that Owlery starts, by moving a ready linked worktree of its own into the work item's worktree

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/worktree-starts.ts:95`, `apps/desktop/src/daemon/worktree-starts.ts:136`, `apps/desktop/src/daemon/worktree-starts.ts:159`, `apps/desktop/src/daemon/git-hooks.ts:275`, `apps/desktop/test/worktree-starts.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_starts.test.ts` in `<clone>/apps/desktop` (P1, P3), and the same file with `test/worktree-starts.test.ts`, `test/git-hooks.test.ts`, `test/git-programs.test.ts`, `test/git-remote-programs.test.ts` in `<clone-fix>/apps/desktop` with the fix below
```

Why it matters: `standsIn` walks up from the folder and returns at the first linked worktree it meets, the innermost one. What marks that one is a `.git` file, and `docs/architecture.md:180` says that a command of a crafter can still move a folder that holds a ready `.git` into the worktree. The repository such a folder belongs to can be one the session made in its scratch folder. Its "main checkout" is then a folder the session writes. Owlery takes it for the place no session writes, and starts the session's program outside the sandbox with the person's GitHub login in reach. That is the harm issue #2201 reports. Two ways ran:

- P1, `PATH`: `PATH` names `<worktree>/tools`, as in the issue's comment. The session makes a repository `evil` in its scratch folder with an executable `git` at its top, adds a linked worktree of it, and moves that worktree over `<worktree>/tools`. `outside` maps the folder to `<scratch>/evil`. The session's `git` then ran for the worktree and also for the person's main checkout. Before the move the main checkout's ran.
- P3, a submodule: `git` is a shim, and the session replaces the submodule `sub` by such a moved worktree. The look of the Changes tab inside the submodules (`submodule-look.ts`), which runs while a stage works, then started git in `<scratch>/evil`, and the session's `git` ran. With the submodule untouched the main checkout's ran.

The base had the same harm, so this is no regression. The issue's harm stays open in it, and no case of the phase holds it.

The outermost linked worktree above a folder is the one Owlery made. A command of a session is refused its `.git`, so the repository it names is not the session's choice. The fix decides where git starts, and what a folder of `PATH` stands for, by the outermost one. `worktree` and `shares` stay the innermost one's for the hooks, for `worktreesOf` and for `ghFolder`, which need the folder's own repository. The early return in `standsIn` handled one thing, the cost of the steps above the first linked worktree: a further read happens only where another `.git` stands above. With this diff in `<clone-fix>`, P1 and P3 run the main checkout's `git`, the types check, and the four named files pass whole.

```diff
--- a/apps/desktop/src/daemon/worktree-starts.ts
+++ b/apps/desktop/src/daemon/worktree-starts.ts
@@ export interface Stands
   shares: string | null;
+  outermost: { worktree: string; shares: string } | null;
   repository: Repository | null;
@@ standsAt
-  return real === null ? { folder, worktree: null, shares: null, repository: null } : yield* standsIn(real);
+  return real === null ? { folder, worktree: null, shares: null, outermost: null, repository: null } : yield* standsIn(real);
@@ standsIn
   let own: Repository | null = null;
+  const linkedAt: { worktree: string; shares: string }[] = [];
@@
-    if (linked) return { folder: real, worktree: at, shares: repository.common, repository: own };
+    if (linked) linkedAt.push({ worktree: at, shares: repository.common });
   }
-  return { folder: real, worktree: null, shares: null, repository: own };
+  return { folder: real, worktree: linkedAt[0]?.worktree ?? null, shares: linkedAt[0]?.shares ?? null, outermost: linkedAt.at(-1) ?? null, repository: own };
@@ mainOf
-  const { shares } = yield* standsAt(main);
-  return shares === null ? main : yield* mainOf(shares, null, left - 1);
+  const { outermost } = yield* standsAt(main);
+  return outermost === null ? main : yield* mainOf(outermost.shares, null, left - 1);
@@ outside
-  const { worktree, shares } = yield* standsIn(folder);
-  if (worktree === null || shares === null) return folder;
+  const { outermost } = yield* standsIn(folder);
+  if (outermost === null) return folder;
+  const { worktree, shares } = outermost;
--- a/apps/desktop/src/daemon/git-hooks.ts
+++ b/apps/desktop/src/daemon/git-hooks.ts
@@ mainFor
-  return stands.shares === null ? stands.folder : yield* mainOf(stands.shares, checkoutIn(stands, checkout));
+  const { outermost } = stands;
+  return outermost === null ? stands.folder : yield* mainOf(outermost.shares, outermost.shares === stands.shares ? checkoutIn(stands, checkout) : null);
```

The doc comment of `Stands` has to say what `outermost` is, and two cases have to hold it: a moved linked worktree of a repository outside at the place of a folder `PATH` names, and at the place of a submodule.

```aicd
verdict: fixed ca5db5aa5
answer: Fixed otherwise than the record's diff. That diff takes the outermost linked worktree above the folder with its links resolved. A session can also put a link in its worktree that leads out to a repository of its own, as `docs/architecture.md` says a command of it can, and the resolved path then stands in no linked worktree at all, so the session's `git` still ran. So `read-steps.ts#waysOf` reads a path one folder at a time, and the first linked worktree on the way decides (`worktree-starts.ts#firstOn`), for where git starts and for a folder of `PATH`. The cases are both attacks over a submodule's place and over a folder of `PATH`, each for a moved linked worktree and for a link, the second for `git` and for `gh`, and `gh` was open there too: over the source of the round's target the case ran the session's `gh`. Breaking `firstOn`, the following of a link, and the main checkout of `mainFor` each turned them red. What the old walk handled and this keeps: the innermost worktree for the hooks and for `gh`, a submodule, which starts from the work item's main checkout, and a link outside such as `/tmp`, which is followed. A repository that a person keeps inside another's linked worktree starts as before, git in the outer main checkout and `gh` in its own; for a linked worktree of an outside repository kept there, git now starts in the outer main checkout and `gh` in its own, and a case holds both. `gh` goes by the folder's own repository, so a start of it in a repository a session put inside a worktree would be that session's; each call of Owlery's names a work item's worktree or a repository's folder, and none a folder inside. Cases that drive another program: none in `apps/desktop/test/worktree-starts.test.ts`; `apps/desktop/test/held-stop.test.ts`; `apps/desktop/test/sample-gh.test.ts`; `apps/desktop/test/git-programs.test.ts`; `apps/desktop/test/git-remote-programs.test.ts`; `apps/desktop/test/stand-ins.ts`; `apps/desktop/test/screenshots-app.ts`; `apps/desktop/test/fixtures/sample-gh/gh`: each awaits its program's end, or changes a sentence or a file the scene writes alone.
location: `apps/desktop/src/daemon/read-steps.ts`, `apps/desktop/src/daemon/worktree-starts.ts`, `apps/desktop/src/daemon/git-hooks.ts`, `apps/desktop/test/worktree-starts.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`
```

### 2. A program on `PATH` that is a link into a linked worktree runs as the stage left it

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/worktree-starts.ts:168`, `apps/desktop/src/daemon/github.ts:302`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md:17`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_starts.test.ts` in `<clone>/apps/desktop` (P2)
```

Why it matters: `outsideWorktrees` resolves the folders of `PATH` and not the programs in them. With `<bin>/git` a link to `<worktree>/tools/git`, a git for the worktree ran the worktree's file (P2 printed `stage git`). Issue #2201 asks that no file of a worktree chooses the program. `gaps.md` records the gap and passes it on the ground that a person would have to make the link by hand. A tool's own link command, run once from a worktree, makes such a link too, so the ground does not hold alone. It takes a person who links a program named `git` or `gh`, which is why it is no `must`.

The change, in sentences, since it needs a name the tree does not have: where `git-hooks.ts#found` has the environment of a start, look for the first `git` or `gh` on its `PATH`, resolve that file with `read-steps.ts#realOf`, and ask `standsIn` of its folder. Where `outermost` is not null, leave the folder of `PATH` that holds the link out, and look again. It costs one resolved path for a start, in the read `outsideWorktrees` already makes. Where the release does not take it, the finding goes to an issue, or to #2006, and the row of `gaps.md` names it.

```aicd
verdict: fixed ca5db5aa5
answer: `worktree-starts.ts#outsideWorktrees` leaves out each folder of `PATH` that holds a `git` or a `gh` which is a link into a linked worktree, whether or not the link's file stands, at each start of either program, and also where the folder is the main checkout's in the place of a worktree's. The folder goes whole, so another program in it, such as a filter, is not found there, which `changelog.md` and the document say. The same call now reads a relative folder of `PATH`, and one that opens with `~/`, by the folder the program starts in, so a main checkout's start no longer searches a worktree by one (P4 of this round). A case holds each, and each was red with its part broken. A filter, a signer or `ssh` that is such a link is not looked for, and the row of `gaps.md` *Not done* says so in place of the old one. A start for a worktree takes 1.3 ms at the median with 6 folders on `PATH` and 4.5 ms with 47.
location: `apps/desktop/src/daemon/worktree-starts.ts`, `apps/desktop/src/daemon/git-programs.ts`, `apps/desktop/src/daemon/git-hooks.ts`, `apps/desktop/test/worktree-starts.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md`
```

### 3. The screenshot run's stand-in for `gh` gives the main checkout's head as the pull request's head

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/fixtures/sample-gh/gh:112`, `apps/desktop/test/fixtures/sample-gh/gh:214`, `apps/desktop/test/screenshots-app.ts:288`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_fixture.test.ts` in `<clone-fix>/apps/desktop` (P7); read `apps/desktop/test/fixtures/sample-gh/gh:10`, `apps/desktop/test/screenshots-app.ts:288`
```

Why it matters: the stand-in takes the head with `git rev-parse HEAD` in the folder it starts in, and its own head comment says it answers "with the worktree's head as its head". Owlery now starts `gh` in the main checkout. Called by `viewPullRequest` for a worktree with a commit of its own, the stand-in gave the main checkout's head and not the worktree's. The scene stores each pull request with its branch's head as `head` and `pushed`, so after the daemon's first read the two differ. The views that offer "Merge" on a cleared head then stand on a pull request with another head, and the line comment of `:214` names another commit. The phase changed the other stand-ins for `gh` for this and not this one. That the screenshot run fails or draws other shots was not run.

```sh
# apps/desktop/test/fixtures/sample-gh/gh, in the place of each `git rev-parse HEAD`; `n` is the pull request's number, `${3##*/}` at :112.
# NAME NOT IN TREE: the file `sample-gh.of-<number>`, which holds the worktree of the pull request's work item.
git -C "$(cat "$OWLERY_RUN_DIR/sample-gh.of-$n")" rev-parse HEAD
```

`screenshots-app.ts` writes that file for each of the scene's stored open pull requests beside the store, as `watch-merge-cases.ts#delegated` writes `of-<number>`. At `:214` the number stands in the call's argument `number=<number>`.

```aicd
verdict: fixed 1bbd9ba0d
answer: The stand-in reads the head in the worktree that the file `sample-gh.of-<number>` names, at both places, and the screenshot run writes that file for each stored pull request. `apps/desktop/test/sample-gh.test.ts` runs the stand-in through `viewPullRequest` and `readComments` from a worktree with a commit of its own (commit 4a494578f), and was red with either read put back. The stand-ins outside `apps/desktop/test/*.test.ts` were searched for a read of the folder they start in: `release-settle-world.ts` names its repository by `git -C`, `github-stand-in.ts` notes the folder on purpose, and none else reads a head there. The screenshot run itself was not taken.
location: `apps/desktop/test/fixtures/sample-gh/gh`, `apps/desktop/test/screenshots-app.ts`, `apps/desktop/test/sample-gh.test.ts`
```

### 4. Sentences the phase wrote, or left beside its change, say more than the code does

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/worktree-starts.ts:6`, `apps/desktop/src/daemon/worktree-starts.ts:15`, `apps/desktop/src/daemon/worktree-starts.ts:21`, `apps/desktop/src/daemon/worktree-starts.ts:24`, `apps/desktop/src/daemon/worktree-starts.ts:141`, `apps/desktop/src/daemon/worktree-starts.ts:167`, `apps/desktop/src/daemon/git-hooks.ts:4`, `apps/desktop/src/daemon/git-hooks.ts:469`, `apps/desktop/src/daemon/daemon-children.ts:48`, `apps/desktop/src/daemon/github.ts:597`, `apps/desktop/test/stand-ins.ts:14`, `docs/architecture.md:165`, `docs/architecture.md:168`, `docs/architecture.md:171`, `docs/architecture.ko.md:165`, `docs/architecture.ko.md:168`, `docs/architecture.ko.md:171`, `docs/testing.md:65`, `docs/testing.ko.md:65`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md`
evidence: executed `git grep -n "git Owlery starts in a\|gh. always\|git it starts in" -- docs apps/desktop/src`, `git grep -nE '"api", ' -- apps/desktop/src/daemon`, P4, P5 and P8; read the coordinates below
```

Why it matters: it is `must` for rows 9 and 10 alone. There two sentences of `docs/architecture.md` disagree: `:165` and `:168` still have git start in a linked worktree, and `:171` has it start in the main checkout; `:171` has the rule reach no `claude`, and `:316` has the session's `PATH` mapped by it. The others are `should`. The search is on the words found, so a statement in other words escapes it. Each row takes words out or puts the shortest true ones in.

```text
1. worktree-starts.ts:14-15
   now:  since it takes the repository from the folder it starts in and every call names its branch or its pull request.
   why:  `gh repo view`, the read of a base's rules and the reads of a commit's runs name neither.
   new:  since it takes the repository from the folder it starts in, and the branch or the pull request from its arguments.

2. worktree-starts.ts:21
   now:  For a folder in no linked worktree either starts in the folder itself.
   why:  `record-at-commit.ts` starts git in `/` for a main checkout, and so does `startWithoutHooks` where the configuration does not read (P8).
   new:  For a folder in no linked worktree `git-hooks.ts#gitStart` gives the folder itself.

3. worktree-starts.ts:24
   now:  `git-hooks.ts` reads it once for a start, gives each start
   why:  a start that keeps a hook's folder reads it twice.
   new:  `git-hooks.ts` reads it for a start, gives each start

4. worktree-starts.ts:141-142
   now:  Where a `gh` for the folder starts, whose every call is about the folder's own repository: the main checkout of it,
   why:  an issue carried to another repository passes `--repo`, and `api rate_limit` is about none.
   new:  Where a `gh` for the folder starts: the main checkout of the folder's own repository,

5. worktree-starts.ts:167
   now:  A folder named by a relative path is left to `git-programs.ts#leadingNowhere`.
   why:  a start for a main checkout does not ask `leadingNowhere`, and a relative folder that leads into a worktree is searched there (P4).
   new:  A folder named by a relative path stays as it is.

6. git-hooks.ts:468-470
   now:  Where the names cannot be read git starts in `/` and goes to the folder from there, and is found as in any worktree, since nothing says which folder it is.
   why:  only the configuration could not be read; what the folder is was read.
   new:  Where the names cannot be read git starts in `/` and goes to the folder from there.

7. daemon-children.ts:48-49
   now:  Owlery gives either of the two such an option only in a main checkout that stands inside a linked worktree (`worktree-starts.ts`).
   why:  P8: a main checkout whose configuration does not read gets `-C <folder>` too.
   new:  Owlery gives either of the two such an option in a main checkout that stands inside a linked worktree (`worktree-starts.ts`).

8. github.ts:597
   now:  through one `gh repo view` in the worktree
   why:  `gh` starts in the main checkout.
   new:  through one `gh repo view`

9. docs/architecture.md:171, three places
   now:  it takes the repository from the main checkout, and each call about a pull request names the branch or the pull request.
   why:  the reads of a head's runs name a commit.
   new:  it takes the repository from the main checkout, and the branch or the pull request from its arguments.
   now:  `gh` always starts in a checkout of its own repository, because
   why:  a folder in no checkout is given back as it is.
   new:  `gh` starts in a checkout of its own repository, because
   now:  A check's command and a setup run the repository's own code in the worktree, a pane is the person's, and `claude` starts in the worktree, so this rule reaches none of them.
   why:  `:316` gives a role's session the `PATH` this rule maps.
   new:  A check's command and a setup run the repository's own code in the worktree, a pane is the person's, and `claude` starts in the worktree.
   docs/architecture.ko.md:171
   now:  PR에 관한 호출은 모두 브랜치나 PR을 직접 밝히기 때문입니다.
   new:  브랜치나 PR은 호출의 인자가 밝히기 때문입니다.
   now:  `gh`는 언제나 자기 저장소의 체크아웃에서 시작합니다.
   new:  `gh`는 자기 저장소의 체크아웃에서 시작합니다.
   now:  `claude`는 워크트리에서 시작하므로, 이 규칙은 이들에 닿지 않습니다.
   new:  `claude`는 워크트리에서 시작합니다.

10. docs/architecture.md:165 and :168, and git-hooks.ts:4
   now:  A git Owlery starts in a linked worktree runs none / at each git it starts in a linked worktree / at a git Owlery starts in a linked worktree
   why:  it starts in the main checkout and works in the worktree.
   new:  A git Owlery starts for a linked worktree runs none / at each git it starts for a linked worktree / at a git Owlery starts for a linked worktree
   docs/architecture.ko.md:165 and :168
   now:  Owlery가 연결된 워크트리에서 띄우는 git / 연결된 워크트리나 그 안의 저장소에서 git을 띄울 때마다
   new:  Owlery가 연결된 워크트리의 일로 띄우는 git / 연결된 워크트리나 그 안의 저장소의 일로 git을 띄울 때마다

11. docs/testing.md:65, and the same claim at stand-ins.ts:14
   now:  A case's stand-in for `git` finds the command as its first argument, in the folder git works in.
   why:  Owlery gives some gits `-c <setting>`, `--literal-pathspecs` or `--no-optional-locks` before the command, and the stand-in leaves those.
   new:  A case's stand-in for `git` runs in the folder git works in, without the `-C <folder>` that names it.
   stand-ins.ts:14, now: and its text finds the command as its first argument.   new: before its text runs.
   docs/testing.ko.md:65
   now:  테스트가 세운 `git`의 대역은 git이 일하는 폴더에서 명령을 첫 인자로 받습니다.
   new:  테스트가 세운 `git`의 대역은 git이 일하는 폴더에서 돌고, 그 폴더를 가리키는 `-C <폴더>`는 받지 않습니다.

12. changelog.md, five places
   now:  a file an agent wrote no longer chooses which `git` or `gh` Owlery runs
   why:  finding 2, and a program Claude Code starts by itself.
   new:  Owlery starts `git` and `gh` from your own checkout, not from an agent's worktree
   now:  A version you set in your home folder or in your checkout counts as before.
   why:  a version file of the checkout that was not committed did not count for a worktree before, and one in the home folder counts only where the checkout stands below it.
   new:  The version your checkout gives counts.
   now:  A folder of a worktree on your `PATH` is no longer searched for the programs Owlery starts there.
   why:  a check's command and a pane still search it.
   new:  Owlery no longer searches a folder of a worktree on your `PATH` for `git` and `gh`.
   now:  If that folder is gone, each step that needs `gh` for a worktree fails and says so.
   new:  If that folder is gone, no `gh` starts for a worktree.
   now:  Which `claude` an agent's session starts can still be chosen by a file of the worktree where a version manager picks it.
   new:  Which `claude` an agent's session starts, and which `git` that `claude` starts by itself, can still be chosen by a file of the worktree where a version manager picks it.
```

`worktree-starts.ts:6` ("No session writes a repository's main checkout") and `:127` ("The main checkout no session writes") are false by finding 1 and true once it is fixed, so they take no new words here.

```aicd
verdict: fixed ca5db5aa5
answer: Each of the twelve rows is corrected, in both editions where it has two. All but rows 5, 7 and 12 took the record's words, and row 7 went on, since `daemon-children.ts#deletesFiles` now knows a removal whose `-C` folder holds a space (commit 4a0888cf3). Row 5's sentence is gone, because finding 2's fix reads a relative folder too. In row 12 the sentence on the folders of `PATH` also says that it holds whatever an agent moved or linked. Beside the record's places, the heads of `git-programs.test.ts` and `git-remote-programs.test.ts` said a git starts in a linked worktree, two comments of `git-programs.ts` and `git-hooks.ts` told of the main checkout and of `PATH` what the code no longer does, and the document's paragraph on a session's `PATH` did not say that a folder is left out. The first command of `evidence:` prints `git-hooks.ts:19` alone, "No other git Owlery starts in a main checkout", which is about a main checkout. The second prints 26 calls as before, and the sentence they spoke against is corrected. `trail/phases/phase-1.md` still says that nothing says which folder it is where the configuration does not read, which row 6 corrects in the code; it stands as the phase wrote it.
location: `apps/desktop/test/git-programs.test.ts`, `apps/desktop/test/git-remote-programs.test.ts`, `apps/desktop/src/daemon/git-programs.ts`, `apps/desktop/src/daemon/git-hooks.ts`, `apps/desktop/src/daemon/daemon-children.ts`, `apps/desktop/src/daemon/github.ts`, `apps/desktop/src/daemon/worktree-starts.ts`, `apps/desktop/test/stand-ins.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `docs/testing.md`, `docs/testing.ko.md`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md`
```

## Confirmations

What matched: the rule is at each start of a `git` or a `gh` the daemon makes in a repository, read at `bounded-git.ts`, `git-hooks.ts`, `github.ts#runProcess`, `record-at-commit.ts`, `source-reads.ts`, `worktree-bases.ts`, `worktree-repository.ts` and `worktree-snapshot.ts`. The other starts under `apps/desktop/src` name their program by its full path, run the person's or the repository's own command, or are phase 2's (`claude`, the login shell).

What matched: without the change's `-C`, `test/worktree-snapshot.test.ts`, `test/worktree-repository.test.ts` and, for `github.ts`, `test/worktree-starts.test.ts` turn red, so a case holds that each works on the worktree. The same break in `source-reads.ts`, `worktree-bases.ts` and `record-at-commit.ts` passes `test/worktree-starts.test.ts`. There the act reads objects and refs that the main checkout shares with the worktree, so the answer is the same and no person meets a difference.

What matched: the seams of a place apart. A repository made with a git directory apart starts git in the folder the person added, a linked worktree of a submodule starts both programs in the submodule's own checkout, and a missing `gh` says it did not start (P5).

What matched: the four choices the phase record states. `gh` in the inner repository is right, since any other folder names another repository on GitHub. `record-at-commit.ts` and a configuration that does not read start git in `/`, where no file of a worktree chooses. `/usr/bin/du` is the system's own.

What matched: the cost of a start. `gitStart` took 3.4 ms at the median for a worktree and 2.8 ms for a main checkout, and 5.0 and 4.0 ms with 41 folders more on `PATH`, on a busy machine. The daemon's most frequent poll comes each 3 s, so a person does not notice it.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so there is none to judge.

No changed case was found that passes for another reason than before. The weakest is the snapshot's row of `test/worktree-starts.test.ts`, which asserts that a folder stands and not what the snapshot holds; `test/worktree-snapshot.test.ts` holds that.

Cases that drive another program:

- `apps/desktop/test/archived-record.test.ts` "is none for each store whose read the limit cut": the release of the held git stands on the read having ended, shown reached by the awaited `archivedRecords`.
- `apps/desktop/test/archived-record.test.ts` "is read for each repository beside one whose git does not answer": the read of `started-in` stands on every read having ended, shown reached by the awaited `archivedRecords` calls before it.
- `apps/desktop/test/archived-record.test.ts` "is read for the many stores of one repository in the places the others leave free": the read of `begun` stands on the same, shown reached by the awaited `archivedRecords` before it.
- `apps/desktop/test/branch-record.test.ts` "read a store and a branch of one repository side by side" and "end at one limit where git answers for neither": the release and `held.waiting()` stand on the reads having ended, shown reached by the awaited `started`.
- `apps/desktop/test/daemon-archived-issue.test.ts` "is asked of git at the start alone": the read of the noted calls stands on three reads of the timer, shown reached by the wait for an `inbox` that holds each number written before it.
- `apps/desktop/test/daemon-branch-facts.test.ts` "are absent after a start whose reads of the branch git failed" and "cost a pass that finds nothing new one git process": each read stands on a pass having ended, shown reached by the awaited `factsNow`.
- `apps/desktop/test/daemon-branch-record.test.ts` "stay as last held where the folder stands again once git answered": the making of the folder stands on git holding the read, shown reached by `until(() => held.waiting())`; the answer, by the awaited `readNow`.
- `apps/desktop/test/daemon-branch-record.test.ts` "stay as last held where git fails or does not answer in time": `held.waiting()` stands on the read having ended at its limit, shown reached by the awaited `readNow`.
- `apps/desktop/test/daemon-open-pull-request.test.ts` "waits at the daemon's close for a press under way": the close stands on the first press held at its `create`, shown reached by `until(() => stood.gh.heldBy(3))`, and on the second queued, by `queuedIn`; the read of the gits, by the awaited close.
- `apps/desktop/test/daemon-prerequisites.test.ts` "builds the second once the first's pull request merged": the close and the creations stand on git holding the listing, shown reached by `until(() => held.waiting())` and `until(() => again.waiting())`; the count of the listings, by the bounded `within` that expects none.
- `apps/desktop/test/merge-ask.test.ts` "refuses the press, with a sentence that says why", "refuses the press where the program that signs it refused" and "refuses the press, with the archive's sentence": the change of the route and the archive stand on the press having read GitHub, shown reached by the wait for a new call of the base's rules noted in the main checkout, which only the press makes then, since the watch holds both merges.
- `apps/desktop/test/watch-merge.test.ts` "merges with a squash where the base's rules allow it alone": the read of the calls stands on the first merge having ended, shown reached by the wait for the second work item's hold.
- `apps/desktop/test/watch-merge.test.ts` "stores the pull request merged with no request for changes": the flags set after the watch's view stand on that view having read its own flags, shown reached by `viewsOf() > viewed`, since the stand-in reads the flags before it notes the call.
- `apps/desktop/test/watch-merge.test.ts` "asks the merge of the work item made first first": the release stands on the second's read having reached its turn, shown reached by the first `repo view`, which the held view of the first cannot make, and by a wait that measures time on purpose.
- `apps/desktop/test/watch-merge.test.ts` "asks a person's press of Merge into a base after the watch's merge" and "asks a person's press of Merge and the watch's merge into one base": the release stands on the press or the watch's reads waiting for the turn, shown reached by the second read of the rules and by the two reads of the repository, each with a wait that measures time on purpose.
- `apps/desktop/test/read-limits.test.ts` "the measure of an archive's files": the end of the reads stands on the measure hanging, shown reached by `until(() => hung().length === 1)`; the ends, by the awaited `ended()`.
- none in `apps/desktop/test/worktree-starts.test.ts`, `apps/desktop/test/git-programs.test.ts`, `apps/desktop/test/git-remote-programs.test.ts`, `apps/desktop/test/prerequisites-turn.test.ts`, `apps/desktop/test/stand-ins.test.ts`, `apps/desktop/test/repositories.ts`: functions whose git or `gh` ends before the case reads; `apps/desktop/test/stand-ins.ts`, `apps/desktop/test/bring-up-world.ts`, `apps/desktop/test/chain-run.ts`, `apps/desktop/test/daemon-run.ts`, `apps/desktop/test/watch-merge-cases.ts`, `apps/desktop/test/daemon-release-hold.test.ts`: the text of stand-ins and the folder they note, with no act or wait changed.

One subject: `apps/desktop/test/git-programs.test.ts` the change adds two lines to it, and it still holds one subject, the programs a configuration names.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, and the built-app files with a stand-in for `gh` or `git`, are `unverified`; the phase record labels them so | `trail/phases/phase-1.md` | the orchestrator, by the broad run |
| Whether the screenshot run fails or draws other shots by finding 3 | `apps/desktop/test/screenshots.test.ts` | the orchestrator, by the screenshot run |
| A real `gh` and a real version manager were not started; the stand-ins show the folder and the arguments | `frame/plan.md` *Phases* | the orchestrator, by the run on the real path the frame gives |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_starts.test.ts` in `<clone>/apps/desktop` | 6 passed, and printed: P1 the session's `git` for the worktree and for the main checkout after the move; P2 the stage's `git` through a link; P3 the session's `git` at the look into a replaced submodule, the main checkout's with it untouched; P4 a relative folder of `PATH` runs the stage's `git` at a main checkout's start and not at a worktree's; P5 and P6 as *Confirmations* states |
| The same, with `test/test_tmp_fixture.test.ts`, `test/worktree-starts.test.ts`, `test/git-hooks.test.ts`, `test/git-programs.test.ts` and `test/git-remote-programs.test.ts`, in `<clone-fix>/apps/desktop` with finding 1's fix | 238 passed in 6 files; P1 and P3 ran the main checkout's `git`; P7 the screenshot stand-in gave the main checkout's head; P8 a main checkout whose configuration does not read starts in `/` with `-C`, and `deletesFiles` does not find a removal whose `-C` folder holds a space |
| `tsc --noEmit -p .` in `<clone-fix>/apps/desktop` | no line |
| `agentic mutate`, `-C <worktree>` dropped with the start left in the main checkout, over `test/worktree-starts.test.ts` | red for `github.ts`; survived for `source-reads.ts`, `worktree-snapshot.ts`, `worktree-bases.ts`, `worktree-repository.ts`, `record-at-commit.ts` |
| The same break of `worktree-snapshot.ts` over `test/worktree-snapshot.test.ts`, and of `worktree-repository.ts` over `test/worktree-repository.test.ts` | red, red |
| `agentic mutate`, `take-base.ts` with its test of the start turned around, over `test/git-programs.test.ts` | red |
| `agentic mutate`, `daemon.ts` gives `checkoutsFrom` no folder, over `test/worktree-starts.test.ts`, `test/git-programs.test.ts`, `test/git-hooks.test.ts` | survived: these cases give the folders themselves, and the line stood at the base |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, no line |
