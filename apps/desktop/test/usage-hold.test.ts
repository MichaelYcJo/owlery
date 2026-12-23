// layer: logic
// The hold on a chain's stage near its account's usage limit, decided from
// values alone (`src/daemon/usage-hold.ts`): which value holds a stage, what
// holds nothing, the time a held chain goes on at and its sentence, and
// whether a stage whose session ended other than finished ended at that
// limit, with the clause and the sentence such an end is said in, and what a
// chain that rests on the hold owes when the hold is read again. Each case
// calls the decision with the values it is given, at times of the machine's
// own clock, so the sentences read the same in every time zone. The read of
// the values before each stage of a running daemon's chain, and the rest a
// hold or a limit end gives the chain, stand in
// `chain-usage-hold.test.ts`, and the turn that starts such a chain again in
// `daemon-usage-hold.test.ts`. One case reads the rule's section of
// `docs/architecture.md`, and holds the default and the range it states to
// the machine's caps.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { type Hold, heldAgain, holds, limitEnd, limitEndFailure, limitEndSays, pastHoldAfter, restsOnLimit, usageHold } from "../src/daemon/usage-hold";
import { type AccountLimit, timeWords } from "../src/shared/protocol-accounts";
import type { Chain, ChainStage } from "../src/shared/protocol-chain";
import { USAGE_HOLD_DEFAULT, USAGE_HOLD_MOST } from "../src/shared/machine";
import { ownPath } from "./own-repository";

/** Noon on 2026-12-16, by the machine's clock. */
const NOW = new Date(2026, 11, 16, 12, 0).getTime();
/** 14:30 the same day, and 09:05 two days later. */
const TODAY = new Date(2026, 11, 16, 14, 30).getTime();
const LATER = new Date(2026, 11, 18, 9, 5).getTime();

/** A value of the 5-hour window at the share given, that resets at 14:30 and arrived an hour before noon. */
const value = (more: Partial<AccountLimit> = {}): AccountLimit => ({ status: "ok", used: 0.95, resetsAt: TODAY, window: "five_hour", at: NOW - 3_600_000, ...more });

describe("which value holds a stage", () => {
  it("holds where its reset time is later than the daemon's clock and its share is at the threshold or above, and not under it (S1)", () => {
    expect(holds(value({ used: 0.9 }), 90, NOW)).toBe(true);
    expect(holds(value({ used: 0.95 }), 90, NOW)).toBe(true);
    expect(holds(value({ used: 0.89 }), 90, NOW)).toBe(false);
    // A share the agent gave as a fraction holds at the percent it names, with no rounding of either.
    expect(holds(value({ used: 0.29 }), 29, NOW)).toBe(true);
    expect(holds(value({ used: 0.28 }), 29, NOW)).toBe(false);
    expect(holds(value({ used: 1 }), 100, NOW)).toBe(true);
  });

  it("holds where the agent named the limit reached, whatever its share, and not where it named it near under the threshold (S1, row 7)", () => {
    expect(holds(value({ status: "reached", used: null }), 90, NOW)).toBe(true);
    expect(holds(value({ status: "reached", used: 0.4 }), 90, NOW)).toBe(true);
    expect(holds(value({ status: "near", used: 0.8 }), 90, NOW)).toBe(false);
  });

  it("holds nothing once its reset time has passed or where it names none, whatever its share, and holds whatever its age before that time (S4)", () => {
    expect(holds(value({ resetsAt: NOW }), 90, NOW)).toBe(false);
    expect(holds(value({ resetsAt: NOW - 1, status: "reached" }), 90, NOW)).toBe(false);
    expect(holds(value({ resetsAt: null, used: 1, status: "reached" }), 90, NOW)).toBe(false);
    expect(holds(value({ resetsAt: LATER, at: NOW - 4 * 86_400_000 }), 90, NOW)).toBe(true);
  });
});

describe("what holds a stage of an account", () => {
  const account = (limits: AccountLimit[], keyed: boolean | null = null) => ({ name: "Work", limits, keyed });

  it("gives each value that holds in the account's order, the latest of their reset times, and a sentence that names the account, each window as the usage panel names it with its share, and when every one has reset (S1)", () => {
    const weekly = value({ window: "seven_day", status: "reached", used: null, resetsAt: LATER });
    const held = usageHold(account([value(), value({ window: "seven_day_opus", used: 0.2 }), weekly]), true, 90, NOW);
    expect(held).toEqual({ values: [value(), weekly], resumesAt: LATER, says: "The chain waits for the usage limit of Work: 5-hour limit at 95% and Weekly limit reached. It goes on once each has reset, at 09:05 on 2026-12-18." });
    expect(usageHold(account([value({ window: null, status: "reached", used: 1 })]), true, 90, NOW)?.says).toBe("The chain waits for the usage limit of Work: Usage limit at 100%, reached. It goes on once it resets, at 14:30.");
    expect(usageHold(account([value()], false), true, 90, NOW)?.resumesAt).toBe(TODAY);
  });

  it("holds nothing where the daemon keeps no such account, the account keeps no value, its latest turn was billed to an API key, the adapter hands over no values, or no value holds (S5)", () => {
    expect(usageHold(undefined, true, 90, NOW)).toBeNull();
    expect(usageHold(account([]), true, 90, NOW)).toBeNull();
    expect(usageHold(account([value()], true), true, 90, NOW)).toBeNull();
    expect(usageHold(account([value()]), false, 90, NOW)).toBeNull();
    expect(usageHold(account([value({ used: 0.5 })]), true, 90, NOW)).toBeNull();
    // The person's threshold decides: the same value holds under a lower one.
    expect(usageHold(account([value({ used: 0.5 })]), true, 50, NOW)?.resumesAt).toBe(TODAY);
  });

  it("says a time on the day of the daemon's clock by the hour and minute, and on another day with its date, by the machine's own clock", () => {
    expect(timeWords(TODAY, NOW)).toBe("at 14:30");
    expect(timeWords(LATER, NOW)).toBe("at 09:05 on 2026-12-18");
    expect(timeWords(new Date(2027, 0, 2, 0, 0).getTime(), NOW)).toBe("at 00:00 on 2027-01-02");
  });
});

describe("whether a stage ended at the usage limit", () => {
  const STARTED = NOW - 60_000;

  it("reads a value that names the limit reached and arrived at or after the stage's start as the end, and none that arrived before it, that names it otherwise, or where the adapter hands over no values (S9, S10)", () => {
    const reached = value({ status: "reached", at: STARTED });
    expect(limitEnd([value({ at: STARTED + 1 }), reached], STARTED, true)).toBe(reached);
    expect(limitEnd([value({ status: "reached", at: STARTED - 1 })], STARTED, true)).toBeNull();
    expect(limitEnd([value({ status: "near", at: NOW })], STARTED, true)).toBeNull();
    expect(limitEnd([reached], STARTED, false)).toBeNull();
    expect(limitEnd([], STARTED, true)).toBeNull();
  });

  it("takes, of several such values, the one with no reset time, and otherwise the one that resets last", () => {
    const first = value({ status: "reached", at: NOW, resetsAt: TODAY });
    const last = value({ window: "seven_day", status: "reached", at: NOW, resetsAt: LATER });
    const none = value({ window: "seven_day_opus", status: "reached", at: NOW, resetsAt: null });
    expect(limitEnd([first, last], STARTED, true)).toBe(last);
    expect(limitEnd([last, first], STARTED, true)).toBe(last);
    expect(limitEnd([first, none, last], STARTED, true)).toBe(none);
  });

  it("says such an end as a failure clause and a chain's sentence that name the account and when it resets, or that the agent named no reset time and the chain stopped (S9)", () => {
    const resets = value({ status: "reached", resetsAt: TODAY });
    const never = value({ status: "reached", resetsAt: null });
    expect(limitEndFailure("Work", resets, NOW)).toBe("the usage limit of Work was reached, and it resets at 14:30");
    expect(limitEndFailure("Work", never, NOW)).toBe("the usage limit of Work was reached, and the agent named no reset time");
    expect(limitEndSays("fix-pass", 2, "Work", resets, NOW)).toBe("The fix pass of round 2 ended at the usage limit of Work. The chain goes on from its last finished stage once the limit resets, at 14:30.");
    expect(limitEndSays("round", 1, "Work", never, NOW)).toBe("Review round 1 ended at the usage limit of Work, and the agent named no reset time, so the chain stopped.");
  });
});

describe("what a chain that rests on the hold owes when the hold is read again", () => {
  const SAYS = "The chain waits for the usage limit of Work: 5-hour limit at 95%. It goes on once it resets, at 14:30.";
  const hold = (more: Partial<Hold> = {}): Hold => ({ values: [value()], resumesAt: TODAY, says: SAYS, ...more });
  const resting = (stages: Chain["stages"] = []): Pick<Chain, "says" | "resumesAt" | "stages"> => ({ says: SAYS, resumesAt: TODAY, stages });
  const limitEnded: ChainStage = { kind: "round", round: 1, state: "failed", failure: "the usage limit of Work was reached, and it resets at 14:30", startedAt: NOW, endedAt: NOW, headlessId: 1, refusals: 0, gate: null, reached: "usage" };

  it("starts the chain where nothing holds it any more (S6, S7)", () => {
    expect(heldAgain(resting(), null)).toBe("starts");
    expect(heldAgain(resting([limitEnded]), null)).toBe("starts");
  });

  it("rests it again with the time and the sentence the hold gives where the time is another, or where only the sentence is, and owes nothing where both are the chain's (S6)", () => {
    const weekly = hold({ resumesAt: LATER, says: "The chain waits for the usage limit of Work: Weekly limit reached. It goes on once it resets, at 09:05 on 2026-12-18." });
    expect(heldAgain(resting(), weekly)).toEqual({ says: weekly.says, resumesAt: LATER });
    const share = "The chain waits for the usage limit of Work: 5-hour limit at 97%. It goes on once it resets, at 14:30.";
    expect(heldAgain(resting(), hold({ says: share }))).toEqual({ says: share, resumesAt: TODAY });
    expect(heldAgain(resting(), hold())).toBeNull();
  });

  it("keeps the sentence of a chain whose newest stage ended at the usage limit until the time is another (S9)", () => {
    const ended = { ...resting([limitEnded]), says: "Review round 1 ended at the usage limit of Work. The chain goes on from its last finished stage once the limit resets, at 14:30." };
    expect(heldAgain(ended, hold())).toBeNull();
    expect(heldAgain(ended, hold({ resumesAt: LATER }))).toEqual({ says: SAYS, resumesAt: LATER });
  });
});

describe("whether a stored chain rests on the usage limit", () => {
  it("does where it is stored rested and waits on usage, and not where it rests on another hold or at the end of its route, runs, or stopped on a limit that named no reset time (#1738's A1, A7)", () => {
    const chains = [{ state: "rested", waits: "usage" }, { state: "rested", waits: "prerequisites" }, { state: "rested" }, { state: "running" }, { state: "stopped", waits: "usage" }, null, undefined] as const;
    expect(chains.map((chain) => restsOnLimit(chain))).toEqual([true, false, false, false, false, false, false]);
  });
});

describe("how long a person's \"Start now\" lasts", () => {
  it("lasts the next run too where the run the press started had no session to start and rested at the end of its route, and ends with that next run, whatever it ran (#1738's H2)", () => {
    const nothing = { sessions: false, atEnd: true };
    expect(pastHoldAfter("press", nothing)).toBe("next");
    expect([pastHoldAfter("press", { sessions: true, atEnd: true }), pastHoldAfter("press", { sessions: false, atEnd: false })]).toEqual([null, null]);
    expect([pastHoldAfter("next", nothing), pastHoldAfter("next", { sessions: true, atEnd: true }), pastHoldAfter(undefined, nothing)]).toEqual([null, null, null]);
  });
});

describe("the rule in the document", () => {
  it("states the default and the range of the threshold that the machine's caps give, in the section Reading usage limits of docs/architecture.md (S15)", () => {
    const text = readFileSync(ownPath("docs/architecture.md", __filename), "utf8");
    const section = text.split("\n### ").find((part) => part.startsWith("Reading usage limits"));
    expect(section).toBeDefined();
    expect(section).toContain(`The threshold is a share of a window: ${String(USAGE_HOLD_DEFAULT)}% unless the person sets another in the Machine dialog, from 1% to ${String(USAGE_HOLD_MOST)}%.`);
  });
});
