// The answers of the stand-in `gh` beside this file. Each call's arguments go
// as one JSON line to the file GH_STAND_IN_CALLS names. The answer to a call is
// the entry of the JSON file GH_STAND_IN_ANSWERS names whose key is the call's
// arguments joined by spaces. An entry is one answer, or a list of answers that
// the calls with that key take in turn, the last one answering every call after.
// An answer holds what gh prints on stdout and on stderr, and the code it exits
// with, or `hang`, which makes the call never answer: it ends by itself only once
// the file of the calls, and so the case's folder, is gone. A call with no entry exits
// 97 and says so, so a read the case did not arrange fails the command.
import { appendFileSync, existsSync, readFileSync } from "node:fs";

const args = process.argv.slice(2);
const calls = process.env.GH_STAND_IN_CALLS;
const key = args.join(" ");
const before = readFileSync(calls, "utf8")
  .split("\n")
  .filter((line) => line !== "")
  .filter((line) => (JSON.parse(line)).join(" ") === key).length;
appendFileSync(calls, `${JSON.stringify(args)}\n`);
const answers = JSON.parse(readFileSync(process.env.GH_STAND_IN_ANSWERS, "utf8"));
const entry = answers[key];
if (entry === undefined) {
  process.stderr.write(`the stand-in for gh holds no answer for: gh ${key}\n`);
  process.exit(97);
}
const answer = Array.isArray(entry) ? entry[Math.min(before, entry.length - 1)] : entry;
if (answer.hang === true) {
  setInterval(() => {
    if (!existsSync(calls)) process.exit(0);
  }, 1000);
} else {
  process.stdout.write(answer.stdout ?? "");
  process.stderr.write(answer.stderr ?? "");
  process.exit(answer.status ?? 0);
}
