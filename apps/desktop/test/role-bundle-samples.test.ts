// layer: logic
// The blocks the role bundle's texts show, repeated in an answer: whichever
// role repeats one, in plain text or in a list, or hands back the whole text
// it stands in, nothing is asked, nothing is left for the person and no form
// fails the stage. The text of each document is its own file's, and what a
// form is stands in `answer-blocks.test.ts`.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { answerText, isForm } from "../src/daemon/chain/answer-blocks";
import { answerStepsOf } from "../src/daemon/chain/answer-steps";
import { asksOf, closesOf } from "../src/daemon/chain/answers";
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
    // The kinds an answer asks, leaves, closes and hands a finding over with, each shown to a role as a form or in words.
    expect(SAMPLES.filter(({ lines }) => isForm(lines)).map(({ lines }) => lines[0]?.split(" ")[0])).toEqual(expect.arrayContaining(["leaves:", "met:", "closes:"]));
    for (const role of ROLES) {
      for (const { at, block } of SAMPLES) for (const answer of [block, `- ${block.trimEnd().replaceAll("\n", "\n  ")}\n`]) expect(handedOver(answer, role), `${role} ${at}`).toEqual(NOTHING);
      for (const { path, text } of TEXTS) expect(handedOver(text, role), `${role} ${path}`).toEqual(NOTHING);
    }
  });

  it("closes no finding and fails no pass where it is the form of a close", () => {
    for (const { at, block } of SAMPLES.filter(({ lines }) => lines[0]?.startsWith("closes:"))) expect(closesOf(block, [{ number: 1, close: null }]), at).toEqual([]);
  });
});
