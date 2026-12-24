// layer: daemon
// The ruling the order owes on a question a stage asked, where the record of
// decisions the branch's head holds has the question and no ruling on it
// (#1969): the chain's run at that step, a daemon that ended or a commit git
// refused before the ruling was committed, a session that failed or was
// stopped, a cleared inspection over such a question, and a merge of the base
// after it. Each case commits the question itself, as a head that holds one
// stands. Which questions lack a ruling is `stage-questions.test.ts`'s, the
// step's place in the order `chain.test.ts`'s and `chain-skeletons.test.ts`'s,
// and a pane at the step `chain-command-ruling.test.ts`'s. Every session runs
// on the fake adapter with the suite's stand-in for `gh`, and no case starts
// an agent.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { PullRequest } from "../src/shared/protocol-github";
import { type AskingStage, readDecisionRecord, withDecision, withStageQuestion, withoutBlock } from "../src/daemon/decision-record-text";
import { BASE } from "./bring-up-world";
import { repoView, viewAt } from "./chain-delegated";
import { type Roles, clean, commitVerdict, givenQuestions, judges, noted, roles, rulingBlock } from "./chain-roles";
import { PULL_REQUEST_URL, client, stageWorld, standing } from "./chain-run";
import { type Cleanups, commitAll, commitsAfterMain, head, refuseOnce, status } from "./chain-work-item";
import { ended } from "./cut-stages";
import { TITLES, directoryOf, handedCleared } from "./merge-pass-world";
import { git } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` with its round 1 closed and its broad gate owed, built once for the file. */
const settledWork = world(() => stageWorld("settled"));
/** The work item `Merged work`, cleared, whose merge the person gave to Owlery. */
const handedWork = world(handedCleared);

const SUBJECT = "chore: record the orchestrator's judgment after round 1";
const ROUND_1: AskingStage = { stage: "round", number: 1 };
const FIX_PASS_1: AskingStage = { stage: "fix-pass", number: 1 };
/** The questions of a case, by what each asks: two of round 1 with one of the fix pass between them. */
const STORE = "Which store holds the drafts?";
const FLAG = "Is the old flag still read?";
const TITLE = "Which title does the page take?";

/** Commits on the work item's branch the questions given into its record of decisions, each as its stage left it, with ids from 1. */
function asks(worktree: string, ...questions: [asks: string, at: AskingStage][]): string {
  const file = join(worktree, directoryOf(worktree), "decisions.md");
  const from = existsSync(file) ? readFileSync(file, "utf8") : "";
  writeFileSync(file, questions.reduce((text, [asked, at]) => withStageQuestion(text, { asks: asked, grounds: "The frame names none.", by: at.stage === "round" ? "proofer" : "crafter", at, options: [], default: null }), from));
  return commitAll(worktree, "chore: record a question of a stage");
}

/** The record of decisions a commit of the branch holds. */
const recordAt = (worktree: string, commit = "HEAD") => readDecisionRecord(git(worktree, "show", `${commit}:${directoryOf(worktree)}/decisions.md`));
/** The question each ruling at the head opens its grounds with, in the record's order. */
const ruled = (worktree: string): string[] => {
  const { decisions, steps } = recordAt(worktree);
  return [...decisions, ...steps].map(({ id, grounds }) => [id, /^On question \d+: /u.exec(grounds)?.[0] ?? grounds] as const).sort(([a], [b]) => a - b).map(([, opening]) => opening);
};
/** How many commits stand under the ruling's subject. */
const rulings = (worktree: string): number => commitsAfterMain(worktree).filter(({ subject }) => subject === SUBJECT).length;

/** The work item `Cleared work`, whose head holds the questions given, with a daemon whose sessions act as the roles given: `held` is asked before each session of the orchestrator works, and one it answers true for never ends by itself. */
async function asked(questions: [asks: string, at: AskingStage][], given: { orchestrator?: Roles["orchestrator"]; held?: () => boolean } = {}) {
  const adapter = () => noted(roles({ proofer: clean, ...(given.orchestrator === undefined ? {} : { orchestrator: given.orchestrator }) }, { work: (_cwd, _prompt, role) => (role?.role === "orchestrator" && given.held?.() ? new Promise<void>(() => {}) : undefined) }));
  const first = adapter();
  const stood = await standing(cleanups, ["Cleared work"], { world: settledWork, roleAdapter: first.adapter });
  const { id, worktree } = stood.workItems[0]!;
  asks(worktree, ...questions);
  const next = async () => {
    const { adapter: another, started } = adapter();
    const c = await client(await stood.start({ roleAdapter: another }), cleanups);
    await c.message("ready");
    return { c, prompts: () => promptsOf(started) };
  };
  return { ...stood, id, worktree, next, prompts: () => promptsOf(first.started) };
}
/** The prompts the orchestrator was given. */
const promptsOf = (started: ReturnType<typeof noted>["started"]): string[] => started.filter(({ role }) => role?.role === "orchestrator").map(({ prompt }) => prompt);
/** Which of a case's questions a prompt gives, in its order. */
const given = (prompt: string): string[] => [...prompt.matchAll(/^\d+\. (.+)$/gmu)].map(([, question = ""]) => question);
/** The stages a chain lists, each with its round and its state. */
const stagesOf = ({ stages }: Awaited<ReturnType<typeof ended>>) => stages.map(({ kind, round, state }) => [kind, round, state]);

describe("the ruling a head owes on a stage's question", () => {
  it("is asked for on the questions of the stage that asked the first of them, then on the next stage's, and on none that has its ruling, each listed and committed as a ruling after the round, before the gate the chain then owes, with the question's id at the opening of each decision's and step's grounds (Q3)", async () => {
    const { c, id, worktree, prompts } = await asked([[STORE, ROUND_1], [TITLE, FIX_PASS_1], [FLAG, ROUND_1], ["Is the word settled?", ROUND_1]], {
      orchestrator: (prompt) => (givenQuestions(prompt) === 2 ? `${rulingBlock(1, "chosen", "The draft store.", "It is the easiest to undo.")}\n${rulingBlock(2, "step", null, "The flag is a service's.", { does: "Read the flag's page.", how: "Open the service's console." })}` : judges(prompt)),
    });
    const file = join(worktree, directoryOf(worktree), "decisions.md");
    writeFileSync(file, withDecision(readFileSync(file, "utf8"), { kind: "answered", decided: "It is.", grounds: "On question 4: the frame says so.", by: "orchestrator" }));
    commitAll(worktree, "chore: record a ruling");
    expect(await c.startChain(id)).toBe("done");
    const chain = await ended(c);
    expect([chain.state, stagesOf(chain).slice(0, 4)]).toEqual(["rested", [["ruling", 1, "finished"], ["ruling", 1, "finished"], ["gate", 1, "finished"], ["inspection", 1, "finished"]]]);
    expect(prompts().map(given)).toEqual([[STORE, FLAG], [TITLE]]);
    expect(prompts().map((prompt) => /^- Who asks: .+$/mu.exec(prompt)?.[0])).toEqual(["- Who asks: the proofer, in review round 1", "- Who asks: the crafter, in the fix pass of round 1"]);
    const { decisions, steps, refusals } = recordAt(worktree);
    expect(refusals).toEqual([]);
    expect(decisions.map(({ grounds, by }) => [grounds, by]).slice(1)).toEqual([["On question 1: It is the easiest to undo.", "orchestrator"], ["On question 2: Read in `frame/design.md`.", "orchestrator"]]);
    expect(steps.map(({ does, grounds, state }) => [does, grounds, state])).toEqual([["Read the flag's page.", "On question 3: The flag is a service's.", "left"]]);
    expect([rulings(worktree), status(worktree)]).toEqual([2, []]);
  });

  it("is asked for again by the next daemon where the daemon ended during the orchestrator's session, which the chain lists as cut, and each question then has one ruling (Q5)", async () => {
    let held = true;
    const { c, d, id, worktree, next, prompts } = await asked([[STORE, ROUND_1], [FLAG, ROUND_1]], { held: () => held });
    expect(await c.startChain(id)).toBe("done");
    await c.until(() => (prompts().length === 1 && c.workItem(id)?.chain?.stages[0]?.state === "working" ? true : undefined));
    await d.close();
    held = false;
    // The chain is stored as running, so the next daemon starts it again itself.
    const then = await next();
    const chain = await then.c.chain(id, "rested");
    expect(chain.stages.slice(0, 2).map(({ kind, state, failure }) => [kind, state, failure])).toEqual([["ruling", "failed", "the daemon ended while the stage ran"], ["ruling", "finished", null]]);
    expect(then.prompts().map(given)).toEqual([[STORE, FLAG]]);
    expect([ruled(worktree), rulings(worktree)]).toEqual([["On question 1: ", "On question 2: "], 1]);
  });

  it("is committed as it stands, with no session, by the next run of the same daemon or of another where git refused its commit after it was written (Q6)", async () => {
    for (const another of [false, true]) {
      const on = await asked([[STORE, ROUND_1], [FLAG, ROUND_1]]);
      refuseOnce(on.worktree, SUBJECT);
      expect(await on.c.startChain(on.id)).toBe("done");
      expect((await on.c.chain(on.id, "stopped")).says, String(another)).toContain("the hook refuses");
      expect([rulings(on.worktree), on.prompts().length], String(another)).toEqual([0, 1]);
      const written = readFileSync(join(on.worktree, directoryOf(on.worktree), "decisions.md"), "utf8");
      if (another) await on.d.close();
      const { c, prompts } = another ? await on.next() : on;
      expect(await c.startChain(on.id)).toBe("done");
      expect((await ended(c)).state, String(another)).toBe("rested");
      expect(prompts().length, String(another)).toBe(another ? 0 : 1);
      expect(git(on.worktree, "show", `HEAD:${directoryOf(on.worktree)}/decisions.md`), String(another)).toBe(written);
      expect([ruled(on.worktree), rulings(on.worktree), status(on.worktree)], String(another)).toEqual([["On question 1: ", "On question 2: "], 1, []]);
    }
  });

  it("is asked for only on the question the worktree's record holds no ruling on, once the rulings that stand there are committed (Q6)", async () => {
    const { c, d, id, worktree, next } = await asked([[STORE, ROUND_1], [FLAG, ROUND_1]]);
    refuseOnce(worktree, SUBJECT);
    expect(await c.startChain(id)).toBe("done");
    await c.chain(id, "stopped");
    await d.close();
    // The daemon ended between the write of the first ruling and of the second, whose blocks are 3 and 4.
    const file = join(worktree, directoryOf(worktree), "decisions.md");
    writeFileSync(file, withoutBlock(readFileSync(file, "utf8"), "decision", 4));
    const then = await next();
    expect(await then.c.startChain(id)).toBe("done");
    expect((await ended(then.c)).state).toBe("rested");
    expect(then.prompts().map(given)).toEqual([[FLAG]]);
    expect([ruled(worktree), rulings(worktree), status(worktree)]).toEqual([["On question 1: ", "On question 2: "], 2, []]);
  });

  it("stops the chain where its answer does not rule on each question once, or where the person stops its session, records nothing, starts no other session while the chain is stopped, and is asked for again by the next run (Q7)", async () => {
    for (const [stop, why] of [["answer", /^The .+ failed: /u], ["person", /the session was stopped at a request before it finished\.$/u]] as const) {
      let again = false;
      const { c, id, worktree, prompts } = await asked([[STORE, ROUND_1], [FLAG, ROUND_1]], {
        held: () => stop === "person" && !again,
        orchestrator: (prompt) => (again ? judges(prompt) : rulingBlock(1, "answered", "The draft store.", "Read in the frame.")),
      });
      const at = head(worktree);
      expect(await c.startChain(id)).toBe("done");
      if (stop === "person") {
        const { headless } = await c.message("headless", (m) => m.headless.workItemId === id);
        c.send({ type: "stopHeadless", requestId: 2, id: headless.id });
      }
      const stopped = await c.chain(id, "stopped");
      expect(stopped.says, stop).toMatch(why);
      expect([stagesOf(stopped), prompts().length, head(worktree), status(worktree)], stop).toEqual([[["ruling", 1, "failed"]], 1, at, []]);
      again = true;
      expect(await c.startChain(id)).toBe("done");
      const chain = await ended(c);
      expect([chain.state, stagesOf(chain)[1]], stop).toEqual(["rested", ["ruling", 1, "finished"]]);
      expect([prompts().slice(1).map(given), ruled(worktree), rulings(worktree)], stop).toEqual([[[STORE, FLAG]], ["On question 1: ", "On question 2: "], 1]);
    }
  });

  it("is the first stage after a merge of the base git made and after one resolved by hand, on the questions asked before the merge (Q18)", async () => {
    for (const conflicts of [false, true]) {
      const { c, id, worktree, made, prompts } = await asked([[STORE, ROUND_1], [FLAG, ROUND_1]]);
      writeFileSync(join(made.repo, conflicts ? "feature.txt" : "base.txt"), "Another greeting\n");
      commitAll(made.repo, "feat: greet on the base");
      if (conflicts) {
        expect(() => git(worktree, "merge", "--quiet", "--no-edit", "main")).toThrow();
        writeFileSync(join(worktree, "feature.txt"), "A greeting\nAnother greeting\n");
        git(worktree, "add", "--", "feature.txt");
        git(worktree, "commit", "--quiet", "--no-edit");
      } else git(worktree, "merge", "--quiet", "--no-edit", "main");
      expect(git(worktree, "rev-list", "--parents", "-1", "HEAD").trim().split(" ")).toHaveLength(3);
      expect(await c.startChain(id)).toBe("done");
      const chain = await ended(c);
      expect([chain.state, stagesOf(chain)[0]], String(conflicts)).toEqual(["rested", ["ruling", 1, "finished"]]);
      expect([prompts().map(given)[0], ruled(worktree)], String(conflicts)).toEqual([[STORE, FLAG], ["On question 1: ", "On question 2: "]]);
    }
  });
});

describe("a cleared inspection over a stage's question with no ruling", () => {
  it("holds back the merge the person delegated until the chain's next run ruled and the ruling's commit was inspected, and the merge then goes out at that head (Q17)", async () => {
    const stood = await standing(cleanups, TITLES, { world: handedWork, roleAdapter: roles({ proofer: clean }) });
    await stood.d.close();
    const { id, worktree } = stood.workItems[0]!;
    // The verdict that clears the question's commit is one a pane's inspection leaves, since the daemon's chain rules before it inspects.
    asks(worktree, [STORE, ROUND_1]);
    const against = / against (\S+)$/mu.exec(git(worktree, "show", `HEAD:${directoryOf(worktree)}/inspection.md`))?.[1];
    commitVerdict(worktree, { workItem: basename(directoryOf(worktree)), against });
    const at = head(worktree);
    const file = join(stood.runDir, "repositories.json");
    const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
    const pullRequest: PullRequest = { number: 1, url: PULL_REQUEST_URL, state: "open", head: at, pushed: at, checks: "passed", list: [{ name: "inspection", state: "passed", link: null }], listCount: 1, readAt: 1, failure: null, base: BASE, draft: false };
    store.repositories[0]!.workItems = store.repositories[0]!.workItems.map((item) => ({ ...item, pullRequest }));
    writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
    stood.gh.answer("view", viewAt(at));
    stood.gh.answer("repo", repoView("MERGE"));
    stood.gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefOid: at, body: "" }]) });
    const calls = (kind: string): string[][] => stood.gh.calls().filter(([group, call]) => group === "pr" && call === kind);
    const c = await client(await stood.start({ gh: stood.gh.gh, prPollMs: 100, prRestPollMs: 100 }), cleanups);
    await c.message("ready");
    await c.until(() => (calls("view").length >= 3 && c.workItem(id)?.inspection?.state === "lapsed" ? true : undefined));
    expect(c.workItem(id)?.inspection?.why).toMatch(/^The orchestrator's ruling on a stage's question is owed after the cleared commit /u);
    expect(calls("merge")).toEqual([]);
    expect(await c.startChain(id)).toBe("done");
    const chain = await c.until(() => {
      const now = c.workItem(id)?.chain;
      return now?.stages.some(({ kind, state }) => kind === "pull-request" && state === "finished") ? now : undefined;
    });
    expect(stagesOf(chain).slice(0, 2)).toEqual([["ruling", 1, "finished"], ["inspection", 1, "finished"]]);
    expect(calls("merge")).toEqual([]);
    const cleared = head(worktree);
    const ruling = git(worktree, "log", "-1", "--format=%H", `--grep=${SUBJECT}`).trim();
    expect(ruling).not.toBe("");
    expect(git(worktree, "show", `HEAD:${directoryOf(worktree)}/inspection.md`)).toContain(`${ruling} against `);
    stood.gh.answer("view", viewAt(cleared));
    await c.until(() => (calls("merge").length === 1 ? true : undefined));
    expect(calls("merge")).toEqual([["pr", "merge", PULL_REQUEST_URL, "--merge", "--match-head-commit", cleared]]);
  });
});
