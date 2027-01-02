// The findings a public text names and gives no word of: each finding of a
// review round that was put off while it `exposes` something (a word of
// `record-blocks.ts#COSTS`), and that nobody has fixed since. A pull request's
// body (`github.ts`), the ledger a person copies out (`ledger-export.ts`) and
// the list of a release's decisions (`settle.ts#listMarkdown`) can each be
// public, so in the place of such a finding's title, places and grounds they
// say that it is put off to the person, who reads it in Owlery. The work
// item's records and the window keep its words, and the records stand on the
// pull request's branch: these texts stop leading a reader to the finding,
// and hide it from nobody who opens its record.
//
// What a finding costs a person is the word an orchestrator said, and the end
// of a decision's `grounds:` line keeps it (`chain/costs-told.ts`). No other
// record marks a finding, so these rules say what each state of that mark is:
//
// - One `exposes` counts, whichever decision says it and whatever word another
//   decision says of the same finding.
// - An end that does not read withholds each finding its decision put off,
//   since the word `exposes` may stand in it, and so does a decision that a
//   finding is closed to and that the record does not hold.
// - A finding no decision said a cost of stands with its words.
//
// The defect, and not the number it was given, is what is withheld. So the
// findings a `reopens:` line joins to a withheld one are withheld with it, in
// both directions, and so is a finding a `recurs:` line joins to one where
// neither is fixed. This module starts no process and reads no file.
import type { BackFinding, BackRecords } from "../shared/protocol-back-records";
import { COSTS_TOLD, costsTaken } from "./chain/costs-told";
import type { DecisionBlock } from "./decision-record-text";
import type { Finding } from "./round-record";

/** One round's findings, as its record holds them. */
export interface RoundFindings {
  round: number;
  findings: readonly Pick<Finding, "number" | "close" | "reopens" | "recurs">[];
}

/** The names of the withheld findings, each `round-<N>#<n>`. */
export type Withheld = ReadonlySet<string>;

/** What a public text says in the place of a withheld finding's title. */
const PUT_OFF = "This finding is put off to the person, who reads it in Owlery.";
/** What it says of one joined to a withheld finding, whose own close put nothing off, as where a fix of it did not hold. */
const TELLS = "This finding tells of one that is put off to the person, who reads it in Owlery.";
/** The same two in a decision's grounds, after a finding's name. */
const GROUNDS_PUT_OFF = "put off to the person, who reads it in Owlery";
const GROUNDS_TELL = "these grounds tell of a finding that is put off to the person, who reads it in Owlery";

const NAME = /round-[1-9][0-9]*#[1-9][0-9]*/gu;
/** Each finding of a decision's list with its value, as `chain/settlement.ts#settledItems` writes them. */
const ITEM = /(round-[1-9][0-9]*#[1-9][0-9]*) (fix|reject|defer|follow-up)(?![\w-])/gu;

const nameOf = (round: number, finding: number): string => `round-${String(round)}#${String(finding)}`;
const namesIn = (text: string): string[] => [...text.matchAll(NAME)].map(([name]) => name);
const putsOff = (value: string): boolean => value === "defer" || value === "follow-up";

/** The findings a decision's grounds mark: each whose cost is `exposes`, and where the end that says the costs does not read, each that end names and each the decision put off. */
function marked({ decided, grounds }: Pick<DecisionBlock, "decided" | "grounds">): string[] {
  const at = grounds.lastIndexOf(COSTS_TOLD);
  if (at === -1) return [];
  const { costs } = costsTaken(grounds);
  if (costs.size > 0) return [...costs].flatMap(([name, cost]) => (cost === "exposes" ? [name] : []));
  return [...namesIn(grounds.slice(at)), ...[...decided.matchAll(ITEM)].flatMap(([, name = "", value = ""]) => (putsOff(value) ? [name] : []))];
}

/**
 * The withheld findings of a work item, by the rules this module's head
 * gives, from the decisions of its `decisions.md` and the findings of its
 * round records. A marked finding is fixed since where its own close reads
 * `fixed` and no later finding reopens it, or where each finding that reopens
 * it is fixed in the same sense. One that reopens it and was rejected is not counted. A finding a decision marks and no round
 * record holds is withheld too, for the decision's grounds.
 */
export function findingsWithheld(decisions: readonly Pick<DecisionBlock, "id" | "decided" | "grounds">[], rounds: readonly RoundFindings[]): Withheld {
  const findings = new Map(rounds.flatMap(({ round, findings: each }) => each.map((finding) => [nameOf(round, finding.number), finding] as const)));
  const named = (reference: Finding["reopens"]): string | null => (reference === null || reference.finding === null ? null : nameOf(reference.round, reference.finding));
  const reopeners = new Map<string, string[]>();
  for (const [name, { reopens }] of findings) {
    const earlier = named(reopens);
    if (earlier !== null) reopeners.set(earlier, [...(reopeners.get(earlier) ?? []), name]);
  }
  const verdictOf = (name: string): string | undefined => findings.get(name)?.close?.verdict;
  /** The findings that reopen one and stand: a rejected one reopens nothing, unless a finding that stands reopens it in its turn. */
  const standing = (name: string, seen: readonly string[] = []): string[] =>
    seen.includes(name) ? [] : (reopeners.get(name) ?? []).filter((each) => verdictOf(each) !== "rejected" || standing(each, [...seen, name]).length > 0);
  const mended = (name: string, seen: readonly string[] = []): boolean => {
    if (seen.includes(name)) return false;
    const later = standing(name);
    return later.length === 0 ? verdictOf(name) === "fixed" : later.every((each) => mended(each, [...seen, name]));
  };
  const held = new Set(decisions.map(({ id }) => `decision ${String(id)}`));
  const unheld = [...findings].flatMap(([name, { close }]) => (close?.verdict === "deferred" && (close.home ?? "").startsWith("decision ") && !held.has(close.home ?? "") ? [name] : []));
  const withheld = new Set([...decisions.flatMap(marked), ...unheld].filter((name) => !mended(name)));
  // Each finding is taken with those it is joined to, until a pass over the findings takes none.
  for (let size = -1; size !== withheld.size; ) {
    size = withheld.size;
    for (const [name, { reopens, recurs }] of findings) {
      const joined = [named(reopens), ...[named(recurs)].filter((earlier) => earlier !== null && !mended(earlier) && !mended(name))].filter((earlier) => earlier !== null);
      for (const earlier of joined) {
        if (withheld.has(earlier)) withheld.add(name);
        else if (withheld.has(name)) withheld.add(earlier);
      }
    }
  }
  return withheld;
}

/**
 * A decision's grounds as a public text gives them: without the end that says
 * what the findings put off cost, whether or not that end reads, and with no
 * word of a withheld finding. Where the decision settles or weighs findings
 * and each one's part can be told apart, the part of a withheld finding, and
 * that of another finding whose part names one, gives way alone. In any other
 * grounds that name a withheld finding, all of them give way, since nothing
 * says where the words on it end.
 */
export function groundsTold({ decided, grounds }: Pick<DecisionBlock, "decided" | "grounds">, withheld: Withheld): string {
  const at = grounds.lastIndexOf(COSTS_TOLD);
  const line = at === -1 ? grounds : grounds.slice(0, at);
  if (!namesIn(line).some((name) => withheld.has(name))) return line;
  const items = [...decided.matchAll(ITEM)].map(([, name = "", value = ""]) => ({ name, value }));
  const opens = /^On round [1-9][0-9]*'s record at blob [0-9a-f]+: /u.exec(line)?.[0] ?? "";
  const parts = partsOf(line.slice(opens.length), items.map(({ name }) => name));
  if (parts === null) return `${GROUNDS_TELL.replace("these", "These")}.`;
  const told = items.map(({ name, value }, each) => {
    const part = parts[each] ?? "";
    if (withheld.has(name) && putsOff(value)) return `${name}: ${GROUNDS_PUT_OFF}`;
    return withheld.has(name) || namesIn(part).some((other) => withheld.has(other)) ? `${name}: ${GROUNDS_TELL}` : `${name}: ${part}`;
  });
  return `${opens}${told.join("; ")}`;
}

/** The text after each name of `names` in grounds written `<name>: <text>; <name>: <text>`, in the order of the names, or null where the text is not in that shape or opens a name's part twice, so that no part's end is certain. */
function partsOf(text: string, names: readonly string[]): string[] | null {
  const whole = `; ${text}`;
  const openers = names.map((name) => `; ${name}: `);
  const starts = openers.map((opener) => whole.indexOf(opener));
  const certain = openers.every((opener, at) => starts[at] === whole.lastIndexOf(opener) && (starts[at] ?? -1) > (at === 0 ? -1 : (starts[at - 1] ?? -1)));
  if (names.length === 0 || !certain || starts[0] !== 0) return null;
  return openers.map((opener, at) => whole.slice((starts[at] ?? 0) + opener.length, starts[at + 1] ?? whole.length));
}

/**
 * The records an inspection sheet is composed from, as a public text gives
 * them: each withheld finding without its title, its places and the commit of
 * a fix that did not hold, and with its number, its severity, its close and
 * the finding it names. Each other finding, and each other record, is as it was given.
 */
export function backTold(records: BackRecords, withheld: Withheld): BackRecords {
  if (withheld.size === 0) return records;
  const told = (finding: BackFinding): BackFinding => ({
    ...finding,
    says: finding.close?.verdict === "deferred" ? PUT_OFF : TELLS,
    places: [],
    close: finding.close === null ? null : { ...finding.close, commit: null, answer: null },
  });
  return { ...records, rounds: records.rounds.map((round) => ({ ...round, findings: round.findings.map((finding) => (withheld.has(nameOf(round.round, finding.number)) ? told(finding) : finding)) })) };
}
