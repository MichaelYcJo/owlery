// The records of a cleared chain of two rounds and the back of its
// inspection, as the cases of a pull request's body read them: the work
// item's name and directory, its commits, the verdict block and the
// inspection section the composer writes for it, the ledger's entries, round
// 1's finding, what the records say for the inspection sheet, and the back's
// section as the body writes it. `pull-request.test.ts` composes a body from
// records a temporary repository's head commit holds, and
// `pull-request-sections.test.ts` writes the sections of a body given as text.
import { BACK_CLOSE, BACK_OPEN, SECTION_CLOSE, SECTION_OPEN } from "../src/daemon/github";
import type { BackFinding, BackRecords } from "../src/shared/protocol-back-records";
import type { ChainStageKind } from "../src/shared/protocol-chain";
import type { LedgerEntry } from "../src/shared/protocol-ledger";
import { composeBack } from "../src/shared/inspection-sheet";

export const NAME = "1-x";
export const DIRECTORY = `agentory/threads/${NAME}`;
export const GATE = "a".repeat(40);
export const OLDER = "b".repeat(40);
export const BASE = "c".repeat(40);

/** A verdict block's lines between its fences, clearing the gate's commit. */
export const BLOCK = [`target: ${GATE} against main`, "Verdict: cleared", "built-by: the session, s-1", "inspected-by: s-2", "model: fake", "rules: owlery 0.0.2"];

/** The inspection section the composer writes for `BLOCK`. */
export const SECTION = [SECTION_OPEN, "## Inspection", "", `The newest verdict of \`${DIRECTORY}/inspection.md\`. An inspection binds the commit it names, and the check \`inspection\` says whether it holds at this pull request's head commit:`, "", "```iadd", ...BLOCK, "```", SECTION_CLOSE].join("\n");

/** One ledger entry of the chain's stage given, that took the minutes given and cost what is given, converted, with one model's tokens, or that reported no usage where the cost is null. */
export function entry(kind: ChainStageKind, round: number, minutes: number, cost: number | null, more: Partial<LedgerEntry> = {}): LedgerEntry {
  return {
    workItemId: 1,
    repo: "/repo",
    branch: "feat",
    stage: kind === "gate" ? { role: null, stage: "gate" } : null,
    chain: { kind, round },
    startedAt: 0,
    endedAt: minutes * 60_000,
    state: "finished",
    stopped: null,
    usage: cost === null ? null : { costUsd: cost, converted: true, models: [{ model: "fake", inputTokens: 12_300, outputTokens: 2_100, cacheReadTokens: 48_000, cacheWriteTokens: 9_200, costUsd: cost }] },
    ...more,
  };
}

/** The ledger's entries of a chain of two rounds and one fix pass, then the broad gate and the inspector. */
export const ENTRIES = [entry("round", 1, 4, 0.28, { model: "sonnet" }), entry("fix-pass", 1, 6, 0.41, { model: "opus" }), entry("round", 2, 3, 0.19, { model: "sonnet" }), entry("gate", 2, 2, null), entry("inspection", 2, 3, 0.22, { model: "claude-opus-4-1" })];

/** Round 1's finding, closed by a fix. */
export const FIXED: BackFinding = { number: 1, says: "The greeting misses its full stop.", severity: "must", places: [{ path: "feature.txt", lines: "1" }], close: { verdict: "fixed", commit: OLDER.slice(0, 7), home: null, answer: "The greeting ends with a full stop." }, reopens: null, regression: null };

/** What the records of a cleared chain of two rounds say for the inspection sheet: the frame and phase 1's build, which ran in a pane and so have no entry of the ledger; round 1, which left one finding, which a fix pass closed; round 2, which left none; the gate and the inspection. */
export const RECORDS: BackRecords = {
  head: GATE,
  record: { commit: GATE, branch: null, base: BASE, item: NAME, gate: GATE, rounds: 2, builtBy: ["the session"], inspectedBy: "s-2", model: "fake", rules: "owlery 0.0.2" },
  lapsedBy: null,
  rounds: [
    { round: 1, target: GATE, findings: [FIXED], confirms: [], unread: 0 },
    { round: 2, target: GATE, findings: [], confirms: [], unread: 0 },
  ],
  refusals: [],
  unreadRefusals: 0,
  left: [
    { kind: "frame", round: null, paths: ["frame/design.md", "frame/plan.md", "frame/questions.md"], read: null },
    { kind: "build", round: 1, paths: ["trail/phases/phase-1.md"], read: null },
    { kind: "round", round: 1, paths: ["trail/rounds/round-1.md"], read: GATE },
    { kind: "fix-pass", round: 1, paths: ["trail/rounds/round-1.md"], read: null },
    { kind: "round", round: 2, paths: ["trail/rounds/round-2.md"], read: GATE },
    { kind: "gate", round: null, paths: ["trail/gate.md"], read: GATE },
    { kind: "inspection", round: null, paths: ["inspection.md"], read: GATE },
  ],
};

/** The back of that inspection, and its section as the body writes it. */
export const BACK = composeBack(RECORDS, ENTRIES, 0);
export const BACK_PART = [
  BACK_OPEN,
  "## Inspection sheet",
  "",
  "The review rounds caught 1 defect that was fixed before the inspection. Findings by round: 1, 0.",
  "",
  "### Round 1, on `aaaaaaa`",
  "",
  "- 1. The greeting misses its full stop. `feature.txt:1`. must. Fixed in `bbbbbbb`.",
  "",
  "### Round 2, on `aaaaaaa`",
  "",
  "No finding.",
  "",
  "| Stage | Model | Ended | Time | Tokens in / out | Cache read / written | Cost | Limit used |",
  "|---|---|---|---|---|---|---|---|",
  "| Round 1 | Sonnet | | 4 min | 12,300 / 2,100 | 48,000 / 9,200 | $0.28 converted | |",
  "| Fix pass on round 1 | Opus | | 6 min | 12,300 / 2,100 | 48,000 / 9,200 | $0.41 converted | |",
  "| Round 2 | Sonnet | | 3 min | 12,300 / 2,100 | 48,000 / 9,200 | $0.19 converted | |",
  "| Broad gate | | | 2 min | | | | |",
  "| Inspector | claude-opus-4-1 | | 3 min | 12,300 / 2,100 | 48,000 / 9,200 | $0.22 converted | |",
  "",
  "The chain's stages cost $1.10 converted. A converted cost is the usage priced at API prices, and it is not a charge.",
  BACK_CLOSE,
].join("\n");
