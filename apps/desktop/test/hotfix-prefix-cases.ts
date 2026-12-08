// The inputs of a repository's hotfix prefix, `Hotfix prefix` of
// `agentory/config.json`, with the answer each reader of the key gives: the
// pull request check's (`pr-check/lib/config.py#hotfix_prefix`) and the
// daemon's (`src/daemon/hotfix-prefix.ts#hotfixPrefix`). The cases of both
// readers read these same inputs, so the app and the check take one branch
// for a hotfix branch alike (acceptance rows 5 and 13 of #64, H1).
import { symlinkSync } from "node:fs";
import { join } from "node:path";
import { configWith } from "./accepted-inspectors-cases";
import { write } from "./chain-work-item";
import { git } from "./repositories";

/** Which case of a value that does not read an input is: no JSON, no object, the key written twice, an empty string, a value that is neither a string nor null. */
export type PrefixUnread = "parse" | "object" | "twice" | "empty" | "value";

/** One input: the text of `config.json`, null where the base holds none, and what a reader gives for it. */
export interface PrefixInput {
  /** What the input is, as a case names it. */
  is: string;
  text: string | null;
  /** The prefix a branch's name starts with to be a hotfix branch; null where none stands, by `null` or by a value that does not read. */
  prefix: string | null;
  /** The case of a value that does not read, null where it reads. */
  unread: PrefixUnread | null;
}

const KEY = "Hotfix prefix";

/** Each input of acceptance row 5 of #64, with each spelling Python's `json` and `JSON.parse` read apart: a constant JSON does not hold, and an integer of more digits than Python turns into a number. A lone surrogate, which both parsers read into a string, stands with them. */
export const PREFIX_INPUTS: PrefixInput[] = [
  { is: "no config.json", text: null, prefix: "hotfix/", unread: null },
  { is: "no key", text: configWith(), prefix: "hotfix/", unread: null },
  { is: "the key inside another key's object alone", text: `{ "Other": { "${KEY}": "x/" } }\n`, prefix: "hotfix/", unread: null },
  { is: "urgent/", text: configWith({ [KEY]: "urgent/" }), prefix: "urgent/", unread: null },
  { is: "hotfix/ written out", text: configWith({ [KEY]: "hotfix/" }), prefix: "hotfix/", unread: null },
  { is: "a prefix with no slash", text: configWith({ [KEY]: "fix-" }), prefix: "fix-", unread: null },
  { is: "null", text: configWith({ [KEY]: null }), prefix: null, unread: null },
  { is: "a byte order mark before the object", text: `﻿${configWith({ [KEY]: "rel/" })}`, prefix: "rel/", unread: null },
  { is: "a lone surrogate", text: `{ "${KEY}": "\\ud800" }\n`, prefix: "\ud800", unread: null },
  { is: "a file that does not parse", text: `{ "${KEY}": "hotfix/", }\n`, prefix: null, unread: "parse" },
  { is: "NaN beside the key", text: `{ "${KEY}": "hotfix/", "Pad": NaN }\n`, prefix: null, unread: "parse" },
  { is: "Infinity beside the key", text: `{ "${KEY}": "hotfix/", "Pad": Infinity }\n`, prefix: null, unread: "parse" },
  { is: "-Infinity beside the key", text: `{ "${KEY}": "hotfix/", "Pad": -Infinity }\n`, prefix: null, unread: "parse" },
  { is: "an integer of 5000 digits beside the key", text: `{ "${KEY}": "hotfix/", "Pad": ${"1".repeat(5000)} }\n`, prefix: "hotfix/", unread: null },
  { is: "an array at the top", text: `[{ "${KEY}": "hotfix/" }]\n`, prefix: null, unread: "object" },
  { is: "a string at the top", text: `"hotfix/"\n`, prefix: null, unread: "object" },
  { is: "the key written twice", text: `{ "${KEY}": "hotfix/", "${KEY}": "urgent/" }\n`, prefix: null, unread: "twice" },
  { is: "an empty string", text: configWith({ [KEY]: "" }), prefix: null, unread: "empty" },
  { is: "a number", text: configWith({ [KEY]: 1 }), prefix: null, unread: "value" },
  { is: "an integer of 5000 digits", text: `{ "${KEY}": ${"1".repeat(5000)} }\n`, prefix: null, unread: "value" },
  { is: "false", text: configWith({ [KEY]: false }), prefix: null, unread: "value" },
  { is: "an array of a prefix", text: configWith({ [KEY]: ["hotfix/"] }), prefix: null, unread: "value" },
  { is: "an object", text: configWith({ [KEY]: { prefix: "hotfix/" } }), prefix: null, unread: "value" },
  { is: "an empty object", text: configWith({ [KEY]: {} }), prefix: null, unread: "value" },
];

/** An object a base's commit holds at `agentory/config.json` that is no file of text, as the case places it in a repository's working tree before the commit, and what a reader gives for it there. */
export interface PrefixObject {
  /** What the object is, as a case names it. */
  is: string;
  /** Places the object in the working tree of the repository at `repo` and stages it. */
  place: (repo: string) => void;
  prefix: string | null;
  unread: PrefixUnread | null;
}

/**
 * Each kind of object git holds at a path, beside the file of text
 * `PREFIX_INPUTS` gives: none, a folder, a link and a submodule's commit,
 * which is all a tree's entry can be. The check reads the path with
 * `git show <baseline>:<path>`, which prints a folder's listing and a
 * link's target as text that is no JSON, and gives nothing for a commit its
 * repository does not hold, as for a path the commit lacks; the daemon reads
 * the object `git cat-file --batch` gives, so both read the folder and the
 * link as a `config.json` that does not parse, and the missing commit as no
 * file (finding 5 of round 1 of #64).
 */
export const PREFIX_OBJECTS: PrefixObject[] = [
  { is: "no object at the path", place: () => {}, prefix: "hotfix/", unread: null },
  {
    is: "a folder at the path",
    place: (repo) => {
      write(repo, "agentory/config.json/inner.json", configWith({ [KEY]: "urgent/" }));
      git(repo, "add", "agentory");
    },
    prefix: null,
    unread: "parse",
  },
  {
    is: "a link at the path to a file that names a prefix",
    place: (repo) => {
      write(repo, "agentory/other.json", configWith({ [KEY]: "urgent/" }));
      symlinkSync("other.json", join(repo, "agentory", "config.json"));
      git(repo, "add", "agentory");
    },
    prefix: null,
    unread: "parse",
  },
  {
    is: "a submodule's commit the repository does not hold at the path",
    place: (repo) => {
      git(repo, "update-index", "--add", "--cacheinfo", `160000,${"1".repeat(40)},agentory/config.json`);
    },
    prefix: "hotfix/",
    unread: null,
  },
];
