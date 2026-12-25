// What the dialog "Open a release" says and sends, from what it holds alone
// (issue #919, `frame/design.md` *Scope* items 2 and 3, A2, A3, A4, A13 and
// A14): the repository's releases with the control that continues one and,
// of #1107's A14, what each says of its close and the answers again of one
// whose kept answer asks them, the
// milestones and the issues of the one shown, the picks in their order, what
// the daemon's plan says an opening of the version takes, the choices of the
// three answers with their words, and the press's message, or why the press
// sends none, with the proposal it carries (#1677, ./release-proposal). Of
// #1238 (`frame/design.md` S1, S2, S9 and W1 to W5), it also says what an open
// release's row names of its milestone's issues as the daemon last read them,
// which open issue no work item of the release was made from, so the row
// offers "Hand over" beside it, what each work item of a hand-over copies and
// runs as its setup, and the message of the press of "Hand over". Of #1699
// (`frame/design.md` R1 to R4), it also says what a release's row names of
// the number the release took, the field of the person's word on that number
// on a row whose release takes the word, with its hint and the refusal of its
// press, and the message of the press of "Take this number". Of #1928
// (`frame/design.md` S1 to S5), it also names which fields of the releases
// move a plan, so the dialog drops the plan it holds and asks it again. Like
// every module of this folder, it draws nothing.
import { asCode } from "../../shared/code-span";
import type { DraftRelease, ListedIssue } from "../../shared/protocol-github";
import { type AnswerReleaseNumber, type ListedRelease, type Milestone, type OpenRelease, type OpeningStep, type ReleasePlan, type TakeOnIssues, type TakenNumber, releaseMergeOf, releaseMergeWords, releaseTag, takesWord, waitsForWord } from "../../shared/protocol-release";
import { DESTINATION_LABELS, type DestinationChoice, ROUTE_OPTIONS, type RouteName } from "../../shared/protocol-route";
import type { WorkItem } from "../../shared/protocol-work-item";
import { releaseOfWorkItem } from "../../shared/release-members";
import { unapproved } from "./setup-approval";
import { shownText, whoseCommand } from "./shown-command";
import { NO_PROPOSAL, type ProposalPart, carried } from "./release-proposal";

/** What a closed release's row adds where a draft of its tag waits on GitHub (#1261): its build was made by the package workflow, and the person publishes it. */
export const RELEASE_DRAFT_SAYS = "Its build waits as a draft on GitHub, to be published.";

/** The label of the press that opens that draft's page. What it says to a pointer is `DRAFT_OPENS` of ./drafts, which the inbox's draft row says of the same press. */
export const RELEASE_DRAFT_OPENS = "Open the draft";

/** What the dialog says in place of its lists where the daemon does not know a request of it: one of an earlier build, which opens no release. */
export const RELEASE_OLDER_SAYS = `Owlery's background process is from an earlier build and opens no release. Choose "Restart Daemon…" from the menu to replace it.`;

/** A list the dialog asked the daemon for: not answered yet, answered with its entries and whether more may stand on GitHub, or refused with a sentence. */
export type Asked<T> = { state: "asked" } | { state: "listed"; entries: T[]; cut: boolean } | { state: "refused"; says: string };

/** A picked issue, by its number and its title, which the picks name in their order. */
export interface Pick {
  number: number;
  title: string;
}

/** A route a release's work items take: every route of the form but the direct one, which makes no records and which a hand-over of issues does not take. */
export type ReleaseRoute = Exclude<RouteName, "direct">;

/** Who merges the release into the default branch and tags it. */
export type ReleaseMerger = "person" | "owlery";

/**
 * What the dialog holds: the repository's milestones, the one shown, the
 * issues of each milestone it was shown, the picks in their order, the
 * version typed with the plan the daemon gave for it, what moves a plan of
 * the releases the daemon keeps, as the dialog last drew them
 * (`releaseMoves`), the issue whose pull request moves the version, the
 * order for the milestone's description, the three answers, the plan whose
 * setup a hand-over of an open release's issue runs, or nothing before the
 * daemon answered it (#1238, W1), the part of the daemon's proposal (./release-proposal), and what each release's row
 * holds of the person's word on the release's number (`WordField`, issue
 * #1699), by the release's id.
 */
export interface ReleaseDialog {
  milestones: Asked<Milestone>;
  shown: number | null;
  issues: ReadonlyMap<number, Asked<ListedIssue>>;
  picks: readonly Pick[];
  version: string;
  plan: { version: string; answer: ReleasePlan | { error: string } } | null;
  releases: string;
  versionMove: number | null;
  order: string;
  route: ReleaseRoute;
  destination: DestinationChoice;
  releaseMerge: ReleaseMerger;
  setup: ReleasePlan | { error: string } | null;
  proposal: ProposalPart;
  words: ReadonlyMap<number, WordField>;
}

/** What a release's row holds of the person's word on the release's number (issue #1699, R3 and R4): the text typed in its field, or null where the person typed nothing, so the field holds the release's version; the request of its press while the daemon has not answered it, or null; and the sentence of its press the daemon refused last, or null. */
export interface WordField {
  typed: string | null;
  asking: number | null;
  refusal: string | null;
}

/** What the dialog holds when it opens, before the daemon answers anything. */
export const OPENED: ReleaseDialog = { milestones: { state: "asked" }, shown: null, issues: new Map(), picks: [], version: "", plan: null, releases: "[]", versionMove: null, order: "", route: "whole", destination: "pull-request", releaseMerge: "person", setup: null, proposal: NO_PROPOSAL, words: new Map() };

/**
 * What moves a plan of the releases the daemon keeps, as one text the dialog
 * compares with the one of its last draw (issue #1928, `frame/design.md` S1 to
 * S5): it drops the plan it holds and asks it again where the two differ. The
 * fields are named here, so a field a later build adds moves no plan until it
 * is named. The id tells a release that appeared or went. The version and the
 * state are what the daemon's plan reads of a release, beside its repository
 * and its branch, which stand as its opening wrote them. The others tell that
 * the release changed the remote or GitHub, or may have: the commit its branch
 * was cut from, its milestone's number and title, why its opening stopped, and
 * of its close the pull request, the merge commit and whether the remote holds
 * its tag. A release with no close compares as one whose close holds none of
 * the three, so the first read of a close that found nothing moves no plan,
 * and a field a daemon of an earlier build does not send compares as none,
 * since JSON writes `null` for it in a list.
 */
export function releaseMoves(releases: readonly ListedRelease[]): string {
  return JSON.stringify(
    releases.map(({ id, version, state, cutFrom, milestone, stopped, close }) => [
      id,
      version,
      state,
      cutFrom,
      milestone?.number,
      milestone?.title,
      stopped?.step,
      stopped?.says,
      close?.pullRequest?.number,
      close?.mergeCommit,
      close?.tagged ?? false,
    ]),
  );
}

/** The words of each step of an opening, as the sentence of where one stopped names it. */
const STEP_WORDS: Readonly<Record<OpeningStep, string>> = { fetch: "the fetch of the default branch", push: "the push of the release branch", milestone: "the milestone", issues: "the move of the issues into the milestone", "hand-over": "the hand-over of the issues" };

/**
 * A release of the repository as the dialog lists it: its id, its version,
 * its sentence, whether it offers the control that continues its opening,
 * what the dialog's plan of its version says the continue takes and runs,
 * empty where the dialog holds another version, whether the plan answered,
 * so the control sends the setup command the row shows (`frame/design.md`
 * A9 of #919), and the answers it offers on who merges the release and tags
 * it, where its kept answer asks one again (#1107), and none otherwise, the
 * address of the draft its build waits as on GitHub, or null (#1261), and the
 * field of the person's word on its number where the release takes the word
 * (`RowWord`, issue #1699's R2), or null.
 */
export interface ReleaseRow {
  id: number;
  version: string;
  says: string;
  continues: boolean;
  planned: string;
  sends: boolean;
  asks: { value: ReleaseMerger; label: string }[];
  draft: string | null;
  word: RowWord | null;
}

/** The field of a row that takes the person's word on the release's number (issue #1699, R2 to R4): the text it holds, the sentence under it in the form of a field's hint, whether its press is off, while the daemon has not answered it, and the sentence of the press the daemon refused last, empty where none stands. */
export interface RowWord {
  value: string;
  hint: string;
  off: boolean;
  refusal: string;
}

/** The label of the press that gives the person's word on a release's number (issue #1699's H4). */
export const TAKE_NUMBER = "Take this number";

/** The hints under the field of the word (R2): before the close's step, and while the close waits for the word. */
export const WORD_HINTS = {
  beforeStep: "Owlery takes the number you give here at the release's close, in place of any number the orchestrator proposes.",
  waits: "The close waits for your word on the number, and goes on with the number you take here.",
} as const;

/** The words that mark the daemon's sentence of why the orchestrator proposed no number as what held before the person's word of another number than the planned one (issue #1777's A1). */
const WORD_HELD_BEFORE = "Before your word this held:";

/** What the row says in place of the daemon's refusal where the daemon does not know the word: one of an earlier build (R4). */
export const RELEASE_WORD_OLDER_SAYS = `Owlery's background process is from an earlier build and takes no word on a release's number. Choose "Restart Daemon…" from the menu to replace it.`;

/** What the row says where the person presses with the field empty, which sends nothing. */
export const WORD_EMPTY = "Type the release's number.";

/**
 * What a release's row says of the number it took (issue #1699's R1), after
 * what its close says, or nothing where it holds no `numberTaken`: one
 * sentence that names the number it takes, the planned number where that is
 * another, the number the person gave where they gave one, and the number the
 * orchestrator proposed with its grounds as code; where the orchestrator
 * proposed none, the daemon's sentence of why after it, as it stands where
 * the person gave the planned number and marked as what held before the word
 * where they gave another, since it says the release keeps its planned
 * number (issue #1777's A1), or, for a word given before the orchestrator
 * answered, that the release takes none of the orchestrator's numbers (A2);
 * and the daemon's sentence of a rename of the milestone that failed last.
 * Where the release took its planned number with no word and no proposal,
 * the daemon's sentences stand alone.
 */
export function numberSays(release: { version: string; numberTaken: ListedRelease["numberTaken"] }): string {
  // Read with every key but the four release 0.15.0 lists optional, since a daemon of that build sends no more.
  const held: (Partial<TakenNumber> & { planned: string; grounds: string | null; says: string | null; at: number }) | null = release.numberTaken;
  if (held === null) return "";
  // A daemon of release 0.15.0, which a window of this build attaches to until it is replaced, lists no `proposed`, `word` or `milestoneSays`: `proposed` and `word` read as this build's store reads an entry of that build (`daemon/releases.ts#numberTakenOf`), and `milestoneSays` reads as null with `says` kept, where the store moves a rename's sentence from `says` to `milestoneSays`.
  const taken = { ...held, proposed: "proposed" in held ? held.proposed : typeof held.grounds === "string" ? release.version : null, word: "word" in held ? held.word : null, milestoneSays: "milestoneSays" in held ? held.milestoneSays : null };
  const { version } = release;
  const head = `The release takes ${version}${taken.planned === version ? "" : `, planned as ${taken.planned}`}`;
  // The grounds go into the code span without the full stops at their end, as the daemon's `clause` writes them, so the sentence ends with one stop.
  const grounds = taken.grounds === null ? "" : ` on these grounds: ${asCode(taken.grounds.replace(/\.+$/u, ""))}`;
  const first = ((): string | null => {
    // After the person's word the release's number is theirs, and the orchestrator's proposal stands beside it.
    if (taken.word !== null) {
      if (taken.proposed !== null) return `${head}, the number you gave; the orchestrator proposed ${taken.proposed}${grounds}.`;
      return taken.says === null ? `${head}, the number you gave before the orchestrator answered, so the release takes none of the orchestrator's numbers.` : `${head}, the number you gave.`;
    }
    // Before a word the release's number is the one the step took: the orchestrator's where it proposed one.
    if (taken.proposed !== null) return `${head}, the number the orchestrator proposed${grounds}.`;
    return taken.planned === version ? null : `${head}.`;
  })();
  // The daemon's sentence says the release keeps its planned number, which stops holding where the person gave another number.
  const says = taken.says !== null && taken.word !== null && taken.planned !== version ? `${WORD_HELD_BEFORE} ${taken.says}` : taken.says;
  return [first, says, taken.milestoneSays].filter((sentence) => sentence !== null).join(" ");
}

/** The field of the person's word in the row of `release` (R2 to R4), from what the dialog holds of it, or null where the release does not take the word (`protocol-release.ts#takesWord`). */
function rowWord(release: ListedRelease, dialog: ReleaseDialog): RowWord | null {
  if (!takesWord(release)) return null;
  const held = dialog.words.get(release.id);
  return { value: held?.typed ?? release.version, hint: waitsForWord(release) ? WORD_HINTS.waits : WORD_HINTS.beforeStep, off: (held?.asking ?? null) !== null, refusal: held?.refusal ?? "" };
}

/** A sentence after another, where it is not empty. */
const after = (says: string, more: string): string => (more === "" ? says : `${says} ${more}`);

/** What a release row says of its close (#1107, `frame/design.md` A14): of an open release, the close's sentence where one stands; of a closing one, its pull request's number and what the close waits for; of a closed one, its tag and its merge commit's first seven characters, each between backticks, which the dialog draws in the fixed-width face. `held`, what the window says where the disk holds back the session that judges the release's number or settle, stands in the place of the close's sentence, which says that the session works. */
function closeSays(release: ListedRelease, held: string | null): string {
  const says = held ?? release.close?.says ?? null;
  const waits = says === null ? "" : ` ${says}`;
  if (release.state === "open") return `open.${waits}`;
  if (release.state === "closing") {
    const pull = release.close?.pullRequest ?? null;
    return `${pull === null ? "closing." : `closing through its pull request #${String(pull.number)}.`}${waits}`;
  }
  const merge = release.close?.mergeCommit ?? null;
  return `closed, tagged \`${releaseTag(release.version)}\`${merge === null ? "" : ` on the merge commit \`${merge.slice(0, 7)}\``}.`;
}

/** The sentence of a release whose kept answer gave Owlery its merge under words that do not grant it, which the row asks again. */
export const RELEASE_MERGE_ASKED = "You gave Owlery this release's merge under words that said Owlery closes no release, so its close leaves the merge and the tag to you: answer again who merges it.";

/**
 * The releases the daemon keeps for the repository of the folder `repo`, in
 * the daemon's order: an open, a closing and a closed one, each with what it
 * says of its close (`closeSays`), or with `heldBy`'s sentence where the disk
 * holds back the session its close waits for (./machine, `stageDiskSays`), and an open or a closing one whose kept
 * answer gave Owlery its merge under words that do not grant it also says
 * so and offers the two answers again (`protocol-release.ts#releaseMergeOf`);
 * one whose opening runs now; one whose opening stopped, with its step and
 * its sentence, which offers "Continue"; and one a later build kept in a
 * state this build does not give, which offers nothing (A14). A stopped one whose version the dialog holds, typed
 * or put there by the first press of its "Continue", says what the dialog's
 * plan of that version says (`planSays`), and sends once that plan answered
 * with no refusal, so the continue runs the setup command the row shows.
 * A closed one whose tag the repository's `drafts`, as the daemon last read
 * them, name also says that its build waits as a draft, and holds the address
 * of the first such draft, the newest, which its press opens (#1261); no other
 * state does, and where `drafts` is absent or names no such tag the row says
 * nothing of a draft. A release that holds a `numberTaken`, in any state, says
 * after its close what it took (`numberSays`, issue #1699's R1), and one that
 * takes the person's word on its number offers the field of the word
 * (`RowWord`, R2), which holds what the dialog holds of it.
 */
export function releaseRows(releases: readonly ListedRelease[], repo: string, dialog: ReleaseDialog = OPENED, drafts: readonly DraftRelease[] = [], heldBy: (release: ListedRelease) => string | null = () => null): ReleaseRow[] {
  return releases
    .filter((release) => release.repo === repo)
    .map((release) => {
      const head = `Release ${release.version}, on ${release.branch}`;
      const row = { id: release.id, version: release.version, continues: false, planned: "", sends: false, asks: [], draft: null, word: rowWord(release, dialog) };
      // What the close says, then what the release says of the number it took (issue #1699's R1).
      const close = (): string => after(`${head}: ${closeSays(release, heldBy(release))}`, numberSays(release));
      if (release.state === "open" || release.state === "closing") {
        if (releaseMergeOf(release) !== "asked") return { ...row, says: close() };
        return { ...row, says: `${close()} ${RELEASE_MERGE_ASKED}`, asks: mergerOptionsInto(release.defaultBranch) };
      }
      if (release.state === "closed") {
        const waiting = drafts.find((draft) => draft.tag === releaseTag(release.version));
        if (waiting === undefined) return { ...row, says: close() };
        return { ...row, says: `${close()} ${RELEASE_DRAFT_SAYS}`, draft: waiting.url };
      }
      if (release.state !== "opening") return { ...row, says: after(`${head}: kept by a later build of Owlery as ${release.state}, so this window offers nothing for it.`, numberSays(release)) };
      if (release.stopped === null) return { ...row, says: `${head}: opening now.` };
      const asked = dialog.version.trim() === release.version;
      const plan = asked ? planOf(dialog) : null;
      return { ...row, says: `${head}: stopped at ${STEP_WORDS[release.stopped.step]}. ${release.stopped.says.replace(/[.]?$/u, ".")}`, continues: true, planned: asked ? planSays(dialog) : "", sends: plan !== null && !("error" in plan) };
    });
}

/** An open issue of an open release's milestone as the release's row names it (#1238, `frame/design.md` S1 and S2): its number, what the row says of it, and whether no work item of the release was made from it, so the row offers "Hand over" beside it. */
export interface MilestoneLine {
  number: number;
  says: string;
  handsOver: boolean;
}

/** What an open release's row names of its milestone's issues: a line for each open issue, by rising number, and the sentences after the lines. */
export interface ReleaseIssues {
  lines: MilestoneLine[];
  says: string[];
}

/** The label of the press that hands an open issue of a release's milestone over (#1238, W2). */
export const HAND_OVER = "Hand over";

/** What a release's row reads of each work item the window lists, the archived among them, to tell whether an issue was handed over: its repository's id, its base branch, the daemon's clock at its creation and its issue. */
export interface MadeFrom {
  repoId: WorkItem["repoId"];
  baseBranch: WorkItem["baseBranch"];
  createdAt: WorkItem["createdAt"];
  issue?: WorkItem["issue"];
}

/**
 * What the row of an open release names of its milestone's issues, from what
 * the daemon last read of the milestone (#1238, `frame/design.md` H1, S1, S2,
 * S9, W4 and W5): each open issue by its number and its title, said with no
 * work item of the release where none of `made` was made from it, which the
 * row offers "Hand over" beside; then the closed issues by their numbers,
 * that the milestone holds no issue where the reading names none, that more
 * may stand on GitHub where the reading is cut, and the sentence of the
 * latest read where it failed, after the issues of the last reading or alone.
 * A work item of the release is one the rule of a release's work items
 * gives to it over `releases`, every release the daemon keeps
 * (`../../shared/release-members.ts#releaseOfWorkItem`, #1672's H3), as the
 * daemon's refusal of a hand-over reads it, so a work item an earlier release
 * on the same branch holds leaves its issue to be handed over again. Nothing
 * for a release that does not read `open` (W6) or that carries neither a
 * reading nor a failure (W5), so its row reads as it did before #1238.
 */
export function releaseIssues(release: ListedRelease, releases: readonly ListedRelease[], made: readonly MadeFrom[]): ReleaseIssues | null {
  if (release.state !== "open") return null;
  const { milestoneIssues: reading, milestoneFailure: failure } = release;
  if (reading === undefined && failure === undefined) return null;
  const handed = new Set(made.filter((item) => releaseOfWorkItem(releases, item.repoId, item)?.id === release.id).flatMap((item) => (item.issue ? [item.issue.number] : [])));
  const lines = (reading?.open ?? []).map(({ number, title }) => {
    const handsOver = !handed.has(number);
    return { number, says: `#${String(number)} ${title}${handsOver ? ", with no work item of the release" : ""}`, handsOver };
  });
  const closed = reading?.closed ?? [];
  const says = [
    closed.length === 0 ? null : `The milestone's closed issues: ${closed.map(({ number }) => `#${String(number)}`).join(", ")}.`,
    reading !== undefined && lines.length === 0 && closed.length === 0 ? "The milestone holds no issue." : null,
    reading?.cut === true ? "The milestone may hold more issues on GitHub than the row names." : null,
    failure === undefined ? null : `The latest read of the milestone failed: ${failure.replace(/[.]?$/u, ".")}`,
  ].filter((sentence) => sentence !== null);
  return { lines, says };
}

/** What each work item of a hand-over copies and runs as its setup, from the plan the dialog asked (#1238, W1): that the dialog asks while the daemon has not answered, the plan's refusal, or the copy of the ignored files and the setup command, each where the plan names it, with whether the command is the person's own or the repository's, or that a command the person has not approved does not run and where it is approved. */
export function handOverSays(setup: ReleaseDialog["setup"]): string {
  if (setup === null) return "Asking what a hand-over's work item runs…";
  if ("error" in setup) return setup.error;
  const copies = setup.includes ? "copies the ignored files the setup names from the main checkout" : "copies no ignored file";
  if (unapproved(setup)) return `A hand-over's work item ${copies}. Its setup command does not run, since you have not approved it, and the repository's settings approve it: ${shownText(setup.setupCommand ?? "")}`;
  return setup.setupCommand === null ? `A hand-over's work item ${copies} and runs no setup command.` : `A hand-over's work item ${copies}, then runs ${whoseCommand(setup.setupCommandFrom)}: ${shownText(setup.setupCommand)}`;
}

/** The message of a press of "Hand over" for one issue of the release of that id, but its type and its request: the issue, and the setup command the row showed (W2). Or nothing while the dialog holds no plan of the setup, or one the daemon refused, so no setup runs that the row did not show (W1). */
export function takeOnOf(dialog: ReleaseDialog, release: number, issue: number): Omit<TakeOnIssues, "type" | "requestId"> | null {
  const { setup } = dialog;
  return setup === null || "error" in setup ? null : { release, issues: [issue], setupCommand: setup.setupCommand };
}

/** The dialog with the word of the release of that id changed by `change`, from what it held of it or from an empty field. */
function withWord(dialog: ReleaseDialog, release: number, change: Partial<WordField>): ReleaseDialog {
  const held = dialog.words.get(release) ?? { typed: null, asking: null, refusal: null };
  return { ...dialog, words: new Map([...dialog.words, [release, { ...held, ...change }]]) };
}

/** The dialog once the person typed `text` in the field of the word of the release of that id (R3). */
export function wordTyped(dialog: ReleaseDialog, release: number, text: string): ReleaseDialog {
  return withWord(dialog, release, { typed: text });
}

/** The message of a press of "Take this number" in the row of `row`, but its type and its request: the release's id and the field's text without its white space at either end (H2, R3). Or the sentence of why it sends none: the field is empty, or a press of it waits for the daemon's answer, which says nothing. */
export function wordOf(dialog: ReleaseDialog, row: { id: number; version: string }): Omit<AnswerReleaseNumber, "type" | "requestId"> | { refusal: string } {
  const held = dialog.words.get(row.id);
  if ((held?.asking ?? null) !== null) return { refusal: "" };
  const version = (held?.typed ?? row.version).trim();
  return version === "" ? { refusal: WORD_EMPTY } : { release: row.id, version };
}

/** The dialog once the press of the word of the release of that id sent the request `requestId`: its press is off, and its last refusal is gone (R3). */
export function wordAsked(dialog: ReleaseDialog, release: number, requestId: number): ReleaseDialog {
  return withWord(dialog, release, { asking: requestId, refusal: null });
}

/** The dialog once a press sent nothing, with the sentence of why under the field (`wordOf`). */
export function wordUnsent(dialog: ReleaseDialog, release: number, refusal: string): ReleaseDialog {
  return refusal === "" ? dialog : withWord(dialog, release, { refusal });
}

/** The dialog once the daemon refused the press of the word whose request it names: the row says the daemon's sentence under the field, or the window's own where the daemon does not know the word, its press is on again, and the field keeps the person's text (R4). Or null where no press of a word waits on that request. */
export function wordRefused(dialog: ReleaseDialog, refusal: { requestId: number; message: string; unknown?: true }): ReleaseDialog | null {
  const release = [...dialog.words].find(([, held]) => held.asking === refusal.requestId)?.[0];
  if (release === undefined) return null;
  return withWord(dialog, release, { asking: null, refusal: refusal.unknown === true ? RELEASE_WORD_OLDER_SAYS : refusal.message });
}

/** The dialog once the window's connection to the daemon closed: each press of a word is on again, since no answer to it comes, and the field keeps its text. */
export function wordsUnanswered(dialog: ReleaseDialog): ReleaseDialog {
  return { ...dialog, words: new Map([...dialog.words].map(([id, held]) => [id, { ...held, asking: null }])) };
}

/** The count of open issues as a milestone's entry in the menu says it. */
const openIssues = (count: number): string => `${String(count)} open issue${count === 1 ? "" : "s"}`;

/** The entries of the menu of milestones: each open milestone by its title, with its count of open issues (A2). */
export function milestoneOptions(milestones: Asked<Milestone>): { value: string; label: string }[] {
  return milestones.state === "listed" ? milestones.entries.map(({ number, title, openIssues: count }) => ({ value: String(number), label: `${title} · ${openIssues(count)}` })) : [];
}

/** The sentence under a list the dialog asked for: that the daemon is asked, its refusal, that the list is empty, or that more may stand on GitHub than it holds (A2, A13). */
export function listSays(list: Asked<unknown> | undefined, what: { none: string; cut: string }): string {
  if (list === undefined || list.state === "asked") return "Asking GitHub…";
  if (list.state === "refused") return list.says;
  if (list.entries.length === 0) return what.none;
  return list.cut ? what.cut : "";
}

/** What the dialog says of a refusal of one of its lists: the window's own sentence where the daemon does not know the request, and the daemon's otherwise (A13). */
export function refusedList(refusal: { message: string; unknown?: true }): { state: "refused"; says: string } {
  return { state: "refused", says: refusal.unknown === true ? RELEASE_OLDER_SAYS : refusal.message };
}

/** The issues of the milestone shown, each with whether it is picked. */
export function issueRows(dialog: ReleaseDialog): { number: number; title: string; picked: boolean }[] {
  const listed = dialog.shown === null ? undefined : dialog.issues.get(dialog.shown);
  if (listed?.state !== "listed") return [];
  return listed.entries.map(({ number, title }) => ({ number, title, picked: dialog.picks.some((pick) => pick.number === number) }));
}

/** The picks once the issue is picked or let go: a pick is added after the others, so the picks keep the order they were picked in across a change of the milestone shown, and a pick let go leaves the others in theirs (A3). */
export function toggled(picks: readonly Pick[], issue: Pick): Pick[] {
  return picks.some((pick) => pick.number === issue.number) ? picks.filter((pick) => pick.number !== issue.number) : [...picks, issue];
}

/** The picks with the one at `index` moved one place earlier, the person's change of the order. */
export function earlier(picks: readonly Pick[], index: number): Pick[] {
  if (index < 1 || index >= picks.length) return [...picks];
  const moved = [...picks];
  [moved[index - 1], moved[index]] = [moved[index] as Pick, moved[index - 1] as Pick];
  return moved;
}

/** The issue whose pull request moves the version: the one chosen where it is still picked, and the first pick otherwise, or none with nothing picked. */
export function versionMoveOf(picks: readonly Pick[], chosen: number | null): number | null {
  return picks.some((pick) => pick.number === chosen) ? chosen : (picks[0]?.number ?? null);
}

/** The plan the dialog holds for the version typed, or nothing while the daemon has not answered for it. */
export function planOf(dialog: ReleaseDialog): ReleasePlan | { error: string } | null {
  return dialog.plan !== null && dialog.plan.version === dialog.version.trim() ? dialog.plan.answer : null;
}

/** What the dialog says of an opening of the version typed, from the daemon's plan: the branch it cuts or takes, the milestone it makes or takes, and the setup each work item runs, or once for the release that a command the person has not approved does not run, or the plan's refusal, or nothing before the person typed a version. */
export function planSays(dialog: ReleaseDialog): string {
  if (dialog.version.trim() === "") return "";
  const plan = planOf(dialog);
  if (plan === null) return "Asking what the release takes…";
  if ("error" in plan) return plan.error;
  const remote = plan.remote ?? "the remote";
  const branch = plan.branchStands ? `Takes ${plan.branch}, which ${remote} already holds, as it stands.` : `Cuts ${plan.branch} on ${remote} from ${plan.defaultBranch ?? "its default branch"}.`;
  const milestone = plan.milestoneStands ? `Takes the open milestone "${plan.milestoneTitle}" and adds a paragraph to its description.` : `Makes the milestone "${plan.milestoneTitle}".`;
  const setup = [plan.includes ? "Each work item copies the ignored files the setup names from the main checkout." : null, plan.setupCommand === null ? null : unapproved(plan) ? `The repository's setup command runs in no work item of the release, since you have not approved it, and the repository's settings approve it: ${shownText(plan.setupCommand)}` : `Each work item then runs ${whoseCommand(plan.setupCommandFrom)}: ${shownText(plan.setupCommand)}`].filter((sentence) => sentence !== null);
  return [branch, milestone, ...setup].join(" ");
}

/** The routes the dialog offers, each with its words: the form's, but the direct one. */
export const RELEASE_ROUTES: readonly { value: ReleaseRoute; label: string }[] = ROUTE_OPTIONS.filter((option): option is (typeof ROUTE_OPTIONS)[number] & { value: ReleaseRoute } => option.value !== "direct").map(({ value, label }) => ({ value, label }));

/**
 * Where each work item's run ends, as the dialog offers it: the review alone
 * stops at the branch; every other route opens the pull request or stops at
 * the branch, and merges into the release branch where the plan offers it,
 * which it does only where the branch is none the person merges and the
 * default branch is known (`docs/aicd.md` *A work item's route*, A4).
 */
export function destinationOptions(dialog: ReleaseDialog): { value: DestinationChoice; label: string }[] {
  const stop = { value: "stop" as const, label: DESTINATION_LABELS.stop };
  if (dialog.route === "review") return [stop];
  const plan = planOf(dialog);
  const merge = plan !== null && !("error" in plan) && plan.mergeOffered ? [{ value: "merge" as const, label: `Merge into ${plan.branch}` }] : [];
  return [{ value: "pull-request", label: DESTINATION_LABELS["pull-request"] }, stop, ...merge];
}

/** The destination the dialog holds, where it still offers it, and its first offer otherwise. */
export function destinationOf(dialog: ReleaseDialog): DestinationChoice {
  const offered = destinationOptions(dialog);
  return offered.some((option) => option.value === dialog.destination) ? dialog.destination : (offered[0]?.value ?? "stop");
}

/** The two answers on who merges the release into the branch `into` and tags it, with their words (`protocol-release.ts#releaseMergeWords`). */
function mergerOptionsInto(into: string): { value: ReleaseMerger; label: string }[] {
  return (["person", "owlery"] as const).map((value) => ({ value, label: releaseMergeWords(value, into) }));
}

/** The two answers on who merges the release into the default branch and tags it, with their words, which name the default branch the plan reads. Owlery's grants the merge of the release's pull request and its tag in the release's close (#1107). */
export function mergerOptions(dialog: ReleaseDialog): { value: ReleaseMerger; label: string }[] {
  const plan = planOf(dialog);
  return mergerOptionsInto(plan !== null && !("error" in plan) && plan.defaultBranch !== null ? plan.defaultBranch : "the default branch");
}

/**
 * The press's message, but its type and its request: the version typed, the
 * picks in their order, the issue that moves the version, the order, the
 * route with the destination the dialog offers, who merges the release, the
 * words of the two answers as the dialog shows them, and the setup command
 * the plan showed, and the proposal shown as it arrived, where the dialog
 * holds one (./release-proposal, `carried`). Or the sentence of why the press sends nothing: no
 * version, no pick, or no plan of the version yet, so no setup runs that the
 * dialog did not show. The daemon refuses the rest of what does not open a
 * release.
 */
export function openingOf(dialog: ReleaseDialog, repo: string): Omit<OpenRelease, "type" | "requestId"> | { refusal: string } {
  const version = dialog.version.trim();
  if (version === "") return { refusal: "Type the version of the release." };
  if (dialog.picks.length === 0) return { refusal: "Pick one issue at least for the release." };
  const plan = planOf(dialog);
  if (plan === null) return { refusal: "Wait until the dialog shows what the release takes." };
  if ("error" in plan) return { refusal: plan.error };
  const destination = destinationOf(dialog);
  const versionMove = versionMoveOf(dialog.picks, dialog.versionMove) ?? 0;
  const workItemMerges = destinationOptions(dialog).find((option) => option.value === destination)?.label ?? "";
  const releaseMerge = mergerOptions(dialog).find((option) => option.value === dialog.releaseMerge)?.label ?? "";
  return { repo, version, issues: dialog.picks.map((pick) => pick.number), versionMove, order: dialog.order, route: { route: dialog.route, destination }, releaseMerge: dialog.releaseMerge, words: { workItemMerges, releaseMerge }, setupCommand: plan.setupCommand, ...carried(dialog.proposal) };
}
