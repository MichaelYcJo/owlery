// The daemon process. The app starts it detached, with Electron's Node, so it
// outlives the app; it exits by itself once no session is alive, no headless
// session is working, no window is connected and it waits for nothing that
// goes on without the person, or has waited for that alone for as long as it
// may (./stay). On macOS it keeps the Mac
// from idle sleep while an agent works, and its display awake while a heavy
// command holds a turn on the machine. It writes a line to its log when it
// stops, and one when it starts where the daemon before it ended without
// stopping (./stop-record). A stop ends the process within a limit
// (./stop-limit), also where a call holds its thread (./held-stop). One daemon runs on a run folder: a second one that
// starts there exits and writes nothing but a line to its log
// (./run-folder-hold).
import { randomBytes } from "node:crypto";
import { mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { claudeAdapter } from "./adapters/claude";
import { writeStatusLineSettings } from "./adapters/claude-status-line";
import { takeSignature } from "./claude-program";
import { eventsTo, HookServer, hookSettings, paneCommands, setupPaneCommand, writeHookSettings } from "./hooks";
import { carriedIn, writePaneChain, writeRunner } from "./pane-chain";
import { Daemon } from "./daemon";
import { buildOf, readDiscovery, readyOf, writeDiscovery } from "./discovery";
import { startersIn } from "./git-programs";
import { holdAwakeFor, wakeDisplayFor } from "./keep-awake";
import { type MachineReader, readMachine, turnReading } from "./machine";
import { startHeldStop } from "./held-stop";
import { stopWithin } from "./stop-limit";
import { endedLine, recordErrors, type StopCause, stopRecord } from "./stop-record";
import { TURN_SOCKET, TurnServer } from "./turn-socket";
import { worktreesRoot } from "./worktrees";
import { PANE_KINDS } from "./pane-kinds";
import { notifierOf, takeNotifierText } from "./notifier";
import { earlierEnded, HELD_EXIT, heldSays, holdRunFolder } from "./run-folder-hold";
import { loadWorkflow } from "./workflow";

/** The version `package.json` holds, which the build writes in place of this name (build.mjs). */
declare const OWLERY_VERSION: string;

async function main(): Promise<void> {
  // Out of the environment before anything is started from it, so no pane and no session sees the program (./notifier).
  const notifier = notifierOf(takeNotifierText(process.env));
  const signature = takeSignature(process.env);
  const runDir = process.env.OWLERY_RUN_DIR;
  if (!runDir) {
    console.error("OWLERY_RUN_DIR is not set");
    process.exit(2);
  }
  // The machine is read once here, before anything is made, and a reading `OWLERY_MACHINE` holds that is none stops the start.
  let machine: MachineReader;
  try {
    machine = readMachine(process.env);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(2);
  }
  // The role bundle the build put beside this script holds the Owl Chain, the workflow a work item runs where neither its routing nor its
  // repository names another, and the definitions and documents a repository's own workflow names (./workflow-choice). It is loaded once
  // here, before anything is made, so a file the loader refuses stops the start with the file and the key named; each launch reads the
  // work item's workflow again, as it reads the bundle's documents (./workflow).
  if (process.argv[1] !== undefined) loadWorkflow(join(dirname(process.argv[1]), "bundle"));
  // Owlery's own directory, readable by the user alone, holds the file whose lock this daemon takes, the hook socket, the
  // settings files passed to `claude`, the discovery file, the repositories with their work items, the last look, the heavy decisions the person read, the choice of when to keep the Mac awake, the caps a person set on the machine, the times each block of a work item's record was first read at, the cost ledger, the rules files of role sessions, the scripts git starts a signing program by, the head and the chain command's launcher of a pane that carries the owl chain, the runner of heavy commands that a shell, a Claude Code pane and a worktree setup pane name and the turn socket it asks on, and under `chain/` what the chain command hands a pane's session.
  // ~/.claude is never written.
  mkdirSync(runDir, { recursive: true, mode: 0o700 });
  // Taken before this daemon writes any other file there, and kept until its process ends, so a daemon that finds the folder held leaves the
  // holder's files as they stand (./run-folder-hold). A lock that cannot be taken for another reason throws, and the start fails with its line.
  const hold = holdRunFolder(runDir);
  if (!hold.held) {
    console.error(heldSays(runDir, hold.holder));
    process.exit(HELD_EXIT);
  }
  const token = randomBytes(32).toString("hex");
  // The build of the script this process runs, taken once, before the daemon listens. The app compares it with the script it would start.
  const build = process.argv[1] === undefined ? undefined : buildOf(process.argv[1]);
  // Git starts the program that signs by a script of Owlery's in this folder, at a git in a linked worktree (./git-programs).
  startersIn(runDir);
  const hookSettingsFile = writeHookSettings(runDir);
  // Beside it, the settings a Claude Code pane takes where the daemon read the person's own status line: the hooks and Owlery's status line command (./adapters/claude-status-line).
  const statusLineFile = writeStatusLineSettings(runDir, hookSettings());
  // The build put the role bundle and the chain command beside this script. The launcher runs the command with the Node this process runs on, which is Electron's.
  const beside = process.argv[1] === undefined ? undefined : dirname(process.argv[1]);
  const carried = beside === undefined ? undefined : writePaneChain(runDir, { node: process.execPath, script: join(beside, "chain.js"), bundleDir: join(beside, "bundle") });
  // The runner of heavy commands, which the environment of a shell, a Claude Code pane and a worktree setup pane names in OWLERY_RUN, and a sign-in pane's does not, runs the chain command's `run` the same way.
  const runner = beside === undefined ? null : writeRunner(runDir, { node: process.execPath, script: join(beside, "chain.js") });
  const hooks = await HookServer.listen(join(runDir, "hooks.sock"));

  let turns: TurnServer | undefined;
  let stopping = false;
  // The line of the stop, written once, to the log, with the panes and the agents the daemon held when it began to stop (./stop-record).
  const record = stopRecord((line) => console.log(line), () => daemon.stopCounts());
  const stop = async (code: number, cause: StopCause): Promise<void> => {
    if (stopping) return;
    stopping = true;
    // Before anything is ended, so the counts are of what the stop ends.
    record(cause);
    // The stop's limit ends the process where the steps still wait then (./stop-limit), and a second thread where a call holds this one (./held-stop).
    await stopWithin(
      async () => {
        // The discovery file is removed only while it still names this process.
        if (readDiscovery(runDir)?.pid === process.pid) rmSync(join(runDir, "daemon.json"), { force: true });
        // A command that waits for its turn runs at once once the socket is gone.
        await turns?.close();
        await daemon.close();
        await hooks.close();
      },
      code,
      { log: (line) => console.log(line), ...(beside === undefined ? {} : { held: () => startHeldStop(join(beside, "held-stop.js"), (line) => console.log(line)) }) },
    );
  };

  // Every headless session is the user's own CLI, found once through their login shell. A role session loads the
  // role bundle the build put beside this script, and its rules file is written into the run folder, as is the program a crafter's git stores the records by.
  const roleAdapter = claudeAdapter(process.env, { bundleDir: beside === undefined ? undefined : join(beside, "bundle"), rulesDir: join(runDir, "roles"), version: OWLERY_VERSION, signature, ...(beside === undefined ? {} : { recordFilter: { node: process.execPath, script: join(beside, "record-filter.js") } }) });

  const daemon = new Daemon({
    token,
    // The repositories with their work items, the last look, the heavy decisions the person read, the choice of when to keep the Mac awake, the caps a person set on the machine, the times each block of a work item's record was first read at, the cost ledger and the runs of heavy commands sit beside the discovery file, and outlive this process.
    runDir,
    // The scratch folders an earlier daemon left go only once every daemon before this one has ended.
    earlierEnded: earlierEnded(hold, readDiscovery(runDir)?.pid),
    // The workflow a setup of the records place writes fetches the pull request check at this version's tag.
    version: OWLERY_VERSION,
    // The hold is a program of macOS, and watches this process so that it ends when the daemon ends, however it ends. On another platform the daemon holds nothing.
    holdAwake: process.platform === "darwin" ? holdAwakeFor(process.pid) : undefined,
    // A heavy command's start turns the display on, through the same program.
    wakeDisplay: process.platform === "darwin" ? wakeDisplayFor() : undefined,
    // The machine's memory, cores and disk, from which the daemon proposes its caps, or the reading `OWLERY_MACHINE` holds in their place.
    machine,
    // The cores and the load the turns on the machine read, from the same reader, so a broad gate that failed while the machine was over its load runs once more.
    ...turnReading(machine, worktreesRoot(process.env)),
    // The kinds a client may open; `commandFor` gives each its command.
    paneKinds: PANE_KINDS,
    // A Claude Code pane carries the owl chain where the folder it opens in holds Owlery's workflow, read at each launch.
    commandFor: paneCommands(process.env, hookSettingsFile, hooks.socketPath, carriedIn(carried), runner, statusLineFile, () => roleAdapter.aliasedCli?.() ?? null),
    // A setup pane's environment names the runner too, so a repository's setup can wait its turn, and the work item's ports.
    setupCommandFor: (text, id, ports) => setupPaneCommand(process.env, text, id, runner, ports),
    roleAdapter,
    // The same bundle gives each launch its work item's workflow, whose stage names the model under the person's default, and the Settings
    // dialog the Owl Chain's models.
    ...(beside === undefined ? {} : { bundleDir: join(beside, "bundle") }),
    // The files git ignores in a worktree are read in a thread of their own, so no window waits on it.
    ...(beside === undefined ? {} : { ignoredFilesScript: join(beside, "ignored-files.js") }),
    // Each repository's draft releases, and the runs at its tags, are read through the person's `gh` while a window is connected, for the inbox's group of them.
    draftReleases: true,
    // Each repository's kept records of the suite's failed runs are read while a window is connected, for the inbox's group of the cases that fail on this machine.
    failingCases: true,
    // Each open release's close is read and run through the person's `gh` and git, whether or not a window is connected.
    releaseClose: true,
    // At each open release's close, once its work has merged, one session of the orchestrator judges the release's number from the pull requests that merged, and the release takes it.
    releaseNumber: true,
    // The issues of each open release's milestone are read through the person's `gh` while a window is connected, for the release's row in the dialog "Open a release".
    releaseMilestones: true,
    // The app's program that shows a notification while no window is connected. A daemon started without `OWLERY_NOTIFIER` shows none.
    ...(notifier === undefined ? {} : { notifier }),
    onIdle: (cause) => void stop(0, cause),
  });
  // An error of the daemon's own code that nothing caught writes the stop's line before the process ends as it would have.
  recordErrors(process, record);
  // Each command a session runs through the runner, and each gate a pane's chain runs, asks the daemon's keeper for its turn on this socket, and a pane's chain command tells the daemon there the stage its session runs and when that stage ended, and asks there the route its work item stores, has the daemon keep the route the person answered in the pane, or has it commit a change of the route that waits.
  turns = await TurnServer.listen(join(runDir, TURN_SOCKET), daemon.turnGiver(), (line) => daemon.stageTold(line), { asked: (folder) => daemon.routeAsked(folder), kept: (line) => daemon.routeKept(line), commits: (line) => daemon.routeCommits(line) });
  // The prompt's event is held until the daemon has written the start snapshot of its turn; with OWLERY_DEBUG_HOOKS, each event's names are logged, and none of its values.
  hooks.onEvent(eventsTo(daemon, process.env.OWLERY_DEBUG_HOOKS === "1" ? (line) => console.log(line) : undefined));
  // What a pane's status line hands over is kept under the pane's account.
  hooks.onStatusLine((paneId, accountId, json) => daemon.statusLine(paneId, accountId, json));

  const port = await daemon.listen(0);
  // A `daemon.json` that still stands names a daemon that did not remove it: one that was killed, crashed or lost its Mac's power, where no daemon answers at its address with its token.
  const standing = readDiscovery(runDir);
  if (standing && standing.pid !== process.pid && (await readyOf(standing)) === undefined) console.log(endedLine(process.pid, new Date(), standing.pid));
  // Every process that signals the daemon takes its id from `daemon.json`, so the handlers are set before the file names it. A signal
  // that came between the write and the handlers met the system's default action, which ended the daemon with no stop line (issue #441).
  process.on("SIGTERM", () => void stop(0, "signal SIGTERM"));
  process.on("SIGINT", () => void stop(0, "signal SIGINT"));
  // The file names the script this process runs, which Node gives as an absolute path, so the app keeps the copy of a build's files that holds it (src/main/daemon-files.ts).
  writeDiscovery(runDir, { port, token, pid: process.pid, build, script: process.argv[1] });
  console.log(`owlery daemon ${process.pid} listening on 127.0.0.1:${port}`);
}

main().catch((error: unknown) => {
  // The message alone, in one line: the app shows the log's last line to the person as why the daemon did not start.
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
