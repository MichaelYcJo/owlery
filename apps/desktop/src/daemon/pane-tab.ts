// A pane's tab, decided from a client's `setPane` and the pane the daemon
// lists under its id: which refusal it meets, or the name and the colour it
// sets. The panes' subject (`daemon-panes.ts#PanesSubject.setPane`) calls
// `tabAsked` where it checked before the decision stood here, and keeps the
// write of the fields, the record and the lists. A refusal is thrown as an
// error whose message is the sentence the client is sent.
import { PANE_NAME_CHARS, TAB_COLOURS, type TabColour } from "../shared/protocol-sessions";

/** The fields of a client's `setPane` the decision reads, each as the client sent it. */
export interface TabMessage {
  id?: unknown;
  name?: unknown;
  colour?: unknown;
}

/** What a tab's setting sets: the pane, and the name and the colour, each undefined where the message leaves it as it stands and null where it takes it away. */
export interface TabTaken<P> {
  pane: P;
  name: string | null | undefined;
  colour: TabColour | null | undefined;
}

/**
 * What a client's `setPane` sets, or its first refusal, in this order: a pane
 * the daemon does not list, a sign-in pane, which has no tab, a name that is
 * no text, a name past `PANE_NAME_CHARS` characters once trimmed, and a
 * colour that is none of the tabs'. Every field is checked before anything
 * is given back, so a refused message sets nothing. A name of white space
 * alone takes the name away, as null does.
 */
export function tabAsked<P extends { info: { workItemId: number | null } }>(message: TabMessage, pane: P | undefined): TabTaken<P> {
  const { id, name, colour } = message;
  if (pane === undefined) throw new Error(`No pane ${String(id)} is open.`);
  if (pane.info.workItemId === null) throw new Error("A sign-in pane has no tab to name or colour.");
  if (name !== undefined && name !== null && typeof name !== "string") throw new Error("A pane's name is a text, or null for none.");
  const given = typeof name === "string" ? name.trim() : name;
  if (typeof given === "string" && given.length > PANE_NAME_CHARS) throw new Error(`A pane's name is ${String(PANE_NAME_CHARS)} characters at most.`);
  if (colour !== undefined && colour !== null && !(TAB_COLOURS as readonly unknown[]).includes(colour)) throw new Error(`A tab's colour is ${TAB_COLOURS.slice(0, -1).join(", ")} or ${String(TAB_COLOURS.at(-1))}, or null for none.`);
  return { pane, name: given === undefined ? undefined : given === "" || given === null ? null : given, colour: colour as TabColour | null | undefined };
}
