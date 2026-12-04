// layer: logic
// An agent definition of a workflow's own, read from its text
// (`src/daemon/agent-definition.ts`): the form of H2 of #756 and each refusal
// of acceptance row 5 that the text gives. Every case is a call with a text.
import { describe, expect, it } from "vitest";
import { definitionOf } from "../src/daemon/agent-definition";

const PATH = "agentory/workflows/mine/agents/reviewer.md";

/** The refusal the reading gives a text, or null where it gives a body. */
function refusalOf(text: string, role = "proofer"): string | null {
  const read = definitionOf(text, PATH, role);
  return "refusal" in read ? read.refusal : null;
}

describe("an agent definition of a workflow's own", () => {
  it("gives the text after the frontmatter as the body, whole, whatever the frontmatter's white space, line ends and quotes, and a body with no text is no refusal", () => {
    expect(definitionOf("---\nname: proofer\ndescription: reads a round\n---\n\n# The reviewer\n\nRead it.\n", PATH, "proofer")).toEqual({ body: "# The reviewer\n\nRead it.\n" });
    // A description may continue on lines that open with white space, and an empty line stands between keys.
    expect(definitionOf("---\ndescription: reads\n  a round\n\tand more\n\nname: proofer\n---\nBody\n", PATH, "proofer")).toEqual({ body: "Body\n" });
    expect(definitionOf("﻿---\r\nname: \"proofer\"\r\n---\r\nBody\r\n", PATH, "proofer")).toEqual({ body: "Body\r\n".replace(/\r\n/gu, "\n") });
    expect(definitionOf("---\nname: 'proofer'\n---\n", PATH, "proofer")).toEqual({ body: "" });
    // A line of the body that is itself `---` stays in the body, since the first closing line ends the frontmatter.
    expect(definitionOf("---\nname: proofer\n---\nAbove\n---\nmodel: a rule's own line\n", PATH, "proofer")).toEqual({ body: "Above\n---\nmodel: a rule's own line\n" });
  });

  it("refuses a key `tools`, whether it names more tools than the stage kind's grant or fewer, naming the definition and the key (acceptance row 5)", () => {
    for (const tools of ["Read, Glob, Grep, Bash, Edit", "Read", ""]) {
      expect(refusalOf(`---\nname: proofer\ntools: ${tools}\n---\nBody\n`), tools).toBe(`${PATH} states the key \`tools\`, and a stage kind's grant of tools is Owlery's code, which no definition states or widens, so remove the key`);
    }
  });

  it("refuses each key but `name` and `description`, naming the key", () => {
    for (const key of ["model", "disallowedTools", "permissionMode", "mcpServers", "hooks", "skills", "color", "Tools", "tools-1"]) {
      expect(refusalOf(`---\nname: proofer\n${key}: x\n---\n`), key).toContain(`${PATH} states the key \`${key}\`, and a definition of a workflow's own holds \`name\` and \`description\` and no other key`);
    }
    // A key's name that a continuation line holds is the value's text, not a key.
    expect(refusalOf("---\nname: proofer\ndescription: reads\n  tools: Read\n---\n")).toBeNull();
  });

  it("refuses a `name` other than the stage's role, or no `name`, or a text with no frontmatter, or one that never closes it", () => {
    expect(refusalOf("---\nname: crafter\n---\n")).toBe(`the key \`name\` of ${PATH} is "crafter", and the stage runs as the proofer`);
    expect(refusalOf("---\nname: Proofer\n---\n")).toBe(`the key \`name\` of ${PATH} is "Proofer", and the stage runs as the proofer`);
    expect(refusalOf("---\nname:\n---\n")).toBe(`the key \`name\` of ${PATH} is "", and the stage runs as the proofer`);
    expect(refusalOf("---\ndescription: no name\n---\nBody\n")).toBe(`${PATH} states no key \`name\`, which is the stage's role, \`proofer\``);
    expect(refusalOf("---\n---\nBody\n")).toBe(`${PATH} states no key \`name\`, which is the stage's role, \`proofer\``);
    expect(refusalOf("# A reviewer\n\nBody\n")).toContain(`${PATH} opens with no frontmatter, so it states no key \`name\``);
    expect(refusalOf("\n---\nname: proofer\n---\n")).toContain(`${PATH} opens with no frontmatter`);
    expect(refusalOf("---\nname: proofer\n")).toBe(`${PATH} opens a frontmatter with a line \`---\` and holds no closing line \`---\``);
    expect(refusalOf("")).toContain("opens with no frontmatter");
  });

  it("refuses a frontmatter line that is no key and a colon, a continuation with no key above it and a key that stands twice", () => {
    expect(refusalOf("---\nname: proofer\nreviewer reads rounds\n---\n")).toBe(`${PATH} holds the frontmatter line "reviewer reads rounds", which is a key and a colon in no part`);
    expect(refusalOf("---\nname : proofer\n---\n")).toBe(`${PATH} holds the frontmatter line "name : proofer", which is a key and a colon in no part`);
    expect(refusalOf("---\n  name: proofer\n---\n")).toBe(`${PATH} holds the frontmatter line "  name: proofer", which continues no key above it`);
    expect(refusalOf("---\nname: proofer\nname: proofer\n---\n")).toBe(`${PATH} states the key \`name\` twice`);
    expect(refusalOf("---\nname: proofer\ndescription: a\ndescription: b\n---\n")).toBe(`${PATH} states the key \`description\` twice`);
  });
});
