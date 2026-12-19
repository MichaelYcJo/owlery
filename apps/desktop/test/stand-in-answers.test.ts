// layer: process
// The order inside the stand-ins for `gh` of the issue reads
// (`creation-issues-cases.ts#issueGh`) and of a release's opening
// (`release-gh.ts#releaseGh`), which publish their answers through
// `stand-in-answers.ts`: a call takes its whole answer before it notes itself
// in `calls`, so an answer a case sets once `calls` lists a call is for the
// calls after it. Each case holds the call at the first outside command it
// runs once its note stands (`held-after-note.ts`), which is its first print,
// and would be its take were the note first. One more case reads that an
// answer set with no part leaves its kind with none, so a read of one issue
// falls back to the answer of every read. The last two hold a make of a
// milestone and a change of a description at the rename that makes their new
// text stand, and read that the text before it stands whole until then.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { issueGh } from "./creation-issues-cases";
import { heldAfterNote } from "./held-after-note";
import { milestone, releaseGh, TITLE } from "./release-gh";
import { temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** Runs the stand-in with the arguments, with `bin` first on its `PATH` where given, and gives what it printed on each stream and the code it exited with, once it ends. */
function printed(gh: string, args: string[], bin?: string): Promise<{ out: string; err: string; code: number | null }> {
  return new Promise((resolve, reject) => {
    const child = spawn(gh, args, { env: { PATH: `${bin === undefined ? "" : `${bin}:`}${process.env.PATH ?? "/usr/bin:/bin"}` } });
    let out = "";
    let err = "";
    child.stdout.on("data", (chunk: Buffer) => (out += chunk.toString()));
    child.stderr.on("data", (chunk: Buffer) => (err += chunk.toString()));
    child.on("error", reject);
    child.on("close", (code) => resolve({ out, err, code }));
  });
}

/** A folder under `base` with a `mv` that holds the first of its runs whose arguments name `name`, until the case releases it or the folder is gone, and then does what `mv` does; `arrived` says that the run came. The release is also a cleanup. */
function heldMv(base: string, name: string): { bin: string; arrived: () => boolean; release: () => void } {
  const bin = join(base, "held-mv");
  const [arrived, released] = [join(bin, "arrived"), join(bin, "released")];
  mkdirSync(bin);
  standIn(join(bin, "mv"), `case "$*" in *${name}*) if [ ! -e '${arrived}' ]; then /usr/bin/touch '${arrived}'; while [ ! -e '${released}' ] && [ -e '${bin}' ]; do /bin/sleep 0.02; done; fi ;; esac\nexec /bin/mv "$@"`);
  const release = () => writeFileSync(released, "");
  cleanups.push(release);
  return { bin, arrived: () => existsSync(arrived), release };
}

describe("the stand-ins for gh of the issue reads and of a release's opening", () => {
  it("answer a noted call of an issue's read with every part of the answer that stood at its note, and the next call with the answer set after", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = issueGh(made.base);
    gh.answer("view", { out: "first", err: "warned", exit: 3 });
    const held = heldAfterNote(made.base, join(dirname(gh.gh[0]), "calls"), cleanups);
    const first = printed(gh.gh[0], ["issue", "view", "7"], held.bin);
    await until(() => (held.arrived() && gh.calls().length === 1 ? true : undefined), "the read noted and at its first outside command after its note", { read: () => gh.calls() });
    // The answer changes while the read, noted, has printed nothing yet.
    gh.answer("view", { out: "second" });
    held.release();
    expect(await first).toEqual({ out: "first", err: "warned", code: 3 });
    expect(await printed(gh.gh[0], ["issue", "view", "7"])).toEqual({ out: "second", err: "", code: 0 });
    expect(gh.calls()).toEqual(["issue view 7", "issue view 7"]);
  });

  it("answer a read of one issue with its own answer while one stands, and with the answer of every read once its own is set with no part", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = issueGh(made.base);
    gh.answer("view", { out: "every" });
    gh.answer("view-7", { out: "seventh" });
    expect(await printed(gh.gh[0], ["issue", "view", "7"])).toEqual({ out: "seventh", err: "", code: 0 });
    gh.answer("view-7", {});
    expect(await printed(gh.gh[0], ["issue", "view", "7"])).toEqual({ out: "every", err: "", code: 0 });
  });

  it("answer a noted call of the release's list of milestones with the list that stood at its note, and the next calls with the fail and the list set after", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = releaseGh(made.base);
    const [before, after] = [[milestone(4, "Goal: releases")], [milestone(5, "Goal: later")]];
    gh.write("milestones.json", before);
    const held = heldAfterNote(made.base, join(dirname(gh.gh[0]), "calls"), cleanups);
    const list = ["api", "repos/{owner}/{repo}/milestones?state=all&per_page=100"];
    const first = printed(gh.gh[0], list, held.bin);
    await until(() => (held.arrived() && gh.calls().length === 1 ? true : undefined), "the list noted and at its first outside command after its note", { read: () => gh.calls() });
    // The list and a fail of it are set while the list, noted, has printed nothing yet.
    gh.write("milestones.json", after);
    gh.fail("list", 4, "To get started with GitHub CLI, please run:  gh auth login");
    held.release();
    expect(await first).toEqual({ out: JSON.stringify(before), err: "", code: 0 });
    expect(await printed(gh.gh[0], list)).toEqual({ out: "", err: "To get started with GitHub CLI, please run:  gh auth login\n", code: 4 });
    expect(await printed(gh.gh[0], list)).toEqual({ out: JSON.stringify(after), err: "", code: 0 });
    expect(gh.calls()).toHaveLength(3);
  });

  it("answer a list read while a make renames its new list into place with the list before it, whole, and the next list with the list the make wrote", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = releaseGh(made.base);
    const before = [milestone(4, "Goal: releases")];
    gh.write("milestones.json", before);
    const held = heldMv(made.base, "milestones.json");
    let done = false;
    const making = printed(gh.gh[0], ["api", "repos/{owner}/{repo}/milestones", "-X", "POST", "-f", `title=${TITLE}`], held.bin).then((result) => ((done = true), result));
    // A write of the list in place runs no `mv`, so the make ends with no hold, and the case fails at the next line.
    await until(() => (held.arrived() || done ? true : undefined), "the make at the rename of its list");
    expect(held.arrived()).toBe(true);
    const list = ["api", "repos/{owner}/{repo}/milestones?state=all&per_page=100"];
    expect(await printed(gh.gh[0], list)).toEqual({ out: JSON.stringify(before), err: "", code: 0 });
    held.release();
    expect((await making).code).toBe(0);
    expect(JSON.parse((await printed(gh.gh[0], list)).out)).toEqual([milestone(33, TITLE)]);
  });

  it("keep the description a change wrote whole while the next change renames its new text into place, and the new text after it", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = releaseGh(made.base);
    const change = (text: string, bin?: string) => printed(gh.gh[0], ["api", "repos/{owner}/{repo}/milestones/33", "-X", "PATCH", "-f", `description=${text}`], bin);
    expect((await change("The first goals.")).code).toBe(0);
    const held = heldMv(made.base, "description");
    let done = false;
    const changing = change("The second goals.", held.bin).then((result) => ((done = true), result));
    // A write of the description in place runs no `mv`, so the change ends with no hold, and the case fails at the next line.
    await until(() => (held.arrived() || done ? true : undefined), "the change at the rename of its description");
    expect(held.arrived()).toBe(true);
    expect(gh.description()).toBe("The first goals.");
    held.release();
    expect((await changing).code).toBe(0);
    expect(gh.description()).toBe("The second goals.");
  });
});
