// The daemon's answers kept back in the built app's page, for a case that
// hands one over while a press is held: `LATE` patches the page's socket, and
// `lateAnswers` gives a case the acts on what it keeps. What is handed over
// is the text the daemon sent, taken by the window where any message of the
// daemon's is.
import type { BuiltApp } from "./built-app";

/** The page's expression that notes the socket to the daemon, keeps back the kinds of answer named in `window.__late.keep`, and notes what the page sends, the last lists the daemon sent, the sessions and the work items of the last ones the page took, the requests the page took an answer to and each error its code threw. */
export const LATE = `(() => {
  window.__late = { keep: [], kept: [], sent: [], swallow: [], sessions: [], items: [], answered: new Set(), lists: null, errors: [] };
  // An answer drawn into a state it no longer fits throws in the page, where no part of the window says it. A notice of the engine's own watch of sizes is no error of the page's code.
  window.addEventListener("error", (event) => { if (!event.message.startsWith("ResizeObserver")) window.__late.errors.push(event.message); });
  const send = WebSocket.prototype.send;
  WebSocket.prototype.send = function (data) {
    window.__late.socket = this;
    const message = JSON.parse(data);
    window.__late.sent.push(message);
    if (!window.__late.swallow.includes(message.type)) send.call(this, data);
  };
  const read = Object.getOwnPropertyDescriptor(MessageEvent.prototype, "data");
  Object.defineProperty(MessageEvent.prototype, "data", { configurable: true, get() {
    const text = read.get.call(this);
    if (typeof text !== "string" || !(this.target instanceof WebSocket)) return text;
    const message = JSON.parse(text);
    if (this.isTrusted && window.__late.keep.includes(message.type)) {
      window.__late.kept.push(text);
      if (message.type === "inbox") window.__late.lists = text;
      return '{"type":"kept"}';
    }
    if (message.requestId !== undefined) window.__late.answered.add(message.requestId);
    if (message.type === "inbox") {
      window.__late.sessions = message.sessions.map((each) => each.id);
      window.__late.items = message.workItems.map((each) => each.id);
      if (this.isTrusted) window.__late.lists = text;
    }
    return text;
  } });
  window.__late.hand = (text) => window.__late.socket.dispatchEvent(new MessageEvent("message", { data: text }));
  window.__late.take = (type) => { const at = window.__late.kept.findIndex((text) => JSON.parse(text).type === type); return window.__late.kept.splice(at, 1)[0]; };
})()`;

/** The acts of a case on the answers `LATE` keeps back in the page of `app`. */
export function lateAnswers(app: () => BuiltApp) {
  const value = <T>(expression: string): Promise<T> => app().evaluate<T>(expression);
  /** Where the kept answer to the last request of the type stands among the kept ones, and -1 where none does. */
  const answerTo = (type: string): string => `window.__late.kept.findIndex((text) => JSON.parse(text).requestId === window.__late.sent.findLast((message) => message.type === ${JSON.stringify(type)})?.requestId)`;
  return {
    /** Keeps back each answer of the kinds named from now on, and lets no other go that was kept. */
    keep: (...kinds: string[]): Promise<unknown> => value(`Object.assign(window.__late, { keep: ${JSON.stringify(kinds)}, kept: [] })`),
    keptBack: (count: number): Promise<void> => app().until(`window.__late.kept.length === ${String(count)}`, `${String(count)} answers kept back`),
    /** Hands the page the first kept answer of each kind, in that order. */
    hand: (...kinds: string[]): Promise<unknown> => value(kinds.map((kind) => `window.__late.hand(window.__late.take(${JSON.stringify(kind)}))`).join("; ")),
    /** Hands the page a refusal of the request whose answer of `kind` was kept back. */
    refuse: (kind: string, message: string): Promise<unknown> =>
      value(`window.__late.hand(JSON.stringify({ type: "error", requestId: JSON.parse(window.__late.take(${JSON.stringify(kind)})).requestId, message: ${JSON.stringify(message)} }))`),
    /** Waits until the daemon's answer to the last request of the type the page sent is kept back, and gives the answer's kind. */
    answerKept: async (type: string): Promise<string> => {
      await app().until(`${answerTo(type)} >= 0`, `the daemon's answer to ${type}, kept back`);
      return value<string>(`JSON.parse(window.__late.kept[${answerTo(type)}]).type`);
    },
    /** Hands the page the kept answer to the last request of the type it sent, right after the page ran `first`, with no task between the two. */
    handAnswerTo: (type: string, first = ""): Promise<unknown> => value(`${first}; window.__late.hand(window.__late.kept.splice(${answerTo(type)}, 1)[0])`),
    /** The requests of a type the page sent since the count was last begun. */
    sent: <T = Record<string, unknown>>(type: string): Promise<T[]> => value(`window.__late.sent.filter((message) => message.type === ${JSON.stringify(type)})`),
    countAnew: (): Promise<unknown> => value(`window.__late.sent = []`),
    /** Waits until the page took an answer to each request of the type it sent since the count was last begun. */
    quiet: (type: string): Promise<void> => app().until(`window.__late.sent.every((message) => message.type !== ${JSON.stringify(type)} || window.__late.answered.has(message.requestId))`, `every ${type} answered`),
    /** Keeps back no answer from now on, and hands the page each that was kept. */
    letGo: (): Promise<unknown> => value(`(() => { window.__late.keep = []; while (window.__late.kept.length > 0) window.__late.hand(window.__late.kept.shift()); })()`),
  };
}
