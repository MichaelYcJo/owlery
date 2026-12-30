// layer: logic
// That `holdRows` (`reading-place.ts`) keeps the rows out of the daemon's first lists too, where they come after the case asked, as on a slow machine (issue #2137). The helper's own script runs in a page of the case's, since the app's page takes its first lists before or after the case asks as the machine has it.
import { createContext, runInContext } from "node:vm";
import { expect, it } from "vitest";
import type { BuiltApp } from "./built-app";
import { holdRows, letRowsIn } from "./reading-place";

/** The page as the helper meets it: a window that drops a refresh pressed before its `ready`, and shows the rows where its last lists carry the workflow. */
function page() {
  let ready = false;
  let rows = false;
  class WebSocket {}
  class MessageEvent {
    readonly #text: string;
    constructor(readonly target: WebSocket, text: string) {
      this.#text = text;
    }
    get data(): string {
      return this.#text;
    }
  }
  const arrives = (type: "ready" | "inbox"): void => {
    const event = new MessageEvent(new WebSocket(), JSON.stringify({ type, workItems: [{ id: 1, workflow: { name: "a workflow" } }] }));
    const lists = JSON.parse(event.data) as { workItems: { workflow?: unknown }[] };
    ready = true;
    rows = lists.workItems[0]?.workflow !== undefined;
  };
  const button = { hasAttribute: () => false, click: () => void (ready && arrives("inbox")) };
  const context = createContext({ MessageEvent, WebSocket, document: { getElementById: () => button, querySelectorAll: () => (rows ? [{ textContent: "Workflow" }] : []) } });
  runInContext("globalThis.window = globalThis", context);
  const evaluate = async (expression: string): Promise<unknown> => runInContext(expression, context) as unknown;
  const until = async (expression: string, what: string): Promise<void> => {
    if (!(await evaluate(expression))) throw new Error(`the window never showed ${what}`);
  };
  return { app: { evaluate, until } as unknown as BuiltApp, arrives, shows: () => rows };
}

it("holds the rows out of the first lists where they come after it was asked, and lets them in", async () => {
  const { app, arrives, shows } = page();
  await holdRows(app);
  arrives("ready");
  expect(shows()).toBe(false);
  await letRowsIn(app);
  expect(shows()).toBe(true);
});
