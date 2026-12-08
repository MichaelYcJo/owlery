// What the files of a repository's conversations and their bring-in share:
// conversations' ids, the time the stand-in transcripts were last written,
// a transcript kept in a config folder, a second account, and the answers of
// a listing and of a bring-in. The cases stand in
// `daemon-conversations.test.ts`, and those that start no pane in
// `daemon-conversations-no-pane.test.ts`.
import { mkdirSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { ServerMessage } from "../src/shared/protocol";
import type { Client } from "./daemon-resume-cases";

/** Conversations' ids, as Claude Code names them. */
export const MAIN = "11111111-1111-4111-8111-111111111111";
export const WORK = "22222222-2222-4222-8222-222222222222";
export const SUB = "33333333-3333-4333-8333-333333333333";
export const INTO = "44444444-4444-4444-8444-444444444444";
export const OUTSIDE = "55555555-5555-4555-8555-555555555555";
export const ROLE = "66666666-6666-4666-8666-666666666666";
export const ARCHIVED = "77777777-7777-4777-8777-777777777777";
export const UNREAD = "88888888-8888-4888-8888-888888888888";

/** When the cases' transcripts were last written: each a minute before the one after it. */
const NOW = Date.UTC(2026, 11, 5, 10, 0);
export const minutesAgo = (n: number): number => NOW - n * 60_000;

/** Writes a stand-in transcript of the conversation into a project folder of the config folder's `projects`, each line an object, last written at `at`. */
export function kept(config: string, conversation: string, lines: readonly Record<string, unknown>[], at: number, project = "-a-project"): void {
  mkdirSync(join(config, "projects", project), { recursive: true });
  const path = join(config, "projects", project, `${conversation}.jsonl`);
  writeFileSync(path, lines.map((line) => `${JSON.stringify(line)}\n`).join(""));
  utimesSync(path, at / 1000, at / 1000);
}

/** Adds a config folder of its own as a second account, and gives the account's id. */
export async function secondAccount(c: Client, folder: string, requestId: number): Promise<number> {
  mkdirSync(join(folder, "projects"), { recursive: true });
  c.send({ type: "addAccount", requestId, folder });
  const { accounts } = await c.message("accounts", (m) => m.accounts.length === 2);
  return accounts.find((account) => account.folder === folder)?.id ?? -1;
}

/** The answer of a `conversations`. */
export function listing(c: Client, requestId: number): Promise<Extract<ServerMessage, { type: "conversations" }> | Extract<ServerMessage, { type: "error" }>> {
  return c.until(() => c.messages.find((m): m is Extract<ServerMessage, { type: "conversations" | "error" }> => (m.type === "conversations" || m.type === "error") && m.requestId === requestId));
}

/** The answer of a `bringIn`. */
export function brought(c: Client, requestId: number): Promise<Extract<ServerMessage, { type: "started" }> | Extract<ServerMessage, { type: "error" }>> {
  return c.until(() => c.messages.find((m): m is Extract<ServerMessage, { type: "started" | "error" }> => (m.type === "started" || m.type === "error") && m.requestId === requestId));
}
