// layer: logic
// Whether a verifying round goes on from the session of the round before it:
// which round it may go on from, the line its prompt then holds, and each
// condition of the ledger's entries and of the start under which it does
// (`src/daemon/session-resume.ts`), with what several starts of one
// conversation used together and what the newest used alone
// (`src/daemon/usage-sums.ts`). Every case is a call. What a daemon starts
// from the decision is `chain-resume.test.ts`'s.
import { describe, expect, it } from "vitest";
import { type EarlierStage, RESUME_CONTEXT, resumeOf, resumedRoundLine, roundMayResume, type StartGiven } from "../src/daemon/session-resume";
import { usageLess, usageSum } from "../src/daemon/usage-sums";
import type { LedgerEntry, Usage } from "../src/shared/protocol-ledger";
import { closedRecord, round } from "./chain-roles";

const ONE = "1".repeat(40);
const TWO = "2".repeat(40);
const NOW = 1_797_900_000_000;
const RULES = "3f2a9c1be04d7a55";

/** What a turn of `owl-1` used, each count `times` over. */
const used = (times: number): Usage => ({ costUsd: 0.25 * times, converted: true, models: [{ model: "owl-1", inputTokens: 10 * times, outputTokens: 2 * times, cacheReadTokens: 100 * times, cacheWriteTokens: null, costUsd: 0.25 * times }] });

/** An entry of a finished round 1 on the commit `ONE`, whose session `s-1` a round 2 can go on from, with what else a case gives it. */
const entry = (more: Partial<LedgerEntry> = {}): LedgerEntry => ({
  workItemId: 7,
  repo: "/repos/project",
  branch: "owlery/asked-in",
  stage: { role: "proofer", stage: "round" },
  chain: { kind: "round", round: 1 },
  startedAt: NOW - 1000,
  endedAt: NOW - 500,
  state: "finished",
  stopped: null,
  usage: used(1),
  account: { id: 1, name: "Work" },
  model: "opus",
  head: ONE,
  session: "s-1",
  given: null,
  windows: null,
  kept: { context: 150_000, until: NOW + 1, rules: RULES },
  resumed: null,
  ...more,
});

describe("the stage a round may go on from", () => {
  const PROMPT = { shown: "The round of the work item.\n\n- Your record's heading: `x`\n- A second fact\n\nMore.", diff: "the diff" };
  const first = round(1, closedRecord(1, `${ONE} against main`, { 1: `fixed ${TWO}` }));
  const second = round(2, closedRecord(2, `${TWO}, fixes ${ONE}..${TWO}`, {}, ["round-1#1"]));

  it("is the round before it, at the commit that round's record names as its target, with the round's own prompt and one line above its facts that names the round and the rule that binds it (S1, S6)", () => {
    expect(roundMayResume({ round: 2 }, { rounds: [first], reframed: [] }, PROMPT)).toEqual({ earlier: { kind: "round", round: 1, commit: ONE }, prompt: { ...PROMPT, shown: `The round of the work item.\n\n${resumedRoundLine(1)}\n- Your record's heading: \`x\`\n- A second fact\n\nMore.` } });
    expect(roundMayResume({ round: 3 }, { rounds: [first, second], reframed: [] }, PROMPT)?.earlier).toEqual({ kind: "round", round: 2, commit: TWO });
    expect(resumedRoundLine(2)).toBe("- This session ran round 2 of this work item, and *A resumed round reads what changed* of your definition binds it.");
  });

  it("is none for round 1, for a round whose round before holds no record, and for a round after the frame was reframed since the round before it, and is one where an earlier round alone was followed by a reframe (S8, S11)", () => {
    expect(roundMayResume({ round: 1 }, { rounds: [], reframed: [] }, PROMPT)).toBeNull();
    expect(roundMayResume({ round: 3 }, { rounds: [first], reframed: [] }, PROMPT)).toBeNull();
    expect(roundMayResume({ round: 2 }, { rounds: [first], reframed: [1] }, PROMPT)).toBeNull();
    expect(roundMayResume({ round: 3 }, { rounds: [first, second], reframed: [1] }, PROMPT)).not.toBeNull();
  });
});

describe("the conversation a stage goes on with", () => {
  const EARLIER: EarlierStage = { kind: "round", round: 1, commit: ONE };
  const START: StartGiven = { now: NOW, accountId: 1, model: "opus", rules: RULES, keeps: (conversation) => conversation === "s-1" };
  const FIX = entry({ stage: { role: "crafter", stage: "fix-pass" }, chain: { kind: "fix-pass", round: 1 }, session: "s-2", head: TWO });
  /** The conversation the decision gives, or null. */
  const of = (entries: readonly LedgerEntry[], start: Partial<StartGiven> = {}, earlier = EARLIER): string | null => resumeOf(earlier, entries, { ...START, ...start })?.conversation ?? null;

  it("is the session of the round before's newest entry, whatever other stages ran since, with what every start of that conversation used, a start that reported nothing among them (S3, S6)", () => {
    expect(resumeOf(EARLIER, [entry(), FIX], START)).toEqual({ conversation: "s-1", used: used(1) });
    expect(resumeOf({ kind: "round", round: 2, commit: TWO }, [entry(), FIX, entry({ chain: { kind: "round", round: 2 }, head: TWO, resumed: "s-1", usage: used(2) })], START)).toEqual({ conversation: "s-1", used: used(3) });
    expect(resumeOf(EARLIER, [entry({ usage: null })], START)).toEqual({ conversation: "s-1", used: null });
    // The newest entry of the round is the one that counts: a first run of it that failed is not.
    expect(of([entry({ session: "s-0", state: "failed" }), entry()])).toBe("s-1");
    expect(of([entry(), entry({ session: "s-3", state: "failed" })])).toBeNull();
  });

  it("is taken at a context of the bound and at none above it, and while the provider keeps the context and not from that time on (S11)", () => {
    const kept = (context: number, until: number): LedgerEntry[] => [entry({ kept: { context, until, rules: RULES } })];
    expect(RESUME_CONTEXT).toBe(200_000);
    expect(of(kept(RESUME_CONTEXT, NOW + 1))).toBe("s-1");
    expect(of(kept(RESUME_CONTEXT + 1, NOW + 1))).toBeNull();
    expect(of(kept(1000, NOW))).toBeNull();
  });

  it("is none under another account, model or rules than the start's, where no rules are known, and where the account's folder does not keep it, and is one where both run on the agent's own default model and with no account (S12)", () => {
    for (const start of [{ accountId: 2 }, { accountId: null }, { model: "sonnet" }, { model: null }, { rules: "other" }, { rules: null }, { keeps: () => false }]) expect(of([entry()], start), JSON.stringify(start)).toBeNull();
    expect(of([entry({ account: null, model: null })], { accountId: null, model: null })).toBe("s-1");
    expect(of([entry({ kept: null })])).toBeNull();
  });

  it("is none where the round has no entry, its session named itself never, or its run started on another commit than its record names", () => {
    expect(of([FIX])).toBeNull();
    expect(of([entry({ session: null })])).toBeNull();
    expect(of([entry({ head: TWO })])).toBeNull();
    expect(of([entry({ chain: null })])).toBeNull();
  });

  it("is none after a start on it that failed or was stopped, whether or not its session named itself, and after a round the daemon's end cut before it could, and is one after another stage was cut (S4, S5)", () => {
    const next = { chain: { kind: "round" as const, round: 2 }, head: TWO, state: "failed" as const };
    expect(of([entry({ state: "failed", stopped: "request" })])).toBeNull();
    expect(of([entry(), entry({ ...next, resumed: "s-1", session: null, kept: null })])).toBeNull();
    expect(of([entry(), entry({ ...next, resumed: "s-1", stopped: "request" })])).toBeNull();
    // An entry a daemon writes for a stage its crash cut names no session and no conversation.
    const cut = { session: null, stopped: "daemon" as const, state: "failed" as const, kept: null, usage: null };
    expect(of([entry(), entry({ ...next, ...cut })])).toBeNull();
    expect(of([entry(), { ...FIX, ...cut }])).toBe("s-1");
    // A round that failed on a new session of its own says nothing of this one.
    expect(of([entry(), entry({ ...next, session: "s-9" })])).toBe("s-1");
  });
});

describe("what several starts of one conversation used", () => {
  const other = { model: "owl-2", inputTokens: 1, outputTokens: 1, cacheReadTokens: 0, cacheWriteTokens: 0, costUsd: 0.1 };

  it("adds the costs and each model's figures, one no usage names staying null, and is null of none", () => {
    expect(usageSum([])).toBeNull();
    expect(usageSum([used(1), { ...used(2), models: [...used(2).models, other] }])).toEqual({ ...used(3), models: [...used(3).models, other] });
    expect(usageSum([{ costUsd: null, converted: true, models: [] }])?.costUsd).toBeNull();
  });

  it("leaves of the whole what the newest start used: each figure less the earlier starts', a model it did not run on left out, a new one whole, and the usage as given where nothing came before (S3)", () => {
    expect(usageLess({ ...used(3), models: [...used(3).models, other] }, used(1))).toEqual({ ...used(2), models: [...used(2).models, other] });
    expect(usageLess({ ...used(3), models: [...used(3).models, other] }, { ...used(1), models: [...used(1).models, other] }).models).toEqual(used(2).models);
    expect(usageLess(used(1), null)).toEqual(used(1));
    // The sum of three costs of 0.1 is no hair above the same cost reported at once.
    const tenth = { costUsd: 0.1, converted: true, models: [] };
    expect(usageLess({ ...tenth, costUsd: 0.3 }, usageSum([tenth, tenth, tenth])).costUsd).toBe(0);
  });

  it("stays as the agent gave it where a figure would fall below zero, and beside it the others are taken away (S3)", () => {
    const whole: Usage = { costUsd: 0.2, converted: true, models: [{ ...used(1).models[0]!, inputTokens: 50, outputTokens: 1 }] };
    expect(usageLess(whole, used(1))).toEqual({ costUsd: 0.2, converted: true, models: [{ model: "owl-1", inputTokens: 40, outputTokens: 1, cacheReadTokens: 0, cacheWriteTokens: null, costUsd: 0 }] });
  });
});
