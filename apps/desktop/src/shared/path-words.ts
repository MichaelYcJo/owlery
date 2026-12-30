// The words of the path: how a step of `protocol-path.ts#PathStep` is named to
// a person, once for the window, the pull request's body and a release's
// board. A step has a keyword and a short note, which its node shows, and one
// whole line, which the pointer, a screen reader and the keyboard's focus get.
//
// A person reads them who does not know the method. So a keyword and a note
// hold everyday words alone: no commit, no address and no word of the method,
// such as the name of a severity or of a check. The two are what says a step's
// kind and how it ended, since a colour never says it alone. The whole line
// says the rest, and names a review and the run of the tests as the window's
// other places do too: "round" and "broad gate". The one keyword that is not
// chosen here is a question's: its own words.
import type { PathReturn, PathStep, ReviewStep } from "./protocol-path";

/** How a step is said: its keyword, its note, or null where the keyword says all, and its whole line. */
export interface StepWords {
  keyword: string;
  note: string | null;
  whole: string;
}

/** The count with its noun, "1 problem" or "3 problems". */
export const counted = (count: number, noun: string): string => `${String(count)} ${noun}${count === 1 ? "" : "s"}`;

/** Words in prose: joined by commas, with "and" before the last. */
export const inProse = (words: readonly string[]): string => (words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words.at(-1) ?? ""}`);

/** The text ended as a sentence: with its own full stop, question mark or exclamation mark, or with a full stop. */
const ended = (text: string): string => (/[.!?…]$/u.test(text) ? text : `${text}.`);

/** The count as the subject of a sentence about some of `all`: "It" where there is one in all, "All" where they are all of more, and otherwise the count. */
const ofAll = (count: number, all: number): string => (count === all ? (all === 1 ? "It" : "All") : String(count));
const was = (count: number): string => (count === 1 ? "was" : "were");

/** The reviews that problems go back to, each once, the lowest first: "round 6" or "rounds 6 and 8". */
function roundsOf(returns: readonly PathReturn[]): string {
  const rounds = [...new Set(returns.map(({ round }) => round))].sort((a, b) => a - b);
  return `${rounds.length === 1 ? "round" : "rounds"} ${inProse(rounds.map(String))}`;
}

/** Titles as a sentence's end quotes them. */
const quoted = (titles: readonly string[]): string => titles.map((title) => `“${title}”`).join(", ");

/** The whole line of a review. */
function reviewSays({ number, must, fixed, putOff, putOffTo, rejected, open, problems, returns }: ReviewStep): string {
  const all = problems.length;
  if (all === 0) return `Review round ${String(number)} found no problem.`;
  const grave = must === 0 ? "" : all === 1 ? ", which must be fixed" : must === all ? ", which must all be fixed" : `, ${String(must)} of which must be fixed`;
  const [again, byFix] = [returns.filter(({ how }) => how === "again"), returns.filter(({ how }) => how !== "again")];
  const part = (count: number, says: string): string[] => (count === 0 ? [] : [`${ofAll(count, all)} ${says}`]);
  return [
    `Review round ${String(number)} found ${counted(all, "problem")}${grave}.`,
    ...part(again.length, `came back from ${roundsOf(again)}.`),
    ...part(byFix.length, `came from the fixes of ${roundsOf(byFix)}.`),
    ...part(fixed, `${was(fixed)} fixed.`),
    ...part(putOff, `${was(putOff)} put off${putOffTo.length === 0 ? "" : ` to ${inProse(putOffTo)}`}.`),
    ...part(rejected, `${was(rejected)} turned down.`),
    ...part(open, `${open === 1 ? "is" : "are"} still open.`),
    `${all === 1 ? "The problem" : "The problems"}: ${quoted(problems)}.`,
  ].join(" ");
}

/** What a step says, or null for a kind this build does not know, which a daemon of a later build sends. */
export function stepWords(step: PathStep): StepWords | null {
  switch (step.kind) {
    case "route":
      return { keyword: "Route", note: step.label, whole: `The way this work takes: ${ended(step.label)}` };
    case "question": {
      const passed = step.others.length === 0 ? "" : ` Not taken: ${quoted(step.others)}.`;
      const without = step.fallback === null ? "" : ` The option named for when nobody answers is ${quoted([step.fallback])}.`;
      return { keyword: step.asks, note: step.answer ?? "no answer yet", whole: `A question: ${ended(step.asks)} ${step.answer === null ? `It has no answer yet.${without}` : `The answer: ${ended(step.answer)}${passed}`}` };
    }
    case "plan":
      return { keyword: "Plan", note: step.phases === 0 ? null : counted(step.phases, "phase"), whole: step.phases === 0 ? "The plan of the work was written." : `The plan of the work was written, in ${counted(step.phases, "phase")}.` };
    case "plan-changed":
      return { keyword: "Plan changed", note: step.round === null ? null : `after review ${String(step.round)}`, whole: step.round === null ? "The plan was changed after a review." : `The plan was changed after review round ${String(step.round)}.` };
    case "phase":
      return { keyword: `Phase ${String(step.number)}`, note: null, whole: `Phase ${String(step.number)}, built${step.says === null ? "." : `: ${ended(step.says)}`}` };
    case "review":
      return { keyword: `Review ${String(step.number)}`, note: step.problems.length === 0 ? "no problem" : counted(step.problems.length, "problem"), whole: reviewSays(step) };
    case "fixes":
      return { keyword: "Fixes", note: `${String(step.fixed)} fixed`, whole: `${counted(step.fixed, "problem")} of review round ${String(step.round)} ${was(step.fixed)} fixed: ${quoted(step.problems)}.` };
    case "sent-back": {
      const comments = step.count - step.checks;
      const what = [...(comments === 0 && step.checks > 0 ? [] : [counted(comments, "comment")]), ...(step.checks === 0 ? [] : [counted(step.checks, "check")])];
      const failed = step.checks === 0 ? [] : [`${String(step.checks)} failed ${step.checks === 1 ? "check" : "checks"}`];
      const whole = [...(comments === 0 && step.checks > 0 ? [] : [counted(comments, "comment")]), ...failed];
      return { keyword: "Sent back", note: what.join(", "), whole: `${inProse(whole)} ${step.from === "person" ? "from the person" : "from the pull request"} ${was(step.count)} sent back to be answered.` };
    }
    case "tests": {
      // "Failed" beside an inspection that cleared would read as a mistake of the inspection, where the work brought none of the failures.
      const note = step.onBase ? "no new failure" : step.outcome;
      const ended = `${step.outcome}${step.onBase ? ", only in tests that fail without this work too" : ""}.`;
      if (step.check !== null) return { keyword: "Check", note, whole: `The check “${step.check}” ${ended}` };
      return { keyword: "Tests", note, whole: `The broad gate, the run of all the tests, ${ended}` };
    }
    case "inspection": {
      const says = step.says === null ? "" : ` ${ended(step.says)}`;
      const outcome = { cleared: "The inspection cleared the work.", withheld: `The inspection did not clear the work.${says}`, undecided: `The inspection could not decide, and asks:${says}` }[step.outcome];
      return { keyword: "Inspection", note: step.outcome, whole: outcome };
    }
    default:
      return null;
  }
}
