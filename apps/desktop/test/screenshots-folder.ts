// The one folder the screenshot run makes its scene in, and the hold that gives
// it to one run at a time. The scene's folders stand under it at names no run
// varies, so a view draws the same path in every run and no shot names the
// machine or the person that took it (docs/design.md *A pull request that
// changes the window carries its screenshots*). Two runs of the launcher run at
// one time from two worktrees, so a run holds the folder by binding a port of
// the loopback address for its whole life, as the suite's slots are held
// (`scripts/suite-turn.mjs`): the system frees a bound port however its process
// ended, so a run that was killed leaves no hold behind, and the next run that
// takes the port removes what the killed run left in the folder. A run that
// finds the port held reads who holds it, says so on its error output, and
// binds again when the holder's connection closes. The holder answers from a
// worker thread of its own, since the run's own thread blocks on the scene's
// synchronous git calls, and a run that waits reads a holder that has not
// answered within `LINE_WAIT_MS` as another program. At a run's end only the
// hold's release removes what stands under the folder. A run whose
// holder's thread ends while it holds the folder says so at once and fails at
// its end, leaving the folder to whichever run takes the port next. `holdAround`
// registers the hold before the run's hooks and its release after them, in
// one call, so a run cannot take the hold without letting it go. The cases
// stand in ./screenshots-folder.test.ts and hold a folder and a port of their
// own.
import { mkdirSync, realpathSync } from "node:fs";
import { createConnection, type Socket } from "node:net";
import { Worker } from "node:worker_threads";
import { afterAll, beforeAll } from "vitest";
import { removeFolder } from "./remove-folder";

/** The scene's folder. On macOS its real path is `/private/tmp/owlery-screenshots`, which `hold` gives. */
export const SCENE_FOLDER = "/tmp/owlery-screenshots";

/** The port a run binds to hold the folder. It stands under `TURN_PORT` of `scripts/suite-turn.mjs` and the slots after it, so neither takes the other's. */
export const HOLD_PORT = 27473;

/** What a holder writes to each connection, so a run that finds the port held knows a screenshot run holds it. */
const IS = "screenshot-folder";

/** How long a run waits for the holder's line before it reads the port as another program's, in milliseconds. */
const LINE_WAIT_MS = 2_000;

/** How long a run waits before it binds again where the port was held and nothing answered on it, in milliseconds. */
const RETRY_MS = 20;

/** A run that holds the folder: its real path, and the end of the hold. */
export type Held = { folder: string; release: () => Promise<void> };

/** Where a hold is taken: the folder and the port, the sentences' sink, how long a line is waited for, and the holder's source, `HOLDER` where none is given. Each one a case names is its own, and a case's holder is a stand-in whose thread ends. */
type HoldOptions = { folder?: string; port?: number; say?: (text: string) => void; lineWaitMs?: number; holder?: string };

/**
 * The holder's server, run in a worker thread so that a run's thread blocked
 * by synchronous work still answers a run that waits. It binds the port, posts
 * null once it listens or the code of the error that refused the bind, writes
 * `line` to each connection and keeps it open, and at any message from the run
 * closes every connection and lets the port go. A connection's error, such as
 * a waiting run that reset it, is the connection's alone: unheard, it would end
 * the thread and with it the hold. Node.js gives every error of a bind a code,
 * `UNKNOWN` where libuv's map names none. A worker thread ends with its
 * process, so a run that was killed still leaves no hold.
 */
const HOLDER = `
const { createServer } = require("node:net");
const { parentPort, workerData } = require("node:worker_threads");
const { port, line } = workerData;
const accepted = new Set();
let listening = false;
const server = createServer((socket) => {
  accepted.add(socket);
  socket.on("error", () => {});
  socket.on("close", () => accepted.delete(socket));
  socket.write(line);
});
server.on("error", (error) => {
  if (!listening) parentPort.postMessage(error.code);
});
server.listen({ port, host: "127.0.0.1", exclusive: true }, () => {
  listening = true;
  parentPort.postMessage(null);
});
parentPort.once("message", () => {
  for (const socket of accepted) socket.destroy();
  server.close(() => process.exit(0));
});
`;

/** What `holding` gives: null once the worker listens, or what refused the bind; the end of the hold, which settles once the port is let go; and why the hold was lost, where the worker's thread ended while it held the port and before the run let it go. */
type Holding = { refused: string | null; release: () => Promise<void>; lost: () => string | undefined };

/** Binds `port` of the loopback address in a worker thread running `holder`, which tells each connection a screenshot run holds `folder`, and calls `lose` once, with what ended the thread, where the thread ends while it holds the port and before `release`. */
function holding(folder: string, port: number, holder: string, lose: (why: string) => void): Promise<Holding> {
  const line = `${JSON.stringify({ is: IS, pid: process.pid, folder })}\n`;
  const worker = new Worker(holder, { eval: true, workerData: { port, line } });
  let holds = false;
  let releasing = false;
  let lost: string | undefined;
  const ends = (why: string): void => {
    if (!holds || releasing || lost !== undefined) return;
    lost = why;
    lose(why);
  };
  const ended = new Promise<void>((done) =>
    worker.once("exit", (code) => {
      ends(`its thread ended with the code ${String(code)}`);
      done();
    }),
  );
  const release = async (): Promise<void> => {
    releasing = true;
    worker.postMessage("release");
    await ended;
  };
  const given = (refused: string | null): Holding => ({ refused, release, lost: () => lost });
  return new Promise((give) => {
    worker.once("message", (refused: string | null) => {
      holds = refused === null;
      if (holds) give(given(refused));
      // A worker that could not bind holds nothing, and its thread ends before the refusal is given, so a run that waits leaves no thread behind at each try.
      else void worker.terminate().then(() => give(given(refused)));
    });
    // A worker that fails before it answers holds nothing, and its failure is the refusal; one that fails while it holds the port has lost the hold.
    worker.on("error", (error) => {
      ends(error.message);
      give(given(error.message));
    });
  });
}

/** The sentence of a run whose holder's thread ended while it held `folder`, with what ended it. */
function lostSentence(folder: string, port: number, why: string): string {
  return `the screenshot run lost its hold of ${folder}: the thread that held port ${port} ended (${why}), so another run may take the folder; this run leaves the folder as it stands and fails at its end.`;
}

/** Registers on the group that calls it the hook that takes the hold, with no limit, since a run waits as long as another run holds the folder, and gives the hold to `take`; and the hook after the group that runs `end` and lets the hold go whatever `end` threw, within `endMs`. A hook registered after the first runs after it, so the scene's hook keeps its own limit for the scene alone, and one registered after the second runs before it. `options` is read when the hook runs. */
export function holdAround(take: (held: Held) => void, end: () => void | Promise<void>, endMs: number, options: () => HoldOptions = () => ({})): void {
  let held: Held | undefined;
  beforeAll(async () => {
    held = await hold(options());
    take(held);
  }, 0);
  afterAll(() => releaseAfter(held, end), endMs);
}

/** Runs `end`, the run's stop of its app, which removes nothing under the folder, and lets the hold go whatever `end` threw, so a run that failed leaves no folder; the release removes the folder whole, and nothing where the hold was lost. It gives what `end` threw, and where the hold was lost, the sentence of the lost hold in its place. `held` is unset where the hold's hook failed, and then `end` alone runs. */
export async function releaseAfter(held: Held | undefined, end: () => void | Promise<void>): Promise<void> {
  try {
    await end();
  } finally {
    await held?.release();
  }
}

/** What the port's holder answered: a screenshot run, with its process and a promise that settles when it lets the port go; a program that is no screenshot run; or nobody. */
type Answer = { kind: "holder"; pid: number; closed: Promise<void>; socket: Socket } | { kind: "foreign" } | { kind: "gone" };

/** Asks whoever holds `port` for its line, and gives the answer at the latest after `wait` milliseconds. */
function ask(port: number, wait: number): Promise<Answer> {
  return new Promise((give) => {
    const deadline = Date.now() + wait;
    const socket = createConnection({ port, host: "127.0.0.1" });
    let text = "";
    let settled = false;
    let close = (): void => {};
    const closed = new Promise<void>((done) => (close = done));
    const settle = (answer: Answer): void => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      give(answer);
    };
    const timer = setTimeout(() => {
      socket.destroy();
      settle({ kind: "foreign" });
    }, wait);
    socket.setEncoding("utf8");
    socket.on("error", () => {});
    socket.on("data", (chunk: string) => {
      if (settled) return;
      text += chunk;
      const end = text.indexOf("\n");
      if (end === -1) return;
      let line: { is?: unknown; pid?: unknown } | null = null;
      try {
        line = JSON.parse(text.slice(0, end)) as { is?: unknown; pid?: unknown };
      } catch {
        line = null;
      }
      if (line === null || typeof line !== "object" || line.is !== IS || typeof line.pid !== "number") {
        socket.destroy();
        settle({ kind: "foreign" });
      } else settle({ kind: "holder", pid: line.pid, closed, socket });
    });
    // A refused connection can close before the timer runs, so the time is read here as well.
    socket.on("close", () => {
      close();
      settle(Date.now() >= deadline ? { kind: "foreign" } : { kind: "gone" });
    });
  });
}

/** Removes what stands at `folder` and makes it empty, or throws the sentence that names the path and what refused. */
function empty(folder: string): string {
  try {
    removeFolder(folder);
    mkdirSync(folder, { recursive: true });
    // The real path, because git and the app print it.
    return realpathSync(folder);
  } catch (error) {
    throw new Error(`the screenshot run cannot make its scene's folder ${folder}: ${(error as Error).message}`, { cause: error });
  }
}

/**
 * Holds the scene's folder: binds the port, waiting while another run holds
 * it, removes whatever the folder holds, which a run that was killed left, and
 * makes it empty. A run that waits makes nothing, and says on its error output
 * that another screenshot run holds the folder. It throws, before it makes
 * anything, where a program that is no screenshot run holds the port, naming
 * the port, and where the folder cannot be removed or made, naming the path
 * and what refused, with the port let go. `release` removes the folder and
 * lets the port go. Where the holder's thread ends while the run holds the
 * folder, the run says so on its error output at once, and `release` removes
 * nothing, since the folder may be another run's by then, and throws the same
 * sentence.
 */
export async function hold({ folder = SCENE_FOLDER, port = HOLD_PORT, say = (text) => process.stderr.write(text), lineWaitMs = LINE_WAIT_MS, holder = HOLDER }: HoldOptions = {}): Promise<Held> {
  let told = false;
  for (;;) {
    const mine = await holding(folder, port, holder, (why) => say(`${lostSentence(folder, port, why)}\n`));
    const refused = mine.refused;
    if (refused === null) {
      try {
        const real = empty(folder);
        // The folder goes before the port, so a run that waits finds it gone when it binds.
        return {
          folder: real,
          release: async () => {
            const why = mine.lost();
            if (why !== undefined) {
              await mine.release();
              throw new Error(lostSentence(folder, port, why));
            }
            try {
              removeFolder(folder);
            } finally {
              await mine.release();
            }
          },
        };
      } catch (error) {
        await mine.release();
        throw error;
      }
    }
    if (refused !== "EADDRINUSE") throw new Error(`the screenshot run cannot hold ${folder}: port ${port} could not be bound (${refused}).`);
    const answer = await ask(port, lineWaitMs);
    if (answer.kind === "foreign") throw new Error(`the screenshot run cannot hold ${folder}: port ${port} is held by a program that is no screenshot run.`);
    if (answer.kind === "gone") {
      await new Promise((done) => setTimeout(done, RETRY_MS));
      continue;
    }
    if (!told) {
      say(`another screenshot run holds ${folder} (process ${answer.pid}); this run waits until it ends.\n`);
      told = true;
    }
    await answer.closed;
    answer.socket.destroy();
  }
}
