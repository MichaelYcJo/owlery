// layer: process
// The pass of a batch of the person's line comments through the chain
// command (`src/daemon/chain-command-comments.ts` and the step `comments`
// of `owed`): `owed` hands the crafter's prompt of the batch, and `comments`
// commits the record the pass closed, or refuses it with the sentence the
// daemon's chain stops with. Each case calls the subcommands in a temporary
// repository, in the case's own process, and reads the commits they made.
// No case starts an agent or reaches a remote.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { stoppedSays } from "../src/daemon/chain/says";
import { type BatchComment, batchRecordText, readBatchRecord } from "../src/daemon/comment-batch";
import { commentsLeftOpen } from "../src/daemon/comment-stages";
import { commitFix } from "./chain-roles";
import { TODAY, commitAll, commitsAfterMain, head, status, write } from "./chain-work-item";
import { type Owed, commandOn, commandWorld } from "./chain-command-run";
import { DIRECTORY, cleanups, read } from "./chain-command-cases";
import { world } from "./worlds";
import { git } from "./repositories";

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The repository on the cases' branch, built once, whose broad gate is `true`. */
const greetWork = world(() => commandWorld());

const RECORD = `${DIRECTORY}/trail/comments/batch-1.md`;

/** Two comments on two files of the branch. */
function twoComments(main: string): BatchComment[] {
  const branch = { source: { kind: "branch" as const }, sides: { from: { commit: main }, to: "worktree" as const } };
  return [
    { ...branch, path: "feature.txt", side: "new", first: 1, last: 1, lines: [{ kind: "added", text: "A greeting" }], text: "End the greeting with a full stop." },
    { ...branch, path: "docs/notes.md", side: "new", first: 1, last: 1, lines: [{ kind: "added", text: "# Notes" }], text: "Name the notes." },
  ];
}

/** Declares the routing, commits a second file, then batch 1 as the person's send commits it, and gives the batch's record. */
async function sent(on: Awaited<ReturnType<typeof commandOn>>): Promise<string> {
  await on.said(["start"]);
  write(on.repo, "docs/notes.md", "# Notes\n");
  commitAll(on.repo, "docs: note the greeting");
  const text = batchRecordText({ workItem: "1795388700-greet", batch: 1, sent: TODAY, head: head(on.repo), comments: twoComments(on.main) });
  write(on.repo, RECORD, text);
  git(on.repo, "add", "--all");
  git(on.repo, "commit", "--quiet", "-m", "chore: record the person's line comments, batch 1", "-m", "IADD-Routing: 1795388700-greet");
  return text;
}

/** The record with a close block of each verdict given under the comment of its number. */
function closed(text: string, closes: Record<number, string>): string {
  const block = (verdict: string): string => ["```iadd", `verdict: ${verdict}`, ...(verdict === "rejected" ? ["answer: The notes need no name."] : []), "```", ""].join("\n");
  let out = text;
  for (const [number, verdict] of Object.entries(closes)) {
    const next = `### ${String(Number(number) + 1)}. `;
    out = out.includes(next) ? out.replace(next, `${block(verdict)}\n${next}`) : `${out}\n${block(verdict)}`;
  }
  return out;
}

describe("the pass of a batch of line comments in a pane", () => {
  it("is owed with the batch and its open comments, handed as the crafter's fix pass with every open comment in one prompt, and refuses `fix-pass` while it is owed (acceptance row 7's command part)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    const text = await sent(on);
    const owed = await on.said(["owed"]);
    expect(owed).toMatchObject({ step: "comments", batch: 1, open: [1, 2], agent: "owlery:crafter", model: "opus", from: "workflow" });
    const prompt = read(owed.prompt);
    expect(prompt).toContain(`\`${RECORD}\``);
    for (const comment of readBatchRecord(text).comments) expect(prompt, String(comment.number)).toContain(`${comment.heading}\n\nPlace: \`${comment.path}:${String(comment.first)}\`\n\n${comment.body}`);
    expect(read(owed.rules)).not.toBe("");
    const pass = await on.run(["fix-pass", "--by", "agent-crafter"]);
    expect(pass).toEqual({ code: 1, out: "", err: "The records owe the pass of the person's line comments, batch 1, and `fix-pass` records a fix pass. Ask `owed` for the step.\n" });
  });

  it("commits the record once every comment holds a close block, with the pass's subject and the crafter's trailer, then owes round 1; and refuses, with the daemon's sentence and no commit, a pass that left a comment open, a close that names a commit the branch held when the batch was sent, a change outside the work item's directory, and a call with no `--by` (acceptance row 10)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    const text = await sent(on);
    const batchHead = git(on.repo, "rev-parse", "HEAD~1").trim();
    await on.said(["owed"]);
    const fix = commitFix(on.repo);
    const file = join(on.repo, RECORD);
    const refuses = async (args: string[], why: string): Promise<void> => {
      const before = head(on.repo);
      expect(await on.run(args), why).toEqual({ code: 1, out: "", err: `${stoppedSays("fix-pass", 0, why)}\n` });
      expect(head(on.repo), why).toBe(before);
    };

    await refuses(["comments", "--by", "agent-crafter"], commentsLeftOpen(1, [1, 2]));
    writeFileSync(file, closed(text, { 1: `fixed ${fix}` }));
    await refuses(["comments", "--by", "agent-crafter"], commentsLeftOpen(1, [2]));
    writeFileSync(file, closed(text, { 1: `fixed ${batchHead}`, 2: "rejected" }));
    await refuses(["comments", "--by", "agent-crafter"], `comment 1 is closed \`fixed ${batchHead}\`, and the branch already held that commit when the batch was sent`);
    writeFileSync(file, closed(text, { 1: `fixed ${"f".repeat(40)}`, 2: "rejected" }));
    await refuses(["comments", "--by", "agent-crafter"], `comment 1 is closed \`fixed ${"f".repeat(40)}\`, and the branch holds no such commit`);
    writeFileSync(file, `${text}Text no close block holds.\n`);
    await refuses(["comments", "--by", "agent-crafter"], `the batch's record it left differs from the committed one at line ${String(text.split("\n").length)} by more than a close block`);
    writeFileSync(file, closed(text, { 1: `fixed ${fix}`, 2: "rejected" }));
    write(on.repo, "stray.txt", "left\n");
    await refuses(["comments", "--by", "agent-crafter"], "the worktree holds a change no commit holds outside the work item's directory, at stray.txt");
    git(on.repo, "clean", "--quiet", "-f", "stray.txt");
    const unnamed = await on.run(["comments"]);
    expect(unnamed.code).toBe(1);
    expect(unnamed.err).toContain("`comments` takes `--by` with the id of the subagent that made the pass");

    const recorded = await on.said<{ recorded: string; batch: number; commit: string }>(["comments", "--by", "agent-crafter"]);
    expect(recorded).toEqual({ recorded: "comments", batch: 1, commit: head(on.repo) });
    expect(commitsAfterMain(on.repo).at(-1)).toEqual({ subject: "chore: record the fix pass of line comments, batch 1", body: "IADD-Routing: 1795388700-greet\nIADD-Built-By: agent-crafter", paths: [RECORD] });
    expect(readFileSync(file, "utf8")).toBe(closed(text, { 1: `fixed ${fix}`, 2: "rejected" }));
    expect(status(on.repo)).toEqual([]);
    expect(await on.said<Owed>(["owed"])).toMatchObject({ step: "round", round: 1 });
    expect(await on.run(["comments", "--by", "agent-crafter"])).toEqual({ code: 1, out: "", err: "The records owe review round 1, and `comments` records the pass of a batch of line comments. Ask `owed` for the step.\n" });
  });

  it("owes the lowest batch that holds an open comment, reads no file whose name is no batch's, and stops where a batch's record names another batch than its file or holds a line the reader refuses", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    const text = await sent(on);
    const second = text.replace("batch: 1\n", "batch: 2\n").replace("# Line comments, batch 1:", "# Line comments, batch 2:");
    write(on.repo, RECORD, closed(text, { 1: "rejected", 2: "rejected" }));
    write(on.repo, `${DIRECTORY}/trail/comments/batch-2.md`, second);
    write(on.repo, `${DIRECTORY}/trail/comments/notes.md`, "Not a batch.\n");
    commitAll(on.repo, "chore: close batch 1 and send batch 2");
    expect(await on.said(["owed"])).toMatchObject({ step: "comments", batch: 2, open: [1, 2] });

    write(on.repo, `${DIRECTORY}/trail/comments/batch-2.md`, text);
    commitAll(on.repo, "chore: name batch 1 in batch 2's file");
    expect(await on.run(["owed"])).toEqual({ code: 1, out: "", err: `The chain stopped: ${DIRECTORY}/trail/comments/batch-2.md holds the block of batch 1, and its name is batch 2's.\n` });

    write(on.repo, `${DIRECTORY}/trail/comments/batch-2.md`, second.replace("location: `feature.txt:1`", "location: `feature.txt`"));
    commitAll(on.repo, "chore: take the line out of batch 2's first comment");
    const refused = await on.run(["owed"]);
    expect(refused.code).toBe(1);
    expect(refused.err).toMatch(new RegExp(`^The chain stopped: .*line [0-9]+ of ${DIRECTORY}/trail/comments/batch-2\\.md`, "u"));
  });
});
