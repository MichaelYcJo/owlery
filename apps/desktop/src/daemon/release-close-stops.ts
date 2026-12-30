// What a judgment of a release's close says of a wait (H3 and H7 of #2016):
// the sentence, who ends it, and which stop of the person's it is
// (`../shared/release-stops.ts`), each given where the wait is judged and never
// read from the sentence. The decisions of the close and of its settle
// (`release-close.ts`, `release-settle.ts`), the merge both take
// (`release-merge.ts`) and the tag (`release-close-github.ts`) give a
// `CloseWait`, and the close's subject keeps it (`daemon-release-close.ts`).
// A step that throws gives none, so what throws is a read that failed. It reads
// no git, no `gh`, no store and no clock.
import type { ReleaseStop, ReleaseStopKind } from "../shared/protocol-release";

/** What holds a close: its sentence; `heldForPerson`, where only a person's act ends it; `stops`, where it is a stop the person is told of, which is never one without that mark; `readFailed`, where git or `gh` failed or gave no answer that reads, so the close was not judged; `undecided`, where a read says neither, as one of GitHub's merge queue that failed; and `othersOpen`, where it waits for a pull request open into the release's branch that no work item of it holds, which Owlery does not merge. */
export interface CloseWait {
  says: string;
  heldForPerson?: true;
  stops?: ReleaseStop;
  readFailed?: true;
  undecided?: true;
  othersOpen?: true;
}

/** Who ends a wait: `itself`, a later `read` once the one that failed comes through, the `person` with nobody told, or the person at a stop they are told of. */
export type WaitEnds = "itself" | "read" | "person" | ReleaseStopKind;

/** The wait that says `says` and that `ends` ends, a stop among them at `at` (`ReleaseStop.at`). */
export function closeWait(says: string, ends: WaitEnds, at: string): CloseWait {
  if (ends === "itself") return { says };
  if (ends === "read") return { says, readFailed: true };
  return { says, heldForPerson: true, ...(ends === "person" ? {} : { stops: { is: ends, at } }) };
}

/** The wait alone of an answer that holds more. */
export function waitOf({ says, heldForPerson, stops, readFailed, undecided, othersOpen }: CloseWait): CloseWait {
  return { says, ...(heldForPerson === undefined ? {} : { heldForPerson }), ...(stops === undefined ? {} : { stops }), ...(readFailed === undefined ? {} : { readFailed }), ...(undecided === undefined ? {} : { undecided }), ...(othersOpen === undefined ? {} : { othersOpen }) };
}

/** What one read of a close learnt before it ended, each absent until the read came to it: the head of the release's pull request, that this pull request has merged, that the close is owed, so no settle holds it, and that a merge was owed on every condition, the release's or its settle's; and `unjudged`, that the read ended with the close not judged. */
export interface Learnt {
  head?: string;
  merged?: true;
  owed?: true;
  asked?: true;
  unjudged?: true;
}

/** Whether a stop the store keeps has ended by what a read learnt before it failed, so that it gives way to the hour of failed reads. One the read did not come to stands, and so does `unread`, which only a read that judged the close ends. */
export function stopOver({ is, at }: ReleaseStop, { head, merged, owed, asked }: Learnt): boolean {
  if (is === "unread") return false;
  if (merged === true) return is !== "tag";
  if (is === "tag") return false;
  return (asked === true && is !== "merge") || (owed === true && (is === "settle" || at !== head));
}
