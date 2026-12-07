// layer: logic
// The merge button's control (`src/renderer/merge-pull-request.ts`) in the
// case's own process, with no page: the window's elements are stand-ins that
// keep what the control writes, and the window's lists and its connection to
// the daemon are the case's. The built-app file
// `merge-pull-request-view.test.ts` reads the same refusal in the window, but
// only once it is drawn, so it cannot read a refusal that came while another
// work item was in front; a call can.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { initMerge, showMerge, takeMergeRefusal } from "../src/renderer/merge-pull-request";
import type { Inspection } from "../src/shared/protocol-chain";
import type { PullRequest } from "../src/shared/protocol-github";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { LOGIN } from "./view-fixtures";

/** The window as the control meets it: an element for each id it asks for, the lists it reads, and the messages it sent the daemon. */
const page = vi.hoisted(() => {
  /** What the control writes on an element, which a case reads back, and the press it listens for. */
  type Element = EventTarget & { hidden: boolean; disabled: boolean; textContent: string; dataset: Record<string, string>; querySelector: (selector: string) => Element };
  const elements = new Map<string, Element>();
  const element = (key: string): Element => {
    const known = elements.get(key);
    if (known !== undefined) return known;
    const made: Element = Object.assign(new EventTarget(), { hidden: false, disabled: false, textContent: "", dataset: {}, querySelector: (selector: string) => element(`${key} ${selector}`) });
    elements.set(key, made);
    return made;
  };
  let nextRequest = 1;
  return {
    element,
    held: { workItems: [] as WorkItem[], repositories: [] as { id: number; hotfixMerges?: number }[] },
    sent: [] as { type: string; requestId: number; workItemId: number }[],
    request: () => nextRequest++,
  };
});

vi.mock("../src/renderer/shared", () => ({
  byId: (id: string) => page.element(id),
  held: page.held,
  request: page.request,
  send: (message: { type: string; requestId: number; workItemId: number }) => page.sent.push(message),
}));
vi.mock("../src/renderer/open-pull-request", () => ({ drawWayBack: () => undefined }));
vi.mock("../src/renderer/removal", () => ({ archive: () => undefined }));

const CLEARED: Inspection = { state: "cleared", commit: "c".repeat(40), why: null };
const OPEN: PullRequest = { number: 1, url: "https://github.com/owner/project/pull/1", state: "open", head: "c".repeat(40), pushed: "c".repeat(40), checks: "none", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false };
const FIRST: WorkItem = { ...LOGIN, id: 1, pullRequest: OPEN, inspection: CLEARED };
const OTHER: WorkItem = { ...LOGIN, id: 2, title: "Other work", branch: "owlery/other-work", pullRequest: OPEN, inspection: CLEARED };
const SAID = "GitHub did not merge pull request #1: gh pr merge exited with code 1: GraphQL: Pull Request is not mergeable (mergePullRequest).";

describe("the merge button's refusals", () => {
  const button = page.element("pull-request-act");
  const refused = page.element("pull-request-refused");

  beforeEach(() => {
    page.held.workItems = [FIRST, OTHER];
    page.sent.length = 0;
  });

  it("stores GitHub's refusal of a press under the work item pressed, though the button stands for another work item when the refusal comes (scenario 5)", () => {
    initMerge();
    showMerge(FIRST);
    button.dispatchEvent(new Event("click"));
    expect(page.sent).toEqual([{ type: "mergePullRequest", requestId: page.sent[0]?.requestId, workItemId: FIRST.id }]);
    // The view draws the other work item before the daemon answers the press.
    showMerge(OTHER);
    expect(takeMergeRefusal(page.sent[0]!.requestId, SAID)).toBe(true);
    expect([button.textContent, refused.textContent]).toEqual(["Merge", ""]);
    showMerge(FIRST);
    expect([button.textContent, button.disabled, refused.textContent]).toEqual(["Merge", false, SAID]);
  });
});
