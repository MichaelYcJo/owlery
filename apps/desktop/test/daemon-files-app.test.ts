// layer: app
// The built daemon run from a copy of a stand-in app folder's files
// (`src/main/daemon-files.ts`), while that folder is removed, and then while a
// folder of another build stands at its path, as an update or a person
// replaces a packaged app's folder under a working daemon. The stand-in app
// folder holds the built `dist/` files a copy takes and the modules of the
// app's own `node_modules` the build leaves out, in a package's layout. The
// suite's Electron, which the daemon runs on, stands outside that folder, so
// the case does not hold the part of the app's binary. The pane's process,
// the login shell and the CLI are stand-ins, so no shell of the person's and
// no agent starts, and the case signals only the daemon it started, by the id
// its start gave. A last case reads the hash the build wrote into the built
// daemon's script. The copy's own decisions stand in `daemon-files.test.ts`.
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import WebSocket from "ws";
import { copyHash, DIST_MEMBERS, wholeCopy } from "../src/main/daemon-files";
import { couldHaveWritten } from "../src/main/held-daemon";
import type { ServerMessage } from "../src/shared/protocol";
import { MARKER } from "../src/shared/protocol-repository";
import { alive, untilGone } from "./built-app";
import { parkedOnAQuestion } from "./chain-roles";
import { ANSWERS_A_LOOK, SHELL_SIGNATURE } from "./claude-look-cases";
import { git, temporaryRepository } from "./repositories";
import { runAppDist } from "./run-app";
import { standIn } from "./stand-ins";
import { until } from "./waits";

const APP_DIR = join(__dirname, "..");

/** Writes `text` at `path` under `base`, making the folders above it. */
function put(base: string, path: string, text: string): void {
  mkdirSync(dirname(join(base, path)), { recursive: true });
  writeFileSync(join(base, path), text);
}

/** What the run folder's `daemon.json` holds. */
function discovery(runDir: string): { port: number; token: string; pid: number; build?: string; script?: string } {
  return JSON.parse(readFileSync(join(runDir, "daemon.json"), "utf8")) as { port: number; token: string; pid: number; build?: string; script?: string };
}

describe("a daemon started from a copy of its build's files, once the app's folder is replaced", () => {
  const cleanups: (() => Promise<void> | void)[] = [];
  let made: ReturnType<typeof temporaryRepository>;
  /** The stand-in app folder, which the case removes and then replaces. */
  let app: string;
  let runDir: string;
  /** The copy's folder under the run folder's `builds/`. */
  let copy: string;
  /** The work items parked on one question, the first answered once the app's folder is removed and the second once it is replaced. */
  let parked: { id: number; questionId: number }[];
  let messages: ServerMessage[];
  let send: (sent: object) => void;

  /** Waits for the first message of the daemon's of type `type` that `where` holds. */
  const message = <K extends ServerMessage["type"]>(type: K, where: (m: Extract<ServerMessage, { type: K }>) => boolean = () => true): Promise<Extract<ServerMessage, { type: K }>> =>
    until(() => messages.find((m): m is Extract<ServerMessage, { type: K }> => m.type === type && where(m as Extract<ServerMessage, { type: K }>)), `a message \`${type}\``, { fails: () => `no ${type}; got ${JSON.stringify(messages.map((m) => m.type))}` });

  beforeAll(async () => {
    made = temporaryRepository();
    cleanups.push(made.remove);
    // A repository on the Owl Chain, with a place for work records, and the branches the two Claude Code panes check out.
    for (const [path, text] of [
      [".github/workflows/owlery-inspection.yml", "name: inspection\n"],
      ["agentory/README.md", `${MARKER}\n`],
      ["agentory/config.json", '{ "Mode": "shared", "Broad gate": "true" }\n'],
    ] as const) {
      put(made.repo, path, text);
    }
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", "chore: the check and the records place");
    git(made.repo, "branch", "--quiet", "removed");
    git(made.repo, "branch", "--quiet", "replaced");
    const at = Date.now() - 60_000;
    const first = await parkedOnAQuestion({ repo: made.repo, root: made.root, id: 1, title: "Answered once removed", workItem: "1795396360-answered-once-removed", asks: "Which base does the work merge into?", at });
    const second = await parkedOnAQuestion({ repo: made.repo, root: made.root, id: 2, title: "Answered once replaced", workItem: "1795396361-answered-once-replaced", asks: "Which base does the work merge into?", at });
    parked = [first, second].map(({ stored, questionId }) => ({ id: stored.id, questionId }));
    // The user settings of the config folder the login shell names, under the daemon's home, hold no JSON, so a Claude Code pane takes the hook settings alone whether or not the adapter's lookup has answered when the pane launches (`claude-status-line.ts#personsStatusLine`).
    put(made.base, ".claude/settings.json", "the person's settings, which are no JSON\n");

    // Stands for the CLI: it answers the daemon's read of its version, and at a session's start appends the session's arguments and a line that ends them, then prints a session's first line and its result.
    const cli = standIn(
      join(made.base, "cli"),
      [
        `if [ "$*" = "--version" ]; then echo '2.1.330 (Claude Code)'; exit 0; fi`,
        ANSWERS_A_LOOK,
        `{ for a in "$@"; do printf '%s\\n' "$a"; done; printf -- '--end--\\n'; } >> '${made.base}/args'`,
        `echo '{"type":"system","subtype":"init","claude_code_version":"2.1.330","agents":["claude","owlery:proofer"]}'`,
        `echo '{"type":"result","is_error":false,"result":"read","total_cost_usd":0}'`,
        "cat > /dev/null",
      ].join("\n"),
    );
    // Stands for the login shell and for a Claude Code pane's shell. As a pane's shell it runs no `claude`: it notes the pane's command and the chain command's answer to the step owed in a file named by the pane's id, and prints a line to its terminal. Otherwise it names the CLI.
    const shell = standIn(
      join(made.base, "shell"),
      [
        `if [ "$3" = -c ] && [ "\${4#exec claude }" != "$4" ]; then`,
        `  out='${made.base}/pane-'"$OWLERY_PANE_ID"`,
        `  { printf '%s\\n' "$4"; "$OWLERY_CHAIN" owed; printf 'exit=%s\\n' "$?"; } > "$out.partial" 2>&1; mv "$out.partial" "$out"`,
        `  printf 'the pane %s printed its line\\n' "$OWLERY_PANE_ID"`,
        "  exit 0",
        "fi",
        `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n' '${cli}' '/usr/bin:/bin' "\${CLAUDE_CONFIG_DIR:-}"`,
      ].join("\n"),
    );

    // The stand-in app folder, in a package's layout: the built files a copy takes, and the modules the build leaves out, as folders of its own.
    app = join(made.base, "Owlery.app", "Contents", "Resources", "app");
    for (const name of DIST_MEMBERS) cpSync(join(runAppDist(), name), join(app, "dist", name), { recursive: true });
    for (const name of ["node-pty", "ws"]) cpSync(join(APP_DIR, "node_modules", name), join(app, "node_modules", name), { recursive: true, dereference: true });
    runDir = realpathSync(mkdtempSync(join(tmpdir(), "owlery-copy-run-")));
    cleanups.push(() => rmSync(runDir, { recursive: true, force: true }));
    writeFileSync(join(runDir, "repositories.json"), JSON.stringify({ nextWorkItemId: 3, nextRepositoryId: 2, nextGroupId: 1, repositories: [{ id: 1, folder: made.repo, name: null, icon: null, defaultBase: null, hidden: false, addedAt: at, groups: [], workItems: [first.stored, second.stored] }] }));
    const script = await wholeCopy(app, runDir);
    copy = dirname(script);

    const daemon = spawn(process.execPath, [script], {
      env: { ELECTRON_RUN_AS_NODE: "1", OWLERY_RUN_DIR: runDir, OWLERY_WORKTREES: made.root, SHELL: shell, OWLERY_CLAUDE_SIGNATURE: SHELL_SIGNATURE, HOME: made.base, USER: "person", PATH: process.env.PATH ?? "/usr/bin:/bin" },
      stdio: "ignore",
    });
    const pid = daemon.pid!;
    cleanups.push(async () => {
      if (alive(pid)) process.kill(pid, "SIGTERM");
      // A bound shorter than `STATE_MS` whose running out is a result: what is left after 5 s is killed.
      for (const left of await untilGone([pid], 5_000)) process.kill(left, "SIGKILL");
    });
    await until(() => existsSync(join(runDir, "daemon.json")) || undefined, "the daemon's discovery file");
    const { port, token } = discovery(runDir);
    const socket = new WebSocket(`ws://127.0.0.1:${port}`);
    cleanups.push(() => socket.close());
    messages = [];
    socket.on("message", (raw) => messages.push(JSON.parse(String(raw)) as ServerMessage));
    await new Promise<void>((resolve, reject) => {
      socket.once("open", () => resolve());
      socket.once("error", reject);
    });
    send = (sent) => socket.send(JSON.stringify(sent));
    send({ type: "hello", token });
    await message("ready");
  }, 120_000);

  afterAll(async () => {
    for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
  }, 60_000);

  /** The value after each `--plugin-dir` of the sessions the CLI recorded, in the order the sessions started. */
  const pluginDirs = (): string[] => {
    const args = existsSync(join(made.base, "args")) ? readFileSync(join(made.base, "args"), "utf8").split("\n") : [];
    return args.flatMap((arg, at) => (arg === "--plugin-dir" ? [args[at + 1] ?? ""] : []));
  };

  /** The ids of the panes whose output held the line the stand-in pane prints. */
  const printed = (): string[] => {
    const said = new Map<number, string>();
    for (const m of messages) if (m.type === "output") said.set(m.id, (said.get(m.id) ?? "") + m.data);
    return [...said].flatMap(([id, data]) => (data.includes(`the pane ${id} printed its line`) ? [String(id)] : []));
  };

  /**
   * Opens a Claude Code pane on `branch`, answers the question of the parked
   * work item `item`, and gives what the pane's process noted, the panes that
   * printed their line, and the plugin folders of the sessions started.
   */
  async function openAndLaunch(branch: string, item: { id: number; questionId: number }, panesBefore: number): Promise<{ noted: string[]; printed: string[]; pluginDirs: string[] }> {
    send({ type: "createWorkItem", requestId: item.id, repo: made.repo, title: branch, branch, kind: "claude", cols: 80, rows: 24 });
    const notes = (): string[] => readdirSync(made.base).filter((name) => /^pane-\d+$/u.test(name));
    await until(() => (notes().length > panesBefore ? true : undefined), "the stand-in pane's note");
    await until(() => (printed().length > panesBefore ? true : undefined), "the pane's printed line", { fails: () => `the panes that printed: ${JSON.stringify(printed())}` });
    const sessions = pluginDirs().length;
    send({ type: "answerQuestions", requestId: 100 + item.id, workItemId: item.id, answers: [{ questionId: item.questionId, answer: "main" }] });
    const { headless } = await message("headless", (m) => m.headless.workItemId === item.id && (m.headless.state === "finished" || m.headless.state === "failed"));
    expect([headless.state, headless.error]).toEqual(["finished", null]);
    const newest = notes().sort((a, b) => Number(a.slice(5)) - Number(b.slice(5))).at(-1) ?? "";
    expect(pluginDirs().length).toBe(sessions + 1);
    return { noted: readFileSync(join(made.base, newest), "utf8").split("\n"), printed: printed(), pluginDirs: pluginDirs() };
  }

  it("writes a daemon.json that names the copy's script, and the build of the app's own dist/daemon.js", () => {
    const written = discovery(runDir);
    expect(written.script).toBe(join(copy, "daemon.js"));
    expect(written.build).toBe(createHash("sha256").update(readFileSync(join(runAppDist(), "daemon.js"))).digest("hex"));
    expect(dirname(copy)).toBe(join(runDir, "builds"));
  });

  it("runs with a command line the app knows for a daemon's, as it asks before it signals one that does not answer", async () => {
    expect(await couldHaveWritten(discovery(runDir).pid, Date.now())).toBe(true);
  });

  it("opens a pane through the copy's node-pty that prints its line, launches a role session with the copy's role bundle, and runs the copy's chain command through its launcher, once the app's folder is removed, and again once a folder of another build stands at its path", async () => {
    const launcher = join(runDir, "owl-chain");
    // What the pane's process notes: its command, which loads the copy's bundle, and the answer of the chain command its launcher runs, which owes the start, since no directory of the records names the pane's branch.
    const pane = [`exec claude --settings '${join(runDir, "claude-hooks.json")}' --plugin-dir '${join(copy, "bundle")}' --append-system-prompt-file '${join(runDir, "pane-head.md")}'`, '{"step":"start"}', "exit=0", ""];

    rmSync(join(made.base, "Owlery.app"), { recursive: true });
    const removed = await openAndLaunch("removed", parked[0]!, 0);
    expect(removed.noted).toEqual(pane);
    expect(removed.printed).toHaveLength(1);
    expect(removed.pluginDirs).toEqual([join(copy, "bundle")]);
    expect(readFileSync(launcher, "utf8")).toContain(` '${join(copy, "chain.js")}' "$@"`);

    // A folder of another build at the app's path: its script, its chain command and its modules each fail where they are run.
    put(app, "dist/daemon.js", "throw new Error(\"the other build's daemon ran\");\n");
    put(app, "dist/chain.js", "process.stdout.write(\"the other build's chain command ran\\n\");\n");
    put(app, "dist/bundle/README.md", "the other build's role bundle\n");
    put(app, "node_modules/node-pty/package.json", '{ "name": "node-pty", "main": "missing.js" }\n');
    put(app, "node_modules/ws/package.json", '{ "name": "ws", "main": "missing.js" }\n');
    const replaced = await openAndLaunch("replaced", parked[1]!, 1);
    expect(replaced.noted).toEqual(pane);
    expect(replaced.printed).toHaveLength(2);
    expect(replaced.pluginDirs).toEqual([join(copy, "bundle"), join(copy, "bundle")]);
    expect(readFileSync(launcher, "utf8")).toContain(` '${join(copy, "chain.js")}' "$@"`);
  });
});

describe("the built daemon's script", () => {
  it("holds, as 64 hexadecimal characters, the hash of the other files a copy of it holds, as copyHash gives it for the app's dist/ and node_modules/ it was built in", () => {
    const hash = copyHash(runAppDist(), join(APP_DIR, "node_modules"));
    expect(hash).toMatch(/^[0-9a-f]{64}$/u);
    expect(readFileSync(join(runAppDist(), "daemon.js"), "utf8")).toContain(hash);
  });
});
