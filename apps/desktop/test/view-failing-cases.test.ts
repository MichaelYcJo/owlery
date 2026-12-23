// layer: logic
// The inbox's group of the cases that fail on this machine, apart from the
// page (`src/renderer/view/failing-cases.ts`, #1587): when it is drawn, which
// cases it holds across the repositories and in which order, what each row
// says, and the status line's sentence once a row's issue is on the
// clipboard. The group drawn in the built app stands in
// `failing-cases-view.test.ts`.
import { describe, expect, it } from "vitest";
import { FAILING_HEAD, failingGroup, issueCopiedSays, OUTSIDE_A_CASE } from "../src/renderer/view/failing-cases";
import type { FailingCase, Repository } from "../src/shared/protocol-repository";
import { PROJECT } from "./view-fixtures";

const NOW = Date.parse("2026-12-19T12:00:00Z");
const MINUTE = 60_000;

const repository = (more: Partial<Repository>): Repository => ({ ...PROJECT, ...more });
/** A case of `file` named `name`, failed on the branches `one` and `two`, the newest `minutes` before `NOW`. */
const failing = (file: string, name: string | null, minutes: number, message: string | null = "expected 1 to be 2"): FailingCase => ({
  file,
  name,
  branches: [
    { branch: "two", head: "b1", startedAt: NOW - minutes * MINUTE },
    { branch: "one", head: "a1", startedAt: NOW - (minutes + 60) * MINUTE },
  ],
  message,
});

describe("failingGroup", () => {
  it("holds a row for each case, naming the case or that it stands outside a case, its file, its repository, its newest failure's age, the sentence of its branches, each branch the newest first, and its message (S4, S11)", () => {
    const named = failing("test/a.test.ts", "a group > fails", 10);
    const outside = failing("test/b.test.ts", null, 120, null);
    const group = failingGroup([repository({ failingCases: [named, outside] })], "", "all", NOW);
    expect(group).toEqual({
      heading: FAILING_HEAD,
      rows: [
        { name: "a group > fails", file: "test/a.test.ts", repositoryId: PROJECT.id, repository: "project", age: "10 min", branchesSay: "Failed in the broad gates of 2 branches:", branches: ["two", "one"], message: "expected 1 to be 2", failing: named },
        { name: OUTSIDE_A_CASE, file: "test/b.test.ts", repositoryId: PROJECT.id, repository: "project", age: "2 h", branchesSay: "Failed in the broad gates of 2 branches:", branches: ["two", "one"], message: null, failing: outside },
      ],
    });
  });

  it("orders the cases of every repository together, the one the sidebar hides among them: the newest failure first, then by file, then by name with a failure outside every case first, then by repository (S11, S13)", () => {
    const group = failingGroup(
      [
        repository({ id: 2, name: "tool", hidden: true, failingCases: [failing("b.test.ts", "a", 5), failing("c.test.ts", "m", 30)] }),
        repository({ id: 1, name: "project", failingCases: [failing("b.test.ts", "z", 5), failing("c.test.ts", "m", 30), failing("b.test.ts", null, 5), failing("a.test.ts", "y", 5)] }),
        repository({ id: 3, name: "docs", failingCases: [] }),
      ],
      "",
      "all",
      NOW,
    );
    expect(group?.rows.map(({ file, name, repository: of }) => `${file} ${name} ${of}`)).toEqual(["a.test.ts y project", `b.test.ts ${OUTSIDE_A_CASE} project`, "b.test.ts a tool", "b.test.ts z project", "c.test.ts m project", "c.test.ts m tool"]);
  });

  it("draws no group where a state is chosen, a search is typed, no repository holds a case, or the daemon sent no field, as one of an earlier build sends none (S11, S12)", () => {
    const holding = repository({ failingCases: [failing("a.test.ts", "x", 1)] });
    expect(failingGroup([holding], "x", "all", NOW)).toBeNull();
    expect(failingGroup([holding], "", "signal", NOW)).toBeNull();
    expect(failingGroup([repository({ failingCases: [] })], "", "all", NOW)).toBeNull();
    expect(failingGroup([repository({})], "", "all", NOW)).toBeNull();
    expect(failingGroup([holding], "", "all", NOW)).not.toBeNull();
  });

  it("counts the branches of each case in the sentence before them", () => {
    const three: FailingCase = { ...failing("a.test.ts", "x", 1), branches: [...failing("a.test.ts", "x", 1).branches, { branch: "three", head: null, startedAt: NOW - 600 * MINUTE }] };
    expect(failingGroup([repository({ failingCases: [three] })], "", "all", NOW)?.rows.map(({ branchesSay, branches }) => [branchesSay, branches])).toEqual([["Failed in the broad gates of 3 branches:", ["two", "one", "three"]]]);
  });

  it("has the status line say whose issue stands on the clipboard (S9)", () => {
    expect(issueCopiedSays({ failing: failing("a.test.ts", "a group > fails", 1) })).toBe("An issue for a group > fails is on the clipboard.");
    expect(issueCopiedSays({ failing: failing("b.test.ts", null, 1) })).toBe("An issue for the failure outside every case of b.test.ts is on the clipboard.");
  });
});
