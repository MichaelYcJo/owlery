// layer: logic
// The body of a pull request opened under the hotfix exception
// (`src/daemon/pull-request-send.ts#hotfixBody`). The sending of a head and
// its pull request stands in `pull-request-send.test.ts`.
import { describe, expect, it } from "vitest";
import { hotfixBody } from "../src/daemon/pull-request-send";

describe("hotfixBody", () => {
  it("writes a hotfix body that says the pull request opened under the exception, names the head commit, the prefix and the key that holds it, and holds no section of Owlery's, and puts what it is given of the closing commits last", () => {
    const head = "a".repeat(40);
    const body = hotfixBody("urgent/", head);
    expect(body.startsWith("## Opened under the hotfix exception\n")).toBe(true);
    for (const part of [head, "`urgent/`", "`Hotfix prefix`", "`agentory/config.json`", "`inspection`"]) expect(body).toContain(part);
    expect(body).not.toMatch(/<!-- owlery:/u);
    expect(hotfixBody("urgent/", head, "- a commit")).toBe(`${body}\n- a commit\n`);
  });
});
