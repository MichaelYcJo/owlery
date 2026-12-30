// What reached the built app's page since the harness of the terminal pane's
// files took the pointer off every link (./terminal-pane.ts, `pointAway`), and
// the clause that a missed read of a link, of its card or of the opener ends
// with. Such a miss said that the card did not come and not why, and what can
// take a link or a card from a resting pointer each leaves another mark in
// the page (issue #1681): a move, the pointer leaving, a press of a key or of
// the mouse, a change of a size, the page hidden, or output. The notes stand
// in the page and note each of them as it arrives there, and no code of the
// app knows of them. They do not hold what the main process answered for a
// row's paths, since the page cannot put a note in its bridge to that process.
// A page that loads again loses them, and the next time the
// harness takes the pointer off the links it puts them into the page that
// stands. The cases stand in `apps/desktop/test/pointer-notes.test.ts` and
// `apps/desktop/test/pane-links.test.ts`.
import type { Point } from "./built-app-presses";

/** What the notes read of the started app: its page, and each point its harness sent a mouse event to. */
interface Noted {
  evaluate<T>(expression: string): Promise<T>;
  readonly pointerSent: readonly Point[];
}

/** One entry of the notes: when it reached the page, in milliseconds since the notes began, and what it was. One that came again and again with no other between is one entry, with how often it came and when last. */
interface Note {
  at: number;
  last: number;
  times: number;
  says: string;
  /** The place of a move of the pointer, and whether the page's own code made it, as a case does that sends moves within one task. */
  move: (Point & { inPage: boolean }) | null;
}

/** The notes of a page: whether the pointer was still on its way off the links as they began, how many points the harness had sent by then, and how long they stand. */
interface Notes {
  leaving: boolean;
  sent: number;
  elapsed: number;
  list: Note[];
}

/** The window's global that holds the notes. */
const NOTES = "window.__pointerNotes";

/** The page's script that has it keep notes, once in each page. Its listeners take an event in the capture phase, and it notes a pane's output as the page reads the daemon's message. */
const KEEP = `(() => {
  if (${NOTES} !== undefined) return;
  const notes = (${NOTES} = { began: performance.now(), leaving: true, sent: 0, list: [] });
  const note = (says, move = null) => {
    const at = performance.now() - notes.began;
    const last = notes.list.at(-1);
    if (move === null && last?.says === says) {
      last.times += 1;
      last.last = at;
    } else notes.list.push({ at, last: at, times: 1, says, move });
  };
  window.addEventListener("mousemove", (event) => note("a move of the pointer", { x: event.clientX, y: event.clientY, inPage: !event.isTrusted }), true);
  window.addEventListener("mouseout", (event) => { if (event.relatedTarget === null) note("the pointer left the page"); }, true);
  window.addEventListener("keydown", (event) => note("a press of the key " + event.key), true);
  window.addEventListener("mousedown", () => note("a press of the mouse"), true);
  document.addEventListener("visibilitychange", () => note("the page became " + document.visibilityState), true);
  let size = innerWidth + " by " + innerHeight;
  window.addEventListener("resize", () => {
    const now = innerWidth + " by " + innerHeight;
    if (now !== size) note("the window's size changed from " + size + " to " + now);
    size = now;
  }, true);
  const strip = document.getElementById("strip-size");
  let cells = strip.textContent;
  new MutationObserver(() => {
    const now = strip.textContent;
    if (now !== cells) note("the pane's size changed from " + (cells || "none") + " to " + (now || "none"));
    cells = now;
  }).observe(strip, { childList: true, characterData: true, subtree: true });
  // Each change of an attribute, one that another undid in the same task among them: a record holds the value before it, and the next record of its element the value after it.
  const watch = (element, attribute, holds, came, went) =>
    new MutationObserver((records) => {
      records.forEach((record, index) => {
        const next = records.slice(index + 1).find((later) => later.target === record.target);
        const is = holds(next === undefined ? record.target.getAttribute(attribute) : next.oldValue);
        if (is !== holds(record.oldValue)) note(is ? came : went);
      });
    }).observe(element, { attributes: true, attributeFilter: [attribute], attributeOldValue: true, subtree: true });
  watch(document.getElementById("stage"), "class", (value) => (value ?? "").split(" ").includes("xterm-cursor-pointer"), "a link came under the pointer", "the link under the pointer went");
  watch(document.getElementById("link-card"), "hidden", (value) => value === null, "the card showed", "the card went");
  const data = Object.getOwnPropertyDescriptor(MessageEvent.prototype, "data");
  Object.defineProperty(MessageEvent.prototype, "data", {
    ...data,
    get() {
      const read = data.get.call(this);
      if (this.target instanceof WebSocket) {
        const message = JSON.parse(String(read));
        const inFront = document.querySelector("#tabs .tab.active .label")?.dataset.keyboard === "pane " + message.id;
        if (inFront && message.type === "output") note("output for the pane in front");
        if (inFront && message.type === "replay") note("a replay for the pane in front");
      }
      return read;
    },
  });
})()`;

/** Has the page begin its notes anew, as the harness begins to take the pointer off every link where `leaving`, and otherwise once it is off. The harness waits for the page's answer to each move, so the moves it sent before have reached the page, and one that comes later to the place the pointer rests at is not the harness's. */
export async function beginNotes(app: Noted, leaving: boolean): Promise<void> {
  const begun = { leaving, sent: app.pointerSent.length, list: [] };
  await app.evaluate(`(${KEEP}, void Object.assign(${NOTES}, ${JSON.stringify(begun)}, { began: performance.now() }))`);
}

/** One entry in words, with its time. A mouse event's place is in whole pixels, so a move is the harness's where it stands less than one from a point the harness sent. */
function entrySays({ at, last, times, says, move }: Note, sent: readonly Point[]): string {
  const own = move !== null && !move.inPage && sent.some((point) => Math.abs(point.x - move.x) < 1 && Math.abs(point.y - move.y) < 1);
  const place = move === null ? "" : ` to ${Math.round(move.x)}, ${Math.round(move.y)}, which ${move.inPage ? "the case made in the page" : own ? "the harness sent" : "the harness did not send"}`;
  return `at ${Math.round(at)} ms ${says}${place}${times === 1 ? "" : `, ${times} times until ${Math.round(last)} ms`}`;
}

/**
 * What the message of a missed link, card or opened address ends with: what
 * the page saw since the harness took the pointer off every link, in the
 * order it came, and that nothing else reached the page where that is the
 * harness's own moves alone. It says so where the page that stands holds no
 * notes, and nothing where the page cannot be read, so the failure it is
 * added to stays the one that is read.
 */
export async function notesClause(app: Noted): Promise<string> {
  let notes: Notes | null;
  try {
    notes = await app.evaluate<Notes | null>(`(${NOTES} === undefined ? null : { ...${NOTES}, elapsed: performance.now() - ${NOTES}.began })`);
  } catch {
    return "";
  }
  if (notes === null) return "; the page holds no notes of what reached it, since the harness took the pointer off no link after that page loaded";
  const sent = app.pointerSent.slice(notes.sent);
  const entries = notes.list.map((note) => entrySays(note, sent));
  const others = entries.some((entry) => !entry.endsWith("which the harness sent"));
  return `; in the ${Math.round(notes.elapsed)} ms since the harness ${notes.leaving ? "began to take" : "took"} the pointer off every link, the page saw ${[...(entries.length === 0 ? ["no move of the pointer"] : entries), ...(others ? [] : ["nothing else reached the page"])].join("; ")}`;
}

/** The note of a link that went from under the pointer, as a pattern. */
const LINK_WENT = "the link under the pointer went";

/**
 * The pattern of a move of the pointer off a link, `move`, and of the link's
 * going, the two in either order. Where the pointer stays in the terminal, the
 * terminal reads the move and then takes the link away. Where the move takes
 * the pointer off the terminal, the browser tells the page of the leaving
 * first, and the link goes before the move is told. A case that names the move
 * holds that both came, and nothing of which came first (issue #2093).
 */
export function moveOffLink(move: string): string {
  return `(?:${move}; at \\d+ ms ${LINK_WENT}|${LINK_WENT}; at \\d+ ms ${move})`;
}

/** Runs a read or an assertion of the page, and where it fails has its message end with `notesClause`. */
export async function withNotes<T>(app: Noted, read: () => Promise<T>): Promise<T> {
  try {
    return await read();
  } catch (error) {
    if (error instanceof Error) error.message += await notesClause(app);
    throw error;
  }
}
