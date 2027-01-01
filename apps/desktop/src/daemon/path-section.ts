// The section of a pull request's body that carries the work item's path as a
// drawing: one flowchart in Mermaid, which GitHub draws, folded until a reader
// opens it. The steps are `protocol-path.ts#WorkPath`'s, the nodes
// `path-short.ts`'s and the words `path-words.ts`'s. This module judges no
// step: it says how the drawing is written.
//
// A mail and `gh` show the source itself. So a step, or a group of
// steps, is one line of it, in the order of the path, with its words as the
// window says them, but for a question nobody answered (`stepText`,
// `nodeText`).
//
// A question and an answer are a person's or a model's own words, and any text
// of a record may hold what the drawing's language, Markdown or HTML reads.
// Each such sign is written as an entity (`drawnText`), so the text is drawn
// as it reads and is nothing else. In the body it stands in a fence, where
// GitHub reads no reference. A merge by squash can take the whole body into a
// commit's message, where no fence counts, so no `#` stands before a number,
// no `@` before a name and no address whole.
import { everyNode, noteOf, type PathNode, shortNodes } from "../shared/path-short";
import { counted, shortened, stepWords } from "../shared/path-words";
import type { PathReturn, PathStep, WorkPath } from "../shared/protocol-path";
import type { WorkItem } from "../shared/protocol-work-item";
import type { RecordPlace } from "./record-source";
import { readWorkPath } from "./work-path-reads";

/** The line that opens the body's section of the path, alone on its line. No check reads it. */
export const PATH_OPEN = "<!-- owlery:path -->";

/** The line that closes the body's section of the path. */
export const PATH_CLOSE = "<!-- /owlery:path -->";

/** The most steps the drawing holds one by one, the route left out of the count as `path-short.ts` leaves it out. A longer path is drawn in its short form. */
const WHOLE_STEPS = 60;

/** The most characters of a drawing, and the most lines between its nodes, that GitHub's viewer draws. Past either it shows an error in the drawing's place. Both are Mermaid's defaults, as the viewer GitHub served on 2026-12-31 held them. */
const DRAWN_CHARS = 50_000;
const DRAWN_LINES = 500;

/** The most characters of a question and of its answer, or of the default named in its place, the drawing shows, but where a question names a group, since a frame can ask in a whole paragraph. The record holds all of both. */
const ASKS_DRAWN = 80;
const ANSWER_DRAWN = 40;

/** The signs written as entities, by the name HTML gives each. Mermaid writes an entity as `#name;`. HTML has no name for `~` and for the hyphen, so each is written as the sign that looks like it. */
const NAMES: Readonly<Record<string, string>> = { '"': "quot", "#": "num", "&": "amp", ";": "semi", "<": "lt", ">": "gt", "@": "commat", "`": "grave", "\\": "bsol", "|": "vert", "[": "lbrack", "]": "rbrack", "{": "lbrace", "}": "rbrace", "*": "ast", _: "lowbar", "~": "sim", "^": "Hat", "%": "percnt", $: "dollar", ":": "colon", ".": "period", ")": "rpar", "+": "plus", "-": "hyphen" };

/**
 * What is written as an entity: each sign that opens or ends something in a
 * quoted text of Mermaid, in Markdown or in HTML, wherever it stands; and the
 * signs that do so at one place alone, which stay as they are elsewhere so
 * that the source reads: a colon with no blank behind it, as in an address,
 * the full stop of `www.`, the hyphen of `GH-12`, and what makes a list of a
 * text that opens with it, as `1.`, `1)`, `-` and `+` do.
 */
const SIGNS = /["#&;<>@`\\|[\]{}*_~^%$]|:(?! )|(?<=www)\.|(?<=GH)-(?=[0-9])|(?<=^[0-9]+)[.)]|^[-+]/giu;

/** A text as a label of the drawing holds it: on one line, with each sign of `SIGNS` as its entity. */
export const drawnText = (text: string): string =>
  text
    .replace(/[\s\p{Cc}]+/gu, " ")
    .trim()
    .replace(SIGNS, (sign) => `#${NAMES[sign] ?? ""};`);

/** A step in one line, its question and its answer cut. A question nobody answered says so without the window's "yet", which reads in a body as work that waits, and names the default where the path holds one, which the window says in the whole line beside the node. */
function stepText(step: PathStep, answered: boolean): string {
  const words = stepWords(step);
  if (words === null) return "";
  const { keyword, note } = words;
  if (step.kind !== "question") return drawnText(note === null ? keyword : `${keyword}: ${note}`);
  const asks = drawnText(shortened(keyword, ASKS_DRAWN));
  if (answered) return asks;
  const says = step.answer !== null ? shortened(step.answer, ANSWER_DRAWN) : `no answer${step.fallback === null ? "" : `, default “${shortened(step.fallback, ANSWER_DRAWN)}”`}`;
  return `${asks} (${drawnText(says)})`;
}

/** The answer of the question a node is, which the line to the next node says, or null. */
function answerOf({ steps, group }: PathNode): string | null {
  const [step] = steps;
  return group === null && step?.kind === "question" && step.answer !== null ? drawnText(shortened(step.answer, ANSWER_DRAWN)) : null;
}

/** The node as the drawing's language writes it. A question, an inspection and a group each have a shape of their own, and the words say all of it too. A part that merged and the steps of no known order list their steps where `lists` says so, one under the other. The note of a group counts the questions nobody answered as questions with no answer and never as open, which reads in a body as work that waits. */
function nodeText(node: PathNode, id: string, answered: boolean, lists: boolean): string {
  const [step] = node.steps;
  if (node.group === null && step !== undefined) {
    const text = stepText(step, answered);
    if (step.kind === "question") return `${id}{{"${text}"}}`;
    return step.kind === "inspection" ? `${id}(["${text}"])` : `${id}["${text}"]`;
  }
  const inside = lists ? node.steps.map((each) => stepText(each, false)) : [];
  const note = noteOf(node.own ?? null, node.steps, "with no answer");
  return `${id}[["${[drawnText(note === null ? node.keyword : `${node.keyword}: ${note}`), ...inside.map((each) => `· ${each}`)].join("<br>")}"]]`;
}

/** What a link back is labelled with, or null for one the words say nothing of: one of a kind this build does not know, and a shared place where another link of the problem names that review. */
function returnSays(link: PathReturn, all: readonly PathReturn[]): string | null {
  switch (link.how) {
    case "again":
      return "came back";
    case "by-fix":
      return link.number === null ? "changed since" : "from its fixes";
    case "same-place":
      return all.some(({ how, problem, round }) => how !== "same-place" && problem === link.problem && round === link.round) ? null : "same place";
    default:
      return null;
  }
}

/** The lines back from a node to an earlier one, one for each pair of nodes: from a review to each review a problem of it goes back to, and from a change of the plan to the plan. */
function returnLines(nodes: readonly PathNode[]): string[] {
  const at = (found: (step: PathStep) => boolean): number => nodes.findIndex(({ steps }) => steps.some(found));
  const plan = at(({ kind }) => kind === "plan");
  const pairs = new Map<string, Set<string>>();
  const back = (from: number, to: number, says: string | null): void => {
    if (to < 0 || from === to) return;
    const pair = `${String(from)} ${String(to)}`;
    const said = pairs.get(pair) ?? new Set();
    if (says !== null) said.add(says);
    pairs.set(pair, said);
  };
  for (const [from, { steps }] of nodes.entries()) {
    for (const step of steps) {
      if (step.kind === "plan-changed") back(from, plan, null);
      if (step.kind !== "review") continue;
      for (const link of step.returns) back(from, at((other) => other.kind === "review" && other.number === link.round), returnSays(link, step.returns));
    }
  }
  return [...pairs].map(([pair, said]) => {
    const [from, to] = pair.split(" ").map((index) => idOf(Number(index)));
    return `${from ?? ""} -.->${said.size === 0 ? "" : `|"${[...said].join(", ")}"|`} ${to ?? ""}`;
  });
}

const idOf = (index: number): string => `s${String(index + 1)}`;

/** The drawing of the nodes, one line for each with the line that leads to it, then the lines back; or null where GitHub would not draw it. The steps of no known order stand last, and no line leads to them. */
function drawing(nodes: readonly PathNode[], lists: boolean): string | null {
  const joins = (index: number): boolean => nodes[index] !== undefined && nodes[index].group !== "unplaced";
  const steps = nodes.map((node, index) => {
    const says = nodeText(node, idOf(index), joins(index + 1) && answerOf(node) !== null, lists);
    const before = nodes[index - 1];
    if (before === undefined) return says;
    const answer = answerOf(before);
    return `${idOf(index - 1)} ${joins(index) ? `-->${answer === null ? "" : `|"${answer}"|`}` : "~~~"} ${says}`;
  });
  const lines = [...steps, ...returnLines(nodes)];
  const text = ["flowchart TD", ...lines.map((line) => `  ${line}`)].join("\n");
  return text.length > DRAWN_CHARS || lines.length > DRAWN_LINES ? null : text;
}

/** What the closed section says: how many phases, reviews and problems the path holds, and how the last inspection the drawing shows ended, where the order of every inspection is known. */
function summarySays(path: WorkPath): string {
  const { unplaced } = path;
  const placed = everyNode(path).flatMap(({ group, steps }) => (group === "unplaced" ? [] : steps));
  const all = [...placed, ...unplaced];
  const reviews = all.flatMap((step) => (step.kind === "review" ? [step] : []));
  const problems = reviews.reduce((sum, review) => sum + review.problems.length, 0);
  const phases = all.filter(({ kind }) => kind === "phase").length;
  const inspection = unplaced.some(({ kind }) => kind === "inspection") ? undefined : placed.findLast((step) => step.kind === "inspection");
  const said = [
    ...(phases === 0 ? [] : [counted(phases, "phase")]),
    ...(reviews.length === 0 ? [] : [counted(reviews.length, "review"), problems === 0 ? "no problem found" : `${counted(problems, "problem")} found`]),
    ...(inspection === undefined ? [] : [`inspection ${inspection.outcome}`]),
  ];
  return `The path of this work${said.length === 0 ? "" : `: ${said.join(", ")}`}`;
}

/**
 * The section of the path, between its two marker lines, or null where there
 * is nothing to draw or GitHub would not draw it. It is drawn whole up to
 * `WHOLE_STEPS` steps, those of the two groups counted one by one, and in its
 * short form past them.
 */
export function pathSection(path: WorkPath | null): string | null {
  if (path === null) return null;
  const { steps, earlier, unplaced, unread } = path;
  const whole = [...steps, ...earlier, ...unplaced].filter(({ kind }) => kind !== "route").length <= WHOLE_STEPS;
  const nodes = everyNode(path);
  if (nodes.length === 0) return null;
  const drawn = (whole ? drawing(nodes, true) : null) ?? drawing(shortNodes(path), false);
  if (drawn === null) return null;
  const missing = unread.length === 0 ? [] : [`Owlery could not read ${counted(unread.length, "record")} of this work whole.`, ""];
  return [PATH_OPEN, "<details>", `<summary>${summarySays(path)}</summary>`, "", "```mermaid", drawn, "```", "", ...missing, "</details>", PATH_CLOSE].join("\n");
}

/**
 * The section of the path as the records at the commit `head` give it. Where
 * git does not answer it is null, with why in the log: the body then goes
 * without the drawing, since the pull request does not wait for a picture.
 */
export async function pathSectionAt(base: Pick<WorkItem, "baseBranch" | "baseCommit">, place: RecordPlace, head: string): Promise<string | null> {
  try {
    return pathSection(await readWorkPath({ ...base, branch: null }, place, head));
  } catch (error) {
    console.error(`the path of the work at ${head.slice(0, 7)} was not read for a pull request's body: ${error instanceof Error ? error.message : String(error)}`);
    return null;
  }
}

/** A body that ends its last line, with the section of the path below it where the two hold no more than `limit` UTF-16 code units, and as it was otherwise. */
export const withPathBelow = (body: string, section: string | null, limit: number): string => (section === null || body.length + section.length + 2 > limit ? body : `${body}\n${section}\n`);
