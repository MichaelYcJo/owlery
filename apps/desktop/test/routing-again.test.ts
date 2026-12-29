// layer: logic
// What Owlery writes into a work item's `routing.md` again where somebody took
// the whole file back while a commit of it waited (`src/daemon/routing-again.ts`,
// #2037), and over which file it writes nothing. Each case gives the functions a
// file in a folder of its own and starts no process. That a daemon writes it
// before its next commit is `daemon-word-own-routing.test.ts`'s.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { type AnsweredRouting, answeredRouting, readsAsHead, writesAnswers } from "../src/daemon/routing-again";
import type { RoutingStands } from "../src/daemon/own-routing";
import { removeFolder } from "./remove-folder";

const cleanups: (() => void)[] = [];
afterEach(() => cleanups.splice(0).forEach((cleanup) => cleanup()));

const HEAD = "| Branch | one |\n";
const WROTE = "| Branch | one |\nChanged.\n";

/** A worktree whose routing holds the text given. */
function holding(text: string) {
  const worktree = mkdtempSync(join(tmpdir(), "owlery-routing-"));
  cleanups.push(() => removeFolder(worktree));
  const directory = join(worktree, "agentory", "threads", "1-item");
  mkdirSync(directory, { recursive: true });
  const file = join(directory, "routing.md");
  writeFileSync(file, text);
  return { file, reads: () => readFileSync(file, "utf8"), writes: (stands: RoutingStands, wrote?: AnsweredRouting) => writesAnswers(worktree, directory, stands, wrote) };
}

describe("a routing that somebody took back whole", () => {
  it("is given the text the person's answers wrote while the head holds what it held then (#2037 S18)", () => {
    const of = holding(HEAD);
    expect([of.writes({ is: "same", head: HEAD, text: HEAD }, { head: HEAD, text: WROTE }), of.reads()]).toEqual([true, WROTE]);
  });

  it.each<[string, string, RoutingStands, AnsweredRouting | undefined]>([
    ["the head holds another text since, as after a route chosen or committed later", "Later.\n", { is: "same", head: "Later.\n", text: "Later.\n" }, { head: HEAD, text: WROTE }],
    ["the file holds a change", WROTE, { is: "own", head: HEAD, text: WROTE }, { head: HEAD, text: "Another.\n" }],
    ["a change stands in the index alone", HEAD, { is: "other", head: HEAD, text: HEAD }, { head: HEAD, text: WROTE }],
    ["the file changed since it was read", "Edited.\n", { is: "same", head: HEAD, text: HEAD }, { head: HEAD, text: WROTE }],
    ["the answers changed nothing there", HEAD, { is: "same", head: HEAD, text: HEAD }, { head: HEAD, text: HEAD }],
    ["this daemon wrote none", HEAD, { is: "same", head: HEAD, text: HEAD }, undefined],
  ])("is left as it stands where %s (#2037 S18)", (_where, text, stands, wrote) => {
    const of = holding(text);
    expect([of.writes(stands, wrote), of.reads()]).toEqual([false, text]);
  });

  it("is kept of the answers over a file that Owlery alone changed, and not where they write nothing or somebody else's change stands there (#2037 S18)", () => {
    const answers = (text: string): string => `${text}Answered.\n`;
    const over = (is: "same" | "own" | "other"): RoutingStands => ({ is, head: HEAD, text: WROTE });
    expect([over("same"), over("own"), over("other"), { is: "none" } as const].map((stands) => answeredRouting(stands, answers))).toEqual([{ head: HEAD, text: `${WROTE}Answered.\n` }, { head: HEAD, text: `${WROTE}Answered.\n` }, undefined, undefined]);
    expect(answeredRouting(over("own"), undefined)).toBeUndefined();
  });

  it("reads as the head's whatever line ends the checkout gave it, and not where it is gone or the head holds none", () => {
    const { file } = holding(HEAD.replaceAll("\n", "\r\n"));
    expect([readsAsHead(file, HEAD), readsAsHead(file, WROTE), readsAsHead(file, null)]).toEqual([true, false, false]);
    rmSync(file);
    expect(readsAsHead(file, HEAD)).toBe(false);
  });
});
