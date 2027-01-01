// The releases the daemon opened (issue #919, `frame/design.md` H1), kept in
// `releases.json` of its run folder so that a release and the person's
// answers outlive the daemon. A daemon of an earlier build neither reads nor
// writes the file, so it drops nothing of it, which it would drop of a field
// added to `repositories.json` (`repositories.ts`). The opening of a release
// (`release-opening.ts`, and the daemon's subject that runs it) says when a
// release is added and changed; this module reads the file, gives the ids
// and writes it whole.
import { isRouteChoice } from "../shared/protocol-route";
import { type Answer, type CloseState, OPENING_STEPS, type OpeningStep, type OpeningStop, type Release, type ReleaseClose, type ReleaseMilestone, type TakenNumber, INTEGRATION_BRANCH, isReleaseVersion } from "../shared/protocol-release";
import { releaseStopOf } from "../shared/release-stops";
import { proposalRead } from "./release-opening-proposal";
import { type AsideWords, type SetAside, StateFile, type Taken, asideSays } from "./state-file";

export const RELEASES_FILE = "releases.json";

/** The sentence a release's stop says where the daemon ended while one of its opening's steps ran. */
export const DAEMON_ENDED = "The daemon ended while this step ran, so the opening stopped here: continue it to run the step again.";

/** What an opening knows at the press, which the store adds a release from. */
export type NewRelease = Pick<Release, "repositoryId" | "version" | "remote" | "defaultBranch" | "issues" | "versionMove" | "order" | "answers" | "proposal">;

/** What the steps of an opening change of a release: the state only to `opening` or `open`. */
export type ReleaseChange = Partial<Pick<Release, "cutFrom" | "milestone" | "request" | "stopped">> & { state?: "opening" | "open" };

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const isWhole = (value: unknown): value is number => typeof value === "number" && Number.isSafeInteger(value) && value >= 1;
const isTextOrNull = (value: unknown): value is string | null => value === null || typeof value === "string";

function isAnswer(value: unknown): value is Answer {
  return isRecord(value) && (value.by === "person" || value.by === "owlery") && typeof value.words === "string" && typeof value.at === "number";
}

function isMilestone(value: unknown): value is ReleaseMilestone {
  return isRecord(value) && isWhole(value.number) && typeof value.title === "string" && typeof value.url === "string" && typeof value.made === "boolean";
}

function isStop(value: unknown): value is OpeningStop {
  return isRecord(value) && OPENING_STEPS.some((step) => step === value.step) && typeof value.says === "string";
}

/** The release an entry of the file holds, every field of H1 read, the state whatever text it is, or null where an entry is not of that form. Its proposal is read by `release-opening-proposal.ts#proposalRead`, so an entry with none, or with one that does not read, is a release that keeps none, and not an entry of another form (issue #1677, `frame/design.md` A13), and its number taken by `numberTakenOf` in the same way (issue #1673, `frame/design.md` E1). */
export function releaseOf(entry: unknown): Release | null {
  if (!isRecord(entry)) return null;
  const { id, repositoryId, version, branch, remote, defaultBranch, cutFrom, milestone, issues, versionMove, order, answers, request, state, stopped, openedAt, close, proposal, numberTaken } = entry;
  if (!isWhole(id) || !isWhole(repositoryId) || typeof version !== "string" || typeof branch !== "string" || typeof remote !== "string" || typeof defaultBranch !== "string") return null;
  if (!isTextOrNull(cutFrom) || !(milestone === null || isMilestone(milestone))) return null;
  if (!Array.isArray(issues) || !issues.every(isWhole) || !isWhole(versionMove) || !issues.includes(versionMove)) return null;
  if (typeof order !== "string" || !isRecord(answers) || !isRouteChoice(answers.route) || !isAnswer(answers.workItemMerges) || !isAnswer(answers.releaseMerge)) return null;
  if (!(request === null || isWhole(request)) || typeof state !== "string" || !(stopped === null || isStop(stopped)) || typeof openedAt !== "number") return null;
  const answer = ({ by, words, at }: Answer): Answer => ({ by, words, at });
  return {
    id,
    repositoryId,
    version,
    branch,
    remote,
    defaultBranch,
    cutFrom,
    milestone: milestone === null ? null : { number: milestone.number, title: milestone.title, url: milestone.url, made: milestone.made, description: typeof milestone.description === "string" ? milestone.description : null },
    issues: [...(issues as number[])],
    versionMove,
    order,
    answers: { route: { route: answers.route.route, destination: answers.route.destination }, workItemMerges: answer(answers.workItemMerges), releaseMerge: answer(answers.releaseMerge) },
    request,
    state,
    stopped: stopped === null ? null : { step: stopped.step, says: stopped.says },
    openedAt,
    close: closeOf(close, state),
    proposal: proposalRead(proposal),
    numberTaken: numberTakenOf(numberTaken, version),
  };
}

/**
 * The number an entry of the file says the release took at its close, or
 * null where it holds none or one that is not of H1's form of #1673: a
 * planned number of the form of a version, grounds and a sentence each a text
 * or null, and a time. The fields of issue #1699's H1 read as absent where
 * the entry holds none or one that does not read (E1), and an absent one
 * reads as it does for an entry of an earlier build: `proposed` is the
 * release's `version` where the grounds are a text and null otherwise, `word`
 * and `milestoneSays` are null. An entry that holds no key `word` is one
 * release 0.15.0 wrote, which no write of this build gives the key or takes
 * it from but the word's, so it reads `earlier` (issue #1777's H1). Release
 * 0.15.0 wrote `says` beside grounds only as the sentence of a rename that
 * failed, so where such an entry holds no key `milestoneSays` and its
 * grounds are a text, its `says` reads as `milestoneSays` and its `says` as
 * null (A4). Every other entry's `says` reads as it stands.
 */
function numberTakenOf(value: unknown, version: string): TakenNumber | null {
  if (!isRecord(value)) return null;
  const { planned, grounds, says, at, proposed, word, milestoneSays } = value;
  if (typeof planned !== "string" || !isReleaseVersion(planned) || !isTextOrNull(grounds) || !isTextOrNull(says) || typeof at !== "number") return null;
  const renames = !("milestoneSays" in value) && typeof grounds === "string" && typeof says === "string";
  return {
    planned,
    proposed: proposed === null || typeof proposed === "string" ? proposed : typeof grounds === "string" ? version : null,
    grounds,
    says: renames ? null : says,
    word: typeof word === "number" ? word : null,
    milestoneSays: renames ? says : typeof milestoneSays === "string" ? milestoneSays : null,
    at,
    ...("word" in value ? {} : { earlier: true as const }),
  };
}

/** The close an entry of the file holds, or null where it holds none or one that does not read as H1's form: a close is read again by the daemon, so a field of it that does not read costs one read and not the file. Its `holdsSince` reads as absent where it is neither a number nor null, its `liftedBy` where it is neither `settle` nor `release`, and its `heldForPerson` where it is not `true` (issue #1739, `frame/design.md` H1), and its `stops` where it names no stop this build knows (`release-stops.ts#releaseStopOf`) or the release reads `closed`, since an earlier build that closed it left the field as it stood (H3 of #2016), and its `unsettled` where it is neither `holds` nor `stands`. */
function closeOf(value: unknown, state: string): ReleaseClose | null {
  if (!isRecord(value)) return null;
  const { pullRequest, mergeCommit, tagged, says, readAt, holdsSince, liftedBy, heldForPerson, stops, unsettled } = value;
  const pulled = pullRequest === null ? null : isRecord(pullRequest) && isWhole(pullRequest.number) && typeof pullRequest.url === "string" ? { number: pullRequest.number, url: pullRequest.url } : undefined;
  if (pulled === undefined || !isTextOrNull(mergeCommit) || typeof tagged !== "boolean" || !isTextOrNull(says) || typeof readAt !== "number") return null;
  const stop = state === "closed" ? undefined : releaseStopOf(stops);
  return { pullRequest: pulled, mergeCommit, tagged, says, readAt, ...(holdsSince === null || typeof holdsSince === "number" ? { holdsSince } : {}), ...(liftedBy === "settle" || liftedBy === "release" ? { liftedBy } : {}), ...(heldForPerson === true ? { heldForPerson } : {}), ...(stop === undefined ? {} : { stops: stop }), ...(unsettled === "holds" || unsettled === "stands" ? { unsettled } : {}) };
}

/** A deep copy of a release, so that no caller changes what the store holds. The mark of a number release 0.15.0 took (`TakenNumber.earlier`) stands apart from the entry's keys, which the copy reads again as a release's fields and which then all hold, so the copy carries the mark over (issue #1777's H1). */
function copyOf(release: Release): Release {
  const copy = releaseOf(release) as Release;
  if (release.numberTaken?.earlier === true && copy.numberTaken !== null) copy.numberTaken.earlier = true;
  return copy;
}

/** One release as the store holds it: what the file held with each change this build made over it, every field this build does not know among it, inside a field it knows too, the release read from it, and the step of its opening under way, or null where none runs. */
interface Entry {
  raw: Record<string, unknown>;
  release: Release;
  under: OpeningStep | null;
}

/** What the store says of a `releases.json` it could not read (`state-file.ts#asideSays`). */
const WORDS: AsideWords = { what: "its list of releases", did: "started with none", lost: "no change to a release" };

/** What the store takes of its file: the fields beside the list, the next id among them, and each release with the entry it was read from. */
interface Read {
  top: Record<string, unknown> & { nextReleaseId: number };
  releases: { raw: Record<string, unknown>; release: Release }[];
}

/** The store's reading of its file (`state-file.ts#Reading`): a whole `nextReleaseId` and a list of releases each of which `releaseOf` reads. Nothing is taken of any other. */
function storeRead(value: unknown): Taken<Read> {
  if (!isRecord(value) || !isWhole(value.nextReleaseId) || !Array.isArray(value.releases)) return { taken: null, unread: true };
  const { releases: list, ...top } = value as Record<string, unknown> & { nextReleaseId: number; releases: unknown[] };
  const releases = list.flatMap((raw) => {
    const release = releaseOf(raw);
    return release === null ? [] : [{ raw: raw as Record<string, unknown>, release }];
  });
  return releases.length === list.length ? { taken: { top, releases }, unread: false } : { taken: null, unread: true };
}

/**
 * The daemon's releases, in `releases.json` of its run folder, readable by
 * the user alone and written whole at each change
 * (`whole-file.ts#writeWholeFile`): `{ "nextReleaseId", "releases" }`, the
 * next id beside the releases, so that no id is given twice. A missing file
 * reads as no release. A file that holds no JSON, or that is not of that
 * form, a whole `nextReleaseId` and a list of releases each of which
 * `releaseOf` reads, is kept aside or, where it cannot be moved, never
 * written over (`state-file.ts#StateFile`), the store starts with no
 * release, and `setAside()` answers what became of the file.
 *
 * A field this build does not know, in a release or beside the list, in its
 * close too, is written back as it stood, and a release whose state is none
 * of `RELEASE_STATES` is listed as it stands and changed by nothing. A
 * release whose file holds no close, or one that does not read as
 * `ReleaseClose`, reads with a null close. While a
 * step of an opening runs (`stepping`), the file states the release stopped
 * at that step with `DAEMON_ENDED`, so a daemon that starts after this one
 * ended during the step lists the release stopped there; the store lists it
 * as it holds it. A release the file holds as `opening` with no stop is read
 * stopped at the first step with that sentence: the daemon ended before its
 * first step ran. A write that fails keeps the releases in memory, and the
 * log says so once until a write succeeds. Given no run folder, the store is
 * kept in memory alone.
 */
export class ReleaseStore {
  private readonly entries: Entry[] = [];
  private top: Record<string, unknown> = {};
  private nextId = 1;
  private readonly file: StateFile;
  private unwritten = false;

  constructor(
    runDir: string | undefined,
    private readonly now: () => number = Date.now,
  ) {
    this.file = new StateFile(runDir, RELEASES_FILE);
    const read = this.file.start(storeRead, (refused) => asideSays(WORDS, refused), this.now);
    if (read === null) return;
    this.top = read.top;
    for (const { raw, release } of read.releases) {
      const entry: Entry = { raw, release, under: null };
      if (release.state === "opening" && release.stopped === null) this.change(entry, { stopped: { step: OPENING_STEPS[0] as OpeningStep, says: DAEMON_ENDED } });
      this.entries.push(entry);
    }
    this.nextId = Math.max(read.top.nextReleaseId, ...this.entries.map(({ release }) => release.id + 1));
  }

  /** What became of a file the store could not read at its start, or null where it read the file or found none. */
  setAside(): SetAside | null {
    return this.file.setAside();
  }

  /** Every release, in the order they were added. */
  releases(): Release[] {
    return this.entries.map(({ release }) => copyOf(release));
  }

  /** The release of an id, or nothing where the store holds none. */
  release(id: number): Release | undefined {
    const found = this.entries.find(({ release }) => release.id === id);
    return found === undefined ? undefined : copyOf(found.release);
  }

  /** Adds a release under the next id, `opening` with no stop, its branch the integration branch (`INTEGRATION_BRANCH`, #1672's H1), nothing yet cut, taken or handed over, the proposal its press carried or null, and the daemon's clock as its press, writes the file, and answers the release. */
  add(fields: NewRelease): Release {
    const held = releaseOf({ id: this.nextId, repositoryId: fields.repositoryId, version: fields.version, branch: INTEGRATION_BRANCH, remote: fields.remote, defaultBranch: fields.defaultBranch, cutFrom: null, milestone: null, issues: fields.issues, versionMove: fields.versionMove, order: fields.order, answers: fields.answers, request: null, state: "opening", stopped: null, openedAt: this.now(), close: null, proposal: fields.proposal, numberTaken: null } satisfies Release);
    if (held === null) throw new Error("a release is added with its issues, the one of them that moves the version, and the answers of the file's form");
    this.nextId += 1;
    this.entries.push({ raw: { ...held }, release: held, under: null });
    this.write();
    return copyOf(held);
  }

  /** The entry of a release whose state this build gives, or undefined for another id and for a release a later build kept in another state. */
  private known(id: number): Entry | undefined {
    const entry = this.entries.find(({ release }) => release.id === id);
    return entry !== undefined && (entry.release.state === "opening" || entry.release.state === "open") ? entry : undefined;
  }

  /** The entry of a release whose close a read may change: one that reads `open` or `closing`, or undefined for another id and for a release in another state. */
  private closable(id: number): Entry | undefined {
    const entry = this.entries.find(({ release }) => release.id === id);
    return entry !== undefined && (entry.release.state === "open" || entry.release.state === "closing") ? entry : undefined;
  }

  /** Sets the change over the fields the entry holds, every field it does not change as it stood. It throws, and changes nothing, where the change leaves no release `releaseOf` reads. */
  private change(entry: Entry, change: ReleaseChange): void {
    const raw = { ...entry.raw, ...change };
    const release = releaseOf(raw);
    if (release === null) throw new Error(`the change of release ${String(entry.release.id)} leaves no release of the file's form`);
    entry.raw = raw;
    entry.release = release;
  }

  /** Sets what a step of the opening changed, and writes the file. A stop, and the state `open`, end the step under way (`stepping`). It answers whether the store holds the release in a state this build gives, and changes nothing otherwise. */
  set(id: number, change: ReleaseChange): boolean {
    const entry = this.known(id);
    if (entry === undefined) return false;
    this.change(entry, change);
    if ((change.stopped !== undefined && change.stopped !== null) || change.state === "open") entry.under = null;
    this.write();
    return true;
  }

  /**
   * Sets what a read of the release's close found, and writes the file: its
   * `close`, laid over the fields of the close the file held, and the state
   * `closing` or `closed` where one is given. A release moves from `open` to
   * either and from `closing` to `closed`, and the store moves it back to
   * none. It answers whether the store holds the release as `open` or
   * `closing`, and changes nothing otherwise.
   */
  setClose(id: number, close: ReleaseClose, state?: CloseState): boolean {
    const entry = this.closable(id);
    if (entry === undefined) return false;
    const held = isRecord(entry.raw.close) ? entry.raw.close : {};
    const raw = { ...entry.raw, ...(state === undefined ? {} : { state }), close: { ...held, ...close } };
    const release = releaseOf(raw);
    if (release === null) throw new Error(`the close of release ${String(id)} leaves no release of the file's form`);
    entry.raw = raw;
    entry.release = release;
    this.write();
    return true;
  }

  /**
   * Keeps the number the release takes at its close, and writes the file
   * (issue #1673, `frame/design.md` H1): its `version` becomes `version`, and
   * its `numberTaken` holds `taken`, whose `planned` is the version the
   * release held, with `proposed` the `version` where the grounds are a text
   * and null otherwise, and no word and no sentence of the milestone, for a
   * release that reads `open` and has taken no number, since a release takes
   * its number once (N13). It answers whether it kept them, and changes
   * nothing otherwise.
   */
  takeNumber(id: number, version: string, taken: Pick<TakenNumber, "grounds" | "says" | "at">): boolean {
    const entry = this.entries.find(({ release }) => release.id === id);
    if (entry === undefined || entry.release.state !== "open" || entry.release.numberTaken !== null) return false;
    const raw = { ...entry.raw, version, numberTaken: { planned: entry.release.version, proposed: taken.grounds === null ? null : version, grounds: taken.grounds, says: taken.says, word: null, milestoneSays: null, at: taken.at } };
    const release = releaseOf(raw);
    if (release === null || release.numberTaken === null) throw new Error(`the number of release ${String(id)} leaves no release of the file's form`);
    entry.raw = raw;
    entry.release = release;
    this.write();
    return true;
  }

  /**
   * Keeps the person's word on the release's number, and writes the file
   * (issue #1699, `frame/design.md` H1, W3 and W4): its `version` becomes
   * `version`, and its `numberTaken` holds `word` as the time of the word,
   * for a release that reads `open` and whose `numberTaken` holds no word,
   * since a release takes one word. Where the release holds a number taken,
   * its `planned` and `grounds` stay as the file held them, and `proposed`,
   * `says` and `milestoneSays` are written as they read (issue #1777's H2). Where it holds none, the number it holds is the
   * planned one, with no proposal, no grounds and no sentence, and `at` is
   * the time of the word. It answers whether it kept the word, and changes
   * nothing otherwise. Whether the release takes the word is the daemon's
   * judgment (`protocol-release.ts#takesWord`).
   */
  giveWord(id: number, version: string, at: number): boolean {
    const entry = this.entries.find(({ release }) => release.id === id);
    if (entry === undefined || entry.release.state !== "open" || (entry.release.numberTaken !== null && entry.release.numberTaken.word !== null)) return false;
    // The proposal is written out, since an entry of an earlier build holds none and reads it as the `version`, which the word changes.
    const held = entry.release.numberTaken;
    const kept = held === null ? { planned: entry.release.version, proposed: null, grounds: null, says: null, milestoneSays: null, at } : { ...(isRecord(entry.raw.numberTaken) ? entry.raw.numberTaken : {}), proposed: held.proposed, says: held.says, milestoneSays: held.milestoneSays };
    const raw = { ...entry.raw, version, numberTaken: { ...kept, word: at } };
    const release = releaseOf(raw);
    if (release === null || release.numberTaken === null) throw new Error(`the word on the number of release ${String(id)} leaves no release of the file's form`);
    entry.raw = raw;
    entry.release = release;
    this.write();
    return true;
  }

  /**
   * Keeps what a read of the release's milestone after its number was taken
   * found, and writes the file (issue #1673, `frame/design.md` H1, M1, M4 and
   * M5): the title of its milestone becomes `title`, the one GitHub holds
   * after the rename or at the read, and the `milestoneSays` of its
   * `numberTaken` becomes `says`, `numberTaken.says` is written as it reads,
   * and each other field of both stays as the file held it (issues #1699's
   * W11 and #1777's H2). It does so
   * for a release that reads `open` or `closing`, holds a milestone and took
   * a number, and answers whether it held one, changing nothing otherwise.
   */
  keepMilestone(id: number, title: string, says: string | null): boolean {
    const entry = this.closable(id);
    if (entry === undefined || entry.release.milestone === null || entry.release.numberTaken === null) return false;
    const milestone = isRecord(entry.raw.milestone) ? entry.raw.milestone : {};
    const taken = isRecord(entry.raw.numberTaken) ? entry.raw.numberTaken : {};
    const raw = { ...entry.raw, milestone: { ...milestone, title }, numberTaken: { ...taken, says: entry.release.numberTaken.says, milestoneSays: says } };
    const release = releaseOf(raw);
    if (release === null || release.numberTaken === null) throw new Error(`the milestone of release ${String(id)} leaves no release of the file's form`);
    entry.raw = raw;
    entry.release = release;
    this.write();
    return true;
  }

  /** Sets the person's answer again on who merges the release into the default branch and tags it, and writes the file, for a release that reads `open` or `closing`. It answers as `setClose` answers. */
  answerReleaseMerge(id: number, answer: Answer): boolean {
    const entry = this.closable(id);
    if (entry === undefined) return false;
    const answers = isRecord(entry.raw.answers) ? entry.raw.answers : {};
    const raw = { ...entry.raw, answers: { ...answers, releaseMerge: { ...answer } } };
    const release = releaseOf(raw);
    if (release === null) throw new Error(`the answer of release ${String(id)} leaves no release of the file's form`);
    entry.raw = raw;
    entry.release = release;
    this.write();
    return true;
  }

  /**
   * Keeps the issues a take-on handed over with the release, and writes the
   * file (#1238, `frame/design.md` H6): `issues` gains at its end, in the
   * order given, each number it does not hold, and no field is added, so an
   * earlier build reads the file as it reads any release. It answers as
   * `setClose` answers, for a release that reads `open` or `closing`, since a
   * close may begin while the issues are handed over.
   */
  takeOn(id: number, issues: readonly number[]): boolean {
    const entry = this.closable(id);
    if (entry === undefined) return false;
    const held = entry.release.issues;
    const raw = { ...entry.raw, issues: [...held, ...issues.filter((number, at) => !held.includes(number) && issues.indexOf(number) === at)] };
    const release = releaseOf(raw);
    if (release === null) throw new Error(`the issues of release ${String(id)} leave no release of the file's form`);
    entry.raw = raw;
    entry.release = release;
    this.write();
    return true;
  }

  /** Marks the step of the release's opening that runs now, or none with null, and writes the file, which states the release stopped at that step until the next mark. It answers as `set` answers. */
  stepping(id: number, step: OpeningStep | null): boolean {
    const entry = this.known(id);
    if (entry === undefined) return false;
    entry.under = step;
    this.write();
    return true;
  }

  /** Writes the whole file: the fields beside the list as they stood, the next id, and each release as its entry holds it, stopped at the step under way where one runs. */
  private write(): void {
    if (this.file.path === undefined) return;
    const releases = this.entries.map(({ raw, under }) => (under === null ? raw : { ...raw, stopped: { step: under, says: DAEMON_ENDED } }));
    try {
      this.file.write(`${JSON.stringify({ ...this.top, nextReleaseId: this.nextId, releases }, null, 2)}\n`);
      this.unwritten = false;
    } catch (error) {
      if (!this.unwritten) console.error(`the releases were not written, so the next daemon reads them as they last stood: ${error instanceof Error ? error.message : String(error)}`);
      this.unwritten = true;
    }
  }
}
