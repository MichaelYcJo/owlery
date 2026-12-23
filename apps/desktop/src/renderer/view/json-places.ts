// Where a key of a JSON text stands: the line of the draft of a workflow file
// or an inspector module file that ../workflow-edit marks for the key the
// loaders' refusal names (`lineOfKey`), and the span of a value that a choice
// of its menus writes over (`valueSpan`). The loaders name a key by its names and its list
// positions joined by dots, and a name can hold a dot of its own, so a key is
// followed in the text name by name from its top, and never cut at its dots.
// It reads where each name and each value starts, which `JSON.parse` does not
// give, and judges no form: the loaders have parsed the text whose key they
// name. Like every module of this folder, it draws nothing.

/** Where the text's one value starts, past a byte order mark, which the loaders read past too. */
function topOf(text: string): number {
  return pastBlank(text, text.startsWith("\uFEFF") ? 1 : 0);
}

/** The end of a string that opens at `at` in `text`, past its closing quote. */
function stringEnd(text: string, at: number): number {
  let end = at + 1;
  while (end < text.length && text[end] !== '"') end += text[end] === "\\" ? 2 : 1;
  return end + 1;
}

/** The first place from `at` that holds no white space of JSON. */
function pastBlank(text: string, at: number): number {
  let place = at;
  while (place < text.length && " \t\n\r".includes(text[place]!)) place += 1;
  return place;
}

/** The end of the value that starts at `at`: a string's, an object's or a list's with everything inside, or a number's or a word's. It walks the depth and calls itself for none, so a value nested as deep as a text allows is passed. */
function valueEnd(text: string, at: number): number {
  let place = at;
  let depth = 0;
  while (place < text.length) {
    const each = text[place]!;
    if (each === '"') {
      place = stringEnd(text, place);
      if (depth === 0) return place;
      continue;
    }
    if (each === "{" || each === "[") depth += 1;
    else if (each === "}" || each === "]") {
      depth -= 1;
      if (depth < 0) return place;
      if (depth === 0) return place + 1;
    } else if (depth === 0 && (each === "," || " \t\n\r".includes(each))) return place;
    place += 1;
  }
  return place;
}

/** One thing an object or a list holds: its name, null in a list, where it starts, at its name or at an item's value, and where its value starts. */
interface Held {
  name: string | null;
  at: number;
  value: number;
}

/** What the object or the list that opens at `at` holds, in the text's order; none for any other value. */
function heldBy(text: string, at: number): Held[] {
  const named = text[at] === "{";
  const held: Held[] = [];
  if (!named && text[at] !== "[") return held;
  let place = pastBlank(text, at + 1);
  while (place < text.length && text[place] !== "}" && text[place] !== "]") {
    let name: string | null = null;
    let value = place;
    if (named) {
      const end = stringEnd(text, place);
      name = JSON.parse(text.slice(place, end)) as string;
      // Past the colon between a name and its value.
      value = pastBlank(text, pastBlank(text, end) + 1);
    }
    held.push({ name, at: place, value });
    place = pastBlank(text, valueEnd(text, value));
    if (text[place] === ",") place = pastBlank(text, place + 1);
  }
  return held;
}

/** Whether `name` is what `key` opens with, whole or before a dot. */
function opensWith(key: string, name: string): boolean {
  return key === name || key.startsWith(`${name}.`);
}

/** What of `value`'s object or list the rest of a key names next: of an object the longest name the key opens with, the last of two of one name, as `JSON.parse` keeps the last, and of a list the item at the position. Null where none is held. */
function namedNext(text: string, value: number, key: string): { held: Held; name: string } | null {
  const held = heldBy(text, value);
  if (text[value] === "[") {
    const name = key.split(".", 1)[0]!;
    const item = /^(?:0|[1-9]\d*)$/u.test(name) ? held[Number(name)] : undefined;
    return item === undefined ? null : { held: item, name };
  }
  let found: { held: Held; name: string } | null = null;
  for (const each of held) if (each.name !== null && opensWith(key, each.name) && (found === null || each.name.length >= found.name.length)) found = { held: each, name: each.name };
  return found;
}

/**
 * The line, from 1, that `key` stands on in the JSON text `text`, or the line
 * of the nearest key above it that the text holds; null for the text's top
 * and for a key none of whose names the text holds. The text is one the
 * loaders parsed, since a refusal of a text that is no JSON names no key.
 */
export function lineOfKey(text: string, key: string): number | null {
  let place: number | null = null;
  try {
    let value = topOf(text);
    let rest: string | null = key === "" ? null : key;
    while (rest !== null) {
      const next = namedNext(text, value, rest);
      if (next === null) break;
      place = next.held.at;
      value = next.held.value;
      rest = rest === next.name ? null : rest.slice(next.name.length + 1);
    }
  } catch {
    // A name the text does not close as a string: no JSON.
    return null;
  }
  return place === null ? null : text.slice(0, place).split("\n").length;
}

/**
 * Where the value stands that `names` names in the JSON text `text`, each name
 * whole and under the one before it from the text's top: from its first
 * character to past its last, its quotes among them. Null where the text
 * holds no JSON, or an object of the way holds no such name. Of two of one
 * name it is the last's, the one `JSON.parse` keeps.
 */
export function valueSpan(text: string, names: readonly string[]): { from: number; to: number } | null {
  let from = topOf(text);
  try {
    JSON.parse(text.slice(from));
  } catch {
    return null;
  }
  for (const name of names) {
    const next = heldBy(text, from).findLast((each) => each.name === name);
    if (next === undefined) return null;
    from = next.value;
  }
  return { from, to: valueEnd(text, from) };
}
