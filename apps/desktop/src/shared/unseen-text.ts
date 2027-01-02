// What a person cannot see in a text, and how a text another person wrote on
// GitHub is shown (docs/architecture.md, *What each session loads*). A page
// draws some characters as nothing, and an agent reads each of them: a word
// spelled in the tag characters looks like no word to the person who hands
// the text over. So the daemon gives an agent `seenText` of such a text, and
// the window shows the person the same.
//
// The setup's text (`renderer/view/shown-command.ts`) takes the characters
// and the sign from here and keeps its own showing, which signs each
// character by itself. The Changes tab and the Files tab draw the same signs
// over a file's lines and its name (`renderer/unseen-signs.ts`), by the runs
// `unseenRuns` gives.
//
// Each character of this file that a person could not see is written as an
// escape.

/**
 * The characters a person cannot see, but for the line feed and the tab, as
 * the pattern of one: the controls, the marks of direction and of no width,
 * the characters no one gave a glyph, the line and the paragraph separator,
 * the ones a page draws as nothing by Unicode's word, and the blank Braille
 * cell. A space of any width is none.
 */
export const UNSEEN = "(?![\\n\\t])[\\p{C}\\p{Zl}\\p{Zp}\\p{Default_Ignorable_Code_Point}\\u2800]";

/** A pictograph with what may follow it: one variation selector, then a skin tone. A code point Unicode keeps for a later pictograph has no glyph, so it is none here. */
const PICTOGRAPH = "(?!\\p{C})\\p{Extended_Pictographic}[\\uFE0E\\uFE0F]?[\\u{1F3FB}-\\u{1F3FF}]?";

/** An emoji: a pictograph, or several with one joiner between each two. */
const EMOJI = `${PICTOGRAPH}(?:\\u200D${PICTOGRAPH})*`;

/** A keycap that holds its variation selector. */
const KEYCAP = "[0-9#*]\\uFE0F\\u20E3";

/** The flag of England, of Scotland or of Wales: the black flag, the tag characters of `gbeng`, `gbsct` or `gbwls`, and the tag that ends them. */
const FLAG = "\\u{1F3F4}\\u{E0067}\\u{E0062}(?:\\u{E0065}\\u{E006E}\\u{E0067}|\\u{E0073}\\u{E0063}\\u{E0074}|\\u{E0077}\\u{E006C}\\u{E0073})\\u{E007F}";

/** The scripts whose letters need no joiner, no non-joiner and no zero-width space beside them. A letter that belongs to no script of its own, as the micro sign, is one of theirs here. */
const NEEDS_NONE = ["Latin", "Greek", "Cyrillic", "Han", "Hiragana", "Katakana", "Hangul", "Common", "Inherited"].map((script) => `\\p{Script_Extensions=${script}}`).join("");

/** A letter of any other script with its marks, and one zero-width space, non-joiner or joiner alone after it: Persian, Hindi, Khmer and Thai are written with them. */
const JOINED = `(?![${NEEDS_NONE}])\\p{L}(?:(?!${UNSEEN})\\p{M})*[\\u200B-\\u200D](?!${UNSEEN})`;

/** The same one alone directly before a letter of such a script, after any character a person sees but a space: Persian writes an ending so after a Latin word, a digit, a guillemet or a code span, and Khmer and Thai part words so. An unseen character before it that no emoji keeps is of one run with it, which the second group of `SHOWN` takes whole. */
const JOINS = `(?<=\\S)[\\u200B-\\u200D](?=(?![${NEEDS_NONE}])\\p{L})`;

/** The parts of a text that keep their unseen characters, the first group, and each other run of unseen characters, the second. */
const SHOWN = new RegExp(`(${FLAG}|${EMOJI}|${KEYCAP}|${JOINED}|${JOINS})|((?:${UNSEEN})+)`, "gu");

/** The sign that stands in the place of a run of characters a person cannot see: its first one's code point, as `⟨U+202E⟩`, and where the run holds more, how many, as `⟨U+E0072 and 12 more⟩`. */
export function signOf(run: string): string {
  const characters = [...run];
  const code = (characters[0]?.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, "0");
  return `⟨U+${code}${characters.length > 1 ? ` and ${String(characters.length - 1)} more` : ""}⟩`;
}

/** The text with each line end written as a line feed. */
const lineFed = (text: string): string => text.replace(/\r\n?/gu, "\n");

/**
 * A text another person wrote as a person is shown it and an agent is given
 * it: each line end a line feed, and one sign (`signOf`) in the place of
 * each run of characters a person cannot see (`UNSEEN`), but for the ones an
 * emoji or a word is written with (`EMOJI`, `KEYCAP`, `FLAG`, `JOINED`,
 * `JOINS`).
 * Given its own result, it gives it back.
 */
export function seenText(text: string): string {
  return lineFed(text).replace(SHOWN, (run: string, kept: string | undefined) => kept ?? signOf(run));
}

/** An address with each character a person cannot see, but for a line's end, written as its percent-encoded bytes, which name the same page, where a sign would name another. */
export function seenAddress(address: string): string {
  return address.replace(new RegExp(`(?!\\r)${UNSEEN}`, "gu"), (character) => encodeURIComponent(character.replace(/\p{Cs}/u, "\uFFFD")));
}

/** What goes on with the character before it, in a part of a text that `SHOWN` tells: an unseen character, a mark, and a skin tone. */
const GOES_ON = new RegExp(`^(?:${UNSEEN}|\\p{M}|\\p{Emoji_Modifier})`, "u");
const IS_UNSEEN = new RegExp(`^${UNSEEN}`, "u");

/** Whether no part that `SHOWN` tells of the text goes over the place `at`, so the text before it and the text from it on are read apart as they are together. */
function partsAt(text: string, at: number): boolean {
  // A letter, a digit or a mark of ASCII starts a part at most, whatever stands before it.
  if (/[ -~]/u.test(text.charAt(at))) return true;
  // A place inside a pair of surrogates leaves half a character before it, which is unseen.
  const before = text.codePointAt(at - 2) ?? 0;
  return !IS_UNSEEN.test(at > 1 && before > 0xffff ? String.fromCodePoint(before) : text.charAt(at - 1)) && !GOES_ON.test(text.slice(at, at + 2));
}

/**
 * Each run of characters of a text that `seenText` writes a sign for and that
 * the part from `from` to `to` holds or touches, whole, by where it starts
 * and ends in the text, in their order, and each carriage return as a
 * character of its run. What stands far from the part is not read.
 */
export function unseenRuns(text: string, from = 0, to = text.length): { from: number; to: number }[] {
  // Each end goes out to a place that parts the text, in steps that double, so a long run is met in few.
  // The start goes out from the character before it, since a run can end there.
  let [start, end] = [Math.max(from - 1, 0), to];
  for (let step = 1; start > 0 && !partsAt(text, start); step *= 2) start = Math.max(start - step, 0);
  for (let step = 1; end < text.length && !partsAt(text, end); step *= 2) end = Math.min(end + step, text.length);
  return [...text.slice(start, end).matchAll(SHOWN)]
    .flatMap((found) => (found[2] === undefined ? [] : [{ from: start + found.index, to: start + found.index + found[2].length }]))
    .filter((run) => run.from <= to && run.to >= from);
}

/** A text cut inside a line, without what the cut left at its end that reads otherwise than it did whole: a sign whose rest fell past the cut, which would name another character, and unseen characters, as the joiner of an emoji whose next pictograph fell past it. */
export function cutClean(text: string): string {
  return text.replace(/⟨(?:U(?:\+[^⟩\n]{0,24})?)?$/u, "").replace(new RegExp(`(?:${UNSEEN})+$`, "u"), "");
}

/** Whether what is given of a text, `given`, holds a sign `seenText` wrote: the text loses a character to it, and a sign stands in what is given, which a cut may have left out. */
export function gainsSign(text: string, given: string = seenText(text)): boolean {
  return seenText(text) !== lineFed(text) && /⟨U\+[0-9A-F]{4,6}/u.test(given);
}

/** The sentence a record or a prompt that gains a sign says once, for the agent that reads it. */
export const SIGN_SAYS =
  "A sign such as `⟨U+200B⟩` stands in the place of a character of GitHub's text that a person cannot see, named by its code point, and one such as `⟨U+E0072 and 12 more⟩` in the place of a run of them, named by its first. Owlery wrote the signs, so copy none of them into code.";
