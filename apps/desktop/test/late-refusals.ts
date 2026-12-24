// The Files tab's reads kept on their way in the built app's page (#1910):
// from `keep` on, each ask the page sends for a folder, for a file of the
// worktree or for the loaders' reading stays in the page and never reaches
// the daemon, until the case gives each its refusal, as the daemon says it,
// or lets them go on to the daemon. So a case holds an ask on its way while
// the daemon's lists change, and reads how many asks the page made. `told`
// hands the page the daemon's last list again with another reason that the
// work item is held, which every list of the daemon's carries too until
// `letGo`, so a case changes the reason as often as it needs with no other
// thing of the list moved. It wraps the page's `WebSocket.prototype.send` and
// `JSON.parse`, by which the page reads each message. The cases stand in
// `file-edit.test.ts` and `workflow-edit.test.ts`.
import type { BuiltApp } from "./built-app";

/** The asks the page keeps: their types, with a folder's or a file's path. */
const KEPT = `window.keptReads.asks.map(({ type, path }) => type + " " + path).sort()`;

export class KeptReads {
  constructor(private readonly app: BuiltApp) {}

  /** Keeps each read the page asks for from here on. */
  async keep(): Promise<void> {
    await this.app.evaluate(`(() => {
      if (window.keptReads) { window.keptReads.keeping = true; return; }
      const kept = (window.keptReads = { keeping: true, asks: [], socket: null, list: null, held: undefined, drafts: 0 });
      const parse = JSON.parse;
      const send = WebSocket.prototype.send;
      kept.send = send;
      kept.hear = (text) => kept.socket.dispatchEvent(new MessageEvent("message", { data: text }));
      JSON.parse = function (text, ...rest) {
        const read = parse(text, ...rest);
        if (read?.type !== "inbox") return read;
        kept.list = text;
        if (kept.held !== undefined) for (const item of read.workItems) item.handHeld = kept.held;
        return read;
      };
      WebSocket.prototype.send = function (data) {
        const { type, path, requestId } = parse(data);
        kept.socket = this;
        if (kept.keeping && ["readFolder", "readWorktreeFile", "readWorkflowDraft"].includes(type)) kept.asks.push({ type, path, requestId, data });
        else send.call(this, data);
        if (type === "readWorkflowDraft") kept.drafts += 1;
      };
    })()`);
  }

  /** The reads on their way, each by its type and its path. */
  asks(): Promise<string[]> {
    return this.app.evaluate(KEPT);
  }

  /** How many readings of the loaders the page has asked for since the first `keep`, those that went on to the daemon among them. */
  drafts(): Promise<number> {
    return this.app.evaluate("window.keptReads.drafts");
  }

  /** Waits until as many reads are on their way as `count`. */
  async wait(count: number): Promise<void> {
    await this.app.until(`window.keptReads.asks.length === ${String(count)}`, `${String(count)} reads on their way`);
  }

  /** Gives each read on its way the refusal `says`, and answers the reads the page asks for by the time it has drawn them. */
  async refuse(says: string): Promise<string[]> {
    await this.app.evaluate(`(() => { for (const { requestId } of window.keptReads.asks.splice(0)) window.keptReads.hear(JSON.stringify({ type: "error", requestId, message: ${JSON.stringify(says)} })); })()`);
    return this.drawn();
  }

  /** Hands the page the daemon's last list with `held` as what holds each work item, and answers the reads on their way once the page has drawn it. */
  async told(held: string | null): Promise<string[]> {
    await this.app.evaluate(`(() => { window.keptReads.held = ${JSON.stringify(held)}; window.keptReads.hear(window.keptReads.list); })()`);
    return this.drawn();
  }

  /** Sends the reads on their way to the daemon, keeps no more, and hands the page the daemon's last list as the daemon sent it. */
  async letGo(): Promise<void> {
    await this.app.evaluate(`(() => { const kept = window.keptReads; kept.keeping = false; kept.held = undefined; for (const { data } of kept.asks.splice(0)) kept.send.call(kept.socket, data); if (kept.list !== null) kept.hear(kept.list); })()`);
  }

  /** The reads on their way two frames on, by which the page has drawn what it heard. */
  private drawn(): Promise<string[]> {
    return this.app.evaluate(`new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(${KEPT}))))`);
  }
}
