// layer: logic
// The rule of `docs/testing.md` that keeps an agent from loading the machine
// other runs share, and what it has the agent do in its place, read in both
// editions of the document in the tree (issue #620). The same rule as the
// role bundle's contract states it, for a role in any repository, stands in
// `role-bundle-shared-skills.test.ts`, and what the slowed run does in
// `slowed-process.test.ts` and `slowed-page.test.ts`.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ownFile } from "./own-repository";
import { SLOW_VARIABLE } from "./slowed-page";

/** The paragraph under `heading` of `text` that opens with `lead`. */
function ruleOf(text: string, heading: string, lead: string): string {
  const section = text.split(/^(?=## )/mu).find((part) => part.startsWith(`${heading}\n`));
  return section?.split("\n\n").find((part) => part.startsWith(lead)) ?? "";
}

describe("the rule on load in docs/testing.md", () => {
  // The command of the slowed run, by the variable the suite reads.
  const slowed = `\`${SLOW_VARIABLE}=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/<file>\``;

  it.each([
    {
      document: "docs/testing.md",
      heading: "## The runs of a work item",
      lead: "**No agent starts a process to load a machine that other runs share: whether a case fails under load is read from a slowed run of its file, or from a run beside the load the machine already has.**",
      says: ["A loop that only burns CPU, such as `yes`, and copies of a run started together to make load both take the machine from the runs of other work items", "Or it runs the file as it is, with `sysctl -n vm.loadavg` before and after", "a run that needs the machine to itself (*How a run is measured*), it names in its hand-back and leaves to the orchestrator."],
    },
    {
      document: "docs/testing.ko.md",
      heading: "## 작업 하나가 거치는 실행",
      lead: "**어떤 에이전트도 다른 실행들과 함께 쓰는 컴퓨터에 부하를 주려고 프로세스를 띄우지 않습니다. 테스트가 부하 아래에서 실패하는지는 그 파일을 느리게 돌린 실행이나, 컴퓨터에 이미 걸려 있는 부하 곁에서 돌린 실행으로 읽습니다.**",
      says: ["`yes`처럼 CPU만 태우는 반복이나 부하를 만들려고 한꺼번에 띄운 같은 실행 여러 벌은 다른 작업의 실행에서 컴퓨터를 빼앗고", "아니면 파일을 그대로 돌리고 그 앞뒤로 `sysctl -n vm.loadavg`를 읽습니다.", "컴퓨터를 혼자 써야 하는 실행(*실행을 재는 법*)은 결과를 넘길 때 적어 orchestrator에게 맡깁니다."],
    },
  ])("bars every agent from starting load, in $document, and names the slowed run, a run beside the load that is there and what is left to the orchestrator (S21 of #620)", ({ document, heading, lead, says }) => {
    const rule = ruleOf(readFileSync(ownFile(document, __filename), "utf8"), heading, lead);
    for (const said of [slowed, ...says]) expect(rule, said).toContain(said);
  });
});
