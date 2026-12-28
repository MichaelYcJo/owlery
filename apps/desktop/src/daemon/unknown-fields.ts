// The fields a store's file holds that this build does not know, kept so that
// a write of the store does not drop them: a later build may have added them,
// and a person who goes back to this one keeps what they gave there
// (docs/architecture.md, "State lives in three places"). The store's own
// objects hold no such field, so no client is sent one and no comparison
// meets one: the module holds them beside those objects and lays them over
// what the store writes. Which fields a build knows, and which value of its
// file each object was read from, is the store's to say.

/** A field that an earlier build wrote and this one no longer uses. It is known, so it is not written back. */
export type Gone = "gone";

/** The fields a build knows of `T`, the optional among them, each `true` where the value holds no fields, and otherwise with the fields known inside it. For a list, the fields are those of each of its entries. The type asks for each field of `T`, so a field added to `T` and not named here does not compile. */
export type Known<T> = { readonly [K in keyof T]-?: Inside<NonNullable<T[K]>> };
type Inside<V> = V extends readonly (infer E)[] ? Inside<NonNullable<E>> : V extends object ? Known<V> : true;

/** The fields a build knows of an entry or of a file, by name alone: each inner value is told by itself. */
export type Names<T> = { readonly [K in keyof T]-?: true };

/** Any of the lists of fields above, as the module reads them. */
interface Fields {
  readonly [field: string]: true | Gone | Fields;
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/** What `fields` says of a field, and nothing for one it does not name, a member name of `Object.prototype` among them. */
const told = (fields: Fields, field: string): Fields[string] | undefined => (Object.hasOwn(fields, field) ? fields[field] : undefined);

/** Whether a value, or a value inside it at any depth `known` reaches, holds a field that `known` does not name. */
function holdsUnknown(value: unknown, known: Fields): boolean {
  if (Array.isArray(value)) return value.some((entry) => holdsUnknown(entry, known));
  if (!isObject(value)) return false;
  return Object.entries(value).some(([field, inside]) => {
    const fields = told(known, field);
    return fields === undefined || (typeof fields === "object" && holdsUnknown(inside, fields));
  });
}

/** A copy of a value without the fields `known` names as gone, at any depth it reaches. */
function withoutGone(value: unknown, known: Fields): unknown {
  if (Array.isArray(value)) return value.map((entry) => withoutGone(entry, known));
  if (!isObject(value)) return value;
  return Object.fromEntries(
    Object.entries(value).flatMap(([field, inside]) => {
      const fields = told(known, field);
      return fields === "gone" ? [] : [[field, typeof fields === "object" ? withoutGone(inside, fields) : inside]];
    }),
  );
}

/** The fields of an object that `known` does not name, or null where it names each. */
function unknownOf(value: object, known: Fields): object | null {
  const unknown = Object.entries(value).filter(([field]) => told(known, field) === undefined);
  return unknown.length === 0 ? null : Object.fromEntries(unknown);
}

/**
 * The unknown fields of one store's file. The store tells it, as it reads the
 * file, which object it made of which value, and writes the text `text`
 * gives. What it holds goes with the store's object: an entry the store
 * removes takes its unknown fields along, and an inner value the store
 * replaces takes the whole of what the file held for it.
 */
export class UnknownFields {
  // The fields beside the file's own.
  private beside: object | null = null;
  // By the store's object: the unknown fields of an entry, and an inner value as the file held it.
  private readonly ofEntries = new WeakMap<object, object>();
  private readonly ofValues = new WeakMap<object, unknown>();

  /** Keeps the unknown fields that stand beside the file's own. */
  keepBeside(written: object, known: Fields): void {
    this.beside = unknownOf(written, known);
  }

  /** Keeps the unknown fields of an entry, for as long as the store holds the object `entry` it made of it, whatever of the entry changes. */
  keepEntry(entry: object, written: object, known: Fields): void {
    const unknown = unknownOf(written, known);
    if (unknown !== null) this.ofEntries.set(entry, unknown);
  }

  /**
   * Keeps an inner value as the file held it, without the fields that are
   * gone, where it holds an unknown field at any depth, for as long as the
   * store holds the object `value` it made of it. It is written whole and
   * not as the store holds it, so each field reads to another build as it
   * did beside the unknown one. The store changes one inner value in place,
   * the reason a change of the route was refused
   * (`repositories.ts#RepositoryStore.routeRefused`), which is so not written
   * beside an unknown field. One that the store read as none is not kept.
   */
  keepValue(value: object | null | undefined, written: object | null | undefined, known: Fields): void {
    if (value && written && holdsUnknown(written, known)) this.ofValues.set(value, withoutGone(written, known));
  }

  /** The text of the store's file: `stored` as JSON, with what is kept beside it and beside each object in it. */
  text(stored: object): string {
    return JSON.stringify(this.beside === null ? stored : { ...stored, ...this.beside }, (_field, value: unknown) => {
      if (typeof value !== "object" || value === null) return value;
      if (this.ofValues.has(value)) return this.ofValues.get(value);
      const unknown = this.ofEntries.get(value);
      return unknown === undefined ? value : { ...value, ...unknown };
    });
  }
}
