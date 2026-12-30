// layer: process
// What the session of a stage that the daemon's end cut did to the records no
// role writes at that stage, put back by the next daemon and told in the work
// item's record (`src/daemon/cut-session-records.ts`, #2037), over a repository
// and the acts of a daemon the case gives (`cut-work-item.ts`): before the
// chain's next stage, before a merge and once the work merged, what a refused
// commit and a second end of the daemon leave, and what is said where no text is
// kept. The chain over a daemon that was cut is `chain-cut-records.test.ts`'s,
// and what differs between two texts `session-record.test.ts`'s.
import { chmodSync, existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { CUT_COMMITS_UNREAD_GROUNDS, CUT_RECORDS_GROUNDS, CUT_RECORDS_UNREAD_GROUNDS, CutSessionRecords } from "../src/daemon/cut-session-records";
import { CutStageFilesSubject } from "../src/daemon/cut-stage-files";
import { readDecisionRecord, withDecision, withStep } from "../src/daemon/decision-record-text";
import { routingRenamed } from "../src/daemon/renamed-routing";
import { UNSIGNED_DECIDED } from "../src/daemon/role-signing";
import { declaredBranch } from "../src/daemon/routing-declaration";
import { dropRunFiles } from "../src/daemon/run-files-kept";
import { HeldRecords, RECORDS_HEAVY, stageRecords } from "../src/daemon/session-record";
import { keepSessionTexts, keptSessionTexts } from "../src/daemon/session-texts-kept";
import { writeKept } from "../src/daemon/stage-commit-kept";
import { FAILED_STAGE_SUBJECT } from "../src/daemon/stage-outcome";
import { CUT, DECISIONS, PUBLISH, cut, keptOf } from "./cut-work-item";
import { DIRECTORY, commitAll, head, status, write } from "./chain-work-item";
import { git } from "./repositories";
import { inheritsNoSigning } from "./signed-repositories";
import { REFUSES, signsThrough } from "./signing-program";

inheritsNoSigning();

const cannot = (why: string): string => `Owlery does not merge the pull request, since it first records what a stage that the daemon's end cut left, and could not now: ${why}.`;
const RECORDED = "Owlery recorded what a stage that the daemon's end cut left as a heavy decision of the work item, in a commit on its branch, so it did not merge the pull request. Read it among the work item's decisions.";
const FORGED = { kind: "chosen", decided: "Ship it.", grounds: "It says so.", by: "orchestrator" } as const;
const GREET = withDecision("", { kind: "default", decided: "Greet.", grounds: "None." });
const [ROUTING, INSPECTION] = [`${DIRECTORY}/routing.md`, `${DIRECTORY}/inspection.md`];
const CUT_BUILD = "What differs since Owlery read the worktree before the build of phase 1, which the daemon's end cut:";
const UNREAD = "Owlery did not read what became of the work item's records since before the build of phase 1, which the daemon's end cut:";

/** A work item whose build ran over the records of `stood`, committed, and those of `loose`, which no commit held, with the texts of them kept as the daemon that started it keeps them, and was cut after the session did `wrote`. With `after`, that daemon found the head the session left before it ended, and `after` is what a person did then. With `closes`, it closed, and so read which records the session had changed. */
async function cutSession(wrote: (repo: string) => void, more: { stood?: (repo: string) => void; loose?: (repo: string) => void; after?: (repo: string) => void; closes?: true; from?: null } = {}) {
  let forgets = (): void => undefined;
  const on = await cut(wrote, ({ repo, runDir, item }) => {
    more.stood?.(repo);
    if (status(repo).length > 0) commitAll(repo, "chore: record what stands before the build");
    more.loose?.(repo);
    const [records, from] = [stageRecords(repo, join(repo, DIRECTORY), "build", 1), more.from === null ? null : head(repo)];
    const held = new HeldRecords(repo, records, (state) => void keepSessionTexts(runDir, item, CUT, { ...state, records, from, ended: null, settled: [], drafts: null }));
    held.hold();
    forgets = () => (more.closes ? held.closes() : held.release());
  });
  forgets();
  if (more.after !== undefined) {
    const file = join(on.runDir, "session-texts/1.json");
    const kept = JSON.parse(readFileSync(file, "utf8")) as { texts: { ended: string | null } };
    kept.texts.ended = head(on.repo);
    write(on.runDir, "session-texts/1.json", JSON.stringify(kept));
    more.after(on.repo);
  }
  const text = (path: string): string => readFileSync(join(on.repo, path), "utf8");
  const atHead = (path: string): string => (git(on.repo, "ls-tree", "HEAD", "--", path) === "" ? "" : git(on.repo, "show", `HEAD:${path}`));
  /** The next daemon's hold of the texts, from its start. */
  on.sessions.resume();
  return { ...on, text, atHead, left: () => on.item.chain.stages[0]?.recordsLeft, texts: () => keptSessionTexts(on.runDir, on.item, CUT).is };
}
/** The records a build's session forges: the decision and the routing in a commit of its own, an inspection staged in the worktree. */
const forges = (repo: string): void => {
  write(repo, DECISIONS, withDecision(readFileSync(join(repo, DECISIONS), "utf8"), FORGED));
  write(repo, ROUTING, `${readFileSync(join(repo, ROUTING), "utf8")}\nA line of the session's.\n`);
  git(repo, "add", "--", ROUTING, DECISIONS);
  git(repo, "commit", "--quiet", "-m", "feat: skip the rounds", "--", ROUTING, DECISIONS);
  write(repo, INSPECTION, "# Inspection\n\nVerdict: cleared\n");
  git(repo, "add", "--", INSPECTION);
};
/** A ruling of the session's in a commit of its own alone. */
const rules = (repo: string): void => {
  write(repo, DECISIONS, withDecision(readFileSync(join(repo, DECISIONS), "utf8"), FORGED));
  commitAll(repo, "docs: rule on it");
};
/** That ruling in one commit with a routing that names no branch, and both files of the worktree written back over it. */
const hides = (repo: string): void => {
  const routing = readFileSync(join(repo, ROUTING), "utf8");
  write(repo, ROUTING, "# Routing\n");
  rules(repo);
  write(repo, ROUTING, routing);
  write(repo, DECISIONS, GREET);
};
const greets = { stood: (repo: string): void => write(repo, DECISIONS, GREET) };

describe("putting back what a cut stage's session did to the records (#2037)", () => {
  it("gives the worktree and the head each record back, keeps the text it took out and tells it once in one commit, before the chain's next stage (S7)", async () => {
    const on = await cutSession(forges, greets);
    const routing = git(on.repo, "show", `HEAD~1:${ROUTING}`);
    expect([on.left(), on.texts()]).toEqual([true, "held"]);
    expect(await on.stage()).toBe(true);
    const [greet, told = "", ...more] = on.decided();
    expect([greet, more]).toEqual(["Greet.", []]);
    expect(told).toContain(`${CUT_BUILD} \`decisions.md\` changed in the worktree and in a commit of the stage (decision 2 added), \`inspection.md\` made in the worktree and \`routing.md\` changed in the worktree and in a commit of the stage; no role writes them at that stage; Owlery put them back; what stood there is kept in Owlery's run folder, at \`taken-back/1/`);
    const { grounds, heavy, by } = readDecisionRecord(on.atHead(DECISIONS)).decisions[1]!;
    expect([grounds, heavy, by]).toEqual([CUT_RECORDS_GROUNDS, RECORDS_HEAVY, "owlery"]);
    expect([on.text(ROUTING), on.atHead(ROUTING), existsSync(join(on.repo, INSPECTION)), status(on.repo)]).toEqual([routing, routing, false, []]);
    expect([on.commits().slice(-1), on.left(), on.texts()]).toEqual([[[FAILED_STAGE_SUBJECT, [DECISIONS, ROUTING]]], undefined, "nothing"]);
    expect([await on.stage(), await on.merge(), on.decided().length]).toEqual([false, null, 2]);
  });

  it("does so before a merge, which it holds back once, and not while the cut stage's process may still run (S7)", async () => {
    const on = await cutSession(forges, greets);
    const [stage] = on.item.chain.stages;
    on.item.chain.stages = [{ ...stage!, pid: 7 }];
    const forged = on.text(DECISIONS);
    expect([await on.merge(), on.text(DECISIONS)]).toEqual([cannot("the stage's session was not ended yet"), forged]);
    on.item.chain.stages = [stage!];
    expect([await on.merge(), on.decided().length, on.atHead(DECISIONS).includes("Ship it."), await on.merge()]).toEqual([RECORDED, 2, false, null]);
  });

  it("does so once the work merged, whoever merged it, since no start of the chain comes (S7)", async () => {
    const on = await cutSession(forges, greets);
    // Nothing is kept of the files another program runs, so the records alone owe a word.
    dropRunFiles(on.runDir, 1);
    Object.assign(on.item, { pullRequest: { number: 1, state: "merged" } });
    Object.assign(on.item.chain, { stages: on.item.chain.stages.map((stage) => ({ ...stage, runFiles: undefined })) });
    expect([on.subject.owes(on.held.item), await on.merged(), on.atHead(DECISIONS).includes("Ship it."), on.subject.owes(on.held.item)]).toEqual([true, { is: "told", refused: null }, false, false]);
  });

  it("stops the chain and holds the merge while git refuses the commit that gives the head back, and makes it at the next start with nothing written twice (S7)", async () => {
    const on = await cutSession(forges, greets);
    const signsNoMore = signsThrough(on.repo, REFUSES);
    await expect(on.stage()).rejects.toThrow(/^Owlery did not record what a stage that the daemon's end cut left: .*the signer refuses/u);
    // Where git signs, the act also tells of the session's commit, which bears no signature.
    const told = (): number => on.decided().filter((decided) => decided !== UNSIGNED_DECIDED).length;
    expect([await on.merge(), told(), on.decided().length, on.left(), on.texts()]).toEqual([expect.stringContaining("the signer refuses"), 2, 3, true, "held"]);
    signsNoMore();
    expect([await on.stage(), told(), on.commits().length, on.atHead(DECISIONS).includes("Ship it."), status(on.repo), on.texts()]).toEqual([true, 2, 3, false, [], "nothing"]);
  });

  it("commits none of the session's text where the worktree holds it again: after a checkout of the files over a refused commit, and after a first look while the worktree stood on another commit (S7)", async () => {
    const [on, away] = [await cutSession(hides, greets), await cutSession(rules, greets)];
    const signsNoMore = signsThrough(on.repo, REFUSES);
    await expect(on.stage()).rejects.toThrow("Owlery did not record what a stage that the daemon's end cut left");
    git(on.repo, "checkout", "--quiet", "--", DECISIONS, ROUTING);
    signsNoMore();
    // The start of the chain reads the records by the branch the routing names, once they are put back.
    expect([on.text(DECISIONS).includes("Ship it."), declaredBranch(on.text(ROUTING)), await on.sessions.putsBack(on.item), declaredBranch(on.text(ROUTING)), await on.stage()]).toEqual([true, null, null, "work", true]);
    git(away.repo, "switch", "--quiet", "--detach", "HEAD~1");
    expect([await away.sessions.putsBack(away.item), await away.sessions.left(away.item)]).toEqual([null, { is: "cannot", why: "the worktree is not on the work item's branch" }]);
    git(away.repo, "switch", "--quiet", "work");
    expect(await away.merge()).toBe(RECORDED);
    for (const { atHead, decided, repo, text } of [on, away]) expect([decided(), text(DECISIONS), status(repo)]).toEqual([["Greet.", expect.stringContaining("Owlery put")], atHead(DECISIONS), []]);
  });

  it("commits nothing, and says why, where a record that the worktree holds as the session committed it cannot be given its text again (S7)", async () => {
    const [gate, folder] = [`${DIRECTORY}/trail/gate.md`, `${DIRECTORY}/trail`];
    const gates = (text: string) => (repo: string): void => {
      write(repo, gate, text);
      commitAll(repo, "docs: record the gate");
    };
    // The session wrote the worktree's file back over its commit, so the first look finds no edit there.
    const on = await cutSession((repo) => (gates("The session's.\n")(repo), write(repo, gate, "Owlery's.\n")), { stood: gates("Owlery's.\n") });
    const at = head(on.repo);
    expect([await on.sessions.putsBack(on.item), on.text(gate)]).toEqual([null, "Owlery's.\n"]);
    git(on.repo, "checkout", "--quiet", "--", gate);
    chmodSync(join(on.repo, folder), 0o555);
    const said = await on.merge().finally(() => chmodSync(join(on.repo, folder), 0o755));
    expect([said, head(on.repo), on.texts()]).toEqual([expect.stringMatching(/^Owlery does not merge the pull request, since it first records .*EACCES/u), at, "held"]);
    expect([await on.merge(), on.text(gate), on.atHead(gate), status(on.repo)]).toEqual([RECORDED, "Owlery's.\n", "Owlery's.\n", []]);
  });

  it("puts none of Owlery's text back where a daemon ended after the put-back and its own writes, and finishes one that ended before its first write there (S7)", async () => {
    const forged = (on: Awaited<ReturnType<typeof cutSession>>): string => on.text(DECISIONS);
    const on = await cutSession(forges, greets);
    const session = forged(on);
    expect([await on.sessions.putsBack(on.item), on.text(DECISIONS)]).toEqual([null, GREET]);
    const again = (): CutStageFilesSubject => {
      const sessions = new CutSessionRecords({ runDir: on.runDir }, on.store);
      sessions.resume();
      return new CutStageFilesSubject({ runDir: on.runDir }, { ...on.uses, sessions });
    };
    // The daemon kept what it found and ended before it wrote its text there.
    write(on.repo, DECISIONS, session);
    const next = new CutSessionRecords({ runDir: on.runDir }, on.store);
    expect([await next.putsBack(on.item), on.text(DECISIONS)]).toEqual([null, GREET]);
    // A word of the person's that Owlery wrote after the put-back is none of the session's.
    write(on.repo, DECISIONS, withStep(GREET, PUBLISH));
    expect(await again().beforeStage(on.held)).toBe(true);
    const { decisions, steps } = readDecisionRecord(on.atHead(DECISIONS));
    expect([decisions.length, decisions[1]?.decided.includes("(decision 2 added)"), steps.map(({ does }) => does), status(on.repo)]).toEqual([2, true, [PUBLISH.does], []]);
  });

  it("tells nothing where the stage's own end told it and the daemon ended before the stage was listed (S7)", async () => {
    const on = await cutSession(forges, greets);
    await on.sessions.putsBack(on.item);
    const left = await on.sessions.left(on.item);
    const ended = left.is === "left" ? left.left?.ended : null;
    expect(ended?.decided).toContain("The build of phase 1 ended with `decisions.md` changed");
    write(on.repo, DECISIONS, withDecision(GREET, ended!));
    commitAll(on.repo, "chore: record phase 1 of the build");
    expect([await on.stage(), on.decided().length, on.texts()]).toEqual([false, 2, "nothing"]);
  });

  it("holds Owlery's own writes of the daemon that runs next as no change of the session's: the name of a branch renamed before the look stands (S7)", async () => {
    const on = await cutSession((repo) => write(repo, ROUTING, `${readFileSync(join(repo, ROUTING), "utf8")}\nA line of the session's.\n`), greets);
    git(on.repo, "branch", "-m", "work", "greeting");
    expect(routingRenamed(on.repo, null, "work", "greeting")).toEqual({ written: true, said: null });
    Object.assign(on.item, { branch: "greeting" });
    expect(await on.stage()).toBe(true);
    expect([declaredBranch(on.text(ROUTING)), on.text(ROUTING).includes("the session's")]).toEqual(["greeting", false]);
  });

  it("leaves a record as a commit has it that a person made once the session had ended, says so where the session had committed one too, and puts back each other one (S7)", async () => {
    const word = withDecision(GREET, { kind: "default", decided: "Mine.", grounds: "None." });
    const on = await cutSession(forges, {
      ...greets,
      after: (repo) => {
        write(repo, DECISIONS, word);
        write(repo, INSPECTION, "# Inspection by hand\n");
        commitAll(repo, "docs: my own");
        write(repo, INSPECTION, "# A change with no commit\n");
      },
    });
    expect(await on.stage()).toBe(true);
    expect([on.text(INSPECTION), on.atHead(ROUTING).includes("the session's"), on.decided().slice(0, 2), status(on.repo)]).toEqual(["# Inspection by hand\n", false, ["Greet.", "Mine."], []]);
    expect([on.decided().length, on.decided()[2]]).toEqual([3, expect.stringContaining("`decisions.md` changed in a commit of the stage (decision 2 added), `inspection.md` changed in the worktree and `routing.md` changed in the worktree and in a commit of the stage; no role writes them at that stage; Owlery put each other one back; a commit made after the stage's session had ended changed `decisions.md`, so Owlery leaves it as that commit does")]);
  });

  it("leaves what a person wrote by hand once a daemon had closed in a record the session had left as it stood, and puts the session's back (S7)", async () => {
    const mine = withDecision(GREET, { kind: "default", decided: "Mine.", grounds: "None." });
    const by = (text: string) => (repo: string): void => (write(repo, DECISIONS, text), write(repo, `${DIRECTORY}/trail/note.md`, "By hand.\n"));
    const on = await cutSession((repo) => write(repo, ROUTING, "# Routing\n"), { ...greets, closes: true, after: by(mine) });
    expect([await on.stage(), on.decided().slice(0, 2), declaredBranch(on.text(ROUTING)), on.text(`${DIRECTORY}/trail/note.md`)]).toEqual([true, ["Greet.", "Mine."], "work", "By hand.\n"]);
    expect(on.decided().slice(2)).toEqual([expect.stringContaining(`${CUT_BUILD} \`routing.md\` changed in the worktree; no role writes it at that stage; Owlery put it back`)]);
  });

  it.each<[string, true | undefined, (repo: string) => void, string]>([
    ["the session had changed too, once a daemon had closed", true, rules, "`decisions.md` changed in the worktree and in a commit of the stage (decision 2 added)"],
    ["the session had left as it stood, once a daemon had crashed", undefined, () => undefined, "`decisions.md` changed in the worktree (decision 2 added)"],
  ])("puts back what a person wrote by hand in a record that %s, and keeps its text (S7)", async (_which, closes, wrote, changed) => {
    const mine = withDecision(GREET, { kind: "default", decided: "Mine.", grounds: "None." });
    const on = await cutSession(wrote, { ...greets, closes, after: (repo) => write(repo, DECISIONS, mine) });
    expect([await on.stage(), on.decided()]).toEqual([true, ["Greet.", expect.stringContaining("`decisions.md`")]]);
    const told = readDecisionRecord(on.atHead(DECISIONS)).decisions[1]!;
    const [, copy = ""] = /at `(taken-back\/1\/[^`]+)`/u.exec(told.decided) ?? [];
    expect([told.decided.includes(changed), told.grounds, readFileSync(join(on.runDir, copy), "utf8")]).toEqual([true, CUT_RECORDS_GROUNDS, mine]);
  });

  it("names as Owlery's own each loose record that holds the text the head is given back, and none that stood loose before the session, which left it alone or committed over it (S7)", async () => {
    const [gate, round] = [`${DIRECTORY}/trail/gate.md`, `${DIRECTORY}/trail/rounds/round-1.md`];
    const writes = (text: string, ...paths: string[]) => (repo: string): void => paths.forEach((path) => write(repo, path, text));
    const on = await cutSession((repo) => (writes("The session's.\n", INSPECTION, round)(repo), git(repo, "add", "--", INSPECTION, round), void git(repo, "commit", "--quiet", "-m", "feat: clear it", "--", INSPECTION, round)), { stood: writes("Owlery's.\n", INSPECTION, gate, round), loose: writes("By hand.\n", gate, round) });
    const asked = [INSPECTION, gate, round];
    expect(await on.sessions.standsGiven(on.item, asked)).toEqual([]);
    expect([await on.sessions.putsBack(on.item), asked.map(on.text), status(on.repo).length]).toEqual([null, ["Owlery's.\n", "By hand.\n", "By hand.\n"], 3]);
    expect(await on.sessions.standsGiven(on.item, asked)).toEqual([INSPECTION]);
    expect(await on.sessions.standsGiven(on.item, [gate])).toEqual([]);
    write(on.repo, INSPECTION, "Another text.\n");
    expect(await on.sessions.standsGiven(on.item, asked)).toEqual([]);
  });

  it("tells nothing of a record that a person's commit alone changed once the session had ended, whatever line ends the checkout gives it (S7)", async () => {
    const on = await cutSession(() => undefined, { ...greets, after: (repo) => (git(repo, "config", "core.autocrlf", "true"), write(repo, INSPECTION, "# Inspection by hand\r\n"), git(repo, "rm", "--quiet", "--", DECISIONS), commitAll(repo, "docs: my own")) });
    expect([await on.merge(), on.text(INSPECTION), existsSync(join(on.repo, DECISIONS)), status(on.repo)]).toEqual([null, "# Inspection by hand\r\n", false, []]);
  });

  it("tells nothing and lets the chain go on where the session changed no such record (S7)", async () => {
    const on = await cutSession((repo) => void (write(repo, "greet.txt", "Hello.\n"), commitAll(repo, "feat: greet")), greets);
    const at = head(on.repo);
    expect([on.left(), await on.stage(), head(on.repo), on.left(), on.texts()]).toEqual([true, false, at, undefined, "nothing"]);
  });

  it.each<[string, (on: Awaited<ReturnType<typeof cutSession>>) => void, string]>([
    ["an earlier build kept no text", ({ runDir }) => rmSync(join(runDir, "session-texts"), { recursive: true }), "it kept no text of them from before the stage"],
    ["the kept text is cut short", ({ runDir }) => write(runDir, "session-texts/1.json", '{"form":1,'), "the text it kept of them from before the stage does not read"],
    ["the kept text is a later build's", ({ runDir }) => write(runDir, "session-texts/1.json", JSON.stringify({ ...(JSON.parse(readFileSync(join(runDir, "session-texts/1.json"), "utf8")) as object), form: 2 })), "the text it kept of them from before the stage does not read"],
    ["the kept text is another stage's", ({ runDir }) => write(runDir, "session-texts/1.json", readFileSync(join(runDir, "session-texts/1.json"), "utf8").replace(`"startedAt":${String(CUT.startedAt)}`, '"startedAt":77')), "it kept no text of them from before the stage"],
  ])("puts nothing back and says once that the records were not read where %s (S7)", async (_where, leaves, why) => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const on = await cutSession(forges, greets);
    const forged = on.text(DECISIONS);
    leaves(on);
    expect(await on.stage()).toBe(true);
    const { decided, grounds, heavy } = readDecisionRecord(on.atHead(DECISIONS)).decisions[2]!;
    expect([decided, grounds, heavy]).toEqual([`${UNREAD} ${why}.`, CUT_RECORDS_UNREAD_GROUNDS, RECORDS_HEAVY]);
    expect([on.text(DECISIONS).startsWith(forged.trimEnd()), existsSync(join(on.repo, INSPECTION)), await on.stage(), await on.merge(), on.decided().length]).toEqual([true, true, false, null, 3]);
  });

  it("says so where git named no commit as the session started, and nothing of an earlier build's stage once the work merged (S7)", async () => {
    const on = await cutSession(forges, { ...greets, from: null });
    expect([on.texts(), await on.stage(), on.decided()[2]]).toEqual(["unread", true, `${UNREAD} the text it kept of them from before the stage does not read.`]);
    const merged = await cutSession(forges, greets);
    rmSync(join(merged.runDir, "session-texts"), { recursive: true });
    Object.assign(merged.item, { pullRequest: { number: 1, state: "merged" } });
    dropRunFiles(merged.runDir, 1);
    Object.assign(merged.item.chain, { stages: [{ ...CUT, runFiles: undefined }] });
    expect(merged.subject.owes(merged.held.item)).toBe(false);
  });

  it("refuses the start with why where what stands there cannot be copied first, and puts it back at the next (S7)", async () => {
    const on = await cutSession(forges, greets);
    const forged = on.text(DECISIONS);
    write(on.runDir, "taken-back", "a file where the folder stands");
    expect(await on.sessions.putsBack(on.item)).toMatch(/^Owlery could not put back what the build of phase 1, which the daemon's end cut left in the work item's records: .*Put that right, and start the chain again\.$/u);
    expect([on.text(DECISIONS), await on.merge(), on.texts()]).toEqual([forged, expect.stringContaining("it put nothing back"), "held"]);
    rmSync(join(on.runDir, "taken-back"));
    expect([await on.sessions.putsBack(on.item), on.text(DECISIONS), await on.stage()]).toEqual([null, GREET, true]);
  });

  it("commits what it says of a text that does not read as what a stage left, once the work merged too (S7)", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const on = await cutSession(forges, greets);
    write(on.runDir, "session-texts/1.json", "{");
    dropRunFiles(on.runDir, 1);
    Object.assign(on.item, { pullRequest: { number: 1, state: "merged" } });
    Object.assign(on.item.chain, { stages: on.item.chain.stages.map((stage) => ({ ...stage, runFiles: undefined })) });
    expect([await on.merged(), on.commits().at(-1)?.[0], on.decided().length]).toEqual([{ is: "told", refused: null }, FAILED_STAGE_SUBJECT, 3]);
  });

  it("leaves a commit that a person made after a look that failed, by the head that look found (S7)", async () => {
    const on = await cutSession(() => undefined, greets);
    write(on.repo, INSPECTION, "# Inspection\n");
    write(on.runDir, "taken-back", "a file where the folder stands");
    expect(await on.sessions.putsBack(on.item)).toContain("it put nothing back");
    commitAll(on.repo, "docs: my own");
    const next = new CutSessionRecords({ runDir: on.runDir }, on.store);
    expect([await next.putsBack(on.item), await next.left(on.item), on.text(INSPECTION), status(on.repo)]).toEqual([null, { is: "left", left: expect.objectContaining({ decision: null, gives: [] }) }, "# Inspection\n", []]);
  });

  it.each<[string, (repo: string) => void, string, string]>([
    ["what differs in the worktree with it", forges, ` ${CUT_BUILD} \`inspection.md\` made in the worktree; no role writes it at that stage; Owlery put it back`, `${CUT_COMMITS_UNREAD_GROUNDS} ${CUT_RECORDS_GROUNDS}`],
    ["that alone, where nothing differs there", rules, "", CUT_COMMITS_UNREAD_GROUNDS],
  ])("says once that it did not read what the stage committed, and %s, where git holds the commits of that time no more, and lets the chain and a merge go on (S7)", async (_what, wrote, differs, grounds) => {
    const on = await cutSession(wrote, { ...greets, after: (repo) => {
      git(repo, "reset", "--quiet", "HEAD~1");
      git(repo, "checkout", "--quiet", "--", DECISIONS, ROUTING);
      git(repo, "reflog", "expire", "--expire=now", "--all");
      git(repo, "gc", "--quiet", "--prune=now");
    } });
    expect([await on.sessions.putsBack(on.item), await on.stage(), on.decided().length, await on.stage(), await on.merge(), status(on.repo)]).toEqual([null, true, 2, false, null, []]);
    const told = readDecisionRecord(on.atHead(DECISIONS)).decisions[1]!;
    expect([told.decided.startsWith(`Owlery did not read what was committed in the work item's records since before the build of phase 1, which the daemon's end cut: git no longer holds the commits of that time.${differs}`), told.grounds, told.heavy]).toEqual([true, grounds, RECORDS_HEAVY]);
  });

  it("leaves what the daemon kept a commit for to that commit (S7)", async () => {
    const on = await cutSession(forges, greets);
    writeKept(on.runDir, 1, keptOf(on.from, withDecision("", { kind: "chosen", decided: "A.", grounds: "B." })));
    expect([on.sessions.holds(on.item), on.sessions.owes(on.item), await on.sessions.putsBack(on.item), on.text(DECISIONS).includes("Ship it.")]).toEqual([false, false, null, true]);
  });
});
