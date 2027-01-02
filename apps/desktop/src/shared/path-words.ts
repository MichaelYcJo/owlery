// The words of the path: how a step of `protocol-path.ts#PathStep` is named to
// a person, once for whatever shows the path: the strip in a work item's view
// and in the previews of the lists, the lanes of the board of a milestone, and
// the drawing in a pull request's body.
// A step has a keyword and a short note, which its node shows, and one
// whole line, which the pointer, a screen reader and the keyboard's focus get.
//
// A person reads them who does not know the method. So a keyword and a note
// hold everyday words alone: no commit, no address and no word of the method,
// such as the name of a severity or of a check. The two are what says a step's
// kind and how it ended, since a colour never says it alone. The whole line
// says the rest, and names a review and the run of the tests as the window's
// other places do too: "round" and "broad gate". The one keyword that is not
// chosen here is a question's: its own words.
import type { CameBack, FixesStep, PathReturn, PathStep, ReviewStep, SentBackStep, TestsStep } from "./protocol-path";

/** How a step is said: its keyword, its note, or null where the keyword says all, and its whole line. */
export interface StepWords {
  keyword: string;
  note: string | null;
  whole: string;
}

/** The count with its noun, "1 problem" or "3 problems". */
export const counted = (count: number, noun: string): string => `${String(count)} ${noun}${count === 1 ? "" : "s"}`;

/** How many more questions stand open than the one that is said, as in " (and 2 more questions)", or nothing where there are none. */
export const moreQuestions = (more: number): string => (more > 0 ? ` (and ${counted(more, "more question")})` : "");

/** Words in prose: joined by commas, with "and" before the last. */
export const inProse = (words: readonly string[]): string => (words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words.at(-1) ?? ""}`);

/** The text ended as a sentence: with its own full stop, question mark or exclamation mark, or with a full stop. */
const ended = (text: string): string => (/[.!?…]$/u.test(text) ? text : `${text}.`);

/** The count as the subject of a sentence about some of `all`: "It" where there is one in all, "All" where they are all of more, and otherwise the count. */
const ofAll = (count: number, all: number): string => (count === all ? (all === 1 ? "It" : "All") : String(count));
const was = (count: number): string => (count === 1 ? "was" : "were");

/** The reviews that links name, each once, the lowest first: "round 6" or "rounds 6 and 8". */
function roundsOf(links: readonly { round: number }[]): string {
  const rounds = [...new Set(links.map(({ round }) => round))].sort((a, b) => a - b);
  return `${rounds.length === 1 ? "round" : "rounds"} ${inProse(rounds.map(String))}`;
}

/** Titles as a sentence's end quotes them. */
const quoted = (titles: readonly string[]): string => titles.map((title) => `“${title}”`).join(", ");

/** How many problems the links are of, a problem of two links once. */
const problemsOf = (links: readonly { problem: number }[]): number => new Set(links.map(({ problem }) => problem)).size;

/** The sentence of `count` of `all`, or none where the count is 0. */
const part = (count: number, all: number, says: string): string[] => (count === 0 ? [] : [`${ofAll(count, all)} ${says}`]);

/** How `all` of what was asked for ended, a sentence for each way. */
const endedSays = ({ fixed, putOff, putOffTo, rejected, open }: Pick<ReviewStep, "fixed" | "putOff" | "putOffTo" | "rejected" | "open">, all: number): string[] => [
  ...part(fixed, all, `${was(fixed)} fixed.`),
  ...part(putOff, all, `${was(putOff)} put off${putOffTo.length === 0 ? "" : ` to ${inProse(putOffTo)}`}.`),
  ...part(rejected, all, `${was(rejected)} turned down.`),
  ...part(open, all, `${open === 1 ? "is" : "are"} still open.`),
];

/** The sentence of the problems a later review found again. */
const cameBackSays = (cameBack: readonly CameBack[], all: number): string[] => part(problemsOf(cameBack), all, `came back in ${roundsOf(cameBack)}.`);

/** The links of a review's problems back to earlier ones, a sentence for each kind. A kind this build does not know is said to be one it does not know, and never as one of the others, which would say something false. */
function returnsSay(returns: readonly PathReturn[], all: number): string[] {
  const of = (how: PathReturn["how"]): PathReturn[] => returns.filter((link) => link.how === how);
  const [byFix, since] = [of("by-fix").filter(({ number }) => number !== null), of("by-fix").filter(({ number }) => number === null)];
  // Where another link of the problem names that review, the place it shares with one of its problems tells nothing new.
  const place = of("same-place").filter(({ problem, round }) => !returns.some((other) => other.how !== "same-place" && other.problem === problem && other.round === round));
  const unknown = returns.filter(({ how }) => !["again", "by-fix", "same-place"].includes(how));
  const [places, unknowns] = [problemsOf(place), problemsOf(unknown)];
  return [
    ...part(problemsOf(of("again")), all, `came back from ${roundsOf(of("again"))}.`),
    ...part(problemsOf(byFix), all, `came from the fixes of ${roundsOf(byFix)}.`),
    ...part(problemsOf(since), all, `came from a change made after ${roundsOf(since)}.`),
    ...part(places, all, `${places === 1 ? "is in the same place as a problem" : "are in the same place as problems"} of ${roundsOf(place)}.`),
    ...part(unknowns, all, `${unknowns === 1 ? "goes" : "go"} back to ${roundsOf(unknown)} in a way this version of Owlery does not know.`),
  ];
}

/** The whole line of a review. */
function reviewSays(step: ReviewStep): string {
  const { number, must, problems, returns, cameBack } = step;
  const all = problems.length;
  if (all === 0) return `Review round ${String(number)} found no problem.`;
  const grave = must === 0 ? "" : all === 1 ? ", which must be fixed" : must === all ? ", which must all be fixed" : `, ${String(must)} of which must be fixed`;
  return [`Review round ${String(number)} found ${counted(all, "problem")}${grave}.`, ...returnsSay(returns, all), ...endedSays(step, all), ...cameBackSays(cameBack, all), `${all === 1 ? "The problem" : "The problems"}: ${quoted(problems)}.`].join(" ");
}

/** How fixes are said. A failure's record may name no case, and a count of none would read as nothing fixed. */
function fixesSay({ answers, number, fixed, problems, cameBack }: FixesStep): Pick<StepWords, "note" | "whole"> {
  const back = problemsOf(cameBack);
  const note = fixed === 0 ? null : `${String(fixed)} fixed${back === 0 ? "" : back === fixed ? ", came back" : `, ${String(back)} came back`}`;
  const titles = problems.length === 0 ? "." : `: ${quoted(problems)}.`;
  const what = {
    review: `${counted(fixed, "problem")} of review round ${String(number)} ${was(fixed)} fixed${titles}`,
    tests: fixed === 0 ? "A failed run was answered with a fix." : `${counted(fixed, "case")} of a failed run ${was(fixed)} fixed${titles}`,
    "sent-back": `Of the comments sent back, ${String(fixed)} ${was(fixed)} fixed${titles}`,
  }[answers];
  return { note, whole: [what, ...cameBackSays(cameBack, fixed)].join(" ") };
}

/** How comments sent back are said, with the failed checks among them. */
function sentBackSays(step: SentBackStep): Pick<StepWords, "note" | "whole"> {
  const { from, count, checks, open } = step;
  const comments = count - checks;
  const spoken = (check: string): string[] => [...(comments === 0 && checks > 0 ? [] : [counted(comments, "comment")]), ...(checks === 0 ? [] : [counted(checks, check)])];
  const sent = `${inProse(spoken("failed check"))} ${from === "person" ? "from the person" : "from the pull request"} ${was(count)} sent back to be answered.`;
  return { note: [...spoken("check"), ...(open === 0 ? ["answered"] : [])].join(", "), whole: [sent, ...endedSays(step, count)].join(" ") };
}

/** What the record of a run names of the files git ignores, a sentence or two, or none. The whole line alone says it: most work changes such files, by its own runs of the tests, and a note on most runs would tell nothing and hide the ones that do. */
function ignoredSaid({ ignoredChanged, ignoredUnread }: TestsStep): string[] {
  if (ignoredChanged) return ["Files that git ignores, such as installed packages and build output, changed while an agent worked, so the run may have used one that no review saw. Its record says where.", ...(ignoredUnread ? ["Owlery did not check those files before and after every stage that could change them, so others may have changed unseen."] : [])];
  return ignoredUnread ? ["Owlery did not check the files that git ignores, such as installed packages and build output, before and after every stage that could change them, so some may have changed unseen."] : [];
}

/** Whether a run of the tests failed on this work's account, and not only where the base fails too. */
export const failedRun = ({ outcome, onBase }: TestsStep): boolean => outcome === "failed" && !onBase;

/** How a run of the tests is said. */
function testsSay(step: TestsStep): Pick<StepWords, "note" | "whole"> {
  const { outcome, check, onBase, rerun, failedIn, answer, notes } = step;
  // "Failed" beside an inspection that cleared would read as a mistake of the inspection, where the work brought none of the failures.
  const note = onBase ? "no new failure" : outcome === "failed" ? outcome : rerun ? "passed on a rerun" : notes ? "passed, with notes" : outcome;
  const files = failedIn === null ? "" : ` in ${counted(failedIn, "test file")}`;
  const ends = outcome === "failed" ? `failed${files}${onBase ? ", only in tests that fail without this work too" : ""}.` : "passed.";
  const atFirst = files === "" ? "It failed at first, and passed when it ran again." : `It failed at first${files}, which passed when ${failedIn === 1 ? "it" : "they"} ran again.`;
  const answered = { fixed: "A fix answered it.", rejected: "The answer to it made no change of the work.", open: "Nothing has answered it yet." };
  return {
    note,
    whole: [
      `${check === null ? "The broad gate, the run of all the tests," : `The check “${check}”`} ${ends}`,
      ...(rerun ? [atFirst] : []),
      ...(outcome === "passed" || onBase ? [] : [answer === null ? "Its record does not say what was done about it." : answered[answer]]),
      ...ignoredSaid(step),
      ...(notes ? ["Its record holds words about the run that Owlery does not read."] : []),
    ].join(" "),
  };
}

/** The most characters of an inspection's reason its whole line says. The press on the step opens the record, which holds all of it. */
const REASON = 200;

/** A text of at most `most` characters whole, and a longer one cut there, at the end of a word where one ends in the last fifth, with "…" after it. */
export function shortened(text: string, most: number): string {
  const letters = [...text];
  if (letters.length <= most) return text;
  const kept = letters.slice(0, most).join("");
  const word = letters[most] === " " ? kept.length : kept.lastIndexOf(" ");
  return `${(word > kept.length - most / 5 ? kept.slice(0, word) : kept).replace(/[\s.,;:]+$/u, "")}…`;
}

/** A reason as a whole line says it: ended as a sentence, or cut past `REASON`. */
const reasonSays = (says: string): string => ([...says].length > REASON ? shortened(says, REASON) : ended(says));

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
      return { keyword: "Plan changed", note: step.round === null ? null : `after review ${String(step.round)}`, whole: step.round === null ? "The plan was changed, and its record names no review it was changed after." : `The plan was changed after review round ${String(step.round)}.` };
    case "phase":
      return { keyword: `Phase ${String(step.number)}`, note: null, whole: `Phase ${String(step.number)}, built${step.says === null ? "." : `: ${ended(step.says)}`}` };
    case "review":
      return { keyword: `Review ${String(step.number)}`, note: step.problems.length === 0 ? "no problem" : counted(step.problems.length, "problem"), whole: reviewSays(step) };
    case "fixes":
      return { keyword: "Fixes", ...fixesSay(step) };
    case "sent-back":
      return { keyword: "Sent back", ...sentBackSays(step) };
    case "tests":
      return { keyword: step.check === null ? "Tests" : "Check", ...testsSay(step) };
    case "inspection": {
      const says = step.says === null ? null : reasonSays(step.says);
      const outcome = { cleared: "The inspection cleared the work.", withheld: `The inspection did not clear the work${says === null ? "." : `: ${says}`}`, undecided: `The inspection could not decide${says === null ? "." : `, and asks: ${says}`}` }[step.outcome];
      return { keyword: "Inspection", note: step.outcome, whole: outcome };
    }
    default:
      return null;
  }
}
