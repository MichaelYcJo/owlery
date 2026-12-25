// The fake adapter: it stands where the Claude adapter does and launches
// nothing, so the daemon's cases run a role session's whole flow, and the
// connector's shape is held by two adapters from the start
// (docs/architecture.md, "Rules that keep it portable", rule 3).
import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from "node:fs";
import { join } from "node:path";
import type { Usage } from "../../shared/protocol-ledger";
import type { RoleStage } from "../../shared/protocol-roles";
import type { AccountLogins, KeptConversation, LoggedUsage, PermissionAction, RoleAdapter, RoleEvent, RoleFeature, RoleStart, RunningConversation } from "./adapter";

/** One request a fake session raises. With `withdraw` the session withdraws it, and waits for no answer to it. */
export interface FakeAsk {
  tool: string;
  action: PermissionAction;
  path: string | null;
  text: string;
  withdraw?: true;
  /** Whether the call fails once it was allowed, as an edit whose old text the file does not hold. */
  fails?: true;
}

export interface FakeAdapterOptions {
  /** The answer to a prompt, in the pieces it arrives in, for the role the session was started with, if any, asked once the session's `work` is done, so an answer can name what the work did. When absent the answer is a text that quotes the prompt, names the role and the stage of a session started with one, and ends with the config folder of a session started under an account's. */
  pieces?: (prompt: string, role?: RoleStage) => string[];
  /** The requests a session raises before its answer, for the prompt and the role it was started with, if any. Each is reported under the id `ask-<n>`, counted from 1 in each session. The session waits until each is answered, but for the ones it withdraws, and its answer then opens with one line for each answer it was given, in the requests' order: `allowed: <tool>` or `refused: <tool>: <reason>`. An allowed one with `fails` is then reported as failed. */
  asks?: (prompt: string, role?: RoleStage) => FakeAsk[];
  /** What a session does in its folder before the first piece of its answer, after its requests were answered: it is called with the folder, the prompt and the role the session was started with, if any, and awaited. A case's crafter commits a fix through it, and hands back the fix's close in its answer (`pieces`). */
  work?: (cwd: string, prompt: string, role?: RoleStage) => void | Promise<void>;
  /** The features the adapter declares, in place of each one `RoleFeature` names. */
  features?: readonly RoleFeature[];
  /** `start`: no session starts. `result`: the turn ends with an error, and exit 1. `exit`: the process exits 1 without a result. */
  fail?: "start" | "result" | "exit";
  /** What a session told to go on with a conversation ends with where it gives a text, for that conversation's id: an error with that text before the session names itself, and exit 1, as an agent that no longer finds the conversation ends. Without it each such session goes on. */
  lost?: (conversation: string) => string | null;
  /** How long each event waits after the one before it. */
  delayMs?: number;
  /** What every `exit` says the process printed on its error stream; nothing when absent. */
  errorOutput?: string;
  /** What the adapter says of its agent at every call of `notice`; nothing to say when absent. */
  notice?: string;
  /** The folder the adapter answers as its default login's at every call of `defaultLoginFolder`; none, as an adapter that found none, when absent. */
  defaultLoginFolder?: string;
  /** What the adapter does with an account's folder, as its `logins`; an adapter that signs no account in when absent. A case gives the Claude Code part with a stand-in for the CLI. */
  logins?: AccountLogins;
  /** What the turn used, for the prompt and the role the session was started with, if any, on the result of a session that succeeds. Without it, and on the result of a session told to fail, the result carries no usage. */
  usage?: (prompt: string, role?: RoleStage) => Usage | null;
  /** The model calls a session makes, for the prompt and the role it was started with, if any, after its work and before the first piece of its answer: each is reported as a `used` event as it ends. Where the session's start gave `budgetUsd` and the calls' costs added up reach it, the turn ends at that call: no piece follows, the result is an error with `budget` set and the usage of the calls made, with their cost, and the process exits 1. None when absent. */
  calls?: (prompt: string, role?: RoleStage) => FakeCall[];
  /** The limit values a session's stream hands over, for the prompt and the role it was started with, if any, and whether it was started as a refresh: each is reported as a `limit` event after the pieces of the answer and before its result. None when absent. */
  limits?: (prompt: string, role: RoleStage | undefined, refresh: boolean) => Omit<Extract<RoleEvent, { type: "limit" }>, "type">[];
  /** The limit value a session's stream hands over as the usage limit ends its turn, for the prompt and the role it was started with, if any: where it gives one, the session does its `work`, reports the value as a `limit` event, and its turn ends with an error, and exit 1, as a turn the usage limit stopped ends; where it gives none, or is absent, the session goes on as the other options say. */
  limitEnd?: (prompt: string, role?: RoleStage) => Omit<Extract<RoleEvent, { type: "limit" }>, "type"> | null;
  /** The id and the model a session reports as its own, for the prompt and the role it was started with, if any. A session that goes on with a conversation reports that conversation's id in place of it, as an agent keeps it. Without it each session reports the id `fake-<n>`, counted from 1 in each adapter, and the model `fake`. */
  session?: (prompt: string, role?: RoleStage) => { id: string; model: string | null };
  /** What a conversation's log says it used, for the config folder, the conversation's id and the mark the daemon asks with, asked at each call of `loggedUsage`. Without it the adapter reads no log, as one that has none. */
  logged?: (folder: string, conversation: string, converted: boolean) => LoggedUsage | null | Promise<LoggedUsage | null>;
  /** What the process of a stopped session does before it has ended: a stop settles once it settles, as a stop waits for a process that ends a moment after its signal. A stopped process has ended at once when absent. */
  ending?: () => Promise<void>;
  /** The stand-in live listing: the conversations that run under a config folder, asked at each call of `runningConversations`, which rejects with what it throws or rejects with. Without it none runs under any folder; null gives the adapter no live listing, as one that cannot tell. */
  running?: ((folder: string) => readonly RunningConversation[] | Promise<readonly RunningConversation[]>) | null;
}

/** One model call a fake session makes: what the call used, which the session reports as a `used` event as the call ends, how long the provider keeps what it wrote to its cache where a case names it, what the call costs in US dollars, which the session adds up against its start's `budgetUsd`, and whether that cost is a guess, which the usage of a turn ended at the cap then says. */
export interface FakeCall {
  usage: Usage;
  cacheMs?: number;
  costUsd: number;
  guessed?: true;
}

/** The digest of its rules every role's session of the fake adapter names, which launches nothing and so reads no rules. */
export const FAKE_RULES = "fake-rules";

/** The fake adapter, and what each of its starts was given, in their order, a start it was told to refuse among them: the places of a role's commands and its scratch folder, which it launches nothing to hold, are read there. */
export type FakeAdapter = RoleAdapter & { readonly starts: RoleStart[] };

export function fakeAdapter(options: FakeAdapterOptions = {}): FakeAdapter {
  let sessions = 0;
  const starts: RoleStart[] = [];
  return {
    name: "fake",
    starts,
    features: options.features ?? ["role-tools", "permission-requests", "accounts", "limit-refresh", "limits"],
    notice: () => Promise.resolve(options.notice ?? null),
    rulesOf: () => FAKE_RULES,
    defaultLoginFolder: () => options.defaultLoginFolder ?? null,
    // The fake keeps a folder's conversations where Claude Code does, in its `projects`, so a case links two folders' `projects` to share them.
    conversationsOf: (folder) => {
      try {
        return realpathSync(join(folder, "projects"));
      } catch {
        return null;
      }
    },
    ...(options.logins ? { logins: options.logins } : {}),
    // A conversation is kept as Claude Code keeps one, as a stand-in transcript `<id>.jsonl` in a project folder of the folder's `projects`, so a case writes one there.
    keepsConversation: (folder, conversation, writtenBy = Infinity) => {
      try {
        const written = readdirSync(join(folder, "projects")).flatMap((name) => statSync(join(folder, "projects", name, `${conversation}.jsonl`), { throwIfNoEntry: false })?.mtimeMs ?? []);
        return written.length > 0 && written.every((at) => at <= writtenBy);
      } catch {
        return false;
      }
    },
    ...(options.running === null ? {} : { runningConversations: async (folder: string) => [...((await options.running?.(folder)) ?? [])] }),
    // The conversations are the stand-in transcripts `<id>.jsonl` of the folder's `projects`, each read whole, a stand-in being short: its last line that names a `cwd` gives the folder and the `gitBranch`, and its last line that names a `title` the title. A transcript with no such line is one the fake could not read, and a subagent's, which stands in a folder of its parent's, is none.
    listConversations: (folder) => Promise.resolve(fakeKept(folder)),
    ...(options.logged === undefined ? {} : { loggedUsage: async (folder: string, conversation: string, converted: boolean) => (await options.logged?.(folder, conversation, converted)) ?? null }),
    start(given, listener) {
      starts.push({ ...given });
      const { prompt, cwd, role, accountDir, refresh } = given;
      if (options.fail === "start") return Promise.reject(new Error("the fake adapter was told not to start"));
      const asks = options.asks?.(prompt, role) ?? [];
      const under = accountDir === undefined ? "" : ` under the config folder ${accountDir}`;
      const errorOutput = options.errorOutput ?? "";
      sessions += 1;
      const named = { ...(options.session?.(prompt, role) ?? { id: `fake-${String(sessions)}`, model: "fake" }), ...(given.resume === undefined ? {} : { id: given.resume.conversation }) };
      const lost = given.resume === undefined ? null : (options.lost?.(given.resume.conversation) ?? null);
      let stopped = false;
      let timer: NodeJS.Timeout | undefined;
      // Each event on a later turn of the event loop, as a process's output arrives. A stop leaves the wait unsettled, so nothing follows it.
      const report = (event: RoleEvent, delayMs = options.delayMs ?? 0): Promise<void> =>
        new Promise((resolve) => {
          timer = setTimeout(() => {
            listener(event);
            resolve();
          }, delayMs);
        });
      // The requests the session waits on, by their ids, each with what takes the line its answer adds to the text.
      const waiting = new Map<string, (line: string) => void>();
      const session = async (): Promise<void> => {
        if (lost !== null) {
          await report({ type: "result", text: lost, isError: true, usage: null });
          return report({ type: "exit", exitCode: 1, errorOutput });
        }
        // The session says who it is first, as an agent's first line does, and with no wait: `delayMs` is the wait before each event of the turn.
        await report({ type: "session", ...named }, 0);
        const lines: Promise<string>[] = [];
        for (const [index, { tool, action, path, text, withdraw }] of asks.entries()) {
          const id = `ask-${index + 1}`;
          // Held before the request is reported, because a listener may answer in the turn that reports it.
          if (!withdraw) lines.push(new Promise((resolve) => waiting.set(id, resolve)));
          await report({ type: "permission", id, tool, action, path, text });
          if (withdraw) await report({ type: "permission-withdrawn", id });
        }
        const said: string[] = [];
        const answered = asks.filter(({ withdraw }) => !withdraw);
        for (const line of lines) {
          said.push(await line);
          if (stopped) return;
          await report({ type: "text", text: said.at(-1)! });
          const ask = answered[said.length - 1]!;
          if (ask.fails && said.at(-1)!.startsWith("allowed: ")) await report({ type: "call-failed", id: `ask-${String(asks.indexOf(ask) + 1)}` });
        }
        if (options.fail === "exit") return report({ type: "exit", exitCode: 1, errorOutput });
        if (options.fail === "result") {
          await report({ type: "result", text: "the fake adapter was told to fail", isError: true, usage: null });
          return report({ type: "exit", exitCode: 1, errorOutput });
        }
        await options.work?.(cwd, prompt, role);
        if (stopped) return;
        const made: FakeCall[] = [];
        for (const call of options.calls?.(prompt, role) ?? []) {
          await report({ type: "used", usage: call.usage, ...(call.cacheMs === undefined ? {} : { cacheMs: call.cacheMs }) });
          made.push(call);
          if (stopped) return;
          const spent = made.reduce((sum, each) => sum + each.costUsd, 0);
          if (given.budgetUsd !== undefined && spent >= given.budgetUsd) {
            await report({ type: "result", text: "", isError: true, usage: spentBy(made, spent), budget: true });
            return report({ type: "exit", exitCode: 1, errorOutput });
          }
        }
        const ending = options.limitEnd?.(prompt, role) ?? null;
        if (ending !== null) {
          await report({ type: "limit", ...ending });
          await report({ type: "result", text: "the usage limit was reached", isError: true, usage: null });
          return report({ type: "exit", exitCode: 1, errorOutput });
        }
        const pieces = options.pieces?.(prompt, role) ?? [`${role ? `As the ${role.role} at the stage ${role.stage}, you asked: "${prompt}"` : `You asked: "${prompt}"`}${under}`];
        for (const text of pieces) await report({ type: "text", text });
        for (const limit of options.limits?.(prompt, role, refresh === true) ?? []) await report({ type: "limit", ...limit });
        await report({ type: "result", text: [...said, ...pieces].join(""), isError: false, usage: options.usage?.(prompt, role) ?? null });
        return report({ type: "exit", exitCode: 0, errorOutput });
      };
      void session();
      // No process runs, so a stop waits only for what the case gives as the process's end, once however often it is asked.
      let ended: Promise<void> | undefined;
      return Promise.resolve({
        ...(role === undefined ? {} : { rules: FAKE_RULES }),
        stop: () => {
          stopped = true;
          clearTimeout(timer);
          return (ended ??= options.ending?.() ?? Promise.resolve());
        },
        answer: (id, answer) => {
          const asked = asks[Number(id.slice("ask-".length)) - 1];
          const take = waiting.get(id);
          if (!asked || !take) return;
          // A second answer to the same request changes nothing: its line was taken at the first.
          take(answer.allow ? `allowed: ${asked.tool}\n` : `refused: ${asked.tool}: ${answer.reason}\n`);
        },
      });
    },
  };
}

/** What the turn used, of the calls it made: their cost, and their models with their counts and cost added up by model, in the order the models first appear. */
function spentBy(calls: FakeCall[], costUsd: number): Usage {
  const models: Usage["models"] = [];
  const add = (a: number | null, b: number | null): number | null => (a === null && b === null ? null : (a ?? 0) + (b ?? 0));
  for (const { usage, costUsd: cost } of calls) {
    for (const used of usage.models) {
      const held = models.find((model) => model.model === used.model);
      if (held === undefined) models.push({ ...used, costUsd: cost });
      else Object.assign(held, { inputTokens: add(held.inputTokens, used.inputTokens), outputTokens: add(held.outputTokens, used.outputTokens), cacheReadTokens: add(held.cacheReadTokens, used.cacheReadTokens), cacheWriteTokens: add(held.cacheWriteTokens, used.cacheWriteTokens), costUsd: add(held.costUsd, cost) });
    }
  }
  return { costUsd, converted: calls[0]?.usage.converted ?? true, ...(calls.some(({ guessed }) => guessed === true) ? { guessed: true as const } : {}), models };
}

/** The conversations of a config folder's stand-in transcripts, as the fake adapter's `listConversations` gives them. */
function fakeKept(folder: string): KeptConversation[] {
  const projects = join(folder, "projects");
  const names = (path: string): string[] => {
    try {
      return readdirSync(path);
    } catch {
      return [];
    }
  };
  return names(projects).flatMap((project) =>
    names(join(projects, project))
      .filter((file) => /^[0-9a-f-]{36}\.jsonl$/u.test(file))
      .map((file): KeptConversation => {
        const path = join(projects, project, file);
        const conversation = file.slice(0, -".jsonl".length);
        const lines = readFileSync(path, "utf8")
          .split("\n")
          .flatMap((line) => {
            try {
              return [JSON.parse(line) as Record<string, unknown>];
            } catch {
              return [];
            }
          });
        const place = lines.findLast((line) => typeof line.cwd === "string");
        const lastAt = statSync(path).mtimeMs;
        if (place === undefined) return { conversation, lastAt, read: false };
        const title = lines.findLast((line) => typeof line.title === "string")?.title as string | undefined;
        return { conversation, lastAt, read: true, folder: place.cwd as string, branch: typeof place.gitBranch === "string" ? place.gitBranch : null, title: title ?? null };
      }),
  );
}
