// Git's side of the rule on a record's text (#2163, S43): the long-running
// filter that a crafter's session gives its git for the files below the records
// root (`session-commits.ts#recordFilterFor`). Git hands it a file's bytes as it
// stores the file, and stores what the filter gives back, so a commit of the
// session's holds the rule's spelling from the start, while the file on the
// disk, which the session goes on writing, keeps its bytes.
//
// The protocol is git's own (gitattributes, *Long Running Filter Process*):
// packets of at most 65,520 bytes, each opening with its length in four
// hexadecimal digits, and `0000` closing a list. The filter offers `clean`
// alone, so git asks it for nothing as it writes a file into the worktree. Its
// reads and writes wait, since git writes a file whole before it reads the
// answer.
//
// The rule is `machine-paths.ts`'s. This module holds the protocol and what one
// file comes to, and starts no program: what the index holds of a file is asked
// of who calls it (`record-filter-main.ts`).
import { type Respell, respelledOver, textOfBytes } from "./machine-paths";

/** The most bytes a packet carries beside its length. */
const PACKET_BYTES = 65_516;

/** The bytes git goes on with and the ones it is given, each waiting: `read` gives exactly as many bytes as asked, or null at the end of the input. */
export interface FilterPipes {
  read: (bytes: number) => Buffer | null;
  write: (bytes: Buffer) => void;
}

const FLUSH = Buffer.from("0000");
const packet = (bytes: Buffer): Buffer => Buffer.concat([Buffer.from((bytes.length + 4).toString(16).padStart(4, "0")), bytes]);
const line = (text: string): Buffer => packet(Buffer.from(`${text}\n`));

/** The packets up to the next `0000`, or null where the input ended before one. */
function list({ read }: FilterPipes): Buffer[] | null {
  for (const packets: Buffer[] = []; ; ) {
    const length = Number.parseInt(read(4)?.toString("latin1") ?? "", 16);
    if (length === 0) return packets;
    const bytes = length > 4 ? read(length - 4) : null;
    if (bytes === null) return null;
    packets.push(bytes);
  }
}

/** The lines of a list of packets, each without its end. */
const lines = (packets: readonly Buffer[]): string[] => packets.map((each) => each.toString("utf8").replace(/\n$/u, ""));

/**
 * The bytes git stores of a record: its text by the rule, but for the lines
 * that the index holds of it already, which `stood` gives and which is asked
 * for only where the rule changes something. So a record that an earlier build
 * committed with a folder in it is no change of a session that did not touch
 * it. What is no text keeps its bytes.
 */
export function storedRecord(bytes: Buffer, respell: Respell, stood: () => string | null): Buffer {
  const text = textOfBytes(bytes);
  if (text === null || respell(text) === text) return bytes;
  return Buffer.from(respelledOver(text, stood(), respell));
}

/**
 * Answers git until it closes the input: each file it asks `clean` of is given
 * as `stores` makes it. A file that throws is refused, and git then stores its
 * bytes as they are, since the filter is not one a commit requires.
 */
export function filterRecords(pipes: FilterPipes, stores: (path: string, bytes: Buffer) => Buffer): void {
  const { write } = pipes;
  if (list(pipes) === null) return;
  write(Buffer.concat([line("git-filter-server"), line("version=2"), FLUSH]));
  if (list(pipes) === null) return;
  write(Buffer.concat([line("capability=clean"), FLUSH]));
  for (;;) {
    const asked = list(pipes);
    const content = asked === null ? null : list(pipes);
    if (asked === null || content === null) return;
    const path = lines(asked).find((each) => each.startsWith("pathname="))?.slice("pathname=".length) ?? "";
    let gives: Buffer;
    try {
      gives = stores(path, Buffer.concat(content));
    } catch {
      write(Buffer.concat([line("status=error"), FLUSH]));
      continue;
    }
    write(Buffer.concat([line("status=success"), FLUSH]));
    for (let at = 0; at < gives.length; at += PACKET_BYTES) write(packet(gives.subarray(at, at + PACKET_BYTES)));
    // The list, and then the empty one that keeps the status.
    write(Buffer.concat([FLUSH, FLUSH]));
  }
}
