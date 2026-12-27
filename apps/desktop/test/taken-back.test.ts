// layer: logic
// The clause that names the copy of what was written in a merge taken back
// after a stage was stored as failed (`src/daemon/chain/taken-back.ts`, #1875's
// H2): the stored chain with it on its newest stage, where that stage can carry
// it, and the failure without it, or for an agent also without the command that
// is the person's to run. The readers that take the failure without it
// stand in `chain-restart.test.ts`, `chain-start-refusal.test.ts` and
// `chain.test.ts`, the window's, which shows it whole, in
// `view-approval-line.test.ts`, and the daemon that writes it in
// `daemon-merge-pass-left.test.ts`.
import { describe, expect, it } from "vitest";
import { failureAlone, failureForAgent, withCopyNamed } from "../src/daemon/chain/taken-back";
import { passOverSays } from "../src/daemon/chain/says";
import type { Chain, ChainStage } from "../src/shared/protocol-chain";

const FAILURE = "the usage limit of Work was reached, and it resets at 14:30";
const stage = (given: Partial<ChainStage> = {}): ChainStage => ({ kind: "fix-pass", round: 1, state: "failed", failure: FAILURE, startedAt: 1, endedAt: 2, headlessId: null, refusals: 0, gate: null, ...given });
const chain = (...stages: ChainStage[]): Chain => ({ state: "rested", says: "The chain waits.", stages, since: 3, waits: "usage", resumesAt: 4 });
const copy = (number: number) => ({ folder: `/run/taken-back/7/${String(number)}`, paths: ["a.txt", "b c.txt"] });
const NAMED = `${FAILURE}; Owlery took back its merge of origin/main and keeps for the person a copy of what was written in it, at \`a.txt\` and \`b c.txt\`, in \`/run/taken-back/7/1\``;
const FAILED = "; Owlery could not take back its merge of origin/main: fatal: Unable to create 'index.lock': File exists. and keeps for the person a copy of what was written in it, at `a.txt` and `b c.txt`, in `/run/taken-back/7/2`";

describe("the clause that names a copy on a stage stored as failed (#1875)", () => {
  it("stands after the failure of the newest stage alone, with why where the merge could not be taken back, one after another, and leaves the rest of the chain as it is", () => {
    const [earlier, newest] = [stage({ failure: "the first" }), stage()];
    const once = withCopyNamed(chain(earlier, newest), "origin/main", { failed: null, copies: [copy(1)] }, earlier);
    expect(once).toEqual(chain(earlier, stage({ failure: NAMED })));
    const twice = withCopyNamed(once, "origin/main", { failed: "fatal: Unable to create 'index.lock': File exists.", copies: [copy(2)] });
    expect(twice?.stages.at(-1)?.failure).toBe(`${NAMED}${FAILED}`);
    expect(newest.failure).toBe(FAILURE);
    expect([NAMED, `${NAMED}${FAILED}`, `${FAILURE}${FAILED}`, FAILURE, "", null].map(failureAlone)).toEqual([FAILURE, FAILURE, FAILURE, FAILURE, "", null]);
  });

  it("is left out for an agent, and so is the copy a stage's own sentence names, one or several, with what follows it kept", () => {
    const own = (more: string): string => `the merge was still under way, and Owlery took it back${more}; the crafter's answer gives as its reason: \`a\` disagrees, in \`b.txt\``;
    const names = " and keeps for the person a copy of what was written in it, at `a`b.txt` and `\"c\\nd.txt\"`, in `/r/taken-back/7/1`";
    expect([own(names), own(`${names}, and a later copy, at \`a.txt\`, in \`/r/taken-back/7/12\``), own(""), `${own(names)}${FAILED}`, NAMED, null].map(failureForAgent)).toEqual([own(""), own(""), own(""), own(""), FAILURE, null]);
  });

  it("leaves an agent no command that has the chain pass over files, of a submodule of any name, and keeps where the file stands and what follows (C1 of #2066)", () => {
    const over = (more: string): string => `the worktree holds a change no commit holds, at sub/x.o. It stands in the submodule sub: commit it there${more}`;
    for (const name of ["sub", "the library's"]) {
      const says = over(`.${passOverSays(name, "sub")}`);
      expect([says, says.replace(/\.$/u, ""), `${says.replace(/\.$/u, "")}${FAILED}`, `${says.replace(/\.$/u, "")}; the rest`].map(failureForAgent)).toEqual([over(""), over(""), over(""), over("; the rest")]);
    }
  });

  it("is written on no chain where no copy stands, where the newest stage is another kind's, did not fail or was there before the pass, and where none is", () => {
    const back = { failed: null, copies: [copy(1)] };
    const before = stage();
    expect([
      withCopyNamed(chain(stage()), "origin/main", { failed: null, copies: [] }),
      withCopyNamed(chain(stage(), stage({ kind: "round" })), "origin/main", back),
      withCopyNamed(chain(stage({ state: "finished", failure: null })), "origin/main", back),
      withCopyNamed(chain(before), "origin/main", back, before),
      withCopyNamed(chain(), "origin/main", back),
      withCopyNamed(null, "origin/main", back),
      withCopyNamed(undefined, "origin/main", back),
    ]).toEqual([null, null, null, null, null, null, null]);
  });
});
