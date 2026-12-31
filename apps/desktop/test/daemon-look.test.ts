// layer: logic
// What the main process answers a page whose start of the daemon failed
// (`src/main/daemon-look.ts`), with the run folder's two files and the
// processes stood in for, and with the control of `src/main/daemon-control.ts`
// where the page waits on a complete quit.
import { describe, expect, it } from "vitest";
import { daemonControl } from "../src/main/daemon-control";
import { daemonLook } from "../src/main/daemon-look";
import { DaemonHeld, DaemonStands, outlived } from "../src/main/held-daemon";
import { silentBehindDialog } from "../src/shared/daemon-held";

const reached = (pid: number) => ({ url: `ws://${String(pid)}`, token: "token", otherBuild: false });
const ENDED_7 = { error: "Owlery's background process, process 7, has ended. Quit Owlery and open it again to start a new one." };

/** A look over a run folder whose files and processes the case changes, and a control whose stop waits until the case ends it. */
function folder() {
  const world = { named: undefined as number | undefined, holder: undefined as number | undefined, alive: new Set<number>(), started: 0, quits: 0, ends: [] as { fail: (error: Error) => void; done: () => void }[] };
  const control = daemonControl({
    start: () => {
      world.started += 1;
      return Promise.resolve("found");
    },
    stop: () => new Promise<void>((done, fail) => void world.ends.push({ done, fail })),
    force: () => Promise.resolve(),
    quit: () => void (world.quits += 1),
  });
  const look = daemonLook({
    ending: control.ending,
    unquit: control.unquit,
    named: () => (world.named === undefined ? undefined : { pid: world.named }),
    holder: () => world.holder,
    exists: (pid) => world.alive.has(pid),
    reach: ({ pid }) => reached(pid),
  });
  /** The load of a page, whose request for the daemon is refused. */
  const refused = async () => look.failed(await control.daemon().catch((error: unknown) => error));
  return { world, control, look, refused };
}

const turn = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

describe("the look for a daemon after a start that failed", () => {
  it("gives the daemon the run folder names once its process exists, at every look, and starts none (S8)", () => {
    const { world, look } = folder();
    expect(look.failed(new DaemonStands("no answer", 7))).toEqual({ error: "no answer" });
    world.alive.add(7);
    expect([look.again(), look.again()]).toEqual([null, null]);
    world.named = 7;
    expect([look.again(), look.again()]).toEqual([reached(7), reached(7)]);
    expect(world.started).toBe(0);
  });

  it("says once that the process its sentence named has ended, and gives a daemon that comes after (S11)", () => {
    const { world, look } = folder();
    look.failed(new DaemonStands("no answer", 7));
    world.alive.add(7);
    // The file still names the ended process, as a kill leaves it.
    [world.named, world.holder] = [7, 7];
    expect(look.again()).toEqual(reached(7));
    world.alive.delete(7);
    expect([look.again(), look.again()]).toEqual([ENDED_7, null]);
    [world.named, world.alive] = [8, new Set([8])];
    expect(look.again()).toEqual(reached(8));
  });

  it("says nothing of an ended process whose place another took, before that one can be reached, and says it once that one has ended too (S11)", () => {
    const { world, look } = folder();
    look.failed(outlived(6));
    [world.holder, world.alive] = [7, new Set([7])];
    expect([look.again(), look.again()]).toEqual([null, null]);
    world.alive.delete(7);
    expect(look.again()).toEqual(ENDED_7);
  });

  it("says nothing new of a start whose sentence named no process", () => {
    const { world, look } = folder();
    look.failed(new Error("the copy could not be made"));
    world.holder = 7;
    expect(look.again()).toBeNull();
  });

  it.each([
    { how: "a daemon that did not stop in time", error: outlived(7), says: "Owlery's background process did not stop. It is process 7." },
    { how: "a daemon that did not hear it", error: new DaemonHeld(7), says: silentBehindDialog("quit", 7) },
  ])("tells a page refused by a complete quit how that quit ended, with $how, and then of its daemon (S10)", async ({ error, says }) => {
    const { world, control, look, refused } = folder();
    [world.named, world.alive] = [7, new Set([7])];
    const quit = control.end("quit");
    expect(await refused()).toEqual({ error: "Owlery is quitting." });
    await turn();
    expect(look.again()).toBeNull();
    world.ends[0]?.fail(error);
    await quit;
    expect([look.again(), look.again()]).toEqual([{ error: says }, reached(7)]);
    world.alive.delete(7);
    expect(look.again()).toEqual(ENDED_7);
    expect([world.started, world.quits]).toEqual([0, 0]);
  });

  it("gives a page nothing while an end is under way, and nothing after a complete quit that went well", async () => {
    const { world, control, look, refused } = folder();
    [world.named, world.alive] = [7, new Set([7])];
    look.failed(new DaemonStands("no answer", 7));
    const restart = control.end("restart");
    await turn();
    world.alive.delete(7);
    expect(look.again()).toBeNull();
    world.ends[0]?.done();
    await restart;
    const quit = control.end("quit");
    await refused();
    await turn();
    world.ends[1]?.done();
    await quit;
    expect([look.again(), world.quits]).toEqual([null, 1]);
  });

  it("does not tell a page of a quit it was not refused by, whose answer went to its own dialog", async () => {
    const { world, control, look } = folder();
    look.failed(new DaemonStands("no answer", 7));
    [world.named, world.alive] = [7, new Set([7])];
    const quit = control.end("quit");
    await turn();
    world.ends[0]?.fail(new DaemonHeld(7));
    expect(await quit).toEqual({ held: 7 });
    expect(look.again()).toEqual(reached(7));
  });
});
