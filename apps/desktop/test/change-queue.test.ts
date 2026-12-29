// layer: logic
// The order of the daemon's changes (`src/daemon/change-queue.ts`, #1981):
// which steps wait for which, by what each names, over a store of values and
// an answer of git's that the case gives. No case runs a process. The same
// order in a running daemon, over real git and a hook that hangs, stands in
// `daemon-two-repositories.test.ts`.
import { describe, expect, it } from "vitest";
import { type Changed, ChangeQueue, type ChangeQueueUses } from "../src/daemon/change-queue";

/** Lets every promise that waits on nothing outside the case settle. */
const settled = () => new Promise<void>((resolve) => setImmediate(resolve));

/** A queue over the repositories given, by their folders, whose ids are 1, 2 and so on, each with one work item of ten times its id. `begun` lists each step that began, by its name, `end` ends one that was asked to last, `said` holds how each step's promise settled, `asked` each folder git was asked for, and `answer` gives git's answer for one. */
function queueOver(...folders: string[]) {
  const held = folders.map((folder, at) => ({ id: at + 1, folder }));
  const state = { closed: false };
  const asked: string[] = [];
  const answers = new Map<string, (main: string | Error) => void>();
  const queue = new ChangeQueue({
    store: () =>
      ({
        repositories: () => held,
        repository: (id: number) => held.find((repository) => repository.id === id),
        workItem: (id: number) => held.flatMap((repository) => (repository.id * 10 === id ? [{ repository, item: { id } }] : []))[0],
      }) as unknown as ReturnType<ChangeQueueUses["store"]>,
    repositoryOf: (folder) => {
      asked.push(folder);
      return new Promise((resolve, reject) => answers.set(folder, (main) => (main instanceof Error ? reject(main) : resolve(main))));
    },
    isClosed: () => state.closed,
  });
  const begun: string[] = [];
  const said: string[] = [];
  const ends = new Map<string, () => void>();
  const note = (name: string, ran: Promise<void>): void => void ran.then(() => said.push(`${name} ended`), (error: Error) => said.push(`${name}: ${error.message}`));
  /** Queues a step that ends at once, or that lasts until `end` names it. */
  const ask = (name: string, changed: Changed, lasts = false): void =>
    note(
      name,
      queue.queue(changed, async (unread) => {
        begun.push(name);
        if (unread !== null) throw unread;
        if (lasts) await new Promise<void>((resolve) => ends.set(name, resolve));
      }),
    );
  return { queue, state, asked, begun, said, ask, note, answer: (folder: string, main: string | Error) => answers.get(folder)!(main), end: (name: string) => ends.get(name)!() };
}

describe("the order of the daemon's changes", () => {
  it("runs a repository's changes one after another as they were asked for, whether each names it by an id, a work item's id or its main checkout, and waits for none of another repository", async () => {
    const { ask, begun, end, asked } = queueOver("/work/one", "/work/two");
    ask("first of one", { folder: "/work/one" }, true);
    ask("by its id", { repository: 1 });
    ask("by a work item", { workItem: 10 });
    ask("by its checkout", { checkout: "/work/one" });
    ask("of two", { workItem: 20 }, true);
    ask("of two again", { repository: 2 });
    await settled();
    expect(begun).toEqual(["first of one", "of two"]);
    end("of two");
    await settled();
    expect(begun).toEqual(["first of one", "of two", "of two again"]);
    end("first of one");
    await settled();
    expect(begun.slice(3)).toEqual(["by its id", "by a work item", "by its checkout"]);
    // Git is asked for no folder the store holds.
    expect(asked).toEqual([]);
  });

  it("keeps one order for two repositories whose folders bear one name, compared without case and with both Unicode spellings of an accented letter read as one (S3)", async () => {
    const { ask, begun, end } = queueOver("/a/Café", "/b/café", "/c/cafe");
    ask("first", { repository: 1 }, true);
    ask("of the same name", { repository: 2 });
    ask("of another name", { repository: 3 });
    await settled();
    expect(begun).toEqual(["first", "of another name"]);
    end("first");
    await settled();
    expect(begun).toEqual(["first", "of another name", "of the same name"]);
  });

  it("has the changes asked for after one in a folder the store does not hold wait for git's answer alone, and that one's repository's for it too (S4)", async () => {
    const { ask, begun, end, asked, answer } = queueOver("/work/one", "/work/two");
    ask("before it", { repository: 2 }, true);
    ask("in a folder", { folder: "/work/one/src" }, true);
    ask("of one", { repository: 1 });
    ask("of two", { repository: 2 });
    await settled();
    expect([begun, asked]).toEqual([["before it"], ["/work/one/src"]]);
    end("before it");
    await settled();
    expect(begun).toEqual(["before it"]);
    answer("/work/one/src", "/work/one");
    await settled();
    expect(begun).toEqual(["before it", "in a folder", "of two"]);
    end("in a folder");
    await settled();
    expect(begun).toEqual(["before it", "in a folder", "of two", "of one"]);
  });

  it("holds back no other change by one that names nothing the store holds, or a folder whose repository git does not say, which is told why (S5)", async () => {
    const { ask, begun, said, answer, asked } = queueOver("/work/one");
    ask("held", { repository: 1 }, true);
    // Such a change holds back no other of its kind either.
    ask("no such work item, lasting", { workItem: 8 }, true);
    for (const [name, changed] of [["no such work item", { workItem: 9 }], ["no such repository", { repository: 9 }], ["no id", { workItem: "10" }]] as const) ask(name, changed);
    ask("no whole path", { folder: "src" });
    ask("no repository", { folder: "/elsewhere" });
    answer("/elsewhere", new Error("/elsewhere is not inside a git repository"));
    await settled();
    expect(begun).toEqual(["held", "no such work item, lasting", "no such work item", "no such repository", "no id", "no whole path", "no repository"]);
    expect(said).toEqual(["no such work item ended", "no such repository ended", "no id ended", 'no whole path: the repository folder has to be a whole path from /, and "src" is not', "no repository: /elsewhere is not inside a git repository"]);
    expect(asked).toEqual(["/elsewhere"]);
  });

  it("begins no change of any repository before the step that goes first has ended, also where that one fails, and then runs those it queued itself (S6)", async () => {
    const { queue, ask, note, begun, said } = queueOver("/work/one", "/work/two");
    let read = (): void => {};
    note(
      "the read",
      queue.first(async () => {
        ask("its own", { repository: 1 });
        await new Promise<void>((resolve) => (read = resolve));
        throw new Error("not read");
      }),
    );
    ask("of one", { repository: 1 });
    ask("of two", { repository: 2 });
    ask("of none", { workItem: 9 });
    await settled();
    expect(begun).toEqual([]);
    read();
    await settled();
    expect([said[0], [...begun].sort()]).toEqual(["the read: not read", ["its own", "of none", "of one", "of two"]]);
  });

  it("starts nothing once the daemon closed, asks git for no folder then, and has ended once the last change under way of every repository has (S7)", async () => {
    const { queue, state, ask, begun, said, end, asked, answer } = queueOver("/work/one", "/work/two");
    ask("one", { repository: 1 }, true);
    ask("two", { repository: 2 }, true);
    ask("behind one", { repository: 1 });
    ask("in a folder", { folder: "/work/two/src" });
    ask("behind the folder", { repository: 2 });
    await settled();
    state.closed = true;
    ask("after the close", { folder: "/work/one/src" });
    let over = false;
    void queue.ended().then(() => (over = true));
    end("one");
    answer("/work/two/src", "/work/two");
    await settled();
    expect([over, begun, asked]).toEqual([false, ["one", "two"], ["/work/two/src"]]);
    end("two");
    await settled();
    expect([over, begun]).toEqual([true, ["one", "two"]]);
    expect([...said].sort()).toEqual(["after the close ended", "behind one ended", "behind the folder ended", "in a folder ended", "one ended", "two ended"]);
  });

  it("has not ended while git is still asked which repository a change's folder is in, though no change is under way (S7)", async () => {
    const { queue, state, ask, begun, answer } = queueOver("/work/one");
    ask("in a folder", { folder: "/work/one/src" });
    state.closed = true;
    let over = false;
    void queue.ended().then(() => (over = true));
    await settled();
    expect(over).toBe(false);
    answer("/work/one/src", "/work/one");
    await settled();
    expect([over, begun]).toEqual([true, []]);
  });

  it("holds back no later change by one that fails, and forgets an order whose last change has ended (S8)", async () => {
    const { queue, ask, begun, said } = queueOver("/work/one");
    void queue.queue({ repository: 1 }, () => Promise.reject(new Error("refused"))).catch((error: Error) => said.push(error.message));
    ask("after it", { repository: 1 });
    await settled();
    expect([said, begun, queue["orders"].size]).toEqual([["refused", "after it ended"], ["after it"], 0]);
  });

  it.each(["a step", "a step that fails", "a step of no repository", "git's answer for a folder"])("says that something is under way from the ask of %s until it has ended, and nothing before and after (#2049, S9)", async (what) => {
    const { queue, ask, end, answer } = queueOver("/work/one");
    expect(queue.underWay()).toBeUndefined();
    let last = (): void => undefined;
    const held = new Promise<void>((resolve, reject) => (last = what === "a step that fails" ? () => reject(new Error("refused")) : resolve));
    if (what === "a step") ask("one", { repository: 1 }, true);
    else if (what === "a step that fails") void queue.queue({ repository: 1 }, () => held).catch(() => undefined);
    else if (what === "a step of no repository") void queue.first(() => held);
    else ask("in a folder", { folder: "/work/one/src" });
    let over = false;
    void queue.underWay()?.then(() => (over = true));
    await settled();
    expect([over, queue.underWay() === undefined]).toEqual([false, false]);
    last();
    if (what === "a step") end("one");
    if (what === "git's answer for a folder") answer("/work/one/src", "/work/one");
    await settled();
    expect([over, queue.underWay()]).toEqual([true, undefined]);
  });
});
