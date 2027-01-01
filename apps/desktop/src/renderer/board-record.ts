// The text of a record of an archived work item, which a press on a step of
// its lane opens in a dialog over the board (#1004, `frame/design.md` of #724,
// S26): an archived work item has no view whose inspection sheet could hold
// it. A group of steps opens as the list of its steps over the record of the
// first, and a press on another puts its record there. The daemon reads the record at the branch's head, as it
// does for the sheet (./step-record).
import { dialogOpen } from "./dialog";
import { keepKeyboard } from "./keyboard";
import { nodeClass, nodeFace } from "./path-node";
import { byId, item, request, send } from "./shared";
import { recordBody } from "./step-record";
import type { StripNode } from "./view/path";

const dialog = byId<HTMLDialogElement>("step-dialog");
const head = byId("step-dialog-head");
const steps = byId("step-dialog-steps");
const body = byId("step-dialog-record");

/** What the dialog shows: the work item, the group's steps, or none for a step pressed alone, and the step whose record stands under them, with its request and its text or refusal, or neither while the answer is awaited. `from` is the address of the node that opened it. */
let open: { workItemId: number; from: string; group: readonly StripNode[]; at: StripNode; requestId: number | null; text: string | null; cut: boolean; refusal: string | null } | null = null;

/** The asks whose answers are still to come, so one the dialog waits for no more is let go and said nowhere else. */
const asked = new Set<number>();

const pathOf = ({ steps: [step] }: StripNode): string => step?.record ?? "";

function draw(): void {
  if (open === null) return;
  const { group, at, text, cut, refusal } = open;
  keepKeyboard(steps, () =>
    steps.replaceChildren(
      ...group.map((node) => {
        const face = nodeFace(node, true);
        face.dataset.keyboard = `step-dialog ${node.id}`;
        face.setAttribute("aria-current", String(node === at));
        face.addEventListener("click", () => read(node));
        return item(nodeClass(node), face);
      }),
    ),
  );
  steps.hidden = group.length === 0;
  body.replaceChildren(...recordBody({ path: pathOf(at), text, cut, refusal }));
}

/** Asks for the text of a step's record, in place of the one that stands. */
function read(node: StripNode): void {
  if (open === null) return;
  const requestId = request();
  asked.add(requestId);
  Object.assign(open, { at: node, requestId, text: null, cut: false, refusal: null });
  send({ type: "readRecordFile", requestId, workItemId: open.workItemId, path: pathOf(node) });
  draw();
  body.scrollTop = 0;
}

/** Opens what a node of an archived work item's lane stands for: the record of its step, or the steps of a group. `from` is the address of the node on the board. */
export function openRecords(workItem: { id: number; title: string }, node: StripNode, from: string): void {
  if (dialogOpen()) return;
  const group = node.group?.inside ?? [];
  open = { workItemId: workItem.id, from, group, at: group[0] ?? node, requestId: null, text: null, cut: false, refusal: null };
  head.textContent = `${node.keyword}: ${workItem.title}`;
  // Steps whose order is not known are joined by no line, as in the strip.
  steps.classList.toggle("unordered", node.group?.ordered === false);
  dialog.showModal();
  read(open.at);
}

/** Takes the text of a record the dialog asked for, or its refusal, and answers whether it asked. An answer to one it shows no more is let go. */
export function takeBoardRecord(requestId: number, answer: { text: string; cut: boolean } | { refusal: string }): boolean {
  if (!asked.delete(requestId)) return false;
  if (open?.requestId !== requestId) return true;
  Object.assign(open, { requestId: null, ...answer });
  draw();
  return true;
}

byId("step-dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("close", () => {
  const from = open?.from;
  open = null;
  // The lane may have been drawn anew under the dialog, which took the node the browser would go back to.
  if (from !== undefined) document.querySelector<HTMLElement>(`[data-keyboard="${CSS.escape(from)}"]`)?.focus({ preventScroll: true });
});
