// A work item's route and where its run ends, with the words the form and
// a pane offer them in, the models its routing names for its stages, and
// whether Owlery may merge into a base, read from the patterns of the
// branches the person merges.
import type { ModelChoice, StageName } from "./stage-models";

/** A work item's route as the person names it (`docs/aicd.md` *A work item's route*): the whole Owl Chain, a route left to the orchestrator, the inspection alone, the review alone, and the direct route, which makes no records. */
export type RouteName = "whole" | "left" | "inspection" | "review" | "direct";

/** Where a work item's run ends, as the person names it: at the branch, at an open pull request, or at a merge into the work item's base. */
export type DestinationChoice = "stop" | "pull-request" | "merge";

/** The person's answer on a work item's route, in the "New work item" form, in the dialog "Open a release", for each work item the release hands over, in a Claude Code pane of the work item or in the work item's view: the route, and where its run ends, which is null for the direct route alone. Only the person's answer in Owlery's window, in the form, in the dialog that opens a release or in the view, grants the merge. */
export interface RouteChoice {
  route: RouteName;
  destination: DestinationChoice | null;
}

/** The routes the form's "Route" field and a pane's route question (`daemon/chain/routing.ts#routeQuestions`) offer, in order, each with its words and the hint under the field while it is chosen (`docs/aicd.md` *A work item's route*). The first is chosen when the form opens. */
export const ROUTE_OPTIONS: readonly { value: RouteName; label: string; hint: string }[] = [
  { value: "whole", label: "Whole Owl Chain", hint: "Review rounds, the broad gate, and an inspection by an agent that built none of the work." },
  { value: "left", label: "Leave it to the orchestrator", hint: "The orchestrator chooses the whole chain, the inspection only, the review only or direct from the issue, the change and this repository's earlier work, and writes why. Direct leaves your look as a step." },
  { value: "inspection", label: "Inspection only", hint: "The broad gate and an inspection, with no review round." },
  { value: "review", label: "Review only", hint: "Review rounds and nothing after them. The pull request's check fails, since no inspection clears it." },
  { value: "direct", label: "Direct, no records", hint: "One agent makes the change in this pane, with no records. Its pull request is not judged, and the pane's agent opens it." },
];

/** The words of each route the orchestrator can judge a route left to it to be, where the window and a pane's `choose-route` name a judged route (`daemon/chain/routing.ts#routeChoiceOf`), and a routing's direct whose block the person removed, which keeps its records too. A judged direct keeps its records and leaves the person's look as a step, so its words are not those of the direct route the person chooses in `ROUTE_OPTIONS`, which makes none. */
export const JUDGED_LABEL: Readonly<Record<Exclude<RouteName, "left">, string>> = { whole: "Whole Owl Chain", inspection: "Inspection only", review: "Review only", direct: "Direct, left to your look" };

/** The words of the two destinations whose words take no base, as the form's "When it is done" and a pane's route question offer them. The merge's words name the base, so each place that offers it builds them. */
export const DESTINATION_LABELS: Readonly<Record<"pull-request" | "stop", string>> = { "pull-request": "Open the pull request", stop: "Stop at the branch" };

/** The orchestrator's judgment of a route the person left to it, as the routing's `route` block holds it: the day, `YYYY-MM-DD`, the commit whose diff it read, or null where nothing was built, who judged, and the grounds. */
export interface RouteJudgment {
  day: string;
  read: string | null;
  by: "orchestrator";
  grounds: string;
}

/** A stage the `Models` row of a work item's routing names, as its view shows it: the stage, its model, and where the orchestrator's judgment applied the model inside the person's range, the grounds of its `applies:` line and the model the range brought it from, or null where it stood inside; `applied` is null where no such line stands for the stage. */
export interface RoutedModel {
  stage: StageName;
  model: ModelChoice;
  applied: { grounds: string; from: ModelChoice | null } | null;
}

/** The route the window shows for a work item: the person's answer, or the route the routing names, with `left` where the routing leaves the route to the orchestrator, holding its judgment or null for none yet, and `models`, each stage the routing's `Models` row names in the order of the stages. A routing with no `route` block, and a daemon of an earlier build, send no `left`, and a client reads its absence as null. A routing with no `Models` row, or one that does not read, and a daemon of an earlier build, send no `models`, and a client reads its absence as no models. */
export interface WorkItemRoute extends RouteChoice {
  left?: { judged: RouteJudgment | null } | null;
  models?: readonly RoutedModel[];
}

const ROUTE_NAMES: readonly RouteName[] = ["whole", "left", "inspection", "review", "direct"];
const DESTINATION_CHOICES: readonly DestinationChoice[] = ["stop", "pull-request", "merge"];

/**
 * Whether a value is a route the form can send (`docs/aicd.md` *A work
 * item's route*): one of the routes, with a destination that route takes.
 * The direct route takes none, the review alone takes "stop" alone, and
 * every other route takes any of the three. Other fields are not read.
 */
export function isRouteChoice(value: unknown): value is RouteChoice {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const { route, destination } = value as Record<string, unknown>;
  if (!ROUTE_NAMES.some((name) => name === route)) return false;
  if (route === "direct") return destination === null;
  if (route === "review") return destination === "stop";
  return DESTINATION_CHOICES.some((choice) => choice === destination);
}

/** The pattern that names the repository's default branch, as a GitHub ruleset names it. */
export const DEFAULT_BRANCH_PATTERN = "~DEFAULT_BRANCH";

/** The branches the person merges where the repository's settings name none: its default branch alone. */
export const PERSON_MERGES_DEFAULT: readonly string[] = [DEFAULT_BRANCH_PATTERN];

/**
 * Whether a pattern of the branches the person merges holds a part of a
 * GitHub ruleset's `ref_name` syntax that `matchesBranch` does not read: `?`,
 * `[`, a backslash, a `~` name other than `~DEFAULT_BRANCH` itself, `~ALL`
 * among them, or the prefix `refs/heads/`. The settings refuse such a
 * pattern, and `matchesBranch` reads it as matching every name.
 */
export function unreadPattern(pattern: string): boolean {
  return pattern !== DEFAULT_BRANCH_PATTERN && (/[?[\\~]/u.test(pattern) || pattern.startsWith("refs/heads/"));
}

/**
 * Whether a branch's name matches a pattern of the branches the person
 * merges, in the syntax of a GitHub ruleset's `ref_name` written without
 * `refs/heads/`: `*` matches any characters within one segment, so no `/`,
 * `**` matches any characters across segments, `/` among them, `**` followed
 * by `/` matches zero or more whole segments, each with its `/`, as GitHub's
 * reading does, and every other character matches itself, a dot, a brace and
 * a lone `]` among them. `~DEFAULT_BRANCH` matches the repository's
 * default branch, `defaultBranch`, and every name where that branch is not
 * known, so that no merge is offered into a branch that may be it. A pattern
 * `unreadPattern` names matches every name, so that a part of the syntax
 * Owlery does not read never lets a merge through.
 */
export function matchesBranch(name: string, pattern: string, defaultBranch: string | null): boolean {
  if (pattern === DEFAULT_BRANCH_PATTERN) return defaultBranch === null || name === defaultBranch;
  if (unreadPattern(pattern)) return true;
  let expression = "";
  for (let at = 0; at < pattern.length; at += 1) {
    if (pattern.startsWith("**/", at)) {
      expression += "(?:.*/)?";
      at += 2;
    } else if (pattern.startsWith("**", at)) {
      expression += ".*";
      at += 1;
    } else if (pattern[at] === "*") expression += "[^/]*";
    else expression += (pattern[at] ?? "").replace(/[\\^$.|?+()\[\]{}]/gu, "\\$&");
  }
  return new RegExp(`^${expression}$`, "u").test(name);
}

/** The branch a base names, as the patterns read it: the base itself, or, where `remote` says that it is a remote's branch, named `<remote>/<branch>`, the name after its first slash, which ends the remote's name. */
export function branchOf(base: string, remote: boolean): string {
  return remote ? base.slice(base.indexOf("/") + 1) : base;
}

/**
 * Whether Owlery may merge a pull request into a base (`docs/aicd.md` *A
 * work item's route*): where the base's name, without a remote's name, is
 * not the repository's default branch, `defaultBranch`, and matches none of
 * `personMerges`, the patterns of the branches the person merges
 * (`matchesBranch`). The default branch is the person's to merge whatever
 * the patterns hold, so a list without `~DEFAULT_BRANCH` adds branches to
 * it and takes none away, and where the default branch is not known no base
 * is merged into, since any may be it. `remote` says that the base is a
 * remote's branch (`branchOf`).
 */
export function mergesInto(base: string, remote: boolean, personMerges: readonly string[], defaultBranch: string | null): boolean {
  const name = branchOf(base, remote);
  if (defaultBranch === null || name === defaultBranch) return false;
  return !personMerges.some((pattern) => matchesBranch(name, pattern, defaultBranch));
}
