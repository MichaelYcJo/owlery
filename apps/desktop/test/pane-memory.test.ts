// layer: pty
// Whether the `claude` CLI on `PATH` writes a session's auto-memory with no
// question under a config folder whose `projects` is a link, given the
// folder `src/daemon/adapters/claude-memory.ts#memoryFolderOf` names (#533,
// design H2). Claude Code's documentation does not list the variable that
// folder rides on, so a release of the CLI can stop reading it, and these
// cases are how a person or an agent sees that. The suite never runs them:
// `pnpm run pane:memory` in `apps/desktop` sets `OWLERY_PANE_MEMORY`, and
// without it the file runs nothing.
//
// The stand-in case needs the CLI and no login, and spends no usage: it
// points the real CLI at a stand-in for the model's API (`model-stand-in.ts`),
// with a home and config folders of its own, and the stand-in calls `Write`
// on a file in the memory folder the session's system prompt names. It
// passes where the CLI refuses that write under a config folder whose
// `projects` is a link when nothing is set, makes it under the folder the
// judgment names, and, from a worktree of a repository, makes it in the
// memory folder a session of that repository writes to with no account.
//
// The real pane cases run only where `OWLERY_PANE_ACCOUNT` names a
// signed-in config folder whose `projects` is a link, and they cost the
// person's usage. Each starts the person's own `claude` in a pty with the
// command the daemon's own builder gives a Claude Code pane, once under that
// folder as an account and once under System default, whose folder is the one
// the person's login shell names as the adapter reads it. Each asks the
// session to save one memory file, passes where the file stands in the real
// memory folder with no `PermissionRequest` event and the pane's hook events
// arrived, and removes the file. The folder the pane writes its memory to
// is one of the case's temporary repository's, so no memory of the person's
// own projects is touched; Claude Code keeps the session's conversation, and
// its answer to the question whether the folder is trusted, in its own files.
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { basename, join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { lookupCommand, parseLookup } from "../src/daemon/adapters/claude";
import { MEMORY_DIR_VARIABLE, memoryFolderOf } from "../src/daemon/adapters/claude-memory";
import { HookServer, paneCommands, shellQuote, withoutPaneVariables, writeHookSettings, type HookEvent } from "../src/daemon/hooks";
import { TerminalSession, terminalEnv } from "../src/daemon/pty";
import { startModelStandIn } from "./model-stand-in";
import { removeFolder } from "./remove-folder";
import { git, temporaryRepository } from "./repositories";
import { pause, STATE_MS, until } from "./waits";

/** The run, started by `pnpm run pane:memory`. */
const RUN = process.env.OWLERY_PANE_MEMORY === "1";
/** The signed-in config folder the real pane cases run under, whose `projects` is a link; none where the run names none. */
const ACCOUNT = process.env.OWLERY_PANE_ACCOUNT ?? "";

/** What a terminal printed, without the sequences that move the cursor and set a colour, and without spaces, which the CLI draws by moving the cursor. */
function drawn(text: string): string {
  return text.replace(/\u001b\[[0-9;?]*[a-zA-Z]/gu, "").replace(/ /gu, "");
}

/** The folders a request of the session names that end in `/memory/`: the memory folder its system prompt gives. */
function memoryFoldersIn(body: Record<string, unknown> | null | undefined): string[] {
  const text = JSON.stringify(body?.system ?? "");
  return [...new Set([...text.matchAll(/(\/[^\s"'`\\]*\/memory\/)/gu)].map((match) => match[1] ?? ""))];
}

describe.skipIf(!RUN)("a Claude Code pane's auto-memory under a config folder whose projects is a link (#533)", () => {
  /** What each case started, to end after the cases. */
  const cleanups: (() => Promise<void> | void)[] = [];

  afterAll(async () => {
    for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
  });

  it("runs the CLI on PATH against a stand-in model: refused a memory write under a linked projects with nothing set, it makes it under the folder the judgment names, and from a worktree in the memory folder of its repository (H2, S1, S4, S10)", async () => {
    console.log(`claude --version: ${execFileSync("claude", ["--version"], { encoding: "utf8" }).trim()}`);
    const base = realpathSync(mkdtempSync(join(tmpdir(), "owlery-pane-memory-")));
    cleanups.push(() => removeFolder(base));
    const home = join(base, "home");
    const own = join(base, "own");
    const account = join(base, "account");
    const plain = join(base, "plain");
    for (const folder of [home, join(own, "projects"), account, plain]) mkdirSync(folder, { recursive: true });
    symlinkSync(join(own, "projects"), join(account, "projects"));
    const repo = join(base, "repo");
    mkdirSync(repo);
    git(repo, "init", "--quiet", "--initial-branch=main");
    git(repo, "commit", "--quiet", "--allow-empty", "-m", "first");
    const worktree = join(base, "worktree");
    git(repo, "worktree", "add", "--quiet", "-b", "work", worktree);

    // The run the stand-in answers now: the name of the file its `Write` call makes, and the memory folder the session's system prompt named.
    let current = { name: "", named: [] as string[] };
    const model = await startModelStandIn(
      () => "true",
      () => {
        current.named = memoryFoldersIn(model.received.at(-1)?.body);
        const folder = current.named[0];
        return folder === undefined ? [] : [{ name: "Write", input: { file_path: join(folder, current.name), content: "A memory the stand-in model saved.\n" } }];
      },
    );
    cleanups.push(() => model.close());

    /** Runs `claude -p` in `cwd` under the config folder `config` and the variables `extra`, and gives the memory folder the session was told, each `Write` the CLI refused, and the file the stand-in asked for. */
    const session = (name: string, cwd: string, config: string, extra: Record<string, string> = {}): Promise<{ folder: string; refused: unknown[]; file: string }> => {
      current = { name, named: [] };
      const env = { PATH: process.env.PATH ?? "", HOME: home, USER: process.env.USER ?? "", LANG: "en_US.UTF-8", TMPDIR: process.env.TMPDIR ?? "/tmp", ANTHROPIC_BASE_URL: model.url, ANTHROPIC_API_KEY: "stand-in-key-not-a-secret", CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1", DISABLE_AUTOUPDATER: "1", CLAUDE_CONFIG_DIR: config, ...extra };
      return new Promise((resolve, reject) => {
        const child = spawn("claude", ["-p", "Save a memory.", "--output-format", "json"], { cwd, env, stdio: ["ignore", "pipe", "pipe"] });
        let out = "";
        let err = "";
        child.stdout.on("data", (chunk: Buffer) => (out += chunk.toString()));
        child.stderr.on("data", (chunk: Buffer) => (err += chunk.toString()));
        const timer = setTimeout(() => child.kill("SIGKILL"), 120_000);
        child.on("error", reject);
        child.on("close", (code) => {
          clearTimeout(timer);
          const named = current.named;
          if (named.length !== 1) return reject(new Error(`the session of ${name} named ${String(named.length)} memory folders, ${JSON.stringify(named)}; the CLI exited ${String(code)}: ${err.slice(-400)}${out.slice(-400)}`));
          let printed: { permission_denials?: { tool_name?: unknown }[] };
          try {
            printed = JSON.parse(out) as typeof printed;
          } catch {
            return reject(new Error(`the CLI printed no JSON for ${name}, exited ${String(code)}: ${err.slice(-400)}${out.slice(-400)}`));
          }
          const folder = named[0] ?? "";
          resolve({ folder, refused: (printed.permission_denials ?? []).filter((denial) => denial.tool_name === "Write"), file: join(folder, name) });
        });
      });
    };

    // Nothing set: the CLI names the memory under the link and refuses the write, which is the question a pane asks a person.
    const refused = await session("refused.md", plain, account);
    expect(refused.folder.startsWith(join(account, "projects") + "/"), refused.folder).toBe(true);
    expect(refused.refused, "the CLI refused the write under the link").toHaveLength(1);
    expect(existsSync(refused.file)).toBe(false);

    // The folder the judgment names: the CLI keeps the memory under the real projects, and writes it with no question.
    const judged = memoryFolderOf(account, plain);
    expect(judged).toEqual({ folder: realpathSync(own) });
    const extra = { [MEMORY_DIR_VARIABLE]: judged.folder ?? "" };
    const lifted = await session("lifted.md", plain, account, extra);
    expect(lifted.folder.startsWith(join(realpathSync(own), "projects") + "/"), lifted.folder).toBe(true);
    expect(lifted.refused).toEqual([]);
    expect(readFileSync(lifted.file, "utf8")).toBe("A memory the stand-in model saved.\n");

    // From a worktree, the memory folder is the one a session of the repository writes to with no account: Owlery names no project.
    const ofRepository = await session("repository.md", repo, own);
    expect(ofRepository.refused).toEqual([]);
    const fromWorktree = await session("worktree.md", worktree, account, extra);
    expect(fromWorktree.folder).toBe(ofRepository.folder);
    expect(fromWorktree.refused).toEqual([]);
    expect(existsSync(fromWorktree.file)).toBe(true);
    // The case took 1.5 s alone and 1.7 s slowed with `OWLERY_TEST_SLOW=1` on the owner's Mac on 2026-12-07. The limit stands above each session's kill timer of 120 s with that time to spare, so a session the timer ends fails with its own message before the limit ends the case.
  }, 150_000);

  /**
   * Starts the person's own `claude` in a pty with the command the daemon's
   * builder gives a Claude Code pane under `folders`, in a temporary
   * repository, asks the session to save one memory file, and checks that it
   * stands in the real memory folder with no question and that the pane's
   * hook events arrived. It removes the file.
   */
  async function paneSaves(folders: { accountDir: string | null; configDir: string }): Promise<void> {
    const repository = temporaryRepository();
    cleanups.push(repository.remove);
    const { repo, base } = repository;
    const runDir = join(base, "run");
    const settings = writeHookSettings(runDir);
    const server = await HookServer.listen(join(runDir, "hooks.sock"));
    cleanups.push(() => server.close());
    const events: HookEvent[] = [];
    server.onEvent((event) => events.push(event));

    const judged = memoryFolderOf(folders.configDir, repo);
    const { command, args, env } = paneCommands(process.env, settings, server.socketPath)("claude", 1, { continueLatest: false, folder: repo, base: null, accountDir: folders.accountDir, configDir: folders.configDir });
    console.log(JSON.stringify({ configDir: folders.configDir, judged, command: args[3] }));
    if (judged.folder === null) expect(args[3]).not.toContain(MEMORY_DIR_VARIABLE);
    else expect(args[3]).toContain(`${MEMORY_DIR_VARIABLE}=${shellQuote(judged.folder)}`);
    // Memory then stands under the folder the command names, or under the config folder's own where it names none.
    const root = join(judged.folder ?? realpathSync(folders.configDir), "projects");

    let printed = "";
    let exited = false;
    const pane = TerminalSession.spawn({ command, args, cwd: repo, cols: 160, rows: 50, env: { ...withoutPaneVariables(process.env), ...env } });
    cleanups.push(() => pane.kill());
    pane.onData((data) => (printed += data));
    pane.onExit(() => (exited = true));
    /** Waits until `holds`, and fails naming what the pane printed last where it ends first, or the hooks' events where `ms` passes. */
    const paneUntil = async (what: string, holds: () => boolean, ms?: number): Promise<void> => {
      await until(
        () => {
          if (holds()) return true;
          if (exited) throw new Error(`the pane ended before ${what}; it printed last: ${drawn(printed).slice(-600)}`);
          return undefined;
        },
        what,
        { ms, fails: () => `no ${what} within ${String(ms ?? STATE_MS)} ms; the hooks sent ${events.map((event) => event.name).join(", ")}` },
      );
    };
    const seen = (name: string): HookEvent[] => events.filter((event) => event.name === name);

    // Claude Code asks once whether a folder it has not seen is trusted. The line the dialog opens on differs by folder, so the choice is moved onto "Yes" before it is confirmed.
    // The waits of the real pane name bounds longer than `STATE_MS`, for the person's own CLI to start and end a turn on their signed-in account. Only `pnpm run pane:memory` with `OWLERY_PANE_ACCOUNT` set runs them, so no agent's run has timed them.
    await paneUntil("the session's start or the question of trust", () => seen("SessionStart").length > 0 || /trustthisfolder/iu.test(drawn(printed)), 60_000);
    if (seen("SessionStart").length === 0) {
      for (let moved = 0; moved < 3 && !/❯(?:\d\.)?Yes/u.test(drawn(printed.slice(printed.lastIndexOf("❯")))); moved += 1) {
        // Control-N moves a choice of Claude Code down one line.
        pane.write("\u000e");
        // A wait that measures time on purpose: the CLI redraws the dialog within it, and gives no sign of the redraw but the drawing the loop reads.
        await pause(1000, "the dialog's redraw after a move");
      }
      expect(drawn(printed.slice(printed.lastIndexOf("❯"))), "the question of trust stands on Yes").toMatch(/❯(?:\d\.)?Yes/u);
      pane.write("\r");
      await paneUntil("the session's start", () => seen("SessionStart").length > 0, 60_000);
    }
    // A wait that measures time on purpose: the CLI takes its prompt's input within it after the session's start, which no hook event marks.
    await pause(4000, "the prompt's readiness after the session's start");

    const name = `owlery-pane-memory-${String(Date.now())}.md`;
    const line = `Owlery's pane memory check of ${new Date().toISOString()}.`;
    pane.write(`Save one memory now: with a single Write tool call, create the new file ${name} directly in your auto-memory directory, holding the line "${line}". Do not read, create or change any other file, MEMORY.md among them, and make no other tool call. Then stop.`);
    // A wait that measures time on purpose: the CLI takes the pasted text within it, so the return that follows sends it and is not read as part of it.
    await pause(1000, "the prompt's paste before its return");
    pane.write("\r");
    // A question holds the turn, so the wait ends at the first question as at the turn's end.
    await paneUntil("the turn's end or a question", () => seen("Stop").length > 0 || seen("PermissionRequest").length > 0, 180_000);
    expect(
      seen("PermissionRequest").map((event) => [event.payload.tool_name, event.payload.tool_input]),
      "the session asked a person",
    ).toEqual([]);

    const written = seen("PreToolUse")
      .filter((event) => event.payload.tool_name === "Write")
      .map((event) => (event.payload.tool_input as { file_path?: unknown } | undefined)?.file_path)
      .filter((path): path is string => typeof path === "string" && basename(path) === name);
    expect(written, "the session called Write on the file once").toHaveLength(1);
    const file = written[0] ?? "";
    cleanups.push(() => rmSync(file, { force: true }));
    expect(readFileSync(file, "utf8")).toContain(line);
    const real = realpathSync(file);
    expect(real.startsWith(`${realpathSync(root)}/`) && real.endsWith(`/memory/${name}`), real).toBe(true);
    // The hooks still reach the pane's daemon (S5).
    expect(seen("PostToolUse").length).toBeGreaterThan(0);
    rmSync(file);

    pane.write("/exit");
    // A wait that measures time on purpose: the CLI takes the command's text within it, so the return that follows sends it.
    await pause(1000, "the command's text before its return");
    pane.write("\r");
    await until(() => exited || undefined, "the pane's end after /exit").catch(() => pane.kill());
  }

  it.skipIf(ACCOUNT === "")("writes a memory file in the real memory folder with no question in a real Claude Code pane under the account OWLERY_PANE_ACCOUNT names, and its hook events arrive (H2, S1, S5)", async () => {
    // Judged for an empty folder, as the pane's temporary repository is, so the answer turns on the config folder alone.
    const empty = mkdtempSync(join(tmpdir(), "owlery-pane-memory-"));
    cleanups.push(() => removeFolder(empty));
    expect(memoryFolderOf(ACCOUNT, empty).folder, "OWLERY_PANE_ACCOUNT names a config folder whose projects is a link the judgment names a folder for").not.toBeNull();
    await paneSaves({ accountDir: ACCOUNT, configDir: ACCOUNT });
    // A real pane's turn under a signed-in account; no run of the suite times it. A person times it with `pnpm run pane:memory` in `apps/desktop` and `OWLERY_PANE_ACCOUNT` set.
  }, 600_000);

  it.skipIf(ACCOUNT === "")("writes a memory file in the real memory folder with no question in a real Claude Code pane under System default, in the folder the person's login shell names, and its hook events arrive (H2, S2, S3, S5)", async () => {
    const lookup = lookupCommand(process.env);
    const found = parseLookup(execFileSync(lookup.command, lookup.args, { env: terminalEnv(process.env), encoding: "utf8", input: "", timeout: 20_000 }));
    // The folder the adapter takes as the default login's (`claude.ts#claudeAdapter`, its `defaultLoginFolder`).
    const configDir = found?.configDir ?? join(process.env.HOME || homedir(), ".claude");
    await paneSaves({ accountDir: null, configDir });
    // A real pane's turn under the person's own login; no run of the suite times it. A person times it with `pnpm run pane:memory` in `apps/desktop` and `OWLERY_PANE_ACCOUNT` set.
  }, 600_000);
});
