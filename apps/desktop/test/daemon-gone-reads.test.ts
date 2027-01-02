// layer: daemon
// What a `Daemon` answers and tells where a read of a work item's worktree
// meets the folder gone between two of the daemon's reads of the counts
// (#1225): the refusal of the read, the lists that say that the folder is gone
// and that it is back, a folder that goes while git reads it, one that is back
// as the lists are told, and the daemon's close meanwhile. The reads are those
// of the Files and Changes tabs, of a workflow file's draft and of the
// inspection sheet. The daemon's own
// read of the counts is ten minutes away in every case, so only the read a
// case asks for meets the folder gone. When a read is made again is
// `while-standing.test.ts`'s, and what each read gives of a folder that
// stands, `daemon-diffs.test.ts`'s, `daemon-workflow-drafts.test.ts`'s and
// `daemon-reads-records.test.ts`'s.
import { existsSync, mkdirSync, renameSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { HeldTold } from "../src/daemon/held-told";
import type { ServerMessage } from "../src/shared/protocol";
import { BUNDLE } from "./chain-command-run";
import { commitAll, write } from "./chain-work-item";
import { type Client, cleanups, client, heldGit, listsRead, storedWorlds, withDirectory, withStoredWorkItems } from "./daemon-run";
import { standIn } from "./stand-ins";
import { until } from "./waits";

const stored = storedWorlds(["Return"]);
const FILE = "agentory/workflows/team.json";

const TREE = { type: "readFolder", path: "" };
const OPEN_FILE = { type: "readWorktreeFile", path: FILE, since: null };
const DRAFT = { type: "readWorkflowDraft", path: FILE, text: "{}" };
const SHEET = { type: "readBackRecords" };
const RECORD = { type: "readRecordFile", path: "routing.md" };
const PATH = { type: "readPath" };

let nextRequest = 500;

/** A daemon whose one work item's branch holds a workflow file, the client that asks, one that only watches the lists, and what a read of the worktree is refused with and the lists say while the folder is gone. */
async function given() {
  const made = await withStoredWorkItems(stored(["Return"]), { commitPollMs: 600_000, bundleDir: BUNDLE });
  const item = made.workItems[0]!;
  withDirectory(item);
  write(item.worktree, FILE, "{}\n");
  commitAll(item.worktree, "feat: a workflow");
  const watching = await client(made.url);
  await watching.message("ready");
  const { c } = made;
  // The daemon's reads of the commit have ended and were told, so each list a case counts is one its own acts sent.
  for (const each of [c, watching]) await listsRead(each);
  for (const each of [c, watching]) each.messages.length = 0;
  const asked = async (message: object): Promise<ServerMessage> => {
    const requestId = nextRequest++;
    c.send({ ...message, requestId, workItemId: item.id });
    return c.until(() => c.messages.find((m) => "requestId" in m && m.requestId === requestId));
  };
  return {
    ...made,
    item,
    asked,
    watching,
    goes: () => renameSync(item.worktree, `${item.worktree}.away`),
    comesBack: () => renameSync(`${item.worktree}.away`, item.worktree),
    /** What a read of the type is refused with, which names what was asked. */
    refused: ({ type }: { type: string }) => ({ type: "error", message: `The worktree ${item.worktree} is gone, so Owlery cannot read ${[SHEET.type, RECORD.type, PATH.type].includes(type) ? "the records of its stages" : "its changes"}.` }),
    gone: `The folder of work item ${String(item.id)} is gone: ${item.worktree}.`,
  };
}

/** Why a hand act is held in the one work item, as each of the lists sent to a client says it, oldest first. */
const toldTo = (c: Client): (string | null | undefined)[] => c.messages.flatMap((m) => (m.type === "inbox" ? [m.workItems[0]?.handHeld] : []));

/** Has git of the daemon, once it answered the command whose first word past its options is `command` in the folder `at`, move the worktree away before the daemon has the answer, so the git after it starts in no folder. */
function goesAfter(base: string, worktree: string, command: string, at: string): void {
  const bin = join(base, "moving-bin");
  mkdirSync(bin);
  const path = process.env.PATH ?? "";
  standIn(join(bin, "git"), `case " $* " in *" ${command} "*) if [ "$PWD" = '${at}' ] && [ -d '${worktree}' ]; then PATH='${path}' git "$@"; code=$?; cd /; mv '${worktree}' '${worktree}.away'; exit $code; fi ;; esac\nPATH='${path}' exec git "$@"`);
  process.env.PATH = `${bin}:${path}`;
  cleanups.push(() => {
    process.env.PATH = path;
  });
}

describe("a read that meets its work item's folder gone", () => {
  it.each([TREE, OPEN_FILE, DRAFT, SHEET, RECORD, PATH])("is refused and tells every client that the folder is gone, so the daemon's next read of the counts tells of its return: $type (S1, S2)", async (message) => {
    const { c, watching, asked, goes, comesBack, refused, gone } = await given();
    goes();
    expect(await asked(message)).toMatchObject(refused(message));
    await watching.until(() => (toldTo(watching).at(-1) === gone ? true : undefined));
    // The list came before the refusal, so a window that has the refusal knows that the folder went.
    expect(toldTo(c)).toEqual([gone]);
    // A read refused again has nothing more to tell.
    expect(await asked(message)).toMatchObject(refused(message));
    expect(toldTo(c)).toEqual([gone]);
    comesBack();
    c.send({ type: "readLists", requestId: nextRequest++ });
    await watching.until(() => (toldTo(watching).at(-1) === null ? true : undefined));
  });

  it.each([
    ["the file read-only", OPEN_FILE, "check-ignore", "worktree"],
    ["the draft not read", DRAFT, "ls-tree", "worktree"],
    ["the words of a git that found no folder", SHEET, "rev-parse", "repo"],
    ["the head without the record", RECORD, "rev-parse", "repo"],
  ] as const)("is refused where the folder goes between two of its gits, and says nothing of %s (S3)", async (_never, message, command, at) => {
    const { made, item, asked, refused } = await given();
    goesAfter(made.base, item.worktree, command, at === "repo" ? made.repo : item.worktree);
    expect(await asked(message)).toMatchObject(refused(message));
    expect(existsSync(`${item.worktree}.away`)).toBe(true);
  });

  it.each([
    ["the file", OPEN_FILE, { type: "worktreeFile", text: "{}\n", edit: { readOnly: null, commits: true } }],
    ["the record, from the worktree it has a place in again", RECORD, { type: "recordFile", path: RECORD.path }],
  ])("is made again where the folder is back as the lists are composed, so no client is refused what no later list takes back: %s (S4)", async (_what, message, answer) => {
    const { c, asked, goes, comesBack, gone } = await given();
    const saysGone = HeldTold.prototype.saysGone;
    const looked = vi.spyOn(HeldTold.prototype, "saysGone").mockImplementationOnce(function (this: HeldTold, held) {
      const says = saysGone.call(this, held);
      comesBack();
      return says;
    });
    cleanups.push(() => looked.mockRestore());
    goes();
    expect(await asked(message)).toMatchObject(answer);
    expect(looked.mock.results.map(({ value }) => value as unknown)).toEqual([false, false]);
    expect(toldTo(c)).not.toContain(gone);
  });

  it("tells no list once the daemon closed", async () => {
    const { d, c, made, item, goes } = await given();
    const held = heldGit(made.base, '[ "$1" = --literal-pathspecs ] && [ "$2" = diff ]');
    c.send({ ...TREE, requestId: nextRequest++, workItemId: item.id });
    await until(() => (held.waiting() ? true : undefined), "the held diff of the read");
    goes();
    const closing = d.close();
    const lists = vi.spyOn(HeldTold.prototype, "toEvery");
    cleanups.push(() => lists.mockRestore());
    held.release();
    await closing;
    expect(lists).not.toHaveBeenCalled();
  });
});
