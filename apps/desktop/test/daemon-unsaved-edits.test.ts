// layer: daemon
// The unsaved edits as a `Daemon` answers them over its socket
// (`src/daemon/daemon-unsaved-edits.ts`): the hand-over, its read back and
// its letting go, the path of each work item's edit in the lists and when
// the lists are sent for it, the refusals of a hand-over, a second client
// and a second daemon on the same run folder, the edit an archive and a
// delete let go, what a daemon lets go at its start, and what the daemon's
// close leaves of a hand-over under way (design H2, H3, acceptance rows U3,
// U7, U12, U13, U14 and U15). Every daemon runs on the fake adapter, on a
// copy of a world of real git whose one work item has a branch, and no case
// starts an agent or a pane. What the store writes and reads is
// `unsaved-edits.test.ts`'s.
import { chmodSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ARCHIVED_SAYS, NO_READ, NO_TEXT, notWrittenSays, tooLargeSays } from "../src/daemon/daemon-unsaved-edits";
import { DIFF_FILE_BYTES } from "../src/daemon/diff-reads";
import { UNSAVED_EDITS_FOLDER } from "../src/daemon/unsaved-edits";
import type { ServerMessage } from "../src/shared/protocol";
import type { UnsavedEdit } from "../src/shared/protocol-unsaved-edits";
import { type Client, NONE_RUNNING, cleanups, client, daemon, logged, silent, storedWorlds, withStoredWorkItems } from "./daemon-run";
import { type Answer, asked } from "./hand-git-cases";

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

  it("lets go at its start the edit of a work item it lists no more or lists archived, keeps aside a file it cannot read and starts, and reads the others (U15)", async () => {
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
    const { url: third } = await daemon({ runDir, worktreesRoot: made.root, commandFor: silent });
    const c3 = await client(third);
    const after = await c3.message("ready");
    expect(after.archived.find(({ id }) => id === a.id)?.unsavedEdit).toBeNull();
    expect(existsSync(fileOf(runDir, a.id))).toBe(false);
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
});
