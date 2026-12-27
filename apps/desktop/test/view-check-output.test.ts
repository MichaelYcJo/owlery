// layer: logic
// A failed check's output in a work item's pull request section
// (`frame/design.md` H2 and P10 of #70): what the row of a check that failed
// at the head offers and shows (`src/renderer/view/facts.ts`,
// `pullRequestFacts`), and the read a press of "Show output" asks the daemon
// for, with its answer and its refusal (`src/renderer/check-output.ts`), in
// the case's own process with no page: the window's connection to the daemon
// is the case's.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { askCheckOutput, checkOutputRead, initCheckOutput, takeCheckOutput, takeCheckOutputRefusal } from "../src/renderer/check-output";
import { CHECK_OUTPUT_SHOWS, CHECK_OUTPUT_UNREAD, type CheckOutputRead, pullRequestFacts } from "../src/renderer/view/facts";
import type { FailedCheck, PullRequest } from "../src/shared/protocol-github";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { LOGIN } from "./view-fixtures";

/** The window's connection as the module meets it: the messages it sent the daemon, and its requests' numbers. */
const page = vi.hoisted(() => {
  let nextRequest = 1;
  return { sent: [] as { type: string; requestId: number; workItemId: number; name: string }[], request: () => nextRequest++ };
});

vi.mock("../src/renderer/shared", () => ({
  request: page.request,
  send: (message: { type: string; requestId: number; workItemId: number; name: string }) => page.sent.push(message),
}));

const HEAD = "3f2a9c1e5b7d9f01a2c4e6f8091b3d5f7a9c1e3b";
const LATER = "a".repeat(40);
const LOG = "app\tRun the suite\tFAIL test/view.test.ts\napp\tRun the suite\t1 failed\n";
const event = (name: string, output: FailedCheck["output"], head = HEAD, since = 5): FailedCheck => ({ name, link: null, head, since, output });
/** A work item whose pull request lists `build`, `lint` and `docs` failed and `records` passed at its head, with the events given. */
const failing = (...events: FailedCheck[]): WorkItem => {
  const pullRequest: PullRequest = { number: 12, url: "https://github.com/owner/project/pull/12", state: "open", head: HEAD, pushed: HEAD, checks: "failed", list: [{ name: "build", state: "failed", link: "https://github.com/owner/project/actions/runs/7/job/21" }, { name: "lint", state: "failed", link: null }, { name: "docs", state: "failed", link: null }, { name: "records", state: "passed", link: null }], listCount: 4, readAt: 1, failure: null, failedChecks: events };
  return { ...LOGIN, pullRequest };
};
/** What each row offers and shows of the failure's text, by the check's name, where it offers or shows anything. */
const outputs = (workItem: WorkItem, read: CheckOutputRead | null = null) => Object.fromEntries((pullRequestFacts(workItem, read)?.rows ?? []).flatMap((row) => (row.output === undefined ? [] : [[row.name, row.output]])));

describe("a failed check's row in the view's pull request section", () => {
  it("offers Show output where the daemon keeps the failure's text, says so under the row where it has not read it yet, and offers nothing where GitHub gave none", () => {
    expect(CHECK_OUTPUT_SHOWS).toBe("Show output");
    expect(CHECK_OUTPUT_UNREAD).toBe("Owlery has not read the output of this check yet.");
    expect(outputs(failing(event("build", "kept"), event("lint", "unread"), event("docs", "none")))).toEqual({
      build: { head: HEAD, since: 5, offer: true, says: "", shown: null },
      lint: { head: HEAD, since: 5, offer: false, says: CHECK_OUTPUT_UNREAD, shown: null },
    });
  });

  it("offers nothing on a check that did not fail, nor on a failed check the daemon sent no event of, as a daemon of an earlier build sends none", () => {
    // An event named for a check that passed at the head is no failure of that row.
    expect(outputs(failing(event("records", "kept")))).toEqual({});
    const { failedChecks: _, ...earlier } = failing().pullRequest as PullRequest;
    expect(outputs({ ...LOGIN, pullRequest: earlier })).toEqual({});
  });

  it("shows under the row the text read of its event whole, opening with the note where the daemon cut its start, and the daemon's refusal in its words", () => {
    const kept = failing(event("build", "kept"));
    const read = { workItemId: LOGIN.id, name: "build", head: HEAD, since: 5 };
    expect(outputs(kept, { ...read, text: LOG, cut: false }).build).toEqual({ head: HEAD, since: 5, offer: true, says: "", shown: { text: LOG, note: "" } });
    expect(outputs(kept, { ...read, text: LOG, cut: true }).build?.shown).toEqual({ text: LOG, note: "Owlery kept the end of the output alone." });
    const refusal = 'Owlery no longer keeps the text of the failed check "build".';
    expect(outputs(kept, { ...read, refusal }).build).toEqual({ head: HEAD, since: 5, offer: true, says: refusal, shown: null });
    // A check whose text the daemon has not read says so, whatever the window read of it before.
    expect(outputs(failing(event("build", "unread")), { ...read, text: LOG, cut: false }).build).toEqual({ head: HEAD, since: 5, offer: false, says: CHECK_OUTPUT_UNREAD, shown: null });
  });

  it("shows a check's name and the failure's text with a sign in the place of what a person cannot see, and keeps the name as GitHub gives it to ask for the output by (#2044 S4)", () => {
    const name = "bu\u{E0072}\u{E006D}ild";
    const workItem = failing(event(name, "kept"));
    workItem.pullRequest = { ...(workItem.pullRequest as PullRequest), list: [{ name, state: "failed", link: null }, { name: "re\u200Bcords", state: "passed", link: null }] };
    const facts = pullRequestFacts(workItem, { workItemId: LOGIN.id, name, head: HEAD, since: 5, text: "FAIL\u202E a.test.ts\r\n1 failed\n", cut: false });
    expect(facts?.rows.map((row) => [row.name, row.check])).toEqual([
      ["bu⟨U+E0072 and 1 more⟩ild", name],
      ["re⟨U+200B⟩cords", "re\u200Bcords"],
    ]);
    expect(facts?.rows[0]?.output?.shown).toEqual({ text: "FAIL⟨U+202E⟩ a.test.ts\n1 failed\n", note: "" });
  });

  it("places what the window read under the row of its own event alone: not under another work item's, another check's, the same check's at another head or the same check's at the same head with another `since`", () => {
    const read = { workItemId: LOGIN.id, name: "build", head: HEAD, since: 5, text: LOG, cut: false };
    const bare = { head: HEAD, since: 5, offer: true, says: "", shown: null };
    expect(outputs(failing(event("build", "kept")), { ...read, workItemId: LOGIN.id + 1 }).build).toEqual(bare);
    expect(outputs(failing(event("build", "kept"), event("lint", "kept")), read).lint).toEqual(bare);
    expect(outputs(failing(event("build", "kept", LATER)), read).build).toEqual({ ...bare, head: LATER });
    expect(outputs(failing(event("build", "kept", HEAD, 9)), read).build).toEqual({ ...bare, since: 9 });
  });

  it("shows no refusal and no text of an earlier event under the row of the check's later failure at the same head, and the later event's own read stands there", () => {
    const later = failing(event("build", "kept", HEAD, 9));
    const bare = { head: HEAD, since: 9, offer: true, says: "", shown: null };
    const earlier = { workItemId: LOGIN.id, name: "build", head: HEAD, since: 5 };
    expect(outputs(later, { ...earlier, refusal: 'Owlery no longer keeps the text of the failed check "build".' }).build).toEqual(bare);
    expect(outputs(later, { ...earlier, text: LOG, cut: false }).build).toEqual(bare);
    expect(outputs(later, { ...earlier, since: 9, text: LOG, cut: false }).build?.shown).toEqual({ text: LOG, note: "" });
  });
});

describe("the read of a failed check's output", () => {
  const drawn = vi.fn();
  initCheckOutput(drawn);

  beforeEach(() => {
    page.sent.length = 0;
    drawn.mockClear();
  });

  it("asks the daemon for the text of the check by the work item and its name, and holds the answer with the head and the `since` the daemon answered at, drawing the section again", () => {
    askCheckOutput(3, "build", HEAD, 5);
    expect(page.sent).toEqual([{ type: "readCheckOutput", requestId: page.sent[0]?.requestId, workItemId: 3, name: "build" }]);
    const requestId = page.sent[0]?.requestId ?? 0;
    expect(takeCheckOutput({ type: "checkOutput", requestId, workItemId: 3, name: "build", head: HEAD, since: 5, text: LOG, cut: true })).toBe(true);
    expect(checkOutputRead()).toEqual({ workItemId: 3, name: "build", head: HEAD, since: 5, text: LOG, cut: true });
    expect(drawn).toHaveBeenCalledTimes(1);
    // The answer was taken, so a second of the same request is let go.
    expect(takeCheckOutput({ type: "checkOutput", requestId, workItemId: 3, name: "build", head: HEAD, since: 5, text: "", cut: false })).toBe(false);
    expect(checkOutputRead()).toEqual({ workItemId: 3, name: "build", head: HEAD, since: 5, text: LOG, cut: true });
  });

  it("lets go an answer to a press a later one replaced, and holds the later one's", () => {
    askCheckOutput(3, "build", HEAD, 5);
    askCheckOutput(3, "lint", HEAD, 5);
    const [first, second] = page.sent.map(({ requestId }) => requestId);
    expect(takeCheckOutput({ type: "checkOutput", requestId: first ?? 0, workItemId: 3, name: "build", head: HEAD, since: 5, text: LOG, cut: false })).toBe(false);
    expect(takeCheckOutputRefusal(first ?? 0, "refused")).toBe(false);
    expect(drawn).not.toHaveBeenCalled();
    expect(takeCheckOutput({ type: "checkOutput", requestId: second ?? 0, workItemId: 3, name: "lint", head: HEAD, since: 5, text: "lint failed", cut: false })).toBe(true);
    expect(checkOutputRead()).toEqual({ workItemId: 3, name: "lint", head: HEAD, since: 5, text: "lint failed", cut: false });
  });

  it("holds the daemon's refusal for the event whose row was pressed, in place of the text held, and draws the section again", () => {
    askCheckOutput(4, "docs", LATER, 6);
    const requestId = page.sent[0]?.requestId ?? 0;
    const said = 'Owlery has not read the text of the failed check "docs" yet.';
    expect(takeCheckOutputRefusal(requestId, said)).toBe(true);
    expect(checkOutputRead()).toEqual({ workItemId: 4, name: "docs", head: LATER, since: 6, refusal: said });
    expect(drawn).toHaveBeenCalledTimes(1);
    // The refusal was taken, so an answer of the same request is let go.
    expect(takeCheckOutput({ type: "checkOutput", requestId, workItemId: 4, name: "docs", head: LATER, since: 6, text: LOG, cut: false })).toBe(false);
  });

  it("holds a text for the event the daemon answered, which a later failure of the check may be, and the refusal for the event whose row was pressed", () => {
    askCheckOutput(3, "build", HEAD, 5);
    const requestId = page.sent[0]?.requestId ?? 0;
    expect(takeCheckOutput({ type: "checkOutput", requestId, workItemId: 3, name: "build", head: HEAD, since: 9, text: LOG, cut: false })).toBe(true);
    expect(checkOutputRead()).toEqual({ workItemId: 3, name: "build", head: HEAD, since: 9, text: LOG, cut: false });
    askCheckOutput(3, "build", HEAD, 9);
    expect(takeCheckOutputRefusal(page.sent[1]?.requestId ?? 0, "refused")).toBe(true);
    expect(checkOutputRead()).toEqual({ workItemId: 3, name: "build", head: HEAD, since: 9, refusal: "refused" });
  });

  it("holds the text of a daemon of an earlier build, which answers with no since, for the event whose row was pressed", () => {
    askCheckOutput(3, "build", HEAD, 5);
    const requestId = page.sent[0]?.requestId ?? 0;
    expect(takeCheckOutput({ type: "checkOutput", requestId, workItemId: 3, name: "build", head: HEAD, text: LOG, cut: false })).toBe(true);
    expect(checkOutputRead()).toEqual({ workItemId: 3, name: "build", head: HEAD, since: 5, text: LOG, cut: false });
  });
});
