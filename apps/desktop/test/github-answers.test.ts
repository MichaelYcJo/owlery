// layer: logic
// GitHub's last answer to a search and to a count, kept for a minute in the
// daemon's memory (`src/daemon/github-answers.ts`), on a clock the case
// moves: an answer within the minute, at the minute and past it, a refusal,
// two keys that differ, and two requests of one key at once (acceptance row
// 12 of #793).
import { describe, expect, it } from "vitest";
import { GitHubAnswers, KEPT_MS } from "../src/daemon/github-answers";
import { until } from "./waits";

/** A keeper on a clock the case moves, and the count of each key's asks. */
function keeper() {
  let now = 1_000_000;
  const answers = new GitHubAnswers<string>(() => now);
  const asked: string[] = [];
  const ask = (key: string, answer = `answer of ${key}`) => () => {
    asked.push(key);
    return Promise.resolve(answer);
  };
  return { answers, asked, ask, move: (ms: number) => (now += ms), now: () => now };
}

describe("GitHub's answers kept for a minute", () => {
  it("answers a request of the same key from the answer GitHub gave less than a minute ago, with that time, and asks again at the minute and past it", async () => {
    const { answers, asked, ask, move, now } = keeper();
    const given = now();
    expect(await answers.answer("workflow", ask("workflow"))).toEqual({ answer: "answer of workflow", at: given, kept: false });
    move(KEPT_MS - 1);
    expect(await answers.answer("workflow", ask("workflow", "a later answer"))).toEqual({ answer: "answer of workflow", at: given, kept: true });
    expect(asked).toEqual(["workflow"]);
    move(1);
    expect(await answers.answer("workflow", ask("workflow", "a later answer"))).toEqual({ answer: "a later answer", at: now(), kept: false });
    move(KEPT_MS + 5);
    expect(answers.kept("workflow")).toBeNull();
    expect(asked).toEqual(["workflow", "workflow"]);
  });

  it("lets go of each answer a minute old or older when it keeps another, so it holds none past a minute beyond the last answer", async () => {
    const { answers, ask, move } = keeper();
    await answers.answer("first", ask("first"));
    move(KEPT_MS - 1);
    await answers.answer("second", ask("second"));
    expect(answers.held).toBe(2);
    move(1);
    await answers.answer("third", ask("third"));
    expect(answers.held).toBe(2);
    expect(answers.kept("first")).toBeNull();
    move(KEPT_MS);
    await answers.answer("fourth", ask("fourth"));
    expect(answers.held).toBe(1);
  });

  it("keeps the answer of each key apart, the words as the person typed them", async () => {
    const { answers, asked, ask } = keeper();
    await answers.answer("workflow", ask("workflow"));
    expect(await answers.answer("workflow ", ask("workflow "))).toMatchObject({ answer: "answer of workflow ", kept: false });
    expect(await answers.answer("Workflow", ask("Workflow"))).toMatchObject({ kept: false });
    expect(asked).toEqual(["workflow", "workflow ", "Workflow"]);
  });

  it("keeps no refusal, so the next request asks GitHub again", async () => {
    const { answers, asked, ask } = keeper();
    const refused = () => {
      asked.push("refused");
      return Promise.reject(new Error("GitHub allows 10 searches of code a minute"));
    };
    await expect(answers.answer("https://github.com/o/r", refused)).rejects.toThrow("GitHub allows 10 searches of code a minute");
    expect(answers.kept("https://github.com/o/r")).toBeNull();
    expect(await answers.answer("https://github.com/o/r", ask("https://github.com/o/r"))).toMatchObject({ kept: false });
    // A refusal thrown before the ask's first wait lets the key go too.
    await expect(
      answers.answer("thrown", () => {
        throw new Error("at once");
      }),
    ).rejects.toThrow("at once");
    expect(await answers.answer("thrown", ask("thrown"))).toMatchObject({ answer: "answer of thrown", kept: false });
    expect(asked).toEqual(["refused", "https://github.com/o/r", "thrown"]);
  });

  it("gives a request asked while the call of its key runs that call's answer, and asks GitHub once", async () => {
    const { answers, asked } = keeper();
    let release: (value: string) => void = () => undefined;
    const slow = () => {
      asked.push("slow");
      return new Promise<string>((resolve) => (release = resolve));
    };
    const first = answers.answer("workflow", slow);
    const second = answers.answer("workflow", slow);
    await until(() => (asked.length > 0 ? true : undefined), "the call of the key the two requests share");
    release("the one answer");
    expect(await first).toEqual(await second);
    expect((await second).answer).toBe("the one answer");
    expect(asked).toEqual(["slow"]);
  });
});
