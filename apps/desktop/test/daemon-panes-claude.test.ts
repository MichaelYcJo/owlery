// layer: pty
// A Claude Code pane on the owl chain (`src/daemon/daemon-panes.ts`): its
// launch, the files and the variables it is given, and the change of a running
// pane's account. Every pane starts through a stand-in for the person's shell,
// and no case starts an agent.
import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, readlinkSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { AccountLogins } from "../src/daemon/adapters/adapter";
import { claudeLogins } from "../src/daemon/adapters/claude-accounts";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { type DaemonOptions } from "../src/daemon/daemon";
import { paneCommands, shellQuote, writeHookSettings } from "../src/daemon/hooks";
import { ISSUE_FILE, issueRecordSays, issueRecordText } from "../src/daemon/issue-record";
import { carriedIn, paneHead, writePaneChain } from "../src/daemon/pane-chain";
import { interruptToolCall, lines, SECOND_PROMPT, sessionLog } from "./interrupted-turn";
import { chainCommand } from "../src/daemon/chain-command";
import { routingText } from "../src/daemon/chain/routing";
import { type ServerMessage } from "../src/shared/protocol";
import { MARKER } from "../src/shared/protocol-repository";
import { BUNDLE } from "./chain-command-run";
import { roundRecord } from "./chain-roles";
import { NOW, TODAY, VERSION, commitAll, head, write } from "./chain-work-item";
import { git, temporaryRepository } from "./repositories";
import { NO_MARKS, cleanups, daemon, client, PROOFER, withDirectory, logged, settled } from "./daemon-run";
import { standIn } from "./stand-ins";
import { alive } from "./built-app";
import { removeFolder } from "./remove-folder";
import { pause, until } from "./waits";

describe("a Claude Code pane and the owl chain", () => {
  /** A stand-in for the person's shell: it writes the arguments it was given, one a line, and then its environment, into a file named for the pane, and ends. No `claude` runs. */
  function standInShell(base: string): { shell: string; given: (pane: number) => Promise<{ args: string[]; env: Record<string, string> }> } {
    const shell = join(base, "shell-stand-in");
    standIn(shell, `{ printf '%s\\n' "$@"; printf -- '--env--\\n'; env; } > '${base}'/pane-$OWLERY_PANE_ID.partial\nmv '${base}'/pane-$OWLERY_PANE_ID.partial '${base}'/pane-$OWLERY_PANE_ID.txt`);
    const given = async (pane: number) => {
      const file = join(base, `pane-${String(pane)}.txt`);
      await until(() => (existsSync(file) ? true : undefined), `what pane ${String(pane)} wrote`);
      const [args = "", env = ""] = readFileSync(file, "utf8").split("--env--\n");
      return { args: args.split("\n").slice(0, -1), env: Object.fromEntries(env.split("\n").filter((line) => line.includes("=")).map((line) => [line.slice(0, line.indexOf("=")), line.slice(line.indexOf("=") + 1)])) };
    };
    return { shell, given };
  }

  /** The Claude Code config folder a case's daemon reads: `.claude` of a home of the case's own, which holds nothing unless the case writes it. */
  const configOf = (made: { base: string }): string => join(made.base, "home", ".claude");
  const KEY = "agentic@agenticseal";

  /** A daemon whose panes are launched as the app's daemon launches them (`main.ts`), with the stand-in for the shell, a run folder of the case's own, a stand-in for the chain command's script, and an adapter that answers the config folder of the case's own as the default login's, and a client of it. */
  async function launching(made: { base: string; root: string }, options: Partial<DaemonOptions> = {}) {
    const runDir = join(made.base, "run");
    const script = join(made.base, "chain-stand-in.js");
    writeFileSync(script, "process.stdout.write(JSON.stringify(process.argv.slice(2)));\n");
    const bundleDir = join(made.base, "bundle");
    const stand = standInShell(made.base);
    const settings = writeHookSettings(runDir);
    const chain = writePaneChain(runDir, { node: process.execPath, script, bundleDir });
    const { url } = await daemon({
      runDir,
      worktreesRoot: made.root,
      roleAdapter: fakeAdapter({ defaultLoginFolder: configOf(made) }),
      commandFor: paneCommands({ SHELL: stand.shell }, settings, join(runDir, "hooks.sock"), carriedIn(chain)),
      ...options,
    });
    const c = await client(url);
    await c.message("ready");
    return { c, runDir, settings, chain, bundleDir, given: stand.given };
  }

  /** Writes a config folder a person hands over at `config`, whose user settings enable the AgenticSeal plugin and one other, with the plugin installed under the folder, as an earlier build read it to keep the plugin out of a pane. */
  function handedWithPlugin(config: string): string {
    const installed = join(config, "plugins", "cache", "agenticseal", "agentic", "1.0.0");
    mkdirSync(join(installed, "skills", "code-review", "scripts"), { recursive: true });
    writeFileSync(join(installed, "skills", "code-review", "scripts", "chain_check.py"), "# the check\n");
    writeFileSync(join(config, "settings.json"), `${JSON.stringify({ enabledPlugins: { [KEY]: true, "notes@handed": true } })}\n`);
    writeFileSync(join(config, "plugins", "installed_plugins.json"), `${JSON.stringify({ version: 2, plugins: { [KEY]: [{ scope: "user", installPath: installed, version: "1.0.0" }] } })}\n`);
    return config;
  }

  /** Each file under the folders with its bytes, and each link with where it points, so a case reads that nothing was added, removed or written. */
  function heldIn(...folders: string[]): unknown[] {
    return folders.flatMap((folder) =>
      (readdirSync(folder, { recursive: true, withFileTypes: true }) as { name: string; parentPath: string; isFile(): boolean; isSymbolicLink(): boolean }[])
        .map((entry) => {
          const path = join(entry.parentPath, entry.name);
          return [path, entry.isSymbolicLink() ? `-> ${readlinkSync(path)}` : entry.isFile() ? readFileSync(path, "base64") : null];
        })
        .sort(),
    );
  }

  it("launches a Claude Code pane of a work item on the owl chain with the bundle and the settings file every pane shares under every account, the person's own and a handed folder that enables the AgenticSeal plugin, asks nothing first, sends a repository's chain as whether it is on the owl chain alone, and changes no file of either folder", async () => {
    const made = repositoryWith(".github/workflows/owlery-inspection.yml");
    const own = configOf(made);
    mkdirSync(join(own, "plugins"), { recursive: true });
    writeFileSync(join(own, "settings.json"), `${JSON.stringify({ enabledPlugins: { "notes@own": true } })}\n`);
    writeFileSync(join(own, "plugins", "installed_plugins.json"), '{ "version": 2, "plugins": {} }\n');
    const handed = handedWithPlugin(join(made.base, "Handed"));
    const before = heldIn(own, handed);
    const { c, runDir, settings, chain, given } = await launching(made);
    c.send({ type: "addAccount", requestId: 1, folder: handed });
    await c.message("accounts", (m) => m.accounts.length === 2);
    c.send({ type: "createWorkItem", requestId: 2, repo: made.repo, title: "Both logins", kind: "shell", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    expect(c.messages.findLast((m) => m.type === "inbox")?.repositories[0]?.chain).toEqual({ owl: true });
    const launched = async (requestId: number, accountId: number) => {
      c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId, workItemId: workItem.id, accountId });
      const { session } = await c.message("started", (m) => m.requestId === requestId);
      return given(session.id);
    };
    const carried = `--plugin-dir '${join(made.base, "bundle")}' --append-system-prompt-file '${join(runDir, "pane-head.md")}'`;
    const system = await launched(10, 0);
    expect([system.args[3], system.env.OWLERY_CHAIN]).toEqual([`exec claude --settings '${settings}' ${carried}`, chain.launcher]);
    const byHanded = await launched(11, 1);
    expect([byHanded.args[3], byHanded.env.OWLERY_CHAIN]).toEqual([`exec env CLAUDE_CONFIG_DIR='${handed}' claude --settings '${settings}' ${carried}`, chain.launcher]);
    expect(readdirSync(runDir).filter((name) => name.startsWith("claude-pane-"))).toEqual([]);
    expect(heldIn(own, handed)).toEqual(before);
  });

  it("names in the command of a Claude Code pane under System default the folder that holds the real projects of the default login's folder, as the adapter last found it, where that folder keeps projects behind a link, on the command line alone, and gives a shell of the same work item none (#533, S2)", async () => {
    const made = repositoryWith(".github/workflows/owlery-inspection.yml");
    const person = join(made.base, "person");
    mkdirSync(join(person, "projects"), { recursive: true });
    mkdirSync(configOf(made), { recursive: true });
    symlinkSync(join(person, "projects"), join(configOf(made), "projects"));
    const { c, runDir, settings, bundleDir, given } = await launching(made);
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Under System default", kind: "claude", cols: 80, rows: 24 });
    const { workItem, session } = await c.message("workItemCreated");
    const pane = await given(session.id);
    expect(pane.args[3]).toBe(`exec env CLAUDE_CODE_REMOTE_MEMORY_DIR='${realpathSync(person)}' claude --settings '${settings}' --plugin-dir '${bundleDir}' --append-system-prompt-file '${join(runDir, "pane-head.md")}'`);
    expect(pane.env.CLAUDE_CODE_REMOTE_MEMORY_DIR).toBeUndefined();
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 2, workItemId: workItem.id });
    const shell = await given((await c.message("started", (m) => m.requestId === 2)).session.id);
    expect(shell.args).toEqual(["-l"]);
    expect(shell.env.CLAUDE_CODE_REMOTE_MEMORY_DIR).toBeUndefined();
  });

  /** A temporary repository whose main checkout holds the workflow at `path`, committed, so a work item's worktree holds it. */
  function repositoryWith(path: string | null, text = "name: a check\n") {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    if (path !== null) {
      mkdirSync(join(made.repo, ".github", "workflows"), { recursive: true });
      writeFileSync(join(made.repo, path), text);
      git(made.repo, "add", "--all");
      git(made.repo, "commit", "--quiet", "-m", "ci: a check");
    }
    return made;
  }
  const PLUGIN_CHECK = 'jobs:\n  hygiene:\n    steps:\n      - run: python3 "$RUNNER_TEMP/agentic/skills/code-review/scripts/chain_check.py"\n';

  it("launches a Claude Code pane of a work item whose worktree holds Owlery's workflow with the role bundle, the head of the run folder and a launcher of the chain command that runs, and a shell of the same work item with none of them", async () => {
    const made = repositoryWith(".github/workflows/owlery-inspection.yml");
    const { c, runDir, settings, chain, bundleDir, given } = await launching(made);
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "On the owl chain", kind: "claude", cols: 80, rows: 24 });
    const { workItem, session } = await c.message("workItemCreated");
    const pane = await given(session.id);
    expect(pane.args).toEqual(["-l", "-i", "-c", `exec claude --settings '${settings}' --plugin-dir '${bundleDir}' --append-system-prompt-file '${join(runDir, "pane-head.md")}'`]);
    expect(readFileSync(join(runDir, "pane-head.md"), "utf8")).toBe(paneHead());
    expect([pane.env.OWLERY_CHAIN, pane.env.OWLERY_BASE, pane.env.OWLERY_PANE_ID]).toEqual([chain.launcher, "main", String(session.id)]);
    // The launcher the pane's environment names runs the command's script and hands it its arguments.
    expect(JSON.parse(spawnSync(pane.env.OWLERY_CHAIN!, ["owed", "--base", "main"], { encoding: "utf8", cwd: workItem.worktree }).stdout)).toEqual(["owed", "--base", "main"]);
    // A pane that continues carries the same, before the option that continues.
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 2, workItemId: workItem.id, continueLatest: true });
    const continued = await given((await c.message("started", (m) => m.requestId === 2)).session.id);
    expect(continued.args[3]).toBe(`${pane.args[3]!} --continue`);
    // A shell of the work item is the person's login shell, with no word of the chain.
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 3, workItemId: workItem.id });
    const shell = await given((await c.message("started", (m) => m.requestId === 3)).session.id);
    expect(shell.args).toEqual(["-l"]);
    expect([shell.env.OWLERY_CHAIN, shell.env.OWLERY_BASE]).toEqual([undefined, undefined]);
  });

  it("names in a pane's environment a base branch whose name no `target:` line takes, and the chain command run there finds no build in a merge of that branch, before round 1's record, which names a commit, and after it (#2055)", async () => {
    const made = repositoryWith(".github/workflows/owlery-inspection.yml");
    const odd = "release/1.0+rc";
    write(made.repo, "agentory/README.md", `${MARKER}\n\nOwlery keeps the work records of this repository here.\n`);
    write(made.repo, "agentory/config.json", `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "true" }, null, 2)}\n`);
    const cut = commitAll(made.repo, "chore: add the place for work records");
    git(made.repo, "branch", "-m", "main", odd);
    const { c, given } = await launching(made);
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "On an odd base", kind: "claude", cols: 80, rows: 24 });
    const { workItem, session } = await c.message("workItemCreated");
    const { env } = await given(session.id);
    expect(env.OWLERY_BASE).toBe(odd);
    const { worktree } = workItem;
    const name = "1798312226-on-an-odd-base";
    git(worktree, "checkout", "--quiet", "-b", "feat/odd");
    write(worktree, `agentory/threads/${name}/routing.md`, routingText(name, "feat/odd", TODAY, null, { route: "left", destination: "pull-request", answered: TODAY }));
    commitAll(worktree, "chore: declare the work item's routing");
    write(made.repo, "base.txt", "The base's own\n");
    commitAll(made.repo, "feat: the base moves");
    git(worktree, "merge", "--quiet", "--no-edit", odd);
    const owed = async (): Promise<unknown> => {
      const end = await chainCommand(["owed"], { cwd: worktree, env, bundleDir: BUNDLE, version: VERSION, now: () => NOW, input: () => Promise.resolve(""), say: () => undefined });
      return end.code === 0 ? JSON.parse(end.out.split("\n")[0] ?? "") : end.err;
    };
    expect(await owed()).toMatchObject({ step: "route", built: false });
    write(worktree, `agentory/threads/${name}/trail/rounds/round-1.md`, roundRecord(`# Review round 1: ${name}`, `${head(worktree)} against ${cut}`));
    commitAll(worktree, "chore: record review round 1");
    expect(await owed()).toMatchObject({ step: "route", built: false });
    write(worktree, "feature.txt", "A greeting\n");
    commitAll(worktree, "feat: greet");
    expect(await owed()).toMatchObject({ step: "route", built: true });
  });

  it("gives a pane none of the pane variables of a daemon started in an Owlery pane: a pane on the owl chain carries its own, a shell carries none of the chain's, no runner where its daemon wrote none, and its own id and socket, and each keeps the daemon's run folder", async () => {
    // The daemon's own environment, as a daemon started in a pane of another Owlery holds it, until the case ends.
    const outer = { OWLERY_CHAIN: "/outer/owl-chain", OWLERY_BASE: "outer-base", OWLERY_PANE_ID: "99", OWLERY_HOOK_SOCKET: "/outer/hooks.sock", OWLERY_RUN: "/outer/owl-run", OWLERY_RUN_DIR: "/daemon/run" };
    const own = Object.fromEntries(Object.keys(outer).map((name) => [name, process.env[name]]));
    Object.assign(process.env, outer);
    cleanups.push(() => {
      for (const [name, value] of Object.entries(own)) {
        if (value === undefined) delete process.env[name];
        else process.env[name] = value;
      }
    });
    const made = repositoryWith(".github/workflows/owlery-inspection.yml");
    const { c, runDir, chain, given } = await launching(made);
    const read = (pane: { env: Record<string, string | undefined> }): (string | undefined)[] => [pane.env.OWLERY_CHAIN, pane.env.OWLERY_BASE, pane.env.OWLERY_PANE_ID, pane.env.OWLERY_HOOK_SOCKET, pane.env.OWLERY_RUN, pane.env.OWLERY_RUN_DIR];
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Inside a pane", kind: "claude", cols: 80, rows: 24 });
    const { workItem, session } = await c.message("workItemCreated");
    expect(read(await given(session.id))).toEqual([chain.launcher, "main", String(session.id), join(runDir, "hooks.sock"), undefined, "/daemon/run"]);
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 2, workItemId: workItem.id });
    const shell = (await c.message("started", (m) => m.requestId === 2)).session;
    expect(read(await given(shell.id))).toEqual([undefined, undefined, String(shell.id), join(runDir, "hooks.sock"), undefined, "/daemon/run"]);
  });

  it.each([
    ["AgenticSeal's check", ".github/workflows/hygiene.yml", `name: hygiene\n${PLUGIN_CHECK}`],
    ["no check", null, ""],
  ])("launches a Claude Code pane of a work item whose worktree holds %s with the settings alone", async (_what, path, text) => {
    const made = repositoryWith(path, text);
    const { c, settings, given } = await launching(made);
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "On no chain of Owlery's", kind: "claude", cols: 80, rows: 24 });
    const { session } = await c.message("workItemCreated");
    const pane = await given(session.id);
    expect(pane.args).toEqual(["-l", "-i", "-c", `exec claude --settings '${settings}'`]);
    expect([pane.env.OWLERY_CHAIN, pane.env.OWLERY_BASE]).toEqual([undefined, undefined]);
  });

  it("leaves every file under the person's Claude Code folder with the bytes it held, and adds none, when a pane on the owl chain opens and ends", async () => {
    const made = repositoryWith(".github/workflows/owlery-inspection.yml");
    const home = join(made.base, "home");
    mkdirSync(join(home, ".claude", "plugins"), { recursive: true });
    writeFileSync(join(home, ".claude", "settings.json"), '{ "enabledPlugins": { "agentic@agenticseal": true } }\n');
    writeFileSync(join(home, ".claude", "plugins", "installed_plugins.json"), '{ "version": 2, "plugins": {} }\n');
    const held = (): unknown[] =>
      (readdirSync(join(home, ".claude"), { recursive: true, withFileTypes: true }) as { name: string; parentPath: string; isFile(): boolean }[])
        .map((entry) => [join(entry.parentPath, entry.name), entry.isFile() ? readFileSync(join(entry.parentPath, entry.name), "base64") : null])
        .sort();
    const before = held();
    // The daemon and the pane it launches both read this home, until the case ends.
    const own = process.env.HOME;
    process.env.HOME = home;
    cleanups.push(() => {
      process.env.HOME = own;
    });
    const { c, given } = await launching(made);
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Settings stay", kind: "claude", cols: 80, rows: 24 });
    const { session } = await c.message("workItemCreated");
    const pane = await given(session.id);
    expect(pane.env.HOME).toBe(home);
    expect(pane.env.OWLERY_CHAIN).toBeDefined();
    await c.message("exit", (m) => m.id === session.id);
    expect(held()).toEqual(before);
  });

  /** The id of the conversation the recorded session's hook events carry (`fixtures/claude-interrupted-turn.json`). */
  const CONVERSATION = "a99099b6-accd-47d0-853b-547820b31e6d";

  /**
   * A stand-in for the person's shell that stays: once it listens for its end and has written its size, it writes `start` and the command it was given into a file named for the pane, and its process id into another, runs until it is ended, and then writes `end`. No `claude` runs.
   * Its files stand in a folder of their own, removed once, after the daemon closed and each shell's process is gone: the close signals a pane's process and does not wait for it (`Daemon#close`), and the shell writes `end` 200 ms after the signal.
   */
  function holdingShell(at: string): { shell: string; launches: (pane: number, count: number) => Promise<string[]>; pid: (pane: number) => number; size: (pane: number) => string } {
    const base = mkdtempSync(join(tmpdir(), "owlery-holding-shell-"));
    cleanups.push(async () => {
      const pids = readdirSync(base)
        .filter((name) => /^pid-\d+\.txt$/u.test(name))
        .map((name) => Number(readFileSync(join(base, name), "utf8")));
      await until(() => (pids.some(alive) ? undefined : true), "the end of every holding shell", { fails: () => `the shells ${pids.filter(alive).join(", ")} of the holding shell's panes still run after the daemon closed` });
      removeFolder(base);
    });
    const shell = join(at, "holding-shell");
    standIn(shell, `log='${base}'/launches-$OWLERY_PANE_ID.txt\nprintf '%s\\n' $$ > '${base}'/pid-$OWLERY_PANE_ID.txt\ntrap 'sleep 0.2; printf "end\\n" >> "$log"; exit 0' HUP TERM\nstty size > '${base}'/size-$OWLERY_PANE_ID.txt\nprintf 'start %s\\n' "$4" >> "$log"\nwhile [ -d '${base}' ]; do sleep 0.05; done`);
    const read = (pane: number): string[] => {
      const file = join(base, `launches-${String(pane)}.txt`);
      return existsSync(file) ? readFileSync(file, "utf8").split("\n").slice(0, -1) : [];
    };
    const launches = (pane: number, count: number): Promise<string[]> => until(() => (read(pane).length < count ? undefined : read(pane)), `${String(count)} lines of pane ${String(pane)}`, { fails: () => `pane ${String(pane)} wrote ${String(read(pane).length)} of ${String(count)} lines: ${read(pane).join(" | ")}` });
    return { shell, launches, pid: (pane) => Number(readFileSync(join(base, `pid-${String(pane)}.txt`), "utf8")), size: (pane) => readFileSync(join(base, `size-${String(pane)}.txt`), "utf8").trim() };
  }

  /** A daemon whose panes are launched as `launching` launches them, with the stand-in for the shell that stays, and a client of it. The command of a pane launched under the folder `unstartable` cannot be made. */
  async function changing(made: { base: string; root: string }, options: Partial<DaemonOptions> = {}, unstartable?: string) {
    const runDir = join(made.base, "run");
    const script = join(made.base, "chain-stand-in.js");
    writeFileSync(script, "process.stdout.write(JSON.stringify(process.argv.slice(2)));\n");
    const bundleDir = join(made.base, "bundle");
    const hold = holdingShell(made.base);
    const settings = writeHookSettings(runDir);
    const chain = writePaneChain(runDir, { node: process.execPath, script, bundleDir });
    const launch = paneCommands({ SHELL: hold.shell }, settings, join(runDir, "hooks.sock"), carriedIn(chain));
    const { daemon: d, url } = await daemon({
      runDir,
      worktreesRoot: made.root,
      roleAdapter: fakeAdapter({ defaultLoginFolder: configOf(made) }),
      commandFor: (kind, id, start) => {
        if (unstartable !== undefined && start.accountDir === unstartable) throw new Error("the pane's settings file could not be written");
        return launch(kind, id, start);
      },
      ...options,
    });
    const c = await client(url);
    await c.message("ready");
    const answer = (requestId: number) => c.until(() => c.messages.find((m): m is Extract<ServerMessage, { type: "done" | "error" }> => (m.type === "done" || m.type === "error") && m.requestId === requestId));
    return { d, c, url, runDir, settings, answer, carried: `--plugin-dir '${bundleDir}' --append-system-prompt-file '${join(runDir, "pane-head.md")}'`, launches: hold.launches, pid: hold.pid, size: hold.size };
  }

  /** A config folder at `folder` whose `projects` is a link to `projects`, the conversations it then keeps. */
  function sharing(folder: string, projects: string): string {
    mkdirSync(folder, { recursive: true });
    symlinkSync(projects, join(folder, "projects"));
    return folder;
  }

  it("changes a running Claude Code pane's account: ends its process and waits for its exit, makes the new account's missing links, and starts the CLI on the pane's conversation under the new folder, with the owl chain's options, the folder that holds the real projects of either account's folder and no --continue, in the same pane, which names the new account, shows nothing of the old process and reads its session log no more; a pane whose events carried no conversation's id starts anew (scenario 8; #533, S1, S8)", async () => {
    const made = repositoryWith(".github/workflows/owlery-inspection.yml");
    const own = configOf(made);
    mkdirSync(join(own, "projects"), { recursive: true });
    writeFileSync(join(own, "CLAUDE.md"), "# mine\n");
    const handed = sharing(join(made.base, "Handed"), join(own, "projects"));
    // The made account's sign-in is a process that ends at once with a login no email names, and the folder handed over holds none.
    const logins: AccountLogins = { ...claudeLogins({ locate: () => Promise.reject(new Error("no CLI runs in a case")), envOf: () => ({}), ownFolder: () => own }), signIn: () => Promise.resolve({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }), status: (at) => Promise.resolve({ signedIn: at !== handed, loginEndsAt: null, name: null }) };
    const { d, c, url, runDir, settings, carried, launches, answer, size } = await changing(made, { roleAdapter: fakeAdapter({ defaultLoginFolder: own, logins }) });
    // The folder handed over takes its id once the agent has answered of it, so the made one is asked for after that answer.
    c.send({ type: "addAccount", requestId: 1, folder: handed });
    await answer(1);
    c.send({ type: "addAccount", requestId: 2, cols: 80, rows: 12 });
    await c.message("accounts", (m) => m.accounts.length === 3);
    const madeFolder = join(runDir, "accounts", "2");
    c.send({ type: "createWorkItem", requestId: 3, repo: made.repo, title: "Moved", kind: "shell", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    const opened = async (requestId: number) => {
      c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId, workItemId: workItem.id, accountId: 1 });
      return (await c.message("started", (m) => m.requestId === requestId)).session;
    };
    const pane = await opened(5);
    // Both folders keep the person's projects behind a link and the worktree holds no `.claude/agent-memory-local`, so each launch names the person's folder as the memory's (`claude-memory.ts#memoryFolderOf`).
    const memory = `CLAUDE_CODE_REMOTE_MEMORY_DIR='${realpathSync(own)}'`;
    const first = `start exec env CLAUDE_CONFIG_DIR='${handed}' ${memory} claude --settings '${settings}' ${carried}`;
    expect(await launches(pane.id, 1)).toEqual([first]);
    // The pane works on a turn of a conversation, and its session log is read.
    const log = sessionLog(cleanups);
    writeFileSync(log, lines(0, SECOND_PROMPT));
    d.agentEvent(pane.id, "UserPromptSubmit", { session_id: CONVERSATION, transcript_path: log });
    await c.message("inbox", (m) => m.sessions.some((listed) => listed.id === pane.id && listed.state === "working"));
    rmSync(join(madeFolder, "CLAUDE.md"));
    expect(size(pane.id)).toBe("24 80");
    c.send({ type: "resize", id: pane.id, cols: 100, rows: 30 });
    const from = c.messages.length;
    c.send({ type: "changeAccount", requestId: 6, id: pane.id, accountId: 2 });
    expect(await answer(6)).toEqual({ type: "done", requestId: 6 });
    expect(await launches(pane.id, 3)).toEqual([first, "end", `start exec env CLAUDE_CONFIG_DIR='${madeFolder}' ${memory} claude --settings '${settings}' ${carried} --resume '${CONVERSATION}'`]);
    expect(readlinkSync(join(madeFolder, "CLAUDE.md"))).toBe(join(own, "CLAUDE.md"));
    // The new process starts at the size the window last gave the pane.
    expect(size(pane.id)).toBe("30 100");
    const inbox = await c.until(() => c.messages.slice(from).find((m): m is Extract<ServerMessage, { type: "inbox" }> => m.type === "inbox" && m.sessions.some((listed) => listed.id === pane.id && listed.accountId === 2)));
    expect(inbox.sessions.find((listed) => listed.id === pane.id)).toEqual({ ...pane, accountId: 2, alive: true, state: null, stateSince: null, stateText: null, stateTool: null, stateQuestions: null });
    // The old process's session log is read no more: the interruption it gains now tells nobody, and the pane never ended for any client.
    appendFileSync(log, lines(SECOND_PROMPT, Infinity));
    // A wait that measures time on purpose: an event read from the old log would have been told within it.
    await pause(400, "an event read from the old log");
    expect(c.messages.slice(from).filter((m) => (m.type === "agent" || m.type === "exit") && m.id === pane.id)).toEqual([]);
    expect((await (await client(url)).message("ready")).sessions.find((listed) => listed.id === pane.id)?.state ?? null).toBeNull();
    // An id that is no conversation's is never put on the command line: that pane starts anew under the new account.
    const fresh = await opened(7);
    await launches(fresh.id, 1);
    d.agentEvent(fresh.id, "UserPromptSubmit", { session_id: "x'; rm -rf ~; '" });
    c.send({ type: "changeAccount", requestId: 8, id: fresh.id, accountId: 2 });
    expect(await answer(8)).toEqual({ type: "done", requestId: 8 });
    expect((await launches(fresh.id, 3))[2]).toBe(`start exec env CLAUDE_CONFIG_DIR='${madeFolder}' ${memory} claude --settings '${settings}' ${carried}`);
  });

  it("tells a Claude Code pane of a work item made from an issue where the issue's record stands again when a change of its account starts it on the pane's conversation (scenario 12, #399, round 2, finding 2)", async () => {
    const made = repositoryWith(".github/workflows/owlery-inspection.yml");
    const projects = join(made.base, "projects");
    mkdirSync(projects);
    const first = sharing(join(made.base, "First"), projects);
    const second = sharing(join(made.base, "Second"), projects);
    const { d, c, settings, carried, launches, answer } = await changing(made, { commitPollMs: 50 });
    c.send({ type: "addAccount", requestId: 1, folder: first });
    c.send({ type: "addAccount", requestId: 2, folder: second });
    await c.message("accounts", (m) => m.accounts.length === 3);
    git(made.repo, "branch", "feat/told-again");
    c.send({ type: "createWorkItem", requestId: 3, repo: made.repo, title: "Told again", branch: "feat/told-again", kind: "shell", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    // The work item's directory names its branch and holds the issue's record as a creation from issue #7 commits it, and the daemon's read of the record names the issue.
    const record = issueRecordText({ number: 7, title: "Start from an issue", url: "https://github.com/owner/project/issues/7", state: "open", labels: [], assignees: [], updatedAt: "", author: "owner", createdAt: "2026-11-20T09:00:00Z", body: "Do it.", comments: [] }, Date.UTC(2026, 10, 29));
    writeFileSync(join(withDirectory(workItem), ISSUE_FILE), record);
    await c.message("inbox", (m) => m.workItems.some((item) => item.id === workItem.id && item.issue?.number === 7));
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 4, workItemId: workItem.id, accountId: 1 });
    const pane = (await c.message("started", (m) => m.requestId === 4)).session;
    const told = `--append-system-prompt ${shellQuote(issueRecordSays(7, `agentory/threads/1-item/${ISSUE_FILE}`))}`;
    const memory = `CLAUDE_CODE_REMOTE_MEMORY_DIR='${realpathSync(made.base)}'`;
    expect(await launches(pane.id, 1)).toEqual([`start exec env CLAUDE_CONFIG_DIR='${first}' ${memory} claude --settings '${settings}' ${carried} ${told}`]);
    d.agentEvent(pane.id, "UserPromptSubmit", { session_id: CONVERSATION });
    c.send({ type: "changeAccount", requestId: 5, id: pane.id, accountId: 2 });
    expect(await answer(5)).toEqual({ type: "done", requestId: 5 });
    // The relaunch builds a start of its own (`daemon-panes.ts#PanesSubject.changeAccount`), and the paragraph stands in it before the conversation it resumes.
    expect((await launches(pane.id, 3))[2]).toBe(`start exec env CLAUDE_CONFIG_DIR='${second}' ${memory} claude --settings '${settings}' ${carried} ${told} --resume '${CONVERSATION}'`);
  });

  it("drops the stage a changed pane's session told and the agents it started at the exit of the process the change ends, though the pane stays, and sends the drop in the lists the change sends (issue #223, A4 of #2050)", async () => {
    const made = repositoryWith(".github/workflows/owlery-inspection.yml");
    const projects = join(made.base, "projects");
    mkdirSync(projects);
    const first = sharing(join(made.base, "First"), projects);
    const second = sharing(join(made.base, "Second"), projects);
    const { d, c, launches, answer } = await changing(made);
    c.send({ type: "addAccount", requestId: 1, folder: first });
    c.send({ type: "addAccount", requestId: 2, folder: second });
    await c.message("accounts", (m) => m.accounts.length === 3);
    c.send({ type: "createWorkItem", requestId: 3, repo: made.repo, title: "Stage moves", kind: "shell", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 4, workItemId: workItem.id, accountId: 1 });
    const pane = (await c.message("started", (m) => m.requestId === 4)).session;
    await launches(pane.id, 1);
    d.stageTold({ is: "stage", folder: workItem.worktree, pane: pane.id, kind: "round", round: 1, model: null });
    const listed = () => c.messages.flatMap((m) => (m.type === "ready" || m.type === "inbox" ? m.workItems : [])).filter((item) => item.id === workItem.id).at(-1);
    await c.until(() => (listed()?.paneStage ? true : undefined));
    d.agentEvent(pane.id, "SubagentStart", { agent_id: "a1", agent_type: "general-purpose" });
    expect(d.stopCounts()).toMatchObject({ agentsWorking: 1 });
    const from = c.messages.length;
    c.send({ type: "changeAccount", requestId: 5, id: pane.id, accountId: 2 });
    expect(await answer(5)).toEqual({ type: "done", requestId: 5 });
    await launches(pane.id, 3);
    // The pane stays, under the new account, and its new process resumes the conversation, so no role of the old one runs: the place reads as the records say.
    const inbox = await c.until(() => c.messages.slice(from).find((m): m is Extract<ServerMessage, { type: "inbox" }> => m.type === "inbox" && m.sessions.some((listed) => listed.id === pane.id && listed.accountId === 2)));
    expect(inbox.sessions.find((listed) => listed.id === pane.id)?.alive).toBe(true);
    expect(inbox.workItems.find((item) => item.id === workItem.id)?.paneStage).toBeNull();
    expect(d.stopCounts()).toMatchObject({ agentsWorking: 0 });
  });

  it("keeps the name and the colour `setPane` gave a pane through a change of its account, and refuses `setPane` of a sign-in pane, which has no tab, setting nothing", async () => {
    const made = repositoryWith(".github/workflows/owlery-inspection.yml");
    const projects = join(made.base, "projects");
    mkdirSync(projects);
    const first = sharing(join(made.base, "First"), projects);
    const second = sharing(join(made.base, "Second"), projects);
    const logins: AccountLogins = { furnish: () => {}, signIn: () => Promise.resolve({ command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }), status: () => Promise.resolve({ signedIn: false, loginEndsAt: null, name: null }), signOut: () => Promise.resolve() };
    const { c, url, launches, answer } = await changing(made, { roleAdapter: fakeAdapter({ defaultLoginFolder: configOf(made), logins }) });
    c.send({ type: "addAccount", requestId: 1, folder: first });
    c.send({ type: "addAccount", requestId: 2, folder: second });
    await c.message("accounts", (m) => m.accounts.length === 3);
    c.send({ type: "createWorkItem", requestId: 3, repo: made.repo, title: "Marked", kind: "shell", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 4, workItemId: workItem.id, accountId: 1 });
    const pane = (await c.message("started", (m) => m.requestId === 4)).session;
    await launches(pane.id, 1);
    c.send({ type: "setPane", requestId: 5, id: pane.id, name: "review", colour: "pink" });
    expect(await answer(5)).toEqual({ type: "done", requestId: 5 });
    c.send({ type: "changeAccount", requestId: 6, id: pane.id, accountId: 2 });
    expect(await answer(6)).toEqual({ type: "done", requestId: 6 });
    await launches(pane.id, 3);
    const changed = await c.message("inbox", (m) => m.sessions.some((listed) => listed.id === pane.id && listed.accountId === 2 && listed.alive));
    expect(changed.sessions.find((listed) => listed.id === pane.id)).toMatchObject({ accountId: 2, name: "review", colour: "pink" });
    // A sign-in pane stands in no work item and has no tab to name.
    c.send({ type: "signIn", requestId: 7, id: 1, cols: 80, rows: 12 });
    const signIn = (await c.message("started", (m) => m.requestId === 7)).session;
    c.send({ type: "setPane", requestId: 8, id: signIn.id, name: "login", colour: "green" });
    expect(await answer(8)).toMatchObject({ type: "error", requestId: 8, message: "A sign-in pane has no tab to name or colour." });
    expect((await (await client(url)).message("ready")).sessions.find((listed) => listed.id === signIn.id)).toMatchObject(NO_MARKS);
  });

  it("refuses with its reason, and ends nothing, a change of a shell, of a sign-in pane, of a working headless session, to an account whose folder keeps other conversations, to the account the pane runs under, to an account it does not keep, of a pane whose process ended, and a second change of a pane while the first waits (scenario 9)", async () => {
    const made = repositoryWith(".github/workflows/owlery-inspection.yml");
    const own = configOf(made);
    mkdirSync(join(own, "projects"), { recursive: true });
    const same = sharing(join(made.base, "Same"), join(own, "projects"));
    const other = join(made.base, "Other");
    mkdirSync(join(other, "projects"), { recursive: true });
    let release = (): void => {};
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    cleanups.push(() => release());
    const logins: AccountLogins = { furnish: () => {}, signIn: () => Promise.resolve({ command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }), status: () => Promise.resolve({ signedIn: false, loginEndsAt: null, name: null }), signOut: () => Promise.resolve() };
    const { d, c, launches, answer, pid } = await changing(made, { roleAdapter: fakeAdapter({ defaultLoginFolder: own, logins, work: () => held }) });
    c.send({ type: "addAccount", requestId: 1, folder: same });
    c.send({ type: "addAccount", requestId: 2, folder: other });
    await c.message("accounts", (m) => m.accounts.length === 3);
    c.send({ type: "createWorkItem", requestId: 3, repo: made.repo, title: "Refused", kind: "shell", cols: 80, rows: 24 });
    const { workItem, session: shell } = await c.message("workItemCreated");
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 4, workItemId: workItem.id, accountId: 1 });
    const pane = (await c.message("started", (m) => m.requestId === 4)).session;
    await launches(pane.id, 1);
    const headless = await d.startRoleSession(workItem.id, "Hold", PROOFER);
    c.send({ type: "signIn", requestId: 6, id: 1, cols: 80, rows: 12 });
    const signIn = (await c.message("started", (m) => m.requestId === 6)).session;
    const refused = async (requestId: number, change: { id: number; accountId: number; headless?: true }) => {
      c.send({ type: "changeAccount", requestId, ...change });
      return ((await answer(requestId)) as { message?: string }).message;
    };
    expect(await refused(10, { id: shell.id, accountId: 1 })).toBe("A shell keeps the environment it started with, so its account is not changed. Open a new pane under the other account.");
    expect(await refused(11, { id: signIn.id, accountId: 2 })).toBe("A sign-in pane runs under the account it signs in.");
    expect(await refused(12, { id: headless.id, headless: true, accountId: 2 })).toBe("A headless session keeps the account it started under.");
    expect(await refused(13, { id: pane.id, accountId: 2 })).toBe(`"Same" and "Other" do not keep the same conversations, so the pane's conversation would not be found under "Other".`);
    expect(await refused(14, { id: pane.id, accountId: 1 })).toBe(`The pane runs under "Same" already.`);
    expect(await refused(15, { id: pane.id, accountId: 9 })).toBe("Owlery keeps no such account.");
    expect(await refused(16, { id: 99, accountId: 0 })).toBe("No pane 99 is open.");
    // Two folders that keep no conversations at all keep none in common either.
    for (const [requestId, name] of [[20, "Bare"], [21, "Bare too"]] as const) {
      mkdirSync(join(made.base, name));
      c.send({ type: "addAccount", requestId, folder: join(made.base, name) });
      await answer(requestId);
    }
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 22, workItemId: workItem.id, accountId: 3 });
    const bare = (await c.message("started", (m) => m.requestId === 22)).session;
    await launches(bare.id, 1);
    expect(await refused(23, { id: bare.id, accountId: 4 })).toBe(`"Bare" and "Bare too" do not keep the same conversations, so the pane's conversation would not be found under "Bare too".`);
    // Nothing was ended: the pane's process runs, the session works, and the shell and the sign-in pane stand.
    expect(await launches(pane.id, 1)).toHaveLength(1);
    const listed = await c.until(() => c.messages.findLast((m): m is Extract<ServerMessage, { type: "inbox" }> => m.type === "inbox"));
    expect([shell.id, signIn.id, pane.id].map((id) => listed.sessions.find((each) => each.id === id)?.alive)).toEqual([true, true, true]);
    expect(c.messages.findLast((m): m is Extract<ServerMessage, { type: "headless" }> => m.type === "headless" && m.headless.id === headless.id)?.headless.state ?? headless.state).toBe("working");
    // A pane closed while its process ends is not started again.
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 24, workItemId: workItem.id, accountId: 1 });
    const closed = (await c.message("started", (m) => m.requestId === 24)).session;
    await launches(closed.id, 1);
    c.send({ type: "changeAccount", requestId: 25, id: closed.id, accountId: 0 });
    c.send({ type: "close", id: closed.id });
    expect(await answer(25)).toEqual({ type: "error", requestId: 25, message: "The pane was closed before its account changed." });
    // A wait that measures time on purpose: a closed pane started again would have launched within it.
    await pause(300, "a launch of the closed pane");
    expect(await launches(closed.id, 2)).toEqual([expect.stringMatching(/^start /), "end"]);
    // Two changes of one pane sent together: the second is refused, and one process at a time runs the pane.
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 26, workItemId: workItem.id, accountId: 1 });
    const twice = (await c.message("started", (m) => m.requestId === 26)).session;
    await launches(twice.id, 1);
    c.send({ type: "changeAccount", requestId: 27, id: twice.id, accountId: 0 });
    c.send({ type: "changeAccount", requestId: 28, id: twice.id, accountId: 0 });
    expect(await answer(28)).toEqual({ type: "error", requestId: 28, message: "The pane's account is being changed already." });
    expect(await answer(27)).toEqual({ type: "done", requestId: 27 });
    // A wait that measures time on purpose: a third launch, from the refused change, would have come within it.
    await pause(300, "a third launch, from the refused change");
    expect((await launches(twice.id, 3)).filter((line) => line.startsWith("start "))).toHaveLength(2);
    // A pane whose process ended has nothing to move.
    process.kill(pid(pane.id), "SIGTERM");
    await c.message("exit", (m) => m.id === pane.id);
    expect(await refused(17, { id: pane.id, accountId: 0 })).toBe("The pane's process has ended, so it has nothing to move to another account.");
    release();
  });

  it("drops on a changed pane what the old process's events left, an interruption and a log that went unread, so the new process's events alone set its state and its log is said again where it is not read; and leaves a pane whose new process cannot start ended, saying why (scenario 8)", async () => {
    const said = logged();
    const made = repositoryWith(".github/workflows/owlery-inspection.yml");
    const own = configOf(made);
    mkdirSync(join(own, "projects"), { recursive: true });
    const same = sharing(join(made.base, "Same"), join(own, "projects"));
    const broken = sharing(join(made.base, "Broken"), join(own, "projects"));
    const { d, c, launches, answer } = await changing(made, { sessionLogWaitMs: 100 }, broken);
    c.send({ type: "addAccount", requestId: 1, folder: same });
    c.send({ type: "addAccount", requestId: 2, folder: broken });
    await c.message("accounts", (m) => m.accounts.length === 3);
    c.send({ type: "createWorkItem", requestId: 3, repo: made.repo, title: "Left behind", kind: "shell", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 4, workItemId: workItem.id, accountId: 1 });
    const pane = (await c.message("started", (m) => m.requestId === 4)).session;
    await launches(pane.id, 1);
    const unread = (path: string) => said.filter((line) => line.startsWith(`the session log of pane ${String(pane.id)} is not read`) && line.includes(path));
    // A log the old process named is never read, and its turn ends interrupted.
    const missing = sessionLog(cleanups);
    d.agentEvent(pane.id, "UserPromptSubmit", { transcript_path: missing });
    await c.until(() => (unread(missing).length === 1 ? true : undefined));
    await interruptToolCall(d, pane.id, sessionLog(cleanups));
    await c.message("inbox", (m) => m.sessions.some((listed) => listed.id === pane.id && listed.state === "waiting"));
    c.send({ type: "changeAccount", requestId: 5, id: pane.id, accountId: 0 });
    expect(await answer(5)).toEqual({ type: "done", requestId: 5 });
    // The new process's tool end leaves it working, as no interruption of its own began its state.
    const changed = c.messages.length;
    d.agentEvent(pane.id, "PostToolUse", { tool_name: "Bash" });
    const after = await c.until(() => c.messages.slice(changed).find((m): m is Extract<ServerMessage, { type: "inbox" }> => m.type === "inbox" && (m.sessions.find((listed) => listed.id === pane.id)?.state ?? null) !== null));
    expect(after.sessions.find((listed) => listed.id === pane.id)?.state).toBe("working");
    const again = sessionLog(cleanups);
    d.agentEvent(pane.id, "UserPromptSubmit", { transcript_path: again });
    await c.until(() => (unread(again).length === 1 ? true : undefined));
    // Under a folder whose launch cannot start, the pane stays, ended, and says why.
    const from = c.messages.length;
    c.send({ type: "changeAccount", requestId: 6, id: pane.id, accountId: 2 });
    expect(await answer(6)).toEqual({ type: "error", requestId: 6, message: "the pane's settings file could not be written" });
    const ended = await c.until(() => c.messages.slice(from).find((m): m is Extract<ServerMessage, { type: "inbox" }> => m.type === "inbox" && m.sessions.some((listed) => listed.id === pane.id && !listed.alive)));
    expect(ended.sessions.find((listed) => listed.id === pane.id)?.accountId).toBe(2);
    expect(c.messages.slice(from).some((m) => m.type === "output" && m.id === pane.id && m.data.includes(`[the pane could not start under "Broken": the pane's settings file could not be written]`))).toBe(true);
  });

  it("starts no process for a change whose account was removed, whose work item was archived or whose daemon closed while the old process ended: the pane ends as its process did, and one whose account went says why (scenario 9)", async () => {
    const made = repositoryWith(".github/workflows/owlery-inspection.yml");
    const own = configOf(made);
    mkdirSync(join(own, "projects"), { recursive: true });
    const same = sharing(join(made.base, "Same"), join(own, "projects"));
    const gone = sharing(join(made.base, "Gone"), join(own, "projects"));
    const { d, c, launches, answer } = await changing(made, { roleAdapter: fakeAdapter({ defaultLoginFolder: own }) });
    c.send({ type: "addAccount", requestId: 1, folder: same });
    c.send({ type: "addAccount", requestId: 2, folder: gone });
    await c.message("accounts", (m) => m.accounts.length === 3);
    const item = async (requestId: number, title: string) => {
      c.send({ type: "createWorkItem", requestId, repo: made.repo, title, kind: "shell", cols: 80, rows: 24 });
      return c.message("workItemCreated", (m) => m.workItem.title === title);
    };
    const opened = async (requestId: number, workItemId: number) => {
      c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId, workItemId, accountId: 1 });
      const pane = (await c.message("started", (m) => m.requestId === requestId)).session;
      await launches(pane.id, 1);
      return pane;
    };
    const ended = [expect.stringMatching(/^start /), "end"];
    // The account the pane changes to is removed while the old process ends: the pane stays ended under its own account and says why.
    const { workItem: kept } = await item(3, "Kept");
    const lost = await opened(4, kept.id);
    const from = c.messages.length;
    c.send({ type: "changeAccount", requestId: 5, id: lost.id, accountId: 2 });
    c.send({ type: "removeAccount", requestId: 6, id: 2 });
    expect(await answer(6)).toEqual({ type: "done", requestId: 6 });
    expect(await answer(5)).toEqual({ type: "error", requestId: 5, message: "Owlery keeps no such account." });
    const listed = await c.until(() => c.messages.slice(from).find((m): m is Extract<ServerMessage, { type: "inbox" }> => m.type === "inbox" && m.sessions.some((each) => each.id === lost.id && !each.alive)));
    expect(listed.sessions.find((each) => each.id === lost.id)?.accountId).toBe(1);
    expect(c.messages.slice(from).some((m) => m.type === "output" && m.id === lost.id && m.data.includes("[the pane could not start: Owlery keeps no such account]"))).toBe(true);
    // The work item is archived while the old process ends.
    const { workItem: archived, session: shell } = await item(7, "Archived");
    const pane = await opened(8, archived.id);
    c.send({ type: "changeAccount", requestId: 9, id: pane.id, accountId: 0 });
    c.send({ type: "archiveWorkItem", requestId: 10, id: archived.id, running: { panes: [shell.id, pane.id], headless: [] } });
    expect(await answer(9)).toEqual({ type: "error", requestId: 9, message: "The pane was closed before its account changed." });
    expect(await answer(10)).toEqual({ type: "done", requestId: 10 });
    await c.message("exit", (m) => m.id === pane.id);
    // The daemon closes while the old process ends.
    const last = await opened(11, kept.id);
    c.send({ type: "changeAccount", requestId: 12, id: last.id, accountId: 0 });
    // The daemon has begun to end the old process once it answered what the same client sent after the change.
    await settled(c);
    await d.close();
    // A wait that measures time on purpose: a launch after the close would have come within it.
    await pause(400, "a launch after the close");
    expect([await launches(lost.id, 2), await launches(pane.id, 2), await launches(last.id, 2)]).toEqual([ended, ended, ended]);
  });

  it("refuses a change whose pane's process has not ended within the wait, and the pane then ends when its process exits, as any end of it does (scenario 9)", async () => {
    const made = repositoryWith(".github/workflows/owlery-inspection.yml");
    const own = configOf(made);
    mkdirSync(join(own, "projects"), { recursive: true });
    const same = sharing(join(made.base, "Same"), join(own, "projects"));
    const { c, launches, answer } = await changing(made, { roleAdapter: fakeAdapter({ defaultLoginFolder: own }), endWaitMs: 50 });
    c.send({ type: "addAccount", requestId: 1, folder: same });
    await c.message("accounts", (m) => m.accounts.length === 2);
    c.send({ type: "createWorkItem", requestId: 2, repo: made.repo, title: "Slow", kind: "shell", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 3, workItemId: workItem.id, accountId: 1 });
    const pane = (await c.message("started", (m) => m.requestId === 3)).session;
    await launches(pane.id, 1);
    // The stand-in takes 200 ms to answer its hangup, four times the wait.
    c.send({ type: "changeAccount", requestId: 4, id: pane.id, accountId: 0 });
    expect(await answer(4)).toEqual({ type: "error", requestId: 4, message: "The pane's process did not end in time, so its account was not changed. The pane ends once its process exits." });
    await c.message("exit", (m) => m.id === pane.id);
    // A wait that measures time on purpose: a launch of the new account after the exit would have come within it.
    await pause(300, "a launch of the new account after the exit");
    expect(await launches(pane.id, 2)).toEqual([expect.stringMatching(/^start /), "end"]);
    // The stand-in catches the hangup the change sent, so its line says that the code came after it.
    c.send({ type: "attach", id: pane.id });
    expect((await c.message("replay", (m) => m.id === pane.id)).data).toMatch(/\r\n\[process exited with code 0 after Owlery ended it\]\r\n$/u);
  });
});
