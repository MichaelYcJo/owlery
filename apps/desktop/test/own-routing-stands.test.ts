// layer: process
// What a work item's `routing.md` holds beside the head's, as git and the
// worktree give it (`src/daemon/own-routing.ts#routingStands`): the text a
// commit would take, with the line ends git gives it, what stands in the index
// alone, and the read of the head that fails. Each case reads one repository
// of its own and starts no daemon. Which texts are Owlery's own stands in
// `own-routing.test.ts`.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { changedInView, routingText } from "../src/daemon/chain/routing";
import { withAnswer, withBatchQuestion } from "../src/daemon/decision-record-text";
import { answerRefusedSays, notOwnSays, routingStands } from "../src/daemon/own-routing";
import { withModels } from "../src/daemon/routing-declaration";
import { git, temporaryRepository } from "./repositories";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

const PLACE = "agentory/threads/1-item";
const PATH = `${PLACE}/routing.md`;
const HEAD = routingText("1-item", "owlery/item", "2026-12-29", null, { route: "whole", destination: "pull-request", answered: "2026-12-29" });
const CHANGED = changedInView(HEAD, { route: "inspection", destination: "pull-request" }, "One file.", "2026-12-30");
const NOTE = `${CHANGED}A note.\n`;

/** A repository whose head holds the routing, with what puts a text into the worktree's file and what reads where it stands. */
function standing() {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const directory = join(made.repo, PLACE);
  mkdirSync(directory, { recursive: true });
  const file = join(made.repo, PATH);
  writeFileSync(file, HEAD);
  git(made.repo, "add", "--all");
  git(made.repo, "commit", "--quiet", "-m", "chore: declare the routing");
  return { repo: made.repo, base: made.base, file, directory, is: async (text?: string, viewed = true) => (text === undefined ? undefined : writeFileSync(file, text), (await routingStands(made.repo, directory, viewed)).is) };
}

describe("a work item's routing beside the head's", () => {
  it("is the same, Owlery's own or somebody else's, with both texts, and none where the worktree or the head holds no such file (#2037 S17)", async () => {
    const of = standing();
    expect([await of.is(), await of.is(CHANGED), await of.is(NOTE)]).toEqual(["same", "own", "other"]);
    expect(await routingStands(of.repo, of.directory, true)).toEqual({ is: "other", head: HEAD, text: NOTE });
    rmSync(of.file);
    expect(await of.is()).toBe("none");
    git(of.repo, "rm", "--quiet", "--cached", PATH);
    git(of.repo, "commit", "--quiet", "-m", "chore: drop the routing");
    expect(await of.is(HEAD)).toBe("none");
  });

  it.each([["`core.autocrlf`", "autocrlf"], ["an `eol=crlf` attribute", "eol"]])("is read with the line ends git commits, where %s turns them in the worktree, and is somebody else's where a person's program turned them alone (#2037 S17)", async (_of, by) => {
    const of = standing();
    const turned = (text: string): string => text.replaceAll("\n", "\r\n");
    expect(await of.is(turned(HEAD))).toBe("other");
    if (by === "eol") writeFileSync(join(of.repo, ".git", "info", "attributes"), "*.md text eol=crlf\n");
    else git(of.repo, "config", "core.autocrlf", "true");
    expect([await of.is(turned(HEAD)), await of.is(turned(CHANGED)), await of.is(turned(NOTE))]).toEqual(["same", "own", "other"]);
    expect(readFileSync(of.file, "utf8")).toBe(turned(NOTE));
  });

  it("is somebody else's where the index alone holds their change, or holds the file no more, which a commit of the file would write over (#2037 S17)", async () => {
    const of = standing();
    writeFileSync(of.file, NOTE);
    git(of.repo, "add", PATH);
    expect([await of.is(CHANGED), await of.is(HEAD)]).toEqual(["other", "other"]);
    git(of.repo, "rm", "--quiet", "--cached", "--force", PATH);
    expect([await of.is(CHANGED), await of.is(HEAD)]).toEqual(["other", "other"]);
    git(of.repo, "reset", "--quiet");
    expect(await of.is(CHANGED)).toBe("own");
    git(of.repo, "add", PATH);
    expect([await of.is(CHANGED), await of.is(HEAD)]).toEqual(["own", "same"]);
  });

  it("reads the answers in the head's record too: a stage's model a commit answered already, and the head's row names, is taken out by nobody of Owlery's (#2037 S17)", async () => {
    const of = standing();
    const named = withModels(HEAD, new Map([["build", "sonnet"]]));
    writeFileSync(of.file, named);
    writeFileSync(join(of.directory, "decisions.md"), withAnswer(withBatchQuestion("# Decisions\n", { asks: "Which model?", grounds: "It is asked.", sets: "model build", options: [{ label: "Sonnet", implies: "It runs so." }] }), 1, "Sonnet"));
    git(of.repo, "add", PATH);
    git(of.repo, "commit", "--quiet", "-m", "chore: name a model");
    expect(await of.is(HEAD)).toBe("own");
    git(of.repo, "add", "--all", "--", `${PLACE}/decisions.md`);
    git(of.repo, "commit", "--quiet", "-m", "chore: record the answer");
    expect(await of.is(HEAD)).toBe("other");
  });

  it("throws git's words where git cannot read the head, so a read that failed takes no change along", async () => {
    const of = standing();
    writeFileSync(of.file, NOTE);
    git(of.repo, "update-ref", "-d", "HEAD");
    await expect(routingStands(of.repo, of.directory, true)).rejects.toThrow("Not a valid object name HEAD");
  });
});

it("names the file by its path in the worktree in both sentences (#2037 S18)", () => {
  expect(notOwnSays("/w", `/w/${PLACE}`)).toBe(`${PATH} holds a change Owlery did not write: commit the file, or take out that change alone, since the file can also hold what Owlery wrote there for you`);
  expect(answerRefusedSays("/w", `/w/${PLACE}`)).toBe(`Nothing was written: your answer changes ${PATH}, which holds a change Owlery did not write. Commit the file, or take out that change alone, and answer again.`);
});
