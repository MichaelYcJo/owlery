// layer: logic
// Which modules hand out a text Owlery makes that others can read, and that
// each that composes one takes a work item's records told already
// (`src/daemon/public-records.ts`, #2088): a module that gains such a hand-over
// fails until the list below says where its records come from, so a composer
// that is added later is met by the question before a finding put off as
// `exposes` is in its text. What the texts themselves say stands in
// `public-records.test.ts`. The case reads the daemon's modules as text and
// starts no process.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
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
  "daemon-publish-draft.ts": { composers: ["release-note.ts"] },
  "release-close-github.ts": { composers: ["release-close.ts", "release-number.ts", "release-settle.ts", "release-settle-judgment.ts"] },
  "issue-opening.ts": { why: "a person reads the draft in the window, changes it and presses" },
  "milestones.ts": { composers: ["release-number.ts"] },
};

/** The readers that give a record with every word it holds. */
const RAW = ["readDecisionRecord", "readRoundRecord", "readWorkPath", "backRecords", "readPath", "decisionsIn", "withheldAt"];
/** The readers of any file, by which a composer could read a record itself. */
const ANY_FILE = ["fileAt", "fileReadAt", "blobAt", "readFileSync", "readFile"];
/** The composers that read a file for another end, each with its readers: `routing.md` for what the merge waits on, and the files the chain command is given. */
const OTHER_READS: Record<string, string[]> = { "pull-request-send.ts": ["fileAt"], "chain-command-stages.ts": ["readFileSync", "fileReadAt"] };

describe("the composers of the texts that can be public", () => {
  const folder = join(ownPath("apps/desktop/src", __filename), "daemon");
  const textOf = (file: string): string => readFileSync(join(folder, file), "utf8");

  it("are those of each module that hands GitHub a text, and none reads a record past the one place that withholds (#2088)", () => {
    const files = readdirSync(folder).filter((file) => file.endsWith(".ts"));
    const hands = files.filter((file) => /"--body-file"|"--notes-file"|`description=|type: "ledgerExport"|createPullRequest\(cli/u.test(textOf(file)));
    expect(hands.filter((file) => file !== "pull-request-send.ts").sort()).toEqual(Object.keys(GIVES).sort());
    const composers = Object.values(GIVES).flatMap((each) => ("composers" in each ? each.composers : []));
    for (const composer of composers) {
      const imported = [...textOf(composer).matchAll(/^import (?:type )?\{([^}]*)\}/gmu)].flatMap(([, names = ""]) => names.split(",").map((name) => name.trim()));
      expect(imported.filter((name) => RAW.includes(name) || ANY_FILE.includes(name)), composer).toEqual(OTHER_READS[composer] ?? []);
    }
  });
});
