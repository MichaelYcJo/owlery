// layer: logic
// The launcher's reading of its words, `scripts/launcher-words.mjs#launcherWords`:
// the words it hands vitest, `--all` taken out, where they hold `--all` or
// name a test file, and none where they do neither, which the launcher then
// refuses (issue #932). Each case calls the function; `launcher-list.test.ts`
// starts the launcher once for words it takes and once for words it refuses.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { launcherWords } from "../scripts/launcher-words.mjs";
import { ownPath } from "./own-repository";

/** The words the launcher hands vitest for `words`, or null where it refuses them. */
const handed = async (words: string[]): Promise<string[] | null> => (await launcherWords(words))?.given ?? null;

/** How a script of the app's `package.json` starts the launcher, before the launcher's words. */
const LAUNCHED = "node scripts/test-in-electron.mjs";

describe("the launcher's words", () => {
  it("are none where they name no test file and hold no `--all`, an option's value written as the word after it among them (A14)", async () => {
    // An option whose value is the word after it names no file by that value, as a run narrowed to a case by its name types it.
    for (const words of [[], ["--project", "app"], ["--project=pty", "--shard=1/3", "--reporter=default"], ["-t", "a case"], ["--reporter", "verbose"], ["--bail", "1"], ["--dir", "test"]]) expect([words, await handed(words)]).toEqual([words, null]);
  });

  it("are the words with `--all` taken out, where they hold `--all` or name a test file (A14)", async () => {
    const rows: [string[], string[]][] = [
      [["test/layers.test.ts"], ["test/layers.test.ts"]],
      [["--all"], []],
      [["--all", "test/layers.test.ts", "--reporter=default"], ["test/layers.test.ts", "--reporter=default"]],
      [["-t", "a case", "test/layers.test.ts"], ["-t", "a case", "test/layers.test.ts"]],
      // Words vitest's reader refuses are vitest's to say, so the launcher hands them on.
      [["--silent", "test/layers.test.ts"], ["--silent", "test/layers.test.ts"]],
    ];
    for (const [words, given] of rows) expect([words, await handed(words)]).toEqual([words, given]);
  });

  it("run every file of its layers for the scripts `test`, `test:unit` and `test:app`, which pass `--all`, and run for every other script of the app that starts the launcher (A14)", async () => {
    const { scripts } = JSON.parse(readFileSync(ownPath("apps/desktop/package.json", __filename), "utf8")) as { scripts: Record<string, string> };
    const started = Object.entries(scripts).flatMap(([name, command]) => {
      const at = command.indexOf(LAUNCHED);
      return at === -1 ? [] : [{ name, words: command.slice(at + LAUNCHED.length).split(" ").filter((word) => word !== "") }];
    });
    const whole: Record<string, string[]> = { test: [], "test:unit": ["--project", "logic", "--project", "process", "--project", "daemon", "--project", "pty"], "test:app": ["--project", "app"] };
    expect(started.map(({ name }) => name)).toEqual(expect.arrayContaining(Object.keys(whole)));
    for (const { name, words } of started) {
      const given = await handed(words);
      const expected = whole[name];
      if (expected === undefined) expect([name, given], name).toEqual([name, words.filter((word) => word !== "--all")]);
      else expect([name, words.includes("--all"), given], name).toEqual([name, true, expected]);
    }
  });
});
