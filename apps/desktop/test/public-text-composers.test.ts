// layer: logic
// Which modules hand out a text Owlery makes that others can read, and that
// each that composes one takes a work item's records told already
// (`src/daemon/public-records.ts`, #2088): a module that gains such a hand-over
// fails until the list below says where its records come from, so a composer
// that is added later is met by the question before a finding put off as
// `exposes` is in its text. What the texts themselves say stands in
// `public-records.test.ts`. The cases read modules as text and start no
// process.
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, sep } from "node:path";
import { describe, expect, it } from "vitest";
import { ownPath } from "./own-repository";

/**
 * The modules of the daemon that hand GitHub, or a person who copies it out, a
 * text made by Owlery, each with the modules that compose the text and take
 * their records told, or with why no record of a work item is in it. A module
 * that gains such a call fails the case below until it stands here.
 */
const GIVES: Record<string, { composers: string[] } | { why: string }> = {
  "github.ts": { composers: ["github.ts", "pull-request-send.ts", "chain-command-stages.ts", "path-section.ts"] },
  "daemon-ledger-export.ts": { composers: ["daemon-ledger-export.ts", "ledger-export.ts"] },
  // Which findings the note gives no word of it asks `release-note-findings.ts`, which reads the records beside each fragment and hands on none of their words.
  "daemon-publish-draft.ts": { composers: ["release-note.ts"] },
  "release-close-github.ts": { composers: ["release-close.ts", "release-number.ts", "release-settle.ts", "release-settle-judgment.ts"] },
  "issue-opening.ts": { why: "a person reads the draft in the window, changes it and presses" },
  "milestones.ts": { composers: ["release-number.ts"] },
};

/** What a module holds that hands out a text: a flag or a field of a `gh` call that takes one, of a body, a note or a description, the ledger's answer, or a call of what opens or rewrites a pull request. */
const HANDS = /["'`]--(?:body|notes)(?:-file)?\b|["'`](?:body|description)=|type: "ledgerExport"|\b(?:createPullRequest|editPullRequest)\(cli/u;

/** The readers that give a record with every word it holds. */
const RAW = ["readDecisionRecord", "readRoundRecord", "readWorkPath", "backRecords", "readPath", "decisionsIn", "withheldAt"];
/** The readers of any file, by which a composer could read a record itself. */
const ANY_FILE = ["fileAt", "fileReadAt", "blobAt", "readFileSync", "readFile"];
/** The composers that read a file for another end, each with its readers: `routing.md` for what the merge waits on, and the files the chain command is given. */
const OTHER_READS: Record<string, string[]> = { "pull-request-send.ts": ["fileAt"], "chain-command-stages.ts": ["readFileSync", "fileReadAt"] };

/** Each module under the folder, in any folder below it, that hands out a text, from the folder. */
const handing = (folder: string): string[] =>
  readdirSync(folder, { recursive: true, encoding: "utf8" })
    .map((file) => file.split(sep).join("/"))
    .filter((file) => file.endsWith(".ts") && HANDS.test(readFileSync(join(folder, file), "utf8")))
    .sort();

describe("the composers of the texts that can be public", () => {
  const folder = join(ownPath("apps/desktop/src", __filename), "daemon");
  const textOf = (file: string): string => readFileSync(join(folder, file), "utf8");

  it("are looked for in a module of a folder below too, by each way a text leaves: a comment, a body given, read from a file or rewritten, a field of a body, a note, a description and the ledger (#2088)", () => {
    const made = mkdtempSync(join(tmpdir(), "owlery-composers-"));
    try {
      mkdirSync(join(made, "posts"));
      const ways = ['["pr", "comment", "7", "--body", text]', '["issue", "create", "--body-file", "-"]', "[`--body=${text}`]", '["-f", `body=${text}`]', '["-f", "body=x"]', '["--notes", text]', '["--notes-file", "-"]', "[`description=${text}`]", 'send({ type: "ledgerExport" })', "createPullRequest(cli, text)", "editPullRequest(cli, text)"];
      for (const [at, way] of ways.entries()) writeFileSync(join(made, at % 2 === 0 ? "posts" : ".", `way-${String(at)}.ts`), `${way};\n`);
      writeFileSync(join(made, "reads.ts"), 'const body = "x"; ["pr", "view", "--json", "body"]; import { editPullRequest } from "./github";\n');
      expect(handing(made)).toEqual(ways.map((_, at) => `${at % 2 === 0 ? "posts/" : ""}way-${String(at)}.ts`).sort());
    } finally {
      rmSync(made, { recursive: true, force: true });
    }
  });

  it("are those of each module that hands GitHub a text, and none reads a record past the one place that withholds (#2088)", () => {
    expect(handing(folder).filter((file) => file !== "pull-request-send.ts")).toEqual(Object.keys(GIVES).sort());
    const composers = Object.values(GIVES).flatMap((each) => ("composers" in each ? each.composers : []));
    for (const composer of composers) {
      const imported = [...textOf(composer).matchAll(/^import (?:type )?\{([^}]*)\}/gmu)].flatMap(([, names = ""]) => names.split(",").map((name) => name.trim()));
      expect(imported.filter((name) => RAW.includes(name) || ANY_FILE.includes(name)), composer).toEqual(OTHER_READS[composer] ?? []);
    }
  });
});
