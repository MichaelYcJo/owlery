# Phase 2: 1797685001-the-daemon-names-a-case-that-fails-on-this-machine

## What this phase found

**The frame holds for this phase, as its correction row corrects it.** The row of *Judgments of the run* cuts phase 3 and H3. So the daemon keeps no hide, and H2 is built without the clause that reads a hide: a run counts where its record's `gate` is `true`, its `reason` is `failed` and its `branch` is a string. `apps/desktop/src/daemon/failing-cases.ts#failingCasesOf` takes the runs and the home folder, and no hides. Each statement of `frame/design.md` *Grounding* about the drafts' subject, `Repository` and the root held at `08a8ff05a`.

**The `left to the build` row on how the daemon learns that a record was written.** While a client is connected, the daemon lists each repository's kept folder every `KEPT_RUNS_EVERY_MS` of `apps/desktop/src/daemon/daemon-failing-cases.ts`, 5 s. A listing reads each record's name, size and time of its last change, and starts no process. The daemon reads the records again only where the listing changed since its last read. Two grounds stand against a watch of the folder. The folder stands only after a first failed run kept a record, so a watch would also have to watch the shared git folder for the folder's creation. A watch also holds one handle per repository for as long as the daemon runs. A record still being written when the daemon reads it changes the listing again once it is whole, so the next listing reads it (S6). S8 holds the result in `apps/desktop/test/daemon-failing-cases.test.ts`, the case "sends a client that stays connected the case once a gate run of a second branch keeps its record". Judged against `frame/design.md` *Scope* item 4, and `docs/architecture.md` *Memory design* for the handles.

**The `left to the build` row on where `FailingCase` stands.** It stands in `apps/desktop/src/shared/protocol-repository.ts`, beside `Repository`, whose field carries it.

**The `left to the build` row on whether the daemon's options turn the reads off.** The reads run only where `DaemonOptions.failingCases` is `true`, as the drafts' reads run only under `draftReleases`. The daemon's entry `apps/desktop/src/daemon/main.ts` turns it on. The daemon's cases compare a repository's fields whole (`PLAIN` of `apps/desktop/test/daemon-run.ts`), so a field sent by default would change every such case. A daemon a case starts has no records to read either. Two options stand beside it: `keptRunsPollMs`, the listing's interval, and `homeFolder`, the folder written `~`, which is `os.homedir()` where absent. The proofer reads this choice.

**The `left to the build` row on the test files' names.** The three files take the names the check line of `frame/design.md` `## Rule changes` gives: `apps/desktop/test/kept-runs.test.ts`, `apps/desktop/test/failing-cases.test.ts` and `apps/desktop/test/daemon-failing-cases.test.ts`.

**A record of an earlier build reads, and counts for no case.** `apps/desktop/src/daemon/kept-runs.ts#keptRunOf` reads a record that holds neither `gate` nor `branch` as `gate: false` and `branch: null`, and `failingCasesOf` counts no such run (S5). A record whose `gate` or `branch` holds a value of another kind is not in H1's form, and is passed over (S6). Judged against H1 and S5.

**Two runs that started at the same moment are ordered by branch, then by commit.** H2 orders a case's branches by their newest run, and S13 asks for one order whatever the folder's order. So two runs of one start are ordered by branch name and then by commit, and the branch's commit and the message come from the first of them. Judged against S13.

**A failure that stands both outside a case and in a case of the same file counts once for each.** H2 makes a case of each failed case and of each file whose `errors` is not empty, so a file whose hook failed beside a failed case gives both. Judged against H2.

**S12 has its daemon part here.** The case "reads no record in a daemon whose options do not turn the reads on" shows that a daemon with the switch off sends no field, as a daemon of an earlier build sends none. The window's reading of the field's absence is phase 4's.

**What no case holds, with its grounds.** A client sees none of the following, so no case can show them:

- `FailingCasesSubject.dropped` and the call of it in `apps/desktop/src/daemon/daemon-repositories.ts`. A removed repository is listed nowhere, and an added one takes a new id, so dropping what the daemon held of it only frees memory.
- `FailingCasesSubject.keeps`. A read that ends after its repository was removed, or after the close, sends nothing a client reads.
- The call of `FailingCasesSubject.close` in `apps/desktop/src/daemon/daemon.ts`. The close stops a timer that `unref` already keeps from holding the process, and waits for the reads under way.

Each of these four breaks survived, as the blocks below show. They stand as `docs/architecture.md` *Memory design* asks, and as the drafts' subject keeps the same acts.

**The switch in `apps/desktop/src/daemon/main.ts`.** No case of phase 2 starts the daemon's entry. Phase 4's built-app file starts the built app, whose daemon is that entry, and reads the group, so phase 4 holds the switch.

**For phase 4.** `Repository.failingCases` is absent until the daemon has read the repository once, and `[]` where no case stands. Each list arrives the newest failure first, and each case's `branches` the newest first. `message` already writes the home folder `~`. A record kept while a window is connected reaches the window within one listing, 5 s.

The new units' cases were seen red by `agentic mutate`, since a case of a unit that did not stand fails at its import. The runs of the judge `apps/desktop/src/daemon/failing-cases.ts#failingCasesOf`, in order, each under `sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/failing-cases.test.ts --bail=1'`:

```
agentic mutate apps/desktop/src/daemon/failing-cases.ts --replace 'run.gate && run.reason' 'run.reason' --replace 'run.reason === "failed" && typeof' 'typeof' --replace '&& typeof run.branch === "string"' '' --replace 'return b.run.started - a.run.started;' 'return a.run.started - b.run.started;' --replace 'return home === "" ? line : line.split(home).join("~");' 'return home === "" ? line : line.replace(home, "~");' --replace 'const line = message.split("\n")[0] ?? "";' 'const line = message;' --replace 'if (file.errors.length > 0) note' 'if (file.errors.length >= 0) note' --replace 'if (branches.length < BRANCHES_TO_STAND) continue;' 'if (branches.length < 1) continue;' --replace 'if (!branches.some((held) => held.branch === run.branch)) branches.push' 'branches.push' --replace 'const first = sorted[0]?.errors[0];' 'const first = sorted.at(-1)?.errors[0];' --replace 'if (x !== y) return y - x;' 'if (x !== y) return x - y;' --replace 'if (a.file !== b.file) return a.file < b.file ? -1 : 1;' '' --replace 'if (a.name === null) return -1;' 'if (a.name === null) return 1;' --replace 'if (a.run.branch !== b.run.branch) return a.run.branch < b.run.branch ? -1 : 1;' '' --tests "<the command above>" --out <scratch>/mutants-cases
agentic mutate: 14 mutants, 12 red, 2 SURVIVED, 0 with no verdict (25.7s)
```

The two survivors were the order of a null name and the branch order of two runs that started at once. The comparator of names had two guards, so one name key (`nameOrder`) replaced them. The order's case had given its runs commits in the branches' order, and now gives them commits against it (`8e5956c00`). Then the same breaks:

```
agentic mutate apps/desktop/src/daemon/failing-cases.ts --replace 'name === null ? "0" : `1${name}`' 'name === null ? "2" : `1${name}`' --replace 'return p < q ? -1 : p > q ? 1 : 0;' 'return 0;' --replace 'if (a.run.branch !== b.run.branch) return a.run.branch < b.run.branch ? -1 : 1;' '' --tests "<the command above>" --out <scratch>/mutants-cases-2
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (7.6s)
```

The commit order of two runs of one branch that started at once survived its first break. The order's case now holds it (`c6779e873`), and then:

```
agentic mutate apps/desktop/src/daemon/failing-cases.ts --replace 'return x < y ? -1 : x > y ? 1 : 0;\n}' 'return 0;\n}' --tests "<the command above>" --out <scratch>/mutants-cases-4
red: the cases failed against the mutation (exit 1) (2.7s)
```

The runs of the reader `apps/desktop/src/daemon/kept-runs.ts`, each under `sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/kept-runs.test.ts --bail=1'`:

```
agentic mutate apps/desktop/src/daemon/kept-runs.ts --replace 'return join(await gitFolderOf(folder), KEPT_FOLDER);' 'return join(folder, KEPT_FOLDER);' --replace 'Array.isArray(value) && value.every' 'Array.isArray(value) || value.every' --replace 'if (typeof entry?.file !== "string" || !isStrings(entry.errors) || !Array.isArray(entry.cases)) return null;' 'if (typeof entry?.file !== "string") return null;' --replace 'if (typeof one?.name !== "string" || !isStrings(one.errors)) return null;' '' --replace 'if (record === null || typeof record !== "object" || Array.isArray(record)) return null;' 'if (record === null) return null;' --replace 'Number.isNaN(started) || ' '' --replace '(head !== null && typeof head !== "string") || ' '' --replace 'typeof reason !== "string" || ' '' --replace ' || !Array.isArray(files)) return null;' ') return null;' --replace 'if (branch !== undefined && branch !== null && typeof branch !== "string") return null;' '' --replace 'if (gate !== undefined && typeof gate !== "boolean") return null;' '' --replace 'if (file === null) return null;' 'if (file === null) continue;' --replace 'branch: branch ?? null, gate: gate ?? false' 'branch: branch ?? "main", gate: gate ?? true' --replace 'filter((name) => RECORD_NAME.test(name))' 'filter(() => true)' --replace 'return keptRunOf(await readFile(join(kept, name), "utf8"));' 'return keptRunOf(String(await readFile(join(kept, name), "utf8").catch(() => "")));' --tests "<the command above>" --out <scratch>/mutants-runs
agentic mutate: 15 mutants, 12 red, 3 SURVIVED, 0 with no verdict (342.5s)
```

The guard that the parsed value is an object stood twice, since the test of `started` refuses every value that is not one. It became `Object(parsed)`. The guard of `files` was hidden by a `try` around the whole read, so the `try` now holds the read of the file alone. The third survivor was a break that changed nothing (a `.catch` in place of the `try`). The cases now also hand the reader `null` and `7` (`2b675431a`). Then:

```
agentic mutate apps/desktop/src/daemon/kept-runs.ts --replace 'const record = Object(parsed) as Record<string, unknown>;' 'const record = parsed as Record<string, unknown>;' --replace ' || !Array.isArray(files)) return null;' ') return null;' --replace 'text = await readFile(join(kept, name), "utf8");' 'text = "";' --replace 'return null;\n      }\n      return keptRunOf(text);' 'throw new Error("unread");\n      }\n      return keptRunOf(text);' --tests "<the command above>" --out <scratch>/mutants-runs-2
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (6.8s)
```

The runs of the subject `apps/desktop/src/daemon/daemon-failing-cases.ts`, and the breaks of each call that wires it into the daemon, each under `sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-failing-cases.test.ts --bail=1'`:

```
agentic mutate apps/desktop/src/daemon/daemon-failing-cases.ts --replace 'if (!whole && before !== undefined && listing === before.listing) return;' 'if (!whole && before !== undefined) return;' --replace 'return lines.join("\n");' 'return "";' --replace 'if (!this.on || this.uses.clients.size === 0) return;\n    await Promise.all' 'if (!this.on) return;\n    await Promise.all' --replace 'if (!this.on || this.timer !== undefined) return;' 'if (this.timer !== undefined) return;' --replace 'if (before === undefined || JSON.stringify(before.cases) !== JSON.stringify(cases)) this.uses.broadcastInbox();' 'if (before === undefined) this.uses.broadcastInbox();' --replace 'if (!this.on || this.uses.clients.size === 0) return;\n    this.arm();\n    void this.queue(repository.id, true);' 'this.arm();\n    void this.queue(repository.id, true);' --replace 'const kept = whole || before === undefined ? await keptFolderOf(repository.folder) : before.kept;' 'const kept = await keptFolderOf(repository.folder);' --replace 'this.held.delete(id);' '' --replace 'return this.on && this.uses.store.repository(id) !== undefined;' 'return true;' --replace 'this.options.homeFolder ?? homedir()' 'homedir()' --tests "<the command above>" --out <scratch>/mutants-subject
agentic mutate: 10 mutants, 5 red, 5 SURVIVED, 0 with no verdict (399.4s)
```

Two survivors were guards no caller reaches: the timer's test of the switch, and the adding's test of a connected client, since only a client's `addRepository` adds. Both are gone (`4d70eb5b8`, `3eb5f1979`). The third survivor named the kept folder through git at every listing. The case of the timer now holds that a timed listing asks git nothing (`3eb5f1979`), and:

```
agentic mutate apps/desktop/src/daemon/daemon-failing-cases.ts --replace 'const kept = whole || before === undefined ? await keptFolderOf(repository.folder) : before.kept;' 'const kept = await keptFolderOf(repository.folder);' --tests "<the command above>" --out <scratch>/mutants-subject-2
red: the cases failed against the mutation (exit 1) (7.7s)
```

`dropped` and `keeps` survived, as the paragraph above on what no case holds says.

The seams the change touches are the calls that wire the subject into the daemon. Taking out the look of `apps/desktop/src/daemon/daemon-clients.ts#ClientsSubject.readOutside` failed the case of the hello and the `readLists`. In `apps/desktop/src/daemon/daemon-repositories.ts`, taking out the field `...this.failingCases.shown(id)` and the call `this.failingCases.added(repository)` failed the cases. Taking out `this.failingCases.dropped(repository.id)` survived. Taking out the close's call in `apps/desktop/src/daemon/daemon.ts` survived too, as the paragraph above says.

```
agentic mutate apps/desktop/src/daemon/daemon-clients.ts --replace '    void this.failingCases.look();\n' '' --tests "<the command above>" --out <scratch>/mutants-clients
red: the cases failed against the mutation (exit 1) (36.4s)
agentic mutate apps/desktop/src/daemon/daemon-repositories.ts --replace '...this.failingCases.shown(id), ' '' --replace '        this.failingCases.added(repository);\n' '' --replace '        this.failingCases.dropped(repository.id);\n' '' --tests "<the command above>" --out <scratch>/mutants-repositories
agentic mutate: 3 mutants, 2 red, 1 SURVIVED, 0 with no verdict (72.9s)
agentic mutate apps/desktop/src/daemon/daemon.ts --replace 'this.parts.failingCases.close(), ' '' --tests "<the command above>" --out <scratch>/mutants-close
SURVIVED: the cases passed against the mutation, so nothing they run watches this unit (8.5s)
```

`<scratch>` is the crafter's scratch folder of this phase.

The runs of the phase, each in `apps/desktop` at `3eb5f1979`:

- `node scripts/tests-reading.mjs` over the 14 paths the phase changed printed 375 test files, 64 of the layer `app` and 311 of the others. `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` over the 311 printed `Test Files  308 passed | 3 skipped (311)` and exited 0. The three skipped whole are `test/pane-memory.test.ts`, `test/pane-status-line.test.ts` and `test/pane-first-start.test.ts`, each run only under its own script, and `gaps.md` names them.
- `OWLERY_BACKGROUND=1 pnpm run test:app` printed `Test Files  57 passed | 7 skipped (64)` and exited 0.
- `pnpm run typecheck` exited 0.
- `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-failing-cases.test.ts` printed `Tests  4 passed (4)` and exited 0.
- `agentory/config.json` declares no `Fast checks` key, so no fast check ran.
