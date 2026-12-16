// The words of the control in a work item's view that retries its stopped
// pull request stage (#1374): whether it stands, read from the work item
// alone by the rule the daemon judges a press by
// (`../../shared/pull-request-retry.ts`), its one sentence, which names the
// stage's failure and the cleared commit, the button's label while a press is
// under way, and the daemon's refusal of the last press. Like every module of
// this folder, it draws nothing: `../pull-request-retry.ts` draws it.
import { pullRequestRetry } from "../../shared/pull-request-retry";
import type { WorkItem } from "../../shared/protocol-work-item";

/** The button's label. */
export const RETRY_LABEL = "Retry pull request";

/** The button's label while a press is under way. */
export const RETRYING_LABEL = "Retrying…";

/** What the control shows: the button's label and whether it takes a press, its sentence, and the daemon's refusal of the last press, empty where none stands. */
export interface RetryShown {
  label: string;
  enabled: boolean;
  says: string;
  answer: string;
}

/** What the press is doing: whether the daemon has not answered a press of the work item yet, and the sentence it refused the last one with, or null. */
export interface RetryPress {
  pressing: boolean;
  answer: string | null;
}

/**
 * The control's words for the work item, or null where it offers no retry
 * (`pullRequestRetry`), so the control does not stand. The sentence says that
 * the pull request stage stopped, with the failure of the chain's newest
 * stage where it names one, and that a press runs the stage again at the
 * cleared commit. While a press waits for the daemon's answer the button
 * reads "Retrying…" and takes no press, and the daemon's refusal of the last
 * press stands under it until the next.
 */
export function pullRequestRetryShown(workItem: WorkItem, press: RetryPress): RetryShown | null {
  const offer = pullRequestRetry(workItem);
  if (!("commit" in offer)) return null;
  const failure = workItem.chain?.stages.at(-1)?.failure ?? null;
  const why = failure === null ? "" : ` (${failure.replace(/\.+$/u, "")})`;
  const says = `The pull request stage stopped where it failed${why}, and a press runs it again at the cleared commit \`${offer.commit.slice(0, 7)}\`.`;
  return { label: press.pressing ? RETRYING_LABEL : RETRY_LABEL, enabled: !press.pressing, says, answer: press.answer ?? "" };
}
