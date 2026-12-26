// layer: daemon
// A merge the person delegated takes the branch's head, and the person reads
// the worktree. These cases hold a heavy decision in the head's `decisions.md`
// and change the worktree's own, before the first judgment of the merge and
// while GitHub answers the read before the call (#548, round 1). They run on
// the world of `watch-merge-cases.ts` with its stand-in for `gh`. What is
// counted of the two records stands in `pull-request-watch.test.ts`.
import { cpSync, existsSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { headApartSays, headUnreadSays, heavyUnreadSays, recordRefusedSays, recordUnplacedSays } from "../src/daemon/chain/says";
import { RECORD_FILE, workItemDirectory } from "../src/daemon/decision-record";
import { withDecision } from "../src/daemon/decision-record-text";
import { INSPECTION_FILE } from "../src/daemon/inspection-records";
import type { PullRequest } from "../src/shared/protocol-github";
import { client } from "./chain-run";
import { head } from "./chain-work-item";
import { removeFolder } from "./remove-folder";
import { git } from "./repositories";
import { CASE_MS } from "./waits";
import { baseAgain, cleanups, delegated, urlOf } from "./watch-merge-cases";

type Window = Awaited<ReturnType<typeof client>>;
/** The worktree's record as a case changes it, by its path, the path of its folder and its path from the worktree's top. */
interface At {
  record: string;
  folder: string;
  path: string;
}

const UNREAD_1 = heavyUnreadSays({ heavy: 1, steps: 0 });
const apart = (path: string): string => headApartSays(path, { heavy: 1, steps: 0, refused: 0 });
const DECISION = { kind: "local", decided: "The drafts go to a file.", grounds: "The frame names no store.", heavy: "A later change moves every draft.", by: "crafter" } as const;

/** The daemon on the two cleared work items whose merge the person gave it, the first's branch holding a heavy decision in the commit its verdict names, with `flags` set in the stand-in and `write` in place of what writes that record. */
async function committed(flags: string[], write: (record: string) => void = (record) => writeFileSync(record, withDecision(existsSync(record) ? readFileSync(record, "utf8") : "", DECISION))) {
  const w = await delegated((gh) => flags.forEach((flag) => gh.set(flag)));
  const store = JSON.parse(readFileSync(w.file, "utf8")) as { repositories: { workItems: { id: number; pullRequest: PullRequest }[] }[] };
  const [first] = w.workItems as [(typeof w.workItems)[number]];
  const { worktree } = first;
  const branch = git(worktree, "rev-parse", "--abbrev-ref", "HEAD").trim();
  const folder = workItemDirectory(worktree, branch)!;
  const at: At = { record: join(folder, RECORD_FILE), folder, path: relative(worktree, join(folder, RECORD_FILE)) };
  write(at.record);
  git(worktree, "add", "--", at.path);
  git(worktree, "commit", "--quiet", "-m", "docs: record a decision");
  const verdict = join(folder, INSPECTION_FILE);
  writeFileSync(verdict, readFileSync(verdict, "utf8").replace(/^target: [0-9a-f]+/mu, `target: ${head(worktree)}`));
  git(worktree, "commit", "--quiet", "-m", "docs: record the verdict", "--", relative(worktree, verdict));
  const stored = store.repositories[0]!.workItems.find(({ id }) => id === first.id)!.pullRequest;
  stored.head = stored.pushed = head(worktree);
  writeFileSync(w.file, JSON.stringify(store), { mode: 0o600 });
  /** Starts the daemon, which reads GitHub at its start and at a `readLists` alone. */
  const window = async (): Promise<Window> => {
    const c = await client(await w.start({ gh: w.gh.gh, listsWaitMs: CASE_MS, prPollMs: CASE_MS, prRestPollMs: CASE_MS }), cleanups);
    await c.message("ready");
    return c;
  };
  const merges = (): string[] => w.gh.calls().filter((call) => call.includes(` pr merge ${urlOf(first.id)} `));
  const hold = (c: Window) => {
    const pull = c.workItem(first.id)?.pullRequest;
    return { personHold: pull?.personHold, held: pull?.held };
  };
  const read = (c: Window): void => c.send({ type: "decisionsRead", workItemId: first.id, decisions: (c.workItem(first.id)?.decisions ?? []).map(({ id, says, heavy }) => ({ id, says, heavy })) });
  return { ...w, first, branch, at, window, merges, hold, read };
}

/** A hold without the path of the case's folder, which the reason a link is not read names. */
const spelt = <T extends { held?: string | null }>(hold: T): T => ({ ...hold, held: hold.held?.replace(/the record cannot be read: .*?(?=\. Mend)/u, "LINK") });

/** Each state of the worktree's record beside a head that holds the decision, with what makes it and what the hold says. */
const STATES: [string, (at: At) => void, { personHold: "read" | "record"; held: (path: string, branch: string) => string }][] = [
  ["is missing", ({ record }) => rmSync(record), { personHold: "record", held: apart }],
  ["is emptied", ({ record }) => writeFileSync(record, ""), { personHold: "record", held: apart }],
  [
    "is a link, which nothing reads",
    ({ record }) => {
      renameSync(record, `${record}.kept`);
      symlinkSync(`${record}.kept`, record);
    },
    { personHold: "record", held: (path) => `${recordRefusedSays([{ line: 1, why: "LINK" }])} ${apart(path)}` },
  ],
  ["holds it reworded", ({ record }) => writeFileSync(record, readFileSync(record, "utf8").replace("go to a file", "go to a table")), { personHold: "read", held: (path) => `${UNREAD_1} ${apart(path)}` }],
  ["stands in a second folder that names the branch too", ({ folder }) => cpSync(folder, `${folder}-again`, { recursive: true }), { personHold: "record", held: (_path, branch) => recordUnplacedSays(branch, false) }],
  ["is gone with its folder", ({ folder }) => rmSync(folder, { recursive: true }), { personHold: "record", held: (_path, branch) => recordUnplacedSays(branch, false) }],
];

describe("a delegated merge whose head holds a heavy decision nobody read (#548, round 1)", () => {
  it.each(STATES)("is held where the worktree's record %s, says how that ends, and goes out once the record is back and read", async (_what, change, says) => {
    const w = await committed(["running-2"]);
    change(w.at);
    const c = await w.window();
    expect(await c.asked({ type: "readLists", requestId: 1 })).toEqual({ type: "done", requestId: 1 });
    expect([spelt(w.hold(c)), w.merges()]).toEqual([{ personHold: says.personHold, held: says.held(w.at.path, w.branch) }, []]);
    // What the hold tells the person to do ends it: the file as the commit holds it, in one folder, and the read.
    removeFolder(`${w.at.folder}-again`);
    git(w.first.worktree, "restore", "--source=HEAD", "--staged", "--worktree", "--", dirname(w.at.path));
    await c.until(() => (w.hold(c).held === UNREAD_1 ? true : undefined));
    expect(w.merges()).toEqual([]);
    w.read(c);
    await c.until(() => (w.merges().length === 1 ? true : undefined));
  });

  it.each(STATES)("is judged by both records again right before the call, where the person read the head's decision and the worktree's record %s while GitHub answered", async (what, change, says) => {
    const w = await committed(["running-2", "base-again-held"]);
    const c = await w.window();
    w.read(c);
    await c.until(() => (w.gh.calls().some((call) => call.endsWith(` ${baseAgain(w.first.id)}`)) ? true : undefined));
    change(w.at);
    w.gh.set("base-again-released");
    expect(await c.asked({ type: "readLists", requestId: 1 })).toEqual({ type: "done", requestId: 1 });
    // What the person read of the head stays read, so a file that is only missing or emptied leaves nothing unread.
    if (what === "is missing" || what === "is emptied") return expect(w.merges()).toHaveLength(1);
    expect([spelt(w.hold(c)), w.merges()]).toEqual([{ personHold: says.personHold, held: says.held(w.at.path, w.branch).replace(` ${apart(w.at.path)}`, "") }, []]);
  });

  it("goes out at once where a second folder is taken away and no heavy decision ever stood, with no press and no wait for the watch's next read", async () => {
    const w = await committed(["running-2"], (record) => writeFileSync(record, withDecision("", { ...DECISION, heavy: undefined })));
    cpSync(w.at.folder, `${w.at.folder}-again`, { recursive: true });
    const c = await w.window();
    // The reads of the start and of the connection are over, so no other read of GitHub is due.
    expect(await c.asked({ type: "readLists", requestId: 1 })).toEqual({ type: "done", requestId: 1 });
    expect(w.hold(c).held).toBe(recordUnplacedSays(w.branch, false));
    removeFolder(`${w.at.folder}-again`);
    await c.until(() => (w.merges().length === 1 ? true : undefined));
  });

  it("is held where the record at the head is no plain file, whatever the worktree's own holds", async () => {
    const w = await committed(["running-2"], (record) => symlinkSync("routing.md", record));
    rmSync(w.at.record);
    writeFileSync(w.at.record, "");
    const c = await w.window();
    expect(await c.asked({ type: "readLists", requestId: 1 })).toEqual({ type: "done", requestId: 1 });
    expect([w.hold(c), w.merges()]).toEqual([{ personHold: "record", held: headUnreadSays(w.at.path, "it is no plain file") }, []]);
  });
});
