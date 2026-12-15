// How a fixture line's text and keys are told to a person at a typed run's
// bar (#1228). A sentence swallows a full stop and a space, so a bar that
// wrote `글.` bare in an English sentence showed a person a sentence's own
// full stop where the line holds a key. Here each space and each full stop
// is named in words, and the terminal pane's run says the bytes its process
// received the same way. The editors' bars (`editor-korean.ts`) and the
// terminal pane's bar (`korean-pane.ts`) both read it. The cases stand in
// `korean-said.test.ts`.

/** What joins the parts of a said text and of said keys. */
const THEN = ", then ";

/** Whether `character` is a letter or a digit, which a person reads as typed. */
const NAMED = /^[\p{L}\p{N}]$/u;

/** The part that tells a space, and the part that tells a full stop. */
const SPACE = "a space";
const FULL_STOP = "a full stop";

/** What a character the text has no name for reads as: its code point. */
function unnamed(character: string): string {
  return `the character U+${(character.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, "0")}`;
}

/**
 * The text told by its parts, joined by `, then `: a run of letters and
 * digits stands as it is, each space reads `a space` and each full stop
 * `a full stop`. Any other character is a part of its own, which reads as its
 * code point: this is the form for bytes a pane's process received, which a
 * person may have typed with a wrong key.
 */
export function saidText(text: string): string {
  const parts: string[] = [];
  let run = "";
  for (const character of text) {
    if (NAMED.test(character)) {
      run += character;
      continue;
    }
    if (run !== "") parts.push(run);
    run = "";
    parts.push(character === " " ? SPACE : character === "." ? FULL_STOP : unnamed(character));
  }
  if (run !== "") parts.push(run);
  return parts.join(THEN);
}

/** The keys told by their parts, joined by `, then `: each `Space` reads `Space` and each `.` reads `the . key`, and a run of other keys stands as the fixture writes it. */
function saidKeys(keys: string): string {
  const parts: string[] = [];
  let run: string[] = [];
  const close = (): void => {
    if (run.length > 0) parts.push(run.join(" "));
    run = [];
  };
  for (const key of keys.split(" ")) {
    if (key === "Space" || key === ".") {
      close();
      parts.push(key === "." ? "the . key" : key);
    } else if (key !== "") {
      run.push(key);
    }
  }
  close();
  return parts.join(THEN);
}

/**
 * A fixture line told to a person: `<said text> (keys: <said keys>)`. It
 * throws where the line cannot be told, an error that names its text: where
 * the text holds a character that is neither a letter, a digit, a space nor
 * a full stop, a person could not be told which key to press, and where its
 * spaces and full stops do not stand in the order of its keys' `Space` and
 * `.` tokens, one of the two tells a person the wrong key.
 */
export function saidLine(line: { text: string; keys: string }): string {
  const other = [...line.text].find((character) => character !== " " && character !== "." && !NAMED.test(character));
  if (other !== undefined) throw new Error(`The fixture's line "${line.text}" holds ${unnamed(other)}, which the typed runs' bars have no words for. Name it in korean-said.ts and its cases before adding the line.`);
  const inText = [...line.text].filter((character) => character === " " || character === ".");
  const inKeys = line.keys.split(" ").flatMap((key) => (key === "Space" ? [" "] : key === "." ? ["."] : []));
  if (inText.join("") !== inKeys.join("")) throw new Error(`The fixture's line "${line.text}" holds spaces and full stops in another order than its keys "${line.keys}" hold their Space and . keys.`);
  return `${saidText(line.text)} (keys: ${saidKeys(line.keys)})`;
}
