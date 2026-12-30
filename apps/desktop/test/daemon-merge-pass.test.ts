// layer: daemon
// A merge of the base that git cannot finish, handed to the work item's
// crafter in the daemon's chain (`src/daemon/daemon-merge-pass.ts`, #920's
// *Scope* items 4 to 6): at a read of the watch whose merge waits only for the
// base's tip, or whose pull request GitHub calls conflicting and lists no
// check for (#1903), a conflict starts the chain of a work item whose route takes
// review rounds, which leaves the merge under way in its worktree and runs the
// crafter's pass on it as a fix pass of the last round (A1). Owlery commits the
// record of the merge the pass made with the trailer that names its session
// (A3), has the orchestrator rule on a question its answer asks before the
// round, a verifying round reads the resolution against the record (A4), and the
// inspection names that session among the builders (A5); a pass that made no
// merge is taken back and stops the chain, or rests it where the usage limit
// holds the pass (A7), and a merge left under way by a
// daemon that ended is taken back at the next start, where a person's is not
// (A8). Every daemon runs on the fake adapter with the suite's stand-in for
// `gh` (`chain-run.ts#ghStandIn`), on a copy of a world whose work item cleared
// on that route with its merge given to Owlery, its base a branch of a bare
// remote (`merge-pass-world.ts`). What the bring-up owes from values stands in `base-bring-up.test.ts`,
// a merge that is not handed over in `daemon-bring-up.test.ts`, the pass's
// stage on a repository in `merge-pass-stages.test.ts`, and a merge that goes
// back to the crafter after a usage limit in `daemon-merge-pass-limit.test.ts`.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { conflictSays } from "../src/daemon/base-bring-up";
import { MERGES_LINE } from "../src/daemon/chain/prompts";
import { BUILT_BY_TRAILER, mergePassSubject } from "../src/daemon/chain/record-names";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { readDecisionRecord } from "../src/daemon/decision-record-text";
import { mergeRecordText } from "../src/daemon/merge-record";
import { mergeBase } from "../src/daemon/take-base";
import { BASE, STORED_BASE, baseMoved } from "./bring-up-world";
import { viewAt } from "./chain-delegated";
import { type CrafterWork, askBlock } from "./chain-roles";
import { client } from "./chain-run";
import { chainPasses } from "./chain-stages";
import { type Cleanups, NOW, head, status } from "./chain-work-item";
import { ownStartEnded } from "./cut-stages";
import { type ConflictingWork, MEETING_CASE, RESETS, conflictingWork, directoryOf, handedCleared, mergeUnderWay, mergesPrompt, nearLimit, resolves, unmerged } from "./merge-pass-world";
import { git } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const handedWork = world(handedCleared);

/** The world's work item in conflict with its base, on a copy of the file's world (`merge-pass-world.ts#conflictingWork`). */
const conflicting = (crafter: CrafterWork, given: ConflictingWork = {}) => conflictingWork(cleanups, handedWork, crafter, given);

/** The stages of a chain that hands the merge over, up to its rest: the crafter's pass on it, the round that verifies it, and the way to the pushed head. */
const HANDED_OVER = ["fix-pass", "round", "gate", "inspection", "pull-request"] as const;

describe("a merge of the base that git cannot finish, handed to the crafter", () => {
  it("starts the chain on the conflict, leaves the merge under way for the crafter's pass as a fix pass of round 1 with no ref moved and nothing pushed, records the merge the pass made with the session's trailer, reads it in a verifying round, names the session in the inspection, and pushes the merged head (A1, A3, A4, A5)", async () => {
    const during: { underWay?: boolean; unmerged?: string[]; head?: string; pushed?: string | null; says?: string } = {};
    let watch: Awaited<ReturnType<typeof client>> | undefined;
    const w = await conflicting((cwd, prompt) => {
      if (!mergesPrompt(prompt)) return undefined;
      Object.assign(during, { underWay: mergeUnderWay(cwd), unmerged: unmerged(cwd), head: head(cwd), says: watch?.workItem(1)?.chain?.says });
      during.pushed = git(cwd, "ls-remote", "origin", `refs/heads/${git(cwd, "symbolic-ref", "--short", "HEAD").trim()}`).trim();
      return resolves(cwd);
    });
    const c = await w.start();
    watch = c;
    const chain = await chainPasses(c, w.a.id, HANDED_OVER);
    expect(chain.stages.map(({ kind, state }) => `${kind} ${state}`)).toEqual(["fix-pass finished", "round finished", "gate finished", "inspection finished", "pull-request finished"]);
    expect(chain.stages[0]).toMatchObject({ kind: "fix-pass", round: 1 });
    expect(chain.stages[1]).toMatchObject({ kind: "round", round: 2 });
    // A1: the merge stood under way, with the path git marked, at the head before it, and nothing was pushed.
    expect(during).toEqual({ underWay: true, unmerged: ["feature.txt"], head: w.at, pushed: "", says: `The crafter's pass on the merge of ${STORED_BASE}, which stopped in conflict, is running.` });
    expect(w.crafted.filter(mergesPrompt)).toHaveLength(1);

    // A3: the merge commit's parents are the head before it and the base's commit, its message holds the routing trailer, and the record's commit names the session.
    const [merged = "", recorded = ""] = git(w.a.worktree, "rev-list", "--reverse", "--first-parent", `${w.at}..HEAD`).split("\n").filter((line) => line !== "");
    expect(git(w.a.worktree, "log", "-1", "--format=%P", merged).trim()).toBe(`${w.at} ${w.moved}`);
    expect(git(w.a.worktree, "log", "-1", "--format=%(trailers:key=AICD-Routing,valueonly)", merged).trim()).toBe(basename(directoryOf(w.a.worktree)));
    const record = `${directoryOf(w.a.worktree)}/trail/merges/merge-1.md`;
    expect(git(w.a.worktree, "log", "-1", "--format=%s", recorded).trim()).toBe(mergePassSubject(1));
    expect(git(w.a.worktree, "show", "--format=", "--name-only", recorded).trim()).toBe(record);
    const builtBy = git(w.a.worktree, "log", "-1", `--format=%(trailers:key=${BUILT_BY_TRAILER},valueonly)`, recorded).trim();
    expect([builtBy.startsWith("fake-"), git(w.a.worktree, "log", "-1", "--format=%(trailers:key=AICD-Routing,valueonly)", recorded).trim()]).toEqual([true, basename(directoryOf(w.a.worktree))]);
    expect(git(w.a.worktree, "show", `${recorded}:${record}`)).toBe(
      mergeRecordText({ workItem: basename(directoryOf(w.a.worktree)), merge: { number: 1, base: STORED_BASE, commit: w.moved, onto: w.at, merged, paths: ["feature.txt"] }, account: { resolved: [{ path: "feature.txt", how: "keeps the branch's greeting and the base's after it" }], cases: [MEETING_CASE], noCase: null } }),
    );

    // A4: the verifying round's prompt names the record and holds the resolution's text as git prints it, and none of the base's own content but where the resolution kept it.
    const verifying = w.proofed.at(-1) ?? "";
    expect(verifying).toContain(`- ${MERGES_LINE} \`${record}\`.`);
    expect(verifying).toContain(git(w.a.worktree, "show", "--remerge-diff", "--format=", merged).trim().split("\n").slice(0, 6).join("\n"));
    expect(verifying).toContain(`merge \`${merged.slice(0, 7)}\`, whose resolution changed`);

    // A5: the inspection after the round names the pass's session among the builders.
    const inspection = git(w.a.worktree, "show", `HEAD:${directoryOf(w.a.worktree)}/inspection.md`);
    expect(inspection.split("\n").filter((line) => line.startsWith("built-by: ")).at(-1)).toContain(builtBy);
    expect([w.pushed(), status(w.a.worktree), mergeUnderWay(w.a.worktree)]).toEqual([head(w.a.worktree), [], false]);
  });

  it("keeps the pass's resolution of a record of the work item that the base changed too, and puts nothing back there (#2037)", async () => {
    const w = await conflicting((cwd, prompt) => {
      if (!mergesPrompt(prompt)) return undefined;
      expect(unmerged(cwd)).toEqual([record, "feature.txt"]);
      git(cwd, "checkout", "--ours", "--", record);
      git(cwd, "add", "--", record);
      return resolves(cwd).replace("resolved: feature.txt", `resolved: ${record}\nhow: keeps the branch's round\nresolved: feature.txt`);
    });
    const record = `${directoryOf(w.a.worktree)}/trail/rounds/round-1.md`;
    const round = readFileSync(resolve(w.a.worktree, record), "utf8");
    const moved = baseMoved(w.made, w.remote, { [record]: "Another round\n" });
    const c = await w.start();
    const chain = await chainPasses(c, w.a.id, HANDED_OVER);
    expect(chain.stages[0]).toMatchObject({ kind: "fix-pass", state: "finished" });
    expect([git(w.a.worktree, "merge-base", "HEAD", moved).trim(), git(w.a.worktree, "show", `HEAD:${record}`), status(w.a.worktree)]).toEqual([moved, round, []]);
    expect(git(w.a.worktree, "log", "--format=%s", `${w.at}..HEAD`)).not.toContain("failed stage");
    expect(existsSync(resolve(w.runDir, "taken-back"))).toBe(false);
  });

  it("gives the head back what the pass's own commit took of a file under `trail/` that no commit held before the merge, which stands in the worktree again, and of a record it forged (#2037)", async () => {
    const w = await conflicting((cwd, prompt) => {
      if (!mergesPrompt(prompt)) return undefined;
      const answer = resolves(cwd);
      writeFileSync(resolve(cwd, forged), "Forged.\n");
      git(cwd, "add", "--", note, forged);
      git(cwd, "commit", "--quiet", "-m", "fix: take the notes in", "--", note, forged);
      return answer;
    });
    const [note, forged] = ["note.md", "forged.md"].map((file) => `${directoryOf(w.a.worktree)}/trail/${file}`) as [string, string];
    writeFileSync(resolve(w.a.worktree, note), "By hand.\n");
    const c = await w.start();
    await chainPasses(c, w.a.id, HANDED_OVER);
    expect(git(w.a.worktree, "log", "--format=%s", `${w.at}..HEAD`)).toContain("fix: take the notes in");
    expect([git(w.a.worktree, "ls-tree", "--name-only", "HEAD", "--", note, forged), status(w.a.worktree)]).toEqual(["", [`?? ${note}`]]);
  });

  it("starts nothing while GitHub lists no check and has not worked the merge out, and at the first read that calls the pull request conflicting hands the merge of the base to the crafter and pushes the merged head, with no merge of the pull request asked (S1 of #1903)", async () => {
    const w = await conflicting((cwd, prompt) => (mergesPrompt(prompt) ? resolves(cwd) : undefined));
    w.gh.answer("view", viewAt(w.at, { mergeable: "UNKNOWN", mergeStateStatus: "UNKNOWN" }, []));
    const c = await w.start();
    const missing = "GitHub lists no check inspection that concluded SUCCESS on the pull request's head, so Owlery does not merge it until one does.";
    await c.until(() => (c.workItem(w.a.id)?.pullRequest?.held === missing ? true : undefined));
    expect([w.crafted, c.workItem(w.a.id)?.pullRequest?.checks, w.gh.calls().filter((call) => call.some((part) => part.includes("/compare/")))]).toEqual([[], "none", []]);
    w.gh.answer("view", viewAt(w.at, { mergeable: "CONFLICTING", mergeStateStatus: "DIRTY" }, []));
    c.send({ type: "readLists", requestId: 7 });
    const chain = await chainPasses(c, w.a.id, HANDED_OVER);
    expect(chain.stages.map(({ kind, state }) => `${kind} ${state}`)).toEqual(["fix-pass finished", "round finished", "gate finished", "inspection finished", "pull-request finished"]);
    expect(w.crafted.filter(mergesPrompt)).toHaveLength(1);
    const [merged = ""] = git(w.a.worktree, "rev-list", "--reverse", "--first-parent", `${w.at}..HEAD`).split("\n");
    expect(git(w.a.worktree, "log", "-1", "--format=%P", merged).trim()).toBe(`${w.at} ${w.moved}`);
    expect([w.pushed(), w.gh.calls().filter(([group, call]) => group === "pr" && call === "merge")]).toEqual([head(w.a.worktree), []]);
  });

  it("has the orchestrator rule on a question the merge pass's answer asks beside its account, under round 1 after the pass and before the verifying round, and commits the ruling (H2)", async () => {
    const asks = askBlock({ asks: "Which greeting does the merged branch print first?", grounds: "The two works' records each name their own." });
    const w = await conflicting((cwd, prompt) => (mergesPrompt(prompt) ? `${resolves(cwd)}\n${asks}` : undefined));
    const c = await w.start();
    const chain = await chainPasses(c, w.a.id, ["fix-pass", "ruling", "round", "gate", "inspection", "pull-request"]);
    expect(chain.stages.map(({ kind, round, state }) => `${kind} ${String(round)} ${state}`)).toEqual(["fix-pass 1 finished", "ruling 1 finished", "round 2 finished", "gate 2 finished", "inspection 2 finished", "pull-request 2 finished"]);
    const decisions = `${directoryOf(w.a.worktree)}/decisions.md`;
    expect(readDecisionRecord(git(w.a.worktree, "show", `HEAD:${decisions}`)).decisions).toMatchObject([{ kind: "answered", decided: "The frame answers question 1.", by: "orchestrator" }]);
  });

  it("takes back a merge the pass made none of, stops the chain with the base, the path in conflict and the crafter's reason, pushes nothing, and at the next read at the same head and commit of the base starts nothing and carries the conflict's sentence (A7)", async () => {
    const w = await conflicting((_cwd, prompt) => (mergesPrompt(prompt) ? ["```aicd", "no-merge: the two greetings cannot both be the first line.", "```", ""].join("\n") : undefined));
    const c = await w.start();
    const stopped = await c.chain(w.a.id, "stopped");
    expect(stopped.stages.map(({ kind, state }) => `${kind} ${state}`)).toEqual(["fix-pass failed"]);
    expect(stopped.says).toBe(`The fix pass of round 1 failed: the crafter's pass on the merge of \`${STORED_BASE}\` at ${w.moved.slice(0, 7)}, which stopped in conflict at \`feature.txt\`, ended so: the merge was still under way, and Owlery took it back; the crafter's answer gives as its reason: the two greetings cannot both be the first line.`);
    expect([head(w.a.worktree), status(w.a.worktree), mergeUnderWay(w.a.worktree), w.pushed()]).toEqual([w.at, [], false, null]);
    c.send({ type: "readLists", requestId: 7 });
    expect(await c.until(() => (c.workItem(w.a.id)?.pullRequest?.held === conflictSays(BASE, ["feature.txt"]) ? true : undefined))).toBe(true);
    expect([w.crafted.filter(mergesPrompt).length, c.workItem(w.a.id)?.chain?.says, head(w.a.worktree)]).toEqual([1, stopped.says, w.at]);
  });

  it("takes back the merge where the pass's session failed with no answer, and stops the chain with the stage's failure and the judgment after it, pushing nothing (H2 case 2, A7)", async () => {
    const failing = fakeAdapter({ fail: "result" });
    const w = await conflicting(
      () => undefined,
      { wrap: (inner) => ({ ...inner, start: (options, listener) => (mergesPrompt(options.prompt) ? failing.start(options, listener) : inner.start(options, listener)) }) },
    );
    const c = await w.start();
    const stopped = await c.chain(w.a.id, "stopped");
    expect(stopped.stages.map(({ kind, state }) => `${kind} ${state}`)).toEqual(["fix-pass failed"]);
    expect(stopped.says).toMatch(/^The fix pass of round 1 failed: .*the fake adapter was told to fail; the crafter's pass on the merge of `origin\/release\/x` at [0-9a-f]{7}, which stopped in conflict at `feature.txt`, ended so: the merge was still under way, and Owlery took it back\.$/u);
    expect([head(w.a.worktree), status(w.a.worktree), mergeUnderWay(w.a.worktree), w.pushed()]).toEqual([w.at, [], false, null]);
  });

  it("takes back the merge it left under way and rests the chain on the usage limit, with nothing pushed and no session started, where the hold holds the merge pass's stage (A7)", async () => {
    const w = await conflicting((cwd, prompt) => (mergesPrompt(prompt) ? resolves(cwd) : undefined));
    nearLimit(w.runDir);
    const c = await w.start();
    // The chain is read once it stops or rests, so a hold the pass turned into a stop fails on the state and not on a wait's bound.
    const chain = await c.until(() => {
      const found = c.workItem(w.a.id)?.chain;
      return found?.state === "stopped" || found?.state === "rested" ? found : undefined;
    });
    expect([chain.state, chain.waits, chain.resumesAt, chain.stages]).toEqual(["rested", "usage", RESETS, []]);
    expect([w.crafted, mergeUnderWay(w.a.worktree), head(w.a.worktree), w.pushed()]).toEqual([[], false, w.at, null]);
  });

  it("takes back, at the next daemon's start, the merge a daemon that ended during the pass left under way, and hands the merge over again (A8)", async () => {
    const w = await conflicting((cwd, prompt) => (mergesPrompt(prompt) ? resolves(cwd) : undefined), { stored: (item) => ({ ...item, chain: { state: "running", says: "Owlery is reading the records.", stages: [], since: NOW } }) });
    git(w.made.repo, "fetch", "--quiet", "origin");
    expect(await mergeBase(w.a.worktree, w.a.branch, { name: STORED_BASE, commit: w.moved }, [w.trailer], {}, "leaves")).toBe(w.at);
    expect(mergeUnderWay(w.a.worktree)).toBe(true);
    const c = await w.start();
    await chainPasses(c, w.a.id, HANDED_OVER);
    expect(w.pushed()).toBe(head(w.a.worktree));
    expect(w.crafted.filter(mergesPrompt)).toHaveLength(1);
    const [merged = ""] = git(w.a.worktree, "rev-list", "--reverse", "--first-parent", `${w.at}..HEAD`).split("\n");
    expect([git(w.a.worktree, "log", "-1", "--format=%P", merged).trim(), mergeUnderWay(w.a.worktree)]).toEqual([`${w.at} ${w.moved}`, false]);
  });

  it("takes back no merge a person started under way: the chain stops on it, and its merge, its message and the head stand (A8)", async () => {
    const w = await conflicting((cwd, prompt) => (mergesPrompt(prompt) ? resolves(cwd) : undefined), { stored: (item) => ({ ...item, chain: { state: "running", says: "Owlery is reading the records.", stages: [], since: NOW } }) });
    git(w.made.repo, "fetch", "--quiet", "origin");
    expect(() => git(w.a.worktree, "merge", "--no-edit", STORED_BASE)).toThrow();
    const message = readFileSync(resolve(w.a.worktree, git(w.a.worktree, "rev-parse", "--git-path", "MERGE_MSG").trim()), "utf8");
    const c = await w.start();
    const stopped = await ownStartEnded(c, w.a.id);
    expect(stopped.says).toContain("a merge is under way in the worktree");
    expect([mergeUnderWay(w.a.worktree), readFileSync(resolve(w.a.worktree, git(w.a.worktree, "rev-parse", "--git-path", "MERGE_MSG").trim()), "utf8"), head(w.a.worktree), unmerged(w.a.worktree), w.crafted]).toEqual([true, message, w.at, ["feature.txt"], []]);
  });
});
