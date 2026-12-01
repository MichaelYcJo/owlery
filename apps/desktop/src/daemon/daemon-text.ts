// The functions on text that several subjects of the daemon call: the cut of
// a text the daemon keeps, in a pane's state, a work item's record and a
// chain's verdicts among them, and the join of names in prose. They read no
// state of the daemon.

/** How much of a state's text the daemon keeps, of each text it writes into a work item's record, and of a lapsed inspection's sentence it sends. */
export const STATE_TEXT_CHARS = 2000;

/** The first `STATE_TEXT_CHARS` characters of a text, less a half of a character the cut would leave at its end. */
export function cutText<T extends string | null>(text: T): T | string {
  if (text === null || text.length <= STATE_TEXT_CHARS) return text;
  const last = text.charCodeAt(STATE_TEXT_CHARS - 1);
  // A character outside the basic plane is two of a string's, and the first of the two alone is no character.
  return text.slice(0, last >= 0xd800 && last <= 0xdbff ? STATE_TEXT_CHARS - 1 : STATE_TEXT_CHARS);
}

/** Names in prose: joined by commas, with "and", or the word given, before the last. */
export function joinedWithAnd(names: readonly string[], last = "and"): string {
  if (names.length < 2) return names.join("");
  return `${names.slice(0, -1).join(", ")} ${last} ${names[names.length - 1] ?? ""}`;
}
