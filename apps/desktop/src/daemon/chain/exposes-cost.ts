// A finding whose cost is `exposes` (`record-blocks.ts#COSTS`): whether the
// lines of a block say that cost where the block does not read, and the
// sentence a step that files an issue says of such a finding. An issue of a
// public repository leads a reader to what nobody has fixed, and Owlery does
// not know who can read the repository, so the step says what to do where it
// is public. Both steps that file an issue take the sentence from here: that
// of a finding a round put off (`settlement.ts#putOffSteps`) and that of one a
// stage met outside its work item (`met-findings.ts`). This module starts no
// process and reads no file.
import { listedWords } from "./says";

/** A cost that says `exposes` in any spelling that keeps its root, as `Exposes`, "`exposes`" or `exposes, loses`. */
export const EXPOSES = /expos/iu;

/** Whether the lines of a block say `exposes` in a cost: on a line that opens with the key `costs:`, or below it up to the next line that opens with a key, where a cost runs on. `keyOf` gives the key a line opens with, with its colon, or null. */
export function costSaysExposes(lines: readonly string[], keyOf: (line: string) => string | null): boolean {
  let key: string | null = null;
  return lines.some((line) => {
    key = keyOf(line) ?? key;
    return key === "costs:" && EXPOSES.test(line);
  });
}

/** What a step that files an issue says before all else of the findings `exposing` names, each of which `exposes` something, with a space after it. Empty where there are none. */
export function publicWarning(exposing: readonly string[]): string {
  if (exposing.length === 0) return "";
  const [it, exposes] = exposing.length === 1 ? ["it", "it exposes"] : ["them", "they expose"];
  return `Where the repository is public, file no issue for ${listedWords(exposing)} while nobody has fixed what ${exposes}, since everyone can read an issue there: report ${it} where only the people who fix ${it} can read the report. `;
}
