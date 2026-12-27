// The records place, apart from the page that draws it: whether a
// repository lacks a part of it, the repository a registration was answered
// for, what the dialog of the records place says, and the buttons of a
// repository's row that open that dialog. Like every module of this folder,
// it draws nothing.
import { type AcceptedInspectors, type HotfixShown, type RecordsPlace, type RecordsPlan, type Repository, ROOT } from "../../shared/protocol-repository";
import { recordsOf } from "./repository";

/** Whether a repository lacks a part of the records place a setup would write: its root or its check's workflow. A registration of such a repository opens the dialog of the records place. */
export function lacksRecords(repository: Repository): boolean {
  const records = recordsOf(repository);
  return records !== null && (records.root === null || records.check === null);
}

/**
 * The repository a registration of `folder` was answered for, given the
 * repositories the window held before the lists carried it and the ones it
 * holds now. Those before are the ones held as the request was sent, or, for
 * lists that came after the answer was taken, the ones held then. It is the
 * one the lists gained, and where they gained none, the repository
 * whose folder is the one typed. None otherwise: a folder inside a
 * repository names it only to the daemon, which may read another
 * repository there than the one the lists hold above it.
 */
export function registered(folder: string, before: readonly Repository[], now: readonly Repository[]): Repository | undefined {
  const gained = now.filter((repository) => !before.some((known) => known.id === repository.id));
  if (gained.length === 1) return gained[0];
  const typed = folder.replace(/\/+$/, "");
  return now.find((repository) => repository.folder === typed);
}

/** What the daemon answered a plan of the records place with: the plan, or the error it refused the plan with. */
export type RecordsPlanned = RecordsPlan | { error: string };

/** The words of the dialog of the records place, and the state of its field and of its buttons. */
export interface RecordsWords {
  head: string;
  /** What Owlery does in the repository and what is out of scope, said whatever the plan holds. */
  scope: string;
  /** "Reading the records place…" until the first plan or its refusal is read, and empty from then on. */
  reading: string;
  /** Of a plan that moves the check: the version the workflow fetches the check at and the version the commit moves it to. Empty otherwise. */
  move: string;
  /** The branch and the subject of the commit a setup or a move makes, or empty where it makes none. */
  commit: string;
  /** Why the setup cannot run, or the daemon's refusal of the plan, or empty. */
  blocked: string;
  /** Each file of a plan that writes one: a file the setup writes with its whole text, and a file that stands with the sentence that it is kept. A move shows the workflow alone, with its whole text and the sentence that it is written over the committed file, and a setup that moves the workflow gives it that sentence among its files. */
  files: { path: string; text: string | null; says: string }[];
  /** Of a plan that moves the check: each work item whose records the daemon's readers refuse at its branch's head or did not read, by its title with its entry's sentence, under a head where any is named, and what those readers read, which leaves out the ones named as not read. Null for a plan that moves nothing. */
  unread: { head: string; items: { name: string; why: string }[]; says: string } | null;
  /** For a repository that holds every part: its root, its workflow, its broad gate command and, where the daemon sends it, the list of inspector modules it accepts. */
  holds: string[];
  /** The field of the broad gate command: off where `config.json` stands, with the key's value. */
  gate: { shown: boolean; enabled: boolean; label: string; value: string; says: string };
  /** Of the workflow the plan names: how an administrator makes the inspection check required. Empty until a plan names one. */
  required: string;
  submit: { shown: boolean; enabled: boolean; label: string };
  cancel: string;
}

/** What the dialog of the records place says until its first plan or its refusal is read. */
export const READING_SAYS = "Reading the records place…";

/** What the dialog of the records place says of the inspection check a workflow posts, by the workflow's path: it posts `inspection`, which an administrator makes required on GitHub. Nothing for no workflow. */
function requiredCheck(workflow: string | null): string {
  const unchanged = "Owlery changes no setting of the repository on GitHub.";
  if (workflow === null) return "";
  return `The workflow posts its verdict as the check \`inspection\` on each pull request's head commit. To hold a pull request until it is cleared, an administrator of the repository requires \`inspection\` on GitHub, in the repository's rules for the base branch, under the rule that requires status checks to pass. A pull request from a fork gets no \`inspection\` check, so a required one holds it until an administrator lets it through. ${unchanged}`;
}

/** The key of `config.json` that names the inspector modules a repository accepts. */
const ACCEPTED_KEY = "Accepted inspectors";

/** What the dialog says of the inspector modules a repository accepts, as `config.json` at `path` holds them: each name in the list's order, none for an empty list, every module where no key stands, or the sentence of a list that does not read. */
function acceptedLine(inspectors: AcceptedInspectors, path: string): string {
  if (inspectors.is === "unread") return `Accepted inspectors do not read: ${inspectors.says}. Owlery's chain starts no stage of this repository's work items, and the pull request check clears none of its pull requests, until the list reads.`;
  if (inspectors.is === "unset") return `Accepted inspectors: every inspector module, since \`${path}\` holds no \`${ACCEPTED_KEY}\` key.`;
  if (inspectors.names.length === 0) return `Accepted inspectors: none, as \`${path}\` holds an empty list under \`${ACCEPTED_KEY}\`, so no inspection clears a pull request.`;
  return `Accepted inspectors: ${inspectors.names.map((name) => `\`${name}\``).join(", ")}, kept in \`${path}\` under \`${ACCEPTED_KEY}\``;
}

const HOTFIX_KEY = "Hotfix prefix";

/** How many pull requests opened from Owlery on a hotfix branch without a cleared inspection, as a sentence. */
function hotfixOpened(count: number): string {
  if (count === 0) return "No pull request has opened from Owlery on a hotfix branch without a cleared inspection.";
  return `${count === 1 ? "1 pull request has" : `${String(count)} pull requests have`} opened from Owlery on a hotfix branch without a cleared inspection.`;
}

/** How many pull requests merged from Owlery on a hotfix branch without a cleared inspection (H5 of #67), as a line of its own after the prefix's. */
function hotfixMerged(count: number): string {
  if (count === 0) return "No pull request has merged from Owlery on a hotfix branch without a cleared inspection.";
  return `${count === 1 ? "1 pull request has" : `${String(count)} pull requests have`} merged from Owlery on a hotfix branch without a cleared inspection.`;
}

/** What the dialog says of a repository's hotfix prefix, as `config.json` at `path` holds it, with how many pull requests opened from Owlery under it (H3 and H6 of #64): the default where no key stands, the prefix it writes, none for null, or the sentence of a value that does not read. */
function hotfixLine(hotfix: HotfixShown, path: string, count: number): string {
  const opened = hotfixOpened(count);
  if (hotfix.is === "unread") return `Hotfix prefix does not read: ${hotfix.says}. No branch is a hotfix branch until it reads. ${opened}`;
  if (hotfix.is === "none") return `Hotfix prefix: none, as \`${path}\` holds null under \`${HOTFIX_KEY}\`, so no branch opens a pull request without a cleared inspection. ${opened}`;
  if (hotfix.is === "unset") return `Hotfix prefix: \`${hotfix.prefix}\`, since \`${path}\` holds no \`${HOTFIX_KEY}\` key. ${opened}`;
  return `Hotfix prefix: \`${hotfix.prefix}\`, kept in \`${path}\` under \`${HOTFIX_KEY}\`. ${opened}`;
}

/**
 * What the dialog says of a plan's move of the check that the workflow at
 * `path` makes: the version the workflow fetches the check at and the one
 * the commit moves it to, then a sentence for each thing the check at the
 * first does not read where the daemon says so: the first line of the
 * root's `README.md`, the list of accepted inspectors where the repository
 * declares one, the hotfix prefix where one stands, and the AICD spellings.
 */
function moveSays(path: string, move: NonNullable<RecordsPlan["move"]>, held: RecordsPlace | null): string {
  const older = `The check of Owlery ${move.from}`;
  const root = move.readsRoot === false ? ` ${older} does not take \`# What AICD keeps in agentory/\` as the first line of a records root, so until the move it reads \`Policy root\` and \`Small change\` of \`${ROOT}/config.json\` as unset, and it still judges each work item's records under \`${ROOT}/\`.` : "";
  const list = move.readsList === false && held?.inspectors != null && held.inspectors.is !== "unset" ? ` ${older} does not read \`${ACCEPTED_KEY}\`, so every inspector module clears a pull request there until the move.` : "";
  const prefix = move.readsPrefix === false && (held?.hotfix?.is === "unset" || held?.hotfix?.is === "set") ? ` ${older} does not read \`${HOTFIX_KEY}\`, so it fails a hotfix branch's pull request with no cleared inspection until the move.` : "";
  const aicd = move.readsAicd === false ? ` ${older} reads no record or commit in the spelling this app writes, \`aicd\` blocks and \`AICD-Routing:\` trailers, and fails the pull request of each work item the app records until the move.` : "";
  return `\`${path}\` fetches the pull request check of Owlery ${move.from}, older than this app. The commit moves it to Owlery ${move.to}.${root}${list}${prefix}${aicd}`;
}

/** What the dialog says, of a plan that moves the check, of the work items whose records the daemon's readers refuse or did not read: each by its title with its entry's sentence, under a head where any is named, and what those readers read, which leaves out the ones named as not read. */
function unreadSays(plan: RecordsPlan): NonNullable<RecordsWords["unread"]> {
  const named = (plan.unread ?? []).map(({ title, why }) => ({ name: title, why }));
  const readers = "with the readers that cases hold to the check's answers. It read none of the check's other arms.";
  if (named.length === 0) return { head: "", items: [], says: `Owlery read the round records, the broad gate's run and the inspection of each work item of this repository at its branch's head, ${readers} They refuse no work item's records, and the moved check may still refuse a pull request through another arm.` };
  // An entry can be a work item that was not read, so where any is named the sentence leaves those out by their own words.
  return { head: "Work items whose records Owlery's readers refuse or did not read", items: named, says: `Owlery read the round records, the broad gate's run and the inspection at its branch's head of each work item of this repository but those named here as not read, ${readers} Once the check moves, it may refuse the pull requests of the work items named.` };
}

/**
 * What the dialog of the records place says of a repository, given the plan
 * the daemon answered with, or null until it answers, the command the field
 * holds, and the command the plan was asked for. The scope's sentence
 * stands before anything is written, whatever the plan holds, and under it,
 * until the daemon answers the first plan, that the dialog reads. A plan that
 * writes a file is shown whole, and the button that commits is on only
 * where the plan is of the command the field holds, is not blocked, and
 * writes no `config.json` with an empty command. A plan that writes none
 * and is not blocked is a repository that holds every part: the dialog
 * shows what it holds, the list of inspector modules it accepts and the
 * hotfix prefix with how many pull requests opened under it among it where
 * the daemon sends them, and no button to commit. One that writes none and is
 * blocked is shown as a plan that writes a file is, with the refusal: the
 * repository has no folder for a root, git ignores where a work item's
 * records go below its root, something other than a folder stands there,
 * or its checkout does not hold a file of the place as its commit does.
 * Whichever the plan, the dialog says of the workflow it names, written or
 * kept, how an administrator makes the inspection check required on GitHub. A plan that moves
 * the check and writes no other file says the move as `moveSays` does,
 * shows the workflow alone with the text written over the committed file,
 * names each work item whose records the daemon's readers refuse or did not
 * read and what those readers read, hides the field, and offers "Move and
 * commit", on where the plan is not blocked. A setup that also moves the
 * workflow is shown as a setup, with its field, and says the move and the
 * work items so too, and that the commit writes the workflow over the
 * committed file. A plan that moves
 * the records from a root in the earlier form says where they stand and
 * what the commit does with them, that an inspection cleared before the
 * move lapses at its commit, names each file that moves with the path
 * it moves to and whether it is rewritten, each file the commit removes and
 * the workflow it writes whole, says that a rule that requires the check
 * the removed workflow posted has to require `inspection`, hides the field, and offers "Move and
 * commit", on where the plan is not blocked.
 */
export function recordsDialog(repository: Repository, plan: RecordsPlanned | null, command: string, plannedFor: string | null): RecordsWords {
  const head = `Records and check: ${repository.name}`;
  const scope = "Owlery commits work records to this repository. A repository that cannot keep work records in its tree is out of scope for Owlery.";
  const label = "Broad gate command";
  const off = { shown: true, enabled: false, label: "Set up and commit" };
  const unplanned = { head, scope, reading: "", move: "", commit: "", files: [], unread: null, holds: [], gate: { shown: false, enabled: false, label, value: "", says: "" }, required: "", cancel: "Not now" };
  if (plan === null) return { ...unplanned, reading: READING_SAYS, blocked: "", submit: off };
  if ("error" in plan) return { ...unplanned, blocked: plan.error, submit: off };
  const held = recordsOf(repository);
  const config = plan.files.find((file) => file.path.endsWith("/config.json"));
  const workflow = plan.files.find((file) => file.path.startsWith(".github/workflows/"))?.path;
  const required = requiredCheck(workflow ?? null);
  // The key's place and its value, as the daemon last read them.
  const kept = config === undefined ? "" : held?.broadGate == null ? `No \`Broad gate\` key in \`${config.path}\`.` : `Kept in \`${config.path}\`, under \`Broad gate\`.`;
  const migration = plan.migration ?? null;
  if (migration !== null) {
    const { from, moves, removes } = migration;
    const commit = plan.blocked === null && plan.branch !== null ? `This makes one commit on \`${plan.branch}\`: \`${plan.subject}\`. Nothing is pushed.` : "";
    return {
      ...unplanned,
      move: `The work records of this repository stand in \`${from}/\`, in the earlier form of the records, which Owlery reads no record of and runs no chain on. The commit moves each file to \`${ROOT}/\`, with its records rewritten in AICD's forms and every other line as it stands. It rewrites no earlier commit. An inspection cleared before the move lapses at the move's commit, since the move changes paths outside each work item's closing records, and a work item inspected on the move's commit is cleared. A repository whose rules require the check the removed workflow posted requires a check no workflow posts once this commit lands: an administrator requires \`inspection\` in its place.`,
      commit,
      blocked: plan.blocked ?? "",
      files: [
        ...moves.map((move) => ({ path: move.from, text: null, says: move.rewritten ? `\`${move.from}\` moves to \`${move.to}\`, rewritten in AICD's forms.` : `\`${move.from}\` moves to \`${move.to}\` as it stands.` })),
        ...removes.map((path) => ({ path, text: null, says: `The commit removes \`${path}\`.` })),
        ...plan.files.filter((file) => file.text !== null).map((file) => ({ ...file, says: "The commit writes this file whole." })),
      ],
      // Owlery's workflow stands once the move is committed, written by it or kept.
      required: requiredCheck(".github/workflows/owlery-inspection.yml"),
      submit: { shown: true, enabled: plan.blocked === null && plannedFor === command, label: "Move and commit" },
    };
  }
  if (plan.blocked === null && plan.files.every((file) => file.text === null)) {
    const [readme, , workflow] = plan.files;
    const gate = config === undefined || held?.broadGate == null ? kept : `Broad gate: \`${held.broadGate}\`, kept in \`${config.path}\` under \`Broad gate\``;
    return {
      ...unplanned,
      blocked: "",
      required,
      holds: [`Records: \`${readme?.path.replace(/README\.md$/, "") ?? ""}\``, `Check: \`${workflow?.path ?? ""}\``, gate, ...(held?.inspectors == null || config === undefined ? [] : [acceptedLine(held.inspectors, config.path)]), ...(held?.hotfix == null || config === undefined ? [] : [hotfixLine(held.hotfix, config.path, repository.hotfixPullRequests ?? 0), hotfixMerged(repository.hotfixMerges ?? 0)])],
      submit: { ...off, shown: false },
      cancel: "Close",
    };
  }
  const commit = plan.blocked === null && plan.branch !== null ? `This makes one commit on \`${plan.branch}\`: \`${plan.subject}\`. Nothing is pushed.` : "";
  const move = plan.move ?? null;
  const overWritten = (path: string): string => `The commit writes this text over the committed \`${path}\`, whole.`;
  // A plan that moves the workflow and writes no other file is the move of the check; one that also writes a file of the setup is a setup, which shows its files and its field.
  if (move !== null && !plan.files.some((file) => file.text !== null && file.path !== workflow)) {
    // The one file a move writes is the workflow, over the committed one; the files it keeps are not shown.
    const moved = plan.files.filter((file) => file.text !== null);
    return {
      ...unplanned,
      move: moveSays(workflow ?? "", move, held),
      commit,
      blocked: plan.blocked ?? "",
      files: moved.map((file) => ({ ...file, says: overWritten(file.path) })),
      unread: unreadSays(plan),
      required,
      submit: { shown: true, enabled: plan.blocked === null && plannedFor === command, label: "Move and commit" },
    };
  }
  const writesConfig = config !== undefined && config.text !== null;
  const proposed = writesConfig && plan.proposedBroadGate !== null && command === plan.proposedBroadGate;
  return {
    head,
    scope,
    reading: "",
    move: move === null ? "" : moveSays(workflow ?? "", move, held),
    commit,
    blocked: plan.blocked ?? "",
    files: plan.files.map((file) => ({ ...file, says: file.text === null ? `\`${file.path}\` stands and is kept.` : move !== null && file.path === workflow ? overWritten(file.path) : "" })),
    unread: move === null ? null : unreadSays(plan),
    holds: [],
    gate: {
      shown: config !== undefined,
      enabled: writesConfig,
      label,
      value: writesConfig ? command : (held?.broadGate ?? ""),
      says: writesConfig ? `Kept in \`${config.path}\`, under \`Broad gate\`.${proposed ? " Owlery read this command from the repository's `package.json`: change it where the repository's whole check is another." : ""}` : kept,
    },
    required,
    submit: { ...off, enabled: plan.blocked === null && plannedFor === command && (!writesConfig || command.trim() !== "") },
    cancel: "Not now",
  };
}

/** The button a repository's row holds before its "+" where its main checkout holds a root in the earlier form, `root`, and no records root: its words, and what it says to a pointer and to a screen reader. A press opens the dialog of the records place, which shows the commit that moves the records. */
export function earlierButton(repositoryName: string, root: string): { label: string; says: string } {
  return { label: "Records in the earlier form", says: `The work records of ${repositoryName} stand in \`${root}/\`, in the earlier form of the records, which Owlery reads no record of and runs no chain on. Open to read the commit that moves them to AICD's forms.` };
}

/** The button a repository's row holds before its "+" where its pull request check is of an older Owlery than the app: its words, and what it says to a pointer and to a screen reader. A press opens the dialog of the records place, which shows the commit that moves the check. */
export function checkButton(repositoryName: string, version: string): { label: string; says: string } {
  return { label: `Check ${version}`, says: `The pull request check of ${repositoryName} is Owlery ${version}'s, older than this app. Open to read the commit that moves it.` };
}
