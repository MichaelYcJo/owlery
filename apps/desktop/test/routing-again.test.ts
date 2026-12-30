// layer: process
// What Owlery writes into a work item's `routing.md` again where somebody took
// the whole file back while a commit of it waited (`src/daemon/routing-again.ts`,
// #2037): the text with the person's answers, read from what the worktree, the
// head and the last failed try hold, and the branch's name. Each case reads one
// repository of its own and starts no daemon. That a daemon writes it before
// its next commit is `daemon-word-own-routing.test.ts`'s.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { rerouted, routingText } from "../src/daemon/chain/routing";
import { withAnswer, withBatchQuestion } from "../src/daemon/decision-record-text";
import { type RoutingStands, type SetAnswers, notOwnSays } from "../src/daemon/own-routing";
import { type RecordWrite, onRecordWrite } from "../src/daemon/record-writer";
import { answersAgain, readsAsHead, writesAnswers, writesName } from "../src/daemon/routing-again";
import { withBranch } from "../src/daemon/routing-declaration";
import { git, temporaryRepository } from "./repositories";

const cleanups: (() => void)[] = [];
afterEach(() => cleanups.splice(0).forEach((cleanup) => cleanup()));

const DAY = "2026-12-30";
const HEAD = routingText("1-item", "one", DAY, null, { route: "whole", destination: "stop", answered: DAY });
const question = (record: string, sets: "route" | "model build", ...labels: string[]): string => withBatchQuestion(record, { asks: `Which ${sets}?`, grounds: "It is asked.", sets, options: labels.map((label) => ({ label, implies: "" })) });
const inspects = (text: string): string => rerouted(text, "inspection", DAY);
const ASKED = question(question("# Decisions\n", "route", "Inspection only", "Whole Owl Chain"), "model build", "Sonnet", "Opus");
const ANSWERED = withAnswer(ASKED, 1, "Inspection only");

/** A repository whose head holds the routing and the open questions, and whose worktree holds the route answered with the routing as the head has it, since somebody took it back: the last try was refused over their change. */
function takenBack() {
  const { repo, remove } = temporaryRepository();
  cleanups.push(remove);
  const directory = join(repo, "agentory", "threads", "1-item");
  mkdirSync(directory, { recursive: true });
  const [file, record] = [join(directory, "routing.md"), join(directory, "decisions.md")];
  const commits = (): string => (git(repo, "add", "--all"), git(repo, "commit", "--quiet", "--allow-empty", "-m", "docs: records"), git(repo, "rev-parse", "HEAD").trim());
  writeFileSync(file, HEAD);
  writeFileSync(record, ASKED);
  const tried: { said: string; head: string | null } = { said: notOwnSays(repo, directory), head: commits() };
  writeFileSync(record, ANSWERED);
  const asked: SetAnswers[] = [];
  const again = (stands: RoutingStands = { is: "same", head: HEAD, text: HEAD }, by: typeof tried | undefined = tried) => answersAgain(repo, directory, stands, by, (answers) => (asked.push(answers), Promise.resolve(answers.route === "Whole Owl Chain" ? undefined : inspects)));
  return { repo, directory, file, record, commits, tried, asked, again, reads: () => readFileSync(file, "utf8") };
}

describe("a routing the person's answers rewrote, taken back whole", () => {
  it("is given with the answers the head's record lacks, over what the file holds, the branch's new name among it (#2037 S18)", async () => {
    const of = takenBack();
    expect(await of.again()).toBe(inspects(HEAD));
    const named = withBranch(HEAD, "two");
    expect(await of.again({ is: "own", head: HEAD, text: named })).toBe(inspects(named));
    writeFileSync(of.record, withAnswer(ANSWERED, 2, "Sonnet"));
    await of.again();
    expect(of.asked).toEqual([{ route: "Inspection only", models: [] }, { route: "Inspection only", models: [] }, { route: "Inspection only", models: [{ stage: "build", label: "Sonnet" }] }]);
  });

  it("asks for those answers alone that no commit holds (#2037 S18)", async () => {
    const of = takenBack();
    of.commits();
    writeFileSync(of.record, withAnswer(ANSWERED, 2, "Sonnet"));
    await of.again();
    expect(of.asked).toEqual([{ route: null, models: [{ stage: "build", label: "Sonnet" }] }]);
  });

  it.each<[string, (of: ReturnType<typeof takenBack>) => Promise<string | null>]>([
    ["no try failed", ({ repo, directory }) => answersAgain(repo, directory, { is: "same", head: HEAD, text: HEAD }, undefined, () => Promise.resolve(inspects))],
    ["the last try was refused for another reason, by when the file held Owlery's own change alone", (of) => of.again(undefined, { ...of.tried, said: "error: the signer refuses" })],
    ["the daemon had read no head by that try", (of) => of.again(undefined, { ...of.tried, head: null })],
    ["a commit changed the routing since", (of) => {
      const later = `${HEAD}A later word.\n`;
      writeFileSync(of.file, later);
      git(of.repo, "commit", "--quiet", "-m", "docs: route", "--", "agentory/threads/1-item/routing.md");
      return of.again({ is: "same", head: later, text: later });
    }],
    ["a commit holds the answer", (of) => (of.commits(), of.again())],
    ["the record holds the answer no more", (of) => (writeFileSync(of.record, ASKED), of.again())],
    ["the record is gone", (of) => (rmSync(of.record), of.again())],
    ["the file holds the answered route already", (of) => (writeFileSync(of.record, withAnswer(ASKED, 1, "Whole Owl Chain")), of.again())],
    ["somebody else's change stands there", (of) => of.again({ is: "other", head: HEAD, text: `${HEAD}A line.\n` })],
    ["the head holds no routing", (of) => of.again({ is: "none" })],
  ])("is given nothing where %s (#2037 S18)", async (_where, read) => {
    expect(await read(takenBack())).toBeNull();
  });

  it("is written over the text that was read, and over no other (#2037 S18)", () => {
    const of = takenBack();
    const stands: RoutingStands = { is: "same", head: HEAD, text: HEAD };
    expect([writesAnswers(of.repo, of.directory, stands, inspects(HEAD)), of.reads()]).toEqual([true, inspects(HEAD)]);
    writeFileSync(of.file, `${HEAD}Typed meanwhile.\n`);
    expect(() => writesAnswers(of.repo, of.directory, stands, inspects(HEAD))).toThrow(notOwnSays(of.repo, of.directory));
    expect(of.reads()).toBe(`${HEAD}Typed meanwhile.\n`);
  });
});

describe("the branch's name written again", () => {
  it("goes into its row of the file as it stands, told as a change of the row alone, which the text Owlery holds of the file takes too (#2037 S18)", () => {
    const { repo, file, reads } = takenBack();
    const told: RecordWrite[] = [];
    const forgets = onRecordWrite((write) => void told.push(write));
    writesName(repo, file, "two");
    forgets();
    expect(reads()).toBe(withBranch(HEAD, "two"));
    expect(told.map(({ change }) => change?.(inspects(HEAD)))).toEqual([withBranch(inspects(HEAD), "two")]);
  });

  it("stands over a file that reads as the head's whatever line ends the checkout gave it, and not where it is gone or the head holds none", () => {
    const { file } = takenBack();
    writeFileSync(file, HEAD.replaceAll("\n", "\r\n"));
    expect([readsAsHead(file, HEAD), readsAsHead(file, `${HEAD}More.\n`), readsAsHead(file, null)]).toEqual([true, false, false]);
    rmSync(file);
    expect(readsAsHead(file, HEAD)).toBe(false);
  });
});
