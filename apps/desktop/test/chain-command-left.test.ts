// layer: process
// The steps a role's answer leaves for the person in a pane (#2022,
// `src/daemon/chain-command-left.ts`): each subcommand that records an answer
// commits them with the stage's record and names them under `left`, under
// Owlery's sign where the pass left a finding open, a verdict stands over the
// inspector's, a refused call names those no commit holds, and a judgment of
// the route an earlier run left passes the file over. Each case calls the
// subcommands in a temporary repository, in the case's own process, and reads
// the commits they made, and one runs the pull request check over them. The
// words of a step are `answer-steps.test.ts`'s and `met-findings.test.ts`'s. No
// case starts an agent or reaches a remote.
import { existsSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { fixPassSubject, ROUTE_SUBJECT } from "../src/daemon/chain/record-names";
import { batchRecordText } from "../src/daemon/comment-batch";
import { ANSWER_NOT_USED_SAYS } from "../src/daemon/chain-command-stages";
import { readDecisionRecord, withStepTaken } from "../src/daemon/decision-record-text";
import { askBlock, clean, closesBlock, commitFix, givenInspection, givenRound, leavesBlock, metBlock, proofs, roundRecord, runSection } from "./chain-roles";
import { TODAY, commitAll, head, refuseOnce, status, write } from "./chain-work-item";
import { type Owed, commandOn, commandWorld } from "./chain-command-run";
import { DIRECTORY, cleanups, read, recordOf } from "./chain-command-cases";
import { check, runsTheCheck } from "./pr-check-cases";
import { git } from "./repositories";
import { world } from "./worlds";

runsTheCheck(__filename);

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The repository on the cases' branch, built once, whose broad gate is `true`. */
const greetWork = world(() => commandWorld());
/** The pane's environment of a work item whose route the person left to the orchestrator. */
const LEFT_TO_JUDGE = { OWLERY_ROUTE: '{"route":"left","destination":"pull-request","answered":"2026-11-29"}' };
type On = Awaited<ReturnType<typeof commandOn>>;

const DECISIONS = `${DIRECTORY}/decisions.md`;
const ACT = leavesBlock("Publish the page.", "`make`", "It leaves the machine.");
const FOUND = metBlock("The archive loses a line.", "loses");
const PUBLISH = "Publish the page.";
const FILES = "File an issue for a finding outside this work: The archive loses a line.";
/** The two steps that `ACT` and `FOUND` leave, the act by `role` with `sign` at the end of its grounds. */
const stepsBy = (role: string, sign = ""): object[] => [
  { id: 1, does: PUBLISH, how: "`make`", grounds: `It leaves the machine.${sign}`, by: role, state: "left" },
  { id: 2, does: FILES, how: "Archive a work item while its pane still writes. Where: `src/archive.ts:12-20`. Shown: read.", grounds: `Owlery sorted it to an issue on the word of the ${role} on what it costs a person: \`loses\`.${sign}`, by: role, state: "left" },
];
/** What a refused call says after its sentence, of the steps given. */
const uncommitted = (...does: string[]): string => `No commit holds what the answer leaves for the person: ${does.map((each) => `"${each}"`).join(", ")}. The same call with the file records ${does.length === 1 ? "it" : "them"} once the cause is mended.\n`;

/** The steps of the record of decisions the head holds, each without its line. */
const stepsAt = (on: On): object[] => readDecisionRecord(git(on.repo, "show", `HEAD:${DECISIONS}`)).steps.map(({ id, does, how, grounds, by, state }) => ({ id, does, how, grounds, by, state }));
/** The paths the head's commit changed, in their order. */
const changedAt = (on: On): string[] => git(on.repo, "show", "--format=", "--name-only", "HEAD").trim().split("\n").sort();
/** Declares the routing, and gives what `owed` hands. */
const started = async (on: On): Promise<Owed> => {
  await on.said(["start"]);
  return on.said(["owed"]);
};
/** Runs the chain to the fix pass of round 1, whose record holds the findings given open. */
const toPass = async (on: On, findings: number[]): Promise<void> => {
  const given = givenRound(read((await started(on)).prompt));
  await on.said(["round", on.answer("round-1.md", roundRecord(given.heading, given.target, findings))]);
};

describe("the steps a role's answer leaves in a pane (#2022)", () => {
  it("stand in the commit of the orchestrator's judgment of the route, and `route` names them under `left`", async () => {
    const on = await commandOn(cleanups, { world: greetWork, env: LEFT_TO_JUDGE });
    expect(await started(on)).toMatchObject({ step: "route" });
    const answer = on.answer("route.md", `${ACT}\n\`\`\`aicd\nroute: inspection\ngrounds: One greeting changes.\n\`\`\`\n\n${FOUND}`);
    expect(await on.said(["route", answer])).toMatchObject({ recorded: "route", route: "inspection", commit: head(on.repo), left: [PUBLISH, FILES] });
    expect([stepsAt(on), changedAt(on), status(on.repo)]).toEqual([stepsBy("orchestrator"), [DECISIONS, `${DIRECTORY}/routing.md`], []]);
  });

  it("stand in the commit of the round's record, which holds no block of a finding outside the work, beside one for a block Owlery did not read, and `round` names them under `left`", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    const record = proofs(givenRound(read((await started(on)).prompt)));
    // A question no reader takes, since it stands in `<pre>`, is a step beside them that names its line (#2059 H2).
    const unread = "Read the block that line 2 of the proofer's answer opens, which Owlery did not read, and answer or take what it hands you.";
    expect(await on.said(["round", on.answer("round-1.md", `<pre>\n${askBlock({ asks: "Which store?", grounds: "None." })}</pre>\n\n${ACT}\n${record}\n${FOUND}`)])).toMatchObject({ recorded: "round", round: 1, commit: head(on.repo), asks: [], left: [PUBLISH, FILES, unread] });
    const told = { id: 3, does: unread, how: "Its lines: asks: Which store? / grounds: None.", grounds: "Owlery took no question and no act from it: it stands in HTML that shows its text as written.", by: "proofer", state: "left" };
    expect([stepsAt(on), changedAt(on), status(on.repo)]).toEqual([[...stepsBy("proofer"), told], [DECISIONS, recordOf(1)], []]);
    expect(read(join(on.repo, recordOf(1))).trimEnd()).toBe(record.trimEnd());
  });

  it("stand in the commit of a fix pass that closed every finding, with no sign, and `fix-pass` names them under `left`", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await toPass(on, [1]);
    const answer = on.answer("pass.md", `${closesBlock(1, `fixed ${commitFix(on.repo)}`)}\n${ACT}\n${FOUND}`);
    expect(await on.said(["fix-pass", answer, "--by", "agent-crafter"])).toMatchObject({ recorded: "fix-pass", round: 1, commit: head(on.repo), open: [], asks: [], left: [PUBLISH, FILES] });
    expect([stepsAt(on), changedAt(on), status(on.repo)]).toEqual([stepsBy("crafter"), [DECISIONS, recordOf(1)], []]);
  });

  it("say that the pass did not finish where it left a finding open, since the same round's pass is owed again, whose own `left` names what its answer leaves and no step beside it (S12)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await toPass(on, [1, 2]);
    const answer = on.answer("pass.md", `${closesBlock(1, `fixed ${commitFix(on.repo)}`)}\n${ACT}\n${FOUND}`);
    expect(await on.said(["fix-pass", answer, "--by", "the session"])).toMatchObject({ open: [2], left: [PUBLISH, FILES] });
    expect(stepsAt(on)).toEqual(stepsBy("crafter", " The fix pass of round 1 did not finish in the run that left this step, and a later run may leave the same act again in other words."));
    expect(await on.said(["owed"])).toMatchObject({ step: "fix-pass", round: 1, open: [2] });
    // The person marks the act taken, and the pass of the finding left open leaves it anew.
    write(on.repo, DECISIONS, read(join(on.repo, DECISIONS)).replace("state: left", "state: taken"));
    commitAll(on.repo, "chore: mark a step taken");
    const second = on.answer("pass-2.md", `${closesBlock(2, `fixed ${commitFix(on.repo)}`)}\n${ACT}`);
    // A signing program that refuses that pass finds the act named, since the one taken is the first pass's, and the record as it stood.
    refuseOnce(on.repo, fixPassSubject(1));
    expect((await on.run(["fix-pass", second, "--by", "the session"])).err.endsWith(`.\n${uncommitted(PUBLISH)}`)).toBe(true);
    expect(status(on.repo)).toEqual([]);
    expect(await on.said(["fix-pass", second, "--by", "the session"])).toMatchObject({ open: [], left: [PUBLISH] });
    expect(readDecisionRecord(read(join(on.repo, DECISIONS))).steps.map(({ does, state }) => [does, state])).toEqual([[PUBLISH, "taken"], [FILES, "left"], [PUBLISH, "left"]]);
  });

  it("hold one step for a block Owlery did not read that the pass owed again hands back at another line, and `left` names it both times (#2059 H2)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await toPass(on, [1, 2]);
    const unread = `<pre>\n${askBlock({ asks: "Which store?", grounds: "None." })}</pre>\n`;
    const pass = async (finding: number, above: string): Promise<unknown> => (await on.said<{ left: string[] }>(["fix-pass", on.answer(`pass-${String(finding)}.md`, `${above}${unread}\n${closesBlock(finding, `fixed ${commitFix(on.repo)}`)}`), "--by", "the session"])).left;
    const first = await pass(1, "");
    expect(first).toEqual([expect.stringMatching(/^Read the block that line 2 of the crafter's answer opens/u)]);
    expect([await pass(2, "The build ran.\n\n"), stepsAt(on).length]).toEqual([first, 1]);
  });

  it("stand in the commit of the pass of a batch of line comments, and `comments` names them under `left`", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await on.said(["start"]);
    const place = { source: { kind: "branch" as const }, sides: { from: { commit: on.main }, to: "worktree" as const }, path: "feature.txt", side: "new" as const, first: 1, last: 1 };
    const batch = `${DIRECTORY}/trail/comments/batch-1.md`;
    write(on.repo, batch, batchRecordText({ workItem: "1795388700-greet", batch: 1, sent: TODAY, head: head(on.repo), comments: [{ ...place, lines: [{ kind: "added", text: "A greeting" }], text: "End it with a full stop." }] }));
    git(on.repo, "add", "--all");
    git(on.repo, "commit", "--quiet", "-m", "chore: record the person's line comments, batch 1", "-m", "AICD-Routing: 1795388700-greet");
    expect(await on.said(["owed"])).toMatchObject({ step: "comments", batch: 1 });
    const answer = on.answer("comments.md", `${closesBlock(1, `fixed ${commitFix(on.repo)}`)}\n${ACT}\n${FOUND}`);
    expect(await on.said(["comments", answer, "--by", "agent-crafter"])).toMatchObject({ recorded: "comments", batch: 1, commit: head(on.repo), left: [PUBLISH, FILES] });
    expect([stepsAt(on), changedAt(on), status(on.repo)]).toEqual([stepsBy("crafter"), [DECISIONS, batch], []]);
  });

  it("stand in the commit of a verdict that clears, which still stands at the head: `inspect` names them under `left`, `owed` hands no second inspection and the pull request check reads the branch cleared (S13)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await on.said(["round", on.answer("round-1.md", clean(givenRound(read((await started(on)).prompt))))]);
    await on.said(["gate"]);
    const inspection = await on.said(["owed"]);
    const answer = on.answer("inspection.md", `${ACT}\n${runSection(givenInspection(read(inspection.prompt)))}\n${FOUND}`);
    expect(await on.said(["inspect", answer, "--inspected-by", "agent-inspector", "--model", "owl-large"])).toMatchObject({ recorded: "inspection", verdict: "cleared", commit: inspection.commit, left: [PUBLISH, FILES] });
    expect([stepsAt(on), changedAt(on), status(on.repo)]).toEqual([stepsBy("inspector"), [DECISIONS, `${DIRECTORY}/inspection.md`], []]);
    expect(await on.said(["owed"])).toEqual({ step: "cleared", round: 1, commit: inspection.commit, destination: "pull-request" });
    const checked = check({ base: on.folder, repo: on.repo }, "ready", false, false);
    expect(checked.exit, checked.output).toBe(0);
  });

  it("are named by a call whose commit a signing program refused, with the call that records them, and that call leaves one step of each (S14)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await toPass(on, [1]);
    const answer = on.answer("pass.md", `${closesBlock(1, `fixed ${commitFix(on.repo)}`)}\n${ACT}\n${FOUND}`);
    const call = ["fix-pass", answer, "--by", "agent-crafter"];
    const before = head(on.repo);
    refuseOnce(on.repo, fixPassSubject(1));
    const refused = await on.run(call);
    expect([refused.code, refused.out, refused.err.split("\n")[0]]).toEqual([1, "", expect.stringMatching(/^The fix pass of round 1 failed: .*error: the signer refuses; .*\.$/u)]);
    expect(refused.err.split("\n").slice(1).join("\n")).toBe(uncommitted(PUBLISH, FILES));
    expect(head(on.repo)).toBe(before);
    expect(await on.said(call)).toMatchObject({ open: [], left: [PUBLISH, FILES] });
    expect([stepsAt(on), status(on.repo)]).toEqual([stepsBy("crafter"), []]);
    // Once a commit holds them, a refused call names none.
    expect((await on.run(call)).err).toBe("The records owe review round 2, and `fix-pass` records a fix pass. Ask `owed` for the step.\n");
  });

  it("stand in no record after a refused call, so the person is shown none to take before the same call leaves each once, another answer refused between them, and a call refused once a commit holds them names none the person took, but one that differs in its act, its way, its grounds or its role (S14)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await toPass(on, [1]);
    const closes = closesBlock(1, `fixed ${commitFix(on.repo)}`);
    const pass = (name: string, leaves: string): string[] => ["fix-pass", on.answer(name, `${closes}\n${leaves}`), "--by", "agent-crafter"];
    const call = pass("pass.md", `${ACT}\n${FOUND}`);
    for (const [refused, says] of [[call, uncommitted(PUBLISH, FILES)], [pass("other.md", leavesBlock("Publish it.", "`make`", "It leaves.")), uncommitted("Publish it.")]] as const) {
      refuseOnce(on.repo, fixPassSubject(1));
      expect((await on.run([...refused])).err.endsWith(`.\n${says}`)).toBe(true);
      expect(status(on.repo)).toEqual([]);
    }
    expect(await on.said(call)).toMatchObject({ open: [], left: [PUBLISH, FILES] });
    write(on.repo, DECISIONS, withStepTaken(read(join(on.repo, DECISIONS)), 1));
    commitAll(on.repo, "chore: mark a step taken");
    const owesRound = "The records owe review round 2, and `fix-pass` records a fix pass. Ask `owed` for the step.\n";
    expect((await on.run(call)).err).toBe(owesRound);
    const others = [leavesBlock("Publish the site.", "`make`", "It leaves the machine."), leavesBlock(PUBLISH, "`make site`", "It leaves the machine."), leavesBlock(PUBLISH, "`make`", "The page is old.")];
    expect((await on.run(pass("others.md", others.join("\n")))).err).toBe(`${owesRound}${uncommitted("Publish the site.", PUBLISH, PUBLISH)}`);
    expect((await on.run(["inspect", call[1] ?? ""])).err.endsWith(`\n${uncommitted(PUBLISH)}`)).toBe(true);
    expect(stepsAt(on)).toEqual([{ ...stepsBy("crafter")[0], state: "taken" }, stepsBy("crafter")[1]]);
  });

  it("stay in the worktree's record after a refused call where a commit made meanwhile holds them, and so does one the person marked taken meanwhile (S14)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await toPass(on, [1]);
    const call = ["fix-pass", on.answer("pass.md", `${closesBlock(1, `fixed ${commitFix(on.repo)}`)}\n${ACT}\n${FOUND}`), "--by", "agent-crafter"];
    const file = join(on.repo, DECISIONS);
    refuseOnce(on.repo, fixPassSubject(1), `sed '/^step: 1$/,/^state:/s/^state: left$/state: taken/' "${file}" > "${file}.new"; mv "${file}.new" "${file}"`);
    expect((await on.run(call)).err.endsWith(`.\n${uncommitted(PUBLISH, FILES)}`)).toBe(true);
    expect(readDecisionRecord(read(file)).steps.map(({ does, state }) => [does, state])).toEqual([[PUBLISH, "taken"]]);
    rmSync(file);
    // The signing program commits the record of decisions alone, as Owlery commits a word of the person's while a commit waits on a signing program.
    const index = `GIT_INDEX_FILE="${join(on.folder, "index")}"`;
    refuseOnce(on.repo, fixPassSubject(1), `${index} git read-tree HEAD; ${index} git add "${file}"; git update-ref HEAD "$(git commit-tree "$(${index} git write-tree)" -p HEAD -m "chore: record a word")"`);
    const refused = await on.run(call);
    expect([refused.code, refused.err.includes("error: the signer refuses"), refused.err.includes("No commit holds")]).toEqual([1, true, false]);
    expect([stepsAt(on), status(on.repo)]).toEqual([stepsBy("crafter"), []]);
  });

  it("stay in the worktree's record after a refused call where the head, or the record it holds, cannot be read, and are named (S14)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await toPass(on, [1]);
    const call = ["fix-pass", on.answer("pass.md", `${closesBlock(1, `fixed ${commitFix(on.repo)}`)}\n${ACT}`), "--by", "agent-crafter"];
    const steps = (): string[] => readDecisionRecord(read(join(on.repo, DECISIONS))).steps.map(({ does }) => does);
    const file = join(on.repo, ".git/HEAD");
    const names = read(file);
    refuseOnce(on.repo, fixPassSubject(1), `git rev-parse HEAD > "${file}.new"; mv "${file}.new" "${file}"`);
    expect((await on.run(call)).err.endsWith(`.\n${uncommitted(PUBLISH)}`)).toBe(true);
    expect(steps()).toEqual([PUBLISH]);
    writeFileSync(file, names);
    // The signing program commits the record of decisions alone, and git can then not read the text that commit holds.
    const index = `GIT_INDEX_FILE="${join(on.folder, "index")}"`;
    const record = join(on.repo, DECISIONS);
    rmSync(record);
    refuseOnce(on.repo, fixPassSubject(1), `${index} git read-tree HEAD; ${index} git add "${record}"; git update-ref HEAD "$(git commit-tree "$(${index} git write-tree)" -p HEAD -m "chore: record a word")"; id="$(git hash-object "${record}")"; rm -f "${join(on.repo, ".git/objects")}/$(echo "$id" | cut -c1-2)/$(echo "$id" | cut -c3-)"`);
    expect((await on.run(call)).err.endsWith(`.\n${uncommitted(PUBLISH)}`)).toBe(true);
    expect(steps()).toEqual([PUBLISH]);
  });

  it("are named by a call refused before it records the stage: one that lacks an option, one that records another step than the records owe, and one over a round record that does not read (S14)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await started(on);
    const answer = on.answer("answer.md", ACT);
    expect((await on.run(["inspect", answer])).err.endsWith(`run a heavy command the repository names, in its turn on the machine\n${uncommitted(PUBLISH)}`)).toBe(true);
    expect((await on.run(["comments", answer, "--by", "agent-crafter"])).err).toBe(`The records owe review round 1, and \`comments\` records the pass of a batch of line comments. Ask \`owed\` for the step.\n${uncommitted(PUBLISH)}`);
    write(on.repo, recordOf(1), "# Review round 1\n");
    commitAll(on.repo, "docs: a round record with no block");
    const [stopped = "", ...rest] = (await on.run(["round", answer])).err.split("\n");
    expect([stopped.startsWith(`The chain stopped: the reader refuses ${recordOf(1)}: `), rest.join("\n")]).toEqual([true, uncommitted(PUBLISH)]);
  });

  it("are recorded by no call whose answer holds a `leaves:` block the reader refuses, which names the block's line and the steps that read, until the block is mended (S14)", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    const record = clean(givenRound(read((await started(on)).prompt)));
    const before = head(on.repo);
    const refused = await on.run(["round", on.answer("round-1.md", `${ACT}\n\`\`\`aicd\nleaves: Deploy the page.\ngrounds: It leaves.\n\`\`\`\n\n${record}`)]);
    expect([refused.code, refused.out]).toEqual([1, ""]);
    expect(refused.err).toMatch(/^Review round 1 failed: the reader refuses line \d+ of its answer's step: [^\n]*; that step stands in no record\.\n/u);
    expect(refused.err.endsWith(`\n${uncommitted(PUBLISH)}`)).toBe(true);
    expect([head(on.repo), existsSync(join(on.repo, DECISIONS)), status(on.repo)]).toEqual([before, false, []]);
    const mended = on.answer("round-1.md", `${ACT}\n${leavesBlock("Deploy the page.", "`deploy`", "It leaves.")}\n${record}`);
    expect(await on.said(["round", mended])).toMatchObject({ left: [PUBLISH, "Deploy the page."] });
  });

  it("are of the file alone: `route` names them where it refuses over a person's change of the routing, and where it commits a judgment an earlier run left it uses no file, prints no step, and a refusal of that commit names none (S14, S15)", async () => {
    const on = await commandOn(cleanups, { world: greetWork, env: LEFT_TO_JUDGE });
    await started(on);
    const judged = (route: string, step: string): string => on.answer(`${route}.md`, `${step}\n\`\`\`aicd\nroute: ${route}\ngrounds: One greeting changes.\n\`\`\`\n`);
    const file = join(on.repo, DIRECTORY, "routing.md");
    const declared = read(file);
    writeFileSync(file, declared.replace("| Merge | the person |", "| Merge | Owlery |"));
    const over = await on.run(["route", judged("inspection", ACT)]);
    expect([over.err.startsWith("The orchestrator's judgment of the route failed: "), over.err.endsWith(`.\n${uncommitted(PUBLISH)}`)]).toEqual([true, true]);
    writeFileSync(file, declared);
    // The signing program refuses the judgment's commit, which leaves the judgment and its step in the worktree.
    refuseOnce(on.repo, ROUTE_SUBJECT);
    expect((await on.run(["route", judged("inspection", ACT)])).err.endsWith(`error: the signer refuses.\n${uncommitted(PUBLISH)}`)).toBe(true);
    const other = judged("whole", leavesBlock("Deploy the page.", "`deploy`", "It leaves."));
    refuseOnce(on.repo, ROUTE_SUBJECT);
    const again = await on.run(["route", other]);
    expect([again.err.endsWith("error: the signer refuses.\n"), again.err.includes("No commit holds")]).toEqual([true, false]);
    const recorded = await on.said<{ left: string[]; says: string }>(["route", other]);
    expect(recorded).toMatchObject({ route: "inspection", left: [] });
    expect(recorded.says.startsWith(ANSWER_NOT_USED_SAYS)).toBe(true);
    expect([stepsAt(on), status(on.repo)]).toEqual([[stepsBy("orchestrator")[0]], []]);
  });
});
