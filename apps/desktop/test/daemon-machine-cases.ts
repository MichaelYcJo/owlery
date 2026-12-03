// What the files of the group "the caps on the machine" share: the start of a
// pane, the reading of the owner's Mac, a reader that gives it, and a daemon
// given that reader with a work item and two clients.
import { type DaemonOptions } from "../src/daemon/daemon";
import { type MachineReader } from "../src/daemon/machine";
import type { MachineReading } from "../src/shared/protocol-machine";
import { temporaryRepository } from "./repositories";
import { cleanups, daemon, client, runFolderWithWorkItem } from "./daemon-run";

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
