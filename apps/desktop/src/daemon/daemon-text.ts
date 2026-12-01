// The cut of a text the daemon keeps, which several subjects of the daemon
// read: a pane's state, a work item's record and a chain's verdicts among
// them. It reads no state of the daemon.

/** How much of a state's text the daemon keeps, of each text it writes into a work item's record, and of a lapsed inspection's sentence it sends. */
export const STATE_TEXT_CHARS = 2000;

/** The first `STATE_TEXT_CHARS` characters of a text, less a half of a character the cut would leave at its end. */
export function cutText<T extends string | null>(text: T): T | string {
  if (text === null || text.length <= STATE_TEXT_CHARS) return text;
  const last = text.charCodeAt(STATE_TEXT_CHARS - 1);
  // A character outside the basic plane is two of a string's, and the first of the two alone is no character.
  return text.slice(0, last >= 0xd800 && last <= 0xdbff ? STATE_TEXT_CHARS - 1 : STATE_TEXT_CHARS);
}
