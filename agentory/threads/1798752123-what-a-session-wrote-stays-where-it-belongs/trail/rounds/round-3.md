# Review round 3: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: 7dd91425d, fixes 533cc87ea..7dd91425d
```

The round verifies the fix pass of round 2, `533cc87ea..edc758ef0`, and reads phase 2, `edc758ef0..7dd91425d`, for the first time, with the merge of the base at `5a57a3835`. `<clone>` is a clone of the branch at the target. `<scratch>` is this round's scratch folder, and a file `test_tmp_*` is a probe that stands there alone. In the probes the main checkout's `.picked` names the program `one` and the worktree's names `two`. No probe used a person's login.

## Findings

### 1. Two ways the look takes the wrapper for the program, and the session then starts the `claude` a file of the worktree picks

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/claude-program.ts:118`, `apps/desktop/src/daemon/claude-program.ts:83`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_look.test.ts` in `<clone>/apps/desktop`, the cases "wrapper in node that changes the arguments" and "a shim that starts its program as a child", the second with `/bin/ps` replaced by a program that fails
```

Why it matters: the issue asks that no file of a worktree chooses the program, and S49 that a session does not start where the program cannot be told. In both ways the session started `two`, outside the sandbox, and nobody was told.

- **A wrapper that hands its child other arguments.** `programIn` takes the last process that holds the launch's arguments one after another. Where a wrapper puts an argument between them, its child does not hold them, and the wrapper itself is the last. Line 118 refuses that for a program of macOS alone, since macOS hides its environment. A wrapper whose first line names `env node`, or another interpreter that is not macOS's, is taken. The look ran `one` in the main checkout, and the session ran the wrapper in the worktree, which picked `two`. The same wrapper written for `/bin/sh` was refused.
- **A list of processes that macOS did not give.** `treeOf` reads `/bin/ps` with a limit of 5 seconds, and takes a failure for an empty list. The tree is then the first process alone, so a shim that starts its program as a child looks like a program with no child. The session started the shim in the worktree, and it ran `two`. This is the plain shim of S47. It takes a machine that cannot start a process or is that slow in the moment of the look, as where programs an earlier command left use up what the person may run.

The diff refuses both, and `test/claude-program.test.ts` passes with it. Claude Code's own file may have a child, as its `security` is one, so the signature decides there. H8 gives the rule without this condition, so it needs the same words.

```diff
--- a/apps/desktop/src/daemon/claude-program.ts
+++ b/apps/desktop/src/daemon/claude-program.ts
@@ -78,9 +78,11 @@ function printed(program: string, args: readonly string[]): Promise<string | nul
   });
 }
 
-/** The process `first` and every one it started that runs now, each with its parent's id. */
-async function treeOf(first: number): Promise<Map<number, number>> {
-  const parents = new Map(((await printed("/bin/ps", ["-axo", "pid=,ppid="])) ?? "").split("\n").map((line): [number, number] => line.trim().split(/\s+/).map(Number) as [number, number]));
+/** The process `first` and every one it started that runs now, each with its parent's id, or null where the system lists none. */
+async function treeOf(first: number): Promise<Map<number, number> | null> {
+  const listed = await printed("/bin/ps", ["-axo", "pid=,ppid="]);
+  if (listed === null) return null;
+  const parents = new Map(listed.split("\n").map((line): [number, number] => line.trim().split(/\s+/).map(Number) as [number, number]));
   const tree = new Map([[first, parents.get(first) ?? 0]]);
   // A process can stand before the one that started it in the list, so it is gone through until it gives no other.
   for (let before = 0; before < tree.size; ) {
@@ -108,10 +110,13 @@ function isFile(path: string): boolean {
   }
 }
 
+/** Those of the processes none of whose children is one of them. */
+const lastOf = (held: readonly [number, Process][], tree: ReadonlyMap<number, number>): [number, Process][] => held.filter(([pid]) => !held.some(([other]) => tree.get(other) === pid));
+
 /** The program that took the launch's arguments among the processes of a look: the one that holds them and none of whose children does. Null where none or more than one is so, and where that one is a program of macOS that started another, such as a script whose child is given the arguments in another way. `main` is the folder the look started in, and `given` its environment. */
 export function programIn(tree: ReadonlyMap<number, number>, processes: ReadonlyMap<number, Process>, launch: readonly string[], main: string, given: Readonly<Record<string, string>>): Program | null {
   const held = [...processes].filter(([, { args }]) => launchAt(args, launch) >= 0);
-  const last = held.filter(([pid]) => !held.some(([other]) => tree.get(other) === pid));
+  const last = lastOf(held, tree);
   if (last.length !== 1) return null;
   const [id, { file, args, env }] = last[0]!;
   // The system shows no environment of a program of its own, and a look always gives one.
@@ -132,7 +137,7 @@ export function programIn(tree: ReadonlyMap<number, number>, processes: Readonly
 
 /** Ends every process of a look: each is asked to end, and what still runs after the grace is killed. `ended` says whether the first one did already, whose id can then be another's. */
 async function endLook(first: number, ended: boolean): Promise<void> {
-  const tree = await treeOf(first);
+  const tree = (await treeOf(first)) ?? new Map([[first, 0]]);
   if (ended) tree.delete(first);
   const signalled = (signal: NodeJS.Signals | 0): boolean => {
     let any = false;
@@ -163,7 +168,7 @@ export interface Look {
 class NotRead extends Error {}
 
 /** Starts the file in `main` and reads the program it became, once it answers. It throws a `NotRead` that says why it read none. */
-async function look(file: string, main: string, { args, env, opens, answers }: Look, limitMs: number): Promise<Program> {
+async function look(file: string, main: string, { args, env, opens, answers }: Look, limitMs: number, signature: string): Promise<Program> {
   const child = spawn(file, args, { cwd: main, env, stdio: ["pipe", "pipe", "pipe"], detached: true });
   // A process that ended early closes its input; its exit says so.
   child.stdin.on("error", () => {});
@@ -183,6 +188,7 @@ async function look(file: string, main: string, { args, env, opens, answers }: L
       child.stdin.write(opens);
     });
     const tree = await treeOf(child.pid!);
+    if (tree === null) throw new NotRead("macOS did not list its processes");
     const processes = new Map<number, Process>();
     for (const line of ((await printed("/usr/bin/perl", ["-e", PROCESS_SCRIPT, ...[...tree.keys()].map(String)])) ?? "").split("\n")) {
       const [pid, kept] = line.split(" ");
@@ -190,7 +196,9 @@ async function look(file: string, main: string, { args, env, opens, answers }: L
       if (is !== null) processes.set(Number(pid), is);
     }
     const program = programIn(tree, processes, args, main, env);
-    if (program === null) throw new NotRead("macOS shows no one program of it that took Owlery's arguments");
+    // One that is no Claude Code and started another can have handed it the arguments in another form, and would pick again in the worktree.
+    const again = lastOf([...processes].filter(([, each]) => launchAt(each.args, args) >= 0), tree).some(([pid]) => [...tree.values()].includes(pid));
+    if (program === null || (again && !(await isClaudeCode(program.file, signature)))) throw new NotRead("macOS shows no one program of it that took Owlery's arguments");
     for (const path of [program.file, ...program.before]) if (path.startsWith("/") && (await fileOutside(path)) !== path) throw new NotRead(`it starts ${path}, which stands in a linked git worktree`);
     return program;
   } finally {
@@ -240,7 +248,7 @@ export async function lookedFrom(cwd: string, env: NodeJS.ProcessEnv): Promise<s
 export async function programFor(file: string, main: string | null, asks: Look, { limitMs = LOOK_LIMIT_MS, signature = OWN_SIGNATURE }: { limitMs?: number; signature?: string } = {}): Promise<Program> {
   if (main === null || (await isClaudeCode(file, signature))) return asItIs(file);
   try {
-    return await look(file, main, asks, limitMs);
+    return await look(file, main, asks, limitMs, signature);
   } catch (error) {
     if (!(error instanceof NotRead)) throw error;
     throw new Error(`Owlery could not read which program ${file} starts, so it starts none in the worktree, where a file of the worktree could choose it: ${error.message}. ${WAY_ON}`);
```

```aicd
verdict: fixed 775ef1a37
answer: The record's fix is a sketch this goes past. What has to be true, read from macOS alone: the file of the program is Claude Code's own by its signature, the condition S46 already sets for the login shell's file. Every other program is refused, whatever it holds or answers, and so is a look whose `ps` gave no list; the end of such a look ends the group of its first process. A third way closes with the two: a script that loads Claude Code into itself holds the arguments, answers, and starts no process, so the record's condition on a program with a child would have taken it. What the old code handled: the last holder of the arguments and two beside each other are still read so and held by the unit cases, a program of macOS that started another is now refused by its signature and held by the stand-in `apart`, and the limit, the early end, a file in a linked worktree and the end of each process keep their cases. The cases "does not start where a script that no shell runs" (two) and "does not start where macOS gives no list" were red with the signature not asked and with the missing list read as an empty one; 6 breaks of `claude-program.ts`, 6 red. A file that macOS did not name is asked about anew, so a `codesign` that passed its time is not kept. c20fb2159 makes the main checkout's each file that an argument of the script names, after the launch's arguments and after an `=` too. The suite's stand-ins carry no signature of Anthropic's, so the daemon takes another signature from `OWLERY_CLAUDE_SIGNATURE` at its start and out of its environment; `test/role-bundle-app.test.ts` is red where `main.ts` does not hand it on. e4d48eeca repairs `test/role-stand-in.ts`, which refused a look from the main checkout. H8 and a row of *Judgments of the run* hold the condition and its cost. In `phase-2.md` the departure "Where a program's environment is hidden" is no longer true of HEAD. Cases that drive another program: `test/claude-program.test.ts` "does not start where a script that no shell runs" and "does not start where macOS gives no list": the read that the program ended stands on the look's kill, shown reached by the wait on its process id; none in `test/claude-role-launch.test.ts`, `test/daemon-role-sessions.test.ts`, `test/daemon-files-app.test.ts`, `test/role-bundle-app.test.ts`, `test/role-session.test.ts`, `test/role-session-resume.test.ts`, `test/built-app.ts`, `test/claude-look-cases.ts` and `test/role-stand-in.ts`, whose changed lines are a signature, an import or a stand-in's text.
location: `apps/desktop/src/daemon/claude-program.ts`, `apps/desktop/src/daemon/main.ts`, `apps/desktop/src/daemon/adapters/claude.ts`, `apps/desktop/test/claude-program.test.ts`, `apps/desktop/test/claude-look-cases.ts`, `apps/desktop/test/built-app.ts`, `apps/desktop/test/role-stand-in.ts`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/design.md`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/plan.md`
```

### 2. The way on at a refusal does nothing until Owlery's background process starts anew

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/adapters/claude.ts:716`, `apps/desktop/src/daemon/adapters/claude.ts:648`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_look.test.ts` in `<clone>/apps/desktop`, the case "the way on, taken while the daemon runs"
```

Why it matters: S49 has the reason give the way on, and the sentence says "put one into a folder of the login shell's PATH before it". The adapter asks the login shell once and keeps the answer, and lets go of it only where the lookup itself failed. A look that fails leaves it. In the probe the shell named another `claude` after the refusal, and the next session was refused again with the same words about the old file. The shell had been asked once. A new adapter ran at once. The background process goes on when the window closes, so a person who did what the sentence says sees no change, and nothing says what is missing. With the lines below, the second session ran. The other refusal, of a `claude` that leads into a worktree, asks the shell again as it is.

```diff
--- a/apps/desktop/src/daemon/adapters/claude.ts
+++ b/apps/desktop/src/daemon/adapters/claude.ts
@@ start
-      const program = await programFor(cli, main, { args: claudeArgs(main ?? cwd, "refresh"), env: given, opens: INITIALIZE_LINE, answers: opened });
+      const program = await programFor(cli, main, { args: claudeArgs(main ?? cwd, "refresh"), env: given, opens: INITIALIZE_LINE, answers: opened }).catch((error: unknown) => {
+        // The way on is another file on the login shell's `PATH`, so the next start asks that shell again.
+        found = undefined;
+        throw error;
+      });
```

```aicd
verdict: fixed 5cf2c9c9f
answer: The adapter lets go of the login shell's answer after every refusal of the look, so the next start asks again. The case "asks the login shell again after a refusal" holds S49 whole: refused, another `claude` put first, and the next session of the same adapter runs. It was red without the line. S49's sentence on a look that ran out of its time now says what was seen, no answer in 30 seconds to the handshake that opens a session, and names no cause. Cases that drive another program: `test/claude-program.test.ts` "asks the login shell again after a refusal": the read of the notes stands on the session ended, shown reached by the wait for its `exit` event in `ran`.
location: `apps/desktop/src/daemon/adapters/claude.ts`, `apps/desktop/test/claude-program.test.ts`
```

### 3. What a person's own wrapper does beside starting Claude Code is missing from the session, and no text says so

```aicd
severity: should
kind: unforeseen defect
location: `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md:17`, `docs/architecture.md:177`, `docs/architecture.ko.md:177`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_look.test.ts` in `<clone>/apps/desktop`, the cases "a program beside it", "a file the wrapper removes at its end", "a wrapper that puts it in a sandbox" and "a process that leaves its group"; read `apps/desktop/src/daemon/adapters/claude.ts` at `edc758ef0`, where each session started the file itself
```

Why it matters: a `claude` can be a script that starts a local service, hands Claude Code its address and ends it again, or writes a settings file and removes it at its end. Before phase 2 each session ran that script. Now the look ends the service and the script, and the session starts Claude Code with the address of a service that is gone, or with the name of a file that is gone. The probe showed both: the session's variable held the id of the ended helper, and `--mcp-config` named a file that no longer stood. A lower priority and a name of the environment the script took away were missing too. The person reads Claude Code's own error, if any, and no text of Owlery's tells them why it works in a pane. The way on exists for some of them, and for the others the sentence is at least the reason.

Row 3 is a sentence that says more than the code does: a process that left both its parent and its group ran on after the look. Nobody acts wrongly on it, so its words alone would be no finding.

```text
1. changelog.md, "What to know", a new item after the one on a version manager's stand-in
   new:  - If your `claude` is a script of your own that does more than start Claude Code, such as starting a local service or removing a file at its end, an agent's session gets none of that. Owlery runs only the program your script starts, with the arguments and variables your script gave it. In a Claude Code pane your script runs as before.

2. docs/architecture.md:177, after "A shim behind another is followed to the end that way."
   new:  What a shim does beside that is not in the session: a limit it sets, a name of the environment it takes away, a program it starts beside Claude Code, which ends with the look, and a file it removes at its end.
   docs/architecture.ko.md:177, after "shim이 다른 shim을 띄워도 이렇게 끝까지 따라갑니다."
   new:  shim이 그 밖에 하는 일은 세션에 없습니다. shim이 건 제한, 환경에서 뺀 이름, Claude Code 옆에 띄운 프로그램, 끝날 때 지우는 파일이 그렇습니다. 옆에 띄운 프로그램은 위의 확인이 끝날 때 함께 끝납니다.

3. docs/architecture.md:177
   now:  ends every process of that start
   new:  ends every process of that start, but one that left both its parent and its group
   docs/architecture.ko.md:177
   now:  그때 띄운 프로세스를 모두 끝냅니다.
   new:  그때 띄운 프로세스를 끝냅니다. 부모와 그룹을 모두 떠난 프로세스는 남습니다.
```

```aicd
verdict: fixed 0a4b2eb5d
answer: Both editions and the changelog say it in the record's words, checked against the code: the session starts the program alone, the look ends each process that it still finds by its parent or its group, and a name of the session's environment wins over the script's. With the new condition, the changelog also says that a `claude` that ends in a program Anthropic did not sign starts no session in a worktree, and that no restart is needed after a refusal. The changelog's lines stand in e7bbe57a0 and 3ff63c63a. Both nits on `gaps.md` are taken there; the one on a relative name is about `BUN_OPTIONS` now, since a Claude Code that runs on Node is refused. No case holds a sentence.
location: `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md`
```

### 4. The case "does not start where no one program could be read" passes only where a shell is faster than the look

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/claude-program.test.ts:155`
evidence: executed `node scripts/test-in-electron.mjs test/claude-program.test.ts` in `<clone>/apps/desktop`, with a count to 200,000 put between the stand-in's answer and its `sleep 30`
```

Why it matters: the stand-in `apart` answers the handshake through a pipe and starts the child the case is about, `sleep 30`, only after. The look reads the processes once the answer came. Where the shell has not started `sleep` by then, the look sees a shell with no child, takes it for the program, and the case fails with "it gave a program", as the slowed run did. A loaded machine or GitHub's runner can do the same. With the child started before the answer, the case passes with the same delay in it.

```diff
--- a/apps/desktop/test/claude-program.test.ts
+++ b/apps/desktop/test/claude-program.test.ts
@@ "does not start where no one program could be read, and the reason names the file and the way on"
-    expect(await refusal("apart", `read -r asked; printf '%s\\n' "$asked" | sed 's/.*/{"type":"control_response","response":{"request_id":"owlery-initialize"}}/'; sleep 30; :`)).toBe(says(none));
+    expect(await refusal("apart", `sleep 30 & read -r asked; printf '%s\\n' "$asked" | sed 's/.*/{"type":"control_response","response":{"request_id":"owlery-initialize"}}/'; wait`)).toBe(says(none));
```

```aicd
verdict: fixed 775ef1a37
answer: The stand-in `apart` no longer answers by itself before it starts its child. It starts the program with an argument put between Owlery's, and that program gives the answer, so the child runs at every answer. The refusal no longer turns on the child either, since the shell is refused by its signature. The stand-in program now ends by itself after two minutes, where a broken look leaves it, and the file runs by the plain command of `docs/testing.md` too, without the package manager's name for Node: 18 passed both ways. Cases that drive another program: `test/claude-program.test.ts` "does not start where no one program could be read": the answer stands on the program started, shown reached by the program's own answer to the handshake.
location: `apps/desktop/test/claude-program.test.ts`, `apps/desktop/test/claude-look-cases.ts`
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: `gh-on-path.ts#noGhSays` names the `gh` that was passed over, why, and what mends it. The probe of round 2 gave that sentence for the one `gh` that is a link into a worktree. The case holds it for a folder of a bare repository's worktree and holds the old sentence where no `gh` stands. The changelog says what is lost for `git` and for an agent's session, and what the window then says. The move of the two functions to `gh-on-path.ts` at the merge changed no word of them.

```aicd
confirms: round-2#2
```
What holds: all seven rows stand as the record gave them, row 2 in both editions. The open question on the worktree's top has three attempts in `test/role-session-submodules.ts`. Each puts the folder back however it ends, and answers as refused only at "Operation not permitted", so a move that fails for another reason turns the run red. The sentence in `docs/architecture.md` on a crafter's commands says what the attempts try and no more. The run itself was the orchestrator's, and this round read its record.

What matched: the signature check is right about what it lets through. macOS accepted the three versions of Claude Code on this machine, a copy, a link to one and one inside an app's folder. It refused one with a byte changed, one with bytes added, one signed anew by nobody under the same name, a script that starts it, and `/bin/ls`. The answer is kept by the file's device, number, size and times.

What matched: the look costs the login nothing. With a made-up login whose time had run out, Claude Code 2.1.358 asked for a new one during the look and answered the handshake only once it had stored the new one, also where that took 1.5 seconds. So the end of the look cuts no renewal short. It wrote no conversation, and left the home and the main checkout as they were. With every connection refused the look took 0.6 to 0.8 seconds, so an app with no network still starts a session.

What matched: `roles/programs/git` under a sandbox that refuses the run folder but that folder: `git` worked on the worktree, and the command could neither read `daemon.json` nor write the script. A relative `GIT_DIR` and `GIT_INDEX_FILE`, `-C`, a hook that runs git, an alias of the shell, a script that calls git in a folder below, and standard input all gave what git gives.

What matched: a bare repository's worktree has no main checkout, so the look starts in the home and git in the home's place of the script, as H8 and the document say. Codex has no adapter for a role, and a pane is the person's, so phase 2 reaches neither. Claude Code from 2.1.329 on, the oldest Owlery takes, comes as one signed file from its installer.

What matched: the merge of the base took the base's line and the branch's names, and moved `findOnPath` and `noGhSays` whole.

What matched: pull request #2255 breaks none of S46 to S50. Merged into this target for a trial, with its conflict in `git-hooks.ts` in a comment alone, the app's types held, and `judgment-worktree.test.ts` and `daemon-role-sessions-repository.test.ts` passed. Its judgment then stands in a linked worktree, so it takes the look in the main checkout, with no tool and no turn, and runs the main checkout's `claude`. The later one of the two drops the sentence of `phase-2.md` that a judgment gets no look.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed two lines.

- `paired`, `daemon-accounts.test.ts:443` and `daemon-role-sessions.test.ts:550`: both stand. One holds what a refresh says of a signal and the other what a role session says, by two callers and two sentences. Phase 2 changed the second one's stand-in alone.
- `unreached`, `claude-look-cases.ts:10` `Started`: it stands. It is the type of what the exported `startsIn` gives, which the cases read by its fields.

Cases that drive another program:

- `apps/desktop/test/claude-program.test.ts` "is the main checkout's pick where a shim that reads the folder it starts in", "runs on the Node that the main checkout picks", "is the main checkout's file where a shim names it", "starts with no look" and "is the main checkout's own at its place": the reads of the notes at lines 73, 99, 110, 120 and 175 stand on the session's process ended, shown reached by the wait for its `exit` at line 55; the read at line 77 stands on the look's process gone, shown reached by the same wait, since the look ends before the session starts
- `apps/desktop/test/claude-program.test.ts` "does not start where no one program could be read": the second program at line 154 stands on the first one started, shown reached by the stand-in's wait for the first one's note on that line; the answer at line 155 stands on the child started, shown reached by nothing: finding 4
- `apps/desktop/test/daemon-made-accounts.test.ts` "signs an account in in a pane of no work item": the read at line 84 stands on the first pane's login ended, shown reached by the helper's wait for the account at line 78; the read at line 98 stands on the second one's, shown reached by the wait for the accounts message at line 97
- `apps/desktop/test/role-session.test.ts`, whose changed lines are its head, through `apps/desktop/test/role-session-submodules.ts`: the read of each attempt's answer stands on the attempt ended, shown reached by the one shell command that runs them in turn and prints a line after each
- none in `apps/desktop/test/worktree-starts.test.ts`, `apps/desktop/test/claude-adapter.test.ts`, `apps/desktop/test/gate.test.ts`, `apps/desktop/test/session-path.test.ts`, `apps/desktop/test/role-shims.test.ts`: programs the case starts itself and awaits; `apps/desktop/test/claude-accounts.test.ts`, `apps/desktop/test/claude-role-launch.test.ts`, `apps/desktop/test/role-bundle-app.test.ts`, `apps/desktop/test/daemon-files-app.test.ts`, `apps/desktop/test/daemon-role-sessions.test.ts`: an expected value or the text of a stand-in; `apps/desktop/test/claude-look-cases.ts`, `apps/desktop/test/role-stand-in.ts`, `apps/desktop/test/role-session-cases.ts`, `apps/desktop/test/fixtures/sample-cli.sh`: a stand-in's answer to a look

One subject: `apps/desktop/src/daemon/adapters/claude.ts` the change adds the calls of the look and of the names to the start, whose logic stands in modules of their own, and the file still holds the adapter alone.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` the change adds one line to it, an import, and it still holds the pull request's subject of the daemon.

One subject: `apps/desktop/test/git-programs.test.ts` the change adds two lines to it, and it still holds one subject, the programs a configuration names.

One subject: `apps/desktop/test/role-session.test.ts` the change adds one line to its head, and it still holds the runs of a role session.

One subject: `apps/desktop/test/screenshots-app.ts` the change adds two lines to it, and it still holds one subject, the scene the screenshot run starts the app on.

## Nits

| What differs | Location |
|---|---|
| The memo says the look reaches the API's host "with one `HEAD` request". With a login it does more, none of it a request of a model: in the probe it renewed a login whose time had run out, read the profile and the settings of the account, and sent the events Claude Code counts. It also writes the state file and the events that could not be sent into the config folder, as each start does | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md:41` |
| The first limit of phase 2 names a runtime that reads a file of its own from the folder. A relative name does the same: with `NODE_OPTIONS='--require ./hook.cjs'` or `--require=./hook.cjs` from a wrapper, the session read the worktree's file, while `--require ./hook.cjs` read the main checkout's. It needs a person's wrapper that names such a file and a Claude Code that runs on Node, which 2.1.329 and later do not | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not done* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether Claude Code puts another folder before Owlery's on the `PATH` of a session's commands. The changelog says the `git` of the agent's commands comes from the main checkout too. Claude Code's file holds lines that set `PATH` for a command, and which of them runs in a role session was not read | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md:9` | the orchestrator, by `command -v git` in a command of the run on the real path |
| The run on the real path, `gaps.md` row 2 | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not verified* | the orchestrator, after this round |
| The whole suite, and the built-app files whose stand-in answers a look, are `unverified`, as `gaps.md` labels them | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not verified* | the orchestrator, by the broad run |
| What the look does on a network that takes connections and never answers, with a login whose time has run out. The handshake waits for the renewal, so the look can reach its 30 seconds and the sentence then blames the program | `apps/desktop/src/daemon/claude-program.ts:177` | nobody yet: no session works on such a network either |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_look.test.ts` in `<clone>/apps/desktop` | a wrapper for `env node` that puts an argument between the launch's: the session ran `two`; for `/bin/sh`: refused. A shim that starts its program as a child: `one`. 16 looks at once: 1.5 s, each read its program, no process left after 1 s. A process that left its parent and its group: still ran after the look. A wrapper with a helper, a removed file, a priority and a name taken away: as finding 3 |
| The same, with `/bin/ps` replaced by `/usr/bin/false` in `claude-program.ts` | the shim that starts its program as a child: the session ran `two` |
| The same two, with the diff of finding 1 | both refused, and the plain shim still ran `one`; `test/claude-program.test.ts`: exit 0, 13 cases |
| The same, case "the way on, taken while the daemon runs", without and with the diff of finding 2 | refused twice with the shell asked once; then the second session ran, with the shell asked twice |
| `node scripts/test-in-electron.mjs test/claude-program.test.ts`, slowed as finding 4 says, without and with its diff | exit 1, "it gave a program"; exit 0 |
| `node scripts/test-in-electron.mjs test/test_tmp_names.test.ts` in `<clone>/apps/desktop` | as *Confirmations* states for `roles/programs/git`. In a folder that is gone it ends with 128, as git does, and with no other git on `PATH` with 127. A `PATH` that names Owlery's folder a second time with a slash at its end starts the script again and again, which nothing of Owlery's or Claude Code's was seen to write |
| `node scripts/test-in-electron.mjs test/test_tmp_real.test.ts`, the look at Claude Code 2.1.358 with an empty home, a made-up login and a local stand-in for its hosts | as *Confirmations* and the first nit state |
| `/usr/bin/codesign --verify` with the requirement of `OWN_SIGNATURE` over nine files | as *Confirmations* states |
| `node scripts/test-in-electron.mjs test/test_tmp_ways.test.ts`, the case "programs" of round 2 | the sentence of `noGhSays` for a linked `gh`; the other rows as in round 2 |
| Four breaks: the last kill of a look taken out, the look started in the session's folder, the read of the program's place taken out, the script's `cd` undone | `claude-program.test.ts` failed 2, 6 and 1 cases, and `session-path.test.ts` one |
| A trial merge of #2255's branch, `npx tsc --noEmit -p .`, then `test/judgment-worktree.test.ts` and `test/daemon-role-sessions-repository.test.ts` | no error of a type; exit 0, 15 cases |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, two lines |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | the five files of the `One subject:` lines |
