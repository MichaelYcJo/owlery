// layer: logic
// The blocks the role bundle's texts show, repeated in an answer: whichever
// role repeats one, in plain text or in a list, or hands back the whole text
// it stands in, nothing is asked, nothing is left for the person and no form
// fails the stage. Each form the texts show is one of the reader's list
// (`src/daemon/chain/answer-forms.ts#FORMS`), and each of the list is shown. The
// text of each document is its own file's, and what the readers make of a form
// stands in `answer-blocks.test.ts`.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { answerText } from "../src/daemon/chain/answer-blocks";
import { FORMS, closesForm } from "../src/daemon/chain/answer-forms";
import { answerStepsOf } from "../src/daemon/chain/answer-steps";
import { asksOf, closesOf } from "../src/daemon/chain/answers";
import { answerKinds } from "../src/daemon/chain/unread-blocks";
import { MET_BLOCK } from "../src/daemon/record-blocks";
import { ownPath } from "./own-repository";

const BUNDLE = ownPath("apps/desktop/role-bundle", __filename);
const ROLES = readdirSync(join(BUNDLE, "agents")).map((file) => file.replace(/\.md$/u, ""));
const TEXTS = readdirSync(BUNDLE, { recursive: true, encoding: "utf8" })
  .filter((path) => path.endsWith(".md"))
  .map((path) => ({ path, text: readFileSync(join(BUNDLE, path), "utf8") }));
/** Each block the bundle's texts show, and each line of them that opens one Markdown does not show, as a block of its own. */
const SAMPLES = TEXTS.flatMap(({ path, text }) => {
  const { blocks, openings } = answerText(text);
  return [...blocks, ...openings].map(({ line, lines }) => ({ at: `${path}:${String(line)}`, lines, block: ["```aicd", ...lines, "```", ""].join("\n") }));
});

/** What an answer asks and leaves for the person when `role` hands it back, and why its acts do not read. */
const handedOver = (answer: string, role: string) => {
  const { rest, steps, refused } = answerStepsOf(answer, role);
  return { asks: asksOf(rest), steps, refused };
};
const NOTHING = { asks: [], steps: [], refused: null };

describe("a block a text of the role bundle shows, repeated in an answer (#2059)", () => {
  it("asks nothing and leaves nothing, whichever role repeats it, alone, in a list or with the whole text around it", () => {
    for (const role of ROLES) {
      for (const { at, block } of SAMPLES) for (const answer of [block, `- ${block.trimEnd().replaceAll("\n", "\n  ")}\n`]) expect(handedOver(answer, role), `${role} ${at}`).toEqual(NOTHING);
      for (const { path, text } of TEXTS) expect(handedOver(text, role), `${role} ${path}`).toEqual(NOTHING);
    }
  });

  it("is, where it is of a kind Owlery takes from an answer and its first value is a placeholder, a form of the reader's list line for line, and each form of the list is shown by a text of the bundle or by the prompt of a pass", () => {
    const kinds = [MET_BLOCK, ...ROLES.flatMap((role) => answerKinds(role).takes)];
    const shown = SAMPLES.filter(({ lines: [first = ""] }) => kinds.some(({ opener }) => first.startsWith(`${opener} <`)));
    for (const { at, lines } of shown) expect(FORMS, at).toContainEqual(lines);
    const prompts = (["finding", "comment"] as const).map((item) => closesForm(item).slice(1, -1));
    for (const form of FORMS) expect([...shown.map(({ lines }) => lines), ...prompts]).toContainEqual(form);
  });

  it("closes no finding and fails no pass where it is the form of a close", () => {
    for (const { at, block } of SAMPLES.filter(({ lines }) => lines[0]?.startsWith("closes:"))) expect(closesOf(block, [{ number: 1, close: null }]), at).toEqual([]);
  });
});
