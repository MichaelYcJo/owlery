// layer: logic
// What the head of a workflow file or an inspector module file says of the
// text the Files tab draws, apart from the page
// (`src/renderer/view/workflow-edit.ts`): the sentence of an answer of the
// daemon, how it stands once the text changed, whether an answer is of the
// text the drawing holds, and the line a refusal marks. That the daemon
// gives these answers is `workflow-draft.test.ts`'s and
// `daemon-workflow-drafts.test.ts`'s.
import { describe, expect, it } from "vitest";
import { answersText, type DraftAnswer, draftSays, refusedAsk, refusedLine } from "../src/renderer/view/workflow-edit";
import type { DraftNamed } from "../src/shared/protocol-workflow-draft";

const FILE = "agentory/workflows/team.json";
const TEAM: DraftNamed = { kind: "workflow", name: "team" };
const MODULE: DraftNamed = { kind: "inspector", name: "m" };
const TEXT = '{\n  "workflow": "team",\n  "inspector": "m",\n  "stages": {\n    "round": { "model": "gpt" }\n  }\n}\n';

const NONE: DraftAnswer = { refusal: null, reads: null, unread: null };
const refused = (says: string, file: string | null, key: string | null): DraftAnswer => ({ ...NONE, refusal: { says, file, key } });
const REFUSED = refused("The workflow file is refused at `stages.round.model`.", FILE, "stages.round.model");
const READS: DraftAnswer = { ...NONE, reads: { kind: "workflow", skeleton: "rounds-then-inspection", inspector: "m", stages: [] } };

describe("the sentence of a reading", () => {
  it("is the loader's sentence whole as a refusal, and what the loaders read, a workflow's skeleton and module and a module's checks (S1, S2)", () => {
    expect(draftSays(TEAM, { text: TEXT, answer: REFUSED }, TEXT)).toEqual({ says: "The workflow file is refused at `stages.round.model`.", refused: true, waits: false });
    expect(draftSays(TEAM, { text: TEXT, answer: READS }, TEXT)).toEqual({ says: "Owlery reads this workflow: its skeleton is `rounds-then-inspection` and its inspector module is `m`.", refused: false, waits: false });
    const module = (checks: string[]): DraftAnswer => ({ ...NONE, reads: { kind: "inspector", checks, stage: { model: null, documents: [] }, record: "r.md" } });
    expect(draftSays(MODULE, { text: "", answer: module(["broad gate"]) }, "").says).toBe("Owlery reads this inspector module: its check is `broad gate`.");
    expect(draftSays(MODULE, { text: "", answer: module(["lint", "broad gate"]) }, "").says).toBe("Owlery reads this inspector module: its checks are `lint`, `broad gate`.");
  });

  it("says that the file is being read until the first answer", () => {
    expect(draftSays(TEAM, null, TEXT)).toEqual({ says: "Reading the workflow.", refused: false, waits: true });
    expect(draftSays(MODULE, null, TEXT).says).toBe("Reading the inspector module.");
  });

  it("stays once the text changed, as no refusal of the text that now stands, and is that text's again where the text is the one read (S11)", () => {
    expect(draftSays(TEAM, { text: TEXT, answer: REFUSED }, `${TEXT} `)).toEqual({ says: REFUSED.refusal!.says, refused: false, waits: true });
    expect(draftSays(TEAM, { text: TEXT, answer: REFUSED }, TEXT)).toMatchObject({ refused: true, waits: false });
  });

  it("is the daemon's sentence of why no reading was made, as no refusal, and none where the daemon does not know the ask (S15, S16)", () => {
    expect(draftSays(TEAM, { text: TEXT, answer: refusedAsk({ message: "The worktree is gone." }) }, TEXT)).toEqual({ says: "The worktree is gone.", refused: false, waits: false });
    expect(draftSays(TEAM, { text: TEXT, answer: refusedAsk({ message: "unknown message", unknown: true }) }, TEXT)).toEqual({ says: null, refused: false, waits: false });
  });
});

describe("whether an answer is of the text the drawing holds", () => {
  it("is so for the answer to the ask on its way whose text the drawing still holds, and for no answer to an older ask or for an older text (S11)", () => {
    const asked = { requestId: 7, text: TEXT };
    expect(answersText(asked, 7, TEXT)).toBe(true);
    expect(answersText(asked, 6, TEXT)).toBe(false);
    expect(answersText(asked, 7, `${TEXT} `)).toBe(false);
    expect(answersText(null, 7, TEXT)).toBe(false);
  });
});

describe("the line a refusal marks", () => {
  it("is the refused key's of the draft, and the draft's `inspector`'s where the refusal names another file, with a key or none (S1, S5)", () => {
    expect(refusedLine(FILE, TEXT, REFUSED.refusal)).toBe(5);
    for (const key of ["stage.model", null]) expect(refusedLine(FILE, TEXT, refused("The module is refused.", "agentory/inspectors/m.json", key).refusal)).toBe(3);
  });

  it("is none for no refusal, a text that holds no JSON, a refusal at the file's top and one that names no file (S2, S3, S4, S7)", () => {
    expect(refusedLine(FILE, TEXT, null)).toBeNull();
    for (const [text, file, key] of [["", FILE, null], [TEXT, FILE, ""], [TEXT, null, null]] as const) expect(refusedLine(FILE, text, refused("It is refused.", file, key).refusal)).toBeNull();
  });
});
