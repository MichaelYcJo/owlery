// The route of a work item, apart from the page that draws it: the "Route"
// and "When it is done" fields of the "New work item" form, what a creation
// sends of them, and the route dialog of a work item. Like every module of
// this folder, it draws nothing.
import { DEFAULT_BRANCH_PATTERN, DESTINATION_LABELS, type DestinationChoice, mergesInto, PERSON_MERGES_DEFAULT, ROUTE_OPTIONS, type RouteChoice, type RouteName, type WorkItemRoute } from "../../shared/protocol-route";
import { type FormPlan, localOf, planOf } from "./form";

/** What the form's "Route" and "When it is done" fields show and send (`routeFields`). */
export interface RouteFields {
  /** Whether the two fields stand: not where the form registers a repository alone, not before the plan of the repository field's text answers, and not where the plan says the repository is not on the owl chain. */
  shown: boolean;
  route: RouteName;
  routeHint: string;
  /** Whether "When it is done" stands: not for the direct route. */
  destinationShown: boolean;
  destinations: { value: DestinationChoice; label: string }[];
  destination: DestinationChoice | null;
  destinationHint: string;
}

/**
 * The form's "Route" and "When it is done", from the route and the
 * destination the fields hold and the base the menu holds (`baseMenu`).
 * "When it is done" offers "Open the pull request", which it holds when the
 * form opens, "Stop at the branch", and "Merge into <base>" where the base,
 * without a remote's name, is not the default branch and matches none of the
 * patterns of the branches the person merges
 * (`shared/protocol-route.ts#mergesInto`), the base named without the remote's
 * name, as GitHub names the branch the pull request merges into. The merge's
 * hint names the default branch first among the branches the person merges,
 * whatever the patterns hold. Under the review alone it offers "Stop at the
 * branch" alone, and under the direct route it does not stand. A destination
 * the field no longer offers gives way to the first one offered.
 */
export function routeFields(plan: FormPlan | null, repo: string, only: boolean, route: RouteName, destination: DestinationChoice | null, base: string | null): RouteFields {
  const shown = planOf(plan, repo);
  const answered = shown !== null && !("error" in shown) ? shown : null;
  const routeHint = ROUTE_OPTIONS.find((option) => option.value === route)?.hint ?? "";
  const remote = answered !== null && base !== null && answered.remoteBases.includes(base) && !answered.localBases.includes(base);
  const into = base === null ? null : remote ? localOf(base) : base;
  const merges = answered !== null && base !== null && mergesInto(base, remote, answered.personMerges, answered.defaultBranch);
  const destinations: RouteFields["destinations"] =
    route === "direct" ? [] : route === "review" ? [{ value: "stop", label: DESTINATION_LABELS.stop }] : [{ value: "pull-request", label: DESTINATION_LABELS["pull-request"] }, { value: "stop", label: DESTINATION_LABELS.stop }, ...(merges ? [{ value: "merge" as const, label: `Merge into ${into ?? ""}` }] : [])];
  const chosen = destinations.find((offered) => offered.value === destination)?.value ?? destinations[0]?.value ?? null;
  const hints: Record<DestinationChoice, string> = {
    "pull-request": "Owlery opens the pull request once the inspection is cleared.",
    stop: "The branch stays where the chain leaves it.",
    merge: `Owlery merges the pull request into ${into ?? ""} once its inspection is cleared at its head and every check has passed, concluded neutral or was skipped. It never merges into a branch you merge: ${[DEFAULT_BRANCH_PATTERN, ...(answered?.personMerges ?? PERSON_MERGES_DEFAULT).filter((pattern) => pattern !== DEFAULT_BRANCH_PATTERN)].map((pattern) => (pattern === DEFAULT_BRANCH_PATTERN ? (answered?.defaultBranch ?? "the default branch") : pattern)).join(", ")}.`,
  };
  return { shown: !only && answered !== null && answered.owl, route, routeHint, destinationShown: route !== "direct", destinations, destination: chosen, destinationHint: chosen === null ? "" : hints[chosen] };
}

/** What the form says under the hint of a route the person chose, where Create hands the work over: the stages run on the models of Settings, and the orchestrator chooses a work item's models only on the route left to it. */
export const ROUTE_MODELS_SAY = "Its stages run on the models of Settings. Only a route left to the orchestrator has its models chosen for the work item.";

/** The sentence under the route's own hint (`ROUTE_MODELS_SAY`) for `route`, where `handsOver` says Create hands the work over (./form, `pickedForm`), and nothing for the route left to the orchestrator, for the direct route, and where "Open" holds a kind of pane. */
export function routeModelsSays(route: RouteName, handsOver: boolean): string {
  return handsOver && route !== "left" && route !== "direct" ? ROUTE_MODELS_SAY : "";
}

/** What a creation sends of the two fields: the route and the destination where they stand, and nothing where they do not, so the work item stores no route. */
export function routeOf(fields: RouteFields): RouteChoice | undefined {
  return fields.shown ? { route: fields.route, destination: fields.route === "direct" ? null : fields.destination } : undefined;
}

/** What the route dialog of a work item says in place of its fields where the plan of the work item's repository says the repository is not on the Owl Chain. */
export const ROUTE_NOT_ON_CHAIN = "This repository is not on the Owl Chain, so its work items have no route.";

/** What the route dialog adds to the hint of "Direct, no records": a pane opened before the change names the old route to its session, which its start reads before the daemon's store. */
export const DIRECT_PANES_SAYS = "Panes opened before the change carry the Owl Chain until you close them.";

/**
 * The route and the destination the route dialog of a work item opens on:
 * "Whole Owl Chain" with "Open the pull request" for a routing's direct
 * that carries a destination, and so keeps its records, which the dialog's
 * "Route" does not offer, whether the orchestrator judged it or the
 * routing was written so, and for a work item that carries no route;
 * otherwise "Leave it to the orchestrator" where the route was left to the
 * orchestrator (`WorkItemRoute.left`), judged or not; and otherwise the
 * work item's route and destination. A destination "When it is done" does
 * not offer gives way to the first one it offers (`routeFields`).
 */
export function routeOpening(route: WorkItemRoute | null | undefined): { route: RouteName; destination: DestinationChoice } {
  if (!route || (route.route === "direct" && route.destination !== null)) return { route: "whole", destination: "pull-request" };
  const destination = route.destination ?? "pull-request";
  return { route: route.left != null ? "left" : route.route, destination };
}

/** What the route dialog of a work item shows (`routeDialog`): the form's two fields, and the sentence that stands in their place. */
export interface RouteDialog extends RouteFields {
  /** `ROUTE_NOT_ON_CHAIN` where the plan says the repository is not on the Owl Chain, and nothing otherwise. */
  says: string;
}

/**
 * The route dialog of a work item: the form's "Route" and "When it is done"
 * (`routeFields`) for the work item's repository, `repo`, from the plan the
 * dialog asked for it, and for the work item's stored base, with the
 * dialog's choices of the route and the destination. Under "Direct, no
 * records" the route's hint ends with `DIRECT_PANES_SAYS`. Where the plan
 * says the repository is not on the Owl Chain the dialog holds no field and
 * says so, and before the plan answers, and where it was refused, it holds
 * no field and says nothing.
 */
export function routeDialog(plan: FormPlan | null, repo: string, route: RouteName, destination: DestinationChoice | null, base: string | null): RouteDialog {
  const fields = routeFields(plan, repo, false, route, destination, base);
  const shown = planOf(plan, repo);
  const offChain = shown !== null && !("error" in shown) && !shown.owl;
  return { ...fields, routeHint: route === "direct" ? `${fields.routeHint} ${DIRECT_PANES_SAYS}` : fields.routeHint, says: offChain ? ROUTE_NOT_ON_CHAIN : "" };
}
