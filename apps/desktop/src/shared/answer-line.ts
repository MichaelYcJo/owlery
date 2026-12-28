// The line an answer a person typed into the dialog of a settle's row becomes
// in the record it is written in (issue #2023), where each text is one line of
// a block. The window asks it whether the fields hold an answer to send, and
// the daemon writes what it gives, so a press the window offers is one the
// daemon takes for its words.

/** The answer as one line of a record, or null where the words hold none: each run of line breaks and other control characters but a tab is one space, a half of a character is the character that stands for one, as UTF-8 writes it, and the white space at the two ends is taken off. Every other character stands as it was typed. */
export function answerLine(words: string): string | null {
  const line = words
    .replace(/(?:(?!\t)[\p{Cc}\u2028\u2029])+/gu, " ")
    .replace(/\p{Cs}/gu, "\ufffd")
    .trim();
  return line === "" ? null : line;
}
