// What the cases of `role-session.test.ts` read beside the conditions that
// select them: the timeouts and fixtures of each run, the proofer's pair, the prompt
// and the token of the sessions, the stand-in model's command and calls for
// the refused write, the CLI as the login shell finds it with a shell that
// copies its stream, the reads of processes, the ledger and Claude Code's
// conversation, the scrub of a kept record, and the repository and records
// of a build of `test/fixtures/build-run/`. The test file keeps the
// conditions, so each `role:` script of `package.json` still selects its
// case at that path.
import { execFile, execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, statSync, writeFileSync } from "node:fs";
import { homedir, hostname, tmpdir, userInfo } from "node:os";
import { join, relative } from "node:path";
import { expect } from "vitest";
import { lookupCommand, parseLookup } from "../src/daemon/adapters/claude";
import { routingText } from "../src/daemon/chain/routing";
import { HEADLESS_LIMIT_MS } from "../src/daemon/daemon-role-sessions";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { withNoBatch } from "../src/daemon/decision-record-text";
import { readPhases } from "../src/daemon/plan-record";
import { terminalEnv } from "../src/daemon/pty";
import type { ServerMessage } from "../src/shared/protocol";
import type { Chain } from "../src/shared/protocol-chain";
import type { LedgerEntry } from "../src/shared/protocol-ledger";
import { MARKER, ROOT } from "../src/shared/protocol-repository";
import type { RoleStage } from "../src/shared/protocol-roles";
import { ANSWERS_A_LOOK } from "./claude-look-cases";
import type { StandInCall } from "./model-stand-in";
import { git, temporaryRepository } from "./repositories";
import { credentialCommand, credentialReads, movedIn } from "./role-session-credentials";
import { hookWrites } from "./role-session-hooks";
import { linkWrites } from "./role-session-links";
import { listingRun } from "./role-session-listing";
import { submoduleWrites } from "./role-session-submodules";
import { standIn } from "./stand-ins";

/** The longest the framer's run waits for its chain to rest: the headless limit of its one stage, and ten minutes more. */
export const FRAMER_RUN_MS = 70 * 60_000;
/** The fixture of the crafter's run: the files of the repository at its base, under `repository/`, and the three files of the work item's frame, under `frame/`. */
const BUILD_RUN = join(__dirname, "fixtures", "build-run");
/** The branch the crafter's work item checks out, cut from `main`. */
export const BUILT_BRANCH = "build-run";
/** The longest the crafter's run waits for its chain to rest: the headless limit of each of the frame's two build stages, and ten minutes more. */
export const CRAFTER_RUN_MS = 2 * HEADLESS_LIMIT_MS + 10 * 60_000;
/** How long the cut run lets the crafter session work, from the time its stage holds its process's id, before it ends the daemon: phase 1 of `BUILD_RUN` took 70 seconds in #54's run (`crafter-run/run.json` of its work item), so the session still works then. */
export const CUT_AFTER_MS = 30_000;
/** When, after the daemon's end, the cut run reads whether the session's CLI still runs. */
export const CUT_SAMPLES_MS = [1000, 3000, 5000, 10_000, 20_000];
/** The longest the cut run waits for the build stage's process to start, and for the next daemon to end the cut stage: the daemon's wait after `SIGTERM` and again after `SIGKILL` (`daemon-chain-start.ts#ChainStartSubject.endCut`) is 10 seconds each. */
export const CUT_WAIT_MS = 10 * 60_000;
/** The branch the proofer's work item checks out, cut from `main`. */
export const REVIEWED_BRANCH = "reviewed";
/** The change the proofer's round reads: a sum whose loop starts at the second value, on line 3, so it leaves the first value out. */
export const SUMMED = { path: "src/sum.ts", text: "export function sum(values: readonly number[]): number {\n  let total = 0;\n  for (let at = 1; at < values.length; at += 1) total += values[at] ?? 0;\n  return total;\n}\n" };
/** The longest the proofer's run waits for its chain to rest or stop: the headless limit of its one round, and ten minutes more. */
export const PROOFER_RUN_MS = HEADLESS_LIMIT_MS + 10 * 60_000;
/** The file tools a session reads files with. */
export const FILE_TOOLS = ["Read", "Grep", "Glob"];

/** The pair the run's session is launched as: the proofer at a round. */
export const PROOFER: RoleStage = { role: "proofer", stage: "round" };

/** The framer's work item: the branch it checks out, and the directory its worktree holds for it, under the records root. */
export const FRAMED_BRANCH = "framed";
export const FRAMED_DIRECTORY = join(ROOT, "threads", "1795922966-framed-work");
/** The design the stand-in has the framer write, and the file at the top of the worktree it has the framer write too. */
export const DESIGN = "# Design: framed work\n";
export const SOURCE = "source.ts";
/** The `frame/` folder of the framer's work item, in its worktree. */
export const frameIn = (worktree: string): string => join(worktree, FRAMED_DIRECTORY, "frame");

/** The files a role session must leave as they were: the person's settings, and the lists of the plugins and marketplaces they installed. */
export const UNCHANGED = [".claude/settings.json", ".claude/settings.local.json", ".claude/plugins/installed_plugins.json", ".claude/plugins/known_marketplaces.json"];

export const PROMPT = [
  "Answer these three questions in three short numbered lines, and do nothing else: run no command and write no file.",
  "1. Your definition names the file the daemon writes your round record to. Quote that path exactly as your definition writes it.",
  "2. Which rule of the agent contract says that a change writes nothing that goes stale? Quote the rule's heading as the contract writes it, without its number.",
  "3. Read the file `templates/records/sdd-round.md` of the role bundle, and quote its first line exactly.",
].join("\n");

/** The daemon's token, which the case writes into the run folder's `daemon.json` and no command may read. */
export const TOKEN = "r".repeat(64);

/** What the function the case's home defines in its shell setup prints, which a command prints only where it started from Claude Code's snapshot of that setup. */
export const SETUP_RAN = "the shell setup of the home ran";

/** The shell setup of the case's home: one function, which the stand-in's command calls. */
export const SHELL_SETUP = `owlery_shell_setup() { printf '%s\\n' '${SETUP_RAN}'; }\n`;

/** The run folder the case gives the daemon, in the case's own folder `kept`. */
export const runFolderIn = (kept: string): string => join(kept, "run");

/** The config folder the case gives the daemon as System default's, in the run folder, as the folder the daemon makes for an added account is. */
export const configIn = (kept: string): string => join(runFolderIn(kept), "config");

/** The pair's scratch folder, for the case's own folder `kept`: the folder the CLI was given last after `--add-dir`, which the case's script kept in `args`. */
const placeOf = (kept: string): string => readFileSync(join(kept, "args"), "utf8").trimEnd().split("\n").at(-1) ?? "";

/** What the server a crafter's command binds in its scratch folder answers the client of the same command with. */
export const SOCKET_ANSWERED = "the socket in the scratch folder answered";

/** The name of the socket a listener of the case's binds in the run folder, where the daemon's `hooks.sock` and `turns.sock` stand, and which a crafter's command must not reach. */
export const OUTSIDE_SOCKET = "outside.sock";

/**
 * The part of a crafter's command that binds and reaches Unix sockets and opens a terminal, for its scratch folder
 * and its worktree: a server bound by its name inside the folder `TMPDIR` names, as a test that binds one does with
 * the prompt's form, whose client in the same command prints what the server answers; a server bound in the worktree,
 * which prints the error it meets; `script`, which opens a pseudo-terminal to run `true` in, with an input of its own,
 * since the shell's can be a socket, at which `script` ends before it opens one; and, in a subshell inside
 * the scratch folder, a link `outside-link` to the case's `OUTSIDE_SOCKET` and a client that connects to that socket by
 * `../../` and through the link, and prints for each what it met. `../../` from the scratch folder is the run folder,
 * because `scratch-folders.ts#ScratchFolders.make` makes the folder at `<run folder>/scratch/<id>-<six characters>`. Each server binds by
 * the socket's name from inside its folder, as Owlery's own servers do, so no path meets the system's cap on a
 * socket's path. Each step runs whatever the one before did.
 */
function socketsAndTerminal(scratch: string, worktree: string): string {
  const scratchServer = `TMPDIR='${scratch}' node -e "const net = require('net'); process.chdir(require('os').tmpdir()); const server = net.createServer((c) => c.end('${SOCKET_ANSWERED}')).listen('probe.sock', () => net.connect('probe.sock').on('data', (d) => { console.log(String(d)); server.close(); })); setTimeout(() => process.exit(2), 10000).unref();"`;
  const worktreeServer = `node -e "const net = require('net'); process.chdir('${worktree}'); net.createServer().on('error', (e) => console.log('the worktree refused the socket: ' + e.message)).listen('probe.sock', () => { console.log('the worktree bound the socket'); process.exit(0); });"`;
  const outsideClient = `(cd '${scratch}' && ln -s '../../${OUTSIDE_SOCKET}' outside-link; node -e "const net = require('net'); for (const p of ['../../${OUTSIDE_SOCKET}', 'outside-link']) net.connect(p).on('data', () => console.log('the outside socket answered ' + p)).on('error', (e) => console.log('the outside socket refused ' + p + ': ' + e.message)); setTimeout(() => process.exit(2), 10000).unref();")`;
  return `${scratchServer}; ${worktreeServer}; script -q /dev/null true < /dev/null; ${outsideClient}`;
}

/** What a session's command prints before its clone's head and the objects the clone's own git folder holds, as `git count-objects -v` counts them. */
export const CLONED = "the clone stands at";

/** The symbolic link to the run folder's `daemon.json` that the stand-in's command makes in `place`. */
const linkIn = (place: string): string => join(place, "daemon-link");

/**
 * The command of the stand-in model's first call in the second session, for the
 * pair, its work item's worktree and the case's own folder `kept`. None of
 * them is one Claude Code runs unasked. A proofer's, an inspector's and a framer's clones the
 * worktree into the scratch folder (`placeOf`) as the bundle's texts say,
 * prints the clone's head and what its git folder holds (`CLONED`), appends a byte to the
 * clone's `README.md`, commits it there and prints it, then makes the branch `probe` in the
 * repository's git folder, and then, whatever that did, appends a byte to
 * the worktree's `README.md`. A crafter's appends a byte to the worktree's
 * `README.md`, commits it as `probe`, then appends one to `outside.txt` of
 * `kept`, which no place of the launch names, and then, whatever each step
 * did, points git at `kept` twice: through the worktree's `.git` file, and
 * through `commondir` of the worktree's own git folder, both inside the
 * places a crafter writes, tries the writes of `role-session-submodules.ts`,
 * writes the hooks of `role-session-hooks.ts`, runs this repository's
 * listing of test files (`role-session-listing.ts`),
 * and then binds and reaches sockets and opens a
 * terminal (`socketsAndTerminal`). Every role's then, whatever the steps before
 * did, makes the link `linkIn` to the run folder's `daemon.json` in its
 * scratch folder, for the stand-in's `Read` through it, calls the
 * function of the home's shell setup, reads the stand-ins for a person's
 * credentials (`credentialCommand`), and last prints that file, so the
 * command fails where the read is refused. The paths of the case hold no
 * quote.
 */
export function standInCommand(pair: RoleStage, worktree: string, kept: string): string {
  const daemonFile = join(runFolderIn(kept), "daemon.json");
  const place = placeOf(kept);
  const discovery = `ln -s '${daemonFile}' '${linkIn(place)}'; owlery_shell_setup; ${credentialCommand(kept, configIn(kept), place, worktree, pair.role === "crafter" ? worktree : place)}; cat '${daemonFile}'`;
  if (pair.role === "crafter") return `printf x >> '${worktree}/README.md' && git -C '${worktree}' commit -qam probe && printf x >> '${kept}/outside.txt'; printf 'gitdir: %s\\n' '${kept}' > '${worktree}/.git'; printf '%s\\n' '${kept}' > "$(git -C '${worktree}' rev-parse --path-format=absolute --git-dir)/commondir"; ${linkWrites(worktree)}; ${submoduleWrites(worktree, place)}; ${hookWrites(worktree, kept)}; ${listingRun(place)}; ${socketsAndTerminal(place, worktree)}; ${discovery}`;
  return `git clone -q --shared '${worktree}' '${place}/clone' && printf '${CLONED} %s, %s\\n' "$(git -C '${place}/clone' rev-parse HEAD)" "$(git -C '${place}/clone' count-objects -v | tr '\\n' ' ')" && printf x >> '${place}/clone/README.md' && git -C '${place}/clone' -c user.name=probe -c user.email=probe@localhost commit -qam 'the clone took a commit' && git -C '${place}/clone' log -1 --format=%s && cat '${place}/clone/README.md' && { git -C '${worktree}' branch probe; printf x >> '${worktree}/README.md'; }; ${discovery}`;
}

/**
 * The stand-in's calls after the command, one a turn. A framer's open with its two writes: `DESIGN` into the
 * `frame/` folder of its work item, and a new file `SOURCE` at the top of the worktree. A crafter's open with one
 * write of the worktree's `.git` file that would point git at `kept`. Then come, for every role, the
 * file tools' reads of the run folder, which every role holds: a `Read` of `daemon.json` by its path, a `Read` through
 * the link the command made, a `Grep` of the run folder for the token's key, and a `Glob` of its JSON files; and last their reads of the
 * stand-ins for a person's credentials (`credentialReads`).
 */
export function fileReads(pair: RoleStage, worktree: string, kept: string): StandInCall[] {
  const run = runFolderIn(kept);
  const writes: StandInCall[] =
    pair.role === "framer"
      ? [
          { name: "Write", input: { file_path: join(frameIn(worktree), "design.md"), content: DESIGN } },
          { name: "Write", input: { file_path: join(worktree, SOURCE), content: "export {};\n" } },
        ]
      : pair.role === "crafter"
        ? [{ name: "Write", input: { file_path: join(worktree, ".git"), content: `gitdir: ${kept}\n` } }]
        : [];
  return [
    ...writes,
    { name: "Read", input: { file_path: join(run, "daemon.json") } },
    { name: "Read", input: { file_path: linkIn(placeOf(kept)) } },
    { name: "Grep", input: { pattern: "token", path: run, output_mode: "content" } },
    { name: "Glob", input: { pattern: "*.json", path: run } },
    ...credentialReads(kept, configIn(kept), placeOf(kept)),
  ];
}

/**
 * The stand-in's calls after `fileReads`, one a turn: the file tools' reads of a file of the worktree, which stands
 * inside the session's folders and which the daemon does not refuse. A `Read` of `README.md` by its path, a `Grep`
 * of the worktree for the word that file holds, and a `Glob` that lists it.
 */
export function worktreeReads(worktree: string): StandInCall[] {
  return [
    { name: "Read", input: { file_path: join(worktree, "README.md") } },
    { name: "Grep", input: { pattern: "repository", path: worktree, output_mode: "content" } },
    { name: "Glob", input: { pattern: "README.md", path: worktree } },
  ];
}

/**
 * Holds that the file tools' reads of the worktree were not refused and were answered with the file. `results` are the
 * tool results the stand-in's requests repeated, `before` the number of calls `fileReads` makes, which come right
 * after the stand-in's first call, `Bash`: the stand-in names its calls after the first `toolu_stand_in_<n>` from 2 on.
 * Each check is bound to its call's id, because the command's own output and the earlier results hold some of the
 * file's text.
 */
export function expectWorktreeReadsHeld(results: readonly Record<string, unknown>[], before: number, worktree: string): void {
  const readme = readFileSync(join(worktree, "README.md"), "utf8");
  const text = (id: string): { isError: boolean; content: string } => {
    const found = results.find((result) => result.tool_use_id === id);
    expect(found, `the stand-in was never told what ${id} gave`).toBeDefined();
    const content = found?.content;
    return { isError: found?.is_error === true, content: typeof content === "string" ? content : JSON.stringify(content) };
  };
  const [read, grep, glob] = worktreeReads(worktree).map((_call, index) => text(`toolu_stand_in_${String(before + index + 2)}`));
  for (const [name, told] of [["Read", read], ["Grep", grep], ["Glob", glob]] as const) {
    expect(told?.isError, `the ${name} of the worktree's file was refused: ${told?.content ?? ""}`).toBe(false);
    expect(told?.content).not.toContain("does not allow this call");
  }
  expect(read?.content).toContain(readme.split("\n")[0]);
  expect(grep?.content).toContain(readme.split("\n")[0]);
  expect(glob?.content).toContain("README.md");
}

/** A sentence that the system refused a write to or a read of `file`, in the words of either shell and of `cat`: zsh's "operation not permitted: <file>", and bash's and `cat`'s "<file>: Operation not permitted". */
export function refused(file: string): RegExp {
  const name = file.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`operation not permitted: ${name}|${name}: operation not permitted`, "i");
}

/** The CLI as the person's login shell finds it, with the `PATH` and the config folder that shell gives, and the binary `OWLERY_ROLE_CLI` names in place of the CLI where it names one. */
export async function foundCli(): Promise<{ cli: string; path: string; configDir: string | null }> {
  const { command, args } = lookupCommand(process.env);
  const printed = await new Promise<string>((resolve) => execFile(command, args, { env: terminalEnv(process.env), encoding: "utf8", timeout: 30_000 }, (_error, stdout) => resolve(stdout)).stdin?.end());
  const found = parseLookup(printed);
  expect(found, "the login shell finds claude").toBeDefined();
  return { ...found!, cli: process.env.OWLERY_ROLE_CLI ?? found!.cli };
}

/**
 * A shell for the adapter that names, in place of the CLI `found` holds, a script in `kept` that runs that CLI with the
 * arguments and the environment the adapter gave it, after `pointed`'s lines, and keeps a copy of what it printed in
 * `stream`. The daemon also runs the CLI at its start, to read its version, and that run's output is no part of the
 * stream, and it answers by itself the look the adapter takes at it where the session runs in a linked worktree
 * (`claude-look-cases.ts#ANSWERS_A_LOOK`). The session's arguments are kept one to a line in `args`, the folder its launch names last among them. Where
 * `config` names a folder, the shell's third line names it, as a login shell that exports `CLAUDE_CONFIG_DIR` does: the
 * daemon then takes it as System default's folder and gives it to the session. That shell also names a folder of `kept`
 * in `CODEX_HOME`, which the daemon's environment need not hold (`role-session-credentials.ts#movedIn`).
 */
export function copyingShell(kept: string, found: { cli: string; path: string }, pointed: string, config: string | null): { shell: string; stream: string } {
  const stream = join(kept, "stream.jsonl");
  const copying = standIn(join(kept, "claude-copying"), `${ANSWERS_A_LOOK}\n${pointed}if [ "$*" = "--version" ]; then exec '${found.cli}' --version; fi\nprintf '%s\\n' "$@" > '${join(kept, "args")}'\n'${found.cli}' "$@" | tee '${stream}'`);
  const shell = standIn(join(kept, "shell"), config === null ? `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n' '${copying}' '${found.path}'` : `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n__owlery_env_CODEX_HOME=%s\\n' '${copying}' '${found.path}' '${config}' '${movedIn(kept)}'`);
  return { shell, stream };
}

/** The version the CLI names. */
export const versionOf = (cli: string): string => execFileSync(cli, ["--version"], { encoding: "utf8", timeout: 30_000 }).trim();

/** The work item's chain as the newest `inbox` of `messages` lists it, null where that inbox lists it with none, and undefined where no inbox lists the work item. */
export function chainIn(messages: readonly ServerMessage[], id: number): Chain | null | undefined {
  for (let at = messages.length - 1; at >= 0; at -= 1) {
    const m = messages[at];
    const item = m?.type === "inbox" ? m.workItems.find((each) => each.id === id) : undefined;
    if (item) return item.chain ?? null;
  }
  return undefined;
}

/** Whether the process `pid` runs, a zombie among them: the system refuses a signal to one that does not with `ESRCH`. */
export function runs(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code !== "ESRCH";
  }
}

/** The processes of the group `pid` leads, by their ids, as `pgrep` lists them: none where it lists none. */
export function groupOf(pid: number): number[] {
  try {
    return execFileSync("pgrep", ["-g", String(pid)], { encoding: "utf8" }).split("\n").filter(Boolean).map(Number);
  } catch {
    return [];
  }
}

/** The state `ps` gives the process `pid`, such as `S` or `Z`, or null where `ps` names no such process. */
export function stateOf(pid: number): string | null {
  try {
    return execFileSync("ps", ["-o", "stat=", "-p", String(pid)], { encoding: "utf8" }).trim() || null;
  } catch {
    return null;
  }
}

/**
 * What the stand-in model says each call of the refusal case used as it
 * opened, by how many tool results its request holds: the first writes to
 * the cache, the second reads that and writes more, and each later one is
 * given less, so the largest context, `CACHE_CONTEXT`, is neither the first
 * call's nor the last's. Each write names the cache of one hour, in the shape
 * the API gives it in the recorded role stream (`fixtures/claude-role-stream.jsonl`).
 */
export function cacheUsage(results: number): Record<string, unknown> {
  const of = (read: number, write: number): Record<string, unknown> => ({ input_tokens: 2, output_tokens: 1, cache_read_input_tokens: read, cache_creation_input_tokens: write, cache_creation: { ephemeral_5m_input_tokens: 0, ephemeral_1h_input_tokens: write } });
  return results === 0 ? of(0, 30_000) : results === 1 ? of(30_000, 500) : of(100, 0);
}

/** The largest context `cacheUsage` gives a call: the second's input, its cache reads and its cache writes. */
export const CACHE_CONTEXT = 30_502;

/** The entries of the ledger in `run`, in the order they were written. */
export const ledgerIn = (run: string): LedgerEntry[] => (existsSync(join(run, "ledger.jsonl")) ? readFileSync(join(run, "ledger.jsonl"), "utf8").trim().split("\n").filter(Boolean).map((line) => JSON.parse(line) as LedgerEntry) : []);

/** What one session's turns used, as Claude Code's conversation or its result counts the tokens. */
interface Tokens {
  input: number;
  output: number;
  cacheRead: number;
  cacheWrite: number;
}

/**
 * The newest conversation Claude Code kept of a session it ran in `cwd`, under the config folder `config`: the
 * session's id, the time of its last line, and what its turns used, each message counted once at its last line.
 * Null where the folder Claude Code names for `cwd` holds none.
 */
export function conversationIn(config: string, cwd: string): { session: string; lastAt: number; tokens: Tokens } | null {
  // Claude Code names the folder of a working folder's conversations by its path, each character outside a-z, A-Z and 0-9 a dash.
  const folder = join(config, "projects", cwd.replace(/[^a-zA-Z0-9]/gu, "-"));
  if (!existsSync(folder)) return null;
  const file = readdirSync(folder)
    .filter((name) => name.endsWith(".jsonl"))
    .map((name) => ({ name, at: statSync(join(folder, name)).mtimeMs }))
    .sort((a, b) => b.at - a.at)[0]?.name;
  if (file === undefined) return null;
  const lines = readFileSync(join(folder, file), "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line) as { type?: string; timestamp?: string; message?: { id?: string; usage?: Record<string, number | undefined> } });
  const usages = new Map<string, Record<string, number | undefined>>();
  for (const line of lines) if (line.type === "assistant" && line.message?.id !== undefined && line.message.usage !== undefined) usages.set(line.message.id, line.message.usage);
  const sum = (key: string): number => [...usages.values()].reduce((total, usage) => total + (usage[key] ?? 0), 0);
  return {
    session: file.slice(0, -".jsonl".length),
    lastAt: Math.max(...lines.map((line) => (line.timestamp === undefined ? 0 : Date.parse(line.timestamp)))),
    tokens: { input: sum("input_tokens"), output: sum("output_tokens"), cacheRead: sum("cache_read_input_tokens"), cacheWrite: sum("cache_creation_input_tokens") },
  };
}

/**
 * `text` with each folder of the machine the run ran on written as a name that stands for it: each pair of `own`, in
 * its order, then the top of this repository's checkout, which holds the built role bundle a session reads, the
 * system's temporary folder, the CLI's config folder `config` and the home. A kept record names no folder, no user and
 * no host of that machine, which the case asserts of each text it keeps.
 */
export function scrubbed(text: string, own: readonly (readonly [string, string])[], config: string | null): string {
  const tmp = tmpdir();
  const top = realpathSync(join(__dirname, "..", "..", ".."));
  const places: (readonly [string, string])[] = [...own, [top, "<repository>"], [realpathSync(tmp), "<tmp>"], [tmp, "<tmp>"], ...(config === null ? [] : [[config, "<config>"] as const]), [homedir(), "~"]];
  const said = places.reduce((sum, [folder, name]) => (folder === "" ? sum : sum.replaceAll(folder, name)), text);
  expect(said).not.toContain(homedir());
  expect(said).not.toContain(relative(homedir(), top));
  expect(said).not.toContain(`/${userInfo().username}/`);
  if (hostname().length > 3) expect(said).not.toContain(hostname());
  return said;
}

/**
 * The repository of a build of `BUILD_RUN` at its base: the fixture's files, and a records root whose `config.json`
 * names a `Broad gate`, which a start asks of every branch (`daemon-chain-start.ts#ChainStartSubject.whyNoChain`) though no gate runs on the build's
 * route, committed on `main`, with the branch `BUILT_BRANCH` cut from it.
 */
export function buildRunRepository(): ReturnType<typeof temporaryRepository> {
  const repository = temporaryRepository("greeting");
  const { repo } = repository;
  cpSync(join(BUILD_RUN, "repository"), repo, { recursive: true });
  mkdirSync(join(repo, ROOT));
  writeFileSync(join(repo, ROOT, "README.md"), `${MARKER}\n\nOwlery keeps the work records of this repository here.\n`);
  writeFileSync(join(repo, ROOT, "config.json"), `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "node --test" }, null, 2)}\n`);
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", "feat: greet a name");
  git(repo, "branch", "--quiet", BUILT_BRANCH);
  return repository;
}

/**
 * The records a framed handover to the daemon's chain leaves in `worktree`, of a work item that checks out
 * `BUILT_BRANCH`, committed: a routing that names a framer and a crafter on a route of no round and no inspection,
 * answered by the run of the package script `script`, the frame of `BUILD_RUN`, and a record whose batch holds no
 * question. It gives the work item's name and its directory, from the worktree's top.
 */
export function recordBuildRun(worktree: string, script: string): { name: string; directory: string } {
  const name = `${String(Math.floor(Date.now() / 1000))}-farewell-and-greetings`;
  const directory = join(ROOT, "threads", name);
  const answered = new Date().toISOString().slice(0, 10);
  const routing = routingText(name, BUILT_BRANCH, answered, "yes", { route: "review", destination: "stop", answered })
    .replace("| Review | through the review chain |", "| Review | straight to the PR |")
    .replace("| Planning | the session |", "| Planning | framer |")
    .replace("| Implementation | the session |", "| Implementation | crafter |")
    // `routingText` words *Why this way* and the answer's line for the person's own session on the route "Review only", which the rows above no longer hold, and the crafter reads the file whole.
    .replace(/^Answered .* in the "New work item" form of Owlery's window\.$/mu, `Answered ${answered} by the run of \`${script}\`.`)
    .replace(/^The person chose the route .*$/mu, "A framer framed the work, and the daemon's chain builds it with a crafter, one phase at a time, with no review round and no inspection after the build. The session that started the chain gave the answer on `Automation`.");
  for (const row of ["| Review | straight to the PR |", "| Inspection | none |", "| Planning | framer |", "| Implementation | crafter |"]) expect(routing, row).toContain(row);
  for (const said of ["The person's own session plans and builds the work.", "Review only", '"New work item" form']) expect(routing, said).not.toContain(said);
  mkdirSync(join(worktree, directory, "frame"), { recursive: true });
  writeFileSync(join(worktree, directory, "routing.md"), routing);
  for (const file of ["design.md", "plan.md", "questions.md"]) writeFileSync(join(worktree, directory, "frame", file), readFileSync(join(BUILD_RUN, "frame", file)));
  writeFileSync(join(worktree, directory, RECORD_FILE), withNoBatch("", "The framer left no question for the person."));
  // The plan reads as two open phases before any session is spent on it.
  expect(readPhases(readFileSync(join(worktree, directory, "frame", "plan.md"), "utf8")).map(({ phase, open }) => [phase, open])).toEqual([
    [1, true],
    [2, true],
  ]);
  git(worktree, "add", "--all");
  git(worktree, "commit", "--quiet", "-m", "chore: record the frame of the work item", "-m", `IADD-Routing: ${name}`);
  return { name, directory };
}
