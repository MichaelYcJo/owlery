// The inputs of the check a repository names, `Test runner` of
// `agentory/config.json`, with the answer a reader of the key gives. Every
// reader's cases read these same inputs, so the app and the pull request
// check take one value alike (acceptance rows 1 to 3 of #1795, H1).
import { configWith } from "./accepted-inspectors-cases";

/** Which case of a value that does not read an input is: no JSON, no object, the key written twice, a value that is no string, an empty string, a line break, a blank at an end, Owlery's own check. */
export type RunnerUnread = "parse" | "object" | "twice" | "value" | "empty" | "lines" | "blank" | "inspection";

/** One input: the text of `config.json`, null where the base holds none, and what a reader gives for it. */
export interface RunnerInput {
  /** What the input is, as a case names it. */
  is: string;
  text: string | null;
  /** The check the value names, byte for byte; null where the local run is taken, by `local`, by no key or by a value that does not read. */
  name: string | null;
  /** The case of a value that does not read, null where it reads. */
  unread: RunnerUnread | null;
}

const KEY = "Test runner";

/** An input whose config holds the value given under the key. */
const holding = (is: string, value: unknown, name: string | null, unread: RunnerUnread | null): RunnerInput => ({ is, text: configWith({ [KEY]: value }), name, unread });

/** Each input of acceptance rows 1 to 3 of #1795, with each spelling Python's `json` and `JSON.parse` read apart, and each blank and line break Python's `str.strip` and JavaScript's `trim` take apart. */
export const RUNNER_INPUTS: RunnerInput[] = [
  { is: "no config.json", text: null, name: null, unread: null },
  { is: "no key", text: configWith(), name: null, unread: null },
  { is: "the key inside another key's object alone", text: `{ "Other": { "${KEY}": "test" } }\n`, name: null, unread: null },
  holding("local", "local", null, null),
  holding("a name", "test", "test", null),
  holding("a name with a blank, a slash and brackets inside", "ci / unit (ubuntu, 22)", "ci / unit (ubuntu, 22)", null),
  holding("a name in Hangul", "전체 테스트", "전체 테스트", null),
  holding("local with a capital, a check's name", "Local", "Local", null),
  holding("a name that opens with inspection", "inspection suite", "inspection suite", null),
  { is: "a byte order mark before the object", text: `\ufeff${configWith({ [KEY]: "test" })}`, name: "test", unread: null },
  { is: "a lone surrogate", text: `{ "${KEY}": "\\ud800" }\n`, name: "\ud800", unread: null },
  { is: "a name written with an escape", text: `{ "${KEY}": "t\\u0065st" }\n`, name: "test", unread: null },
  { is: "an integer of 5000 digits beside the key", text: `{ "${KEY}": "test", "Pad": ${"1".repeat(5000)} }\n`, name: "test", unread: null },
  { is: "a file that does not parse", text: `{ "${KEY}": "test", }\n`, name: null, unread: "parse" },
  { is: "an empty file", text: "", name: null, unread: "parse" },
  { is: "NaN beside the key", text: `{ "${KEY}": "test", "Pad": NaN }\n`, name: null, unread: "parse" },
  { is: "Infinity beside the key", text: `{ "${KEY}": "test", "Pad": Infinity }\n`, name: null, unread: "parse" },
  { is: "an array at the top", text: `[{ "${KEY}": "test" }]\n`, name: null, unread: "object" },
  { is: "a string at the top", text: `"test"\n`, name: null, unread: "object" },
  { is: "the key written twice", text: `{ "${KEY}": "local", "${KEY}": "test" }\n`, name: null, unread: "twice" },
  holding("null", null, null, "value"),
  holding("false", false, null, "value"),
  holding("a number", 1, null, "value"),
  holding("an array of a name", ["test"], null, "value"),
  holding("an object", { name: "test" }, null, "value"),
  holding("an empty string", "", null, "empty"),
  ...["\n", "\v", "\f", "\r", "\u001c", "\u001d", "\u001e", "\u0085", "\u2028", "\u2029"].map((end) => holding(`a name with ${JSON.stringify(end)} inside`, `unit${end}test`, null, "lines")),
  holding("a name that ends in a line break", "test\n", null, "lines"),
  ...["\t", "\u001f", " ", "\u00a0", "\u1680", ...Array.from({ length: 11 }, (_, at) => String.fromCharCode(0x2000 + at)), "\u202f", "\u205f", "\u3000", "\ufeff"].flatMap((blank) => [holding(`a name after ${JSON.stringify(blank)}`, `${blank}test`, null, "blank"), holding(`a name before ${JSON.stringify(blank)}`, `test${blank}`, null, "blank")]),
  holding("a blank alone", " ", null, "blank"),
  // Characters beside the two classes, which no reader takes for a blank or a line break.
  ...["\u001b", "\u180e", "\u200b", "\u2060"].map((beside) => holding(`a name between two of ${JSON.stringify(beside)}`, `${beside}test${beside}`, `${beside}test${beside}`, null)),
  holding("local with a blank at its end", "local ", null, "blank"),
  holding("Owlery's own check", "inspection", null, "inspection"),
];
