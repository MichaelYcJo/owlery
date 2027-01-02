// The creations the "New work item" form sent and the daemon has not answered,
// each with the opening of the form it was sent from and what the status line
// is to say of it. An answer closes the form, or is shown in it, only where
// the opening that asked still stands. A form the person opened since holds
// what they write now, so the status line says what came of the earlier
// creation, by its name. The module draws nothing and touches no page.
import { type BaseAnswer, lateSays } from "./view/form";
import { KEEP_FAILED } from "./view/create-choice";

/** A fetch of a base the form asked the daemon for: the base, the request, and what the window holds of its answer, null once the form's wait for one has passed. */
export interface BaseAsked {
  readonly base: string;
  readonly requestId: number;
  answer: BaseAnswer | null;
}

/** What a creation is known by once its opening is gone: the name it was sent with, the issues it hands over, none where it hands over none, and the fetch of its base, where the form asked for one. */
export interface CreationAsked {
  title: string;
  issues: readonly number[];
  fetch: BaseAsked | undefined;
}

/** What an answer to a creation does: whether the form closes, whether the work item's view comes in front, and what the status line says. */
export interface CreationMade {
  closes: boolean;
  shows: boolean;
  says: string;
}

/** What the status line says of a work item that was made while the person writes the next one. */
export function madeSays(title: string): string {
  return `The work item "${title}" was made.`;
}

/** The issues by their numbers, as a sentence names them. */
function issuesNamed(issues: readonly number[]): string {
  const named = issues.map((number) => `#${String(number)}`);
  return [named.slice(0, -1).join(", "), named.at(-1) ?? ""].filter((part) => part !== "").join(" and ");
}

/** What the status line says of a hand-over that was made once its form is gone. */
export function handedOverSays(issues: readonly number[]): string {
  return issues.length === 1 ? `Owlery made the work item of ${issuesNamed(issues)}.` : `Owlery made the work items of ${issuesNamed(issues)}.`;
}

/** What the status line says of a creation the daemon refused once its form is gone: which one, and why. */
export function notMadeSays({ title, issues }: Pick<CreationAsked, "title" | "issues">, refusal: string): string {
  return issues.length === 0 ? `The work item "${title}" was not made: ${refusal}` : `The hand-over of ${issuesNamed(issues)} was refused: ${refusal}`;
}

/** The creations of one form. */
export interface FormCreations {
  /** Notes that the form opened, and that no earlier opening stands any more. */
  opens(): void;
  /** The opening of the form that stands, or that stood last, for an answer that is not the daemon's to compare with. */
  opening(): number;
  /** Notes a creation the open form sends. A fetch of its base that is still unanswered is said by the status line once the creation is answered, and one the form has shown the answer of is not. */
  sent(requestId: number, asked: CreationAsked): void;
  /** Notes that the app could not keep the choice of "Open" made with a creation. */
  choiceNotKept(requestId: number): void;
  /** Takes the daemon's answer that a creation was made, `formOpen` being whether the form is open now, and `made` the name of the work item the answer carries, which an answer to a hand-over does not. Null for a request that is no creation of the form and carries no work item. */
  made(requestId: number, formOpen: boolean, now: number, made?: string): CreationMade | null;
  /** Takes the daemon's refusal of a creation: null for a request that is none of the form's, `form` where the opening that asked stands and shows it, and otherwise what the status line says. */
  refused(requestId: number, formOpen: boolean, refusal: string): "form" | { says: string } | null;
}

export function formCreations(): FormCreations {
  let opening = 0;
  const waiting = new Map<number, CreationAsked & { opening: number; choiceNotKept: boolean }>();
  // What the status line was told of earlier creations since the form opened. An answer to another request clears that line, and the person writes over it, so the line says it again once the form's own creation closes the form.
  let told: string[] = [];
  const join = (...said: readonly string[]): string => said.filter((each) => each !== "").join(" ");
  return {
    opens() {
      opening += 1;
      told = [];
    },
    opening: () => opening,
    sent(requestId, asked) {
      const { fetch } = asked;
      const unanswered = fetch !== undefined && (fetch.answer === null || fetch.answer === "awaited");
      waiting.set(requestId, { ...asked, fetch: unanswered ? fetch : undefined, opening, choiceNotKept: false });
    },
    choiceNotKept(requestId) {
      const creation = waiting.get(requestId);
      if (creation !== undefined) creation.choiceNotKept = true;
    },
    made(requestId, formOpen, now, made) {
      const creation = waiting.get(requestId);
      if (creation === undefined && made === undefined) return null;
      waiting.delete(requestId);
      const late = creation === undefined ? "" : join(creation.fetch === undefined ? "" : lateSays(creation.fetch.base, creation.fetch.answer, now), creation.choiceNotKept ? KEEP_FAILED : "");
      if (formOpen && creation?.opening === opening) return { closes: true, shows: true, says: join(...told, late) };
      const says = join(made === undefined ? handedOverSays(creation?.issues ?? []) : madeSays(made), late);
      if (formOpen) {
        told.push(says);
        return { closes: false, shows: false, says };
      }
      // No form stands, so the work item's view comes in front and names it. A hand-over opens no view.
      return { closes: false, shows: true, says: made === undefined ? says : late };
    },
    refused(requestId, formOpen, refusal) {
      const creation = waiting.get(requestId);
      if (creation === undefined) return null;
      waiting.delete(requestId);
      if (formOpen && creation.opening === opening) return "form";
      const says = notMadeSays(creation, refusal);
      if (formOpen) told.push(says);
      return { says };
    },
  };
}
