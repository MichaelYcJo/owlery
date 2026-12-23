// layer: logic
// What the head of a workflow file or an inspector module file says of the
// text the Files tab draws, apart from the page
// (`src/renderer/view/workflow-edit.ts`): the sentence of an answer of the
// daemon, how it stands once the text changed, whether an answer is of the
// text the drawing holds, the line a refusal marks, the menus the head
// offers for a text, and which work items a save changes. That the daemon
// gives these answers is `workflow-draft.test.ts`'s and
// `daemon-workflow-drafts.test.ts`'s.
import { describe, expect, it } from "vitest";
import { answersText, choicesShown, type DraftAnswer, draftSays, refusedAsk, refusedLine, saveCommits, savesSays } from "../src/renderer/view/workflow-edit";
import type { DraftChoices, DraftNamed } from "../src/shared/protocol-workflow-draft";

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

describe("the choices of a text", () => {
  const CHOICES: DraftChoices = { providers: ["claude"], models: ["opus", "sonnet"], inspectors: ["owl-chain", "m"] };
  const whole = (stages: object, top: object = {}): string => JSON.stringify({ stages, inspector: "m", ...top });
  const provider = { names: ["stages", "round", "provider"], label: "The provider of the stage round", options: ["claude"], value: "claude", notOffered: null };
  const model = { names: ["stages", "round", "model"], label: "The model of the stage round", options: ["opus", "sonnet"], value: "sonnet", notOffered: null };
  const inspector = { names: ["inspector"], name: "inspector", menus: [{ names: ["inspector"], label: "The inspector module", options: ["owl-chain", "m"], value: "m", notOffered: null }], says: null };

  it("are a menu of the provider and one of the model for each stage the text holds, in the text's order, and the module's last, each on the value the text holds (S18)", () => {
    const stage = { provider: "claude", model: "opus" };
    expect(choicesShown(TEAM, CHOICES, `\uFEFF${whole({ round: { ...stage, model: "sonnet" } })}`)).toEqual({ rows: [{ names: ["stages", "round"], name: "round", menus: [provider, model], says: null }, inspector], says: null });
    expect(choicesShown(TEAM, CHOICES, whole({ round: stage, build: stage, "a.b": stage }))?.rows.map(({ name }) => name)).toEqual(["round", "build", "a.b", "inspector"]);
  });

  it("are the one stage's of a module's text, under its key `stage` (S18)", () => {
    expect(choicesShown(MODULE, CHOICES, JSON.stringify({ stage: { provider: "claude", model: "opus" }, inspector: "m" }))).toEqual({
      rows: [{ names: ["stage"], name: "stage", menus: [{ ...provider, names: ["stage", "provider"], label: "The provider" }, { ...model, names: ["stage", "model"], label: "The model", value: "opus" }], says: null }],
      says: null,
    });
  });

  it("name a value that is none of the choices as the text holds it, and as not offered (S19)", () => {
    const named = (value: string): string | null | undefined => choicesShown(TEAM, CHOICES, `{ "stages": { "round": { "provider": "claude", "model": ${value} } }, "inspector": "m" }`)?.rows[0]?.menus[1]?.notOffered;
    expect(['"gpt"', "null", '""', '[ "opus",\n  1 ]'].map(named)).toEqual(["gpt (not offered)", "null (not offered)", '"" (not offered)', '[ "opus", 1 ] (not offered)']);
    expect(named(`"${"x".repeat(41)}"`)).toBe(`${"x".repeat(39)}… (not offered)`);
    expect(named('"opus"')).toBeNull();
    expect(choicesShown(TEAM, CHOICES, whole({}, { inspector: "gone" }))?.rows[0]?.menus[0]).toMatchObject({ value: null, notOffered: "gone (not offered)" });
  });

  it("are none where the text holds no JSON or no object at its top, and say so, and offer no menu for what the text does not hold (S20)", () => {
    expect(choicesShown(TEAM, CHOICES, "{")).toEqual({ rows: [], says: "The provider and the model of each stage and the inspector module are chosen here once the text holds JSON." });
    expect(choicesShown(MODULE, CHOICES, "")?.says).toBe("The provider and the model are chosen here once the text holds JSON.");
    for (const text of ["[]", "null", '"stages"']) expect(choicesShown(MODULE, CHOICES, text), text).toEqual({ rows: [], says: "The provider and the model are chosen here once the text holds an object." });
    const none = "The text holds no object here.";
    expect(choicesShown(TEAM, CHOICES, whole([]))).toEqual({ rows: [{ names: ["stages"], name: "stages", menus: [], says: none }, inspector], says: null });
    expect(choicesShown(TEAM, CHOICES, whole({ round: null, build: {} }, { inspector: undefined }))?.rows).toEqual([
      { names: ["stages", "round"], name: "round", menus: [], says: none },
      { names: ["stages", "build"], name: "build", menus: [], says: "The text holds no `provider` and no `model` here." },
      { names: ["inspector"], name: "inspector", menus: [], says: "The text holds no `inspector` here." },
    ]);
    expect(choicesShown(TEAM, CHOICES, whole({ round: { model: "sonnet" } }))?.rows[0]).toEqual({ names: ["stages", "round"], name: "round", menus: [model], says: "The text holds no `provider` here." });
  });

  it("are not offered where the daemon gave none, as one of an earlier build", () => {
    expect(choicesShown(TEAM, undefined, whole({}))).toBeNull();
  });
});

describe("what the head says of the work items a save changes", () => {
  type Item = Parameters<typeof savesSays>[1];
  const item = (id: number, name: string | null, inspector: string | null = "m", repoId = 1): Item => ({ id, repoId, title: `Work ${String(id)}`, workflow: name === null ? null : { name, inspector } });
  const own = (named: DraftNamed, workItem: Item, commits = true): string | undefined => savesSays(named, workItem, [workItem], commits)?.own;
  const RUNS = "A save changes this work item, at its next step.";

  it("is that a save changes this work item, at its next step, where its head chooses the workflow, or a workflow that names the module (S23)", () => {
    expect(savesSays(TEAM, item(1, "team"), [item(1, "team")], true)).toEqual({ own: RUNS, others: null, stops: null });
    expect(own(MODULE, item(1, "team"))).toBe(RUNS);
  });

  it("is that a save changes no work item now, and what this one runs in the file's place, where it does not run it (S24)", () => {
    expect(own(TEAM, item(1, "solo"))).toBe("A save changes no work item now: this one runs `solo`, and each work item reads its own branch.");
    expect(own(MODULE, item(1, "team", "owl-chain"))).toBe("A save changes no work item now: this one is inspected under `owl-chain`, and each work item reads its own branch.");
    expect(own(MODULE, item(1, "team", null))).toBe("A save changes no work item now: the workflow `team` of this one names no inspector module that reads, and each work item reads its own branch.");
  });

  it("claims neither where the daemon could not read which workflow this one runs", () => {
    expect(own(TEAM, item(1, null))).toBe("Owlery cannot read which workflow this work item runs, so it cannot say whether a save changes it.");
  });

  it("names each other work item of the repository whose branch chooses a file of the name, as one that reads what its own branch holds, and none that chooses another, is of another repository or carries no word of it (S25)", () => {
    const others = (named: DraftNamed, listed: Item[]): string | null | undefined => savesSays(named, item(1, "solo", "x"), [item(1, "solo", "x"), ...listed], true)?.others;
    const { workflow: _none, ...unsaid } = item(9, "team");
    const beside = [item(5, "solo"), item(6, "team", "m", 2), item(7, null), unsaid];
    expect(others(TEAM, beside)).toBeNull();
    expect(others(TEAM, [item(2, "team"), ...beside])).toBe('Until a commit of the file reaches its branch through its base, "Work 2" reads what its own branch holds.');
    expect(others(TEAM, [item(2, "team"), item(3, "team"), ...beside, item(4, "team")])).toBe('Until a commit of the file reaches their branches through their bases, these read what their own branches hold: "Work 2", "Work 3" and "Work 4".');
    expect(others(MODULE, [item(2, "team"), item(3, "team", "owl-chain")])).toBe('Until a commit of the file reaches its branch through its base, "Work 2" reads what its own branch holds.');
  });

  it("adds, for the module this work item is inspected under alone, that a commit of the branch that changes it stops the broad gate and the inspection (S26)", () => {
    const stops = (named: DraftNamed, workItem: Item, commits = true): string | null | undefined => savesSays(named, workItem, [workItem], commits)?.stops;
    const says = "A commit of this branch that changes the module stops this work item's broad gate and inspection until the change merges through another branch.";
    expect([stops(MODULE, item(1, "team")), stops(MODULE, item(1, "team"), false)]).toEqual([says, says]);
    expect([stops(MODULE, item(1, "team", "x")), stops(TEAM, item(1, "team"))]).toEqual([null, null]);
  });

  it("is that no work item changes until the file is committed, where a save commits nothing (S27)", () => {
    for (const workItem of [item(1, "team"), item(1, "solo"), item(1, null)]) expect(own(TEAM, workItem, false)).toBe("A save commits nothing here, so it changes no work item until the file is committed.");
    expect([saveCommits({ readOnly: null, commits: false }), saveCommits({ readOnly: null, commits: true })]).toEqual([false, true]);
    // A file that takes no save is told as one that is committed.
    expect(saveCommits({ readOnly: "Its line breaks are of two kinds.", commits: false })).toBe(true);
  });

  it("is nothing for a work item the daemon sent no workflow of, and for a file of the name `owl-chain`, which stops every stage (S7, S29)", () => {
    const { workflow: _none, ...unsaid } = item(1, "team");
    expect(savesSays(TEAM, unsaid, [unsaid, item(2, "team")], true)).toBeNull();
    expect(savesSays({ kind: "workflow", name: "owl-chain" }, item(1, "owl-chain", "owl-chain"), [], true)).toBeNull();
  });
});
