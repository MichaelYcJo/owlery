// layer: app
// The built app's role bundle and the built app's notices: the bundle a build
// writes at dist/bundle, what the built daemon launches a role session and a
// Claude Code pane on the Owl Chain with, and what the window's status line
// says of an old CLI and of the files the daemon kept aside. Each case
// builds the app, or starts the built daemon or the built app. The bundle's
// text in the tree stands in `role-bundle-texts.test.ts`,
// `role-bundle-frame.test.ts` and `role-bundle-review.test.ts`, and the case of
// its hook in `role-bundle.test.ts`.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, relative } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import WebSocket from "ws";
import { ACCEPTED_KEY, refusalSays } from "../src/daemon/accepted-inspectors";
import { claudeArgs, versionNotice } from "../src/daemon/adapters/claude";
import { rulesText, sessionRulesFileName, stageAgentName } from "../src/daemon/adapters/claude-roles";
import { STATUS_LINE_MARK } from "../src/daemon/adapters/claude-status-line";
import { stageAgentText } from "../src/daemon/adapters/claude-stage-agents";
import { paneHead } from "../src/daemon/pane-chain";
import { CREDENTIAL_PLACES } from "../src/daemon/credential-places";
import { namesIn } from "../src/daemon/session-path";
import { loadWorkflow, stageFor } from "../src/daemon/workflow";
import type { ServerMessage } from "../src/shared/protocol";
import { SYSTEM_DEFAULT_ID } from "../src/shared/protocol-accounts";
import { MARKER } from "../src/shared/protocol-repository";
import { ROLE_STAGES } from "../src/shared/protocol-roles";
import { alive, BuiltApp, START_STOP_MS, untilGone } from "./built-app";
import { buildInto, runAppDist } from "./run-app";
import { CASE_MS, until } from "./waits";
import { parkedOnAQuestion } from "./chain-roles";
import { ANSWERS_A_LOOK, SHELL_SIGNATURE } from "./claude-look-cases";
import { ownPath } from "./own-repository";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";

const BUNDLE = ownPath("apps/desktop/role-bundle", __filename);

/** Every file under a folder, by its path from the folder, sorted. */
function filesOf(folder: string): string[] {
  const found: string[] = [];
  const walk = (at: string): void => {
    for (const name of readdirSync(at)) {
      const path = join(at, name);
      if (statSync(path).isDirectory()) walk(path);
      else found.push(relative(folder, path));
    }
  };
  walk(folder);
  return found.sort();
}

describe("the built app's role bundle", () => {
  const cleanups: (() => Promise<void> | void)[] = [];
  afterEach(async () => {
    for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
  });

  it("is the bundle of the tree at dist/bundle, each file with the same bytes and no file more, a file an earlier build left there among them, but the definition of each stage that names a model, whose frontmatter ends with that model, and the stage agent of each pair of the protocol (acceptance rows 2 and 7 of #756)", () => {
    // The build of a folder of the case's own, as `node build.mjs <folder>` names it: every app the run starts loads the run's build (`run-app.ts`), and a build rewrites the folder it writes.
    // The case makes two whole builds, past Vitest's 5 s, under the layer's limit: on GitHub's macOS runner beside two other built-app files, run 46213275662, the two and the case's reads took 5.3 s, where the median build of `measure:launch` alone on a Mac was 180 ms (issue #376's phase 1).
    const folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-build-")));
    cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
    buildInto(folder);
    const built = join(folder, "bundle");
    // A file the tree's bundle holds no more: a build replaces the folder whole, so a session never loads it.
    mkdirSync(join(built, "hooks"), { recursive: true });
    writeFileSync(join(built, "hooks", "session-start.json"), "{}\n");
    buildInto(folder);
    const files = filesOf(BUNDLE);
    // The stage agents stand in the built bundle alone, one for each pair, beside the role definitions.
    const stageAgents = ROLE_STAGES.map((pair) => join("agents", `${stageAgentName(pair)}.md`));
    expect(filesOf(built)).toEqual([...files, ...stageAgents].sort());
    expect(stageAgents.filter((file) => files.includes(file))).toEqual([]);
    for (const pair of ROLE_STAGES) expect(readFileSync(join(built, "agents", `${stageAgentName(pair)}.md`), "utf8"), pair.stage).toBe(stageAgentText(pair));
    // A pane's session may start a stage's subagent with no model, so the built definition names the stage's model.
    const modelled = new Map(ROLE_STAGES.flatMap((pair) => {
      const stage = stageFor(loadWorkflow(BUNDLE), pair);
      return stage.model === null ? [] : [[stage.agent, stage.model] as const];
    }));
    expect([...modelled]).toEqual([
      ["agents/framer.md", "opus"],
      ["agents/crafter.md", "opus"],
      ["agents/proofer.md", "opus"],
      ["agents/inspector.md", "opus"],
      ["agents/orchestrator.md", "opus"],
      ["agents/settler.md", "opus"],
    ]);
    for (const file of files) {
      const model = modelled.get(file);
      if (model === undefined) expect(readFileSync(join(built, file)).equals(readFileSync(join(BUNDLE, file))), file).toBe(true);
      else expect(readFileSync(join(built, file), "utf8"), file).toBe(readFileSync(join(BUNDLE, file), "utf8").replace(/^(---\n[\s\S]*?)\n---\n/u, `$1\nmodel: ${model}\n---\n`));
    }
    // The built bundle is one the loader reads, as the built daemon loads it at its start.
    expect(stageFor(loadWorkflow(built), { role: "inspector", stage: "inspection" }).model).toBe("opus");
  });

  /** A stand-in of the case's own (`stand-ins.ts#standIn`), in the temporary repository's folder. */
  const script = (made: { base: string }, name: string, body: string): string => {
    return standIn(join(made.base, name), body);
  };

  /** Starts the built daemon with a run folder of the case's own, into which `writeRun` writes before the start where it is given, and `shell` as the person's shell, and gives the run folder, a way to send it a message, a wait for one of its messages, and the messages it sent. */
  async function builtDaemon(made: { base: string; root: string }, shell: string, writeRun?: (runDir: string) => void) {
    const runDir = realpathSync(mkdtempSync(join(tmpdir(), "owlery-role-run-")));
    cleanups.push(() => rmSync(runDir, { recursive: true, force: true }));
    writeRun?.(runDir);
    const daemon = spawn(process.execPath, [join(runAppDist(), "daemon.js")], {
      env: { ELECTRON_RUN_AS_NODE: "1", OWLERY_RUN_DIR: runDir, OWLERY_WORKTREES: made.root, SHELL: shell, OWLERY_CLAUDE_SIGNATURE: SHELL_SIGNATURE, HOME: made.base, USER: "person", PATH: process.env.PATH ?? "/usr/bin:/bin" },
      stdio: "ignore",
    });
    const pid = daemon.pid!;
    cleanups.push(async () => {
      if (alive(pid)) process.kill(pid, "SIGTERM");
      // A bound shorter than `STATE_MS` whose running out is a result: what is left after 5 s is killed.
      for (const left of await untilGone([pid], 5_000)) process.kill(left, "SIGKILL");
    });
    const discovery = join(runDir, "daemon.json");
    await until(() => existsSync(discovery) || undefined, "the daemon's discovery file");
    const { port, token } = JSON.parse(readFileSync(discovery, "utf8")) as { port: number; token: string };

    const socket = new WebSocket(`ws://127.0.0.1:${port}`);
    cleanups.push(() => socket.close());
    const messages: ServerMessage[] = [];
    socket.on("message", (raw) => messages.push(JSON.parse(String(raw)) as ServerMessage));
    await new Promise<void>((resolve, reject) => {
      socket.once("open", () => resolve());
      socket.once("error", reject);
    });
    const message = <K extends ServerMessage["type"]>(type: K, where: (m: Extract<ServerMessage, { type: K }>) => boolean = () => true): Promise<Extract<ServerMessage, { type: K }>> =>
      until(() => messages.find((m): m is Extract<ServerMessage, { type: K }> => m.type === type && where(m as Extract<ServerMessage, { type: K }>)), `a message \`${type}\``, { fails: () => `no ${type}; got ${JSON.stringify(messages)}` });
    socket.send(JSON.stringify({ type: "hello", token }));
    await message("ready");
    return { runDir, message, messages, send: (sent: object) => socket.send(JSON.stringify(sent)) };
  }

  it("is what the built daemon launches a role with: the bundle beside its script, and a rules file it writes into its run folder", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    // A repository with a place for work records, and a work item stored parked on one question, whose answer has the daemon resume its chain at round 1, the proofer's.
    for (const [path, text] of [
      ["agentory/README.md", `${MARKER}\n`],
      ["agentory/config.json", '{ "Broad gate": "true" }\n'],
    ] as const) {
      mkdirSync(dirname(join(made.repo, path)), { recursive: true });
      writeFileSync(join(made.repo, path), text);
    }
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", "chore: the records place");
    const { stored, questionId } = await parkedOnAQuestion({ repo: made.repo, root: made.root, id: 1, title: "Reviewed", workItem: "1795396360-reviewed", asks: "Which base does the work merge into?", at: Date.now() - 60_000 });
    const repository = { id: 1, folder: made.repo, name: null, icon: null, defaultBase: null, hidden: false, addedAt: Date.now() - 60_000, groups: [], workItems: [stored] };
    // Stands for the CLI: records a session's arguments, then prints the first line of a session that holds the bundle's agents, and a result.
    // The daemon also runs it at its start, to read its version, and that run records nothing.
    const cli = script(
      made,
      "cli",
      [
        `if [ "$*" = "--version" ]; then echo '2.1.330 (Claude Code)'; exit 0; fi`,
        ANSWERS_A_LOOK,
        `for a in "$@"; do printf '%s\\n' "$a"; done > '${made.base}/args'`,
        `echo '{"type":"system","subtype":"init","claude_code_version":"2.1.330","agents":["claude","owlery:crafter","owlery:proofer","owlery:inspector"]}'`,
        `echo '{"type":"result","is_error":false,"result":"read","total_cost_usd":0}'`,
        // It exits at the end of its input, which the daemon ends once the result has arrived.
        "cat > /dev/null",
      ].join("\n"),
    );
    // Stands for the login shell: it names the CLI and ends.
    const shell = script(made, "shell", `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n' '${cli}' '/usr/bin:/bin' "\${CLAUDE_CONFIG_DIR:-}"`);
    const { runDir, message, send } = await builtDaemon(made, shell, (runDir) => writeFileSync(join(runDir, "repositories.json"), JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories: [repository] })));
    send({ type: "answerQuestions", requestId: 1, workItemId: stored.id, answers: [{ questionId, answer: "main" }] });
    const role = { role: "proofer", stage: "round" } as const;
    const { headless } = await message("headless", (m) => m.headless.state === "finished" || m.headless.state === "failed");
    expect([headless.state, headless.answer, headless.error, headless.role]).toEqual(["finished", "read", null, role]);

    const bundleDir = join(runAppDist(), "bundle");
    const rulesFile = join(runDir, "roles", sessionRulesFileName(role, rulesText(bundleDir, stageFor(loadWorkflow(bundleDir), role))));
    // The proofer's commands write in the scratch folder the daemon made for the session, the last folder of the launch, are refused the worktree, the repository's git folder and the bundle, read nothing of the run folder but that scratch folder, and no `.env` file but the worktree's, that folder's and an example.
    const args = readFileSync(join(made.base, "args"), "utf8").split("\n").slice(0, -1);
    const scratch = args.at(-1) ?? "";
    expect(dirname(scratch)).toBe(join(realpathSync(runDir), "scratch"));
    expect(basename(scratch)).toMatch(new RegExp(`^${String(headless.id)}-[A-Za-z0-9]{6}$`, "u"));
    // The round's stage names the shipped model, and the run folder holds no person's default, so the launch names opus.
    // The built daemon's home is the case's own, and its login shell names no config folder.
    const home = realpathSync(made.base);
    // The home holds the main checkout and the worktrees, so its `.env` files are the ones refused, and those of the worktree and of the scratch folder and each example are read again.
    const env = (folder: string): string[] => [`${folder}/**/.env`, `${folder}/**/.env.*`];
    const again = [...[realpathSync(stored.worktree), scratch].flatMap((folder) => [...env(folder), ...env(folder).map((file) => `${file}/**/*`)]), ...["example", "sample", "template", "dist"].map((kind) => `${home}/**/.env.${kind}`)];
    const names = namesIn(join(runDir, "roles", "programs"), realpathSync(made.repo));
    expect(args).toEqual(claudeArgs(stored.worktree, { bundleDir, agent: "owlery:proofer", model: "opus", rulesFile, tools: ["Read", "Glob", "Grep", "Bash"], sandbox: { allowWrite: [scratch], denyWrite: [realpathSync(stored.worktree), realpathSync(join(made.repo, ".git")), bundleDir], denyRead: [realpathSync(runDir), ...CREDENTIAL_PLACES.map((place) => join(home, place)), ...env(home), join(home, ".claude.json"), join(home, ".claude")], allowRead: [scratch, ...again, names, join(home, ".claude", "shell-snapshots")] }, scratch }));
    // The rules of the launch are the built bundle's documents, which the case above holds equal to the tree's.
    expect(readFileSync(rulesFile, "utf8")).toBe(rulesText(bundleDir, stageFor(loadWorkflow(bundleDir), role)));
    expect(readFileSync(rulesFile, "utf8")).toContain("## 19 A change rewrites the text it amends in place, and writes nothing that goes stale\n");
  });

  it("is what the built daemon stops a work item's first step with, before any session starts, where the list of accepted inspectors on the base leaves out the module its workflow names (acceptance row 3 of #352, H5)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    // A repository whose base accepts the module `m` alone, and a work item on the Owl Chain stored parked on one question, whose answer has the daemon resume its chain at round 1.
    for (const [path, text] of [
      ["agentory/README.md", `${MARKER}\n`],
      ["agentory/config.json", `${JSON.stringify({ "Broad gate": "true", [ACCEPTED_KEY]: ["m"] })}\n`],
    ] as const) {
      mkdirSync(dirname(join(made.repo, path)), { recursive: true });
      writeFileSync(join(made.repo, path), text);
    }
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", "chore: the records place, which accepts the module m alone");
    const { stored, questionId } = await parkedOnAQuestion({ repo: made.repo, root: made.root, id: 1, title: "Refused", workItem: "1795396361-refused", asks: "Which base does the work merge into?", at: Date.now() - 60_000 });
    const repository = { id: 1, folder: made.repo, name: null, icon: null, defaultBase: null, hidden: false, addedAt: Date.now() - 60_000, groups: [], workItems: [stored] };
    // Stands for the CLI: it answers the daemon's read of its version, and records any other start, which a session would be.
    const cli = script(made, "cli", [`if [ "$*" = "--version" ]; then echo '2.1.330 (Claude Code)'; exit 0; fi`, `printf 'started\\n' >> '${made.base}/sessions'`, "exit 1"].join("\n"));
    const shell = script(made, "shell", `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n' '${cli}' '/usr/bin:/bin' "\${CLAUDE_CONFIG_DIR:-}"`);
    const { message, send } = await builtDaemon(made, shell, (runDir) => writeFileSync(join(runDir, "repositories.json"), JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories: [repository] })));
    send({ type: "answerQuestions", requestId: 1, workItemId: stored.id, answers: [{ questionId, answer: "main" }] });
    const { workItems } = await message("inbox", (m) => m.workItems.some((item) => item.id === stored.id && item.chain?.state === "stopped"));
    const base = stored.baseBranch ?? stored.baseCommit ?? "";
    const commit = git(made.repo, "rev-parse", "--short=7", base).trim();
    expect(workItems.find((item) => item.id === stored.id)?.chain?.says).toBe(refusalSays({ is: "listed", names: ["m"] }, "owl-chain", stored.baseBranch === null ? commit : `${base} at ${commit}`));
    expect(existsSync(join(made.base, "sessions"))).toBe(false);
  });

  it("is what the built daemon launches a Claude Code pane on the Owl Chain with: the bundle beside its script, the head it writes into its run folder, and a launcher there that runs the built chain command in the pane's own environment; the file the login shell's alias of claude names, in place of the name (S34 of #2099); under the person's own status line, the settings that name Owlery's status line command with the person's command and the pane's account in its environment; and the built daemon keeps the limit values the pane hands its hook socket as Owlery's status line command does (#1096)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    // A repository on the Owl Chain, with a place for work records.
    for (const [path, text] of [
      [".github/workflows/owlery-inspection.yml", "name: inspection\n"],
      ["agentory/README.md", `${MARKER}\n`],
      ["agentory/config.json", '{ "Mode": "shared", "Broad gate": "true" }\n'],
    ] as const) {
      mkdirSync(dirname(join(made.repo, path)), { recursive: true });
      writeFileSync(join(made.repo, path), text);
    }
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", "chore: the check and the records place");
    // The branch the work item checks out, so the chain command finds one at the pane's start: a work item with no branch yet has none until its first commit.
    git(made.repo, "branch", "--quiet", "carried");
    // Stands for the login shell and for the pane's shell. Asked for a Claude Code pane's command, and for no other the daemon runs through a shell, it runs no `claude`: it asks the chain command its environment names for the step owed, as a pane's session would, and writes the answer after the command it was given and the status line variables of its environment. Before it ends, it hands the hook socket its environment names a status line's JSON under its pane's id and the account its environment names, in the form Owlery's status line command sends (`claude-status-line.ts#statusLineCommand`), and waits for the socket to take it, so the pane still runs when the daemon reads it.
    const out = join(made.base, "pane.txt");
    /** A status line's JSON whose five-hour window stands at 23 percent, as Claude Code passes one. */
    const STATUS_JSON = JSON.stringify({ rate_limits: { five_hour: { used_percentage: 23, resets_at: 1_797_647_101 } } });
    const shell = script(
      made,
      "zsh",
      [
        `if [ "$3" = -c ] && [ "\${4#exec }" != "$4" ]; then { printf '%s\\n' "$4"; printf 'chain=%s base=%s node=%s status=%s account=%s\\n' "$OWLERY_CHAIN" "$OWLERY_BASE" "\${ELECTRON_RUN_AS_NODE-unset}" "\${OWLERY_STATUS_LINE-unset}" "\${OWLERY_STATUS_LINE_ACCOUNT-unset}"; "$OWLERY_CHAIN" owed; printf 'exit=%s\\n' "$?"; } > '${out}.partial' 2>&1; { printf '${STATUS_LINE_MARK} %s %s\\n' "$OWLERY_PANE_ID" "\${OWLERY_STATUS_LINE_ACCOUNT-}"; printf '%s' '${STATUS_JSON}'; } | { cd "\${OWLERY_HOOK_SOCKET%/*}" && /usr/bin/nc -U -w 2 "\${OWLERY_HOOK_SOCKET##*/}"; }; mv '${out}.partial' '${out}'; exit 0; fi`,
        `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n' 'alias claude=/usr/bin/false' '/usr/bin:/bin' "\${CLAUDE_CONFIG_DIR:-}"`,
      ].join("\n"),
    );
    // The user settings of the config folder the login shell names, under the daemon's home, name the person's own status line, and the folder keeps conversations, so the accounts name where once the adapter's lookup has found the folder.
    mkdirSync(join(made.base, ".claude", "projects"), { recursive: true });
    writeFileSync(join(made.base, ".claude", "settings.json"), `${JSON.stringify({ statusLine: { type: "command", command: "printf person" } })}\n`);
    const { runDir, message, messages, send } = await builtDaemon(made, shell);
    // A pane launched before the lookup answered takes the hook settings alone (`claude-status-line.ts#personsStatusLine`), so the pane is asked for once the accounts name System default's conversations.
    await until(() => messages.some((m) => (m.type === "ready" || m.type === "accounts") && m.accounts?.some((account) => account.id === SYSTEM_DEFAULT_ID && account.conversations !== null)) || undefined, "System default's folder found by the adapter's lookup");
    send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Carried", branch: "carried", kind: "claude", cols: 80, rows: 24 });
    await message("workItemCreated");
    await until(() => existsSync(out) || undefined, "the stand-in shell's note of the pane's command");

    const built = runAppDist();
    const launcher = join(runDir, "owl-chain");
    expect(readFileSync(out, "utf8").split("\n")).toEqual([
      `exec '/usr/bin/false' --settings '${join(runDir, "claude-hooks-status-line.json")}' --plugin-dir '${join(built, "bundle")}' --append-system-prompt-file '${join(runDir, "pane-head.md")}'`,
      // The pane's environment holds nothing that makes Electron run as Node, and the launcher gives it to the command's process alone. It holds the person's status line command and the account the pane runs under, System default.
      `chain=${launcher} base=main node=unset status=printf person account=${String(SYSTEM_DEFAULT_ID)}`,
      // No directory of the records names the branch yet, so the built command, run by Electron's Node, owes the start.
      '{"step":"start"}',
      "exit=0",
      "",
    ]);
    expect(readFileSync(join(runDir, "pane-head.md"), "utf8")).toBe(paneHead());
    expect(readFileSync(launcher, "utf8")).toContain(` '${join(built, "chain.js")}' "$@"`);
    // The daemon's main wires the hook socket's status lines to the daemon: the pane runs under System default, which keeps the value.
    const accounts = await message("accounts", (m) => m.accounts.some((account) => account.id === SYSTEM_DEFAULT_ID && account.limits.some((limit) => limit.window === "five_hour")));
    expect(accounts.accounts.find((account) => account.id === SYSTEM_DEFAULT_ID)?.limits.filter((limit) => limit.window === "five_hour").map(({ used, resetsAt, status }) => ({ used, resetsAt, status }))).toEqual([{ used: 0.23, resetsAt: 1_797_647_101_000, status: null }]);
  });
});

// The window's status line against the daemon the app starts, whose adapter finds a stand-in for the CLI through a stand-in for the login shell.
// The case starts and stops an app of its own.
describe("the built app's notice of an old CLI", { timeout: CASE_MS + START_STOP_MS }, () => {
  it("says in the status line that the CLI the daemon found is older than the oldest version checked, says it again in a page loaded anew, and shows the daemon's state once the CLI is a checked version", async () => {
    const folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-old-cli-")));
    const script = (name: string, body: string): string => {
      return standIn(join(folder, name), body);
    };
    const version = join(folder, "version");
    const hold = join(folder, "hold");
    writeFileSync(version, "2.1.300 (Claude Code)\n");
    // Stands for the CLI: asked for its version, it reads the file's, and prints what it read once no file holds it back. A read that began before the case rewrote the file prints the old version, and one that began after it is held. A held one also ends once this script is gone, with the folder of a case that failed.
    const cli = script("cli", `[ "$*" = "--version" ] || exit 1\nread=$(cat '${version}')\nwhile [ -e '${hold}' ] && [ -e "$0" ]; do sleep 0.05; done\nprintf '%s\\n' "$read"`);
    // Stands for the login shell: it names the CLI and ends.
    const shell = script("shell", `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n' '${cli}' '/usr/bin:/bin' "\${CLAUDE_CONFIG_DIR:-}"`);
    const old = versionNotice("2.1.300 (Claude Code)");
    expect(old).toBe(`Claude Code 2.1.300 is older than 2.1.329, the oldest version Owlery's role sessions were checked on. Run "claude update" in a terminal.`);
    /** What the status line says, and whether it is drawn as a notice. */
    const status = (): Promise<{ text: string; notice: boolean }> => app.evaluate(`({ text: document.getElementById("status").textContent, notice: document.getElementById("status").classList.contains("notice") })`);
    const app = await BuiltApp.start({ SHELL: shell });
    let left: number[];
    try {
      // The daemon read the version at its start, in the background: the sentence arrives in `ready` or in the message that follows it.
      await app.until(`document.getElementById("status")?.textContent === ${JSON.stringify(old)}`, "the notice of the old CLI");
      expect(await status()).toEqual({ text: old, notice: true });

      // The person updates. The daemon reads the version again as a window connects, and that read is held here, so the page loaded anew has the sentence from the daemon's `ready` alone.
      // The hold stands before the new version does, and the new version is put in place whole, so a read under way prints the old version and a later one is held.
      writeFileSync(hold, "");
      writeFileSync(`${version}.next`, "2.1.329 (Claude Code)\n");
      renameSync(`${version}.next`, version);
      await app.evaluate(`window.__beforeReload = true`);
      await app.cdp("Page.reload");
      await app.until(`window.__beforeReload === undefined && document.getElementById("status")?.textContent === ${JSON.stringify(old)}`, "the notice in the page loaded anew").catch(async (error: unknown) => {
        // What the status line held, and in which page, tells a notice that went before the reload from a page that never loaded anew.
        const seen = await app.evaluate<{ text: string | null; anew: boolean }>(`({ text: document.getElementById("status")?.textContent ?? null, anew: window.__beforeReload === undefined })`).catch(() => null);
        throw seen === null ? error : new Error(`${(error as Error).message}; the status line said ${JSON.stringify(seen.text)} in ${seen.anew ? "the page loaded anew" : "the page from before the reload"}`);
      });
      expect(await status()).toEqual({ text: old, notice: true });

      // The read ends, and the daemon tells the window that the notice went.
      rmSync(hold);
      await app.until(`document.getElementById("status")?.textContent === "Daemon running, no agent"`, "the daemon's state once the CLI is a checked version");
      expect(await status()).toEqual({ text: "Daemon running, no agent", notice: false });
    } finally {
      rmSync(hold, { force: true });
      left = await app.stop();
      rmSync(folder, { recursive: true, force: true });
    }
    expect(left).toEqual([]);
  });
});

// The window's status line against the daemon the app starts on a run folder whose `repositories.json` and `accounts.json` hold no JSON.
// The case starts and stops an app of its own.
describe("the built app's notice of the files kept aside", { timeout: CASE_MS + START_STOP_MS }, () => {
  it("says in the status line, drawn as a notice, where the daemon kept a `repositories.json` and an `accounts.json` it could not read, the repositories first, and both stand under those names", async () => {
    const unread = { repositories: "{ not json", accounts: "[ not json" };
    // The login shell names no CLI, so the person's own Claude Code is not read.
    const app = await BuiltApp.start({ SHELL: "/usr/bin/true" }, { writeRun: (runDir) => Object.entries(unread).forEach(([stem, text]) => writeFileSync(join(runDir, `${stem}.json`), text, { mode: 0o600 })) });
    let left: number[];
    try {
      await app.until(`document.getElementById("status")?.textContent?.startsWith("Owlery could not read its list of repositories") === true`, "the notice of the kept files");
      // The stamp is the daemon's own clock, so the names are read from the disk.
      const runDir = join(app.userData, "run");
      const kept = (stem: string): string => join(runDir, readdirSync(runDir).find((name) => name.startsWith(`${stem}-unread-`)) ?? "");
      const said = await app.evaluate(`({ notice: document.getElementById("status").classList.contains("notice"), text: document.getElementById("status").textContent })`);
      expect(said).toEqual({
        notice: true,
        text: `Owlery could not read its list of repositories, so it kept the file as ${kept("repositories")} and started with none. Nothing in that file was changed. Owlery could not read its list of accounts, so it kept the file as ${kept("accounts")} and started with System default alone. Nothing in that file was changed. A repository or a work item set to one of those accounts keeps that setting, and runs under System default until you choose another account or Owlery reads that list again.`,
      });
      expect({ repositories: readFileSync(kept("repositories"), "utf8"), accounts: readFileSync(kept("accounts"), "utf8") }).toEqual(unread);
    } finally {
      left = await app.stop();
    }
    expect(left).toEqual([]);
  });
});
