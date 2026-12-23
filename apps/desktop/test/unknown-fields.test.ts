// layer: logic
// The fields a store's file holds that the build does not know
// (`src/daemon/unknown-fields.ts`), told of plain objects. What the two stores
// make of their files stands in `repositories-file.test.ts` and
// `accounts.test.ts`.
import { describe, expect, it } from "vitest";
import { type Gone, type Known, UnknownFields } from "../src/daemon/unknown-fields";

interface Value {
  state: string;
  list: { name: string; place: { path: string } | null }[];
  note?: string;
}
const VALUE: Known<Value> & { old: Gone } = { state: true, list: { name: true, place: { path: true } }, note: true, old: "gone" };
const value = (): Value => ({ state: "open", list: [{ name: "a", place: null }, { name: "b", place: { path: "p" } }] });

describe("UnknownFields", () => {
  it("lays the unknown fields of an entry and of the file over what the store writes, whatever the name or the value of one, and changes no object of the store", () => {
    const fields = new UnknownFields();
    const written = JSON.parse('{"id":1,"old":2,"constructor":"c","toString":null,"__proto__":{"x":1},"list":[1,{"y":false}],"none":null}') as object;
    const entry = { id: 1 };
    fields.keepBeside({ next: 1, later: { z: 0 } }, { next: true });
    fields.keepEntry(entry, written, { id: true, old: "gone" });
    entry.id = 3;
    expect(fields.text({ next: 2, entries: [entry, { id: 4 }] })).toBe('{"next":2,"entries":[{"id":3,"constructor":"c","toString":null,"__proto__":{"x":1},"list":[1,{"y":false}],"none":null},{"id":4}],"later":{"z":0}}');
    expect(entry).toEqual({ id: 3 });
  });

  it.each([
    ["at its top", { ...value(), later: 1 }],
    ["in an entry of a list", { ...value(), list: [value().list[0], { ...value().list[1], later: 1 }] }],
    ["in a value inside such an entry", { ...value(), list: [{ name: "b", place: { path: "p", later: 1 } }] }],
  ])("writes an inner value that holds an unknown field %s as the file held it, without a field that is gone, while the store holds the object it made of it, and another object alone", (_where, written) => {
    const fields = new UnknownFields();
    const read = value();
    fields.keepValue(read, { ...written, old: "o" }, VALUE);
    expect(JSON.parse(fields.text({ read, other: value() }))).toEqual({ read: written, other: value() });
    expect(JSON.parse(fields.text({ read: { ...read } }))).toEqual({ read: value() });
  });

  it("writes an inner value with no unknown field as the store holds it, with what the store read of it as none left out, and keeps nothing for a value the store read as none", () => {
    const fields = new UnknownFields();
    const read = value();
    fields.keepValue(read, { ...value(), note: 7, old: "o" }, VALUE);
    fields.keepValue(null, { ...value(), later: 1 }, VALUE);
    fields.keepValue(read, null, VALUE);
    expect(JSON.parse(fields.text({ read, none: null }))).toEqual({ read: value(), none: null });
  });
});
