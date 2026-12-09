// layer: logic
// What a session's agent is doing (`src/daemon/agent-state.ts`): the state
// its last event leaves, and the fields of that state that what the agent
// said gives, each text cut. The fields written on a pane and carried in the
// lists stand in `daemon-panes-agent-state.test.ts`.
import { describe, expect, it } from "vitest";
import { agentStateAfter, stateFields } from "../src/daemon/agent-state";

describe("agentStateAfter", () => {
  it("is working after a prompt, and after a tool's start, end or failure", () => {
    expect(agentStateAfter("prompt")).toBe("working");
    expect(agentStateAfter("tool-start")).toBe("working");
    expect(agentStateAfter("tool-end")).toBe("working");
    expect(agentStateAfter("tool-failed")).toBe("working");
  });

  it("is waiting after a permission request or a notification", () => {
    expect(agentStateAfter("permission")).toBe("waiting");
    expect(agentStateAfter("notification")).toBe("waiting");
  });

  it("is finished after the end of a turn", () => {
    expect(agentStateAfter("turn-end")).toBe("finished");
  });

  it("is waiting after a turn that ended on an error, though the agent did not finish", () => {
    expect(agentStateAfter("turn-failed")).toBe("waiting");
    expect(agentStateAfter("turn-failed", false, true)).toBe("waiting");
    expect(agentStateAfter("turn-failed", true)).toBe("waiting");
  });

  it("is waiting after the person interrupted the turn", () => {
    expect(agentStateAfter("interrupted")).toBe("waiting");
  });

  it("leaves a state that began at an interruption as it is at a tool's end or failure, and gives every other event the state it gives anywhere else", () => {
    expect(agentStateAfter("tool-end", false, true)).toBe("waiting");
    expect(agentStateAfter("tool-failed", false, true)).toBe("waiting");
    for (const event of ["prompt", "tool-start", "permission", "notification", "turn-end", "turn-failed", "session-start", "interrupted"] as const) {
      expect(agentStateAfter(event, false, true), event).toBe(agentStateAfter(event));
    }
    expect(agentStateAfter("tool-end", false, false)).toBe("working");
  });

  it("is no state after the agent's session starts, before anything was asked of it", () => {
    expect(agentStateAfter("session-start")).toBeNull();
  });

  it("is waiting after an event that asks the person a question, whatever the event, and as before after one that asks none", () => {
    for (const event of ["prompt", "tool-start", "tool-end", "tool-failed", "permission", "notification", "turn-end", "turn-failed", "session-start", "interrupted"] as const) {
      expect(agentStateAfter(event, true), event).toBe("waiting");
      expect(agentStateAfter(event, false), event).toBe(agentStateAfter(event));
    }
    expect(agentStateAfter("tool-start", false)).toBe("working");
  });
});

describe("stateFields", () => {
  it("gives the text, the tool and each question as the agent said them, with whether a question takes several choices", () => {
    const questions = [{ asks: "Which?", options: [{ label: "One", implies: "the first" }, { label: "Two", implies: "" }], multiple: true }];
    expect(stateFields({ text: "Which?", tool: "AskUserQuestion", questions })).toEqual({ stateText: "Which?", stateTool: "AskUserQuestion", stateQuestions: questions });
  });

  it("gives no text, no tool and no questions where the agent said none, and a question with no options as it is", () => {
    expect(stateFields({ text: null, tool: null, questions: null })).toEqual({ stateText: null, stateTool: null, stateQuestions: null });
    expect(stateFields({ text: null, tool: null, questions: [{ asks: "Go on?", options: [], multiple: false }] }).stateQuestions).toEqual([{ asks: "Go on?", options: [], multiple: false }]);
  });

  it("keeps 2000 characters of the text, of a question's text, of an option's label and of what it implies, and the tool as it is", () => {
    const long = (letter: string): string => `${letter.repeat(2000)}and more`;
    expect(stateFields({ text: long("t"), tool: long("x"), questions: [{ asks: long("q"), options: [{ label: long("l"), implies: long("d") }], multiple: false }] })).toEqual({
      stateText: "t".repeat(2000),
      stateTool: long("x"),
      stateQuestions: [{ asks: "q".repeat(2000), options: [{ label: "l".repeat(2000), implies: "d".repeat(2000) }], multiple: false }],
    });
  });
});
