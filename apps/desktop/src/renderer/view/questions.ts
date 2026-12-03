// The questions, apart from the page that draws them: the section of the
// questions a work item is parked with and the answers its form sends, the
// question screen with the ready requests of a batch, its keys and the
// answers it sends, and the section of a work item's view that lists the
// questions of its batch. Like every module of this folder, it draws nothing.
import { inBatch, openInBatch, requestBatch, type RequestBatch } from "../../shared/batch";
import type { Look } from "../../shared/protocol";
import type { Question } from "../../shared/protocol-decisions";
import type { WorkItem } from "../../shared/protocol-work-item";
import { batchWait } from "../../shared/line-state";
import { ageOf } from "./words";
import { parkedWith, parkQuestions, questionsOf } from "../../shared/work-item-reads";
import { issueMark, lookedAt } from "./work-item";

export interface QuestionLine {
  /** The question's id, which its answer names it by. */
  id: number;
  asks: string;
  /** While the work item is parked, who asks, after "Asked by ", or empty where the record does not say. Empty once the questions are answered. */
  by: string;
  /** While the work item is parked, why the question is the person's, after "Grounds: ". Empty once the questions are answered. */
  grounds: string;
  /** While the work item is parked, the answers the asker names, each with what it implies and, for the question's default, the mark "Default". None once the questions are answered. */
  options: { label: string; implies: string; mark: string }[];
  /** The option chosen as the section is drawn: the question's default, or null where it has none and once the questions are answered. */
  chosen: number | null;
  /** The person's answer, or null while the question is open. */
  answer: string | null;
}

export interface AskedSection {
  /** "Waiting for your answer" while the work item is parked, and "Answered" afterwards. */
  head: string;
  /** For how long the questions have waited, as in "Asked 12 min ago", or have been answered, as in "Answered 3 min ago". Empty where the daemon sent no time. */
  age: string;
  /** Whether the section takes answers. */
  parked: boolean;
  /** What tells one drawing of the section from the next: it differs between two work items, two sets of questions of one, and a park and its answer. A view draws the section again only where it differs, so a field the person types in is not drawn over. */
  key: string;
  questions: QuestionLine[];
}

/**
 * The section of a work item's view that holds the questions it is parked
 * with and takes the person's answers, or after the answer lists each
 * question with its answer. It reads the questions that park alone: the
 * batch's are the question screen's and `batchSection`'s. While a question
 * that parks is open, the section holds the open ones and no other,
 * whatever the look holds.
 * After the answer it holds each answered question until the look holds
 * that question as answered for the work item: `look` is the look the
 * window holds, and while it holds none every answered question is listed.
 * Null once the look holds each as answered, for a work item whose record
 * holds no question that parks, and for a daemon of an earlier build, which
 * sends none.
 */
export function askedSection(workItem: WorkItem, now: number, look: Look | null): AskedSection | null {
  const open = parkedWith(workItem);
  const before = lookedAt(workItem, look);
  const seen = new Set(before ? questionsOf(before).flatMap(({ id, answer }) => (answer === null ? [] : [id])) : []);
  const shown = open ?? parkQuestions(workItem).filter(({ id }) => !seen.has(id));
  if (shown.length === 0) return null;
  const parked = open !== null;
  const times = shown.flatMap(({ since }) => (since === null ? [] : [since]));
  // The questions have waited since the first of them was read, and have all been answered since the last of them was.
  const age = times.length === 0 ? "" : `${parked ? "Asked" : "Answered"} ${ageOf(parked ? Math.min(...times) : Math.max(...times), now)} ago`;
  return {
    head: parked ? "Waiting for your answer" : "Answered",
    age,
    parked,
    key: `${workItem.id}:${parked ? "open" : "answered"}:${shown.map(({ id }) => id).join(",")}`,
    questions: shown.map((question) => (parked ? openLine(question) : { id: question.id, asks: question.asks, by: "", grounds: "", options: [], chosen: null, answer: question.answer })),
  };
}

/** An open question as a form that takes its answer draws it: who asks where the record says, its grounds, each option with the mark "Default" on the question's default, and that default chosen. A default that names no option of its question chooses none. */
function openLine({ id, asks, grounds, by, options, default: taken, answer }: Question): QuestionLine {
  const fallback = options.findIndex(({ label }) => label === taken);
  return {
    id,
    asks,
    by: by ? `Asked by ${by}` : "",
    grounds: `Grounds: ${grounds}`,
    options: options.map(({ label, implies }) => ({ label, implies, mark: label === taken ? "Default" : "" })),
    chosen: fallback >= 0 ? fallback : null,
    answer,
  };
}

/** A question of the batch as the question screen draws it: as a park's form draws an open question (`openLine`), and whether it takes the person's own words under "Another answer", which a question whose answer sets the route or a stage's model does not, since a route and a model are each an option's label. */
export interface BatchQuestionLine extends QuestionLine {
  other: boolean;
}

/** A ready request as the question screen lists it (`questionScreen`). */
export interface ScreenRequest {
  request: number;
  /** When the request became ready, from the time the daemon first read the last of its open questions, as in "Handed over 12 min ago", or "Handed over" where the daemon sent no time. */
  head: string;
  /** What tells one drawing of the request from the next: it differs between two requests and two sets of their open questions. The screen draws a request again only where it differs, so a choice and a typed answer stay. */
  key: string;
  /** Each work item of the request that holds an open question of its batch, in the order they were made, with those questions in the order of its record. */
  workItems: { id: number; title: string; issue: string; questions: BatchQuestionLine[] }[];
}

/** The question screen (`questionScreen`). */
export interface QuestionScreen {
  /** The sentence that counts, as in "3 questions for 2 work items", or "No question waits for you." where no request is listed. */
  head: string;
  requests: ScreenRequest[];
}

/** The latest time the daemon first read an open question of the batch of a request's work items at, or null where it sent none: when the request became ready. */
function readyAt(workItems: readonly WorkItem[]): number | null {
  const times = workItems.flatMap((workItem) => openInBatch(questionsOf(workItem)).flatMap(({ since }) => (since === null ? [] : [since])));
  return times.length > 0 ? Math.max(...times) : null;
}

/** The ready requests of the work items given (`batch.ts#requestBatch`), the one that became ready first first (`readyAt`), and among those with no time the lower request first. */
export function readyRequests(workItems: readonly WorkItem[]): RequestBatch<WorkItem>[] {
  const requests = [...new Set(workItems.flatMap(({ request }) => (request === null || request === undefined ? [] : [request])))];
  const at = (batch: RequestBatch<WorkItem>): number => readyAt(batch.workItems) ?? Number.POSITIVE_INFINITY;
  return requests
    .map((request) => requestBatch(workItems, request))
    .filter((batch) => batch.ready)
    .sort((a, b) => at(a) - at(b) || a.request - b.request);
}

/** What the sidebar says beside "Questions": how many requests are ready with an open question, or nothing where none is. */
export function questionsCount(workItems: readonly WorkItem[]): string {
  const ready = readyRequests(workItems).length;
  return ready > 0 ? String(ready) : "";
}

/**
 * The question screen, from the work items the window holds: each ready
 * request (`readyRequests`) with each of its work items that holds an open
 * question of its batch, its title, its issue's number where it has one, and
 * each such question as a form draws an open one (`openLine`), its default
 * chosen. The head counts the open questions and the work items that hold
 * them across the requests listed. A request that is not ready is not
 * listed.
 */
export function questionScreen(workItems: readonly WorkItem[], now: number): QuestionScreen {
  const requests = readyRequests(workItems).map((batch): ScreenRequest => {
    const asking = batch.workItems.flatMap((workItem) => {
      const open = openInBatch(questionsOf(workItem));
      return open.length === 0 ? [] : [{ id: workItem.id, title: workItem.title, issue: issueMark(workItem)?.text ?? "", questions: open.map((question) => ({ ...openLine(question), other: (question.sets ?? null) === null })) }];
    });
    const at = readyAt(batch.workItems);
    return { request: batch.request, head: at === null ? "Handed over" : `Handed over ${ageOf(at, now)} ago`, key: `${String(batch.request)}:${asking.map(({ id, questions }) => `${String(id)}=${questions.map((question) => question.id).join(",")}`).join(";")}`, workItems: asking };
  });
  const questions = requests.reduce((count, { workItems: asking }) => count + asking.reduce((more, { questions: open }) => more + open.length, 0), 0);
  const asking = requests.reduce((count, { workItems: listed }) => count + listed.length, 0);
  return { head: questions === 0 ? "No question waits for you." : `${String(questions)} ${questions === 1 ? "question" : "questions"} for ${String(asking)} ${asking === 1 ? "work item" : "work items"}`, requests };
}

/**
 * The answers an `answerBatch` carries for a request of the screen, one for
 * each of its open questions: for the question at each place of each work
 * item, `choices` holds the index of the option chosen, "other" where the
 * person chose to give another answer, or null where they chose nothing,
 * and `typed` the words in its field for another answer, each as
 * `answersFor` reads them for one work item.
 */
export function batchAnswers(request: Pick<ScreenRequest, "workItems">, choices: readonly (readonly (number | "other" | null)[])[], typed: readonly (readonly string[])[]): { workItemId: number; questionId: number; answer: string }[] {
  return request.workItems.flatMap(({ id, questions }, place) => answersFor(questions, choices[place] ?? [], typed[place] ?? []).map(({ questionId, answer }) => ({ workItemId: id, questionId, answer })));
}

/** The section of a work item's view that lists the questions of its batch (`batchSection`). */
export interface BatchSection {
  /** "Waiting for your answers" while a question of the work item's batch stands open, and "Answered in the batch" afterwards. */
  head: string;
  waiting: boolean;
  /** The request "Answer the questions" opens the question screen at, or null where the section holds no such button: once the questions are answered, and while the request is not ready, which the screen does not list. */
  opens: number | null;
  /** Each question with its answer, or null while it stands open. The section holds no field: the screen takes the answers. */
  questions: { id: number; asks: string; answer: string | null }[];
}

/**
 * The section of a work item's view that lists the questions of its batch:
 * while one of them stands open, the open ones, with no field, and the
 * request to open the question screen at where the request is ready
 * (`batchWait`, read from `workItems`, the work items the window holds);
 * afterwards each answered question with its answer, until the look holds
 * that question as answered for the work item, as a park's section lists
 * its answers (`askedSection`). Null once the look holds each as answered,
 * and for a work item that holds no question of the batch.
 */
export function batchSection(workItem: WorkItem, workItems: readonly WorkItem[], look: Look | null): BatchSection | null {
  const asked = questionsOf(workItem).filter(inBatch);
  const open = openInBatch(asked);
  if (open.length > 0) return { head: "Waiting for your answers", waiting: true, opens: batchWait(workItem, workItems)?.ready ? (workItem.request ?? null) : null, questions: open.map(({ id, asks }) => ({ id, asks, answer: null })) };
  const before = lookedAt(workItem, look);
  const seen = new Set(before ? questionsOf(before).flatMap(({ id, answer }) => (answer === null ? [] : [id])) : []);
  const shown = asked.filter(({ id }) => !seen.has(id));
  return shown.length === 0 ? null : { head: "Answered in the batch", waiting: false, opens: null, questions: shown.map(({ id, asks, answer }) => ({ id, asks, answer })) };
}

/**
 * What a key pressed on the question screen does: "send" sends the answers
 * of the request the keyboard stands in, "next" moves the keyboard to the
 * next question, and null leaves the key to the page. Return with the
 * Command key, or with Control on a keyboard without it (`mac`), and no
 * other modifier sends. Return with no modifier in a field for another
 * answer (`on` `field`) moves on, and so does Tab with no modifier on an
 * option (`on` `option`); Tab on "Another answer" (`on` `other`) is the
 * page's, so it reaches that answer's field. During a composition no key is
 * the screen's: the event says so, or its key code is 229, the code of a
 * key the input source took, so the field keeps what was composed.
 */
export function questionKey(key: { key: string; shift: boolean; ctrl: boolean; alt: boolean; meta: boolean; isComposing: boolean; keyCode: number }, on: "option" | "other" | "field" | null, mac: boolean): "send" | "next" | null {
  if (key.isComposing || key.keyCode === 229) return null;
  const command = mac ? key.meta && !key.ctrl : key.ctrl && !key.meta;
  if (key.key === "Enter" && command && !key.shift && !key.alt) return "send";
  const plain = !key.meta && !key.ctrl && !key.alt && !key.shift;
  if (!plain) return null;
  if (key.key === "Enter" && on === "field") return "next";
  return key.key === "Tab" && on === "option" ? "next" : null;
}

/**
 * The answers an `answerQuestions` carries, one for each question of the
 * section: for the question at each place, `choices` holds the index of the
 * option the person chose, "other" where they chose to give another answer,
 * or null where they chose nothing, and `typed` the words in its field for
 * another answer. An option gives its label, "other" the words as typed,
 * and nothing chosen, or a choice that names no option, an empty answer,
 * which the daemon refuses with the question's number.
 */
export function answersFor(questions: readonly Pick<QuestionLine, "id" | "options">[], choices: readonly (number | "other" | null)[], typed: readonly string[]): { questionId: number; answer: string }[] {
  return questions.map(({ id, options }, place) => {
    const choice = choices[place] ?? null;
    return { questionId: id, answer: choice === "other" ? (typed[place] ?? "") : choice === null ? "" : (options[choice]?.label ?? "") };
  });
}
