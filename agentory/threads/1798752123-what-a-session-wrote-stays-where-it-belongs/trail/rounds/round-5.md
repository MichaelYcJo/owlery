# Review round 5: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: b682a8f6bb68457d2220af03561a922b3b676cce against 3fa89e65d
```

The round reads phase 3, `3fa89e65d..b682a8f6b`, for the first time. `<clone>` is a clone of the branch at the target. `<scratch>` is this round's scratch folder, and a file `test_tmp_*` is a probe that stands there alone. The probes push from a linked worktree to a bare repository on the disk with the system's `git`, through `sendHead` or `pushFrom`, as `test/pull-request-push.test.ts` does.

## Findings

### 1. The push from the main checkout still runs a hook and a program that git's configuration names by a path into the worktree

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/pull-request-push.ts:118`, `apps/desktop/src/daemon/git-hooks.ts:316`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r5.test.ts` in `<clone>/apps/desktop`, the cases "hooks named into the worktree" and "a program of the configuration"
```

Why it matters: S7 promises that no file of the worktree runs, and the issue that nothing unread does. In each of these a hook a stage had changed after the inspection ran, outside the sandbox. The view then said that the hook "checked the files there and not this branch's".

- `core.hooksPath` is the full path of the worktree's hooks folder, or `../item/.hooks`, or a link to that folder.
- `hook.<name>.command` is the full path of a file of the worktree.
- `.git/hooks/pre-push` is a link to the worktree's hook. The same way was open there: that file was started, and failed only because the suite's stand-in looks for its second file beside itself.

A setup that runs in a worktree writes such a path into the configuration all worktrees share, as `git config core.hooksPath "$PWD/.hooks"` does. The head of `git-programs.ts` says so of installers.

The second half is a way this phase opened. `core.sshCommand` and `credential.helper` that name a file of the worktree by its full path ran the main checkout's file at a push from the worktree. At the push from the main checkout they run the worktree's, unread as it is. `docs/architecture.md` *Agent adapters* says of such a command that it "is given the main checkout's path". A git in a main checkout gets none of the rules of `git-programs.ts`, and this push is the first of Owlery's that starts there for a worktree's work.

With the diff each way above ran the main checkout's file, and `test/pull-request-push.test.ts`, `test/git-programs.test.ts` and `test/citations.test.ts` passed. It needs cases for the ways above. A hook `reference-transaction`, which git also runs at a push, follows the same folder, but not where its own file alone is a link. `remote.<name>.receivepack` stays as the document states it.

```diff
diff --git a/apps/desktop/src/daemon/git-hooks.ts b/apps/desktop/src/daemon/git-hooks.ts
index 786bd42e9..88d0d13f9 100644
--- a/apps/desktop/src/daemon/git-hooks.ts
+++ b/apps/desktop/src/daemon/git-hooks.ts
@@ -263,7 +263,7 @@ const noHooks = (names: readonly string[]): [string, string][] => [["core.hooksP
 const NOTHING: Elsewhere = { settings: [], variables: {} };
 
 /** The environment with the settings, beside those it gives already, and the variables. */
-function given(env: NodeJS.ProcessEnv, settings: readonly [string, string][], variables: Record<string, string> = {}): Record<string, string> {
+export function given(env: NodeJS.ProcessEnv, settings: readonly [string, string][], variables: Record<string, string> = {}): Record<string, string> {
   const before = Number(env.GIT_CONFIG_COUNT ?? 0) || 0;
   const made = { ...env, ...variables, GIT_CONFIG_COUNT: String(before + settings.length) } as Record<string, string>;
   settings.forEach(([key, value], index) => Object.assign(made, { [`GIT_CONFIG_KEY_${String(before + index)}`]: key, [`GIT_CONFIG_VALUE_${String(before + index)}`]: value }));
@@ -309,11 +309,11 @@ function* readAt(folder: string, stands: Stands, env: NodeJS.ProcessEnv): Steps<
   return { named, own: main === before ? own : yield* found(env, main), main };
 }
 
-function* ruled(folder: string, env: NodeJS.ProcessEnv | undefined, { hooks, args = [], gh = false }: StartsAs): Steps<GitStart> {
+function* ruled(folder: string, env: NodeJS.ProcessEnv | undefined, { hooks, args = [], gh = false, apart = false }: StartsAs): Steps<GitStart> {
   const stands = yield* standsAt(folder);
   const before = env ?? process.env;
   const as = (now: NodeJS.ProcessEnv): NodeJS.ProcessEnv | undefined => (now === before ? env : now);
-  if (stands.shares === null && !makesWorktree(args)) return { ...startFor(folder, null), env: as(yield* outsideWorktrees(before, folder)) };
+  if (stands.shares === null && !makesWorktree(args) && !apart) return { ...startFor(folder, null), env: as(yield* outsideWorktrees(before, folder)) };
   const { named, own, main } = yield* readAt(folder, stands, before);
   const { settings, variables } = yield* programsAt(stands, named, own, main);
   const off = stands.shares === null || hooks === "kept" ? [] : noHooks(named.names);
@@ -428,6 +428,7 @@ interface StartsAs {
   hooks?: "kept";
   args?: readonly string[];
   gh?: boolean;
+  apart?: boolean;
 }
 
 /**
diff --git a/apps/desktop/src/daemon/git-programs.ts b/apps/desktop/src/daemon/git-programs.ts
index 2e7e8bb58..1f353278f 100644
--- a/apps/desktop/src/daemon/git-programs.ts
+++ b/apps/desktop/src/daemon/git-programs.ts
@@ -77,7 +77,7 @@ import { partialOf } from "./whole-file";
 export type Setting = readonly [key: string, value: string | null];
 
 /** The keys `startedElsewhere` reads, as git lists them: the section and the name in lower case. */
-const READS = /^(?:filter\..*\.(?:clean|smudge|process|required)|gpg\.(?:.*\.)?program|gpg\.ssh\.defaultkeycommand|merge\..*\.driver|core\.(?:fsmonitor|sshcommand|askpass|alternaterefscommand)|credential\.(?:.*\.)?helper|ssh\.variant|gc\.recentobjectshook)$/su;
+const READS = /^(?:filter\..*\.(?:clean|smudge|process|required)|gpg\.(?:.*\.)?program|gpg\.ssh\.defaultkeycommand|merge\..*\.driver|core\.(?:fsmonitor|sshcommand|askpass|alternaterefscommand)|credential\.(?:.*\.)?helper|ssh\.variant|gc\.recentobjectshook|hook\..*\.command)$/su;
 
 /** Whether a setting of the key says anything of the programs git starts. */
 export const ofProgram = (key: string): boolean => READS.test(key);
@@ -489,6 +489,8 @@ export function startedElsewhere(settings: readonly Setting[], place: ProgramPla
     if (/^merge\..*\.driver$/su.test(name) && command !== null && command !== "") given.settings.push([name, mergedApart(command, place, home)]);
   }
 
+  for (const [name, command] of last) if (/^hook\..*\.command$/su.test(name) && command !== null && moved(command, place, home) !== command) given.settings.push([name, moved(command, place, home)]);
+
   const key = last.get("gpg.ssh.defaultkeycommand") ?? "";
   // Git splits this command into its words itself and starts it with no shell.
   if (key.trim() !== "") given.settings.push(["gpg.ssh.defaultKeyCommand", `sh -c 'cd "$0" && exec "$@"' ${quoted(place.main)} ${moved(key, place, home)}`]);
diff --git a/apps/desktop/src/daemon/github.ts b/apps/desktop/src/daemon/github.ts
index c14b35693..dd4b8442d 100644
--- a/apps/desktop/src/daemon/github.ts
+++ b/apps/desktop/src/daemon/github.ts
@@ -179,12 +179,12 @@ export interface Ended {
  * the same environment. Each starts where `worktree-starts.ts` says. Where the
  * configuration cannot be read it is given as one that failed with git's words.
  */
-export async function runProcess(command: string, args: readonly string[], options: { cwd: string; env: Record<string, string>; limitMs: number; ended?: AbortSignal; starts?: () => void; keepEnd?: boolean; input?: string; hooks?: "kept" }): Promise<Ended> {
+export async function runProcess(command: string, args: readonly string[], options: { cwd: string; env: Record<string, string>; limitMs: number; ended?: AbortSignal; starts?: () => void; keepEnd?: boolean; input?: string; hooks?: "kept"; apart?: boolean }): Promise<Ended> {
   const began = Date.now();
   let start: GitStart = { cwd: options.cwd, first: [], env: options.env };
   if (options.ended?.aborted !== true) {
     try {
-      start = await gitStart(options.cwd, options.env, options, command === "git" ? { args, hooks: options.hooks } : { gh: true });
+      start = await gitStart(options.cwd, options.env, options, command === "git" ? { args, hooks: options.hooks, apart: options.apart } : { gh: true });
     } catch (error) {
       const said = error instanceof Error ? error.message : String(error);
       const unread = { code: null, signal: null, error: null, out: "", err: "", stopped: false };
@@ -386,8 +386,8 @@ export class PushFailed extends Error {
  * first line that is not its `To <address>` line, which names the remote and
  * not why it refused.
  */
-export async function pushCommit(cli: Pick<GitHubCli, "cwd" | "env" | "limitMs" | "ended" | "starts">, remote: string, commit: string, as: string): Promise<void> {
-  const ended = await runProcess("git", ["push", remote, `${commit}:refs/heads/${as}`], { hooks: "kept", cwd: cli.cwd, env: { ...cli.env, GIT_TERMINAL_PROMPT: "0" }, limitMs: cli.limitMs, ended: cli.ended, starts: cli.starts });
+export async function pushCommit(cli: Pick<GitHubCli, "cwd" | "env" | "limitMs" | "ended" | "starts">, remote: string, commit: string, as: string, apart = false): Promise<void> {
+  const ended = await runProcess("git", ["push", remote, `${commit}:refs/heads/${as}`], { hooks: "kept", apart, cwd: cli.cwd, env: { ...cli.env, GIT_TERMINAL_PROMPT: "0" }, limitMs: cli.limitMs, ended: cli.ended, starts: cli.starts });
   const why = whyFailed(`git push to ${remote}`, ended, cli.limitMs);
   if (why !== null) {
     const said = gfmLines(ended.err).filter((line) => !/^To /u.test(line.trim()));
diff --git a/apps/desktop/src/daemon/pull-request-push.ts b/apps/desktop/src/daemon/pull-request-push.ts
index cde66b079..f4264355a 100644
--- a/apps/desktop/src/daemon/pull-request-push.ts
+++ b/apps/desktop/src/daemon/pull-request-push.ts
@@ -7,8 +7,10 @@
 // checkout, which no session writes, so nothing of the worktree runs, and the
 // work item says so. Both sendings of `pull-request-send.ts` push through it.
 import { listedWords } from "./chain/says";
-import { type OwnPlace, ownPlace } from "./git-hooks";
-import { type Ended, type GitHubCli, PushFailed, pushCommit } from "./github";
+import { devNull } from "node:os";
+import { dirname } from "node:path";
+import { type OwnPlace, fileOutside, given, ownPlace } from "./git-hooks";
+import { type Ended, type GitHubCli, PushFailed, pushCommit, runProcess } from "./github";
 import { hookStands } from "./hook-stands";
 import { type IgnoredReads, writingStages } from "./ignored-reads";
 import type { Held, RepositoryStore } from "./repositories";
@@ -103,6 +105,14 @@ function refusedSays(place: PushPlace, ended: Ended): string {
   return `${ran}. ${printed === "" ? "It printed nothing" : `It printed: ${closed(printed)}`.replace(/\.$/u, "")}. Push the branch from the Changes tab, where the hook runs in the worktree, and then have Owlery go on`;
 }
 
+/** The environment of a push that runs no hook of a linked worktree: where the way to the hook's file leads into one, the hooks folder is the one that stands for it in the main checkout, or none where no such folder is known. */
+async function hooksApart(at: Pick<GitHubCli, "cwd" | "env" | "limitMs" | "ended">): Promise<Record<string, string>> {
+  const asked = await runProcess("git", ["rev-parse", "--path-format=absolute", "--git-path", `hooks/${PUSH_HOOK}`], { hooks: "kept", ...at });
+  const file = asked.out.replace(/\n$/u, "");
+  const outside = asked.code === 0 ? await fileOutside(file, at) : null;
+  return outside === file ? at.env : given(at.env, [["core.hooksPath", outside === null ? devNull : dirname(outside)]]);
+}
+
 /**
  * Pushes the commit to the branch `as` of the remote from the place, and gives
  * what the work item says of the push: that the hook ran outside the worktree
@@ -113,9 +123,10 @@ function refusedSays(place: PushPlace, ended: Ended): string {
  */
 export async function pushFrom(place: PushPlace, cli: GitHubCli, remote: string, commit: string, as: string): Promise<string | null> {
   // `starts` is asked for the push alone: what is read of the hook after it writes nothing.
-  const { starts: _, ...here } = { ...cli, cwd: place.cwd };
+  const { starts: _, ...at } = { ...cli, cwd: place.cwd };
+  const here = place.unread === null ? at : { ...at, env: await hooksApart(at) };
   try {
-    await pushCommit({ ...here, starts: cli.starts }, remote, commit, as);
+    await pushCommit({ ...here, starts: cli.starts }, remote, commit, as, place.unread !== null);
   } catch (error) {
     if (!(error instanceof PushFailed) || !endedBefore(error.ended) || !(await hookStands(here, PUSH_HOOK))) throw error;
     throw new Error(refusedSays(place, error.ended));
```

```aicd
verdict: fixed f85b0278b
answer: The rule is wider than the record's diff, which knows a command by the spelling of a full path alone. At a push that starts outside the worktree, each part of each command and program that git's configuration or environment names is looked up on the disk, and one whose way comes to a linked worktree of the repository, by a link, `..`, the home or another letter's case, is the main checkout's file at that place (`git-hooks.ts#apartFrom`, `worktree-starts.ts#ledInto`). A way that comes to a linked worktree of another repository stays as it is. `core.sshCommand`, `credential.helper` with its form for an address, `core.askPass`, `gpg.program` with its forms and `gpg.ssh.defaultKeyCommand`, and `GIT_SSH_COMMAND`, `GIT_SSH`, `GIT_ASKPASS` and `SSH_ASKPASS`: the main checkout's file, a case each in `test/git-apart.test.ts`. `hook.<name>.command`: the same, and the hook is off where the main checkout lacks a file it names, since it would refuse every push. The hooks folder, through `core.hooksPath`, as a link, or with one hook in it that is a link, `reference-transaction` among them: the main checkout's, through a folder made for the push where one hook alone is a link (`pull-request-push.ts#apart`). An `include.path` whose file is a worktree's refuses the push with the way on, since git passes over no one file of its configuration and such a file can hold a command in itself. `receivepack`, `core.gitProxy` and an `ext::` address, also by `pushInsteadOf`, stand for the remote itself and stay the document's exception. `gaps.md` names them, and what a file of the main checkout starts itself, a path a command puts together, `push.recurseSubmodules` and a second push hook that did not run. `core.alternateRefsCommand` follows the rule, and a push starts none. ee54798cc and 690d8622e take a path with words after it in one quote. Each case of `test/git-apart.test.ts` shows git by itself start the worktree's program, and 25 of its 27 failed with the look-up taken out; the two others failed with the refusal and with the early return taken out. Mutants that survived: the end of a part inside a quote, and the choice between two parts of a letter, turned red by "a hook of the configuration" of `test/pull-request-push.test.ts`, the second once 690d8622e made the choice one line; the word `:(optional)`, by the row 8a406839b changed; git's folder as a place for a worktree's file, by 9ed0c6549; a hook that is no link beside one that is, by dc78393ed. Cases that drive another program: none in `apps/desktop/test/git-apart.test.ts`: each awaits the git it starts to its end; `apps/desktop/test/pull-request-push.test.ts`: each awaits the sending, whose git and hooks have ended by then.
location: `apps/desktop/src/daemon/git-hooks.ts`, `apps/desktop/src/daemon/git-programs.ts`, `apps/desktop/src/daemon/worktree-starts.ts`, `apps/desktop/src/daemon/pull-request-push.ts`, `apps/desktop/src/daemon/hook-stands.ts`, `apps/desktop/test/git-apart.test.ts`, `apps/desktop/test/pull-request-push.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`
```

### 2. A file that git ignores inside a submodule counts as read, and the worktree's hook then runs it

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/unread-work.ts:106`, `apps/desktop/src/daemon/ignored-reads.ts:130`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r5.test.ts` in `<clone>/apps/desktop`, the case "ignored inside"
```

Why it matters: it is the second row of the issue's table, one folder deeper. A file below a folder that the submodule ignores was changed while a build stage ran. `unreadWork` gave no path and no sentence, so the push starts in the worktree, and its hook can run that file, such as an installed package of the submodule. The same change in an ignored folder of the worktree, and in a repository inside one, was told. `git ls-files --ignored` names nothing inside a submodule, and `lookInside` leaves ignored files out. No line of `gaps.md` says so.

With the diff the change is told, and `test/ignored-reads.test.ts` passed. A submodule that could not be looked into has to count as a stage not read, which the diff does not do yet: throw there where a look's `unread` holds a sentence. The record of a check then names those files too, since it reads the same.

```diff
diff --git a/apps/desktop/src/daemon/ignored-reads.ts b/apps/desktop/src/daemon/ignored-reads.ts
index 477e0337c..ca7fea799 100644
--- a/apps/desktop/src/daemon/ignored-reads.ts
+++ b/apps/desktop/src/daemon/ignored-reads.ts
@@ -24,6 +24,7 @@ import { type ChangedFolder, type IgnoredRead, readIgnored } from "./ignored-fil
 import { isRecord } from "./json-values";
 import type { ReadOf } from "./run-files-kept";
 import { writeWholeFile } from "./whole-file";
+import { lookWhole } from "./submodule-look";
 import { BRANCH_OUTPUT_BYTES } from "./worktree-git";
 
 /** The folder of the run folder that holds the reads, one folder for each work item. */
@@ -127,7 +128,7 @@ export class IgnoredReads {
     const ended = AbortSignal.any([this.closing.signal, AbortSignal.timeout(limitMs)]);
     try {
       mkdirSync(this.folder(of.id), { recursive: true, mode: 0o700 });
-      const listed = await listedIgnored(of.worktree, limitMs);
+      const listed = [...(await listedIgnored(of.worktree, limitMs)), ...(await lookWhole(of.worktree, new Set())).looked.flatMap(({ ignored }) => ignored)];
       ended.throwIfAborted();
       return await inThread(this.options.ignoredFilesScript, { worktree: of.worktree, listed, against: against ? this.folder(of.id, "before") : null, changed: this.folder(of.id, "changed.json"), into: next ? this.folder(of.id, "next") : null }, ended);
     } catch (error) {
```

```aicd
verdict: fixed f85b0278b
answer: The reads around a stage list what each submodule ignores too (`submodule-look.ts#ignoredInside`), nested ones among them, and a submodule that could not be read fails the read, so the stage counts as not read. The record's diff called `lookWhole`, which also compares the submodule's files, and a file whose filter the person's configuration does not name would then have failed every read. The new read lists alone and asks for no comparison. It ends at the read's bound while its git still runs. One state beside it is closed with it: git names nothing in the folder of a submodule that is not initialized, so a file a session put there counted as read, and it is unread now. Cases: "hold what a submodule ignores too" and "ends at its bound while the git that looks" in `test/ignored-reads.test.ts`, and "is what a session put into the folder of a submodule" in `test/unread-work.test.ts`, each red with its lines taken out. Mutants that survived: the comparison left in, turned red by the filter dc78393ed puts into the first case; the folder inside another submodule, by the lines dc78393ed adds to the third. Cases that drive another program: `apps/desktop/test/ignored-reads.test.ts` "ends at its bound while the git that looks": the read of the hanging git's process stands on that git started and not ended, shown reached by the end of the read `before`, whose bound of 1 s starts with the read; none in `apps/desktop/test/unread-work.test.ts`: each awaits the git it starts to its end.
location: `apps/desktop/src/daemon/submodule-look.ts`, `apps/desktop/src/daemon/ignored-reads.ts`, `apps/desktop/src/daemon/unread-work.ts`, `apps/desktop/test/ignored-reads.test.ts`, `apps/desktop/test/unread-work.test.ts`
```

### 3. Where the main checkout holds no push hook and the worktree does, no hook runs and nobody is told

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/pull-request-push.ts:123`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r5.test.ts` in `<clone>/apps/desktop`, the case "a hook the main checkout does not hold"
```

Why it matters: the push went, no hook ran, and the work item said nothing. The changelog says "The work item says when its branch's files were not checked", and `docs/design.md` that nothing stands "where the repository has no push hook", which it has. Before this phase the hook ran. It was so in three states that are common: a hooks folder git ignores that a setup made in the worktree alone, as a hook manager does; a main checkout on a commit without the hook; and `core.hooksPath` in the worktree's own configuration. By the code, a bare repository whose hooks stand in the tree is a fourth, at every such push. What the hook would have uploaded is not uploaded either.

The diff says it, and `test/pull-request-push.test.ts` passed with it. Running the worktree's hook is no way out, since it is unread. `docs/design.md` and its Korean edition, the field's comment in `protocol-work-item.ts`, S52 and H7 need the same words.

```diff
diff --git a/apps/desktop/src/daemon/pull-request-push.ts b/apps/desktop/src/daemon/pull-request-push.ts
index cde66b079..35e4bdab2 100644
--- a/apps/desktop/src/daemon/pull-request-push.ts
+++ b/apps/desktop/src/daemon/pull-request-push.ts
@@ -120,6 +120,10 @@ export async function pushFrom(place: PushPlace, cli: GitHubCli, remote: string,
     if (!(error instanceof PushFailed) || !endedBefore(error.ended) || !(await hookStands(here, PUSH_HOOK))) throw error;
     throw new Error(refusedSays(place, error.ended));
   }
-  if (place.unread === null || !(await hookStands(here, PUSH_HOOK))) return null;
+  if (place.unread === null) return null;
+  if (!(await hookStands(here, PUSH_HOOK))) {
+    const { starts: _starts, ...there } = cli;
+    return (await hookStands(there, PUSH_HOOK)) ? `No push hook ran when Owlery pushed \`${commit.slice(0, 7)}\`: the one in the work item's worktree did not run, and none stands in ${placeSaid(place)}. ${place.unread} To have it check this branch's files, push from the Changes tab, where the hook runs in the worktree.` : null;
+  }
   return `The repository's push hook ran in ${placeSaid(place)} when Owlery pushed \`${commit.slice(0, 7)}\`, and ${ELSEWHERE}. ${place.unread} To have it check this branch's files, push from the Changes tab, where the hook runs in the worktree.`;
 }
```

```aicd
verdict: fixed f85b0278b
answer: As the record gives it: where no push hook stands at the place the push started and one stands in the worktree, the work item says that none ran, and what was unread. The same words stand in `docs/design.md` and its Korean edition, in the comments of the field and of the store, and in S52. H7 gives the sentence as S52's, so it stands. The five rows of "runs the main checkout's file where the repository names the worktree's by" hold it in their second half, where the main checkout holds no hook, and failed with the sentence left out and with it said always. Cases that drive another program: none in `apps/desktop/test/pull-request-push.test.ts`: each awaits the sending to its end.
location: `apps/desktop/src/daemon/pull-request-push.ts`, `apps/desktop/src/daemon/repositories.ts`, `apps/desktop/src/shared/protocol-work-item.ts`, `apps/desktop/test/pull-request-push.test.ts`, `docs/design.md`, `docs/design.ko.md`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/design.md`
```

### 4. After Owlery merges a base that moved, every push counts the base's files as unread

```aicd
severity: should
kind: frame gap
location: `apps/desktop/src/daemon/unread-work.ts:123`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r5.test.ts` in `<clone>/apps/desktop`, the case "rest": with the base merged after the inspection, `paths` is the base's file
```

Why it matters: an inspection stands through a merge of the base that git makes alone (`chain/step.ts`, the step `cleared`), so a pull request held on its base's tip is merged up and pushed with no further review. F26 of `frame/grounding.md` says that every tracked file was read at that push, and this state is not in it. From then on no push of that work item runs the hook over the branch's files, also in a repository where nothing else is unread, and S51 holds no more. The sentence says "These changed after the inspection read the branch" and names three files of other people's work, so the person looks for a change of the branch where there is none.

```text
The choice, for the orchestrator:

- Count a file as read where it stands as the branch's own base holds it, at the commit of the
  base the head has merged: a path is unread where it differs from the review's commit and from
  that commit too. No session of this work item wrote such a file. It costs a second comparison,
  only where the first gave a path. Recommended where the base is a branch of the remote. A base
  that is another work item's branch can hold what nobody read, and stays as now.
- Or keep the count, and have the sentence say "the base was merged after the inspection" in the
  place of the three names where each path is such a one. The changelog and `gaps.md` then name
  the state.
```

```aicd
verdict: fixed f85b0278b
answer: The ruling stands in `frame/plan.md` *Judgments of the run*. A path counts as unread where it differs from the commit a review read and from the remote's base branch, at the newest commit of it that the branch holds by the clone's remote-tracking branch. The second comparison runs only where the first gave a path. A base that exists here alone has no such commit, so its files count as unread as before, and the push then starts in the main checkout. One thing follows from the rule: a file that a session put back to what the base holds counts as read too, since the remote has it so. "A base merged after the review makes its files unread" in `trail/phases/phase-3.md` was true of its commit and is false of a remote's base now. The case "is no file that stands as the remote's base branch holds it" holds both bases, a change after the merge and a base that moved again, and failed with the second comparison taken out and with the local branch in the place of the remote's. A mutant that took the base's newest commit in the place of the merged one survived, and the line dc78393ed adds turns it red. Cases that drive another program: none in `apps/desktop/test/unread-work.test.ts`: each awaits the git it starts to its end.
location: `apps/desktop/src/daemon/unread-work.ts`, `apps/desktop/test/unread-work.test.ts`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/plan.md`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/design.md`, `docs/architecture.md`, `docs/architecture.ko.md`
```

### 5. Three sentences say less than a person meets

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md:28`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md:29`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/plan.md:14`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r5.test.ts` in `<clone>/apps/desktop`, the case "hooks that look at the checkout"
```

Why it matters: a push hook that refuses a push while `main` is checked out is a common one. It reads the branch of the folder it runs in. The main checkout mostly has `main` checked out, so such a hook now refuses Owlery's push of every branch with something unread, which the changelog itself calls the usual state. The chain stops at each pull request until the person pushes. The way on works: in the worktree the same hook let the push go. The changelog names only what the worktree alone holds, and the plan's `chosen` row says "the chain stops for nobody", by which the orchestrator would settle a question on it wrongly.

The third sentence says "changed while an agent worked". A session in a pane is an agent too, and `gaps.md` says that its changes of ignored files are not seen, so a person who works in a pane would trust the check wrongly.

```text
changelog.md, the last bullet, in its place:
- Your push hook can refuse Owlery's push from the main checkout where it would pass in the
  worktree: because it needs something that only the worktree has, or because it reads which branch
  is checked out, as a hook does that lets nobody push from `main`. Owlery then opens no pull
  request until you push from the Changes tab.

changelog.md, the bullet that opens "Unread is", its first sentence, in its place:
- Unread is a file that differs from what the newest review round or the inspection read, and a
  file that git ignores, such as an installed package, that changed while a stage of Owlery's own
  chain worked. Owlery does not see what an agent in a pane changes among the ignored files.

frame/plan.md, the `chosen` cell of the push, its last words, in the place of "and the chain stops
for nobody":
and the chain stops only where the main checkout's hook refuses, with the way on in its reason
```

```aicd
verdict: fixed f85b0278b
answer: The three sentences read as the record gives them. The one on unread files also says what a merge of the base does now, and one more names the hook or the program named by a path into a worktree and the settings file that stops the push. The plan's row says what can stop the chain now: a hook of the main checkout that refuses, and a settings file of a linked worktree, each with the way on. Both nits are done: a refusal in the worktree no longer sends the person to the Changes tab, where the hook would refuse again, but has them settle it and have Owlery go on, in S8 and the changelog too; and `gaps.md` names what a clean filter or `ident` takes out of a file. Cases that drive another program: `apps/desktop/test/daemon-push-hook.test.ts` "stops the stage where it refuses": the read of the chain's words stands on the stage ended, shown reached by the wait for the chain at `stopped`; the reads after the next start stand on the pull request opened, shown reached by the wait for the chain at `rested`.
location: `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/plan.md`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/design.md`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md`, `apps/desktop/src/daemon/pull-request-push.ts`, `apps/desktop/test/daemon-push-hook.test.ts`
```

## Confirmations

What matched, whether an unread file runs: a hook in the tree, below git's folder and below an ignored folder ran as the main checkout's copy, with the main checkout's script, where the configuration names it relatively to the checkout. A change that `skip-worktree` hides, a file written again outside a sparse checkout, a repository inside the worktree and a script below a folder named `d.md` were each unread.

What matched, the records' `.md` files: git lists a path and the exemption reads its end, so no other kind of file passes by a folder's name. A link named `l.md` and a file with a first line for a shell do pass. Neither runs unless a hook that was read calls it by that name.

What matched, the clean filter in the comparison: it ran the main checkout's script, in the main checkout, over content a session wrote. That is the rule on such programs, which every `git status` of Owlery's follows already, and none of the acts the issue names.

What matched, a change between the read and the push: no session of the chain runs then, and the commit is named by its id. The limit in `gaps.md` is true.

What matched, the refusal: the sentence named the folder and what the hook printed, and the next sending after a push by hand pushed nothing and ran no hook.

What matched, the view's sentence: it comes with the open pull request at the pushed commit, and goes at another head, at a merge and at the person's push from the Changes tab.

What matched, `50b2b820c`: the moved lines are the same but for where each reads its uses from, and each is still read at the call. It changes no behaviour.

What matched, the rows of R1: each `rewritten` statement states the new fact in both editions, and the `stands` rows stand. "This holds at the four acts that keep the hooks", which phase 3 left, is false for the push from the main checkout until finding 1 is fixed, and true then.

What matched, the limits in `gaps.md`: the nested main checkout, the relative address of a remote, the filter's cost, the sentence that waits for a read and the push with no refs are limits, and true. A person is told of the last two by what they see. The pane's files are the one that the changelog has to tell, as finding 5 states.

`node apps/desktop/scripts/case-candidates.mjs --new 3fa89e65d` printed no line, so there is none to judge.

Cases that drive another program:

- `apps/desktop/test/daemon-push-hook.test.ts` "runs in the main checkout where a stage changed a file git ignores": the read of the hook's notes stands on the push ended, shown reached by the wait for the chain at `rested`; after the person's push it stands on the answer `pushed`, and the sentence's end on the wait for `pushHooks` at null
- `apps/desktop/test/daemon-push-hook.test.ts` "stops the stage where it refuses": the reads stand on the stage ended, shown reached by the waits for the chain at `stopped` and then at `rested`
- `apps/desktop/test/daemon-push-hook.test.ts` "runs in the main checkout where a file of the worktree is unread": the reads of the notes, the remote and the store stand on the marks pushed, shown reached by the wait for `merged`
- `apps/desktop/test/merge-left-view.test.ts` "raises one notification that says so": the read of the new sentence stands on the view open, shown reached by the wait for the view before it
- none in `apps/desktop/test/pull-request-push.test.ts`, `apps/desktop/test/unread-work.test.ts`, `apps/desktop/test/pull-request.test.ts`, `apps/desktop/test/config-turns.test.ts`, `apps/desktop/test/pull-request-send-head.test.ts` and `apps/desktop/test/unsent-marks.test.ts`: each awaits the git it starts to its end; `apps/desktop/test/repositories.test.ts` and `apps/desktop/test/view-line.test.ts`: no program; `apps/desktop/test/screenshots-app.ts`, `apps/desktop/test/screenshots-scene.ts` and `apps/desktop/test/screenshots-merge-left.ts`: a scene's text, and a wait that holds the new sentence

One subject: `apps/desktop/src/daemon/daemon-work-items.ts` the change adds one import and one field of the lists, whose rule stands in `pull-request-push.ts`, and the file still holds the work item as the lists carry it.

One subject: `apps/desktop/src/daemon/repositories.ts` the change adds one stored field with its reader and its writer, and the file still holds the store alone.

One subject: `apps/desktop/src/renderer/index.html` the change adds one paragraph with its style, and the file still holds the window's page.

One subject: `apps/desktop/test/repositories.test.ts` the change adds the case of the new stored field, and the file still holds the store's cases.

One subject: `apps/desktop/test/view-line.test.ts` the change adds the case of the new sentence, and the file still holds what the view says of a work item.

## Nits

| What differs | Location |
|---|---|
| The comparison asks git, so what a clean filter or `ident` takes out of a file is not seen: with a read `.gitattributes` that gives a file `ident`, `$Id: anything $` in the place of `$Id$` is no change. It takes a repository that gives one of them to a file its hook runs. A line of the limits would say so | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not done* |
| The reason of a refusal in the worktree also says to push from the Changes tab, "where the hook runs in the worktree", which is where it just refused. S8 asks for it | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/design.md` *User scenarios & acceptance*, S8 |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at this tree are `unverified`, as `gaps.md` labels them | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not verified* | the orchestrator, by the broad run |
| The screenshot run over the view `merge-left`, and `test/merge-left-view.test.ts`, which starts the built app, were read and not run | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not verified* | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_r5.test.ts` in `<clone>/apps/desktop`, "hooks named into the worktree" | the worktree's planted hook ran in the main checkout for the full path, the path with `..`, the link and `hook.x.command`; with the diff of finding 1 the main checkout's ran in all five |
| The same, "a program of the configuration", at a push from the worktree and at one from the main checkout | `core.sshCommand` and `credential.helper`: the main checkout's file, then the worktree's; with the diff the main checkout's at both. `remote.origin.receivepack`: the worktree's at both |
| The same, "a hook the main checkout does not hold" | sent, no hook ran, nothing told, in the three states |
| The same, "hooks that look at the checkout" | the hook that refuses `main` refused the push from the main checkout, and let the one from the worktree go; one that needs `node_modules` refused from the main checkout |
| The same, "what counts as read" and "rest" | as *Confirmations*, finding 4 and the first nit state |
| The same, "ignored inside" | the change in the submodule was not told, the two others were; with the diff of finding 2 all three |
| The diffs of findings 1 to 3, each alone in the clone, `tsc --noEmit` and the test files each finding names | no error of a source file; passed |
| `node apps/desktop/scripts/case-candidates.mjs --new 3fa89e65d`, `node scripts/file-sizes-notice.mjs --grew 3fa89e65d` | no line, exit 0; the five files of the `One subject:` lines |
