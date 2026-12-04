// The inputs of a repository's list of accepted inspectors, `Accepted
// inspectors` of `agentory/config.json`, with the answer each reader of the
// list gives: the pull request check's (`pr-check/lib/config.py#accepted_inspectors`)
// and the daemon's. The cases of both readers read these same inputs, so the
// app and the check judge one list alike (acceptance row 14 of #352).

/** Which case of a list that does not read an input is, as acceptance row 6 of #352 lists them. */
export type ListUnread = "parse" | "object" | "twice" | "array" | "member" | "name";

/** One input: the text of `config.json`, null where the base holds none, and what a reader gives for it. */
export interface ListInput {
  /** What the input is, as a case names it. */
  is: string;
  text: string | null;
  /** The names the list accepts, in its order, each once; null where no list stands or the list does not read. */
  names: string[] | null;
  /** The case of a list that does not read, null where it reads or none stands. */
  unread: ListUnread | null;
}

const KEY = "Accepted inspectors";
const LANGUAGES = { "Commit and pull request language": "English", "Record language": "English" };

/** A `config.json` of the records root that holds the members given, written as `JSON.stringify` writes them. */
export const configWith = (members: Record<string, unknown> = {}): string => `${JSON.stringify({ ...LANGUAGES, "Broad gate": "true", ...members }, null, 2)}\n`;

/** Each input of acceptance rows 1, 2 and 6 of #352, with the empty array and a name written twice. */
export const LIST_INPUTS: ListInput[] = [
  { is: "no config.json", text: null, names: null, unread: null },
  { is: "no key", text: configWith(), names: null, unread: null },
  { is: "the Owl Chain alone", text: configWith({ [KEY]: ["owl-chain"] }), names: ["owl-chain"], unread: null },
  { is: "two names, one written twice", text: configWith({ [KEY]: ["m", "owl-chain", "m"] }), names: ["m", "owl-chain"], unread: null },
  { is: "an empty array", text: configWith({ [KEY]: [] }), names: [], unread: null },
  { is: "a byte order mark before the object", text: `﻿${configWith({ [KEY]: ["strict-1"] })}`, names: ["strict-1"], unread: null },
  { is: "a file that does not parse", text: `{ "${KEY}": ["m"], }\n`, names: null, unread: "parse" },
  { is: "an array at the top", text: `[{ "${KEY}": ["m"] }]\n`, names: null, unread: "object" },
  { is: "the key written twice", text: `{ "${KEY}": ["m"], "${KEY}": ["m"] }\n`, names: null, unread: "twice" },
  { is: "a string for the array", text: configWith({ [KEY]: "m" }), names: null, unread: "array" },
  { is: "an object for the array", text: configWith({ [KEY]: { m: true } }), names: null, unread: "array" },
  { is: "a number among the members", text: configWith({ [KEY]: ["m", 1] }), names: null, unread: "member" },
  { is: "an array among the members", text: configWith({ [KEY]: [["m"]] }), names: null, unread: "member" },
  { is: "a name with a capital", text: configWith({ [KEY]: ["Owl-chain"] }), names: null, unread: "name" },
  { is: "a name that ends in a hyphen", text: configWith({ [KEY]: ["m-"] }), names: null, unread: "name" },
  { is: "a name with a space", text: configWith({ [KEY]: ["owl chain"] }), names: null, unread: "name" },
  { is: "an empty name", text: configWith({ [KEY]: [""] }), names: null, unread: "name" },
];
