// The end of a judgment's `grounds:` line that says what the findings it put
// off cost, and the reading of it. It imports the record's blocks alone, so
// the settle's command, which runs with none of the daemon's native modules
// (`settle.ts`), can take that end off a text that is posted.
import { COSTS, type Cost } from "../record-blocks";

/** What that end opens with (`settlement.ts#costsTold` writes it). */
export const COSTS_TOLD = " What each finding put off costs a person: ";

/** A `grounds:` line without the end `settlement.ts#costsTold` writes, and the cost of each finding that end names, under the finding's name (`settlement.ts#named`). A line whose end is not whole in that shape has none. A pull request's body (`github.ts#bodyRecords`) and the list of a release's decisions (`settle.ts#listMarkdown`) take the line alone, since each may be public, and that a finding `exposes` something nobody has mended is not for them. */
export function costsTaken(line: string): { line: string; costs: ReadonlyMap<string, Cost> } {
  const at = line.lastIndexOf(COSTS_TOLD);
  const costs = new Map<string, Cost>();
  if (at === -1 || !line.endsWith(".")) return { line, costs };
  for (const item of line.slice(at + COSTS_TOLD.length, -1).split(", ")) {
    const [, name = "", said = ""] = /^(round-[1-9][0-9]*#[1-9][0-9]*) `([a-z]+)`$/u.exec(item) ?? [];
    const word = COSTS.find((cost) => cost === said);
    if (word === undefined) return { line, costs: new Map() };
    costs.set(name, word);
  }
  return { line: line.slice(0, at), costs };
}
