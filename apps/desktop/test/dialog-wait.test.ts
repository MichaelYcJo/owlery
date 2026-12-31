// layer: logic
// The words of a dialog whose act the daemon has not answered
// (`src/renderer/dialog-wait.ts`), on a clock the case moves: when they come,
// what ends them, and what they say of each act. That the dialogs of a
// rename, an archive, a delete and a removal show them stands in
// `dialog-wait-app.test.ts`.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { WAITING_ACTS, WAIT_SAYS_MS, dialogWait, waitSays } from "../src/renderer/dialog-wait";

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

describe("the words of a dialog that waits", () => {
  it("come one second after the press and stand until the answer, and an answer within the second leaves the place empty (S11)", () => {
    const place = { textContent: "" };
    const wait = dialogWait(place, WAITING_ACTS.rename);
    wait.begins();
    vi.advanceTimersByTime(WAIT_SAYS_MS - 1);
    expect([WAIT_SAYS_MS, place.textContent]).toEqual([1000, ""]);
    vi.advanceTimersByTime(1);
    expect(place.textContent).toBe(waitSays(WAITING_ACTS.rename));
    vi.advanceTimersByTime(600_000);
    expect(place.textContent).toBe(waitSays(WAITING_ACTS.rename));
    wait.ends();
    expect(place.textContent).toBe("");
    wait.begins();
    vi.advanceTimersByTime(WAIT_SAYS_MS - 1);
    wait.ends();
    vi.advanceTimersByTime(WAIT_SAYS_MS);
    expect(place.textContent).toBe("");
  });

  it("are counted from the last press, and one press leaves one end", () => {
    const place = { textContent: "" };
    const wait = dialogWait(place, WAITING_ACTS.delete);
    wait.begins();
    vi.advanceTimersByTime(WAIT_SAYS_MS - 1);
    wait.begins();
    vi.advanceTimersByTime(WAIT_SAYS_MS - 1);
    expect(place.textContent).toBe("");
    wait.ends();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("say of each act that it follows what it waits for, that \"Cancel\" does not take it back, and where a refusal then stands", () => {
    expect(Object.fromEntries(Object.entries(WAITING_ACTS).map(([name, act]) => [name, waitSays(act)]))).toEqual({
      rename: 'Owlery first finishes what is under way, such as a commit, and then renames the work item. "Cancel" does not take the rename back: a refusal then stands in the status line.',
      archive: 'Owlery first finishes what is under way, such as a commit, and then archives the work item. "Cancel" does not take the archive back: a refusal then stands in the status line.',
      delete: 'Owlery first finishes what is under way, such as a commit, and then deletes the work item. "Cancel" does not take the delete back: a refusal then stands in the status line.',
      remove: 'Owlery first finishes what is under way, such as a commit, and then removes the repository. "Cancel" does not take the removal back: a refusal then stands in the status line.',
    });
  });

  it("say of a refusal that finds the dialog closed which act it is of and what that was asked of, before the refusal's own words (#2198, round 3)", () => {
    const refused = Object.values(WAITING_ACTS).map((act) => dialogWait({ textContent: "" }, act).refused("Night watch", "Read it again."));
    expect(refused).toEqual(["rename", "archive", "delete", "removal"].map((act) => `The ${act} of "Night watch": Read it again.`));
  });
});
