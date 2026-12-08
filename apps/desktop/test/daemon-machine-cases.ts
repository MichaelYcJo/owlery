// What the files of the group "the caps on the machine" share: the start of a
// pane, the reading of the owner's Mac, a reader that gives it, a daemon
// given that reader with a work item and two clients, an adapter that notes
// each run it starts, the newest a client was told of a headless session,
// and the stored work items and repositories of a measure of the worktrees.
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { type DaemonOptions } from "../src/daemon/daemon";
import { type MachineReader } from "../src/daemon/machine";
import type { ServerMessage } from "../src/shared/protocol";
import type { MachineReading } from "../src/shared/protocol-machine";
import type { HeadlessInfo } from "../src/shared/protocol-sessions";
import { type branchedWorktree, temporaryRepository } from "./repositories";
import { cleanups, daemon, client, runFolderWithWorkItem, startedWith } from "./daemon-run";

/** An adapter that answers as the fake does, each event `delayMs` after the one before, and notes the prompt of each run it starts. */
export function noting(delayMs = 0) {
  const fake = fakeAdapter({ delayMs });
  const starts: string[] = [];
  const roleAdapter: RoleAdapter = { ...fake, start: (options, listener) => (starts.push(startedWith(options)), fake.start(options, listener)) };
  return { roleAdapter, starts };
}

/** The newest a client was told of a headless session. */
export const newest = (c: { messages: ServerMessage[] }, id: number): HeadlessInfo | undefined => c.messages.flatMap((m) => (m.type === "headless" && m.headless.id === id ? [m.headless] : [])).at(-1);

/** The size of a worktree a daemon of the case stored: 440 MB, at 1,024 bytes a kilobyte. */
export const MEASURED_KB = 429_688;
/** The stored work item of a place a case made, measured at `kilobytes` or not at all. */
export const storedAt = (id: number, title: string, place: Awaited<ReturnType<typeof branchedWorktree>>, kilobytes: number | null) => ({ id, title, branch: place.branch, worktree: place.worktree, createdAt: 1, baseCommit: place.baseCommit, baseBranch: place.baseBranch, pinned: false, muted: false, groupId: null, archivedAt: null, worktreeSize: kilobytes === null ? null : { kilobytes, measuredAt: 1 } });
/** The stored repository of a folder a case made, holding the work items given. */
export const storedIn = (id: number, folder: string, workItems: unknown[]) => ({ id, folder, name: null, icon: null, defaultBase: null, hidden: false, addedAt: 1, groups: [], workItems });

export const START = { type: "start", cols: 80, rows: 24 };
/** The owner's Mac as the framer's probe read it: 36 GB, 12 cores of which 6 are performance cores, and 25.1 GB free. */
export const READING: MachineReading = { memoryBytes: 38_654_705_664, cores: 12, performanceCores: 6, load: 3.9, disk: { freeBytes: 25_088_950_272, totalBytes: 494_384_795_648 } };

/** A reader that gives `READING` and notes the folder of each read. */
export function reader() {
  const reads: string[] = [];
  const machine: MachineReader = {
    read: (folder) => {
      reads.push(folder);
      return READING;
    },
    // No process of an agent is read: the fake adapter starts none, and a pane's measure is the case's own.
    memoryOf: () => Promise.resolve(new Map()),
    // No worktree is measured: a measure is the case's own.
    sizeOf: () => Promise.resolve(null),
  };
  return { machine, reads };
}

/** A daemon given a reader, with a work item, a run folder of its own and two clients, and panes whose process ends when a line arrives. */
export async function machined(options: Partial<DaemonOptions> = {}) {
  const { machine, reads } = reader();
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const { runDir } = await runFolderWithWorkItem(made, "Pane work");
  const { daemon: d, url } = await daemon({ runDir, worktreesRoot: made.root, machine, commandFor: () => ({ command: "/bin/sh", args: ["-c", "read line; exit 0"], env: {} }), ...options });
  const c = await client(url);
  const ready = await c.message("ready");
  const bystander = await client(url);
  await bystander.message("ready");
  return { daemon: d, url, runDir, root: made.root, reads, c, bystander, both: [c, bystander], ready };
}
