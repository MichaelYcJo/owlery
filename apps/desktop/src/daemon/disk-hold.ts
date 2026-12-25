// The hold on a nearly full disk: whether the worktrees' disk holds every
// headless session back, and when the daemon reads that disk again while it
// does. The queue of the headless sessions
// (`daemon-role-sessions.ts#RoleSessionsSubject.drainQueue`) asks before each
// start, through the machine (`daemon-machine.ts#MachineSubject.diskHolds`),
// which reads the disk anew for it. No time ends the hold, as a reset ends
// the hold on the usage limit (`usage-hold.ts`): only space that is freed or a
// lower number does, so the disk is read again for as long as it holds. The
// hold stands in memory alone. A daemon that starts reads the disk for the
// first session it begins.
import type { MachineReading } from "../shared/protocol-machine";

/** How often the daemon reads the disk again while it holds a session back. A read is one `statfs`. */
export const DISK_READ_MS = 15_000;

/** Whether the disk holds a session back: less of it is free than is kept free. A disk that was not read holds nothing, since nothing would end that hold. */
export function diskLow(disk: MachineReading["disk"], keepFreeBytes: number): boolean {
  return disk !== null && disk.freeBytes < keepFreeBytes;
}

/** The reads of the disk under the hold: a timer that runs while the hold stands, and at no other time. */
export class DiskReads {
  private timer: NodeJS.Timeout | undefined;

  /** `read` is what the daemon does at each of the reads, every `everyMs`. */
  constructor(
    private readonly read: () => void,
    private readonly everyMs = DISK_READ_MS,
  ) {}

  /** Starts the reads where the disk holds a session back and they do not run, and ends them where it holds none. They do not keep the daemon's process alive. */
  settle(holds: boolean): void {
    if (holds) this.timer ??= setInterval(this.read, this.everyMs).unref();
    else this.end();
  }

  /** Ends the reads, as the daemon's close does. */
  end(): void {
    clearInterval(this.timer);
    this.timer = undefined;
  }
}
