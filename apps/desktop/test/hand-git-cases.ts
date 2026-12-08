// What the files of the person's own git acts share: the work item a case
// starts from, with two unstaged hunks of one file, and the requests of the
// Changes tab with the daemon's answer or its sentence.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import type { ServerMessage } from "../src/shared/protocol";
import type { DiffHunk } from "../src/shared/protocol-diff";
import { type Client, withStoredWorkItems, storedWorlds } from "./daemon-run";
import { git } from "./repositories";

/** The work items a case starts from, in a world built once for each list of titles for a run and shared by its files (`worlds.ts#sharedWorld`), with no pane: a case that reads a pane starts its own. */
export const stored = storedWorlds(["Staged by hand"], ["Folder gone"]);

/** Twelve lines, so a change of the second and of the eleventh are two hunks of three lines of context. */
export const LINES = Array.from({ length: 12 }, (_, at) => `line ${String(at + 1)}`);

/** Commits `two.txt` of `LINES` and `.gitignore` naming `.env` on the work item's branch, then changes the second and the eleventh line of `two.txt` and writes `.env`, neither staged. */
export function twoHunks(worktree: string): void {
  writeFileSync(join(worktree, "two.txt"), `${LINES.join("\n")}\n`);
  writeFileSync(join(worktree, ".gitignore"), ".env\n");
  git(worktree, "add", "two.txt", ".gitignore");
  git(worktree, "commit", "--quiet", "-m", "files");
  writeFileSync(join(worktree, "two.txt"), `${LINES.map((line, at) => (at === 1 || at === 10 ? `${line}, changed` : line)).join("\n")}\n`);
  writeFileSync(join(worktree, ".env"), "SECRET=1\n");
}

let nextRequest = 1000;

/** A request id no other request of the file's cases took. */
export const nextRequestId = (): number => nextRequest++;

export type Answer<K extends ServerMessage["type"]> = Extract<ServerMessage, { type: K }>;

/** Sends a request, as whatever the case gives, and gives the answer the daemon sent it: its kind's message, or the error's sentence. */
export async function asked<K extends ServerMessage["type"]>(c: Pick<Client, "send" | "until" | "messages">, answer: K, request: Record<string, unknown>): Promise<Answer<K> | string> {
  const requestId = nextRequestId();
  c.send({ ...request, requestId });
  const got: ServerMessage = await c.until(() => c.messages.find((m) => (m.type === answer || m.type === "error") && "requestId" in m && m.requestId === requestId));
  return got.type === "error" ? got.message : (got as Answer<K>);
}

/** The hunks of a path in a source, as the daemon sends them to the Changes tab. */
export async function hunksOf(c: Client, workItemId: number, kind: "staged" | "unstaged", path: string): Promise<DiffHunk[]> {
  const got = await asked(c, "diffFile", { type: "readDiffFile", workItemId, source: { kind }, path });
  if (typeof got === "string" || got.body.kind !== "text") throw new Error(`${path} reads as ${JSON.stringify(got)}`);
  return got.body.hunks;
}

/** Sends a `changeIndex`, and gives the daemon's answer or the error's sentence. */
export const changed = (c: Pick<Client, "send" | "until" | "messages">, workItemId: number, act: unknown, path: unknown, hunk: unknown): Promise<Answer<"indexChanged"> | string> => asked(c, "indexChanged", { type: "changeIndex", workItemId, act, path, hunk });

/** What the index holds against `HEAD` at the paths given, or at every path where none is given, as `git diff --cached` prints it with no context. */
export const inIndex = (worktree: string, ...paths: string[]): string => git(worktree, "diff", "--cached", "--unified=0", "--no-color", "--", ...paths);

/** A work item with two unstaged hunks of `two.txt`, on a daemon of its own, and the first hunk as the daemon sends it. */
export async function withTwoHunks(options: Parameters<typeof withStoredWorkItems>[1] = {}) {
  const given = await withStoredWorkItems(stored(["Staged by hand"]), options);
  const a = given.workItems[0]!;
  twoHunks(a.worktree);
  const [first, second] = await hunksOf(given.c, a.id, "unstaged", "two.txt");
  return { ...given, a, first: first!, second: second! };
}

/** Sends a `commitStaged`, and gives the daemon's answer or the error's sentence. */
export const committed = (c: Pick<Client, "send" | "until" | "messages">, workItemId: number, message: unknown): Promise<Answer<"committed"> | string> => asked(c, "committed", { type: "commitStaged", workItemId, message });

/** Sends a `pushWorkItem`, and gives the daemon's answer or the error's sentence. */
export const pushed = (c: Pick<Client, "send" | "until" | "messages">, workItemId: number): Promise<Answer<"pushed"> | string> => asked(c, "pushed", { type: "pushWorkItem", workItemId });
