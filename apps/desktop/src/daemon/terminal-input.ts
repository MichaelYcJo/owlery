// What a person types into a pane, and a kill's Control-Q after it, on its way
// to the pane's terminal (`docs/architecture.md` *Overall layout*).
//
// node-pty's own write hands the terminal's descriptor number to Node's thread
// pool, which can write after the terminal has closed, when the number may be
// another file's (issue #1876). The queue here writes on the thread that
// closes the terminal, so the terminal cannot close between the queue's check
// that it is open and the write that follows.
import { writeSync } from "node:fs";

/** How long the queue waits before it tries a terminal that has just refused a write as full, in milliseconds. */
const FIRST_WAIT_MS = 1;

/** The longest the queue waits between two tries of a full terminal, in milliseconds: each refusal in a row doubles the wait up to it. */
const LONGEST_WAIT_MS = 50;

/** The terminal a queue writes to: its descriptor, which must not block, and whether it has closed, after which the number may be another file's. */
export interface OpenTerminal {
  readonly fd: number;
  closed(): boolean;
}

/** The bytes one terminal has yet to take, in the order they were handed over. */
export class TerminalInput {
  private readonly waiting: Buffer[] = [];
  private wait = FIRST_WAIT_MS;
  /** Whether a later try is scheduled. While one is, what is handed over joins the end of the queue and is not written within the call. */
  private scheduled = false;

  constructor(private readonly terminal: OpenTerminal) {}

  /** Writes `data` within this call where nothing waits before it and the terminal takes it, and otherwise keeps what the terminal has not taken for later tries. */
  write(data: string): void {
    const bytes = Buffer.from(data);
    if (bytes.length === 0) return;
    this.waiting.push(bytes);
    if (!this.scheduled) this.try();
  }

  /**
   * Makes at most one write, and schedules the next try where bytes are left:
   * at the event loop's next turn where the terminal took some, so a long paste
   * leaves the loop its turns, and after a wait where it was full, since a try
   * at each turn would keep the thread at work for as long as the program
   * reads nothing. Drops every waiting byte where the
   * terminal has closed, and where the write fails for another reason than a
   * full terminal, such as `EIO` where the process has gone.
   */
  private try(): void {
    this.scheduled = false;
    const [bytes] = this.waiting;
    if (bytes === undefined) return;
    if (this.terminal.closed()) {
      this.waiting.length = 0;
      return;
    }
    let taken: number;
    try {
      taken = writeSync(this.terminal.fd, bytes);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EAGAIN") {
        this.waiting.length = 0;
        return;
      }
      this.scheduled = true;
      setTimeout(() => this.try(), this.wait);
      this.wait = Math.min(this.wait * 2, LONGEST_WAIT_MS);
      return;
    }
    this.wait = FIRST_WAIT_MS;
    // The terminal may take part of a character's bytes, and the rest follow it, as the queue holds bytes and not text.
    if (taken < bytes.length) this.waiting[0] = bytes.subarray(taken);
    else this.waiting.shift();
    if (this.waiting.length === 0) return;
    this.scheduled = true;
    setImmediate(() => this.try());
  }
}
