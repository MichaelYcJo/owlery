// layer: process
// The pass of a batch of the person's line comments through the chain
// command (`src/daemon/chain-command-comments.ts` and the step `comments`
// of `owed`): `owed` hands the crafter's prompt of the batch, and `comments`
// commits the record the closes of the pass's answer make, or refuses it with
// the sentence the daemon's chain stops with; and the way back after the pass (#66): the
// verifying round `owed` hands whatever the count, and the prompts of that
// round and of an inspection on a route with no round, each naming the
// batch. Each case calls the subcommands in a temporary repository, in the
// case's own process, and reads the commits they made.
// No case starts an agent or reaches a remote.
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { stoppedSays } from "../src/daemon/chain/says";
import { USAGE } from "../src/daemon/chain-command-here";
import { type BatchComment, batchRecordText, readBatchRecord } from "../src/daemon/comment-batch";
import { commentsLeftOpen } from "../src/daemon/comment-stages";
import { OLD_FORM_MEMO, READING_MEMO, clean, commitFix, givenInspection, givenRound, memoSaid, oldFormSays, runSection } from "./chain-roles";
import { MEMO_HOLDS } from "../src/daemon/stage-commit";
import { TODAY, commitAll, commitsAfterMain, head, refuseOnce, status, write } from "./chain-work-item";
import { type Owed, commandOn, commandWorld, inspectThrough } from "./chain-command-run";
import { DIRECTORY, cleanups, read, recordOf, stagesTold } from "./chain-command-cases";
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

/** The repository of `greetWork` whose `Small change` bound is 50 lines, so a one-line fix is small. */
const smallWork = world(() => commandWorld("true", 50));

/** Declares the routing, commits a second file, then batch 1 as the person's send commits it, and gives the batch's record. */
async function sent(on: Awaited<ReturnType<typeof commandOn>>, start: string[] = []): Promise<string> {
  await on.said(["start", ...start]);
  write(on.repo, "docs/notes.md", "# Notes\n");
  commitAll(on.repo, "docs: note the greeting");
  return batchSent(on);
}

/** Commits batch `batch`, 1 where none is given, as the person's send commits it, at the head as it stands, and gives the batch's record. */
function batchSent(on: Awaited<ReturnType<typeof commandOn>>, batch = 1): string {
  const text = batchRecordText({ workItem: "1795388700-greet", batch, sent: TODAY, head: head(on.repo), comments: twoComments(on.main) });
  write(on.repo, `${DIRECTORY}/trail/comments/batch-${String(batch)}.md`, text);
  git(on.repo, "add", "--all");
  git(on.repo, "commit", "--quiet", "-m", `chore: record the person's line comments, batch ${String(batch)}`, "-m", "AICD-Routing: 1795388700-greet");
  return text;
}

/** The line of a round's prompt that names batch 1 (`chain/prompts.ts#roundPrompt`). */
const ROUND_READS_BATCH = `- The person's line comments no round has read, in \`${RECORD}\`: each comment is a finding of the person's, and each close block under it the crafter's answer. Read each close against its comment as you read the closes of a round record, and raise a finding of your own where one does not hold.`;

/** A pass's answer with a `closes:` block of each verdict given for the comment of its number, a rejection with its answer. */
function closing(closes: Record<number, string>): string {
  return Object.entries(closes)
    .map(([number, verdict]) => ["```iadd", `closes: ${number}`, `verdict: ${verdict}`, ...(verdict === "rejected" ? ["answer: The notes need no name."] : []), "```", ""].join("\n"))
    .join("\n");
}

/** The record with a close block of each verdict given under the comment of its number, as a record committed by hand holds it. */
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
    // A draft an earlier stage left in the work item's directory is named to the crafter; the record of decisions, where the person's words wait for their commit, is not.
    write(on.repo, `${DIRECTORY}/draft.md`, "A draft.\n");
    write(on.repo, `${DIRECTORY}/decisions.md`, "# Decisions\n");
    // A close block an earlier pass appended to the batch's record by hand, which no commit holds, and which the index holds too, as a cut between the `git add` of a record and its commit leaves it, is written back in both before the pass and is no draft of it (#869 S12, S13).
    writeFileSync(join(on.repo, RECORD), `${text}\n\`\`\`iadd\nverdict: rejected\nanswer: Appended by hand.\n\`\`\`\n`);
    git(on.repo, "add", "--", RECORD);
    const owed = await on.said(["owed"]);
    expect(status(on.repo)).toEqual([`?? ${DIRECTORY}/decisions.md`, `?? ${DIRECTORY}/draft.md`]);
    expect(owed).toMatchObject({ step: "comments", batch: 1, open: [1, 2], agent: "owlery:crafter", model: "opus", from: "workflow" });
    const prompt = read(owed.prompt);
    expect(prompt).toContain(`\`${RECORD}\``);
    expect(prompt).toContain(`- \`${DIRECTORY}/draft.md\``);
    expect(prompt).not.toContain(`- \`${DIRECTORY}/decisions.md\``);
    expect(prompt).not.toContain(`- \`${RECORD}\``);
    expect(prompt).toContain("\n- The worktree did not hold the batch's record as the branch commits it, so Owlery wrote it back before the pass: any close block the worktree's text held was never committed, and you hand back one for each comment you answer.\n");
    expect(read(join(on.repo, RECORD))).toBe(text);
    // A record the worktree no longer holds is written back too.
    rmSync(join(on.repo, RECORD));
    expect(read((await on.said(["owed"])).prompt)).toContain("so Owlery wrote it back before the pass");
    expect(read(join(on.repo, RECORD))).toBe(text);
    // So is a record the index alone holds otherwise, as a write-back over the file alone leaves the cut's text staged.
    writeFileSync(join(on.repo, RECORD), `${text}\n\`\`\`iadd\nverdict: rejected\nanswer: Appended by hand.\n\`\`\`\n`);
    git(on.repo, "add", "--", RECORD);
    writeFileSync(join(on.repo, RECORD), text);
    expect(read((await on.said(["owed"])).prompt)).toContain("so Owlery wrote it back before the pass");
    expect([read(join(on.repo, RECORD)), status(on.repo)]).toEqual([text, [`?? ${DIRECTORY}/decisions.md`, `?? ${DIRECTORY}/draft.md`]]);
    // And one the index no longer holds, while the file stands as committed.
    git(on.repo, "rm", "--cached", "--quiet", "--", RECORD);
    expect(read((await on.said(["owed"])).prompt)).toContain("so Owlery wrote it back before the pass");
    expect([read(join(on.repo, RECORD)), status(on.repo)]).toEqual([text, [`?? ${DIRECTORY}/decisions.md`, `?? ${DIRECTORY}/draft.md`]]);
    for (const comment of readBatchRecord(text).comments) expect(prompt, String(comment.number)).toContain(`${comment.heading}\n\nPlace: \`${comment.path}:${String(comment.first)}\`\n\n${comment.body}`);
    expect(read(owed.rules)).not.toBe("");
    const pass = await on.run(["fix-pass", on.answer("fix-pass.md", closing({ 1: "rejected" })), "--by", "agent-crafter"]);
    expect(pass).toEqual({ code: 1, out: "", err: "The records owe the pass of the person's line comments, batch 1, and `fix-pass` records a fix pass. Ask `owed` for the step.\n" });
  });

  it("commits the record once the answer's file closes every comment, each close placed in its comment's section, with the pass's subject and the crafter's trailer, then owes round 1; and refuses, with the daemon's sentence and no commit, an answer that leaves a comment open, a close that names a commit the branch held when the batch was sent, a record the pass edited, a change outside the work item's directory, a closing memo that does not read, a call with no `--by` and one with no file (acceptance row 10, #869 S8 and S9, #1626 A7)", async () => {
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

    const answered = (closes: Record<number, string>): string => on.answer("comments-1.md", `I took the comments.\n\n${closing(closes)}`);
    await refuses(["comments", answered({}), "--by", "agent-crafter"], commentsLeftOpen(1, [1, 2]));
    await refuses(["comments", answered({ 1: `fixed ${fix}` }), "--by", "agent-crafter"], commentsLeftOpen(1, [2]));
    // The commit the branch held before the batch's own head, `feat: greet`, is no fix of the batch either.
    for (const held of [batchHead, on.built]) {
      await refuses(["comments", answered({ 1: `fixed ${held}`, 2: "rejected" }), "--by", "agent-crafter"], `comment 1 is closed \`fixed ${held}\`, and the branch already held that commit when the batch was sent`);
    }
    // A commit the repository holds and the branch does not, and a name no commit answers to.
    const aside = git(on.repo, "commit-tree", "HEAD^{tree}", "-p", "HEAD", "-m", "fix: a fix on no branch").trim();
    for (const named of [aside, "f".repeat(40)]) {
      await refuses(["comments", answered({ 1: `fixed ${named}`, 2: "rejected" }), "--by", "agent-crafter"], `comment 1 is closed \`fixed ${named}\`, and the branch holds no such commit`);
    }
    const full = answered({ 1: `fixed ${fix}`, 2: "rejected" });
    writeFileSync(file, closed(text, { 1: `fixed ${fix}`, 2: "rejected" }));
    await refuses(["comments", full, "--by", "agent-crafter"], `the batch's record at ${RECORD} differs from the committed one at line ${String(text.split("\n").findIndex((line) => line.startsWith("### 2. ")) + 1)}: a pass hands back one \`closes:\` block for each open comment it answers and none for a closed one, and it edits no line of the batch's record`);
    writeFileSync(file, `${text}Text no close block holds.\n`);
    await refuses(["comments", full, "--by", "agent-crafter"], `the batch's record at ${RECORD} differs from the committed one at line ${String(text.split("\n").length)}: a pass hands back one \`closes:\` block for each open comment it answers and none for a closed one, and it edits no line of the batch's record`);
    writeFileSync(file, text);
    write(on.repo, "stray.txt", "left\n");
    await refuses(["comments", full, "--by", "agent-crafter"], "the worktree holds a change no commit holds outside the work item's directory, at stray.txt");
    git(on.repo, "clean", "--quiet", "-f", "stray.txt");
    const unnamed = await on.run(["comments", full]);
    expect(unnamed.code).toBe(1);
    expect(unnamed.err).toContain("`comments` takes `--by` with the id of the subagent that made the pass");
    expect(await on.run(["comments", "--by", "agent-crafter"])).toEqual({ code: 1, out: "", err: `\`comments\` takes the file that holds the role's answer.\n${USAGE}` });

    // A record commit the hook refuses leaves the record as committed, or names it where Owlery could not write it back, and the same call records the pass once the cause is mended (#869 S15).
    const again = "and the pass hands back its closes again: in the daemon's chain the next pass does, and in a pane the same call with the answer's file does once the cause is mended";
    refuseOnce(on.repo, "chore: record the fix pass of line comments, batch 1", `ln -sf nowhere '${file}'`);
    await refuses(["comments", full, "--by", "agent-crafter"], `${RECORD} was written and not committed: the hook refuses; Owlery could not write the batch's record at ${RECORD} back as committed (Owlery writes no record at ${RECORD}: a link stands at that path, and a record is a file of its own.), ${again}`);
    rmSync(file);
    writeFileSync(file, text);
    refuseOnce(on.repo, "chore: record the fix pass of line comments, batch 1");
    await refuses(["comments", full, "--by", "agent-crafter"], `${RECORD} was written and not committed: the hook refuses; the batch's record at ${RECORD} stands as committed again, ${again}`);
    expect([read(file), status(on.repo)]).toEqual([text, []]);
    // A closing memo that does not read is refused, and the same call records the pass once it reads (#1626 A2, A3 and A7).
    write(on.repo, `${DIRECTORY}/gaps.md`, OLD_FORM_MEMO);
    expect(read((await on.said(["owed"])).prompt)).toContain(memoSaid(oldFormSays(`${DIRECTORY}/gaps.md`)));
    await refuses(["comments", full, "--by", "agent-crafter"], `${oldFormSays(`${DIRECTORY}/gaps.md`)}. ${MEMO_HOLDS}; the batch's record at ${RECORD} stands as committed again, ${again}`);
    expect([read(file), status(on.repo)]).toEqual([text, [`?? ${DIRECTORY}/gaps.md`]]);
    // A record of the work item's directory the pass corrected and left, as its definition gives it to, is committed with the batch's record (round 4 of #147).
    write(on.repo, `${DIRECTORY}/gaps.md`, READING_MEMO);
    const recorded = await on.said<{ recorded: string; batch: number; commit: string }>(["comments", full, "--by", "agent-crafter"]);
    expect(recorded).toEqual({ recorded: "comments", batch: 1, commit: head(on.repo), left: [] });
    expect(commitsAfterMain(on.repo).at(-1)).toEqual({ subject: "chore: record the fix pass of line comments, batch 1", body: "AICD-Routing: 1795388700-greet\nAICD-Built-By: agent-crafter", paths: [`${DIRECTORY}/gaps.md`, RECORD] });
    expect(readBatchRecord(readFileSync(file, "utf8")).comments.map(({ number, close }) => [number, close?.verdict, close?.commit, close?.answer])).toEqual([
      [1, "fixed", fix, null],
      [2, "rejected", null, "The notes need no name."],
    ]);
    expect(status(on.repo)).toEqual([]);
    expect(await on.said<Owed>(["owed"])).toMatchObject({ step: "round", round: 1 });
    expect(await on.run(["comments", full, "--by", "agent-crafter"])).toEqual({ code: 1, out: "", err: "The records owe review round 1, and `comments` records the pass of a batch of line comments. Ask `owed` for the step.\n" });
  });

  it("refuses the pass whose own commit removed the closing memo the batch's head held, read after the pass as a pane reads it, and `owed` names the removal in the pass's prompt (#1626 A4, A5 and A7)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    const memo = `${DIRECTORY}/gaps.md`;
    await on.said(["start"]);
    write(on.repo, "docs/notes.md", "# Notes\n");
    write(on.repo, memo, READING_MEMO);
    const batchHead = commitAll(on.repo, "docs: note the greeting");
    batchSent(on);
    await on.said(["owed"]);
    const fix = commitFix(on.repo);
    git(on.repo, "rm", "--quiet", "--", memo);
    git(on.repo, "commit", "--quiet", "-m", "chore: drop the closing memo");
    const removed = `the closing memo ${memo} was removed: the branch held it at ${batchHead.slice(0, 7)}, and the worktree holds none; a row of the memo is closed by its \`state:\` line, never by removing the memo`;
    expect(read((await on.said(["owed"])).prompt)).toContain(memoSaid(removed));
    const before = head(on.repo);
    const full = on.answer("comments-1.md", `I took the comments.\n\n${closing({ 1: `fixed ${fix}`, 2: "rejected" })}`);
    const again = "and the pass hands back its closes again: in the daemon's chain the next pass does, and in a pane the same call with the answer's file does once the cause is mended";
    expect(await on.run(["comments", full, "--by", "agent-crafter"])).toEqual({ code: 1, out: "", err: `${stoppedSays("fix-pass", 0, `${removed}. ${MEMO_HOLDS}; the batch's record at ${RECORD} stands as committed again, ${again}`)}\n` });
    expect([head(on.repo), status(on.repo)]).toEqual([before, []]);
  });

  it("owes the lowest batch that holds an open comment, reads no file whose name is no batch's, and stops where a batch's record names another batch than its file or holds a line the reader refuses", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    const text = await sent(on);
    const second = text.replace("batch: 1\n", "batch: 2\n").replace("# Line comments, batch 1:", "# Line comments, batch 2:");
    write(on.repo, RECORD, closed(text, { 1: "rejected", 2: "rejected" }));
    write(on.repo, `${DIRECTORY}/trail/comments/batch-2.md`, second);
    for (const name of ["notes.md", "batch-0.md", "batch-03.md", "batch-3.md.orig"]) write(on.repo, `${DIRECTORY}/trail/comments/${name}`, "Not a batch.\n");
    // git lists `batch-10.md` before `batch-2.md`, and the order reads the batches by their numbers.
    write(on.repo, `${DIRECTORY}/trail/comments/batch-10.md`, closed(text.replace("batch: 1\n", "batch: 10\n").replace("# Line comments, batch 1:", "# Line comments, batch 10:"), { 1: "rejected" }));
    commitAll(on.repo, "chore: close batch 1 and send batches 2 and 10");
    expect(await on.said(["owed"])).toMatchObject({ step: "comments", batch: 2, open: [1, 2] });
    expect(await on.said<{ recorded: string; batch: number }>(["comments", on.answer("comments-2.md", closing({ 1: "rejected", 2: "rejected" })), "--by", "the session"])).toMatchObject({ recorded: "comments", batch: 2 });
    expect(commitsAfterMain(on.repo).at(-1)).toMatchObject({ subject: "chore: record the fix pass of line comments, batch 2", body: "AICD-Routing: 1795388700-greet" });
    // A comment a committed close block closed is no comment of the pass, and its prompt holds only the open one.
    const tenth = await on.said(["owed"]);
    expect(tenth).toMatchObject({ step: "comments", batch: 10, open: [2] });
    expect(read(tenth.prompt)).toContain("- Its open comments: 2\n");
    expect(read(tenth.prompt)).not.toContain(readBatchRecord(text).comments[0]?.heading ?? "");

    write(on.repo, `${DIRECTORY}/trail/comments/batch-2.md`, text);
    commitAll(on.repo, "chore: name batch 1 in batch 2's file");
    expect(await on.run(["owed"])).toEqual({ code: 1, out: "", err: `The chain stopped: ${DIRECTORY}/trail/comments/batch-2.md holds the block of batch 1, and its name is batch 2's.\n` });

    write(on.repo, `${DIRECTORY}/trail/comments/batch-2.md`, second.replace("location: `feature.txt:1`", "location: `feature.txt`"));
    commitAll(on.repo, "chore: take the line out of batch 2's first comment");
    const refused = await on.run(["owed"]);
    expect(refused.code).toBe(1);
    expect(refused.err).toMatch(new RegExp(`^The chain stopped: .*line [0-9]+ of ${DIRECTORY}/trail/comments/batch-2\\.md`, "u"));
  });

  it("tells the daemon on the turn socket that `owed` handed the fix pass of round 0 on the model the routing's `fix-pass` row names, and that the stage ended once `comments` recorded the pass; a refused call tells nothing (design H9)", async () => {
    const on = await commandOn(cleanups, { world: greetWork, env: { OWLERY_PANE_ID: "7" } });
    const { told, count } = await stagesTold(on);
    const text = await sent(on, ["--models", "fix-pass: sonnet"]);
    const owed = await on.said(["owed"]);
    expect(owed).toMatchObject({ step: "comments", batch: 1, model: "sonnet", from: "routing" });
    expect(await count(1)).toEqual([{ is: "stage", folder: on.repo, pane: 7, kind: "fix-pass", round: 0, model: "sonnet" }]);
    expect(await on.run(["comments", on.answer("none.md", "I took none.\n"), "--by", "a,b"])).toMatchObject({ code: 1, err: expect.stringContaining("`comments` takes `--by` with the id of the subagent that made the pass") as unknown });
    expect(await on.run(["comments", on.answer("none.md", "I took none.\n"), "--by", "agent-crafter"])).toMatchObject({ code: 1 });
    await on.said(["comments", on.answer("comments-1.md", closing({ 1: "rejected", 2: "rejected" })), "--by", "agent-crafter"]);
    expect(await count(2)).toEqual([{ is: "stage", folder: on.repo, pane: 7, kind: "fix-pass", round: 0, model: "sonnet" }, { is: "stage-ended", folder: on.repo }]);
    expect(told).toHaveLength(2);
  });

  it("enters a pass after a review round as the fix pass of that round (design H9)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await on.said(["start"]);
    const round = await on.said(["owed"]);
    await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
    const text = await sent(on);
    expect(await on.said(["owed"])).toMatchObject({ step: "comments", batch: 1 });
    expect(await on.run(["comments", on.answer("none.md", "I took none.\n"), "--by", "agent-crafter"])).toEqual({ code: 1, out: "", err: `${stoppedSays("fix-pass", 1, commentsLeftOpen(1, [1, 2]))}\n` });
    // A batch whose `head:` names a commit the repository does not hold cannot tell a fix from what the branch held, and is refused.
    const lost = text.replace(/^head: [0-9a-f]{40}$/mu, `head: ${"d".repeat(40)}`);
    write(on.repo, RECORD, lost);
    commitAll(on.repo, "chore: name a head the repository does not hold");
    expect(await on.run(["comments", on.answer("comments-1.md", closing({ 1: "rejected", 2: "rejected" })), "--by", "agent-crafter"])).toEqual({ code: 1, out: "", err: `${stoppedSays("fix-pass", 1, `the batch's record names the head \`${"d".repeat(40)}\`, and the repository holds no such commit`)}\n` });
  });
});

describe("the way back after a batch of line comments in a pane (#66)", () => {
  it("owes, after a cleared inspection, a batch and its pass small by count, the verifying round on the commits after round 1's target, whose prompt file names the batch; round 2's target then holds the batch, so the gate and the inspection follow and clear the new head (acceptance rows 3 and 12)", async () => {
    const on = await commandOn(cleanups, { world: smallWork });
    await inspectThrough(on);
    const firstTarget = /^target: ([0-9a-f]+) against /mu.exec(read(join(on.repo, recordOf(1))))?.[1];
    expect(await on.said(["owed"])).toMatchObject({ step: "cleared", round: 1 });
    const text = batchSent(on);
    expect(await on.said(["owed"])).toMatchObject({ step: "comments", batch: 1, open: [1, 2] });
    const fix = commitFix(on.repo);
    await on.said(["comments", on.answer("comments-1.md", closing({ 1: `fixed ${fix}`, 2: "rejected" })), "--by", "agent-crafter"]);
    const round = await on.said(["owed"]);
    const roundHead = head(on.repo);
    expect(round).toMatchObject({ step: "round", round: 2, target: `${roundHead}, fixes ${firstTarget ?? "round 1's target"}..${roundHead}` });
    expect(read(round.prompt).split("\n")).toContain(ROUND_READS_BATCH);
    await on.said(["round", on.answer("round-2.md", clean(givenRound(read(round.prompt))))]);
    const recorded = head(on.repo);
    expect(await on.said(["owed"])).toMatchObject({ step: "gate", round: 2 });
    await on.said(["gate"]);
    const inspection = await on.said(["owed"]);
    expect(inspection).toMatchObject({ step: "inspection", round: 2, run: 2, commit: recorded });
    expect(read(inspection.prompt)).not.toContain("line comments");
    await on.said(["inspect", on.answer("inspection-2.md", runSection(givenInspection(read(inspection.prompt)))), "--inspected-by", "agent-inspector", "--model", "owl-large"]);
    expect(await on.said(["owed"])).toMatchObject({ step: "cleared", round: 2, commit: recorded });
  });

  it("names in round 1's prompt each batch the branch holds, where a batch was sent and passed before any round", async () => {
    const on = await commandOn(cleanups, { world: smallWork });
    const text = await sent(on);
    await on.said(["comments", on.answer("comments-1.md", closing({ 1: "rejected", 2: "rejected" })), "--by", "agent-crafter"]);
    const round = await on.said(["owed"]);
    expect(round).toMatchObject({ step: "round", round: 1 });
    expect(read(round.prompt).split("\n")).toContain(ROUND_READS_BATCH);
  });

  it("names, under a route with no review round, each batch the newest cleared inspection's commit does not hold in the prompt of the inspection the pass owes, and none in a run before the batch (Scope item 5)", async () => {
    const on = await commandOn(cleanups, { world: smallWork, env: { OWLERY_ROUTE: '{"route":"inspection","destination":"pull-request","answered":"2026-11-29"}' } });
    await on.said(["start"]);
    await on.said(["gate"]);
    const first = await on.said(["owed"]);
    expect(first).toMatchObject({ step: "inspection", round: 0, run: 1 });
    expect(read(first.prompt)).not.toContain("line comments");
    await on.said(["inspect", on.answer("inspection-1.md", runSection(givenInspection(read(first.prompt)))), "--inspected-by", "agent-inspector", "--model", "owl-large"]);
    const text = batchSent(on);
    await on.said(["comments", on.answer("comments-1.md", closing({ 1: "rejected", 2: "rejected" })), "--by", "agent-crafter"]);
    const second = await on.said(["owed"]);
    expect(second).toMatchObject({ step: "inspection", round: 0, run: 2 });
    const reads = (path: string): string => `- The person's line comments no review round and no cleared inspection has read, in \`${path}\`: each comment is a finding of the person's, and each close block under it the crafter's answer. Read each close against its comment.`;
    expect(read(second.prompt).split("\n")).toContain(reads(RECORD));
    // Once run 2 clears, a second batch is read alone: run 2's commit holds the first.
    await on.said(["inspect", on.answer("inspection-2.md", runSection(givenInspection(read(second.prompt)))), "--inspected-by", "agent-inspector", "--model", "owl-large"]);
    const later = batchSent(on, 2);
    await on.said(["comments", on.answer("comments-2.md", closing({ 1: "rejected", 2: "rejected" })), "--by", "agent-crafter"]);
    const third = await on.said(["owed"]);
    expect(third).toMatchObject({ step: "inspection", round: 0, run: 3 });
    expect(read(third.prompt).split("\n")).toContain(reads(`${DIRECTORY}/trail/comments/batch-2.md`));
  });
});
