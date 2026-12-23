// layer: logic
// Whether a verifying round goes on from the session of the round before it,
// and a later inspection from the session of the newest one: which round and
// which inspection it may go on from, the line its prompt then holds, and each
// condition of the ledger's entries and of the start under which it does
// (`src/daemon/session-resume.ts`), with what several starts of one
// conversation used together and what the newest used alone
// (`src/daemon/usage-sums.ts`). Every case is a call. What a daemon starts
// from the decision is `chain-resume.test.ts`'s, and what git says of the
// newest verdict `stage-records.test.ts`'s.
import { describe, expect, it } from "vitest";
import { type EarlierStage, earlierInspection, inspectionMayResume, RESUME_CONTEXT, RESUMED_INSPECTION_LINE, resumeOf, resumedRoundLine, roundMayResume, type StartGiven } from "../src/daemon/session-resume";
import { usageLess, usageSum } from "../src/daemon/usage-sums";
import { readInspection } from "../src/daemon/inspection-records";
import type { LedgerEntry, Usage } from "../src/shared/protocol-ledger";
import { closedRecord, inspectionWith, round } from "./chain-roles";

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

describe("the inspection a later one may go on from", () => {
  const READS = { startedOn: TWO, held: true, roundAfter: false };
  /** The verdicts of an inspection whose runs answered as given, the oldest first. */
  const verdicts = (...answers: string[]) => readInspection(answers.reduce<string | null>((text, answer, index) => inspectionWith(text, "7-asked-in", index + 1, `${ONE} against main`, answer), null) ?? "").verdicts;

  it("is the one that gave the newest verdict, whatever the verdict reads, by the session its block names and the commit that session started on (S7)", () => {
    for (const newest of ["withheld reason: a sentence", "undecided question: which one", "cleared"]) {
      const standing = { verdicts: verdicts("withheld reason: another", newest).map((verdict, index) => ({ ...verdict, inspectedBy: `s-${String(index + 1)}` })) };
      expect(standing.verdicts).toHaveLength(2);
      expect(earlierInspection(standing, READS), newest).toEqual({ kind: "inspection", session: "s-2", commit: TWO });
    }
  });

  it("is none for a first inspection, after a verdict that names no session or a commit the repository does not hold, where the branch no longer holds the commit it read or git names none its session started on, and where a round read the branch since (S9, S10)", () => {
    const standing = { verdicts: verdicts("withheld reason: a sentence").map((verdict) => ({ ...verdict, inspectedBy: "s-1" })) };
    expect(earlierInspection(standing, READS)).not.toBeNull();
    expect(earlierInspection({ verdicts: [] }, READS)).toBeNull();
    expect(earlierInspection({ verdicts: standing.verdicts.map((verdict) => ({ ...verdict, inspectedBy: null })) }, READS)).toBeNull();
    expect(earlierInspection(standing, null)).toBeNull();
    for (const reads of [{ startedOn: null }, { held: false }, { roundAfter: true }]) expect(earlierInspection(standing, { ...READS, ...reads }), JSON.stringify(reads)).toBeNull();
  });

  it("is told so by one line above the first fact of the prompt it is given, which names the rule that binds it (H5)", () => {
    const earlier = { kind: "inspection" as const, session: "s-1", commit: ONE };
    expect(inspectionMayResume(earlier, { shown: "Run 2.\n\n- A fact\n\nMore.", diff: "the diff" })).toEqual({ earlier, prompt: { shown: `Run 2.\n\n${RESUMED_INSPECTION_LINE}\n- A fact\n\nMore.`, diff: "the diff" } });
    expect(RESUMED_INSPECTION_LINE).toBe("- This session ran the newest inspection of this work item, and *A resumed inspection reads what changed* of your definition binds it.");
  });
});

describe("the conversation a stage goes on with", () => {
  const EARLIER: EarlierStage = { kind: "round", round: 1, commit: ONE };
  const START: StartGiven = { now: NOW, accountId: 1, model: "opus", rules: RULES };
  const FIX = entry({ stage: { role: "crafter", stage: "fix-pass" }, chain: { kind: "fix-pass", round: 1 }, session: "s-2", head: TWO });
  /** The conversation the decision gives, or null. */
  const of = (entries: readonly LedgerEntry[], start: Partial<StartGiven> = {}, earlier: EarlierStage = EARLIER): string | null => resumeOf(earlier, entries, { ...START, ...start })?.conversation ?? null;

  it("is the session of the round before's newest entry, whatever other stages ran since, with what every start of that conversation used, a start that reported nothing among them, and when the entry ended (S3, S6)", () => {
    expect(resumeOf(EARLIER, [entry(), FIX], START)).toEqual({ conversation: "s-1", endedAt: NOW - 500, used: used(1) });
    expect(resumeOf({ kind: "round", round: 2, commit: TWO }, [entry(), FIX, entry({ chain: { kind: "round", round: 2 }, head: TWO, resumed: "s-1", usage: used(2), endedAt: NOW - 200 })], START)).toEqual({ conversation: "s-1", endedAt: NOW - 200, used: used(3) });
    expect(resumeOf(EARLIER, [entry({ usage: null })], START)).toEqual({ conversation: "s-1", endedAt: NOW - 500, used: null });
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

  it("is none under another account, model or rules than the start's, and where no rules are known, and is one where both run on the agent's own default model and with no account (S12)", () => {
    for (const start of [{ accountId: 2 }, { accountId: null }, { model: "sonnet" }, { model: null }, { rules: "other" }, { rules: null }]) expect(of([entry()], start), JSON.stringify(start)).toBeNull();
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
    // An entry a daemon writes for a stage its crash cut before the session named itself names no session and no conversation.
    const cut = { session: null, stopped: "daemon" as const, state: "failed" as const, kept: null, usage: null };
    expect(of([entry(), entry({ ...next, ...cut })])).toBeNull();
    expect(of([entry(), { ...FIX, ...cut }])).toBe("s-1");
    // A round that failed on a new session of its own says nothing of this one.
    expect(of([entry(), entry({ ...next, session: "s-9" })])).toBe("s-1");
  });

  it("is one after a crash cut a later round in a session of its own, and none where it cut that round in the same conversation (S17 of #141)", () => {
    const cut = { chain: { kind: "round" as const, round: 2 }, head: null, state: "failed" as const, stopped: "daemon" as const, kept: null, usage: used(1) };
    expect(of([entry(), entry({ ...cut, session: "s-9" })])).toBe("s-1");
    expect(of([entry(), entry({ ...cut, session: "s-1", resumed: "s-1" })])).toBeNull();
  });

  it("is, for an inspection, the session its verdict names, found among the inspections alone whatever round they follow, and is none after a later inspection in that session, one that wrote no verdict among them, and after one the daemon's end cut (S4, S7)", () => {
    const inspection = (more: Partial<LedgerEntry> = {}): LedgerEntry => entry({ stage: { role: "inspector", stage: "inspection" }, chain: { kind: "inspection", round: 1 }, session: "i-1", ...more });
    const earlier: EarlierStage = { kind: "inspection", session: "i-1", commit: ONE };
    const goesOn = (...entries: LedgerEntry[]): string | null => of(entries, {}, earlier);
    expect(goesOn(entry(), inspection())).toBe("i-1");
    // A newer inspection in a session of its own, which wrote no verdict, says nothing of the one the verdict names.
    expect(goesOn(inspection(), inspection({ session: "i-2", head: TWO }))).toBe("i-1");
    // No session that ran another stage inspects the work, whatever a verdict names.
    expect(goesOn(entry({ session: "i-1" }))).toBeNull();
    expect(goesOn(entry({ session: "i-1", chain: { kind: "build", round: 1 } }))).toBeNull();
    // The conversation went on from the verdict in a run that finished and wrote none, so what it read since stands in no record.
    expect(goesOn(inspection(), inspection({ head: TWO, resumed: "i-1" }))).toBeNull();
    expect(goesOn(inspection(), inspection({ head: TWO, resumed: "i-1", session: null, state: "failed", kept: null }))).toBeNull();
    expect(goesOn(inspection(), inspection({ session: null, stopped: "daemon", state: "failed", kept: null, usage: null }))).toBeNull();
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

  it("is a guess where one of the costs added up is, and the newest start's part is one where the whole is and not where an earlier start's alone is (S3 of #141)", () => {
    const guess = (times: number): Usage => ({ ...used(times), guessed: true });
    expect(usageSum([used(1), guess(2)])).toEqual({ ...used(3), guessed: true });
    expect(usageSum([used(1), used(2)])).not.toHaveProperty("guessed");
    expect(usageLess(guess(3), used(1))).toEqual({ ...used(2), guessed: true });
    expect(usageLess(guess(3), null)).toEqual(guess(3));
    expect(usageLess(used(3), guess(1))).not.toHaveProperty("guessed");
  });

  it("stays as the agent gave it where a figure would fall below zero, and beside it the others are taken away (S3)", () => {
    const whole: Usage = { costUsd: 0.2, converted: true, models: [{ ...used(1).models[0]!, inputTokens: 50, outputTokens: 1 }] };
    expect(usageLess(whole, used(1))).toEqual({ costUsd: 0.2, converted: true, models: [{ model: "owl-1", inputTokens: 40, outputTokens: 1, cacheReadTokens: 0, cacheWriteTokens: null, costUsd: 0 }] });
  });
});
