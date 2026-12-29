// What GitHub gives of a check that failed at a followed pull request's head
// (`frame/design.md` H3 of #70): the reads of it through the person's `gh`,
// at the head commit's whole id the event holds and never at a branch's or a
// reference's name; the text they compose and its bound; its keeping in the
// run folder, so a later daemon answers the same, and its read back; and the
// answer to a client's `readCheckOutput`, and what it holds of a check the
// person handed to the crafter at the pass's start (`handedFailure`). The subject of these
// reads (`daemon-check-output.ts#CheckOutputSubject`) reads an event's output once
// (`check-failures.ts#failuresAfter`), keeps what it gives, and removes the
// text of each event that no longer stands.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import { type FailedCheck, INSPECTION_CHECK, type PullRequest } from "../shared/protocol-github";
import { seenText } from "../shared/unseen-text";
import { GATE_OUTPUT_CHARS, outputCut } from "./gate";
import { writeWholeFile } from "./whole-file";

/** How many of the last characters of a failure's text the daemon keeps: the bound of a broad gate's output. */
export const CHECK_OUTPUT_CHARS = GATE_OUTPUT_CHARS;

/** The folder of the run folder that holds the texts, one folder for each work item. */
export const CHECK_OUTPUT_FOLDER = "check-output";

/** How many entries one page of GitHub's REST answers holds at most, which each list asks for. */
const PAGE = 100;

/** The name GitHub's REST answers give the app of a check run its own Actions ran, or a workflow posted through GitHub's API. */
const ACTIONS_APP = "github-actions";

/** The address GitHub gives a check run that is a job of a run of its Actions, `https://<host>/<owner>/<name>/actions/runs/<run>/job/<id>`, the one kind of check run that has a log; a check run a workflow posts through GitHub's API is addressed `https://<host>/<owner>/<name>/runs/<id>` and has none (`frame/design.md` G3 of #1387). */
const JOB_ADDRESS = /^https?:\/\/[^/]+\/[^/]+\/[^/]+\/actions\/runs\/\d+\/job\/\d+(?:[/?#]|$)/u;

/** A call of the person's `gh`: its group, as `api` or `run`, the call, the arguments after it, and whether what it printed is kept from its end, giving what it printed. It throws where the call did not end well (`github.ts#ghCall`). */
export type GhRead = (group: "api" | "run", call: string, args: readonly string[], keepEnd?: boolean) => Promise<string>;

/** The host, the owner and the name of the repository of a pull request's address, as `https://github.com/owner/project/pull/12` names them. It throws where the address names none. */
export function repositoryOf(url: string): { host: string; owner: string; name: string } {
  const match = /^https?:\/\/([^/]+)\/([^/]+)\/([^/]+)\/pull\/\d+\/?$/u.exec(url);
  if (match === null) throw new Error(`the address ${url} names no pull request of a repository`);
  const [, host = "", owner = "", name = ""] = match;
  return { host, owner, name };
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/** A text value, or null where the value is none. */
const textOr = (value: unknown): string | null => (typeof value === "string" ? value : null);

/** The JSON of what a call printed, which throws, naming what it read, where the text holds none of the shape `shape` reads. */
function parsed<T>(text: string, what: string, shape: (value: unknown) => T | null): T {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    value = undefined;
  }
  const read = value === undefined ? null : shape(value);
  if (read === null) throw new Error(`gh api printed no ${what} Owlery reads`);
  return read;
}

/** A check run as GitHub's REST answer gives it, with what the text is composed from. */
export interface CheckRun {
  id: number;
  name: string;
  links: string[];
  app: string | null;
  title: string | null;
  summary: string | null;
  text: string | null;
  annotations: number;
}

/** The check runs of a commit's REST answer, or null where it holds no list of them: a run with no whole id or no name is left out. */
export function checkRunsOf(value: unknown): CheckRun[] | null {
  if (!isRecord(value) || !Array.isArray(value.check_runs)) return null;
  return value.check_runs.flatMap((run): CheckRun[] => {
    if (!isRecord(run) || typeof run.id !== "number" || !Number.isSafeInteger(run.id) || typeof run.name !== "string") return [];
    const output = isRecord(run.output) ? run.output : {};
    const links = [run.details_url, run.html_url].filter((link): link is string => typeof link === "string");
    const count = output.annotations_count;
    return [{ id: run.id, name: run.name, links, app: isRecord(run.app) ? textOr(run.app.slug) : null, title: textOr(output.title), summary: textOr(output.summary), text: textOr(output.text), annotations: typeof count === "number" ? count : 0 }];
  });
}

/** The annotations at the level `failure` of a check run's REST answer, each as its path, its line where GitHub gives one, and its message, or null where the answer is no list. */
export function failureAnnotationsOf(value: unknown): string[] | null {
  if (!Array.isArray(value)) return null;
  return value.flatMap((entry): string[] => {
    if (!isRecord(entry) || entry.annotation_level !== "failure" || typeof entry.message !== "string") return [];
    const line = typeof entry.start_line === "number" ? `:${String(entry.start_line)}` : "";
    return [`${textOr(entry.path) ?? ""}${line}: ${entry.message}`];
  });
}

/** The commit statuses of a commit's combined REST answer, each as its context, its description and its address, or null where it holds no list of them. */
export function statusesOf(value: unknown): { context: string; description: string | null; link: string | null }[] | null {
  if (!isRecord(value) || !Array.isArray(value.statuses)) return null;
  return value.statuses.flatMap((status) => (isRecord(status) && typeof status.context === "string" ? [{ context: status.context, description: textOr(status.description), link: textOr(status.target_url) }] : []));
}

/** The one entry of a list that is the event's check: the one whose address is the event's, where the event has one and an entry gives it, and otherwise the first of the event's name. */
function matched<T>(entries: readonly T[], event: Pick<FailedCheck, "name" | "link">, links: (entry: T) => readonly string[], name: (entry: T) => string): T | undefined {
  const { link } = event;
  return (link === null ? undefined : entries.find((entry) => links(entry).includes(link))) ?? entries.find((entry) => name(entry) === event.name);
}

/** A text with the terminal's colour codes and other control sequences that open with an escape taken out, as a log of GitHub's Actions holds them. */
export function plainText(text: string): string {
  return text.replace(/\u001b\[[0-?]*[ -/]*[@-~]/gu, "");
}

/** The parts of a failure's text, each where it holds more than white space, in the order given, with a blank line between two parts. */
export function composed(parts: readonly (string | null)[]): string {
  return parts.filter((part): part is string => part !== null && part.trim() !== "").join("\n\n");
}

/** What a read of a failure gives (`readCheckOutput`): its text, empty where GitHub gives none, and its title (`FailedCheck.title`): the title of the output of the check run it matched, or the description of the commit status it matched, as Owlery's check posts its result's title there (`frame/design.md` H3 of #1640), and null where the run's output or the status has none, or where it matched neither. */
export interface CheckOutputRead {
  text: string;
  title: string | null;
}

/**
 * Reads what GitHub gives of the event's failure, at the pull request's
 * address `url`, through `gh`, and gives its text, empty where GitHub gives
 * none, with its title. It lists the check runs of the event's name at the
 * event's head, and takes the check run of the event's address, or of its
 * name where no address matches. Where it takes none, it reads the commit's
 * statuses, and the status of the event's address, or of its name where no
 * address matches (`matched`), gives its description as the text and as the
 * title. For the check `INSPECTION_CHECK` the statuses come before a check
 * run of its name that is not of the event's address, since Owlery's check
 * posts its verdict as a commit status and an earlier release's check posted
 * a check run of that name (`frame/design.md` H3 of #1640), and that check
 * run is taken only where no status matches. A check run taken gives its
 * output's title, summary and text, each of its annotations at the level
 * `failure` where it counts any, and, where it is a job of a run of GitHub's
 * Actions, its app GitHub's Actions and an address of it a job's
 * (`JOB_ADDRESS`), the log of its failed steps as `gh run view --job <id>
 * --log-failed` prints it, kept from its end, its control sequences taken out
 * (`plainText`). A check run a workflow posted through GitHub's API, as the
 * check of an Owlery release that posted `inspection` as a check run did, is
 * no job and has no log, and none is asked for. Where neither matches, the
 * text is empty and there is no title. It throws where a call fails or an
 * answer does not read.
 */
export async function readCheckOutput(gh: GhRead, url: string, event: Pick<FailedCheck, "name" | "link" | "head">): Promise<CheckOutputRead> {
  const { host, owner, name } = repositoryOf(url);
  const repository = `repos/${owner}/${name}`;
  const runs = parsed(await gh("api", `${repository}/commits/${event.head}/check-runs?check_name=${encodeURIComponent(event.name)}&per_page=${String(PAGE)}`, ["--hostname", host]), "check runs", checkRunsOf);
  const { link } = event;
  const linked = link === null ? undefined : runs.find((each) => each.links.includes(link));
  const named = runs.find((each) => each.name === event.name);
  // The check `inspection` posts its verdict as a commit status, which comes before a check run of its name that an earlier release's check posted.
  let run = linked ?? (event.name === INSPECTION_CHECK ? undefined : named);
  if (run === undefined) {
    const statuses = parsed(await gh("api", `${repository}/commits/${event.head}/status?per_page=${String(PAGE)}`, ["--hostname", host]), "statuses", statusesOf);
    const status = matched(statuses, event, (each) => (each.link === null ? [] : [each.link]), (each) => each.context);
    run = named;
    if (status !== undefined || run === undefined) return { text: composed([status?.description ?? null]), title: status?.description ?? null };
  }
  const annotations = run.annotations > 0 ? parsed(await gh("api", `${repository}/check-runs/${String(run.id)}/annotations?per_page=${String(PAGE)}`, ["--hostname", host]), "annotations", failureAnnotationsOf) : [];
  // The failure stands at the log's end, so the log is kept from its end where it passes what one call keeps.
  const job = run.app === ACTIONS_APP && run.links.some((link) => JOB_ADDRESS.test(link));
  const log = job ? plainText(await gh("run", "view", ["--job", String(run.id), "--log-failed", "--repo", `${host}/${owner}/${name}`], true)) : null;
  return { text: composed([run.title, run.summary, run.text, ...annotations, log]), title: run.title };
}

/** The last `chars` characters of a text, less the second half of a character the cut would leave at its start. */
export function lastChars(text: string, chars = CHECK_OUTPUT_CHARS): string {
  if (text.length <= chars) return text;
  const cut = text.slice(-chars);
  const first = cut.charCodeAt(0);
  // A character outside the basic plane is two of a string's, and the second of the two alone is no character.
  return first >= 0xdc00 && first <= 0xdfff ? cut.slice(1) : cut;
}

/** The name of the file of an event's text within its work item's folder: the event's name and head, hashed, since a name may hold any character. */
export function outputFileName(event: Pick<FailedCheck, "name" | "head">): string {
  return `${createHash("sha256").update(JSON.stringify([event.name, event.head])).digest("hex")}.txt`;
}

/**
 * The texts of the failed-check events the daemon keeps: in the run folder,
 * under `CHECK_OUTPUT_FOLDER`, one folder for each work item and one file
 * for each event, readable by the user alone and written whole, so a daemon
 * started later answers the same; and in memory for a daemon given no run
 * folder. A write, a read or a removal that fails is logged.
 */
export class KeptOutputs {
  private readonly memory = new Map<number, Map<string, string>>();

  constructor(private readonly runDir: string | undefined) {}

  private folder(workItemId: number): string | undefined {
    return this.runDir === undefined ? undefined : join(this.runDir, CHECK_OUTPUT_FOLDER, String(workItemId));
  }

  /** Keeps the last `CHECK_OUTPUT_CHARS` characters of an event's text, and gives what the event's `output` reads then: `kept`, `none` for a text that is empty, which nothing keeps, or null where the write failed. */
  keep(workItemId: number, event: Pick<FailedCheck, "name" | "head">, text: string): "kept" | "none" | null {
    if (text === "") return "none";
    const kept = lastChars(text);
    const folder = this.folder(workItemId);
    if (folder === undefined) {
      const texts = this.memory.get(workItemId) ?? new Map<string, string>();
      texts.set(outputFileName(event), kept);
      this.memory.set(workItemId, texts);
      return "kept";
    }
    try {
      mkdirSync(folder, { recursive: true, mode: 0o700 });
      writeWholeFile(join(folder, outputFileName(event)), kept);
      return "kept";
    } catch (error) {
      console.error(`the output of the failed check "${event.name}" of work item ${String(workItemId)} was not written: ${error instanceof Error ? error.message : String(error)}`);
      return null;
    }
  }

  /** The text kept of an event, or null where none is. */
  read(workItemId: number, event: Pick<FailedCheck, "name" | "head">): string | null {
    const folder = this.folder(workItemId);
    if (folder === undefined) return this.memory.get(workItemId)?.get(outputFileName(event)) ?? null;
    try {
      return readFileSync(join(folder, outputFileName(event)), "utf8");
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") console.error(`the output of the failed check "${event.name}" of work item ${String(workItemId)} was not read: ${error instanceof Error ? error.message : String(error)}`);
      return null;
    }
  }

  /** Removes each text kept of a work item whose event is none of the events given: one that cleared, one of an earlier run of a check at the same head, whose file a later run's event is named for and which a caller leaves out by giving the events whose output is `kept`, and one of a pull request a later store replaced with another pull request or with one whose event of the check no longer stands. */
  keepOnly(workItemId: number, events: readonly Pick<FailedCheck, "name" | "head">[]): void {
    const standing = new Set(events.map(outputFileName));
    const folder = this.folder(workItemId);
    if (folder === undefined) {
      for (const file of this.memory.get(workItemId)?.keys() ?? []) if (!standing.has(file)) this.memory.get(workItemId)?.delete(file);
      return;
    }
    try {
      for (const file of readdirSync(folder)) if (!standing.has(file)) rmSync(join(folder, file), { force: true });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") console.error(`the outputs of the failed checks of work item ${String(workItemId)} were not removed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /** Removes every text kept of a work item: where it leaves the lists, or its id is given to a new one. */
  drop(workItemId: number): void {
    this.memory.delete(workItemId);
    const folder = this.folder(workItemId);
    if (folder === undefined) return;
    try {
      rmSync(folder, { recursive: true, force: true });
    } catch (error) {
      console.error(`the outputs of the failed checks of work item ${String(workItemId)} were not removed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

/**
 * The answer to a client's `readCheckOutput` (`frame/design.md` H2 of #70):
 * the event's name, head and `since` and the text kept of it (`read`), with `cut`
 * where the text is as long as the bound; or an `error` with its sentence for
 * an id the daemon lists no work item under (`pullRequest` undefined), for a
 * work item whose stored pull request holds no event of that name, and for
 * an event whose `output` is not `kept` or whose text is gone.
 */
export function checkOutputAnswer(message: Extract<ClientMessage, { type: "readCheckOutput" }>, pullRequest: PullRequest | null | undefined, read: (event: FailedCheck) => string | null): ServerMessage {
  const { requestId, workItemId, name } = message;
  const refused = (sentence: string): ServerMessage => ({ type: "error", requestId, message: sentence });
  if (pullRequest === undefined) return refused(`Owlery lists no work item ${String(workItemId)}.`);
  const event = pullRequest?.failedChecks?.find((each) => each.name === name);
  if (event === undefined) return refused(`The pull request of work item ${String(workItemId)} holds no failed check named "${name}".`);
  if (event.output === "none") return refused(`GitHub gave no text of the failed check "${name}".`);
  if (event.output === "unread") return refused(`Owlery has not read the text of the failed check "${name}" yet.`);
  const text = read(event);
  if (text === null) return refused(`Owlery no longer keeps the text of the failed check "${name}".`);
  return { type: "checkOutput", requestId, workItemId, name, head: event.head, since: event.since, text, cut: outputCut(text, CHECK_OUTPUT_CHARS) };
}

/** What the daemon holds of a failed check a batch hands to the crafter, at the pass's start: the text it keeps, with whether it cut its start, or why it holds none: `none` where GitHub gave no text, `unread` where no read of it succeeded, `gone` where the pull request no longer holds the event, as after its check passed, ran again, ran again and failed again, at another address or at the same, or the head moved, and `lost` where the event's text is kept no more. */
export type HandedFailure = { text: string; cut: boolean } | "none" | "unread" | "gone" | "lost";

/** What the daemon holds of the failure of a check the batch `batch` handed at the head given (`frame/design.md` W3 of #72), from the work item's stored pull request and the text kept of its event (`read`), as `HandedFailure` states it: the event is the one of the check's name at that head, the two names compared as `shared/unseen-text.ts#seenText` gives them, since the batch's record holds the name so and one an earlier build wrote holds it as GitHub gave it, that the batch marked handed (`check-failures.ts#checksHandedIn`), whatever address and start a later run of the check shares with it (`frame/design.md` H2 of #1475). */
export function handedFailure(pullRequest: PullRequest | null | undefined, check: Pick<FailedCheck, "name" | "head">, batch: number, read: (event: FailedCheck) => string | null): HandedFailure {
  const name = seenText(check.name);
  const event = pullRequest?.failedChecks?.find((each) => seenText(each.name) === name && each.head === check.head && each.taken === batch);
  if (event === undefined) return "gone";
  if (event.output !== "kept") return event.output;
  const text = read(event);
  return text === null ? "lost" : { text, cut: outputCut(text, CHECK_OUTPUT_CHARS) };
}
