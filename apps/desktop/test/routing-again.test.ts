// layer: logic
// What Owlery writes into a work item's `routing.md` again where somebody took
// the whole file back while a commit of it waited (`src/daemon/routing-again.ts`,
// #2037), and where it leaves the file, since the person's last word is not
// what it wrote. Each case gives the functions a file in a folder of its own
// and starts no process. That a daemon writes it before its next commit is
// `daemon-word-own-routing.test.ts`'s.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { rerouted, routingText } from "../src/daemon/chain/routing";
import { withAnswer, withBatchQuestion } from "../src/daemon/decision-record-text";
import type { RoutingStands } from "../src/daemon/own-routing";
import { type RecordWrite, onRecordWrite } from "../src/daemon/record-writer";
import { AnsweredRoutings, readsAsHead, writesName } from "../src/daemon/routing-again";
import { withBranch } from "../src/daemon/routing-declaration";
import { removeFolder } from "./remove-folder";

const cleanups: (() => void)[] = [];
afterEach(() => cleanups.splice(0).forEach((cleanup) => cleanup()));

const DAY = "2026-12-30";
const HEAD = routingText("1-item", "one", DAY, null, { route: "whole", destination: "stop", answered: DAY });
const OTHERS = "\nSomebody else's line.\n";
const question = (record: string, sets: "route" | "model build", ...labels: string[]): string => withBatchQuestion(record, { asks: `Which ${sets}?`, grounds: "It is asked.", sets, options: labels.map((label) => ({ label, implies: "" })) });
const inspects = (text: string): string => rerouted(text, "inspection", DAY);
const INSPECTS = inspects(HEAD);
const ASKED = question("# Decisions\n", "route", "Inspection only", "Whole Owl Chain");
const ANSWERED = withAnswer(ASKED, 1, "Inspection only");
/** Stands in for the rewrite of an answer that names a model. */
const model = (text: string): string => `${text}\nA model.\n`;

const same = (text: string): RoutingStands => ({ is: "same", head: text, text });
const holds = (is: "own" | "other", text: string): RoutingStands => ({ is, head: HEAD, text });

/** A directory whose routing holds the head's text, and whose record holds the route answered, with the answers kept as Owlery wrote them and, where `beside`, somebody else's change seen beside them, and the file then taken back. */
function answered(beside = true) {
  const worktree = mkdtempSync(join(tmpdir(), "owlery-routing-"));
  cleanups.push(() => removeFolder(worktree));
  const directory = join(worktree, "agentory", "threads", "1-item");
  mkdirSync(directory, { recursive: true });
  const [file, record] = [join(directory, "routing.md"), join(directory, "decisions.md")];
  const routings = new AnsweredRoutings();
  /** Answers over what the file holds, as the batch does: the rewrite is written, then the record, and then it is kept. */
  const answers = (stands: RoutingStands, routing: ((text: string) => string) | undefined, route: string | null, held: string, viewed = false): void => {
    const { routing: over, keeps } = routings.rewritten(1, file, stands, routing, route, viewed);
    if (over !== undefined) writeFileSync(file, over(readFileSync(file, "utf8")));
    writeFileSync(record, held);
    keeps?.();
  };
  writeFileSync(file, HEAD);
  answers(same(HEAD), inspects, "Inspection only", ANSWERED);
  if (beside) routings.looks(1, holds("other", `${INSPECTS}${OTHERS}`));
  writeFileSync(file, HEAD);
  return { worktree, file, record, routings, answers, reads: () => readFileSync(file, "utf8"), again: () => routings.again(1, file) };
}

describe("a routing the person's answers rewrote, taken back whole", () => {
  it("is written again as the answers wrote it (#2037 S18)", () => {
    const of = answered();
    expect([of.routings.writes(1, of.worktree, of.file, same(HEAD)), of.reads()]).toEqual([true, INSPECTS]);
  });

  it.each<[string, (of: ReturnType<typeof answered>) => void]>([
    ["the head holds another text since", (of) => of.routings.looks(1, same(INSPECTS))],
    ["the file last held Owlery's own change alone", (of) => of.routings.looks(1, holds("own", INSPECTS))],
    ["the file holds a change", (of) => writeFileSync(of.file, `${HEAD}${OTHERS}`)],
    ["the record holds another answer", (of) => writeFileSync(of.record, withAnswer(ASKED, 1, "Whole Owl Chain"))],
    ["the record holds the answer no more", (of) => writeFileSync(of.record, ASKED)],
    ["the record is gone", (of) => rmSync(of.record)],
  ])("is left where %s (#2037 S18)", (_where, since) => {
    const of = answered();
    expect(of.again()).toBe(INSPECTS);
    since(of);
    const text = of.reads();
    expect([of.again(), of.routings.writes(1, of.worktree, of.file, same(HEAD)), of.reads()]).toEqual([null, false, text]);
  });

  it("is left where no change of somebody else's was seen in it, where a change stands in the index, and in another work item (#2037 S18)", () => {
    expect(answered(false).again()).toBeNull();
    const of = answered();
    expect([of.routings.writes(1, of.worktree, of.file, holds("other", HEAD)), of.routings.writes(2, of.worktree, of.file, same(HEAD)), of.reads()]).toEqual([false, false, HEAD]);
  });

  it("is written with each answer given since: over somebody else's change, and over the file already taken back (#2037 S18)", () => {
    const MODELLED = withAnswer(question(ANSWERED, "model build", "Sonnet"), 2, "Sonnet");
    const beside = answered();
    writeFileSync(beside.file, `${INSPECTS}${OTHERS}`);
    beside.answers(holds("other", `${INSPECTS}${OTHERS}`), model, null, MODELLED);
    writeFileSync(beside.file, HEAD);
    expect(beside.again()).toBe(model(INSPECTS));
    const back = answered();
    back.answers(same(HEAD), model, null, MODELLED);
    expect(back.reads()).toBe(model(INSPECTS));
    back.routings.looks(1, holds("other", `${back.reads()}${OTHERS}`));
    writeFileSync(back.file, HEAD);
    expect(back.again()).toBe(model(INSPECTS));
  });

  it("holds the route of a later answer given once the file was taken back, over what the earlier one wrote (#2037 S18)", () => {
    const of = answered();
    const reviews = (text: string): string => rerouted(text, "review", DAY);
    of.answers(same(HEAD), reviews, "Review only", withAnswer(question(ANSWERED, "route", "Review only"), 2, "Review only"));
    expect(of.reads()).toBe(reviews(INSPECTS));
  });

  it("holds no route that a later answer, or a change in the view that waits, stands over (#2037 S18)", () => {
    const TURNED = withAnswer(question(ANSWERED, "route", "Whole Owl Chain"), 2, "Whole Owl Chain");
    // The file reads as the answer already, which somebody else wrote there, so the answer rewrites nothing.
    const beside = answered();
    beside.answers(holds("other", `${HEAD}${OTHERS}`), undefined, "Whole Owl Chain", TURNED);
    writeFileSync(beside.file, HEAD);
    expect(beside.again()).toBeNull();
    const back = answered();
    back.answers(same(HEAD), undefined, "Whole Owl Chain", TURNED);
    back.routings.looks(1, holds("other", `${HEAD}${OTHERS}`));
    expect([back.reads(), back.again()]).toEqual([HEAD, null]);
    const moved = answered();
    const later = `${HEAD}A commit's line.\n`;
    moved.answers({ is: "other", head: later, text: `${later}${OTHERS}` }, model, null, withAnswer(question(ANSWERED, "model build", "Sonnet"), 2, "Sonnet"));
    writeFileSync(moved.file, later);
    expect(moved.again()).toBeNull();
    const viewed = answered();
    viewed.answers(same(HEAD), model, null, withAnswer(question(ANSWERED, "model build", "Sonnet"), 2, "Sonnet"), true);
    expect(viewed.reads()).toBe(model(HEAD));
  });
});

describe("the branch's name written again", () => {
  it("goes into the row of the file as it stands, or of what the person's answers wrote where that is given (#2037 S18)", () => {
    const { worktree, file, reads } = answered();
    writesName(worktree, file, "two", null);
    expect(reads()).toBe(withBranch(HEAD, "two"));
    writesName(worktree, file, "two", INSPECTS);
    expect(reads()).toBe(withBranch(INSPECTS, "two"));
  });

  it("is told as a change of the row alone, which the text Owlery holds of the file takes too (#2037 S18)", () => {
    const { worktree, file } = answered();
    const told: RecordWrite[] = [];
    const forgets = onRecordWrite((write) => void told.push(write));
    writesName(worktree, file, "two", null);
    forgets();
    expect(told.map(({ change }) => change?.(INSPECTS))).toEqual([withBranch(INSPECTS, "two")]);
  });

  it("stands over a file that reads as the head's whatever line ends the checkout gave it, and not where it is gone or the head holds none", () => {
    const { file } = answered();
    writeFileSync(file, HEAD.replaceAll("\n", "\r\n"));
    expect([readsAsHead(file, HEAD), readsAsHead(file, INSPECTS), readsAsHead(file, null)]).toEqual([true, false, false]);
    rmSync(file);
    expect(readsAsHead(file, HEAD)).toBe(false);
  });
});
