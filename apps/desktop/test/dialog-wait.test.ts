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
      rename: 'Owlery first finishes what the rename has to wait for, such as a commit under way, and then renames the work item. "Cancel" only closes this dialog and does not take the rename back. If you close it and the rename is refused, the status line says why.',
      archive: 'Owlery first finishes what the archive has to wait for, such as a commit under way, and then archives the work item. "Cancel" only closes this dialog and does not take the archive back. If you close it and the archive is refused, the status line says why.',
      delete: 'Owlery first finishes what the delete has to wait for, such as a commit under way, and then deletes the work item. "Cancel" only closes this dialog and does not take the delete back. If you close it and the delete is refused, the status line says why.',
      remove: 'Owlery first finishes what the removal has to wait for, such as a commit under way, and then removes the repository. "Cancel" only closes this dialog and does not take the removal back. If you close it and the removal is refused, the status line says why.',
    });
  });
});
