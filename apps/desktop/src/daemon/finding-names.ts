// Which findings of a review round a line of a role's or a person's words
// names. The records' own name is `round-<N>#<n>`, and prose also writes
// `round-1 #1`, "round 1's finding 1", "finding 1 of round 1" or "round 1,
// finding 1". A text that may be public gives no word beside the name of a
// withheld finding (`withheld-findings.ts`), so each of these counts, read
// past the emphasis, the code marks, the escapes and the line ends Markdown
// puts into a name.
//
// A decision and a step hold no field for the finding they are on, so their
// words are all that says it. A question of a review or a fix pass holds the
// round it was asked at, which is the round of a finding it names with none:
// `round` below. What still passes is what no such form reads: a name in
// words of another language, a number spelt out, and a finding told of with
// no number.
import { named } from "./chain/own-lines";

const NUMBER = "0*[1-9][0-9]*(?![0-9]|\\.[0-9])";
const JOIN = "(?:,? and |,? or |, |/| & | to |-|–)";
/** One number or several in a row: `1`, `#1`, `1, 2 and 3`, `1 to 3`. */
const NUMBERS = `(?<numbers>#?${NUMBER}(?:${JOIN}#?${NUMBER})*)`;
/** The same with a `#` before each, where no word says that they are findings. */
const HASHES = `(?<numbers>#${NUMBER}(?:${JOIN}#${NUMBER})*)`;
/** A round, also by the name of its record. */
const ROUND = "(?<![a-z])round[- ]?0*(?<round>[1-9][0-9]*)(?![0-9])(?:\\.md)?";

const SPELLINGS = [
  // `round-2#1 and #3`, `round-2 #1`, `round 2, #1`.
  `${ROUND}[,:(]? ?${HASHES}`,
  // "round 2 finding 1", "round 2, finding 1", "round 2's open findings 1 and 3".
  `${ROUND}(?:['’]s (?:[a-z]+ ){0,2}|[,:]? ?\\(?)findings? ${NUMBERS}`,
  // "finding 1 of round 2", "finding 1 in the record of round 2", "finding 1 in trail/rounds/round-2.md".
  `findings? ${NUMBERS} (?:of|in|from) (?:the )?(?:record of |review )?(?:[^ ]*/)?${ROUND}`,
  // "finding 1, round 2" and "finding 1 (round 2)", but for a round that goes on to a finding of its own.
  `findings? ${NUMBERS},? \\(?(?:review )?${ROUND}(?!['’]s|[,:]? ?\\(?(?:findings?|#))`,
].map((spelling) => new RegExp(spelling, "giu"));

/** A finding named with no round beside it. */
const BARE = new RegExp(`findings? ${NUMBERS}`, "giu");

/** The most findings a span such as `1 to 3` is read as. */
const SPAN = 100;

/** Each number the text of several holds, a span's between its ends among them. */
function numbersIn(text: string): number[] {
  return [...text.matchAll(/([0-9]+)(?:(?: to |-|–)#?([0-9]+))?/gu)].flatMap(([, from, to]) => {
    const [first, last] = [Number(from), Number(to ?? from)];
    return last < first || last - first > SPAN ? [first, last] : Array.from({ length: last - first + 1 }, (_, at) => first + at);
  });
}

/** The findings a text names, each as `round-<N>#<n>`. `round` is the round of a finding it names with none, where the block the text stands in holds one. */
export function findingsNamed(text: string, round: number | null = null): string[] {
  let rest = text.replace(/[*`\\]/gu, "").replace(/\s+/gu, " ");
  const names: string[] = [];
  for (const spelling of SPELLINGS) for (const { groups } of rest.matchAll(spelling)) names.push(...numbersIn(groups?.numbers ?? "").map((finding) => named(Number(groups?.round), finding)));
  if (round === null) return names;
  rest = SPELLINGS.reduce((left, spelling) => left.replace(spelling, " "), rest);
  return [...names, ...[...rest.matchAll(BARE)].flatMap(({ groups }) => numbersIn(groups?.numbers ?? "").map((finding) => named(round, finding)))];
}
