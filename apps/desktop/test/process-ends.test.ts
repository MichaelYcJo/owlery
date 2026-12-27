// layer: logic
// What Owlery says of a process that ended (`src/daemon/process-ends.ts`),
// from the values of its end. The lines of real panes that ended in each way
// stand in `daemon-panes-sessions.test.ts` and
// `daemon-work-items-archive-panes.test.ts`, and the sentences of a role
// session and of a refresh in `daemon-role-sessions.test.ts` and
// `daemon-accounts.test.ts`.
import { describe, expect, it } from "vitest";
import { paneEnded } from "../src/daemon/process-ends";

describe("paneEnded", () => {
  it("names a signal the system does not name by its number, and a signal whether or not Owlery sent one", () => {
    expect(paneEnded(0, 99, false)).toBe("[process ended by signal 99]");
    expect(paneEnded(0, 9, true)).toBe("[process ended by SIGKILL]");
  });
});
