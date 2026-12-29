# Review round 7: 1798513600-runs-of-the-suite-take-turns-and-leave-nothing

```aicd
target: 253e9a6587c192ffbbc1477a431584755775b579 against origin/release/next
```

A finding round by a fresh proofer over phases 2, 3 and 4 (#2109, #620). The merge base is `e55956324`. In this record `<scratch>` is the round's scratch folder, and `scripts-safe` is a copy of the clone's `scripts` folder that runs the cases while a break stands in `scripts`.

## Findings

### 1. A run that takes no slot removes a killed run's folder, and that run's app and daemon then go on through the next run that asks for slots

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/scripts/test-in-electron.mjs:270`, `apps/desktop/scripts/test-in-electron.mjs:272`, `apps/desktop/scripts/suite-folders-left.mjs:62`, `apps/desktop/scripts/suite-folders-left.mjs:122`, `apps/desktop/scripts/suite-ends.mjs:386`, `docs/testing.md:193`, `docs/testing.ko.md:193`, `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/gaps.md:46`, `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/changelog.md:38`
evidence: executed the probes of the first four rows of `## Probes`; executed `git grep -n -F -e "leaves the folder of a run of which" -e "whose folder is gone" -e "that run's folder is gone" -- docs/testing.md apps/desktop/scripts agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing`; read `apps/desktop/scripts/suite-ends.mjs:231-252`
```

Why it matters: S23 of `frame/design.md` promises that the next run that asks for slots ends a killed run's vitest, app and daemon. It finds them by the run's folder (`#killedFolder`). The removal of old folders takes that folder as soon as the launcher and vitest have both ended (`suite-folders-left.mjs:61-63`), and does not ask whether the app or the daemon still runs. Only a launcher that asked for slots knows that, through `kept`. A launcher that takes no slot passes an empty list. Such launchers are frequent: each run of `logic` files alone is one, and so is each launcher that a case of any run starts with `/tmp` as its temporary folder.

A person comes to it where the launcher and vitest are both killed, as by a `SIGKILL` to the launcher's process group, or where vitest ends after its launcher was killed. In the round's run of one built-app file, the app with its window and its daemon went on. A run of one `logic` file removed the folder. The next run, which asked for a slot, ended nothing and said nothing, and all six processes still ran 20 s after it. This is the harm of #2109: an app and a daemon at work beside slots that read free, which nothing ends until someone finds them. A daemon alone ends about a minute after its last client, and one whose app lives does not.

`gaps.md` *Not done* names this as a limit. It is none: S23 breaks by it, it is the harm the issue describes, and the fix is small. `docs/testing.md` also says the opposite, that the removal "leaves the folder of a run of which a process still runs", which holds only for a launcher that asked for slots and could read the processes. A second result was seen in one run: the app made the removed path again when it next wrote its files, about a minute later. The folder then stood with no file `command`, so no removal ever takes it.

The fix lets a launcher that ended nothing of killed runs, since it took no slot or could not read the processes, take only the folders that no vitest was started in and those a removal had begun on. The others wait for the next run that asks for slots. The round applied it in a clone and drove the same events: the `logic` run left the folder, and the next run ended all six processes and removed the folder. What the replaced lines handle is kept: `none`, an ended vitest's id for a launcher that has ended what killed runs left, a folder of `kept`, and the name of a removal. A launcher of a branch without the fix can still remove the folder, so the rows of `gaps.md` and `changelog.md` stay for that case alone. The search for the statements is a sample, since it reads the words.

```diff
--- a/apps/desktop/scripts/test-in-electron.mjs
-    const kept = turn.asked ? await endKilledRuns({ say }) : [];
+    const kept = turn.asked ? await endKilledRuns({ say }) : null;
--- a/apps/desktop/scripts/suite-ends.mjs   (endKilledRuns)
- * of the runs of which a process still runs.
+ * of the runs of which a process still runs, or null where nothing was read.
- * @returns {Promise<string[]>}
+ * @returns {Promise<string[] | null>}
     say(`The launcher could not read whether a run whose launcher was killed left processes, and ended none: ${ended.unread}.`);
-    return [];
+    return null;
--- a/apps/desktop/scripts/suite-folders-left.mjs
-/** Whether the file `command` of `folder` says that its vitest does not run: it holds `none` and a newline, or the id of a process that has ended and a newline. [the rest stays]
-async function commandNotRunning(/** @type {string} */ folder) {
+/** Whether the file `command` of `folder` says that its vitest does not run: it holds `none` and a newline, or, where `started` says that a folder whose vitest was started may go, the id of a process that has ended and a newline. [the rest stays]
+async function commandNotRunning(/** @type {string} */ folder, /** @type {boolean} */ started) {
-  const started = STARTED.exec(text);
-  return started !== null && unheld(started[1] ?? "");
+  const vitest = started ? STARTED.exec(text) : null;
+  return vitest !== null && unheld(vitest[1] ?? "");
- * stays, a run's of which a process still runs. It says nothing of an entry it
- * leaves so.
+ * stays, a run's of which a process still runs. Where `kept` is null, nobody
+ * ended what killed launchers' runs left, and each folder whose vitest was
+ * started stays, since the next launcher that asks for slots finds by it the
+ * app and the daemon that outlive that vitest (`suite-ends.mjs`). It says
+ * nothing of an entry it leaves so.
- * @param {{ parent?: string, user?: number | undefined, kept?: readonly string[], say?: (line: string) => void }} [where]
+ * @param {{ parent?: string, user?: number | undefined, kept?: readonly string[] | null, say?: (line: string) => void }} [where]
-  const keeps = new Set(kept.map((folder) => basename(folder)));
+  const keeps = new Set((kept ?? []).map((folder) => basename(folder)));
-        if (made !== null && !(await commandNotRunning(folder))) return;
+        if (made !== null && !(await commandNotRunning(folder, kept !== null))) return;
--- a/apps/desktop/test/suite-ends.test.ts
   the helper `ending` gives `kept: string[] | null`, and the case "signals none and says so in one line where the processes were not read" expects `kept: null` in its first assertion
--- a/apps/desktop/test/suite-folders-left.test.ts   (`removal` takes `kept?: string[] | null` in `more`)
+  it("leaves a folder whose vitest was started and has ended where nobody ended what killed launchers' runs left, and takes there one whose vitest was never started and one a removal took (S23 of #2109)", async () => {
+    const parent = folder();
+    const maker = endedId();
+    const ran = runFolder(parent, `owlery-suite-${String(maker)}-aB3dE6`, `${String(endedId())}\n`);
+    const waited = runFolder(parent, `owlery-suite-${String(maker)}-aB3dE7`);
+    const taken = runFolder(parent, `owlery-suite-${String(maker)}-removing-${String(endedId())}-aB3dE8`, null);
+    expect((await removal(parent, { kept: null })).sort()).toEqual([removedLine(waited, maker), removedLine(taken, maker, "was removing")].sort());
+    expect(whole(parent)).toEqual([basename(ran)]);
+    expect(await removal(parent)).toEqual([removedLine(ran, maker)]);
+  });
--- a/apps/desktop/test/suite-ended-runs.test.ts   (after "is read once by a run that asked for slots"; `dirname` joins the import of `node:path`)
+  it("is found by its folder also after a run that ended nothing of it, one that takes no slot and one that could not read the processes, which leave the folder though its vitest has ended (S23)", async () => {
+    const turn = await turnOf();
+    const [file = ""] = filesByLayer(APP_DIR).process;
+    const [launcher = 0, vitest = 0] = [1, 2].map(() => spawnSync("/bin/sh", ["-c", "exit 0"]).pid);
+    const killed = join(folder(), `owlery-suite-${String(launcher)}-abcdef`);
+    mkdirSync(killed);
+    writeFileSync(join(killed, "command"), `${String(vitest)}\n`);
+    // The removal finds the folder under `/tmp`, where another launcher of the machine cannot take it.
+    const hook = [
+      SHOWS,
+      'const promises = require("node:fs/promises");',
+      `const at = (path) => path.replace(/^\\/tmp(?=\\/)/, ${JSON.stringify(dirname(killed))});`,
+      "const { lstat, readdir, readFile, rename, rm } = promises;",
+      `Object.assign(promises, { lstat: (path) => lstat(at(path)), readdir: async (path, ...rest) => (path === "/tmp" ? [${JSON.stringify(basename(killed))}] : readdir(path, ...rest)), readFile: (path, ...rest) => readFile(at(path), ...rest), rename: (from, to) => rename(at(from), at(to)), rm: (path, ...rest) => rm(at(path), ...rest) });`,
+    ].join("\n");
+    for (const more of [{}, turn]) {
+      const run = launch({ words: [file], hook, more: { ...more, TMPDIR: "/tmp" } });
+      await allRun(run.out);
+      writeFileSync(join(run.out, "go"), "");
+      expect([await run.exit, existsSync(join(killed, "command"))]).toEqual([{ code: 0, signal: null }, true]);
+    }
+  });
--- a/docs/testing.md
-, and leaves the folder of a run of which a process still runs. It takes only
+, and leaves the folder of a run of which a process still runs. A launcher that asked for no slots, or that could not read the processes, leaves each folder whose vitest was started, so the next run that asks for slots still finds by it what that run left. It takes only
--- a/docs/testing.ko.md
-프로세스가 아직 도는 실행의 폴더는 남깁니다.
+프로세스가 아직 도는 실행의 폴더는 남깁니다. 자리를 청하지 않았거나 프로세스를 읽지 못한 실행기는 vitest가 시작했던 폴더를 모두 남깁니다. 그래서 자리를 청하는 다음 실행이 그 폴더로 남은 것을 찾습니다.
--- a/agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/gaps.md
- a run that takes no slot, or one of an older launcher, removes the folder
+ a run of an older launcher removes the folder
--- a/agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/changelog.md
-So does what a killed run left once that run's folder is gone.
+So does what a killed run left once a launcher of a branch without this change has removed that run's folder.
```

```aicd
verdict: fixed 1759db8ad
answer: `1759db8ad` takes the round's fix, read against the tree and the frame. A launcher that ended nothing of killed runs, since it took no slot or could not read the processes, hands the removal `null`, and the removal then leaves each folder whose vitest was started. `91812fa9c` puts it into S23 of `frame/design.md`, both editions of `docs/testing.md`, `changelog.md` and `gaps.md`, and `ecbcaa4ff` puts two lines of a case back into their own case, which the commit before had put above the new one. What the replaced lines handled: a folder that says `none` still goes at any launcher that removes, held by the case in `apps/desktop/test/suite-folders-left.test.ts` opening "leaves a folder whose vitest was started and has ended"; an ended vitest's id goes at a launcher that read the processes, held by the same case and by "keeps its folder though its vitest has ended" in `apps/desktop/test/suite-ended-runs.test.ts`; a folder of `kept`, held by "keeps the folder of a run whose process still runs"; a folder a removal had taken, held by the first of these. None is dropped. The ways into the removal are three, a launcher that took slots or gave them up, one that took none, and one that could not read; the second new case drives each. A launcher that measures or was handed another folder begins no removal, as before. What then stays for good: the folder of a killed run on a machine that runs `logic` files alone or runs the suite only in role sessions. A folder whose processes are all gone goes at the next run that reads them. A run inside a role's sandbox makes its folder in the folder it was handed and removes none under `/tmp`. An older launcher can still remove such a folder, and an app that then makes the path again leaves a folder with no file `command`, which no removal takes. `gaps.md` *Not done* names each, and a window of one reading in which the launcher and vitest are killed after the next run's last reading. Broken: `[]` in place of `null` for a run that took no slot and for one that could not read, and for the removal the switch never and always on, no `kept` handed and `null` handed always: 4 breaks of `apps/desktop/scripts/test-in-electron.mjs` with the order of finding 3 among them, 3 of `apps/desktop/scripts/suite-folders-left.mjs` and 1 of `#endKilledRuns`, each red. No mutant survives. The finding's search, run again, prints `changelog.md:38`, `gaps.md:46` and `docs/testing.md:193`. Each stands: the first two name the folder that an older launcher removed, and the third is followed by the rule of this fix. Sentences of a phase record this makes false of HEAD: none, since `trail/phases/phase-3.md:17` still holds for a launcher that ended something. Cases that drive another program: `apps/desktop/test/suite-ended-runs.test.ts` "keeps its folder though its vitest has ended": the end of vitest's stand-in, by the file `go`, stands on its programs running, shown by `allRun`; the read of the folder stands on the launcher's end, awaited before it, and the launcher waits for its removal before it ends; none in `apps/desktop/test/suite-folders-left.test.ts`: the case awaits the removal in its own process; none in `apps/desktop/test/suite-ends.test.ts`: the changed case reads a reading of its own.
```

### 2. Ending a run by a signal also ends a person's editor or an agent's session that has a file of the run's folder in its arguments, with everything it started

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/scripts/suite-ends.mjs:188`, `apps/desktop/scripts/suite-ends.mjs:366`, `docs/testing.md:193`, `docs/testing.ko.md:193`, `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/changelog.md:20`, `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/changelog.md:37`, `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/frame/design.md:91`
evidence: executed the probe "a program of the round's own" of `## Probes` at the target and with the fix; executed `git grep -n -E "arguments or( their)? environment|names? the folder" -- docs/testing.md apps/desktop/scripts agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing`; read `apps/desktop/scripts/suite-ends.mjs:185-189`
```

Why it matters: `#runProcesses` takes every process of the machine whose command line or environment holds the folder's path anywhere, and each that descends from it. The folder of a live run is where a person or an agent looks when a case hangs. An editor started on a file of it holds the path in its arguments, and so does an agent's session whose prompt quotes the path. When that run then gets Ctrl-C or a `SIGTERM`, the editor gets `SIGTERM`, and `SIGKILL` 2 seconds later where it asks whether to save. The person loses unsaved work in windows that have nothing to do with the run, or the agent's session with what it started. At the base both went on.

The round ran it with a program of its own that no run started, with one argument that names a file in the folder of a live run, and a child of that program. A `SIGTERM` to the launcher ended both.

Phase 3 met the same state for a killed run and changed H3 for it, since an editor "would have been ended with the person's other windows" (`frame/plan.md` *Judgments of the run*, the row on H3). H2 kept the wider rule for the launcher's own run, by row 5 of *Alternatives considered*, whose example is a `tail`, which loses nothing. The two rules now treat one editor differently by how the launcher ended. The first item of *Done when* of #2109 speaks of each process whose arguments name the folder. The issue calls these "the processes of its own run", and S10 reads it so, as "no process of that run". Read by its bare words, the item would cover the editor, and the orchestrator decides whether that reading stands.

The fix leaves a program out where the system shows its environment and that environment does not name the folder. A program of the run has the folder in its environment, descends from one that has it, or is a program of the system's whose environment is not shown, and all three are still found. What it stops finding is a program that a case started with an environment of its own, that names the folder in its arguments and whose parent ended before the first reading. `gaps.md` names the same limit for a killed run. A `tail` or a shell command that names the folder still ends, since the system shows no environment for either. The launcher reads the processes twice at once in place of once, as the ending of killed runs does. With the fix the program and its child went on, and the cases of 8 test files passed. The search for the statements is a sample, since it reads the words.

```diff
--- a/apps/desktop/scripts/suite-ends.mjs   (runProcesses)
- * each that descends from one of these. One that has exited is none, and
- * neither is the process `self`, the launcher, nor any it descends from.
+ * each that descends from one of these. One whose arguments alone name the
+ * folder, and whose environment the system shows, is a program of a person or
+ * an agent, such as an editor opened on a file of the folder, and is none. One
+ * that has exited is none, and neither is the process `self`, the launcher,
+ * nor any it descends from.
-  return reached(processes, self, (each) => (known.has(identity(each)) || each.text.includes(path) ? folder : undefined)).flatMap(({ each }) => (exited(each) ? [] : [each]));
+  const named = (/** @type {Shown} */ { args, text }) => {
+    if (!text.includes(path)) return false;
+    const environment = args !== undefined && text.startsWith(args) ? text.slice(args.length) : "";
+    return environment.trim() === "" || environment.includes(path);
+  };
+  return reached(processes, self, (each) => (known.has(identity(each)) || named(each) ? folder : undefined)).flatMap(({ each }) => (exited(each) ? [] : [each]));
   (endRunProcesses)
-export async function endRunProcesses({ folder, say, read = readProcesses, signal = kill,
+export async function endRunProcesses({ folder, say, read = readWithArguments, signal = kill,
--- a/apps/desktop/test/suite-ends.test.ts   (in "the processes of a run")
+  it("are none whose arguments alone name the folder and whose environment the system shows, as a person's editor or an agent's session does, and none that such a one started (S14)", () => {
+    const [editor, agent] = [given(70, 1, `/Applications/Editor.app/Contents/MacOS/Editor ${RUN}/tmp/log`, "HOME=/ PATH=/bin"), given(71, 40, `claude -p read ${RUN}/tmp/log`, "HOME=/ PATH=/bin")];
+    const mine = [given(72, 1, `/bin/sh ${RUN}/tmp/stand-in`), given(73, 1, `node ${RUN}/tmp/daemon.cjs`, `HOME=/ TMPDIR=${RUN}/tmp`)];
+    expect(of(machine(editor, agent, shown(74, 70, "Editor Helper"), ...mine))).toEqual([72, 73]);
+  });
--- a/docs/testing.md
-That is each process whose arguments or environment hold the path of the run's folder and each that descends from one, and every other process goes on.
+That is each process whose environment holds the path of the run's folder, each whose arguments hold it and whose environment the system does not show, and each that descends from one of these. Every other process goes on, a person's editor opened on a file of the folder among them.
--- a/docs/testing.ko.md
-끝내는 것은 인자나 환경에 실행의 폴더 경로가 든 프로세스와 그 자손이며, 다른 프로세스는 모두 그대로 돕니다.
+끝내는 것은 환경에 실행의 폴더 경로가 든 프로세스, 인자에 그 경로가 들었고 시스템이 환경을 보여 주지 않는 프로세스, 그리고 이들의 자손입니다. 그 폴더의 파일을 연 사람의 편집기를 포함해 다른 프로세스는 모두 그대로 돕니다.
--- a/agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/changelog.md
-The run ends only the processes that name its folder in their arguments or environment, and those that descend from them.
+The run ends only the processes that name its folder in their environment, or in their arguments where the system shows no environment, and those that descend from them.
-- A command of your own that names the folder of a run that a signal ended, such as a `tail` of a file in it, ends with the run.
+- A command of the system's that you started and that names the folder of a run that a signal ended, such as a `tail` of a file in it, ends with the run, and so does a program whose environment names the folder. An editor opened on a file of it goes on.
   H2 of `frame/design.md` and row 5 of `frame/plan.md` *Alternatives considered* then say the same.
```

```aicd
verdict: fixed c822cbe82
answer: `c822cbe82` narrows the launcher's own run as H3 narrows a killed one, and goes past the round's text in two places. Arguments count only where process 1 is the parent and the system shows no environment, as H3 has it, so a `/usr/bin/vim` or a `tail` under the shell that started it goes on too, where the round's text would have ended both. And `PWD` and `OLDPWD` count for neither end, so an agent's session or an editor started from inside the folder goes on. `#tells` holds both for `#runProcesses` and `#killedRunsProcesses`. The launcher reads the processes twice at once for its own run, as it did for killed ones. `91812fa9c` puts it into H2, H3 and the second row of `## Rule changes` of `frame/design.md`, row 5 of *Alternatives considered* of `frame/plan.md`, both editions of `docs/testing.md`, `changelog.md` and `gaps.md`. What the replaced lines handled: the path in the environment, with or without `/private`, held by "are each one whose environment holds the folder"; the path in the arguments of a program of the system's that lost its caller, held by the same case; descent and an earlier reading's processes, held by it and by "are also those an earlier reading showed". Dropped: the path in arguments where the environment is shown or the caller runs, and the path in `PWD` or `OLDPWD`, since a person's or an agent's program has them so. What that leaves running is a program of a case's own with an environment that does not name the folder, whose caller is no process of the run, and `gaps.md` names it. The ways out: what still ends of a person's is a program with the folder in another variable, such as `TMPDIR` or `INIT_CWD`, and one that shows no environment, lost its caller and names a file of the folder in its arguments. macOS hides the environment of its own programs and of an app signed to be restricted, which the two desktop editors looked at are not. `gaps.md` names both (`2cb3f7751`). Broken: 16 breaks of `#tells`, `#runProcesses`, `#killedRunsProcesses` and `#endKilledRuns` over `apps/desktop/test/suite-ends.test.ts`, 15 red. The one that survived took away that a killed run's program needs process 1 for its parent, and it is red with the case of `3053bbb6c`, a program that names the folder both ways and has its own caller. A reading without the command line apart was red under the cases of S10. No mutant survives. The finding's search, run again, prints these lines that state what a run ends. `docs/testing.md:193`, `changelog.md:20` and `frame/plan.md:12` hold the new rule. `frame/design.md:64` is S26, which speaks of the line that names the folder. `frame/plan.md:14` and `frame/plan.md:80` are on H3 and hold. `frame/grounding.md:33`, `:42` and `:76` are the framer's grounds of 2026-12-29. `gaps.md:52` names what goes on. `trail/phases/phase-2.md:32` is what one run showed. The lines of `docs/testing.md:24`, `apps/desktop/scripts/suite-ends.mjs:174` and `apps/desktop/scripts/suite-folders-left.mjs:91` state another fact. Sentences of a phase record this makes false of HEAD: none. `trail/phases/phase-3.md:14` holds, and at HEAD `PWD` and `OLDPWD` name the folder for neither end. Gap of the frame filled: H2 named no program of a person's that stood in the folder; the next round reads it. Cases that drive another program: `apps/desktop/test/suite-ends.test.ts` "gives this process with its parent": the read of the child stands on its environment being shown, shown by the `until` on a reading that picks it; the cases under "the end of what a run left" keep their waits, and their readings now hold the command line apart, each awaited; none in the cases under "the processes of a run": they hand the unit readings of their own.
```

### 3. No case fails where the launcher removes the run's folder before it ends the run's processes

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/scripts/test-in-electron.mjs:276`, `apps/desktop/test/suite-ended-runs.test.ts:163`
evidence: executed the first break of the row on `apps/desktop/scripts/test-in-electron.mjs` in `## Probes`, which survived, and the same break with the fix, which was red
```

Why it matters: `docs/testing.md:193` and *Scope* item 3 have the folder go only after the ending, and the ending of a killed launcher's run stands on that order. An ending takes up to 10 s, and a caller such as the gate sends `SIGKILL` 2 s after its `SIGTERM` (`frame/grounding.md` F9). A launcher killed inside its own ending leaves the rest to the next run, which finds it by the folder alone. A change that moved the removal before the ending would lose that, and the round's break shows that every case of `test/suite-ended-runs.test.ts` and `test/suite-folder-runs.test.ts` still passes with it. The code at the target has the right order.

The assertion stands in the case that holds the launcher's first reading, where the ending has begun and cannot be over.

```ts
// apps/desktop/test/suite-ended-runs.test.ts, in "goes on to its end where more signals come", directly after the `until` on "/reads"
    // The folder stands until the ending is over, so a later run finds by it what a launcher killed meanwhile leaves.
    expect(readdirSync(run.temporary)).toEqual([expect.stringMatching(/^owlery-suite-[1-9][0-9]*-[A-Za-z0-9]{6}$/u)]);
```

```aicd
verdict: fixed a61090e3b
answer: `a61090e3b` adds the round's assertion, that the run's folder stands once the first reading has begun and is held, and `ecbcaa4ff` puts the line of the file it had shifted back. A removal before the ending was red under it (`agentic mutate`, the fourth break of the launcher). The order in the code is as the round read it, so no other file changed. Cases that drive another program: `apps/desktop/test/suite-ended-runs.test.ts` "goes on to its end where more signals come": the read of the folder stands on the launcher's first reading, shown by the `until` on the file `reads`, and the hook holds that reading until the case writes `more`.
```

## Confirmations

```aicd
confirms: round-6#1
```
What holds: `apps/desktop/test/suite-ports.ts#freePorts` listens on the marks of its blocks until the case ends and binds each port of the range once before it gives it, so no two cases stand on one port, in one run or in two. Nothing of phases 2 to 4 changes it. The round read it whole and did not repeat the batch of 40 runs, since runs started together would load the machine.

What matched: whether the change does what #2109 asks, in its *Done when*. The round ran `SIGTERM` to the launcher of one built-app file with the app, its daemon and a program of a pane open: the launcher exited with 143 after 1.0 s, and none of the 8 processes ran then or 23 s later. `SIGHUP`, an interrupt and a run beside it stand on the cases of S10 to S14, read whole, and on the phase's runs on the real path. For a launcher that was killed, finding 1 is what does not match.

What matched: whether the change does what #620 asks. `docs/testing.md` in both editions and rule 17 of `apps/desktop/role-bundle/skills/agent-contract/SKILL.md` bar the load and name the two ways in its place. The issue only offers that the daemon could refuse such a command, and row 9 of *Alternatives considered* answers it. Whether agents follow the text is row 2 of `gaps.md`, the orchestrator's.

What matched: whether what worked before still works. A run that ended with a code of its own reads no process, a signal before vitest's start ends the launcher with its folder gone, and exit codes are as at the base. Finding 2 is what does not match.

What matched: whether the tests protect the change. The seams are the calls of `apps/desktop/scripts/test-in-electron.mjs` into `suite-ends.mjs`, `suite-folders-left.mjs` and `suite-turn.mjs`, and vitest's end into the launcher. The phase records claim a red break of each but the order of finding 3.

Whether the selection reaches a process of no run, state by state, by readings handed to `#killedRunsProcesses` and by reading the code:

- An id used again between the reading and the signal: each signal follows a reading made for it, and the id has to come round within that time. The start tells a later holder apart in the next reading.
- A launcher that is suspended, starting or just ending: its own process holds the id, or the system answers for it, and its folder has the removal's name before anything of it is deleted. None was selected.
- A clock set back: the launcher's arguments hold it back from the selection whatever its start says. A dead launcher's id under a later process can then read as alive, which leaves processes and ends none.
- A reading cut short: a missing launcher is asked for by its id, and a program that prints less and exits with a code or a signal gives no reading at all.
- A line break or a whole line of `/bin/ps` quoted in an argument: `/bin/ps` prints the break as `\012`, so no argument reads as a second process.
- A folder's name copied into an argument: a command with its own caller is never selected. A shell that lost its caller and names the folder is, with what it started, as `docs/testing.md` says.
- An inherited environment: only `OWLERY_TEST_APP` counts, and each launcher gives its own vitest a new value.

The points `trail/phases/phase-2.md` and `trail/phases/phase-3.md` hand to this round:

- A vitest that exits with 128 and a signal's number counts as ended by it: right, since vitest catches the signals and leaves its workers.
- The 10 seconds run from vitest's end, a process of an earlier reading stays one of the run, and a reading that fails after one that worked is made again: right, and each has a case.
- A holder of the id that started no later than the folder was made is the launcher, and the system is asked for an id that no line shows: right, both only hold back.
- A launcher that has exited or is exiting is dead: right, `E` stands in a state only for an exiting process.
- A folder whose `command` says `none` is no killed run's: right for a removal that failed after its own run.
- Another person's folder is passed by: right.
- The departure on a program of process 1's whose shown environment does not name the folder: right, and finding 2 asks the same of the launcher's own run.
- The command line read apart from the environment, and the wait until each parent has read the end: right.
- `kept` hands the removal the folders to leave: right for a launcher that asked, and finding 1 is what it leaves out.
- The count of documents in `apps/desktop/test/repository-gate.test.ts` read from the case's own list: right, since the list grows with `SUITE_READERS`.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed one line:

- `gated`, `apps/desktop/test/suite-turn.test.ts:410`, "starts when the holder is killed, once the vitest the holder left running has ended": it stands. The guard was there before, since the case needs a machine where one run of the layer's files fits and two do not. S23 is also held with no guard by the two cases of `apps/desktop/test/suite-ended-runs.test.ts`.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file.

Cases that drive another program:

- `apps/desktop/test/suite-ends.test.ts` "gives this process with its parent" and "tells the command line of a process from its environment": the read of the child, at lines 179 and 192, stands on its running its own program, shown reached by the `until` at lines 175 and 187
- `apps/desktop/test/suite-ends.test.ts` "ends the app, its daemon and the program": the ending at line 266 stands on the programs running, shown reached by `allRun` in `leftOf` at line 225; the second reading stands on the new daemon, shown by the `until` at line 262; the reads at line 267 stand on the ending, awaited at line 266
- `apps/desktop/test/suite-ends.test.ts` "kills one that goes on": the ending stands on the programs running, shown by `allRun`; the second reading stands on the daemon alone past its first signal, shown by the `until` at line 279
- `apps/desktop/test/suite-ends.test.ts` "ends its programs, says so in one line with its folder": the ending at line 322 stands on both runs' programs, shown by `allRun`; the reads after it stand on its awaited return
- `apps/desktop/test/suite-ended-runs.test.ts` "leaves no process of its own at", "is ended so where vitest was ended" and "says in one line that its processes were not read": the signal stands on the programs running, shown by `allRun` at lines 90, 103 and 182; the reads stand on the launcher's end and its output's close, awaited at lines 95, 105 and 185
- `apps/desktop/test/suite-ended-runs.test.ts` "frees its slots once none": the signal at line 120 stands on the second run waiting, shown by the `until` at line 118; the read of its note stands on its vitest's programs, shown by `allRun` at line 121
- `apps/desktop/test/suite-ended-runs.test.ts` "ends what started where the signal comes": the launcher sends itself the signal, and the reads stand on its end, awaited at line 140
- `apps/desktop/test/suite-ended-runs.test.ts` "goes on to its end where more signals come": the later signals stand on the first reading, shown by the `until` at line 163
- `apps/desktop/test/suite-ended-runs.test.ts` "waits, starts and ends its processes": the holder's end stands on the second run holding the turn, shown by the `until` at line 200; the signal at line 203 stands on its programs, shown by `allRun` at line 202
- `apps/desktop/test/suite-ended-runs.test.ts` "is ended by the next run that waited": the kill at line 226 stands on the first run's programs and the second's wait, shown by `allRun` at line 217 and the `until` at line 224; the read at line 228 stands on the second's vitest, shown by `allRun` at line 227; the read of the folder under `/tmp` stands on the `until` at line 233
- `apps/desktop/test/suite-ended-runs.test.ts` "is read once by a run that asked" and "keeps the folder of a run whose process still runs": the reads stand on vitest having started, which follows the reading, shown by `allRun` at lines 264 and 296, and on the launcher's awaited end
- `apps/desktop/test/suite-turn.test.ts` "starts when the holder is killed": the kill at line 416 stands on the second run waiting, shown by the `until` at line 415; the read of the first's vitest stands on the second's vitest having started, shown by the `until` at line 418
- `apps/desktop/test/repository-gate.test.ts`, the cases that read the documents' leg: the read stands on the gate's end, which the synchronous start waits for
- `apps/desktop/test/left-programs.ts`: `allRun` holds the wait for the three programs' ids, at line 69
- none in `apps/desktop/test/suite-folder-runs.test.ts`: it loses a case and changes none; `apps/desktop/test/electron-stand-in.ts`: a line a stand-in runs; `apps/desktop/test/load-rule.test.ts`, `apps/desktop/test/role-bundle-shared-skills.test.ts`: they read files

## Nits

| What differs | Location |
|---|---|
| H2 names a process of the run by one reading. The build also keeps one that an earlier reading showed, by its id and its start, after its parent ended | `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/frame/design.md:91` |
| S13 and S20 part a vitest that a signal ended from one with a code of its own. The build counts the codes 129, 130 and 143 as the first | `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/frame/design.md:53` |
| H3 does not say that a folder whose file `command` says `none`, or that another person owns, is no killed run's, nor that a launcher still exiting counts as dead | `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/frame/design.md:92` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at the target: `unverified` | `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/gaps.md` *Not verified* | the orchestrator's broad gate |
| Whether an agent that reads the rule plans no load, S21 and S22 on the real path | `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/gaps.md` *Not verified*, row 2 | the orchestrator, before the preflight |
| Whether a run of one file may pass a waiting run of many slots, as in the rounds before | `agentory/threads/1798513600-runs-of-the-suite-take-turns-and-leave-nothing/frame/questions.md` Q1 | a person |

## Probes

| Command | Result |
|---|---|
| One built-app file's run, `test/terminal-basics.test.ts`; `SIGKILL` to its launcher and its vitest; then a run of one `logic` file; then a run of one small `process` file. In a copy of the target whose folder prefix is another word, so that no other launcher of the machine takes the folder | the app with its three helpers, the daemon and a pane's `cat` ran on. The `logic` run removed the folder. The `process` run named no killed run, and all six still ran 20 s after it. Eight cases of the small file failed on the changed prefix alone |
| The same with the prefix as it stands | the folder was gone 3 s after the kill, before the round's own `logic` run began, so another launcher of the machine had taken it. The app made the path again about a minute later, with no file `command`, and the `process` run, which started 5 minutes after the kill, then ended all six by it |
| The same with `SIGKILL` to the launcher's process group, at the target | the daemon alone ran on, the `logic` run removed the folder, and the daemon still ran after the `process` run and 20 s later |
| The first events with the fix of finding 1 | the `logic` run left the folder, the `process` run ended all six, said so in one line and removed the folder |
| One built-app file's run, `SIGTERM` to its launcher alone with 8 processes at work | exit 143 after 1.0 s, none of the 8 left at the exit or later, the folder gone |
| A program of the round's own, with its own caller, one argument that names a file in a live run's folder, and one child; then `SIGTERM` to that run's launcher | at the target: `SIGTERM` ended the program, and its child was ended too. With the fix of finding 2: both ran on |
| Readings handed to `#killedRunsProcesses`: an inner killed run inside a live one, a shell that names the folder with and without its caller, a program with the folder in its arguments and `PWD`, a prompt that quotes a path, a folder's name that does not stand, a reading that lacks a live launcher | the inner run's processes, the shell without a caller and its child, and the program of process 1's with the folder in both were selected, and nothing else |
| `/bin/ps` over programs of the round's own whose arguments and environment hold line breaks and a quoted line of `/bin/ps` | each break is printed as `\012`, on one line for each process |
| The case left out, `SIGHUP` to `pnpm` alone, which had started the launcher | the launcher and vitest had ended 300 ms later and the folder was gone, so nothing was left and no slot was held |
| `agentic mutate scripts/test-in-electron.mjs --timeout 900 --out <scratch>/m2 --tests "node scripts-safe/test-in-electron.mjs test/suite-ended-runs.test.ts test/suite-folder-runs.test.ts --bail=1"` with the folder removed before the ending, and with a removal begun by a run that measures | the first survived, finding 3. The second was red, by "is not looked for by a launcher handed the shared folder whose run measures" |
| The first break again over the case of S18 with the assertion of finding 3 | red |
| `agentic mutate scripts/test-in-electron.mjs` over the cases of S23 with the fix of finding 1: `[]` in place of `null` for a run that takes no slot, and for one that could not read | 2 mutants, 2 red |
| With the fixes of findings 1 and 2, in `apps/desktop`: `node scripts/test-in-electron.mjs test/suite-ends.test.ts test/suite-ended-runs.test.ts test/suite-folders-left.test.ts test/suite-folder-runs.test.ts test/suite-turn.test.ts test/suite-environment.test.ts test/file-sizes.test.ts test/citations.test.ts` | 108 cases passed |
| With all three fixes and their cases: the first three of those files under `OWLERY_TEST_SLOW=1`, and `tsc --noEmit` over `apps/desktop` in the clone | passed, and no error |
