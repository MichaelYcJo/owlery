// Which findings the note of a release gives no word of: the withheld ones
// (`withheld-findings.ts`) of the work item a changelog fragment stands in,
// by the round records and the record of decisions beside the fragment at the
// commit the note takes it from. So a finding that was mended keeps its words
// in the note, as in a pull request's body, and one put off as `exposes` has
// none. It runs git through the `git` it is given, and hands on no word of a
// record.
import { basename, dirname, join } from "node:path/posix";
import { ROUNDS_FOLDER, roundNumber } from "./chain/record-names";
import { RECORD_FILE } from "./decision-record";
import { readDecisionRecord } from "./decision-record-text";
import type { NoteGit } from "./release-note";
import { readRoundRecord } from "./round-record";
import { ANY_FINDING, type Withheld, findingsWithheld } from "./withheld-findings";

/** The findings withheld beside the fragment at `path` in `commit`, or every finding where git does not show the records. */
export async function withheldBeside(git: NoteGit, commit: string, path: string): Promise<Withheld> {
  const directory = dirname(path);
  const text = (at: string): Promise<string> => git(["cat-file", "blob", `${commit}:${at}`]);
  try {
    const held = (await git(["ls-tree", "-r", "-z", "--full-tree", "--name-only", commit, "--", `${directory}/${RECORD_FILE}`, `${join(directory, ROUNDS_FOLDER)}/`])).split("\0");
    const decisions = held.includes(`${directory}/${RECORD_FILE}`) ? readDecisionRecord(await text(`${directory}/${RECORD_FILE}`)).decisions : [];
    const rounds = [];
    for (const at of held) {
      const round = roundNumber(basename(at));
      if (round !== null) rounds.push({ round, findings: readRoundRecord(await text(at)).findings });
    }
    return findingsWithheld(decisions, rounds);
  } catch {
    return ANY_FINDING;
  }
}
