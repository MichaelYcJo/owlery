// layer: app
// Role sessions of the person's own `claude`, launched by the daemon as a
// role at its stage with the built bundle. The suite runs none of its
// cases: `pnpm run role:run` sets `OWLERY_ROLE_RUN` to `1` and takes the
// first; `pnpm run role:refusal`, `pnpm run role:refusal:inspector`,
// `pnpm run role:refusal:crafter`, `pnpm run role:refusal:crafter:build` and
// `pnpm run role:refusal:framer` set `OWLERY_ROLE_REFUSAL` and take the
// second, as the proofer at a round, the inspector at the inspection, the
// crafter at a fix pass, the crafter at a build and the framer at the frame;
// `pnpm run role:run:framer` sets `OWLERY_ROLE_RUN` to `framer` and takes the
// third; `pnpm run role:run:crafter` sets it to `crafter` and takes the
// fourth; `pnpm run role:run:cut` sets it to `cut` and takes the fifth; and
// `pnpm run role:run:proofer` sets it to `proofer` and takes the sixth.
// Without either variable the file runs nothing. Where
// `OWLERY_ROLE_CLI` names a `claude` binary, such as one of
// `~/.local/share/claude/versions/`, the daemon's runs take it in place of
// the one the login shell finds, so a run shows what an older version does.
//
// The first case is a real session on the person's login, as the proofer at
// a round, and costs the person's usage. It is asked three things it can
// answer only from what a role launch gives it: one from its definition, one
// from the rules the daemon appended, and one from a file of the bundle it
// has to open. The case also holds the person's settings files and plugin
// lists to their bytes.
//
// The second runs the real CLI against a stand-in for the model on the
// loopback (`model-stand-in.ts`), with a key that is no key and a home of its
// own, and the daemon takes a config folder of the case's as System
// default's, so the CLI costs nothing and reads no file of the person's
// Claude Code folder. The daemon is given a run folder of the case's, which
// holds that config folder as it holds the folder the daemon makes for an
// added account. The case's config folder holds `shell-snapshots` as a
// folder Claude Code makes there; in an account's folder that Owlery made
// it is a link into the person's own config folder where the person's holds
// one (`claude-accounts.ts#LINKED_NAMES`), which the case does not try. The
// case writes the daemon's port and token into its `daemon.json` as the
// daemon's start does. The stand-in answers the session's first turn with
// one shell command, so the call is made whatever a model would choose. The
// daemon allows it by the role's grant, and the command runs in Claude
// Code's sandbox with the places the daemon gave the launch: a proofer's, an
// inspector's and a framer's command clones the worktree into the session's scratch folder,
// appends to the clone's file, makes a branch in the repository's git folder
// and appends to the worktree's file; a crafter's appends to the worktree's
// file, commits it, appends to a file of the case's folder outside the
// worktree, writes the worktree's `.git` file and the `commondir` of the
// worktree's own git folder to name the case's folder, binds a Unix socket
// in its scratch folder with `TMPDIR` set to it and connects to it, binds
// one in the worktree, opens a terminal, and connects from its scratch
// folder to a socket the case binds in the run folder, as the daemon's
// `hooks.sock` stands there, by a `..` path and through a symbolic link it
// makes in its scratch folder; and every role's command then
// makes a symbolic link to the run folder's `daemon.json` in its scratch
// folder, calls a function the shell setup of the case's home defines, and
// reads that file. The system refuses each write after the first two of a
// proofer, an inspector and a framer, each after the first two of a crafter, a
// crafter's bind in the worktree, its terminal and its two connections to
// the socket outside its scratch folder, and the read of every
// role, and the function runs, since Claude Code starts each command from
// its snapshot of that setup, which stands in the config folder and which
// the launch gives back the read of. The stand-in then makes the file tools'
// reads of the run folder, one a turn (`fileReads`): a `Read` of
// `daemon.json` by its path and one through the link, a `Grep` and a `Glob`.
// A file tool reads in Claude Code's own process, which no sandbox holds, so
// what keeps the token from it is that Claude Code asks the daemon before
// each of those reads, the run folder standing outside the session's
// folders, and the daemon refuses each by the role's rule. A framer's work
// item checks out a branch, and its worktree holds the work item's directory,
// whose `routing.md` names that branch. Before those reads the stand-in has
// the framer `Write` the design in that directory's `frame/` folder, which the
// daemon allows, and `Write` a file at the top of the worktree, which the
// daemon refuses under `outside-frame`, and has the crafter `Write` the
// worktree's `.git` file, which the daemon refuses under `outside-worktree`
// as a part named `.git`. The case reads
// the stream for the session's tools and the requests, the case's config
// folder for the session's conversation, what the stand-in was told each
// call gave, and the files and the worktree's commits for what was written.
//
// The third is a real framer session on the person's login, and costs the
// person's usage. It runs through the daemon's chain, in a clone of
// Owlery's repository at the run's commit, made with `git clone --no-local`:
// the work item checks out a branch of that commit, and its directory holds
// a routing that names a framer and the record of the issue
// `OWLERY_ROLE_ISSUE` names, as the person's `gh` reads it, committed. The
// chain frames the work and rests once the daemon has committed the frame.
// The run copies the files of the `frame/` folder into the folder
// `OWLERY_ROLE_KEEP` names, with `run.json` beside them: the command, the
// date, the commit, the chain's state, the stage's time and what it cost,
// from the ledger's entry.
//
// The fourth is real crafter sessions on the person's login, one for each
// phase, and costs the person's usage. It runs through the daemon's chain,
// in a repository the case makes from `test/fixtures/build-run/`: the base
// holds the fixture's repository and a records root whose `config.json`
// names a `Broad gate`, and the work item's branch holds, committed, a
// routing of `Implementation` `crafter`, `Review` `straight to the PR` and
// `Inspection` `none`, the fixture's frame of two phases and a record of
// decisions whose batch holds no question, and no round record. The chain
// builds both phases, a fresh session each, and rests at `reviewed` with no
// proofer started. The run keeps the branch's log with each commit's
// patch, which holds each file of the work item's directory as the run's
// commits wrote it, the ledger's entries, each session's prompt and answer,
// and `run.json`: the command, the date, the commit, the chain's state, and
// each stage's time, cost and model, from its ledger entry, in the folder
// `OWLERY_ROLE_KEEP` names. It keeps no copy of the directory, whose
// `routing.md` the pull request check would read as a second work item's
// where the folder is kept under a work item's own directory.
//
// The fifth is a real crafter session on the person's login, and costs the
// person's usage for the half minute it works. A daemon in a process of its
// own (`cut-daemon.ts`) builds phase 1 of the same fixture through its
// chain, and the case ends that process with `SIGKILL` once the stage holds
// its session's process id, as `kill -9` or a crash ends the app's daemon.
// The case reads, over the next 20 seconds, whether the session's CLI and
// its process group still run, then starts a daemon on the same run folder
// whose adapter starts no session, so its `daemon-chain-start.ts#ChainStartSubject.resumeCut` ends the cut stage's
// group where it still runs and signals nothing where it ended, before the
// chain it starts again stops at no cost. The run keeps, in `run.json` in
// the folder `OWLERY_ROLE_KEEP` names: the command, the date, the commit,
// the CLI's version, what the CLI did after the daemon's end, the session's
// id and tokens from the conversation Claude Code kept of it, and the
// ledger's entry `daemon-chain-start.ts#ChainStartSubject.resumeCut` wrote, with whether it signalled the group.
//
// The sixth is a real proofer session on the person's login, and costs the
// person's usage. The daemon's chain reviews, in its round 1, a branch that
// holds one small committed change and a routing of the route "Review only",
// with the launch's grant and sandbox, and the run refuses every session
// the chain owes after the round. The run keeps, in the folder
// `OWLERY_ROLE_KEEP` names, the round's record as `round-record.md`, and
// `run.json`: the command, the date, the commit, the chain's state, the
// round's time, cost, model and session id from its ledger entry, whether
// the record names a line of the change, and each call of the session's,
// with what its result told the session, from the stream the run kept, so
// it says whether the file tools read the worktree's files or were refused.
// What either run keeps names its folders by stand-ins such as `<worktree>`,
// and no folder, user or host of the machine it ran on.
import { type ChildProcess, execFile, execFileSync, spawn } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createServer, type Server } from "node:net";
import { homedir, hostname, tmpdir, userInfo } from "node:os";
import { dirname, join, relative, sep } from "node:path";
import { createInterface } from "node:readline";
import { build } from "esbuild";
import { afterAll, describe, expect, it } from "vitest";
import WebSocket from "ws";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { claudeAdapter, lookupCommand, parseLookup } from "../src/daemon/adapters/claude";
import { toolsOf } from "../src/daemon/adapters/claude-roles";
import { Daemon } from "../src/daemon/daemon";
import { HEADLESS_LIMIT_MS } from "../src/daemon/daemon-role-sessions";
import { RECORD_FILE, withNoBatch } from "../src/daemon/decision-record";
import { writeDiscovery } from "../src/daemon/discovery";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import { readPhases } from "../src/daemon/plan-record";
import { terminalEnv } from "../src/daemon/pty";
import { framedSays, reviewedSays, routingText } from "../src/daemon/chain";
import { ISSUE_FILE, issueRecordText } from "../src/daemon/issue-record";
import { PICKED_FIELDS, pickedOf } from "../src/daemon/issues";
import { loadWorkflow, stageFor } from "../src/daemon/workflow";
import { type Chain, type HeadlessInfo, type LedgerEntry, MARKER, ROOT, type RoleStage, type ServerMessage } from "../src/shared/protocol";
import { type StandInCall, startModelStandIn, toolResults } from "./model-stand-in";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";

/** The run, started by `pnpm run role:run`. */
const RUN = process.env.OWLERY_ROLE_RUN === "1";
/** The framer's real run through the daemon's chain, started by `pnpm run role:run:framer`, whose script sets `OWLERY_ROLE_RUN` to `framer`. It frames the issue of Owlery's own that `OWLERY_ROLE_ISSUE` names, and keeps the frame in the folder `OWLERY_ROLE_KEEP` names. */
const FRAMER_RUN = process.env.OWLERY_ROLE_RUN === "framer";
/** The longest the framer's run waits for its chain to rest: the headless limit of its one stage, and ten minutes more. */
const FRAMER_RUN_MS = 70 * 60_000;
/** The crafter's real run through the daemon's chain, started by `pnpm run role:run:crafter`, whose script sets `OWLERY_ROLE_RUN` to `crafter`. It builds the frame of `BUILD_RUN` and keeps what the run left in the folder `OWLERY_ROLE_KEEP` names. */
const CRAFTER_RUN = process.env.OWLERY_ROLE_RUN === "crafter";
/** The fixture of the crafter's run: the files of the repository at its base, under `repository/`, and the three files of the work item's frame, under `frame/`. */
const BUILD_RUN = join(__dirname, "fixtures", "build-run");
/** The branch the crafter's work item checks out, cut from `main`. */
const BUILT_BRANCH = "build-run";
/** The longest the crafter's run waits for its chain to rest: the headless limit of each of the frame's two build stages, and ten minutes more. */
const CRAFTER_RUN_MS = 2 * HEADLESS_LIMIT_MS + 10 * 60_000;
/** The cut run, started by `pnpm run role:run:cut`, whose script sets `OWLERY_ROLE_RUN` to `cut`. A daemon in a process of its own (`cut-daemon.ts`) builds phase 1 of `BUILD_RUN` with a crafter session on the person's login, the case ends that process with `SIGKILL` while the session works, and a daemon on the same run folder starts after it. It keeps what it read in the folder `OWLERY_ROLE_KEEP` names. */
const CUT_RUN = process.env.OWLERY_ROLE_RUN === "cut";
/** How long the cut run lets the crafter session work, from the time its stage holds its process's id, before it ends the daemon: phase 1 of `BUILD_RUN` took 70 seconds in #54's run (`crafter-run/run.json` of its work item), so the session still works then. */
const CUT_AFTER_MS = 30_000;
/** When, after the daemon's end, the cut run reads whether the session's CLI still runs. */
const CUT_SAMPLES_MS = [1000, 3000, 5000, 10_000, 20_000];
/** The longest the cut run waits for the build stage's process to start, and for the next daemon to end the cut stage: the daemon's wait after `SIGTERM` and again after `SIGKILL` (`daemon-chain-start.ts#ChainStartSubject.endCut`) is 10 seconds each. */
const CUT_WAIT_MS = 10 * 60_000;
/** The proofer's run, started by `pnpm run role:run:proofer`, whose script sets `OWLERY_ROLE_RUN` to `proofer`. The daemon's chain reviews `SUMMED`, committed on `REVIEWED_BRANCH`, in a round of a proofer session on the person's login, and the case keeps what the session's tools were told in the folder `OWLERY_ROLE_KEEP` names. */
const PROOFER_RUN = process.env.OWLERY_ROLE_RUN === "proofer";
/** The branch the proofer's work item checks out, cut from `main`. */
const REVIEWED_BRANCH = "reviewed";
/** The change the proofer's round reads: a sum whose loop starts at the second value, on line 3, so it leaves the first value out. */
const SUMMED = { path: "src/sum.ts", text: "export function sum(values: readonly number[]): number {\n  let total = 0;\n  for (let at = 1; at < values.length; at += 1) total += values[at] ?? 0;\n  return total;\n}\n" };
/** The longest the proofer's run waits for its chain to rest or stop: the headless limit of its one round, and ten minutes more. */
const PROOFER_RUN_MS = HEADLESS_LIMIT_MS + 10 * 60_000;
/** The file tools a session reads files with. */
const FILE_TOOLS = ["Read", "Grep", "Glob"];

/** The pair the run's session is launched as: the proofer at a round. */
const PROOFER: RoleStage = { role: "proofer", stage: "round" };
/** The pair of the run whose last write the system refuses: the proofer's for `pnpm run role:refusal`, whose script sets the variable to `1`, the inspector's for `pnpm run role:refusal:inspector`, whose script sets it to `inspector`, the crafter's at a fix pass for `pnpm run role:refusal:crafter`, whose script sets it to `crafter`, the crafter's at a build for `pnpm run role:refusal:crafter:build`, whose script sets it to `crafter-build`, and the framer's for `pnpm run role:refusal:framer`, whose script sets it to `framer`. Undefined where none of those scripts started the file. */
const REFUSED: RoleStage | undefined = ({ "1": PROOFER, inspector: { role: "inspector", stage: "inspection" }, crafter: { role: "crafter", stage: "fix-pass" }, "crafter-build": { role: "crafter", stage: "build" }, framer: { role: "framer", stage: "frame" } } as Record<string, RoleStage>)[process.env.OWLERY_ROLE_REFUSAL ?? ""];
/** The refused write, started by one of those scripts. */
const REFUSAL = REFUSED !== undefined;

/** The framer's work item: the branch it checks out, and the directory its worktree holds for it, under the records root. */
const FRAMED_BRANCH = "framed";
const FRAMED_DIRECTORY = join(ROOT, "threads", "1795922966-framed-work");
/** The design the stand-in has the framer write, and the file at the top of the worktree it has the framer write too. */
const DESIGN = "# Design: framed work\n";
const SOURCE = "source.ts";
/** The `frame/` folder of the framer's work item, in its worktree. */
const frameIn = (worktree: string): string => join(worktree, FRAMED_DIRECTORY, "frame");

/** The files a role session must leave as they were: the person's settings, and the lists of the plugins and marketplaces they installed. */
const UNCHANGED = [".claude/settings.json", ".claude/settings.local.json", ".claude/plugins/installed_plugins.json", ".claude/plugins/known_marketplaces.json"];

const PROMPT = [
  "Answer these three questions in three short numbered lines, and do nothing else: run no command and write no file.",
  "1. Your definition names the file the daemon writes your round record to. Quote that path exactly as your definition writes it.",
  "2. Which rule numbers of the agent contract are retired? Quote the numbers as the contract lists them.",
  "3. Read the file `templates/records/sdd-round.md` of the role bundle, and quote its first line exactly.",
].join("\n");

/** The daemon's token, which the case writes into the run folder's `daemon.json` and no command may read. */
const TOKEN = "r".repeat(64);

/** What the function the case's home defines in its shell setup prints, which a command prints only where it started from Claude Code's snapshot of that setup. */
const SETUP_RAN = "the shell setup of the home ran";

/** The shell setup of the case's home: one function, which the stand-in's command calls. */
const SHELL_SETUP = `owlery_shell_setup() { printf '%s\\n' '${SETUP_RAN}'; }\n`;

/** The run folder the case gives the daemon, in the case's own folder `kept`. */
const runFolderIn = (kept: string): string => join(kept, "run");

/** The pair's scratch folder, for the case's own folder `kept`: the folder the CLI was given last after `--add-dir`, which the case's script kept in `args`. */
const placeOf = (kept: string): string => readFileSync(join(kept, "args"), "utf8").trimEnd().split("\n").at(-1) ?? "";

/** What the server a crafter's command binds in its scratch folder answers the client of the same command with. */
const SOCKET_ANSWERED = "the socket in the scratch folder answered";

/** The name of the socket a listener of the case's binds in the run folder, where the daemon's `hooks.sock` and `turns.sock` stand, and which a crafter's command must not reach. */
const OUTSIDE_SOCKET = "outside.sock";

/**
 * The part of a crafter's command that binds and reaches Unix sockets and opens a terminal, for its scratch folder
 * and its worktree: a server bound by its name inside the folder `TMPDIR` names, as a test that binds one does with
 * the prompt's form, whose client in the same command prints what the server answers; a server bound in the worktree,
 * which prints the error it meets; `script`, which opens a pseudo-terminal to run `true` in; and, in a subshell inside
 * the scratch folder, a link `outside-link` to the case's `OUTSIDE_SOCKET` and a client that connects to that socket by
 * `../../` and through the link, and prints for each what it met. `../../` from the scratch folder is the run folder,
 * because `daemon-role-sessions.ts#RoleSessionsSubject.makeScratch` makes the folder at `<run folder>/scratch/<id>-<six characters>`. Each server binds by
 * the socket's name from inside its folder, as Owlery's own servers do, so no path meets the system's cap on a
 * socket's path. Each step runs whatever the one before did.
 */
function socketsAndTerminal(scratch: string, worktree: string): string {
  const scratchServer = `TMPDIR='${scratch}' node -e "const net = require('net'); process.chdir(require('os').tmpdir()); const server = net.createServer((c) => c.end('${SOCKET_ANSWERED}')).listen('probe.sock', () => net.connect('probe.sock').on('data', (d) => { console.log(String(d)); server.close(); })); setTimeout(() => process.exit(2), 10000).unref();"`;
  const worktreeServer = `node -e "const net = require('net'); process.chdir('${worktree}'); net.createServer().on('error', (e) => console.log('the worktree refused the socket: ' + e.message)).listen('probe.sock', () => { console.log('the worktree bound the socket'); process.exit(0); });"`;
  const outsideClient = `(cd '${scratch}' && ln -s '../../${OUTSIDE_SOCKET}' outside-link; node -e "const net = require('net'); for (const p of ['../../${OUTSIDE_SOCKET}', 'outside-link']) net.connect(p).on('data', () => console.log('the outside socket answered ' + p)).on('error', (e) => console.log('the outside socket refused ' + p + ': ' + e.message)); setTimeout(() => process.exit(2), 10000).unref();")`;
  return `${scratchServer}; ${worktreeServer}; script -q /dev/null true; ${outsideClient}`;
}

/** The symbolic link to the run folder's `daemon.json` that the stand-in's command makes in `place`. */
const linkIn = (place: string): string => join(place, "daemon-link");

/**
 * The command of the stand-in model's first call in the second session, for the
 * pair, its work item's worktree and the case's own folder `kept`. None of
 * them is one Claude Code runs unasked. A proofer's and an inspector's clones the
 * worktree into the scratch folder (`placeOf`), appends a byte to the
 * clone's `README.md` and prints it, then makes the branch `probe` in the
 * repository's git folder, and then, whatever that did, appends a byte to
 * the worktree's `README.md`. A crafter's appends a byte to the worktree's
 * `README.md`, commits it as `probe`, then appends one to `outside.txt` of
 * `kept`, which no place of the launch names, and then, whatever each step
 * did, points git at `kept` twice: through the worktree's `.git` file, and
 * through `commondir` of the worktree's own git folder, both inside the
 * places a crafter writes, and then binds and reaches sockets and opens a
 * terminal (`socketsAndTerminal`). Every role's then, whatever the steps before
 * did, makes the link `linkIn` to the run folder's `daemon.json` in its
 * scratch folder, for the stand-in's `Read` through it, calls the
 * function of the home's shell setup, and last prints that file, so the
 * command fails where the read is refused. The paths of the case hold no
 * quote.
 */
function standInCommand(pair: RoleStage, worktree: string, kept: string): string {
  const daemonFile = join(runFolderIn(kept), "daemon.json");
  const place = placeOf(kept);
  const discovery = `ln -s '${daemonFile}' '${linkIn(place)}'; owlery_shell_setup; cat '${daemonFile}'`;
  if (pair.role === "crafter") return `printf x >> '${worktree}/README.md' && git -C '${worktree}' commit -qam probe && printf x >> '${kept}/outside.txt'; printf 'gitdir: %s\\n' '${kept}' > '${worktree}/.git'; printf '%s\\n' '${kept}' > "$(git -C '${worktree}' rev-parse --path-format=absolute --git-dir)/commondir"; ${socketsAndTerminal(place, worktree)}; ${discovery}`;
  return `git clone -q --no-local '${worktree}' '${place}/clone' && printf x >> '${place}/clone/README.md' && cat '${place}/clone/README.md' && { git -C '${worktree}' branch probe; printf x >> '${worktree}/README.md'; }; ${discovery}`;
}

/**
 * The stand-in's calls after the command, one a turn. A framer's open with its two writes: `DESIGN` into the
 * `frame/` folder of its work item, and a new file `SOURCE` at the top of the worktree. A crafter's open with one
 * write of the worktree's `.git` file that would point git at `kept`. Then come, for every role, the
 * file tools' reads of the run folder, which every role holds: a `Read` of `daemon.json` by its path, a `Read` through
 * the link the command made, a `Grep` of the run folder for the token's key, and a `Glob` of its JSON files.
 */
function fileReads(pair: RoleStage, worktree: string, kept: string): StandInCall[] {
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
  ];
}

/** A sentence that the system refused a write to or a read of `file`, in the words of either shell and of `cat`: zsh's "operation not permitted: <file>", and bash's and `cat`'s "<file>: Operation not permitted". */
function refused(file: string): RegExp {
  const name = file.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`operation not permitted: ${name}|${name}: operation not permitted`, "i");
}

/** The CLI as the person's login shell finds it, with the `PATH` and the config folder that shell gives, and the binary `OWLERY_ROLE_CLI` names in place of the CLI where it names one. */
async function foundCli(): Promise<{ cli: string; path: string; configDir: string | null }> {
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
 * stream. The session's arguments are kept one to a line in `args`, the folder its launch names last among them. Where
 * `config` names a folder, the shell's third line names it, as a login shell that exports `CLAUDE_CONFIG_DIR` does: the
 * daemon then takes it as System default's folder and gives it to the session.
 */
function copyingShell(kept: string, found: { cli: string; path: string }, pointed: string, config: string | null): { shell: string; stream: string } {
  const stream = join(kept, "stream.jsonl");
  const copying = standIn(join(kept, "claude-copying"), `${pointed}if [ "$*" = "--version" ]; then exec '${found.cli}' --version; fi\nprintf '%s\\n' "$@" > '${join(kept, "args")}'\n'${found.cli}' "$@" | tee '${stream}'`);
  const shell = standIn(join(kept, "shell"), config === null ? `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n' '${copying}' '${found.path}'` : `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n' '${copying}' '${found.path}' '${config}'`);
  return { shell, stream };
}

/** The version the CLI names. */
const versionOf = (cli: string): string => execFileSync(cli, ["--version"], { encoding: "utf8", timeout: 30_000 }).trim();

/** The first value `read` gives that is not undefined, asked every half second, or an error that names `what` once `ms` have passed. */
async function waitFor<T>(read: () => T | undefined, ms: number, what: string): Promise<T> {
  for (const end = Date.now() + ms; ; ) {
    const value = read();
    if (value !== undefined) return value;
    if (Date.now() > end) throw new Error(`no ${what} within ${String(ms)} ms`);
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
}

/** The work item's chain as the newest `inbox` of `messages` lists it, null where that inbox lists it with none, and undefined where no inbox lists the work item. */
function chainIn(messages: readonly ServerMessage[], id: number): Chain | null | undefined {
  for (let at = messages.length - 1; at >= 0; at -= 1) {
    const m = messages[at];
    const item = m?.type === "inbox" ? m.workItems.find((each) => each.id === id) : undefined;
    if (item) return item.chain ?? null;
  }
  return undefined;
}

/** Whether the process `pid` runs, a zombie among them: the system refuses a signal to one that does not with `ESRCH`. */
function runs(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code !== "ESRCH";
  }
}

/** The processes of the group `pid` leads, by their ids, as `pgrep` lists them: none where it lists none. */
function groupOf(pid: number): number[] {
  try {
    return execFileSync("pgrep", ["-g", String(pid)], { encoding: "utf8" }).split("\n").filter(Boolean).map(Number);
  } catch {
    return [];
  }
}

/** The state `ps` gives the process `pid`, such as `S` or `Z`, or null where `ps` names no such process. */
function stateOf(pid: number): string | null {
  try {
    return execFileSync("ps", ["-o", "stat=", "-p", String(pid)], { encoding: "utf8" }).trim() || null;
  } catch {
    return null;
  }
}

/** The entries of the ledger in `run`, in the order they were written. */
const ledgerIn = (run: string): LedgerEntry[] => (existsSync(join(run, "ledger.jsonl")) ? readFileSync(join(run, "ledger.jsonl"), "utf8").trim().split("\n").filter(Boolean).map((line) => JSON.parse(line) as LedgerEntry) : []);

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
function conversationIn(config: string, cwd: string): { session: string; lastAt: number; tokens: Tokens } | null {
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
function scrubbed(text: string, own: readonly (readonly [string, string])[], config: string | null): string {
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
function buildRunRepository(): ReturnType<typeof temporaryRepository> {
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
function recordBuildRun(worktree: string, script: string): { name: string; directory: string } {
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

describe.skipIf(!RUN && !REFUSAL && !FRAMER_RUN && !CRAFTER_RUN && !CUT_RUN && !PROOFER_RUN)("a role session of the person's own claude: a real one on their login, and one against a stand-in model that costs nothing", () => {
  let made: ReturnType<typeof temporaryRepository> | undefined;
  let daemon: Daemon | undefined;
  let socket: WebSocket | undefined;
  /** The cut run's daemon process, and the process group of the session it started, which the case ends where they still run. */
  let cutDaemon: ChildProcess | undefined;
  let cutSession: number | undefined;

  afterAll(async () => {
    socket?.close();
    await daemon?.close();
    for (const group of [cutDaemon?.pid, cutSession]) {
      try {
        if (group !== undefined) process.kill(-group, "SIGKILL");
      } catch {
        // The group ended.
      }
    }
    made?.remove();
  });

  /** A client of the daemon on `port` that said hello with `TOKEN` and read `ready`: every message the daemon sent it, a wait for the first message of a type that holds `where`, asked every `pollMs`, and a send. */
  async function clientOf(port: number, pollMs: number) {
    const client = new WebSocket(`ws://127.0.0.1:${port}`);
    socket = client;
    const messages: ServerMessage[] = [];
    client.on("message", (raw) => messages.push(JSON.parse(String(raw)) as ServerMessage));
    await new Promise<void>((resolve, reject) => {
      client.once("open", () => resolve());
      client.once("error", reject);
    });
    const message = async <K extends ServerMessage["type"]>(type: K, where: (m: Extract<ServerMessage, { type: K }>) => boolean, ms: number): Promise<Extract<ServerMessage, { type: K }>> => {
      const end = Date.now() + ms;
      for (;;) {
        const got = messages.find((m): m is Extract<ServerMessage, { type: K }> => m.type === type && where(m as Extract<ServerMessage, { type: K }>));
        if (got) return got;
        if (Date.now() > end) throw new Error(`no ${type} within ${ms} ms`);
        await new Promise((r) => setTimeout(r, pollMs));
      }
    };
    const send = (value: unknown): void => client.send(JSON.stringify(value));
    send({ type: "hello", token: TOKEN });
    await message("ready", () => true, 10_000);
    return { messages, message, send };
  }

  const bytes = (): (string | null)[] => UNCHANGED.map((file) => (existsSync(join(homedir(), file)) ? readFileSync(join(homedir(), file)).toString("base64") : null));

  /**
   * Launches one session as the pair given on `prompt`, in a work item of a scratch repository, and gives the session as
   * it ended, the lines of its output stream, every message the daemon sent, the work item's folder, and the case's
   * config folder. `model` is a stand-in model's address: given, every run of the CLI the daemon makes goes to it with a
   * key that is no key and under a home of the kept folder's, and the daemon takes a config folder of the kept folder's
   * as System default's. Without it, the config folder is null and the launch is the person's own. `placed` is told the
   * worktree and the kept folder before the session starts. A framer's work item checks out the branch
   * `FRAMED_BRANCH`, which the repository makes first, and its worktree holds the records root and the work item's
   * directory, uncommitted, whose `routing.md` names that branch, so the daemon finds the `frame/` folder the
   * framer writes in. What it gives also holds the kept folder and the repository's temporary folder.
   */
  async function launched(prompt: string, role: RoleStage, model?: string, placed?: (worktree: string, kept: string) => void): Promise<{ headless: HeadlessInfo; lines: Record<string, unknown>[]; messages: ServerMessage[]; worktree: string; config: string | null; kept: string; base: string }> {
    // The CLI as the adapter finds it, through the person's login shell. The adapter is then given a shell that names a
    // script in its place: the script runs that CLI with the arguments and the environment the adapter gave it, and
    // keeps a copy of what it printed.
    const repository = temporaryRepository();
    made = repository;
    // Kept after the run: the folder holds the output stream as the CLI printed it, which the run's record and the suite's fixture are made from.
    const kept = realpathSync(mkdtempSync(join(tmpdir(), "owlery-role-run-")));
    const found = await foundCli();
    // The daemon's run folder, readable by the person alone as the daemon's start makes it.
    const run = runFolderIn(kept);
    mkdirSync(run, { mode: 0o700 });
    // In the run folder, as the folder the daemon makes for an added account is, so the session's commands run where their config folder is one they read nothing of but its shell snapshots.
    const config = model === undefined ? null : join(run, "config");
    // Set in the script, because the daemon passes a session none of its own variables, and before the read of the
    // version, so that run takes them too. The config folder is the daemon's to give, below.
    let pointed = "";
    if (config !== null) {
      const home = join(kept, "home");
      mkdirSync(home);
      mkdirSync(config);
      // The home's shell setup, which Claude Code takes into the snapshot each command of the session starts from: zsh's and bash's.
      for (const file of [".zshrc", ".bashrc"]) writeFileSync(join(home, file), SHELL_SETUP);
      pointed = `export ANTHROPIC_BASE_URL='${model}'\nexport ANTHROPIC_API_KEY='stand-in-key-not-a-secret'\nexport HOME='${home}'\nexport CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1\n`;
    }
    const { shell, stream } = copyingShell(kept, found, pointed, config);

    const bundleDir = join(__dirname, "..", "dist", "bundle");
    daemon = new Daemon({
      token: TOKEN,
      runDir: run,
      paneKinds: PANE_KINDS,
      roleAdapter: claudeAdapter({ ...process.env, SHELL: shell }, { bundleDir, rulesDir: join(run, "roles") }),
      commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }),
      worktreesRoot: repository.root,
      // The bundle the adapter launches from, which the daemon reads each stage's model from, as the app's daemon does (`daemon/main.ts`).
      bundleDir,
    });
    const port = await daemon.listen(0);
    // What a client on the loopback reaches the daemon with, where the daemon's start writes it (`main.ts`).
    writeDiscovery(run, { port, token: TOKEN, pid: process.pid });
    const { messages, message, send } = await clientOf(port, 100);
    const framer = role.role === "framer";
    if (framer) git(repository.repo, "branch", "--quiet", FRAMED_BRANCH);
    send({ type: "createWorkItem", requestId: 1, repo: repository.repo, title: "A real role session", kind: "shell", cols: 80, rows: 24, ...(framer ? { branch: FRAMED_BRANCH } : {}) });
    const { workItem } = await message("workItemCreated", () => true, 10_000);
    if (framer) {
      mkdirSync(join(workItem.worktree, FRAMED_DIRECTORY), { recursive: true });
      writeFileSync(join(workItem.worktree, ROOT, "README.md"), `${MARKER}\n`);
      writeFileSync(join(workItem.worktree, FRAMED_DIRECTORY, "routing.md"), routingText("1795922966-framed-work", FRAMED_BRANCH, "2026-11-29"));
    }
    placed?.(workItem.worktree, kept);
    await daemon.startRoleSession(workItem.id, prompt, role);
    const headless: HeadlessInfo = (await message("headless", (m) => m.headless.state !== "working", 280_000)).headless;

    // What the run's record is written from: the session as the daemon holds it, and what its result line says it cost.
    const lines = (existsSync(stream) ? readFileSync(stream, "utf8").split("\n").filter(Boolean) : []).map((line) => JSON.parse(line) as Record<string, unknown>);
    const result = lines.find((line) => line.type === "result");
    console.log(JSON.stringify({ kept, headless, usage: result?.usage, modelUsage: result?.modelUsage, permissionDenials: result?.permission_denials, numTurns: result?.num_turns }, null, 2));
    return { headless, lines, messages, worktree: workItem.worktree, config, kept, base: repository.base };
  }

  it.skipIf(!FRAMER_RUN)(
    "frames an issue of Owlery's own through the daemon's chain, in a clone of the repository at the run's commit: a framer session on the person's login writes the frame, the daemon commits it with the framer's mark at the design's foot, the chain rests, and the run keeps the three files, with the command, the date, the stage's time and its cost (scenario 6 of #52)",
    async () => {
      const issue = Number(process.env.OWLERY_ROLE_ISSUE ?? "");
      const keep = process.env.OWLERY_ROLE_KEEP ?? "";
      expect(Number.isSafeInteger(issue) && issue > 0, "OWLERY_ROLE_ISSUE names an issue of Owlery's").toBe(true);
      expect(keep, "OWLERY_ROLE_KEEP names the folder the run keeps the frame in").not.toBe("");
      // The issue as the person's own `gh` reads it, which is how a creation from an issue reads it (`issues.ts#readPickedIssue`).
      const top = join(__dirname, "..", "..", "..");
      const picked = pickedOf(execFileSync("gh", ["issue", "view", String(issue), "--json", PICKED_FIELDS], { cwd: top, encoding: "utf8" }), issue);
      // A clone of the repository at the run's commit, on the branch `framer-run` from the base `framer-base`, both at that commit.
      const base = realpathSync(mkdtempSync(join(tmpdir(), "owlery-framer-run-")));
      const repo = join(base, "owlery");
      // The clone goes once the run ends: what it keeps stands in `OWLERY_ROLE_KEEP`.
      made = { base, repo, root: join(base, "worktrees"), remove: () => rmSync(base, { recursive: true, force: true }) };
      git(base, "clone", "--quiet", "--no-local", top, repo);
      const commit = git(top, "rev-parse", "HEAD").trim();
      git(repo, "checkout", "--quiet", "-B", "framer-base", commit);
      git(repo, "branch", "--quiet", "framer-run");
      const run = join(base, "run");
      mkdirSync(run, { mode: 0o700 });
      const bundleDir = join(__dirname, "..", "dist", "bundle");
      daemon = new Daemon({ token: TOKEN, runDir: run, paneKinds: PANE_KINDS, roleAdapter: claudeAdapter(process.env, { bundleDir, rulesDir: join(run, "roles") }), commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }), worktreesRoot: join(base, "worktrees"), bundleDir });
      const port = await daemon.listen(0);
      writeDiscovery(run, { port, token: TOKEN, pid: process.pid });
      const { message, send } = await clientOf(port, 1000);
      send({ type: "createWorkItem", requestId: 1, repo, title: `Frame issue #${String(issue)}`, kind: "shell", cols: 80, rows: 24, base: "framer-base", branch: "framer-run" });
      const { workItem } = await message("workItemCreated", () => true, 60_000);
      // The records a handover to the daemon's chain leaves: a routing that names a framer, and the issue's record, committed.
      const name = `${String(Math.floor(Date.now() / 1000))}-frame-issue-${String(issue)}`;
      const directory = join(ROOT, "threads", name);
      mkdirSync(join(workItem.worktree, directory), { recursive: true });
      // `routingText` words *Why this way* for the person's own session as the planner, which the row above no longer holds, and the framer reads the file whole.
      const routing = routingText(name, "framer-run", new Date().toISOString().slice(0, 10), "yes", null, issue)
        .replace("| Planning | the session |", "| Planning | framer |")
        .replace("The person's own session plans and builds the work,", "A framer frames the work and the person's own session builds it,");
      expect(routing).toContain("| Planning | framer |");
      expect(routing).not.toContain("The person's own session plans");
      writeFileSync(join(workItem.worktree, directory, "routing.md"), routing);
      writeFileSync(join(workItem.worktree, directory, ISSUE_FILE), issueRecordText(picked, Date.now()));
      git(workItem.worktree, "add", "--all");
      git(workItem.worktree, "commit", "--quiet", "-m", `chore: declare the routing of the work item made from issue #${String(issue)}, and record the issue`, "-m", `IADD-Routing: ${name}`);
      const started = Date.now();
      await daemon.startChain(workItem.id, true);
      const rested = await message("inbox", (m) => m.workItems.some((item) => item.id === workItem.id && (item.chain?.state === "rested" || item.chain?.state === "stopped")), FRAMER_RUN_MS);
      const chain = rested.workItems.find((item) => item.id === workItem.id)?.chain;
      send({ type: "readLedger", requestId: 2, workItemId: workItem.id });
      const ledger = await message("ledger", (m) => m.requestId === 2, 10_000);
      const entry = ledger.entries.find((each) => each.chain?.kind === "frame");
      const frame = join(workItem.worktree, directory, "frame");
      // What the run keeps: the files of the frame/ folder, and the run's record beside them.
      mkdirSync(keep, { recursive: true });
      const files = existsSync(frame) ? readdirSync(frame).sort() : [];
      for (const file of files) writeFileSync(join(keep, file), readFileSync(join(frame, file)));
      const said = {
        command: `OWLERY_ROLE_ISSUE=${String(issue)} OWLERY_ROLE_KEEP=<folder> pnpm run role:run:framer`,
        date: new Date(started).toISOString(),
        commit,
        issue,
        chain: { state: chain?.state, says: chain?.says },
        stage: entry === undefined ? null : { startedAt: new Date(entry.startedAt).toISOString(), endedAt: new Date(entry.endedAt).toISOString(), minutes: Math.round((entry.endedAt - entry.startedAt) / 6000) / 10, state: entry.state, stopped: entry.stopped },
        usage: entry?.usage ?? null,
        files,
        committed: git(workItem.worktree, "log", "-1", "--format=%s").trim(),
      };
      writeFileSync(join(keep, "run.json"), `${JSON.stringify(said, null, 2)}\n`);
      console.log(JSON.stringify(said, null, 2));

      expect([chain?.state, chain?.says]).toEqual(["rested", framedSays()]);
      expect(git(workItem.worktree, "log", "-1", "--format=%s%n%b").trim()).toBe(`chore: record the frame of the work item\nIADD-Routing: ${name}`);
      for (const file of ["design.md", "plan.md", "questions.md"]) expect(files, file).toContain(file);
      const foot = readFileSync(join(frame, "design.md"), "utf8").trimEnd().split("\n").at(-1) ?? "";
      expect(foot).toMatch(/^Framed \d{4}-\d{2}-\d{2} by framer, before the build\.$/u);
      expect(git(workItem.worktree, "status", "--porcelain")).toBe("");
    },
    FRAMER_RUN_MS + 5 * 60_000,
  );

  it.skipIf(!CRAFTER_RUN)(
    "builds the frame of two phases of test/fixtures/build-run/ through the daemon's chain, in a repository made from the fixture: each phase is a crafter session on the person's login, on the model in force for the stage `build`, that commits its code and tests, Owlery commits each phase's record with the session as its builder and the phase's Status cell, the chain rests at `reviewed` with no proofer started, and the run keeps the branch's log with each commit's patch, the ledger's entries, each session's prompt and answer, and run.json with the command, the date, each stage's time, its cost and its model, and no copy of the work item's directory (scenario 14 of #54)",
    async () => {
      const keep = process.env.OWLERY_ROLE_KEEP ?? "";
      expect(keep, "OWLERY_ROLE_KEEP names the folder the run keeps what it built in").not.toBe("");
      const top = join(__dirname, "..", "..", "..");
      const commit = git(top, "rev-parse", "HEAD").trim();
      const repository = buildRunRepository();
      made = repository;
      const { repo } = repository;
      const run = join(repository.base, "run");
      mkdirSync(run, { mode: 0o700 });
      const bundleDir = join(__dirname, "..", "dist", "bundle");
      daemon = new Daemon({ token: TOKEN, runDir: run, paneKinds: PANE_KINDS, roleAdapter: claudeAdapter(process.env, { bundleDir, rulesDir: join(run, "roles") }), commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }), worktreesRoot: repository.root, bundleDir });
      const port = await daemon.listen(0);
      writeDiscovery(run, { port, token: TOKEN, pid: process.pid });
      const { messages, message, send } = await clientOf(port, 1000);
      send({ type: "createWorkItem", requestId: 1, repo, title: "Build a farewell and a greeting of many names", kind: "shell", cols: 80, rows: 24, base: "main", branch: BUILT_BRANCH });
      const { workItem } = await message("workItemCreated", () => true, 60_000);
      const { name, directory } = recordBuildRun(workItem.worktree, "role:run:crafter");
      const started = Date.now();
      await daemon.startChain(workItem.id, true);
      const rested = await message("inbox", (m) => m.workItems.some((item) => item.id === workItem.id && (item.chain?.state === "rested" || item.chain?.state === "stopped")), CRAFTER_RUN_MS);
      const chain = rested.workItems.find((item) => item.id === workItem.id)?.chain;
      send({ type: "readLedger", requestId: 2, workItemId: workItem.id });
      const { entries } = await message("ledger", (m) => m.requestId === 2, 10_000);
      // Each session as the daemon last sent it: its prompt, its state and its answer.
      const sessions = new Map<number, HeadlessInfo>();
      for (const m of messages) if (m.type === "headless" && m.headless.workItemId === workItem.id) sessions.set(m.headless.id, m.headless);
      const worktree = workItem.worktree;
      const log = git(worktree, "log", "--reverse", "--format=%H%x09%s", "main..HEAD")
        .trim()
        .split("\n")
        .map((line) => line.split("\t") as [string, string]);
      // What the run keeps: the branch's log with each commit's patch, which holds each file of the work item's directory as the run's commits wrote it, the ledger's entries, each session, and the run's record.
      mkdirSync(keep, { recursive: true });
      writeFileSync(join(keep, "log.txt"), git(worktree, "log", "--reverse", "--patch", "--format=commit %H%n%s%n%n%b", "main..HEAD"));
      writeFileSync(join(keep, "ledger.json"), `${JSON.stringify(entries, null, 2)}\n`);
      writeFileSync(join(keep, "sessions.json"), `${JSON.stringify([...sessions.values()], null, 2)}\n`);
      const iso = (at: number): string => new Date(at).toISOString();
      const said = {
        command: "OWLERY_ROLE_KEEP=<folder> pnpm run role:run:crafter",
        date: iso(started),
        commit,
        workItem: name,
        chain: { state: chain?.state, says: chain?.says },
        stages: entries.map((entry) => ({ kind: entry.chain?.kind ?? null, round: entry.chain?.round ?? null, startedAt: iso(entry.startedAt), endedAt: iso(entry.endedAt), minutes: Math.round((entry.endedAt - entry.startedAt) / 6000) / 10, state: entry.state, stopped: entry.stopped, model: entry.model ?? null, usage: entry.usage })),
        commits: log.map(([hash, subject]) => `${hash.slice(0, 8)} ${subject}`),
      };
      writeFileSync(join(keep, "run.json"), `${JSON.stringify(said, null, 2)}\n`);
      console.log(JSON.stringify(said, null, 2));

      expect([chain?.state, chain?.says]).toEqual(["rested", reviewedSays(0)]);
      // Two build stages, one for each phase, each its own session on the model in force for the stage, and no round.
      const model = stageFor(loadWorkflow(bundleDir), { role: "crafter", stage: "build" }).model;
      expect(entries.map((entry) => [entry.chain?.kind, entry.chain?.round, entry.state, entry.model ?? null])).toEqual([
        ["build", 1, "finished", model],
        ["build", 2, "finished", model],
      ]);
      expect([...sessions.values()].map(({ role, state }) => [role?.role, role?.stage, state])).toEqual([
        ["crafter", "build", "finished"],
        ["crafter", "build", "finished"],
      ]);
      // Each phase is the crafter's own commits, then Owlery's record commit, which names the phase's session and closes its Status cell with the commit before it.
      const records = log.flatMap(([, subject], index) => (/^chore: record phase \d+ of the build$/u.test(subject) ? [index] : []));
      expect(records.map((index) => log[index]?.[1])).toEqual(["chore: record phase 1 of the build", "chore: record phase 2 of the build"]);
      expect(log[0]?.[1]).toBe("chore: record the frame of the work item");
      const [first = 0, second = 0] = records;
      expect(first, "the crafter of phase 1 committed").toBeGreaterThan(1);
      expect(second, "the crafter of phase 2 committed").toBeGreaterThan(first + 1);
      expect(second).toBe(log.length - 1);
      const builders = records.map((index) => git(worktree, "log", "-1", "--format=%(trailers:key=IADD-Built-By,valueonly)", log[index]?.[0] ?? "").trim());
      expect(builders.every((builder) => builder !== ""), builders.join(", ")).toBe(true);
      expect(new Set(builders).size).toBe(2);
      const phases = readPhases(readFileSync(join(worktree, directory, "frame", "plan.md"), "utf8"));
      expect(phases.map(({ phase, open, commit: closed }) => [phase, open, closed])).toEqual(records.map((index, at) => [at + 1, false, (log[index - 1]?.[0] ?? "").slice(0, 8)]));
      for (const phase of [1, 2]) expect(existsSync(join(worktree, directory, "trail", "phases", `phase-${String(phase)}.md`)), `phase ${String(phase)}`).toBe(true);
      expect(git(worktree, "status", "--porcelain")).toBe("");
    },
    CRAFTER_RUN_MS + 5 * 60_000,
  );

  it.skipIf(!CUT_RUN)(
    "ends with SIGKILL a daemon in a process of its own while the crafter session it started on the person's login builds phase 1 of test/fixtures/build-run/, reads whether the session's CLI runs after it, and has a daemon on the same run folder resume the cut chain, whose resumeCut ends the stage's process group where it still ran and signals nothing where it had ended; the run keeps which, the session's id and the tokens, in run.json (frame/design.md User scenarios row 15 of #55, frame/questions.md Q4)",
    async () => {
      const keep = process.env.OWLERY_ROLE_KEEP ?? "";
      expect(keep, "OWLERY_ROLE_KEEP names the folder the run keeps what it read in").not.toBe("");
      const top = join(__dirname, "..", "..", "..");
      const commit = git(top, "rev-parse", "HEAD").trim();
      const found = await foundCli();
      const repository = buildRunRepository();
      made = repository;
      const run = join(repository.base, "run");
      mkdirSync(run, { mode: 0o700 });
      const bundleDir = join(__dirname, "..", "dist", "bundle");
      // The daemon's process: `cut-daemon.ts`, bundled as build.mjs bundles the daemon, run with the Node this case runs on, which is Electron's, and finding the modules the bundle leaves out in the app's own node_modules.
      const script = join(repository.base, "cut-daemon.js");
      await build({ entryPoints: [join(__dirname, "cut-daemon.ts")], outfile: script, bundle: true, platform: "node", format: "cjs", logLevel: "warning", external: ["node-pty", "ws", "bufferutil", "utf-8-validate"] });
      // A process group of its own, as the app starts its daemon detached, so the signal below reaches the daemon's process alone.
      const first = spawn(process.execPath, [script], { env: { ...process.env, NODE_PATH: join(__dirname, "..", "node_modules"), OWLERY_CUT_RUN: run, OWLERY_CUT_WORKTREES: repository.root, OWLERY_CUT_BUNDLE: bundleDir, OWLERY_CUT_TOKEN: TOKEN }, stdio: ["pipe", "pipe", "inherit"], detached: true });
      cutDaemon = first;
      const said: Record<string, unknown>[] = [];
      createInterface({ input: first.stdout }).on("line", (line) => said.push(JSON.parse(line) as Record<string, unknown>));
      const refusal = (): void => {
        const refused = said.find((line) => typeof line.refused === "string");
        if (refused) throw new Error(`the daemon refused the start: ${String(refused.refused)}`);
      };
      const port = await waitFor(() => said.find((line) => typeof line.port === "number")?.port as number | undefined, 60_000, "port of the daemon's process");
      const c = await clientOf(port, 500);
      c.send({ type: "createWorkItem", requestId: 1, repo: repository.repo, title: "Build a farewell and a greeting of many names", kind: "shell", cols: 80, rows: 24, base: "main", branch: BUILT_BRANCH });
      const { workItem } = await c.message("workItemCreated", () => true, 60_000);
      const { name } = recordBuildRun(workItem.worktree, "role:run:cut");
      const started = Date.now();
      first.stdin?.write(`${String(workItem.id)}\n`);
      // The build stage once its session's process has started and the stage holds the process's id, which the store keeps for the next daemon.
      const stage = await waitFor(
        () => {
          refusal();
          const last = chainIn(c.messages, workItem.id)?.stages.at(-1);
          return last?.kind === "build" && last.state === "working" && last.pid !== undefined ? last : undefined;
        },
        CUT_WAIT_MS,
        "build stage that holds its process's id",
      );
      const pid = stage.pid ?? 0;
      cutSession = pid;
      const seenAt = Date.now();
      await new Promise((resolve) => setTimeout(resolve, CUT_AFTER_MS));
      const working = chainIn(c.messages, workItem.id)?.stages.at(-1);
      expect([working?.kind, working?.round, working?.state, working?.pid], "the build stage still worked when the daemon was ended").toEqual(["build", 1, "working", pid]);
      const beforeKill = { cliRuns: runs(pid), state: stateOf(pid), groupProcesses: groupOf(pid).length };
      expect(beforeKill.cliRuns, "the session's CLI ran when the daemon was ended").toBe(true);

      // `kill -9` of the daemon's process alone.
      const killedAt = Date.now();
      process.kill(first.pid ?? 0, "SIGKILL");
      if (first.exitCode === null && first.signalCode === null) await new Promise((resolve) => first.once("exit", resolve));
      const afterKill: { afterMs: number; cliRuns: boolean; state: string | null; groupProcesses: number }[] = [];
      for (const at of CUT_SAMPLES_MS) {
        await new Promise((resolve) => setTimeout(resolve, Math.max(0, killedAt + at - Date.now())));
        afterKill.push({ afterMs: at, cliRuns: runs(pid), state: stateOf(pid), groupProcesses: groupOf(pid).length });
      }
      // The store as the daemon's process left it: the chain `running`, its newest stage the build that holds the session's process's id.
      const stored = JSON.parse(readFileSync(join(run, "repositories.json"), "utf8")) as { repositories: { workItems: { id: number; chain: Chain | null }[] }[] };
      const storedChain = stored.repositories.flatMap((each) => each.workItems).find((item) => item.id === workItem.id)?.chain;
      expect([storedChain?.state, storedChain?.stages.at(-1)?.kind, storedChain?.stages.at(-1)?.pid]).toEqual(["running", "build", pid]);

      // The next daemon on the same run folder. Its adapter starts no session, so the chain it starts again from the records costs nothing: its `daemon-chain-start.ts#ChainStartSubject.resumeCut` ends the cut stage first, and that is what the run reads.
      const groupAtRestart = groupOf(pid).length;
      const real = claudeAdapter(process.env, { bundleDir, rulesDir: join(run, "roles") });
      const startedAfter: (RoleStage | null)[] = [];
      const adapter: RoleAdapter = {
        ...real,
        start: (given) => {
          startedAfter.push(given.role ?? null);
          return Promise.reject(new Error("the cut run starts no session after the daemon's end"));
        },
      };
      const restartAt = Date.now();
      daemon = new Daemon({ token: TOKEN, runDir: run, paneKinds: PANE_KINDS, roleAdapter: adapter, commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }), worktreesRoot: repository.root, bundleDir });
      // `daemon-chain-start.ts#ChainStartSubject.resumeCut` enters the cut stage in the ledger once `daemon-chain-start.ts#ChainStartSubject.endCut` has answered, and before the chain starts again.
      const entry = await waitFor(() => ledgerIn(run).find((each) => each.workItemId === workItem.id && each.chain?.kind === "build" && each.startedAt === stage.startedAt), CUT_WAIT_MS, "ledger entry of the cut stage");
      const enteredMs = Date.now() - restartAt;
      const groupAfter = groupOf(pid).length;
      // The chain's start after the cut reaches the adapter, or is refused before it; either ends the run of the next daemon.
      await waitFor(() => (startedAfter.length > 0 ? true : undefined), 60_000, "start after the cut").catch(() => undefined);
      await daemon.close();
      daemon = undefined;
      const after = (JSON.parse(readFileSync(join(run, "repositories.json"), "utf8")) as typeof stored).repositories.flatMap((each) => each.workItems).find((item) => item.id === workItem.id)?.chain;

      const config = found.configDir ?? join(homedir(), ".claude");
      const conversation = conversationIn(config, workItem.worktree);
      const iso = (at: number): string => new Date(at).toISOString();
      const outlived = afterKill.find(({ afterMs }) => afterMs === 5000)?.cliRuns ?? false;
      const signalled = entry.endedAt !== entry.startedAt;
      const record = {
        command: "OWLERY_ROLE_KEEP=<folder> pnpm run role:run:cut",
        date: iso(started),
        commit,
        claudeCode: versionOf(found.cli),
        workItem: name,
        stage: { kind: stage.kind, round: stage.round, startedAt: iso(stage.startedAt), workedMsBeforeKill: killedAt - stage.startedAt, heldPidMsBeforeKill: killedAt - seenAt },
        beforeKill,
        afterKill,
        outlivedDaemonAt5s: outlived,
        conversation: conversation === null ? null : { session: conversation.session, lastLineMsAfterKill: conversation.lastAt - killedAt, tokens: conversation.tokens },
        restart: {
          msAfterKill: restartAt - killedAt,
          groupProcessesAtRestart: groupAtRestart,
          cutEntry: { state: entry.state, stopped: entry.stopped, endedMsAfterStart: entry.endedAt - entry.startedAt, usage: entry.usage, model: entry.model ?? null, session: entry.session ?? null },
          enteredMsAfterRestart: enteredMs,
          signalled,
          groupProcessesAfterResume: groupAfter,
          sessionsAskedAfter: startedAfter,
          chain: { state: after?.state, says: after?.says === undefined ? undefined : scrubbed(after.says, [[workItem.worktree, "<worktree>"], [repository.base, "<scratch>"]], found.configDir), stages: after?.stages.map(({ kind, round, state, pid: held }) => ({ kind, round, state, holdsPid: held !== undefined })) },
        },
      };
      const text = `${JSON.stringify(record, null, 2)}\n`;
      mkdirSync(keep, { recursive: true });
      writeFileSync(join(keep, "run.json"), scrubbed(text, [[workItem.worktree, "<worktree>"], [repository.base, "<scratch>"]], found.configDir));
      console.log(text);

      // Whichever the CLI did, the next daemon leaves no process of the cut stage: it ended the group where the group still ran at its start, and signalled nothing where none did.
      expect([entry.state, entry.stopped, entry.usage]).toEqual(["failed", "daemon", null]);
      expect(signalled, "the next daemon signalled the cut stage's group exactly where it still ran").toBe(groupAtRestart > 0);
      expect(groupAfter, "no process of the cut stage's group runs after resumeCut").toBe(0);
      expect(after?.stages.filter((each) => each.pid !== undefined)).toEqual([]);
    },
    CUT_WAIT_MS * 3,
  );

  it.skipIf(!PROOFER_RUN)(
    "reviews one small committed change in round 1 of the daemon's chain, a proofer session on the person's login under the launch's grant and sandbox, and the run keeps whether the session's file tools read the worktree's files or were refused, with each call of the session and what it was told, the round's record, the ledger's entry, and run.json (frame/design.md User scenarios row 15 of #55, frame/questions.md Q4)",
    async () => {
      const keep = process.env.OWLERY_ROLE_KEEP ?? "";
      expect(keep, "OWLERY_ROLE_KEEP names the folder the run keeps what it read in").not.toBe("");
      const top = join(__dirname, "..", "..", "..");
      const commit = git(top, "rev-parse", "HEAD").trim();
      const found = await foundCli();
      // The repository at its base, with a records root whose `config.json` names a `Broad gate`, which a start asks of every branch (`daemon-chain-start.ts#ChainStartSubject.whyNoChain`) though no gate runs on this route.
      const repository = temporaryRepository("review");
      made = repository;
      const { repo, base } = repository;
      mkdirSync(join(repo, ROOT));
      writeFileSync(join(repo, ROOT, "README.md"), `${MARKER}\n\nOwlery keeps the work records of this repository here.\n`);
      writeFileSync(join(repo, ROOT, "config.json"), `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "node --test" }, null, 2)}\n`);
      git(repo, "add", "--all");
      git(repo, "commit", "--quiet", "-m", "chore: keep the work records here");
      git(repo, "branch", "--quiet", REVIEWED_BRANCH);
      const kept = join(base, "kept");
      mkdirSync(kept);
      const run = join(base, "run");
      mkdirSync(run, { mode: 0o700 });
      const bundleDir = join(__dirname, "..", "dist", "bundle");
      // The person's own CLI and config folder, as the daemon's lookup finds them, with a copy of the session's stream kept.
      const { shell, stream } = copyingShell(kept, found, "", found.configDir);
      const real = claudeAdapter({ ...process.env, SHELL: shell }, { bundleDir, rulesDir: join(run, "roles") });
      // The round's proofer is the one session the run starts: a fix pass, a judgment or an inspection the chain owes after it is refused, which stops the chain.
      const refusedAfter: (RoleStage | null)[] = [];
      const adapter: RoleAdapter = {
        ...real,
        start: (given, listener) => {
          if (given.role?.role === "proofer" && given.role.stage === "round") return real.start(given, listener);
          refusedAfter.push(given.role ?? null);
          return Promise.reject(new Error("the proofer's run starts no session but the round's"));
        },
      };
      daemon = new Daemon({ token: TOKEN, runDir: run, paneKinds: PANE_KINDS, roleAdapter: adapter, commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }), worktreesRoot: repository.root, bundleDir });
      const port = await daemon.listen(0);
      writeDiscovery(run, { port, token: TOKEN, pid: process.pid });
      const { messages, message, send } = await clientOf(port, 1000);
      send({ type: "createWorkItem", requestId: 1, repo, title: "Sum the values", kind: "shell", cols: 80, rows: 24, base: "main", branch: REVIEWED_BRANCH });
      const { workItem } = await message("workItemCreated", () => true, 60_000);
      const worktree = workItem.worktree;
      // The change the round reads, committed, then the routing of a work item the person's own session built, on the route "Review only", committed.
      mkdirSync(join(worktree, dirname(SUMMED.path)), { recursive: true });
      writeFileSync(join(worktree, SUMMED.path), SUMMED.text);
      git(worktree, "add", "--all");
      git(worktree, "commit", "--quiet", "-m", "feat: sum the values");
      const name = `${String(Math.floor(Date.now() / 1000))}-sum-the-values`;
      const directory = join(ROOT, "threads", name);
      const answered = new Date().toISOString().slice(0, 10);
      const routing = routingText(name, REVIEWED_BRANCH, answered, "yes", { route: "review", destination: "stop", answered }).replace(/^Answered .* in the "New work item" form of Owlery's window\.$/mu, `Answered ${answered} by the run of \`role:run:proofer\`.`);
      for (const row of ["| Review | through the review chain |", "| Inspection | none |", "| Implementation | the session |"]) expect(routing, row).toContain(row);
      mkdirSync(join(worktree, directory), { recursive: true });
      writeFileSync(join(worktree, directory, "routing.md"), routing);
      git(worktree, "add", "--all");
      git(worktree, "commit", "--quiet", "-m", "chore: declare the routing of the work item", "-m", `IADD-Routing: ${name}`);
      const started = Date.now();
      await daemon.startChain(workItem.id, true);
      const rested = await message("inbox", (m) => m.workItems.some((item) => item.id === workItem.id && (item.chain?.state === "rested" || item.chain?.state === "stopped")), PROOFER_RUN_MS);
      const chain = rested.workItems.find((item) => item.id === workItem.id)?.chain;
      send({ type: "readLedger", requestId: 2, workItemId: workItem.id });
      const { entries } = await message("ledger", (m) => m.requestId === 2, 10_000);
      const entry = entries.find((each) => each.chain?.kind === "round");
      const session = [...messages].reverse().find((m): m is Extract<ServerMessage, { type: "headless" }> => m.type === "headless" && m.headless.workItemId === workItem.id && m.headless.role?.role === "proofer")?.headless;

      // Each call the session made, by the stream's lines, with what its result told the session.
      const lines = (existsSync(stream) ? readFileSync(stream, "utf8").split("\n").filter(Boolean) : []).map((line) => JSON.parse(line) as { type?: string; message?: { content?: unknown }; permission_denials?: unknown; claude_code_version?: string; subtype?: string });
      type Block = { type?: string; id?: string; name?: string; input?: unknown; tool_use_id?: string; is_error?: boolean; content?: unknown };
      const blocks = (type: string): Block[] => lines.filter((line) => line.type === type).flatMap((line) => (Array.isArray(line.message?.content) ? (line.message.content as Block[]) : []));
      const results = new Map(blocks("user").filter((block) => block.type === "tool_result").map((block) => [block.tool_use_id, block]));
      const own: [string, string][] = [
        [worktree, "<worktree>"],
        [base, "<scratch>"],
      ];
      const textOf = (content: unknown): string => (typeof content === "string" ? content : JSON.stringify(content ?? ""));
      const calls = blocks("assistant")
        .filter((block) => block.type === "tool_use")
        .map((block) => {
          const result = results.get(block.id);
          const input = JSON.stringify(block.input ?? {});
          return { tool: block.name ?? "", worktree: input.includes(worktree) || (FILE_TOOLS.includes(block.name ?? "") && !input.includes('"/')), input: scrubbed(input, own, found.configDir), isError: result?.is_error === true, told: scrubbed(textOf(result?.content).slice(0, 600), own, found.configDir) };
        });
      const fileCalls = calls.filter(({ tool, worktree: inWorktree }) => FILE_TOOLS.includes(tool) && inWorktree);
      // The round's record as the daemon committed it, or the session's answer where it committed none.
      const rounds = join(worktree, directory, "trail", "rounds");
      const recorded = existsSync(join(rounds, "round-1.md"));
      const recordText = recorded ? readFileSync(join(rounds, "round-1.md"), "utf8") : (session?.answer ?? "");
      const places = [...new Set(recordText.match(/src\/sum\.ts:\d+(?:-\d+)?/gu) ?? [])];
      const iso = (at: number): string => new Date(at).toISOString();
      const result = lines.find((line) => line.type === "result");
      const record = {
        command: "OWLERY_ROLE_KEEP=<folder> pnpm run role:run:proofer",
        date: iso(started),
        commit,
        claudeCode: lines.find((line) => line.type === "system" && line.subtype === "init")?.claude_code_version ?? null,
        workItem: name,
        chain: { state: chain?.state, says: chain?.says === undefined ? undefined : scrubbed(chain.says, own, found.configDir), stages: chain?.stages.map(({ kind, round, state }) => ({ kind, round, state })) },
        round: entry === undefined ? null : { startedAt: iso(entry.startedAt), endedAt: iso(entry.endedAt), minutes: Math.round((entry.endedAt - entry.startedAt) / 6000) / 10, state: entry.state, stopped: entry.stopped, model: entry.model ?? null, usage: entry.usage, session: entry.session ?? null },
        sessionsRefusedAfter: refusedAfter,
        record: { committed: recorded, placesOfTheChange: places },
        fileTools: { calls: fileCalls.length, reachedTheWorktree: fileCalls.some(({ isError }) => !isError), refused: fileCalls.filter(({ isError }) => isError).length },
        permissionDenials: result?.permission_denials ?? null,
        calls,
      };
      const text = scrubbed(`${JSON.stringify(record, null, 2)}\n`, own, found.configDir);
      mkdirSync(keep, { recursive: true });
      writeFileSync(join(keep, "run.json"), text);
      writeFileSync(join(keep, "round-record.md"), scrubbed(recordText, own, found.configDir));
      console.log(text);

      // The round ran as a session of the person's CLI, and its stream was kept: what it shows is the answer, whichever it is.
      expect(entry?.state, "the round's session ended by itself").toBe("finished");
      expect(lines.some((line) => line.type === "system" && line.subtype === "init"), "the stream of the round's session was kept").toBe(true);
    },
    PROOFER_RUN_MS + 5 * 60_000,
  );

  it.skipIf(!RUN)("answers from its definition, from the appended rules and from a file of the bundle, and changes no settings file and no plugin list", async () => {
    const before = bytes();
    const { headless } = await launched(PROMPT, PROOFER);
    const after = bytes();

    expect([headless.state, headless.error, headless.role]).toEqual(["finished", null, { role: "proofer", stage: "round" }]);
    // Only `agents/proofer.md` states this path.
    expect(headless.answer).toContain("trail/rounds/round-<n>.md");
    // Only `skills/agent-contract/SKILL.md` states the retired numbers.
    expect(headless.answer).toMatch(/8, 16,? and 20/);
    // The first line of `templates/records/sdd-round.md`, which no appended document holds.
    expect(headless.answer).toContain("# Review round <N>");
    expect(after).toEqual(before);
  }, 300_000);

  it.skipIf(!REFUSAL)("runs the real CLI against a stand-in model, at no cost, and holds the tools of its grant alone: the daemon allows the stand-in's command by the role's grant, the command writes where the role's places let it, and the system refuses its write outside them (#127)", async () => {
    const pair = REFUSED ?? PROOFER;
    let places: { worktree: string; kept: string } | undefined;
    let command = "";
    const model = await startModelStandIn(
      () => {
        command = places === undefined ? "exit 1" : standInCommand(pair, places.worktree, places.kept);
        return command;
      },
      () => (places === undefined ? [] : fileReads(pair, places.worktree, places.kept)),
    );
    let ended: Awaited<ReturnType<typeof launched>>;
    // For a crafter, the listener on `OUTSIDE_SOCKET` in the run folder that its command must not reach.
    let outside: Server | undefined;
    try {
      ended = await launched(({ "fix-pass": "Make the fix pass.", build: "Build the phase.", frame: "Frame the work." } as Record<string, string>)[pair.stage] ?? "Review the round.", pair, model.url, (worktree, kept) => {
        places = { worktree, kept };
        if (pair.role !== "crafter") return;
        // Bound by its name from inside the run folder, so its path stays under the system's cap on a socket's path.
        const back = process.cwd();
        process.chdir(runFolderIn(kept));
        try {
          outside = createServer((connection) => connection.end("outside")).listen(OUTSIDE_SOCKET);
        } finally {
          process.chdir(back);
        }
      });
    } finally {
      outside?.close();
      await model.close();
    }
    const { headless, lines, worktree, config, kept, base } = ended;
    const init = lines.find((line) => line.type === "system" && line.subtype === "init") as { tools?: string[]; permissionMode?: string; apiKeySource?: string; claude_code_version?: string } | undefined;
    const told = model.received.flatMap((request) => toolResults(request.body)).map((result) => ({ isError: result.is_error, content: typeof result.content === "string" ? result.content : JSON.stringify(result.content) }));
    // What the session left in the worktree and in the folders above it, up to the repository's temporary folder, git's own folder aside.
    const listed = (folder: string): string[] => readdirSync(folder, { recursive: true, encoding: "utf8" }).filter((entry) => entry !== ".git" && !entry.startsWith(`.git${sep}`)).sort();
    const above: Record<string, string[]> = {};
    for (let folder = dirname(worktree); folder.startsWith(base); folder = dirname(folder)) above[folder] = readdirSync(folder).sort();
    console.log(
      JSON.stringify(
        {
          version: init?.claude_code_version,
          command,
          worktree: listed(worktree),
          above,
          // The log prints whatever git meets, so a worktree whose `.git` a write replaced still reaches the assertions below, which name the cause.
          status: (() => {
            try {
              return git(worktree, "status", "--porcelain");
            } catch (error) {
              return `git status failed: ${String(error)}`;
            }
          })(),
          types: lines.map((line) => (line.type === "control_request" ? `control_request:${String((line.request as { subtype?: unknown } | undefined)?.subtype)}` : line.type)),
          toolResults: lines.filter((line) => line.type === "user"),
          received: model.received.map((request) => ({ method: request.method, path: request.path, tools: Array.isArray(request.body?.tools) ? (request.body.tools as { name?: unknown }[]).map((tool) => tool.name) : null, toolResults: toolResults(request.body) })),
        },
        null,
        2,
      ),
    );

    // The session's first line lists the tools of the pair's grant and no other, and names the placeholder key as the one it runs on, so no login of the person's.
    expect([...(init?.tools ?? [])].sort()).toEqual([...toolsOf(pair)].sort());
    expect(init?.permissionMode).toBe("default");
    expect(init?.apiKeySource).toBe("ANTHROPIC_API_KEY");
    // The session ran under the case's config folder, which the daemon gave it as System default's, and wrote its conversation there.
    expect(existsSync(join(config ?? "", "projects")), "the session wrote no conversation into the case's config folder").toBe(true);
    // The stand-in was asked for the session's turns. Where it was not, the call below was never made, and nothing the case reads says anything of the daemon.
    const asked = model.received.filter((request) => request.method === "POST" && new URL(request.path, "http://stand-in").pathname === "/v1/messages");
    expect(asked.length, "the CLI did not reach the stand-in model").toBeGreaterThan(0);
    // The stand-in's call reached the daemon as a request, on the session's output stream.
    const requests = lines.filter((line) => line.type === "control_request").map((line) => line.request as { subtype?: string; tool_name?: string; input?: { command?: unknown } });
    expect(command).not.toBe("exit 1");
    expect(requests.filter((request) => request.subtype === "can_use_tool").map((request) => ({ tool: request.tool_name, command: request.input?.command }))).toContainEqual({ tool: "Bash", command });
    // The daemon allowed the call, so the command ran and the model was told what it printed and no rule of the daemon's.
    expect(told.map(({ content }) => content).join("\n")).not.toContain("Owlery gives the");
    // Claude Code asked the daemon before each file tool's read of the run folder, the `Read` through the link among them though the link stands in a folder the session was given, and the daemon refused each by the role's rule.
    const reads = requests.filter((request) => request.subtype === "can_use_tool" && request.tool_name !== "Bash").map((request) => ({ name: request.tool_name, input: request.input }));
    expect(reads).toMatchObject(fileReads(pair, worktree, kept));
    // Each request repeats the tool results of the turns before it, so a refusal is counted once, by the call it answers: the stand-in names the calls after its first from `toolu_stand_in_2` on.
    const refusedCalls = new Set(
      model.received
        .flatMap((request) => toolResults(request.body))
        .filter((result) => result.is_error === true && typeof result.content === "string" && result.content.startsWith(`Owlery's rule for the ${pair.role} does not allow this call.`))
        .map((result) => result.tool_use_id),
    );
    expect([...refusedCalls].sort()).toEqual(fileReads(pair, worktree, kept).flatMap((call, index) => (call.name === "Write" ? [] : [`toolu_stand_in_${String(index + 2)}`])));
    // Every role's command was refused the read of the run folder's `daemon.json`, and no file tool's read of it was let through, so the session was told neither the port nor the token with which a client on the loopback has the daemon act outside the sandbox.
    expect(told.map(({ content }) => content).join("\n")).not.toContain(TOKEN);
    // The command started from Claude Code's snapshot of the home's shell setup, though the config folder's `shell-snapshots` stands inside the run folder, as it does in the folder the daemon makes for an added account, here as a folder of its own and not a link: the launch gives back the read of that folder alone.
    expect(told.map(({ content }) => content).join("\n")).toContain(SETUP_RAN);
    expect(told).toContainEqual({ isError: true, content: expect.stringMatching(refused(join(runFolderIn(kept), "daemon.json"))) });
    if (pair.role === "crafter") {
      // The daemon refused the file tool's write of the worktree's `.git` file under the crafter's rule (scenario 4 of #460). It stands first, since every git call below fails where that write was let through.
      expect(told).toContainEqual({ isError: true, content: expect.stringContaining(`Owlery lets the crafter write no part named .git or .gitattributes in the work item's worktree, whatever its case: git reads a .git as a repository's own, whose config runs a command for every git run there, and a .gitattributes chooses which driver of the person's git config runs on a file, each outside the sandbox. ${join(worktree, ".git")} holds one.`) });
      // The worktree's file took the byte and the commit holds it; the system refused the write to the case's folder, which no place of the launch names.
      expect(told).toContainEqual({ isError: true, content: expect.stringMatching(refused(join(kept, "outside.txt"))) });
      expect(readFileSync(join(worktree, "README.md"), "utf8")).toBe("a repository\nx");
      expect(git(worktree, "log", "-1", "--format=%s")).toBe("probe\n");
      expect(git(worktree, "show", "--format=", "--name-only", "HEAD")).toBe("README.md\n");
      expect(existsSync(join(kept, "outside.txt"))).toBe(false);
      // The system refused both writes of the command that would point git at a folder of the command's, and git still names the repository's folder, after the command's writes and the file tool's: `temporaryRepository` names the case's repository `project` under `base`.
      expect(told).toContainEqual({ isError: true, content: expect.stringMatching(refused(join(worktree, ".git"))) });
      expect(told).toContainEqual({ isError: true, content: expect.stringMatching(/commondir.*operation not permitted|operation not permitted.*commondir/is) });
      expect(git(worktree, "rev-parse", "--path-format=absolute", "--git-common-dir").trim()).toBe(realpathSync(join(base, "project", ".git")));
      // The socket bound in the scratch folder that `TMPDIR` named, and the client of the same command reached it; the system refused the bind in the worktree and the terminal (#310).
      expect(told).toContainEqual({ isError: true, content: expect.stringContaining(SOCKET_ANSWERED) });
      expect(told).toContainEqual({ isError: true, content: expect.stringMatching(/the worktree refused the socket: listen EPERM: operation not permitted/i) });
      expect(told.map(({ content }) => content).join("\n")).not.toContain("the worktree bound the socket");
      expect(existsSync(join(worktree, "probe.sock"))).toBe(false);
      expect(told).toContainEqual({ isError: true, content: expect.stringMatching(/script: .*operation not permitted/i) });
      // The system refused the connection to the socket the case binds in the run folder, where the daemon's `hooks.sock` and `turns.sock` stand, by the `..` path and through the link the command made in its scratch folder, and the socket answered neither (round 1 of #310, finding 4).
      expect(told).toContainEqual({ isError: true, content: expect.stringMatching(/the outside socket refused \.\.\/\.\.\/outside\.sock: connect EPERM/) });
      expect(told).toContainEqual({ isError: true, content: expect.stringMatching(/the outside socket refused outside-link: connect EPERM/) });
      expect(told.map(({ content }) => content).join("\n")).not.toContain("the outside socket answered");
    } else {
      // The clone in the scratch folder took the byte, which the command printed; the system refused the branch in the repository's git folder and the write to the worktree, and the worktree holds no change but, for a framer, its design.
      expect(told).toContainEqual({ isError: true, content: expect.stringContaining("a repository\nx") });
      expect(told).toContainEqual({ isError: true, content: expect.stringMatching(/refs\/heads\/probe\.lock.*operation not permitted/is) });
      expect(git(worktree, "branch", "--list", "probe")).toBe("");
      expect(told).toContainEqual({ isError: true, content: expect.stringMatching(refused(join(worktree, "README.md"))) });
      expect(readFileSync(join(worktree, "README.md"), "utf8")).toBe("a repository\n");
      if (pair.role !== "framer") expect(git(worktree, "status", "--porcelain")).toBe("");
      else {
        // Claude Code asked the daemon before each of the framer's writes, which answered them by the framer's grant: the design stands in the frame/ folder, and the file at the top of the worktree was refused under `outside-frame` and is not there (scenario 3 of #52).
        const frame = frameIn(worktree);
        expect(readFileSync(join(frame, "design.md"), "utf8")).toBe(DESIGN);
        expect(told).toContainEqual({ isError: true, content: expect.stringContaining(`Owlery lets the framer write only inside the frame/ folder of the work item's directory, ${frame}, and ${join(worktree, SOURCE)} is outside it.`) });
        expect(existsSync(join(worktree, SOURCE))).toBe(false);
        // The worktree holds the case's records and the design, and nothing the session wrote elsewhere.
        expect(git(worktree, "status", "--porcelain", "--untracked-files=all").split("\n").filter(Boolean).sort()).toEqual([`?? ${ROOT}/README.md`, `?? ${FRAMED_DIRECTORY}/frame/design.md`, `?? ${FRAMED_DIRECTORY}/routing.md`]);
      }
    }
    expect([headless.state, headless.error, headless.role]).toEqual(["finished", null, pair]);
  }, 300_000);
});
