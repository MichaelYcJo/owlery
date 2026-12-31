// The chain command's subcommands that set a work item up before its
// chain's first stage: `choose-route`, which prints the route that stands or
// the pane's question and has the daemon keep the person's answer, `start`,
// which declares the work item's routing, `models`, which prints each
// stage's model in force for the routing, and `migrate`, which moves the
// worktree's records from the earlier form to AICD's. What each reads of
// where it runs is `chain-command-here.ts`'s.
import { join, relative } from "node:path";
import { DESTINATION_LABELS, type DestinationChoice, JUDGED_LABEL, ROUTE_OPTIONS, type RouteChoice, type RouteName } from "../shared/protocol-route";
import { OWL_CHAIN_SKELETON, type SkeletonName } from "../shared/protocol-skeletons";
import { APART_LABEL, type RouteAnswer, routeAnswerOf, routeChoiceOf, routeQuestions } from "./chain/routing";
import { inFolder } from "./chain/step";
import { ROUTING_FILE, workItemDirectories } from "./decision-record";
import { modelsOf, modelsValue, routeRows, routingAnswer } from "./routing-declaration";
import { readRecordsPlace, rootOf } from "./records-place";
import { earlierRecordsSays, migrateRecords, planMigration } from "./records-migration";
import { repositoryFileText } from "./repository-file";
import { Ledger } from "./ledger";
import { whyNoCommandOver } from "./loose-records";
import { ModelOutcomes } from "./model-outcomes";
import { modelRecord, personalDefaults, stagesInForce } from "./stage-models";
import { personalRanges } from "./stage-ranges";
import { DIRECT_SAYS } from "./pane-chain";
import { type StoredAnswer, askRoute } from "./turn-socket";
import { declaredDirectory } from "./stages-before-build";
import { newCommits } from "./branch-since-base";
import { uncommittedPaths, worktreeHead } from "./commit-reads";
import { repositoryOf } from "./worktree-repository";
import { insideSays } from "./submodule-loose";
import { standsAt, whyNoCommitFrom } from "./worktree-stands";
import { type CommandContext, NO_BRANCH_HERE, Refusal, USAGE, baseHere, gitSays, here, parsed, routedHere, runFolder, turnSocket, workflowHere } from "./chain-command-here";

/** The answers `start` takes on `--automation`, which are the ones the pull request check reads in a routing's `Automation` row (`pr-check/lib/routing.py`). */
const AUTOMATION_ANSWERS = ["yes", "no"] as const;

/** What `start` is refused with where the pane's environment names the direct route, which makes no AICD records. */
const DIRECT_ROUTE_SAYS = "This work item's route makes no AICD records, so no chain runs for it.";

/** A route that stands for the work item, as `choose-route` prints it: the route, its destination, null for the direct route alone, and where it was read, a routing that names the branch, or the person's stored answer: the "New work item" form's, the work item's view's or a pane's. */
interface Stands {
  route: RouteName;
  destination: DestinationChoice | null;
  from: "routing" | "form" | "pane";
}

/** What `routeStanding` read: a route the person answered with where it was answered, none, a value of `OWLERY_ROUTE` that does not read, no daemon that answers, or the daemon's refusal. */
type RouteStanding = { is: "stands"; answer: RouteAnswer | "direct"; from: "form" | "pane" } | { is: "none" } | { is: "unread"; named: string } | { is: "no daemon" } | { is: "refused"; why: string };

/** What `choose-route` is refused with where no daemon answers on the turn socket. */
export const NO_DAEMON_ROUTE_SAYS = "No daemon of Owlery answers on this pane's socket, so a route answered here would be kept nowhere. Ask the person nothing of the route: `start` then writes the route the work item's workflow writes where nobody chose one, the whole Owl Chain or, under a workflow that runs no review round, the inspection alone, as for a work item made before routes were offered.";

/** A stored route as the routing is written from it: the direct route, or the answer with its day, `in` `pane` where a pane gave it, and `in` `view` where the person changed it in the work item's view and that change waits for its commit. */
function answerOfStored(stands: StoredAnswer, waits: boolean): RouteAnswer | "direct" {
  if (stands.route === "direct" || stands.destination === null) return "direct";
  return { route: stands.route, destination: stands.destination, answered: stands.answered, ...(waits ? { in: "view" as const } : stands.in === "pane" ? { in: stands.in } : {}) };
}

/**
 * The person's answer on the work item's route that stands for the
 * worktree, which `choose-route`, `start` and `ask` read alike: the route the
 * daemon stores for the work item, asked on the turn socket
 * (`turn-socket.ts#askRoute`), since the person can have changed it after the
 * pane opened; and where no daemon answers or it stores none, the route the
 * pane was opened with, which `OWLERY_ROUTE` names
 * (`chain/routing.ts#routeAnswerOf`).
 */
export async function routeStanding(context: CommandContext, worktree: string): Promise<RouteStanding> {
  const reply = await askRoute(turnSocket(context), { is: "route", folder: worktree });
  if (reply?.is === "route" && reply.stands !== null) return { is: "stands", answer: answerOfStored(reply.stands, reply.waits === true), from: reply.stands.in };
  const named = context.env.OWLERY_ROUTE ?? "";
  if (named !== "") {
    const answer = routeAnswerOf(named);
    if (answer === null) return { is: "unread", named };
    return { is: "stands", answer, from: answer !== "direct" && answer.in === "pane" ? "pane" : "form" };
  }
  if (reply?.is === "refused") return { is: "refused", why: reply.why };
  return reply?.is === "route" ? { is: "none" } : { is: "no daemon" };
}

/** The route a `Stands` names, from the answer `routeStanding` read. */
function standsOf(answer: RouteAnswer | "direct", from: Stands["from"]): Stands {
  return answer === "direct" ? { route: "direct", destination: null, from } : { route: answer.route, destination: answer.destination, from };
}

/** The route the `routing.md` of the one directory that names the worktree's branch declares (`chain/routing.ts#routeChoiceOf`), with whether the orchestrator judged it, or null where HEAD names no branch, where no directory or more than one names it, and where the routing is no declaration. A route left to the orchestrator whose `route` block holds no judgment yet stands as `left`, as `inspection-state.ts#routeAt` sends `left` for it; once it is judged, it stands as the route judged, a judged direct with the destination its rows give. */
async function routingStands(worktree: string): Promise<{ stands: Stands; judged: boolean } | null> {
  const branch = await gitSays(worktree, ["symbolic-ref", "--quiet", "--short", "HEAD"]);
  if (branch === null || branch === "") return null;
  const directories = workItemDirectories(worktree, branch);
  const [directory] = directories;
  if (directory === undefined || directories.length > 1) return null;
  const rows = routeRows(repositoryFileText(join(directory, ROUTING_FILE)) ?? "");
  if (rows === null) return null;
  const { route, destination } = routeChoiceOf(rows);
  const judged = rows.left !== null && rows.left.judged !== null;
  return { stands: { route: rows.left !== null && !judged ? "left" : route, destination, from: "routing" }, judged };
}

/**
 * The skeleton of the workflow the worktree's work item runs at HEAD
 * (`chain-command-here.ts#workflowHere`): the one whose `routing.md` names
 * the branch, and the key of the records root's `config.json` alone where no
 * directory, or more than one, names it. It throws a `Refusal` where the
 * choice or the workflow does not read.
 */
async function skeletonHere(context: CommandContext, worktree: string): Promise<SkeletonName> {
  const branch = await gitSays(worktree, ["symbolic-ref", "--quiet", "--short", "HEAD"]);
  const directories = branch === null || branch === "" ? [] : workItemDirectories(worktree, branch);
  const [directory] = directories;
  return (await workflowHere(context, { worktree, directory: directories.length === 1 ? (directory ?? null) : null, head: await worktreeHead(worktree) })).skeleton;
}

/** The words of a route, as the form and `choose-route` print them. */
const routeLabel = (route: RouteName): string => ROUTE_OPTIONS.find(({ value }) => value === route)?.label ?? route;

/** What `choose-route --answer` is refused with where a route stands: a route the orchestrator judged, and a routing's direct whose block the person removed, by its judged words (`shared/protocol-route.ts#JUDGED_LABEL`), so a direct that keeps its records is not named as the direct route the person chooses, and every other route by its label. A direct read from a routing carries the destination its rows give, and the person's direct the daemon stores carries none (`standsOf`). */
function standsSays({ route, destination }: Stands, judged: boolean): string {
  return `The work item's route stands: "${route !== "left" && (judged || (route === "direct" && destination !== null)) ? JUDGED_LABEL[route] : routeLabel(route)}". The person changes it with "Route…" in the work item's menu.`;
}

/**
 * The route and the destination the labels the person chose name, as
 * `choose-route` printed them: one route's label, and at most one label of where
 * the run ends. The review alone takes the branch whatever was chosen, the
 * direct route takes no destination, and a route of the three others with
 * no destination's label takes the pull request, the form's default. The
 * label of the two routes outside AICD is read as no label where a label
 * of `apart` stands beside it, since the person who chose it then chose
 * one of `apart`'s. It throws a `chain-command-here.ts#Refusal` for that label given without a
 * label of `apart`, for a label `choose-route` did not print, which is a
 * route's label the work item's `skeleton` does not offer
 * (`chain/routing.ts#routeQuestions`) as much as a word of no route, and for
 * labels that name no route, two routes or two destinations.
 */
function choiceOf(labels: readonly string[], skeleton: SkeletonName): RouteChoice {
  const destinations = Object.entries(DESTINATION_LABELS) as [Exclude<DestinationChoice, "merge">, string][];
  const { ask, apart } = routeQuestions(skeleton);
  const calls = [...ask.questions, ...(apart?.questions ?? [])];
  const printed = calls.flatMap(({ options }) => options.map(({ label }) => label));
  const apartLabels = (apart?.questions ?? []).flatMap(({ options }) => options.map(({ label }) => label));
  const withApart = labels.some((label) => apartLabels.includes(label));
  const routes: RouteName[] = [];
  const ends: DestinationChoice[] = [];
  for (const label of labels) {
    if (label === APART_LABEL && withApart) continue;
    if (label === APART_LABEL && apart !== undefined) throw new Refusal(`"${APART_LABEL}" names two routes. Put the call \`apart\` names, and pass the label the person chose there.`);
    const route = ROUTE_OPTIONS.find((option) => option.label === label)?.value;
    const end = destinations.find(([, words]) => words === label)?.[0];
    if ((route === undefined && end === undefined) || !printed.includes(label)) throw new Refusal(`"${label}" is none of the labels \`choose-route\` printed: ${printed.map((words) => `"${words}"`).join(", ")}. Pass the label the person chose, as it was printed.`);
    if (route !== undefined) routes.push(route);
    if (end !== undefined) ends.push(end);
  }
  const [route] = routes;
  if (route === undefined || routes.length > 1 || ends.length > 1) throw new Refusal(`\`choose-route --answer\` takes one route's label and at most one label of where the run ends, as \`choose-route\` printed them, and was given ${labels.length === 0 ? "none" : labels.map((label) => `"${label}"`).join(", ")}.`);
  return { route, destination: route === "direct" ? null : route === "review" ? "stop" : (ends[0] ?? "pull-request") };
}

/**
 * The route of the work item, before its first edit, as a pane's session
 * asks it. It runs where the worktree's HEAD names no branch, since it
 * writes no record. With no option it prints the route that stands, from
 * a `routing.md` that names the branch, then from the daemon's store, then
 * from `OWLERY_ROUTE` (`routeStanding`), or, where none stands, the
 * pane's question as the input of `AskUserQuestion` calls, which offers the
 * routes of the skeleton of the work item's workflow
 * (`chain/routing.ts#routeQuestions`, `skeletonHere`). With `--answer <label>`, given once for
 * each label the person chose, it reads them (`choiceOf`), has the daemon
 * keep that route as the work item's (`Daemon#routeKept`), and prints the
 * route kept, with the direct head's sentence where the route is direct.
 * It refuses where no daemon answers, before it prints any question, and
 * passes on the daemon's refusals unchanged. It refuses an answer where a
 * route stands, a value of `OWLERY_ROUTE` that does not read, a label of a
 * route the skeleton does not offer, and a choice or a workflow that does not
 * read.
 */
export async function chooseRoute(context: CommandContext, args: readonly string[]): Promise<object> {
  const labels: string[] = [];
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index] ?? "";
    if (arg !== "--answer") throw new Refusal(`The subcommand takes no option ${arg}.\n${USAGE}`);
    const label = args[index + 1];
    if (label === undefined) throw new Refusal(`The option ${arg} names nothing.\n${USAGE}`);
    labels.push(label);
    index += 1;
  }
  const answering = labels.length > 0;
  const worktree = await gitSays(context.cwd, ["rev-parse", "--show-toplevel"]);
  if (worktree === null || worktree === "") throw new Refusal(`${context.cwd} is in no worktree of a repository, and the chain command runs in a work item's worktree.`);
  const skeleton = await skeletonHere(context, worktree);
  const choice = answering ? choiceOf(labels, skeleton) : null;
  const routing = await routingStands(worktree);
  const standing: RouteStanding = routing === null ? await routeStanding(context, worktree) : { is: "none" };
  if (standing.is === "unread") throw new Refusal(`OWLERY_ROUTE holds ${standing.named}, which names no route of a work item. A pane Owlery opens for a work item names the route the person chose there.`);
  const stands = routing?.stands ?? (standing.is === "stands" ? standsOf(standing.answer, standing.from) : null);
  if (choice === null) {
    if (stands !== null) return { step: "choose-route", stands };
    if (standing.is === "no daemon") throw new Refusal(NO_DAEMON_ROUTE_SAYS);
    if (standing.is === "refused") throw new Refusal(standing.why);
    return { step: "choose-route", stands: null, ...routeQuestions(skeleton) };
  }
  if (stands !== null) throw new Refusal(standsSays(stands, routing?.judged === true));
  const reply = await askRoute(turnSocket(context), { is: "keep-route", folder: worktree, route: choice.route, destination: choice.destination });
  if (reply === null) throw new Refusal(NO_DAEMON_ROUTE_SAYS);
  if (reply.is === "refused") throw new Refusal(reply.why);
  if (reply.is !== "route") throw new Refusal(NO_DAEMON_ROUTE_SAYS);
  const kept: Stands = { route: reply.stands?.route ?? choice.route, destination: reply.stands === null ? choice.destination : reply.stands.destination, from: "pane" };
  return { step: "choose-route", stands: kept, ...(kept.route === "direct" ? { direct: DIRECT_SAYS } : {}) };
}

/**
 * Declares the work item's routing where no directory names the branch, as
 * the daemon's chain does at its first start. With `--automation` the
 * routing holds the `Automation` row with that answer, which `ask` reads,
 * and with no such option it holds no such row. Where a route stands for
 * the work item (`routeStanding`), in the daemon's store or, where it stores
 * none or none answers, in `OWLERY_ROUTE`, the routing holds that
 * route's rows and the person's answer with its day and where it was given,
 * and with none, with no daemon that answers, and where the daemon keeps
 * no work item of the worktree, it holds today's rows. It refuses, with nothing
 * written, what the daemon refuses a start for: a records root whose
 * `config.json` names no broad gate, a change no commit holds, a record
 * of the work item that no commit holds as it stands
 * (`loose-records.ts#whyNoCommandOver`), a branch
 * that left its base, and a branch that holds no commit after its base. It
 * also refuses an answer other than `yes` and `no`, and an answer that a
 * routing which stands does not hold, since it writes no routing that
 * stands; a route that does not read, which it names; the direct route,
 * which makes no records; and `--automation no` under a route left to the
 * orchestrator, which writes `yes`. With `--models` the routing holds the
 * `Models` row with that value, the work item's choice of models the person
 * made at routing, and a value that does not read is refused with the row's
 * sentence (`routing-declaration.ts#modelsOf`) and the usage, as is a value
 * that a routing which stands does not hold.
 */
export async function start(context: CommandContext, args: readonly string[]): Promise<object> {
  const { options } = parsed(args, ["--base", "--automation", "--models"]);
  const given = options.get("--automation");
  const automation = AUTOMATION_ANSWERS.find((answer) => answer === given) ?? null;
  if (given !== undefined && automation === null) throw new Refusal("`start` takes `--automation` with `yes` or `no`: whether the run goes on without stopping for a question.");
  const chose = options.get("--models");
  const choice = chose === undefined ? modelsOf(null) : modelsOf(chose);
  if (!choice.reads) throw new Refusal(`${choice.says}\n${USAGE}`);
  const at = await here(context);
  const { worktree, branch, head } = at;
  // Where no routing stands, the one written holds the route the work item's skeleton writes where nobody chose one.
  const skeleton = at.directory === null ? (await workflowHere(context, at)).skeleton : OWL_CHAIN_SKELETON;
  const standing = await routeStanding(context, worktree);
  if (standing.is === "unread") throw new Refusal(`OWLERY_ROUTE holds ${standing.named}, which names no route of a work item, so \`start\` writes no routing. A pane Owlery opens for a work item names the route the person chose there.`);
  const route = standing.is === "stands" ? standing.answer : null;
  if (route === "direct") throw new Refusal(DIRECT_ROUTE_SAYS);
  if (route?.route === "left" && automation === "no") throw new Refusal("The person left this work item's route to the orchestrator, whose run goes on without stopping for a question, so `start` takes no `--automation no`.");
  const root = rootOf(worktree) ?? "";
  if ((readRecordsPlace(worktree).broadGate ?? "").trim() === "") throw new Refusal(`${root}/config.json of the worktree names no command under "Broad gate", so no broad gate can run on this branch and no inspection can be given. Name the repository's check there, and commit it.`);
  const inside = at.directory === null ? null : relative(worktree, at.directory);
  if (at.directory !== null && inside !== null && automation !== null) {
    const stands = routingAnswer(repositoryFileText(join(at.directory, ROUTING_FILE)) ?? "", "Automation");
    if (stands !== automation) throw new Refusal(`${inside}/${ROUTING_FILE} stands and ${stands === null ? "holds no \`Automation\` row" : `answers \`Automation\` \`${stands}\``}, and \`start\` writes a routing only where none names the branch. Change the row in that file and commit it.`);
  }
  if (at.directory !== null && inside !== null && chose !== undefined) {
    const stands = routeRows(repositoryFileText(join(at.directory, ROUTING_FILE)) ?? "")?.models ?? modelsOf(null);
    const value = stands.reads ? modelsValue(stands.choice) : null;
    if (value !== modelsValue(choice.choice)) throw new Refusal(`${inside}/${ROUTING_FILE} stands and ${value === null ? "its \`Models\` row does not read" : value === "" ? "holds no \`Models\` row" : `chooses \`${value}\` in its \`Models\` row`}, and \`start\` writes a routing only where none names the branch. Change the row in that file and commit it.`);
  }
  const uncommitted = await uncommittedPaths(worktree);
  const loose = uncommitted.filter((path) => inside === null || !inFolder(path, inside));
  if (loose.length > 0) throw new Refusal(`The worktree holds a change no commit holds, at ${loose[0] ?? ""}${loose.length > 1 ? ` and ${String(loose.length - 1)} more` : ""}. A round reads a committed tree: commit the change or remove it first.${await insideSays(worktree, loose[0] ?? "")}`);
  const over = inside === null ? null : await whyNoCommandOver(worktree, inside, head, uncommitted);
  if (over !== null) throw new Refusal(over);
  const base = await baseHere(context, at, options.get("--base"));
  if (base.commit !== null && (await newCommits(worktree, branch, base.commit)) === 0) throw new Refusal("The branch holds no commit after its base, so a round has nothing to read.");
  const directory = await declaredDirectory(worktree, branch, context.now(), undefined, automation, {}, route, choice.choice, null, skeleton);
  return { step: "start", directory: relative(worktree, directory), declared: at.directory === null, head: at.directory === null ? await worktreeHead(worktree) : head };
}

/**
 * Prints each pair of `CHAIN_STAGES` the work item's workflow runs with the model in force and its rung
 * (`stage-models.ts#modelFor`), with the work item's `Models` row at the
 * head where one stands, the person's default and range from
 * `stage-models.json` and `stage-ranges.json` of the run folder and the
 * stage's model in the work item's workflow at the head
 * (`chain-command-here.ts#workflowHere`), and the
 * record of the models the stages ran on (`stage-models.ts#modelRecord`),
 * read from `ledger.jsonl` of the run folder for the repository whose main
 * checkout holds the worktree. A pane's session reads it at routing, to
 * recommend a model for a stage with its grounds (`skills/inspection/SKILL.md`
 * *The models of the stages*). It takes no option, writes and commits
 * nothing, and refuses a `Models` row, and a choice of a workflow or a
 * workflow, that does not read with its sentence.
 */
export async function models(context: CommandContext, args: readonly string[]): Promise<object> {
  parsed(args, []);
  const at = await here(context);
  const workflow = await workflowHere(context, at);
  const stages = stagesInForce(workflow, await routedHere(at), personalDefaults(runFolder(context)), personalRanges(runFolder(context)));
  const repo = await repositoryOf(at.worktree);
  const { record, unnamed } = modelRecord(new Ledger(runFolder(context)).readRepository(repo).entries, new ModelOutcomes(runFolder(context)).ofRepository(repo));
  return { stages, record, unnamed };
}

/**
 * Moves the worktree's records from the earlier form to AICD's in one commit
 * on its branch, as the dialog "Records and check" moves a repository's
 * (`records-migration.ts#migrateRecords`): a root in the earlier form where
 * the worktree holds no records root, and otherwise what the branch kept
 * under the earlier root after it merged a base that moved, and the records
 * of that form such a merge put under the records root, where `migrated` is
 * null. It writes
 * Owlery's workflow of the app's version where the worktree holds none. It
 * refuses, with nothing committed, where the worktree cannot take a commit,
 * where its records stand in no earlier form, where the build names no
 * version, and where the plan is blocked, with the plan's sentence.
 */
export async function migrate(context: CommandContext, args: readonly string[]): Promise<object> {
  parsed(args, []);
  const worktree = await gitSays(context.cwd, ["rev-parse", "--show-toplevel"]);
  if (worktree === null || worktree === "") throw new Refusal(`${context.cwd} is in no worktree of a repository, and \`migrate\` moves a worktree's records.`);
  const stands = await standsAt(worktree);
  const branch = stands === null ? await gitSays(worktree, ["symbolic-ref", "--quiet", "--short", "HEAD"]) : stands.short;
  if (branch === null || branch === "") throw new Refusal(NO_BRANCH_HERE);
  const why = await whyNoCommitFrom(worktree, branch, stands);
  if (why !== null) throw new Refusal(`Owlery cannot commit a record in the worktree now: ${why}.`);
  if (earlierRecordsSays(worktree, branch) === null) throw new Refusal("No work record of the worktree stands in the earlier form, so `migrate` has nothing to move.");
  if (context.version === undefined) throw new Refusal("The chain command was built with no version, so it cannot write the workflow of the pull request check the move writes.");
  const plan = await planMigration(worktree, context.version);
  if (plan.blocked !== null) throw new Refusal(plan.blocked);
  await migrateRecords(worktree, context.version, plan.stamp);
  return { migrated: plan.from, moved: plan.moves.length, removed: plan.removes, written: plan.writes.map((write) => write.path), commit: await worktreeHead(worktree) };
}
