// The one writer of close blocks into a record of findings: a review round's
// record, or a batch of the person's line comments, which keeps a round
// record's findings and close blocks. Each close lands at the end of its
// finding's section, after its last line that is not blank, as the record's
// reader places a block (`round-record.ts#findingSections`), and the text is
// read back with the record's reader before it is given. A settlement and a
// weighing write their close blocks through it
// (`chain/settlement.ts#withSettlementCloses`), and a pass hands its closes
// back in its answer (`chain/answers.ts#closesOf`) for it to place.
//
// It reads no file, so a test and the daemon write alike.
import { ChainStop, firstRefusal } from "./chain/says";
import { ROUND_RECORD, assemble } from "./record-blocks";
import { type RoundRecord, findingSections } from "./round-record";

/** One close as the writer places it: the finding's number, the `verdict:` line's value, and the values of the `answer:` and `location:` lines, null where the close holds none. */
export interface RecordClose {
  finding: number;
  verdict: string;
  answer: string | null;
  location: string | null;
}

/** A record of findings as the writer reads it: its reader, which gives each finding's number and its close, null where it is open, and what a sentence calls the record, as `the round's record`, and one of its findings, as `finding` or `comment`. */
export interface FindingsRecord {
  read: (text: string) => Pick<RoundRecord, "refusals"> & { findings: readonly { number: number; close: object | null }[] };
  record: string;
  item: string;
}

/**
 * The text with each of `closes` placed as one close block at the end of its
 * finding's section, after one blank line below the section's last line that
 * is not blank: the `verdict:` line, then the `answer:` and the `location:`
 * lines where the close holds them, in that order. The closes come in any
 * order. Each line ends as the record's first line does, with a line feed
 * where the record holds no line end, and a last line that has none is ended
 * before a block placed below it. Every other line stays as it stood. It
 * throws a `ChainStop` where the record holds no section of a close's
 * finding, a number two sections hold among them, and where the record
 * closes that finding already.
 */
function closesPlaced(text: string, closes: readonly RecordClose[], of: FindingsRecord): string {
  const sections = findingSections(text);
  const before = of.read(text);
  // The section nearest the record's end first, so each insertion leaves the indices of the sections above it as they stood.
  const placed = closes
    .map((close) => {
      const section = sections.get(close.finding);
      if (section === undefined) throw new ChainStop(`${of.record} holds no section of ${of.item} ${String(close.finding)}`);
      if ((before.findings.find(({ number }) => number === close.finding)?.close ?? null) !== null) throw new ChainStop(`${of.item} ${String(close.finding)} of ${of.record} is closed already`);
      return { ...close, section };
    })
    .sort((a, b) => b.section.first - a.section.first);
  const lines = text.match(/[^\r\n]*(?:\r\n|\r|\n)|[^\r\n]+$/gu) ?? [];
  const end = /\r\n|\r|\n/u.exec(text)?.[0] ?? "\n";
  for (const { verdict, answer, location, section } of placed) {
    let last = section.stop - 1;
    while (last > section.first && (lines[last] ?? "").trim() === "") last -= 1;
    if (!/[\r\n]$/u.test(lines[last] ?? "")) lines[last] = `${lines[last] ?? ""}${end}`;
    const pairs: [string, string][] = [["verdict:", verdict]];
    if (answer !== null) pairs.push(["answer:", answer]);
    if (location !== null) pairs.push(["location:", location]);
    const block = assemble(pairs, ROUND_RECORD)
      .split("\n")
      .slice(0, -1)
      .map((line) => `${line}${end}`);
    lines.splice(last + 1, 0, end, ...block);
  }
  return lines.join("");
}

/** The text with `closes` placed (`closesPlaced`). It also throws a `ChainStop` where `of`'s reader refuses a line of the written text, a second close of one finding among them, which a sentence names as `whose` close blocks, as `the settlement's`. */
export function withCloses(text: string, closes: readonly RecordClose[], of: FindingsRecord, whose: string): string {
  const written = closesPlaced(text, closes, of);
  const refused = firstRefusal(of.read(written), `${of.record} with ${whose} close blocks`);
  if (refused !== null) throw new ChainStop(refused);
  return written;
}

/**
 * Why a close under one of a record's findings would not be read, and the
 * finding's number, the first in the record's order, or null where each
 * finding takes one. `text` is a record `of`'s reader refuses no line of and
 * that closes no finding. A line of the finding's section can have the close
 * refused where it has nothing refused before, as an HTML comment left open
 * above one that ends does. Each close is placed alone, so a line the reason
 * names above it is the record's own.
 */
export function closeRefused(text: string, of: FindingsRecord): { finding: number; why: string } | null {
  for (const { number } of of.read(text).findings) {
    const [refused] = of.read(closesPlaced(text, [{ finding: number, verdict: "rejected", answer: "x", location: null }], of)).refusals;
    if (refused !== undefined) return { finding: number, why: refused.why };
  }
  return null;
}
