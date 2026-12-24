// layer: daemon
// The unsaved edits as a `Daemon` answers them over its socket
// (`src/daemon/daemon-unsaved-edits.ts`): the hand-over, its read back and
// its letting go, the path of each work item's edit in the lists and when
// the lists are sent for it, the refusals of a hand-over, a second client
// and a second daemon on the same run folder, the edit an archive and a
// delete let go, an archive that git's removal of the folder left in part
// and one a daemon's start ends among them, what a daemon lets go at its
// start, and what the daemon's close leaves of a hand-over under way (design
// H2, H3, acceptance rows U3, U7, U12, U13, U14 and U15). Every daemon runs
// on the fake adapter, on a copy of a world of real git whose one work item
// has a branch, and no case starts an agent or a pane. The case of the
// requests that arrive or are answered after the daemon's close calls the
// subject with a close of its own, since the close ends each client's socket.
// What the store writes and reads is `unsaved-edits.test.ts`'s.
import { chmodSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { WebSocket } from "ws";
import { describe, expect, it } from "vitest";
import { ARCHIVED_SAYS, NO_READ, NO_TEXT, UnsavedEditsSubject, notWrittenSays, tooLargeSays, waitingSays } from "../src/daemon/daemon-unsaved-edits";
import { DIFF_FILE_BYTES } from "../src/daemon/diff-reads";
import { type Held, RepositoryStore } from "../src/daemon/repositories";
import { READY_FILE } from "../src/daemon/ready-worktrees-file";
import { UNSAVED_EDITS_FOLDER, UnsavedEditStore } from "../src/daemon/unsaved-edits";
import type { ServerMessage } from "../src/shared/protocol";
import type { UnsavedEdit } from "../src/shared/protocol-unsaved-edits";
import { answerTo, archivePlanOf } from "./daemon-archive-cases";
import { type Client, NONE_RUNNING, cleanups, client, daemon, logged, silent, storedWorlds, withStoredWorkItems, listsRead } from "./daemon-run";
import { type Answer, asked } from "./hand-git-cases";
import { standIn } from "./stand-ins";

const stored = storedWorlds(["Edited by hand"]);

/** An edit of an ignored file, as the Files tab would hand it over. */
const ENV: UnsavedEdit = { path: ".env", text: "SECRET=2\nOTHER=비밀\n", read: "a".repeat(64) };
/** An edit of another file of the same work item. */
const README: UnsavedEdit = { path: "README.md", text: "# Read me\n\nNew words.\n", read: "b".repeat(64) };

type Asking = Pick<Client, "send" | "until" | "messages">;

/** Hands an edit over, and gives the daemon's answer or the error's sentence. */
const kept = (c: Asking, workItemId: number, edit: { path?: unknown; text?: unknown; read?: unknown }): Promise<Answer<"unsavedEditKept"> | string> => asked(c, "unsavedEditKept", { type: "keepUnsavedEdit", workItemId, ...edit });

/** Lets a work item's edit go, and gives the daemon's answer or the error's sentence. */
const dropped = (c: Asking, workItemId: number): Promise<Answer<"unsavedEditDropped"> | string> => asked(c, "unsavedEditDropped", { type: "dropUnsavedEdit", workItemId });

/** The edit the daemon keeps for a work item, or the error's sentence. */
async function editOf(c: Asking, workItemId: number): Promise<UnsavedEdit | null | string> {
  const got = await asked(c, "unsavedEdit", { type: "readUnsavedEdit", workItemId });
  return typeof got === "string" ? got : got.edit;
}

/** The newest lists a client holds. */
const lists = (c: Pick<Client, "messages">): Extract<ServerMessage, { type: "ready" | "inbox" }> | undefined => c.messages.filter((m): m is Extract<ServerMessage, { type: "ready" | "inbox" }> => m.type === "ready" || m.type === "inbox").at(-1);

/** The path the newest lists a client holds carry for the work item, or `absent` where they carry no such field. */
function listedPath(c: Pick<Client, "messages">, workItemId: number): string | null | "absent" {
  const item = [...(lists(c)?.workItems ?? []), ...(lists(c)?.archived ?? [])].find(({ id }) => id === workItemId);
  return item === undefined || !("unsavedEdit" in item) ? "absent" : (item.unsavedEdit ?? null);
}

/** How many lists a client was sent, so a case reads how many came with an answer. */
const listsCount = (c: Pick<Client, "messages">): number => c.messages.filter((m) => m.type === "inbox").length;

/** The work item's file in the run folder's store. */
const fileOf = (runDir: string, id: number): string => join(runDir, UNSAVED_EDITS_FOLDER, `${String(id)}.json`);

describe("the unsaved edits over the daemon's socket", () => {
  it("keeps a hand-over once its file is written and gives it back, carries its path in the lists sent before the answer and only where the path changes, lets it go, and a second client and a second daemon on the same run folder read the same edit (H2, H3, U3, U13)", async () => {
    const { d, c, url: first, made, runDir, workItems } = await withStoredWorkItems(stored(["Edited by hand"]));
    const a = workItems[0]!;
    expect(a.unsavedEdit).toBeNull();
    expect(await editOf(c, a.id)).toBeNull();

    expect(await kept(c, a.id, ENV)).toEqual({ type: "unsavedEditKept", requestId: expect.any(Number) as unknown, workItemId: a.id });
    // The lists are sent before the answer, so a window holds the path once the answer has come.
    expect(listedPath(c, a.id)).toBe(".env");
    expect(JSON.parse(readFileSync(fileOf(runDir, a.id), "utf8"))).toEqual(ENV);
    expect(await editOf(c, a.id)).toEqual(ENV);

    // A hand-over that leaves the path as it was sends no lists; one of another path does.
    const before = listsCount(c);
    expect(typeof (await kept(c, a.id, { ...ENV, text: "SECRET=3\n" }))).toBe("object");
    expect(listsCount(c)).toBe(before);
    expect(await editOf(c, a.id)).toEqual({ ...ENV, text: "SECRET=3\n" });
    expect(typeof (await kept(c, a.id, README))).toBe("object");
    expect(listsCount(c)).toBe(before + 1);
    expect(listedPath(c, a.id)).toBe("README.md");

    // Another client reads the one edit the daemon keeps, the one it took last, and its lists carry the path.
    const other = await client(first);
    await other.message("ready");
    expect(listedPath(other, a.id)).toBe("README.md");
    expect(await editOf(other, a.id)).toEqual(README);
    expect(typeof (await kept(other, a.id, ENV))).toBe("object");
    expect(await editOf(c, a.id)).toEqual(ENV);
    expect(listedPath(c, a.id)).toBe(".env");

    // A second daemon on the same run folder reads the edit at its start.
    await d.close();
    const { url } = await daemon({ runDir, worktreesRoot: made.root, commandFor: silent });
    const second = await client(url);
    const ready = await second.message("ready");
    expect(ready.workItems.find(({ id }) => id === a.id)?.unsavedEdit).toBe(".env");
    expect(await editOf(second, a.id)).toEqual(ENV);

    // The lists of the hello's read of git come before the count.
    await listsRead(second);
    const counted = listsCount(second);
    expect(await dropped(second, a.id)).toEqual({ type: "unsavedEditDropped", requestId: expect.any(Number) as unknown, workItemId: a.id });
    expect(listsCount(second)).toBe(counted + 1);
    expect(listedPath(second, a.id)).toBeNull();
    expect(existsSync(fileOf(runDir, a.id))).toBe(false);
    expect(await editOf(second, a.id)).toBeNull();
    // A word that the edit is gone where none is kept is answered too, with no lists.
    expect(typeof (await dropped(second, a.id))).toBe("object");
    expect(listsCount(second)).toBe(counted + 1);
    expect(await dropped(second, 99)).toBe("no work item 99");
    expect(await editOf(second, 99)).toBe("no work item 99");
  });

  it("refuses a hand-over of a work item it does not list, of another shape, of a text past the bound and one whose write failed, each with its sentence and the earlier edit kept (H2, U12)", async () => {
    const { c, runDir, workItems } = await withStoredWorkItems(stored(["Edited by hand"]));
    const a = workItems[0]!;
    expect(await kept(c, 99, ENV)).toBe("no work item 99");
    expect(await kept(c, a.id, ENV)).not.toEqual(expect.any(String));

    expect(await kept(c, a.id, { ...README, text: undefined })).toBe(NO_TEXT);
    expect(await kept(c, a.id, { ...README, read: 7 })).toBe(NO_READ);
    expect(await kept(c, a.id, { ...README, path: "../README.md" })).toBe("Owlery reads a file only by its path inside the work item's worktree, and `../README.md` is no such path.");
    expect(await kept(c, a.id, { ...README, path: undefined })).toBe("Owlery reads a file only by its path inside the work item's worktree, and `undefined` is no such path.");
    // The bound is the encoded text's: a character of three bytes counts three.
    const past = "가".repeat(Math.floor(DIFF_FILE_BYTES / 3) + 1);
    expect(await kept(c, a.id, { ...README, text: past })).toBe(tooLargeSays(Buffer.byteLength(past, "utf8")));
    const at = "a".repeat(DIFF_FILE_BYTES);
    expect(await kept(c, a.id, { ...README, text: at })).not.toEqual(expect.any(String));
    expect(await kept(c, a.id, ENV)).not.toEqual(expect.any(String));

    const folder = join(runDir, UNSAVED_EDITS_FOLDER);
    chmodSync(folder, 0o500);
    cleanups.push(() => chmodSync(folder, 0o700));
    const refused = await kept(c, a.id, README);
    expect(typeof refused === "string" && refused.startsWith(notWrittenSays("EACCES").slice(0, -1))).toBe(true);
    chmodSync(folder, 0o700);
    expect(await editOf(c, a.id)).toEqual(ENV);
    expect(listedPath(c, a.id)).toBe(".env");
  });

  it("lets a work item's edit go when it is archived, refuses a hand-over while it is archived, and lets it go when it is deleted (U7)", async () => {
    const { c, runDir, workItems } = await withStoredWorkItems(stored(["Edited by hand"]));
    const a = workItems[0]!;
    await kept(c, a.id, ENV);
    expect(await asked(c, "done", { type: "archiveWorkItem", id: a.id, running: NONE_RUNNING })).toMatchObject({ type: "done" });
    await c.until(() => (listedPath(c, a.id) === null ? true : undefined));
    expect(lists(c)?.archived.map(({ id }) => id)).toEqual([a.id]);
    expect(existsSync(fileOf(runDir, a.id))).toBe(false);
    expect(await editOf(c, a.id)).toBeNull();
    expect(await kept(c, a.id, ENV)).toBe(ARCHIVED_SAYS);
    expect(existsSync(fileOf(runDir, a.id))).toBe(false);

    expect(await asked(c, "done", { type: "restoreWorkItem", id: a.id })).toMatchObject({ type: "done" });
    expect(await kept(c, a.id, README)).not.toEqual(expect.any(String));
    expect(listedPath(c, a.id)).toBe("README.md");
    const loss = await asked(c, "workItemLoss", { type: "readLoss", id: a.id });
    const stamp = typeof loss === "string" ? "" : loss.loss.stamp;
    expect(await asked(c, "done", { type: "deleteWorkItem", id: a.id, stamp, force: true, running: NONE_RUNNING })).toMatchObject({ type: "done" });
    expect(existsSync(fileOf(runDir, a.id))).toBe(false);
    expect(await editOf(c, a.id)).toBe(`no work item ${String(a.id)}`);
  });

  it("lets a work item's edit go where git removed its folder in part at an archive, and where a daemon's start archives a work item whose archive the daemon's end cut once its store stood (U7)", async () => {
    const { d, c, made, runDir, workItems } = await withStoredWorkItems(stored(["Edited by hand"]));
    const a = workItems[0]!;
    expect(typeof (await kept(c, a.id, README))).toBe("object");
    const path = process.env.PATH ?? "";
    const bin = join(made.base, "refusing-bin");
    mkdirSync(bin);
    cleanups.push(() => {
      process.env.PATH = path;
    });
    // A git that removes one file of the folder at the removal of a worktree, and refuses.
    standIn(join(bin, "git"), `if [ "$1" = worktree ] && [ "$2" = remove ]; then rm -f '${join(a.worktree, "README.md")}'; echo 'fatal: refused by the stand-in' >&2; exit 1; fi\nPATH='${path}' exec git "$@"`);
    process.env.PATH = `${bin}:${path}`;
    const plan = await archivePlanOf(c, a.id);
    expect(await answerTo(c, { type: "archiveWorkItem", id: a.id, running: NONE_RUNNING, removeFolder: { stamp: plan.stamp, keep: [] } })).toMatchObject({ type: "error", message: expect.stringMatching(/^Git removed the folder in part: fatal: refused by the stand-in/u) as unknown });
    process.env.PATH = path;
    const archived = await c.message("inbox", (m) => m.archived.some(({ id }) => id === a.id));
    expect(archived.archived.find(({ id }) => id === a.id)?.unsavedEdit).toBeNull();
    expect(existsSync(fileOf(runDir, a.id))).toBe(false);
    expect(await editOf(c, a.id)).toBeNull();

    // The store of the archive stands and the work item is listed as not archived, as where the daemon's end came between them, and the edit's file stands.
    await d.close();
    const repositories = join(runDir, "repositories.json");
    const listed = JSON.parse(readFileSync(repositories, "utf8")) as { repositories: { workItems: { archivedAt: number | null }[] }[] };
    for (const item of listed.repositories[0]!.workItems) item.archivedAt = null;
    writeFileSync(repositories, JSON.stringify(listed));
    mkdirSync(join(runDir, UNSAVED_EDITS_FOLDER), { recursive: true });
    writeFileSync(fileOf(runDir, a.id), JSON.stringify(README));
    const { url } = await daemon({ runDir, worktreesRoot: made.root, commandFor: silent });
    const second = await client(url);
    const ready = await second.message("ready");
    expect(ready.archived.find(({ id }) => id === a.id)?.unsavedEdit).toBeNull();
    expect(existsSync(fileOf(runDir, a.id))).toBe(false);
    expect(await editOf(second, a.id)).toBeNull();
  });

  it("lets go at its start the edit of a work item it lists no more or lists archived, keeps aside a file it cannot read, saying its work item's title where it lists the work item, and starts, and reads the others (U15)", async () => {
    const { d, c, made, runDir, workItems } = await withStoredWorkItems(stored(["Edited by hand"]));
    const a = workItems[0]!;
    await kept(c, a.id, ENV);
    await d.close();
    const folder = join(runDir, UNSAVED_EDITS_FOLDER);
    writeFileSync(join(folder, "99.json"), JSON.stringify(README));
    writeFileSync(join(folder, "98.json"), "{ not json");
    const said = logged();
    const { daemon: second, url } = await daemon({ runDir, worktreesRoot: made.root, commandFor: silent });
    const c2 = await client(url);
    const ready = await c2.message("ready");
    expect(ready.workItems.find(({ id }) => id === a.id)?.unsavedEdit).toBe(".env");
    expect(readdirSync(folder).sort()).toEqual([`${String(a.id)}.json`, expect.stringMatching(/^98-unread-\d{8}T\d{6}Z\.json$/u) as unknown]);
    expect(said).toEqual([expect.stringMatching(/^Owlery could not read the unsaved edit of work item 98, so it kept the file as .*98-unread-/u) as unknown]);

    // An archive the daemon's end cut after the store took the edit leaves the file, which the next start lets go.
    expect(await asked(c2, "done", { type: "archiveWorkItem", id: a.id, running: NONE_RUNNING })).toMatchObject({ type: "done" });
    await second.close();
    mkdirSync(folder, { recursive: true });
    writeFileSync(fileOf(runDir, a.id), JSON.stringify(ENV));
    const { daemon: d3, url: third } = await daemon({ runDir, worktreesRoot: made.root, commandFor: silent });
    const c3 = await client(third);
    const after = await c3.message("ready");
    expect(after.archived.find(({ id }) => id === a.id)?.unsavedEdit).toBeNull();
    expect(existsSync(fileOf(runDir, a.id))).toBe(false);

    // The work item of a file the start cannot read is named as the window names it, where the daemon lists it.
    await d3.close();
    writeFileSync(fileOf(runDir, a.id), "{ not json");
    const { url: fourth } = await daemon({ runDir, worktreesRoot: made.root, commandFor: silent });
    expect((await (await client(fourth)).message("ready")).storeNotice).toMatch(/^Owlery could not read the unsaved edit of the work item "Edited by hand", so it kept the file as /u);
  });

  it("keeps the edit of a work item it does not list, and a repository's keeping of a ready worktree, while a list of repositories it could not read stands, says the edit at each start, shows it on no work item made meanwhile, and on its own once the list is back (U15, A24)", async () => {
    const { d, c, made, runDir, workItems } = await withStoredWorkItems(stored(["Edited by hand"]));
    const a = workItems[0]!;
    await kept(c, a.id, ENV);
    await d.close();
    const list = join(runDir, "repositories.json");
    const ready = join(runDir, READY_FILE);
    const keepings = JSON.stringify({ repositories: { [made.repo]: { command: null, state: "waiting", why: null, since: 1, made: null, worktree: null, kilobytes: null, taking: null } }, leaving: {} });
    writeFileSync(ready, keepings);
    chmodSync(list, 0o000);
    logged();
    const options = { runDir, worktreesRoot: made.root, commandFor: silent };
    const { daemon: second, url } = await daemon(options);
    const c2 = await client(url);
    const says = waitingSays(1, join(runDir, readdirSync(runDir).find((name) => name.startsWith("repositories-unread-"))!));
    expect((await c2.message("ready")).storeNotice?.endsWith(`Nothing in that file was changed. ${says}`)).toBe(true);
    c2.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Made meanwhile", base: "main", setupCommand: null });
    const { workItem } = await c2.message("workItemCreated");
    expect([workItem.unsavedEdit, workItem.id === a.id]).toEqual([null, false]);
    await kept(c2, workItem.id, README);
    await second.close();
    expect((JSON.parse(readFileSync(ready, "utf8")) as { repositories: object }).repositories).toHaveProperty([made.repo]);

    // The new list reads, and the edit still waits for the kept one, whose path the text says at this start too.
    const { daemon: third, url: next } = await daemon(options);
    const c3 = await client(next);
    const again = await c3.message("ready");
    expect([again.storeNotice, again.workItems.map(({ id, unsavedEdit }) => [id, unsavedEdit])]).toEqual([says, [[workItem.id, "README.md"]]]);
    await third.close();

    // The kept list is put back in place of the new one, and the edit of the work item the new one held goes with it.
    const aside = join(runDir, readdirSync(runDir).find((name) => name.startsWith("repositories-unread-"))!);
    chmodSync(aside, 0o600);
    renameSync(aside, list);
    const { url: last } = await daemon(options);
    const c4 = await client(last);
    const back = await c4.message("ready");
    expect([back.storeNotice, back.workItems.map(({ id, unsavedEdit }) => [id, unsavedEdit])]).toEqual([undefined, [[a.id, ".env"]]]);
    expect(await editOf(c4, a.id)).toEqual(ENV);
    expect(readdirSync(join(runDir, UNSAVED_EDITS_FOLDER))).toEqual([`${String(a.id)}.json`]);
  });

  it("gives no work item made later the id of an edit that waits, though it is above the drawn one, says where the unread list stands though a list that reads was put back beside it, and lets the edit go at a start with no such list (U15, A24)", async () => {
    const { d, runDir } = await withStoredWorkItems(stored(["Edited by hand"]));
    await d.close();
    const folder = join(runDir, UNSAVED_EDITS_FOLDER);
    mkdirSync(folder, { recursive: true });
    // Higher than any draw, as the edit of a work item made beside an earlier unread list may be.
    const [one, other] = [2 ** 47, 2 ** 47 + 1];
    for (const id of [one, other]) writeFileSync(join(folder, `${String(id)}.json`), JSON.stringify(README));
    const list = join(runDir, "repositories.json");
    const repaired = readFileSync(list);
    writeFileSync(list, JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories: 4 }));
    const said = logged();
    const started = (): { store: RepositoryStore; subject: UnsavedEditsSubject } => {
      const store = new RepositoryStore(runDir);
      return { store, subject: new UnsavedEditsSubject({ store, edits: new UnsavedEditStore(runDir), isClosed: () => false, send: () => undefined, broadcastInbox: () => undefined }) };
    };
    const { store, subject } = started();
    const aside = join(runDir, readdirSync(runDir).find((name) => name.startsWith("repositories-unread-"))!);
    const says = waitingSays(2, aside);
    expect([subject.waiting(), said.at(-1)]).toEqual([{ says }, says]);
    expect(store.addWorkItem({ title: "Later", branch: "later", ownsBranch: true, worktree: "/w/later", baseCommit: null, baseBranch: null, repo: "/r/later" }).item.id).toBeGreaterThan(other);
    expect(readdirSync(folder).sort()).toEqual([one, other].map((id) => `${String(id)}.json`));
    // A repaired copy is put back and the kept file stays: the edits its list does not hold wait on, and the text names the file to take away.
    writeFileSync(list, repaired);
    const beside = started();
    expect([beside.store.workItems().length, beside.store.setAside(), beside.subject.waiting()]).toEqual([1, null, { says }]);
    rmSync(aside);
    expect(started().subject.waiting()).toBeNull();
    expect(readdirSync(folder)).toEqual([]);
  });

  it("says each edit that waits, and one alone, in the words the status line shows", () => {
    expect(waitingSays(1, "/run/repositories-unread-1.json")).toBe("Owlery keeps 1 unsaved edit of a work item not in its list, because a list of repositories it could not read stands at /run/repositories-unread-1.json. It shows again once Owlery reads a list that holds its work item. At its first start with no unread list in that folder, Owlery removes the unsaved edits of the work items it does not list.");
    expect(waitingSays(3, null)).toMatch(/^Owlery keeps 3 unsaved edits of work items not in its list, because a list of repositories it could not read may stand in its folder, which it could not list\. Each shows again once /u);
  });

  it("leaves the store's file holding the earlier edit whole or the new one whole where a hand-over is under way at the daemon's close, and a daemon after reads that edit (U14)", async () => {
    const { d, c, made, runDir, workItems } = await withStoredWorkItems(stored(["Edited by hand"]));
    const a = workItems[0]!;
    await kept(c, a.id, ENV);
    const large = { ...README, text: "x".repeat(DIFF_FILE_BYTES) };
    c.send({ type: "keepUnsavedEdit", requestId: 1, workItemId: a.id, ...large });
    await d.close();
    const left = JSON.parse(readFileSync(fileOf(runDir, a.id), "utf8")) as UnsavedEdit;
    expect([ENV, large]).toContainEqual(left);
    expect(readdirSync(join(runDir, UNSAVED_EDITS_FOLDER))).toEqual([`${String(a.id)}.json`]);
    const { url } = await daemon({ runDir, worktreesRoot: made.root, commandFor: silent });
    const second = await client(url);
    await second.message("ready");
    expect(await editOf(second, a.id)).toEqual(left);
  });

  it("does nothing at a request that arrives after the daemon's close, and sends no answer made after it (U14)", () => {
    let closed = false;
    const sent: ServerMessage[] = [];
    const edits = new UnsavedEditStore(undefined);
    const held = { item: { id: 1, archivedAt: null } } as unknown as Held;
    const subject = new UnsavedEditsSubject({
      store: { workItem: (id) => (id === 1 ? held : undefined), listAwaited: () => false, awaitedAt: () => null, passOver: () => undefined },
      edits,
      isClosed: () => closed,
      send: (_socket, message) => void sent.push(message),
      // The close lands while the hand-over is answered: after the store took the edit, and before the answer goes.
      broadcastInbox: () => {
        closed = true;
      },
    });
    const socket = {} as WebSocket;
    subject.keepUnsavedEdit(socket, { type: "keepUnsavedEdit", requestId: 1, workItemId: 1, ...README });
    expect([sent, edits.pathOf(1)]).toEqual([[], "README.md"]);
    subject.keepUnsavedEdit(socket, { type: "keepUnsavedEdit", requestId: 2, workItemId: 1, ...ENV });
    subject.dropUnsavedEdit(socket, { type: "dropUnsavedEdit", requestId: 3, workItemId: 1 });
    subject.readUnsavedEdit(socket, { type: "readUnsavedEdit", requestId: 4, workItemId: 1 });
    expect([sent, edits.pathOf(1)]).toEqual([[], "README.md"]);
  });
});
