// The "New work item" form, apart from the page that draws it: the buttons
// and words that open it, the kind of pane it starts on, what it sends of its
// fields, the plan it shows of the branch, the folder and the setup, the
// menus of the branch and the base with a base's fetch, and what it shows for
// the issues picked. Like every module of this folder, it draws nothing.
import { planWarning } from "../../shared/machine";
import { BASE_FETCH_MS, type BaseFetch } from "../../shared/protocol-repository";
import type { RouteName } from "../../shared/protocol-route";
import type { PaneKind, PaneKindInfo } from "../../shared/protocol-sessions";
import { type PlanAnswered } from "./plan";
import { COPIES_SAYS, shownText, whoseCommand } from "./shown-command";
import { ageOf } from "./words";

/** The first kind of pane that reports its agent's state: the one the "New work item" form starts on. */
export function agentKind(paneKinds: readonly PaneKindInfo[]): PaneKind | undefined {
  return paneKinds.find((offered) => offered.reportsState)?.kind;
}

/** What a pointer over the "+" button at the sidebar's top is told: it creates a work item, and its form is where a repository is registered alone. */
export const NEW_WORK_ITEM_SAYS = "Create a work item: a new worktree in a repository, on a branch picked in the form or made later. The form can also register a repository alone.";
/** What a pointer over the form's choice "Register the repository only" is told. */
export const REGISTER_ONLY_SAYS = "Add the repository to the sidebar without creating a work item, a branch or a worktree.";

/** The two icon buttons of a repository's row: the name of each, which a screen reader is told, and what a pointer over it is told that a press does. */
export function rowButtons(repositoryName: string): Record<"add" | "menu", { name: string; says: string }> {
  return {
    add: { name: `New work item in ${repositoryName}`, says: `Create a work item in ${repositoryName}: a new worktree.` },
    menu: { name: `Menu of ${repositoryName}`, says: `Open the menu of ${repositoryName}: its settings, its icon, hiding it and removing it.` },
  };
}

/**
 * What the "New work item" form sends of its fields, in a creation and in a
 * plan, or why it sends nothing. `name` is the name the window generated for
 * this opening of the form, and the title may be empty: the daemon then names
 * the work item by `name`. `base` is the menu's choice, and null where the
 * menu holds none or the request is a plan. `branch` is the branch picked to
 * check out (`branchMenu`), and null where none is picked or the request is
 * a plan: the daemon then makes the worktree with no branch. `issues` are
 * the numbers of the issues picked in the "Issue" field, in the order picked,
 * and none where none is picked or the request is a plan. An empty folder
 * is refused here, in the form's own words. The daemon refuses every folder
 * that is not absolute, since it would run git with one in the daemon's own
 * folder.
 */
export function workItemFields(repo: string, title: string, name: string, base: string | null, branch: string | null, issues: readonly number[] = []): { repo: string; title: string; name: string; base?: string; branch?: string; issues?: number[] } | { error: string } {
  const fields = { repo: repo.trim(), title: title.trim(), name, ...(base === null ? {} : { base }), ...(branch === null ? {} : { branch }), ...(issues.length === 0 ? {} : { issues: [...issues] }) };
  if (!fields.repo) return { error: "Choose the repository folder." };
  return fields;
}

/** The folder the form registers a repository by, where "Register the repository only" is chosen: the repository field's text without the spaces around it. An empty one is refused here, in the words a creation's is. */
export function registerFields(repo: string): { folder: string } | { error: string } {
  const folder = repo.trim();
  return folder ? { folder } : { error: "Choose the repository folder." };
}

/**
 * What the "New work item" form holds of its latest plan: the daemon's
 * answer, and `repo`, the repository field's text the plan was asked for,
 * without the spaces around it.
 */
export type FormPlan = { repo: string } & PlanAnswered;

/**
 * Which of the form's plans a message from the daemon answers, by its request
 * id: the `latest` one, which the form shows, an `earlier` one, which it does
 * not, or none, `other`. `asked` holds the ids of the plans not yet answered.
 */
export function planAnswer(latest: number | undefined, asked: ReadonlySet<number>, requestId: number): "latest" | "earlier" | "other" {
  if (!asked.has(requestId)) return "other";
  return requestId === latest ? "latest" : "earlier";
}

/** The plan the form holds, where it was asked for the text the repository field holds now. */
export function planOf(plan: FormPlan | null, repo: string): FormPlan | null {
  return plan !== null && plan.repo === repo.trim() ? plan : null;
}

/** A part of the words in the form's place of the branch: a branch's name, `fact`, which the form sets in `--font-fact`, or words around one. */
export interface PlanPart {
  text: string;
  fact: boolean;
}

/**
 * The local branch a creation checks out for a remote's branch the form
 * offers, such as `release` for `origin/release`: the name after the
 * remote's, which the plan does not name apart, so the first slash is read
 * as the end of it.
 */
export function localOf(remoteBranch: string): string {
  return remoteBranch.slice(remoteBranch.indexOf("/") + 1);
}

/**
 * What the place of the branch says of a creation (`planLine`), where the
 * plan names the branches worktrees hold, given the branch picked in the
 * form's "Branch" menu, or "" for none: that the first commit or a rename
 * makes the branch the plan names, or, where `issue` says an issue is
 * picked, that the creation makes it with the issue's record; that a local
 * branch is checked out, and
 * that a remote's branch is checked out as a local branch of its name that
 * tracks it, or as the local branch of that name where one stands, as the
 * daemon does (../../shared/protocol, `createWorkItem`).
 */
function branchParts(plan: { branch: string; localBases: string[] }, picked: string, issue: boolean): PlanPart[] {
  const words = (text: string): PlanPart => ({ text, fact: false });
  const name = (text: string): PlanPart => ({ text, fact: true });
  if (picked === "") return issue ? [words("Makes "), name(plan.branch), words(" with the issue's record.")] : [words("No branch yet. The first commit or a rename makes "), name(plan.branch), words(".")];
  if (plan.localBases.includes(picked)) return [words("Checks out "), name(picked), words(".")];
  const local = localOf(picked);
  if (plan.localBases.includes(local)) return [words("Checks out "), name(local), words(".")];
  return [words("Checks out "), name(local), words(", tracking "), name(picked), words(".")];
}

/**
 * What the form shows under the name: what the creation does of the branch,
 * as `branchParts` says it for `picked`, the branch the "Branch" menu holds
 * or "" for none, and for `issues`, how many issues are picked; the folder the work item will get, and the setup it
 * gets, before the person creates it: the copy where the setup names files,
 * and the command that runs, with whether it is the person's own or the
 * repository's, unless it is one of the repository's the person has not
 * approved, where the form asks about it in its place
 * (`setup-approval.ts#setupAsk`); and the
 * warning of the room the worktrees would take, one for each issue picked
 * and one where none is, where the daemon sent its disk
 * (`shared/machine.ts#planWarning`). With two issues or more picked, each
 * work item takes a branch and a folder of its issue's title, so the place
 * names neither, and holds the setup and the warning alone. Where the plan names no held
 * branches, as a daemon of an earlier build's, which cuts the plan's branch
 * at the creation, the place shows that branch's name alone. Where the
 * daemon refused the plan, `failed`, its message stands in the branch's
 * place. Nothing where the form holds no answer for the repository field's
 * text.
 */
export function planLine(plan: FormPlan | null, repo: string, picked: string, issues = 0): { branch: PlanPart[]; worktree: string; setup: string; warning: string; failed: boolean } {
  const shown = planOf(plan, repo);
  if (shown === null) return { branch: [], worktree: "", setup: "", warning: "", failed: false };
  if ("error" in shown) return { branch: [{ text: shown.error, fact: false }], worktree: "", setup: "", warning: "", failed: true };
  const setup = [shown.includes ? COPIES_SAYS : null, shown.setupCommand === null || shown.setupCommandFrom === "unapproved" ? null : `Then runs ${whoseCommand(shown.setupCommandFrom)}: ${shownText(shown.setupCommand)}`].filter((sentence) => sentence !== null).join(" ");
  const warning = shown.disk === null ? "" : planWarning(shown.disk, Math.max(issues, 1));
  if (issues > 1) return { branch: [], worktree: "", setup, warning, failed: false };
  const branch = shown.held === null ? [{ text: shown.branch, fact: true }] : branchParts(shown, picked, issues > 0);
  return { branch, worktree: shown.worktree, setup, warning, failed: false };
}

/** A branch the person picked in the form's "Branch" menu, and the repository field's text it was picked under. */
export interface BranchChoice {
  repo: string;
  branch: string;
}

/** An option of the form's "Branch" menu: the branch, the words it shows, and whether it cannot be picked, as a branch a worktree has checked out. */
export interface BranchOption {
  value: string;
  label: string;
  disabled: boolean;
}

/**
 * The form's "Branch" menu, under "Starts from": whether it is `shown`, the
 * `local` branches and the `remote` ones, each as an option, and the `value`
 * picked, "" for "No branch yet", which stands first and is chosen when the
 * form opens. A branch a worktree has checked out, the main checkout among
 * them, cannot be picked, and its label ends in that worktree's folder; so
 * does a remote's branch whose local branch of its name is held, which the
 * daemon would check out. The value is the person's choice while the
 * repository field's text is the one it was made under and the menu offers
 * it, and otherwise "". The menu is hidden where the plan names no held
 * branches, as a daemon of an earlier build's, which picks no branch, and
 * holds nothing where the form holds no answer for the field's text or the
 * daemon refused the plan.
 */
export function branchMenu(plan: FormPlan | null, choice: BranchChoice | null, repo: string): { shown: boolean; local: BranchOption[]; remote: BranchOption[]; value: string } {
  const shown = planOf(plan, repo);
  if (shown === null || "error" in shown) return { shown: true, local: [], remote: [], value: "" };
  if (shown.held === null) return { shown: false, local: [], remote: [], value: "" };
  const held = shown.held;
  const option = (value: string, local: string): BranchOption => {
    const holder = held.find(({ branch }) => branch === local);
    return holder === undefined ? { value, label: value, disabled: false } : { value, label: `${value}, checked out in ${holder.folder}`, disabled: true };
  };
  const local = shown.localBases.map((branch) => option(branch, branch));
  const remote = shown.remoteBases.map((branch) => option(branch, localOf(branch)));
  const kept = choice !== null && choice.repo === shown.repo && [...local, ...remote].some((offered) => offered.value === choice.branch && !offered.disabled) ? choice.branch : "";
  return { shown: true, local, remote, value: kept };
}

/** The option of the form's "Open" that hands one issue over with no pane, its value, which names no kind of pane, its words, and the hint under the field while it is chosen. */
export const HAND_OVER_OPTION = { value: "nothing", label: "Nothing: Owlery builds it", hint: "Owlery designs, builds and reviews the work while you are away, and asks its questions once." } as const;

/**
 * What the "New work item" form shows for `count` issues picked, with `open`
 * the value "Open" holds and `route` the route "Route" holds, null where the
 * field does not stand: with two or more, `several`, under which "Open" is
 * hidden; with exactly one, on any route but direct, which the daemon refuses
 * an issue on, `offers`, under which "Open" offers `HAND_OVER_OPTION`; and
 * `handsOver` with two or more, or with one where "Open" holds that option,
 * under which "Name" and "Branch" are hidden, since each work item takes its
 * issue's title and a branch Owlery makes from it and the creation opens no
 * pane. It also gives the words of the form's main button.
 */
export function pickedForm(count: number, open: string | null = null, route: RouteName | null = null): { several: boolean; offers: boolean; handsOver: boolean; create: string } {
  if (count > 1) return { several: true, offers: false, handsOver: true, create: `Create ${String(count)} work items` };
  const offers = count === 1 && route !== "direct";
  return { several: false, offers, handsOver: offers && open === HAND_OVER_OPTION.value, create: "Create" };
}

/** What the form says where Create is pressed before it shows the plan of the repository field's text. */
export const PLAN_AWAITED = "Wait until the form shows what this folder's work item gets, its setup among it.";

/**
 * The setup command the form shows for the repository field's text, whole,
 * which a creation carries so the daemon runs no other: the plan's, or none
 * where the daemon refused the plan. Nothing while the form holds no answer
 * for the field's text, as after a key in it and before the plan answers,
 * and the form then creates nothing.
 */
export function shownSetup(plan: FormPlan | null, repo: string): { setupCommand: string | null } | null {
  const shown = planOf(plan, repo);
  if (shown === null) return null;
  return { setupCommand: "error" in shown ? null : shown.setupCommand };
}

/** A base a person chose in the form's menu, and the repository field's text it was chosen under. */
export interface BaseChoice {
  repo: string;
  base: string;
}

/**
 * The form's menu of the branches a work item can start from: the default
 * base `first`, then the `local` branches and the `remote` ones without it,
 * and the `value` chosen. The value is the person's choice while the
 * repository field's text is the one it was made under and the plan lists it,
 * and otherwise the default base, or the first base listed where the
 * repository has none. The menu holds nothing, and its value is null, where
 * the form holds no answer for the repository field's text or the answer
 * lists no base.
 */
export function baseMenu(plan: FormPlan | null, choice: BaseChoice | null, repo: string): { first: string | null; local: string[]; remote: string[]; value: string | null } {
  const shown = planOf(plan, repo);
  if (shown === null || "error" in shown) return { first: null, local: [], remote: [], value: null };
  const first = shown.defaultBase;
  const local = shown.localBases.filter((base) => base !== first);
  const remote = shown.remoteBases.filter((base) => base !== first);
  const listed = [...(first === null ? [] : [first]), ...local, ...remote];
  const kept = choice !== null && choice.repo === shown.repo && listed.includes(choice.base) ? choice.base : null;
  return { first, local, remote, value: kept ?? listed[0] ?? null };
}

/**
 * What the "New work item" form holds of the fetch of one base it asked the
 * daemon for: `awaited` until an answer comes, then what a `baseFetched`
 * carries, or the error the daemon refused the request with.
 */
export type BaseAnswer = "awaited" | BaseFetch | { error: string };

/** How long, in milliseconds, the form says that it fetches a base with no answer: the daemon's own limit for a fetch and two seconds more. A daemon of a build before the fetch never answers, and against it `answerWaits` ends the request first, after `ANSWER_WAIT_MS`. */
export const BASE_ANSWER_MS = BASE_FETCH_MS + 2_000;

/** The name the form keeps the fetch of a base under: the repository field's text without the spaces around it, and the base. No branch's name holds a line break. */
export function baseKey(repo: string, base: string): string {
  return `${repo.trim()}\n${base}`;
}

/**
 * Whether the form asks the daemon to fetch `base`, the value its menu
 * holds: where the plan it holds for the repository field's text lists the
 * base among the remotes' branches and not among the local ones, which the
 * daemon reads first, and `asked`, the keys of the bases asked for since the
 * form opened, does not hold it. Never under `only`, the choice "Register
 * the repository only", which starts no work item.
 */
export function asksFetch(plan: FormPlan | null, base: string | null, repo: string, only: boolean, asked: { has(key: string): boolean }): boolean {
  const shown = planOf(plan, repo);
  if (only || base === null || shown === null || "error" in shown) return false;
  return shown.remoteBases.includes(base) && !shown.localBases.includes(base) && !asked.has(baseKey(repo, base));
}

/**
 * What the form says under its menu "Starts from" of `base`, the menu's
 * value, from what it holds of that base's fetch: that the branch is being
 * fetched, the commit the remote's branch is at, or why it could not be
 * fetched, the commit it starts at and how long the clone has held that
 * commit, which is not how long ago the clone last fetched. A refusal is said
 * in its own words. Nothing for a local base, for a base no fetch was asked
 * of or answered for, and with no base in the menu.
 */
export function baseSays(base: string | null, answer: BaseAnswer | null | undefined, now: number): string {
  if (base === null || answer == null) return "";
  if (answer === "awaited") return `Fetching ${base}…`;
  if ("error" in answer) return answer.error;
  const commit = answer.commit.slice(0, 7);
  if (answer.fetch === "fetched") return `Fetched: ${base} is at ${commit}.`;
  if (answer.fetch === "none") return "";
  const held = answer.since === null ? "" : `, which the clone has held for ${ageOf(answer.since, now)}`;
  return `${base} could not be fetched (${String(answer.failure)}). It starts as last fetched, at ${commit}${held}.`;
}

/** What the window's status line says once a creation is answered whose base's fetch was answered after the person pressed Create: `baseSays`'s sentence of a branch that could not be fetched, and nothing of any other answer. */
export function lateSays(base: string, answer: BaseAnswer | null, now: number): string {
  return answer !== null && answer !== "awaited" && "fetch" in answer && answer.fetch === "kept" ? baseSays(base, answer, now) : "";
}

/** What the form holds of a base's fetch once `BASE_ANSWER_MS` has passed since it asked: nothing where no answer came, and the answer where one did. */
export function unanswered(answer: BaseAnswer | null): BaseAnswer | null {
  return answer === "awaited" ? null : answer;
}
