# Review round 6: 1795924378-the-daemon-runs-design-and-implementation-before-review

```iadd
target: eba72b7b, fixes 2054da91..eba72b7b
```

This round reads what came after round 5. Round 5's target was `2054da91`, and it left no finding open, so no `confirms:` line is owed here. The range `2054da91..eba72b7b` holds no fix pass and no merge of the base. It holds the records of round 5, of the broad gate and of the withheld inspection (`f256c172`, `753cf17f`, `687b0ab2`). It holds the two gated real-session probes the orchestrator ran in place of a whole hand-over: `50019e9b` adds the cases `role:run:cut` and `role:run:proofer` to `apps/desktop/test/role-session.test.ts`, the daemon process `apps/desktop/test/cut-daemon.ts`, two scripts in `apps/desktop/package.json`, and the helpers `foundCli`, `copyingShell`, `clientOf`, `buildRunRepository` and `recordBuildRun`, drawn out of the cases that stood at `2054da91`. `be67c64e` names the checkout as `<repository>` in what the probes keep. `fe6bfb9a` adds the record under `handover-run/`, and `eba72b7b` is the orchestrator's fold of the probes into the frame.

The caller narrowed the scope. The round reviews the range's code for a defect it brings. It asks four things: whether the extraction changed what the cases that stood at `2054da91` do; whether the default suite skips every gated case and the new scripts start nothing real without their gate; whether `cut-daemon.ts` or the probes can leave a process or a folder behind; and whether the record under `handover-run/` names a machine, an account or a local path. It reruns neither real-session probe, since both run on the owner's login. The whole read of the work item's records was left out, which `## Not judged` names. The caller raised no record wording that no later step acts on. Every finding below is a `should`, which the owner's cap files as a follow-up.

Nothing was carried from earlier rounds: none of their coordinates stands in this range's code.

## Findings

### 1. An interrupted `role:run:cut` leaves its daemon process running with no end, with the crafter session it started

```iadd
severity: should
location: `apps/desktop/test/cut-daemon.ts:50-56`, `apps/desktop/test/role-session.test.ts:803`
evidence: read `apps/desktop/test/role-session.test.ts:803`, `apps/desktop/test/role-session.test.ts:513-524`, `apps/desktop/src/daemon/daemon.ts:7196-7197`, `apps/desktop/src/daemon/daemon.ts:1212-1234`, `apps/desktop/src/daemon/main.ts:103`, `apps/desktop/src/daemon/main.ts:121-122`; executed `grep -n "close\|exit\|SIGTERM\|SIGINT\|onIdle\|stdin" apps/desktop/test/cut-daemon.ts`, which printed the two `process.exit` calls of the start's failures (`:27`, `:61`), the pane command's `exit 0` (`:43`) and the read of stdin (`:50`), and no close of the daemon
```

Why it matters: the case starts the daemon's process with `detached: true` (`role-session.test.ts:803`). That gives the process a session of its own, so the terminal's Ctrl-C does not reach it. The case ends that process only in its own body, with `SIGKILL`, and in `afterAll` (`:513-524`). A run whose process ends without its `afterAll` therefore leaves the daemon running. Examples are a Ctrl-C during the ten minutes the case can wait, or a stop of the runner that holds the run's turn. Nothing in `cut-daemon.ts` ends it then. Its loop over stdin ends at the pipe's close (`:50-56`), but the daemon's server keeps the process alive. The daemon has no `onIdle`, which is the app daemon's end when it has no work (`main.ts:103`, `daemon.ts:7196-7197`). It has no handler for `SIGTERM` or `SIGINT` either (`main.ts:121-122` are the app daemon's). Where the interruption came after the chain's start, the daemon keeps the crafter session going on the person's login until the session ends. The daemon then sits idle on its port for good, holding its run folder in the system's temporary folder, which `afterAll` never removed. `Daemon#close` stops each headless session and enters it as the daemon's stop (`daemon.ts:1228-1234`). A close at the pipe's end would therefore end both the process and the session. The case keeps stdin open until its own end, so closing there does not change what the probe reads.

```ts
  for await (const line of createInterface({ input: process.stdin })) {
    const id = Number(line);
    daemon.startChain(id, true).then(
      () => said({ started: id }),
      (error: unknown) => said({ refused: error instanceof Error ? error.message : String(error) }),
    );
  }
  // The case's input closed: the case ended, or its process ended without its `afterAll`, as at a Ctrl-C. The process
  // runs in a session of its own and has no `onIdle`, so it closes here, ending the sessions it started, and exits.
  await daemon.close();
  process.exit(0);
}
```

The file's opening comment (`cut-daemon.ts:1-14`) says what the process prints and reads. It owes one more sentence: "Once its input closes, it closes the daemon, ending the sessions the daemon started, and exits."

```iadd
verdict: deferred #551
answer: Deferred to #551 with round 6's other two findings: the review stops at round 6 (`frame/plan.md` *Judgments of the run*, the last row), and the finding lies in the probe's harness, which a person or a runner stops, not in what the daemon ships.
```

### 2. The cut run records the version of the CLI `OWLERY_ROLE_CLI` names, while its session runs the CLI the login shell finds

```iadd
severity: should
location: `apps/desktop/test/role-session.test.ts:883`, `apps/desktop/test/role-session.test.ts:325-331`, `apps/desktop/test/role-session.test.ts:14-17`, `apps/desktop/test/cut-daemon.ts:42`
evidence: executed `git grep -n "OWLERY_ROLE_CLI" eba72b7b -- apps/desktop`, which printed `apps/desktop/test/role-session.test.ts:15`, `:325` and `:331` alone; read `apps/desktop/test/cut-daemon.ts:42`, `apps/desktop/test/role-session.test.ts:883`
```

Why it matters: the file's opening comment says that where `OWLERY_ROLE_CLI` names a `claude` binary, "the daemon's runs take it in place of the one the login shell finds" (`role-session.test.ts:14-17`). Only `foundCli` reads the variable (`:331`). The cut run's daemon builds its adapter from `claudeAdapter(process.env, …)` (`cut-daemon.ts:42`), which finds the CLI through the login shell and never reads the variable. Yet the cut run's record writes `claudeCode: versionOf(found.cli)` (`:883`), and `found.cli` is the variable's binary where it is set. A cut run made to show what an older version does would keep a record naming the older version, with the session run on the current one. The record is what answers `frame/questions.md` Q4. The opening comment's sentence was already false at `2054da91` for the framer's and the crafter's runs, which build their adapters the same way. This range adds the cut run, the first of those runs whose record names a version. The search on the variable's name is a sample under contract rules 12 and 19: a statement of the fact in other words escapes it.

```ts
/** The CLI as the person's login shell finds it, with the `PATH` and the config folder that shell gives, and the binary `OWLERY_ROLE_CLI` names in place of the CLI where it names one; `shellCli` is the login shell's CLI whatever the variable names. */
async function foundCli(): Promise<{ cli: string; shellCli: string; path: string; configDir: string | null }> {
  const { command, args } = lookupCommand(process.env);
  const printed = await new Promise<string>((resolve) => execFile(command, args, { env: terminalEnv(process.env), encoding: "utf8", timeout: 30_000 }, (_error, stdout) => resolve(stdout)).stdin?.end());
  const found = parseLookup(printed);
  expect(found, "the login shell finds claude").toBeDefined();
  return { ...found!, shellCli: found!.cli, cli: process.env.OWLERY_ROLE_CLI ?? found!.cli };
}
```

At `:883`, the version of the CLI the cut run's session runs:

```ts
        claudeCode: versionOf(found.shellCli),
```

At `:13-17`, the sentence as the runs hold it:

```ts
// Without either variable the file runs nothing. Where
// `OWLERY_ROLE_CLI` names a `claude` binary, such as one of
// `~/.local/share/claude/versions/`, the first, second and sixth cases'
// daemons take it in place of the one the login shell finds, so a run shows
// what an older version does; the third, fourth and fifth find the CLI
// through the login shell whatever the variable names.
```

```iadd
verdict: deferred #551
answer: Deferred to #551: the cut record's version names the CLI the variable points at; the run kept under `handover-run/` set no such variable, so its record names the CLI the session ran.
```

### 3. The check that a kept record names no user, host or local path misses a bare user name, the short host name and a path cut by the 600-character slice

```iadd
severity: should
location: `apps/desktop/test/role-session.test.ts:442-452`, `apps/desktop/test/role-session.test.ts:996`
evidence: read `apps/desktop/test/role-session.test.ts:436-452`, `apps/desktop/test/role-session.test.ts:996`, `apps/desktop/test/role-session.test.ts:134-135`
```

Why it matters: the case's comment says that what either run keeps names "no folder, user or host of the machine it ran on" (`role-session.test.ts:134-135`). `scrubbed`'s docstring says the case asserts it of each text it keeps (`:436-441`). The asserts are narrower than that claim (`:448-450`). The user name is refused only between two slashes, `/${username}/`. The host is refused only as `hostname()`, which on macOS is the long name ending `.local`. The proofer run keeps the first 600 characters of each result of each call the session made (`:996`). A session that runs `ls -l`, `whoami` or `id`, or prints a prompt such as `user@host`, gets back the user's name or the short host name with no slash around it. That text would pass the check and land in the committed `run.json`. The slice is cut before the scrub. A home path that the cut ends mid-name, such as the home's folder with its last letters cut off, matches neither the home nor `/${username}/`. Such a path is left unreplaced and unrefused. A path in the system's per-user folders outside the temporary folder `tmpdir()` names, such as the system's per-user cache folder, is neither replaced nor refused. The records this range commits name none of these: `git grep` over `handover-run/` at the target, for the home's top folder, the system's temporary folders, the account's name, the host's long and short names, the checkout's folder name and the local tool folders, printed nothing. The run that made them simply did not meet the miss. The owner's rule that no record names the machine leans on this check, since the case is the only reader of the text before the orchestrator commits it.

```ts
function scrubbed(text: string, own: readonly (readonly [string, string])[], config: string | null): string {
  const tmp = tmpdir();
  const top = realpathSync(join(__dirname, "..", "..", ".."));
  const places: (readonly [string, string])[] = [...own, [top, "<repository>"], [realpathSync(tmp), "<tmp>"], [tmp, "<tmp>"], ...(config === null ? [] : [[config, "<config>"] as const]), [homedir(), "~"]];
  const said = places.reduce((sum, [folder, name]) => (folder === "" ? sum : sum.replaceAll(folder, name)), text);
  // The user's name and the host's short name as words, not only inside a path, and no folder of the system's per-user folders.
  const word = (name: string): RegExp => new RegExp(`(^|[^A-Za-z0-9_.-])${name.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")}($|[^A-Za-z0-9_.-])`, "u");
  const user = userInfo().username;
  const host = hostname().split(".")[0] ?? "";
  expect(said).not.toContain(homedir());
  expect(said).not.toContain(relative(homedir(), top));
  if (user.length > 2) expect(said).not.toMatch(word(user));
  if (hostname().length > 3) expect(said).not.toContain(hostname());
  if (host.length > 3) expect(said).not.toMatch(word(host));
  expect(said).not.toMatch(/\/(?:private\/)?var\/folders\//u);
  return said;
}
```

At `:996`, the scrub before the slice, so the slice cuts no path the scrub would have replaced:

```ts
          return { tool: block.name ?? "", worktree: input.includes(worktree) || (FILE_TOOLS.includes(block.name ?? "") && !input.includes('"/')), input: scrubbed(input, own, found.configDir), isError: result?.is_error === true, told: scrubbed(textOf(result?.content), own, found.configDir).slice(0, 600) };
```

The docstring at `:436-441` holds as written once these asserts stand. The asserts throw before `run.json` is written (`:1020-1022`, and `:898` and `:903` in the cut run), so a run that meets them loses its record after it has paid for the session. The fix pass may choose to write the record with the leak replaced and fail after the write; the snippet above does not do that.

```iadd
verdict: deferred #551
answer: Deferred to #551: the records kept under `handover-run/` were searched at `eba72b7b` for the user name, both host names, the home, the temporary folder and the checkout's name, and hold none of them.
```

## Confirmations

What matched, the extraction against `2054da91`. Read: `foundCli` (`role-session.test.ts:326-332`) does the lookup that `launched` did inline at `2054da91`. It runs the same command with the same environment and timeout, makes the same `expect`, and gives the same `OWLERY_ROLE_CLI` override of `cli`. `copyingShell` (`:342-347`) writes the same two scripts, `claude-copying` and `shell`, with the same text into the same kept folder. `launched` passes it `found`, its `pointed` and its `config` (`:589`) as before. `clientOf` (`:527-549`) opens the socket, sets `socket`, collects messages, says hello with `TOKEN` and waits for `ready`, as each case did inline. Each caller passes the poll interval it had: 100 ms for `launched` (`:605`) and 1000 ms for the framer's run (`:651`) and the crafter's (`:720`). `buildRunRepository` (`:459-470`) and `recordBuildRun` (`:478-503`) hold the crafter's run's inline steps line for line. The one difference is the script's name in the routing's answer line, which the crafter's run passes as `role:run:crafter` (`:723`), the text it had. The renamed `token` is `TOKEN`, as it was at `2054da91`. The cases' bodies after these calls changed only `client.send(JSON.stringify(…))` to `send(…)`.

What matched, the gate. Executed: the test file with neither `OWLERY_ROLE_RUN` nor `OWLERY_ROLE_REFUSAL` set reported 6 tests, 6 skipped. Executed: `pnpm run role:refusal`, the stand-in model's case, passed, with the other 5 skipped. Read: `describe.skipIf` (`:505`) now also opens for `cut` and `proofer`. Each new `it` is skipped unless its own value is set (`:786`, `:915`), and `RUN` takes only `1` (`:164`), so `role:run:cut` and `role:run:proofer` run their own case alone. Each new case first expects `OWLERY_ROLE_KEEP`. It fails there, before the lookup of the CLI and before any daemon or session, where a script is run without it (`:789-790`, `:918-919`).

What matched, folders. Read: everything the new cases write in the system's temporary folder stands under the scratch repository's `base`: the bundled `cut-daemon.js`, the run folder, the worktrees and the proofer's `kept` folder (`:800`, `:796`, `:933-936`). `afterAll` removes `base` through `made?.remove()` (`:523`, `apps/desktop/test/repositories.ts:115`). Executed: the count of the scratch repositories' folders in the system's temporary folder was the same before and after this round's `role:refusal` run. The proofer's and the cut run's real sessions leave Claude Code's conversation of the session in the person's config folder, under `projects/`, in a folder named for the temporary worktree's path. `conversationIn` (`:416-434`) reads it and nothing removes it. The framer's and the crafter's runs at `2054da91` leave the same. That folder is the CLI's own record of its session, not a file the probe made for itself, so the round opens no finding for it.

What matched, the record under `handover-run/`. Executed: `git grep -F` at the target over `handover-run/` for the home's top folder, the system's temporary folders, the account's name, the host's long and short names, the checkout's folder name and the local tool folders printed nothing. The folders the record names stand as `<worktree>`, `<scratch>` and `<repository>`.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole read of the work item's records at the target, which `agents/proofer.md` asks of every round; the caller's scope left it out and the round read only the range's diffs of `gaps.md` and `frame/` | `agentory/threads/1795924378-the-daemon-runs-design-and-implementation-before-review/` | the orchestrator, or the inspector at its read |
| The repository's typecheck and the broad gate over the range's code: `trail/gate.md` names its run at `f256c172`, and `50019e9b` and `be67c64e` changed paths the `Broad gate` entry of `Check inputs` selects after it | `apps/desktop/test/role-session.test.ts`, `apps/desktop/test/cut-daemon.ts`, `apps/desktop/package.json` | the orchestrator's broad run |
| What the two real-session cases do when run again, and whether finding 1's close leaves `role:run:cut`'s reading as it is; the caller ruled out a rerun on the owner's login | `apps/desktop/test/role-session.test.ts:786`, `:915` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-session.test.ts`, from `apps/desktop`, through the machine's runner, with neither gate set | exit 0; 1 file skipped; 6 tests, 6 skipped |
| `OWLERY_BACKGROUND=1 pnpm run role:refusal`, from `apps/desktop`, through the machine's runner | exit 0; 1 passed, 5 skipped; the stand-in model's case passed in 1955 ms |
| a count of the scratch repositories' folders in the system's temporary folder before and after the `role:refusal` run | the same count both times |
| `git grep -F` at the target over `handover-run/` for the home's top folder, the system's temporary folders, the account's name, the host's long and short names, the checkout's folder name and the local tool folders | no line |
| `git grep -n "OWLERY_ROLE_CLI" eba72b7b -- apps/desktop` | `apps/desktop/test/role-session.test.ts:15`, `:325`, `:331` |
