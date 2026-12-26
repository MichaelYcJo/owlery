// The stand-in for the program that shows notices (#1266, H3 and H4), which
// the cases of the program's run, of a running daemon and of the built app
// name in `OWLERY_NOTIFIER`. It shows nothing on anyone's screen: it notes what it was
// handed on its standard input, a line for each run, and answers `shown` for
// each notice, or does what the case has it do instead.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { HandedNotice, Notifier } from "../src/daemon/notifier";
import { standIn } from "./stand-ins";

/** Answers each notice it was handed with the words given, before its identifier and after it. */
export const answersEach = (is: string, why = ""): string => `printf '%s' "$given" | grep -o '"id":"[^"]*"' | sed -e 's/^"id":"/${is} /' -e 's/"$/${why === "" ? "" : ` ${why}`}/'`;

/** Makes the stand-in in the folder. `then` is what its shell runs once the input is noted, in `$given`. */
export function noticeStandIn(folder: string, then = answersEach("shown")): { notifier: Notifier; runs: () => HandedNotice[][]; said: () => { title: string; body: string }[][] } {
  const noted = join(folder, "handed.txt");
  const needs = join(folder, "notices.js");
  writeFileSync(needs, "");
  const program = standIn(join(folder, "show-notices"), `given=$(cat)\nprintf '%s\\n' "$given" >> '${noted}'\n${then}`);
  const runs = (): HandedNotice[][] =>
    existsSync(noted)
      ? readFileSync(noted, "utf8")
          .split("\n")
          .filter((line) => line !== "")
          .map((line) => (JSON.parse(line) as { notices: HandedNotice[] }).notices)
      : [];
  return { notifier: { command: [program], needs }, runs, said: () => runs().map((run) => run.map(({ title, body }) => ({ title, body }))) };
}
