// The run of this repository's `Tests reading paths` command that the refused
// write of `role-session.test.ts` has a crafter's command make under its
// sandbox, and what the case holds of it: the command ends with the code 0
// and prints the test file that reads the path it is given (Q3 of #314). It
// runs in the checkout this module stands in, through the words of the line a
// crafter's prompt gives (`src/daemon/chain/prompts.ts#listingLine`), over one
// path in place of the paths git names there. That checkout stands outside the
// places the session may write, so the run also shows that the command writes
// nothing beside its script. The script itself is taken from the text of
// `agentory/config.json` and is no place this module declares: only a person
// or an agent that names the run starts it, so a change of the script, or of
// the maps it imports, owes no file of the suite for it.
import { readFileSync } from "node:fs";
import { dirname } from "node:path";
import { expect } from "vitest";
import { listingLine } from "../src/daemon/chain/prompts";
import { testsReadingOf } from "../src/daemon/records-place";
import { ownFile } from "./own-repository";

/** The path the command is given, from the repository's top, and a test file that reaches it, which the listing prints for it. */
const GIVEN = "apps/desktop/scripts/tests-reading.mjs";
const READER = "apps/desktop/test/tests-reading.test.ts";
/** The lines the command prints before and after what the run of the listing printed, the last with the code the run ended with. */
const BEGINS = "the listing begins";
const ENDED = "the listing ended with";

/** The shell that runs the command over `GIVEN` at the top of this checkout, with the files of the prompt's line in the session's scratch folder `place`. The paths of the case hold no quote. */
export function listingRun(place: string): string {
  const config = ownFile("agentory/config.json", __filename);
  const reads = testsReadingOf(readFileSync(config, "utf8"));
  if (reads === null || "unread" in reads) throw new Error("agentory/config.json names no command under `Tests reading paths` that reads.");
  // The line after its first command, which names the paths from git.
  const line = listingLine(reads.command, { directory: "agentory/threads/1-listing", since: { commit: "HEAD", stage: null } }).split(" && ").slice(1).join(" && ").replaceAll("<scratch>", place);
  return `( cd '${dirname(dirname(config))}' && exec 2>&1 && printf '%s\\0' '${GIVEN}' > '${place}/changed-paths' && echo '${BEGINS}' && code=$(${line}) && cat '${place}/test-files.txt' && echo "${ENDED} $code" )`;
}

/** Holds that the listing ran in the session with the code 0 and printed `READER`, by what the command told the model, and logs what stood between its two lines, which says why where it did not. */
export function expectListed(told: string): void {
  const [, printed, code] = new RegExp(`^${BEGINS}\\n([\\s\\S]*?)^${ENDED} (\\d+)$`, "mu").exec(told) ?? [];
  console.log(JSON.stringify({ listing: { code: code ?? null, printed: printed?.split("\n").filter(Boolean) ?? null } }, null, 2));
  expect(code, "the listing ended in the session").toBe("0");
  expect(printed?.split("\n")).toContain(READER);
}
