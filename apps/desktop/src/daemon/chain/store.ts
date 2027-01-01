// The chain as the store keeps it: how many of its stages a work item keeps,
// its stages as a stage is listed on it under that bound, the reading of a
// stored chain, which takes what an older build wrote, and the stages the
// daemon's end cut.
import { type Chain, type ChainStage, type ChainStageKind, type GateRun, type WaitedIssue, CHAIN_STAGE_KINDS } from "../../shared/protocol-chain";
import { type RoleStage, roleStageOf } from "../../shared/protocol-roles";
import { INSPECTOR } from "./prompts";
import { stageName } from "./says";

/** How many of a chain's stages the daemon keeps with its work item, the newest. A chain of two rounds and one fix pass is three, and each round after them adds two or three. */
export const CHAIN_STAGES_KEPT = 50;

/** A chain's stages with `stage` listed as its newest, after the stages it holds, the newest `CHAIN_STAGES_KEPT` of them kept, so a stage listed on a chain that holds that many takes the oldest one's place. A stage before it keeps no files another program runs (`ChainStage.runFiles`): what one that the daemon's end cut left was told before this stage (`cut-stage-files.ts`). The stages given are left as they are. */
export function withNewestStage(stages: readonly ChainStage[], stage: ChainStage): ChainStage[] {
  return [...stages.map(({ runFiles: _runFiles, ...rest }) => rest), stage].slice(-CHAIN_STAGES_KEPT);
}

/** A chain's stages with the listed stage `was`, that object itself and not a stage of the same fields, replaced by `by`, and every other stage in its place; the stages as they are where `was` is no longer listed. */
export function withStageReplaced(stages: readonly ChainStage[], was: ChainStage, by: ChainStage): ChainStage[] {
  return stages.map((stage) => (stage === was ? by : stage));
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;
const isTextOrNull = (value: unknown): value is string | null => value === null || typeof value === "string";
const isNumberOrNull = (value: unknown): value is number | null => value === null || typeof value === "number";

function isGateRun(value: unknown): value is GateRun {
  return isRecord(value) && typeof value.command === "string" && isNumberOrNull(value.exitCode) && typeof value.output === "boolean";
}

/** Whether a stored value is a list of one path or more. */
const isPaths = (value: unknown): value is string[] => Array.isArray(value) && value.length > 0 && value.every((path) => typeof path === "string");

/** The session a stored stage names (`ChainStage.session`): its id with the account it was launched under, or null for none, with those fields alone; nothing where the value or its account is of another form. */
function sessionOf(value: unknown): ChainStage["session"] {
  if (!isRecord(value) || typeof value.id !== "string" || value.id === "") return undefined;
  const { id, account } = value;
  if (account === null) return { id, account };
  if (!isRecord(account) || !Number.isSafeInteger(account.id) || (account.id as number) < 0 || typeof account.name !== "string") return undefined;
  return { id, account: { id: account.id as number, name: account.name } };
}

/** A stage as a file holds one: one written before a chain ran a broad gate has no `gate`, one written before a run named its check holds a run with no `check`, and one written before the rename to IADD may hold an earlier kind (`storedKind`). */
type WrittenStage = Omit<ChainStage, "gate" | "kind"> & { kind: string; gate?: GateRun | null };

/** The kinds a build before the rename to IADD stored a stage under, by the kind this build names: `seal` is the stage `inspection`. A map, so a member name of `Object.prototype`, such as `constructor`, names no kind. */
const EARLIER_KINDS: ReadonlyMap<string, ChainStageKind> = new Map<string, ChainStageKind>([["seal", "inspection"]]);

/** The kind of `CHAIN_STAGE_KINDS` a stored value names: one of them, or an earlier kind (`EARLIER_KINDS`); nothing where it names none. The cost ledger reads a stage's kind with it too. */
export function storedKind(value: unknown): ChainStageKind | undefined {
  if (typeof value !== "string") return undefined;
  return CHAIN_STAGE_KINDS.includes(value as ChainStageKind) ? (value as ChainStageKind) : EARLIER_KINDS.get(value);
}

/** The pair of `ROLE_STAGES` a stored value names, as `roleStageOf` reads it, or the inspector's pair where it names the sealer at the seal, as a build before the rename to IADD stored it; nothing where it names none. */
export function storedRoleStage(value: unknown): RoleStage | undefined {
  if (isRecord(value) && value.role === "sealer" && value.stage === "seal") return INSPECTOR;
  return roleStageOf(value);
}

function isChainStage(value: unknown): value is WrittenStage {
  return (
    isRecord(value) &&
    storedKind(value.kind) !== undefined &&
    typeof value.round === "number" &&
    ["working", "finished", "failed"].includes(value.state as string) &&
    isTextOrNull(value.failure) &&
    typeof value.startedAt === "number" &&
    isNumberOrNull(value.endedAt) &&
    isNumberOrNull(value.headlessId) &&
    typeof value.refusals === "number" &&
    (value.gate === undefined || value.gate === null || isGateRun(value.gate))
  );
}

/**
 * A chain as a file holds one: one written before a chain kept the time of
 * its state has no `since`, and its stages are as a file holds them. A build
 * before the seal rested a chain `reviewed` once its broad gate held, with
 * the head it rested at as `reviewedAt`, and wrote that field, null, on
 * every other chain. An earlier build of this release rested a chain
 * `sealed` where it now rests `rested`.
 */
export type WrittenChain = Omit<Chain, "since" | "stages" | "state"> & { state: Chain["state"] | "sealed" | "reviewed"; reviewedAt?: string | null; since?: number; stages: WrittenStage[] };

/** The states a chain's file may hold: this build's, and `sealed` and `reviewed`, which earlier builds wrote. */
const WRITTEN_STATES: readonly string[] = ["running", "parked", "stopped", "rested", "sealed", "reviewed"];

/**
 * Whether a value is a chain as the store writes one, or as an earlier
 * build wrote one: before a chain kept the time of its state, and before
 * the seal. A chain that this guard refused would fail the guard of its
 * whole file, and the store would then hold no repository.
 */
export function isChain(value: unknown): value is WrittenChain {
  return (
    isRecord(value) &&
    WRITTEN_STATES.includes(value.state as string) &&
    typeof value.says === "string" &&
    (value.reviewedAt === undefined || isTextOrNull(value.reviewedAt)) &&
    Array.isArray(value.stages) &&
    value.stages.every(isChainStage) &&
    (value.since === undefined || typeof value.since === "number")
  );
}

/** The issues a stored chain's build waits for, each its own fields alone, with `person` where it is true and `workItems` where they are ids, as the member of the chain, or no member where the value lists no issues as this build writes them: the hold's next turn then writes them again. */
function waitsForOf(value: unknown): Pick<Chain, "waitsFor"> {
  if (!Array.isArray(value)) return {};
  const issues = value.flatMap((each): WaitedIssue[] => (isRecord(each) && Number.isSafeInteger(each.issue) && (each.issue as number) > 0 && typeof each.says === "string" ? [{ issue: each.issue as number, says: each.says, ...(each.person === true ? { person: true } : {}), ...(Array.isArray(each.workItems) && each.workItems.every((id) => Number.isSafeInteger(id)) ? { workItems: [...(each.workItems as number[])] } : {}) }] : []));
  return issues.length === 0 || issues.length !== value.length ? {} : { waitsFor: issues };
}

/**
 * Only the fields of a chain, each stage a copy, with no run of a check
 * where it was written with none, and a run's `check` where it is a text.
 * A chain written with no `since`
 * takes the end of its newest stage, the start of that stage where it did
 * not end, and 0 where it holds no stage. `atEnd` is kept where it is true,
 * `waits` where it is `request` or `prerequisites`, `waits` with `resumesAt`
 * where they are `usage` and a finite number, `waitsFor` beside `waits`
 * `prerequisites` on a `rested` chain where it lists issues (`waitsForOf`),
 * `stoppedByPerson` on a `stopped` chain where it is true, a stage's `pid` where it is a
 * whole number above 0, its `boot` beside that where it is a text, its `session` where it names one (`sessionOf`), its `runFiles` where
 * they are texts, none left out, a stage's `reached` where it is `usage` on a
 * failed stage, and its `recordsLeft` where it is true, and any other value of
 * each is read as none. A chain an earlier build stored
 * `reviewed` or `sealed` is no chain of this build, and is read as none.
 * `reviewed` said that nothing was owed, and an inspection now is. `sealed`
 * said that the branch was sealed, and stayed so after a later commit lapsed
 * that inspection, which `WorkItem.inspection` now says from the branch's
 * head. The next
 * start reads the step owed from the records.
 */
export function chainOf(chain: WrittenChain): Chain | null {
  if (chain.state === "reviewed" || chain.state === "sealed") return null;
  const newest = chain.stages.at(-1);
  return {
    state: chain.state,
    says: chain.says,
    stages: chain.stages.map(({ kind, round, state, failure, startedAt, endedAt, headlessId, refusals, gate, pid, boot, session, runFiles, reached, recordsLeft }) => ({ kind: storedKind(kind) as ChainStageKind, round, state, failure, startedAt, endedAt, headlessId, refusals, gate: gate ? { command: gate.command, exitCode: gate.exitCode, output: gate.output, ...(typeof gate.check === "string" ? { check: gate.check } : {}) } : null, ...(Number.isSafeInteger(pid) && (pid as number) > 0 ? { pid, ...(typeof boot === "string" && boot !== "" ? { boot } : {}) } : {}), ...(sessionOf(session) === undefined ? {} : { session: sessionOf(session) }), ...(isPaths(runFiles) ? { runFiles: [...runFiles] } : {}), ...(reached === "usage" && state === "failed" ? { reached } : {}), ...(recordsLeft === true ? { recordsLeft } : {}) })),
    since: chain.since ?? newest?.endedAt ?? newest?.startedAt ?? 0,
    ...(chain.atEnd === true ? { atEnd: true } : {}),
    ...(chain.waits === "request" || chain.waits === "prerequisites" ? { waits: chain.waits } : {}),
    ...(chain.state === "rested" && chain.waits === "prerequisites" ? waitsForOf(chain.waitsFor) : {}),
    ...(chain.waits === "usage" && Number.isFinite(chain.resumesAt) ? { waits: chain.waits, resumesAt: chain.resumesAt } : {}),
    ...(chain.state === "stopped" && chain.stoppedByPerson === true ? { stoppedByPerson: true } : {}),
  };
}

/** Why a stage that was working when the daemon ended failed. */
export const DAEMON_ENDED = "the daemon ended while the stage ran";

/** The months as `ps -o lstart=` names them under the C locale. */
const PS_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** How long after a stage's start its process may start: the session's adapter finds its agent and its sandbox's commands before it starts the agent's process. */
export const CUT_START_WITHIN_MS = 60_000;

/**
 * Whether the process a cut stage stored the id of is that stage's own, read
 * from what `ps -o lstart= -p <pid>` printed under the C locale: the start
 * of the process with that id, in local time to the second, such as
 * `Tue Dec  1 10:23:45 2026`. It
 * is where the start is no earlier than the second the stage started in, by
 * the daemon's clock in milliseconds (`ChainStage.startedAt`), and no later
 * than `CUT_START_WITHIN_MS` after it: a process that started before the
 * stage, or long after it, holds an id the system gave again, as it does
 * to every process after a restart of the machine, and is another's. Null
 * where ps printed no start, or one in another form: nothing then shows
 * whose the process is.
 */
export function cutStageRuns(printed: string, startedAt: number): boolean | null {
  const match = /^[A-Z][a-z]{2} ([A-Z][a-z]{2}) +(\d{1,2}) (\d{2}):(\d{2}):(\d{2}) (\d{4})$/u.exec(printed.trim());
  const month = match === null ? -1 : PS_MONTHS.indexOf(match[1] ?? "");
  if (match === null || month < 0) return null;
  const [day = 0, hours = 0, minutes = 0, seconds = 0, year = 0] = match.slice(2).map(Number);
  const started = new Date(year, month, day, hours, minutes, seconds).getTime();
  return started >= Math.floor(startedAt / 1000) * 1000 && started <= startedAt + CUT_START_WITHIN_MS;
}

/**
 * A chain as the store reads it at the daemon's start: only the fields of a
 * chain, each stage naming no headless session, since the next daemon gives
 * that session's id to another. A chain an earlier build stored `reviewed`
 * or `sealed` is read as none (`chainOf`). A chain stored `running` is read as
 * `stopped`: its stage's session ended with the daemon that started it, or
 * goes on with no reader. Its sentence says that the daemon
 * ended while the stage ran, the stage that was working is `failed` and
 * keeps its process id and its session, and
 * the chain is stopped since `now`, the clock of the daemon that reads it:
 * nothing holds when the daemon before it ended. The store names each such
 * work item (`RepositoryStore#cutAtLoad`), and the daemon ends the stage's
 * process where it still runs, and starts the chain again once nothing
 * of the stage's process group stands (`daemon-chain-start.ts#ChainStartSubject.resumeCut`).
 */
export function chainRead(chain: WrittenChain | null | undefined, now: number): Chain | null {
  const copy = chain === undefined || chain === null ? null : chainOf(chain);
  if (copy === null) return null;
  const stages = copy.stages.map((stage): ChainStage => ({ ...stage, headlessId: null }));
  const read: Chain = { ...copy, stages };
  if (read.state !== "running") return read;
  const working = stages.find((stage) => stage.state === "working");
  if (working !== undefined) Object.assign(working, { state: "failed", failure: DAEMON_ENDED });
  return { ...read, state: "stopped", since: now, says: working === undefined ? "The daemon ended while the chain ran." : `The daemon ended while ${stageName(working.kind, working.round).replace(/^[A-Z]/u, (letter) => letter.toLowerCase())} ran.` };
}
