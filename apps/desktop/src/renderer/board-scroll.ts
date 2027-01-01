// The scroll of a box of the board, which keeps its place over a drawing: the
// board's own, up and down over its lanes, and each lane's, along its steps.
// What a person points at, or has the keyboard on, stands where it stood
// after the drawing, whatever came in or went before it. Where the box cannot
// scroll that far, a space at the start or the end of what it holds makes the
// room, and goes once neither the pointer nor the keyboard is in the box. A
// lane opens at its end, where what happens now stands, and follows the end
// as the work goes on until the person scrolls it back. Its box counts the
// scroll from that end (`direction` in ./index.html), where it is 0, so no
// change of the lane's width moves a lane from its end. Counted from the start,
// the end is another number at each width: a window made wider and narrow again
// before the page drew it moved the scroll, told of no new size, and the event
// of that scroll could not be told from one of the person's.

/** What stays over a drawing: the element that stands for it now, and the one that does after it, or null where none does. */
export interface Stays {
  element: Element;
  again: () => Element | null;
}

export class HeldScroll {
  private follows: boolean;
  /** Where this module last left the scroll, by which a scroll of the person's is told from its own. */
  private placed = 0;
  /** How much of its content the box showed then. A box that grows can move its own scroll, and the event of that comes a frame late, which is no scroll of the person's either. */
  private showed = 0;

  /** `content` is the one child of `box` and holds all it shows. `along` says that the box scrolls sideways, counts its scroll from its end, and follows it. */
  constructor(
    private readonly box: HTMLElement,
    private readonly content: HTMLElement,
    private readonly along: boolean,
  ) {
    this.follows = along;
    box.addEventListener("scroll", () => {
      if (this.showed !== this.shows) this.resized();
      else if (Math.abs(this.at - this.placed) >= 1) {
        this.follows = along && this.at >= this.ends[1] - 1;
        this.placed = this.at;
      }
      this.edges();
    });
    box.addEventListener("pointerleave", () => this.rested());
    box.addEventListener("focusout", ({ relatedTarget }) => {
      if (!(relatedTarget instanceof Node && box.contains(relatedTarget))) this.rested();
    });
  }

  private get at(): number {
    return this.along ? this.box.scrollLeft : this.box.scrollTop;
  }

  private set at(to: number) {
    if (this.along) this.box.scrollLeft = to;
    else this.box.scrollTop = to;
    this.placed = this.at;
    this.showed = this.shows;
  }

  private get shows(): number {
    return this.along ? this.box.clientWidth : this.box.clientHeight;
  }

  /** The scroll at the start and at the end of what the box holds. */
  private get ends(): [start: number, end: number] {
    return this.along ? [this.box.clientWidth - this.box.scrollWidth, 0] : [0, this.box.scrollHeight - this.box.clientHeight];
  }

  /** Whether the box follows its end, so a drawing needs no place held but the person's. */
  get following(): boolean {
    return this.follows;
  }

  /** The scroll as it stands, which the board comes back to. */
  get stood(): number {
    return this.at;
  }

  private startOf(element: Element): number {
    const { left, top } = element.getBoundingClientRect();
    return this.along ? left : top;
  }

  /** Makes the room at the start and the end, or takes it away. */
  private room(start: number, end: number): void {
    const [before, after] = this.along ? (["paddingLeft", "paddingRight"] as const) : (["paddingTop", "paddingBottom"] as const);
    this.content.style[before] = start === 0 ? "" : `${String(start)}px`;
    this.content.style[after] = end === 0 ? "" : `${String(end)}px`;
  }

  /** Says at which ends the box holds more than it shows. */
  private edges(): void {
    const [start, end] = this.ends;
    this.box.classList.toggle("more-before", this.at > start + 1);
    this.box.classList.toggle("more-after", this.at < end - 1);
  }

  /** Runs `draw` and puts what stays back where it stood, or where nothing does goes to the end the box follows. */
  change(draw: () => void, stays: Stays | null): void {
    const stood = stays === null ? 0 : this.startOf(stays.element);
    draw();
    const on = stays?.again() ?? null;
    this.room(0, 0);
    if (on === null) {
      if (this.follows) this.at = this.ends[1];
    } else {
      const to = this.at + this.startOf(on) - stood;
      const [start, end] = this.ends;
      // What the box holds can be smaller than the box, and the room at its end then begins where that ends.
      const spare = Math.max(0, this.along ? this.box.clientWidth - this.content.offsetWidth : this.box.clientHeight - this.content.offsetHeight);
      this.room(Math.max(0, start - to), to > end ? to - end + spare : 0);
      this.at = this.along ? Math.min(0, to) : Math.max(0, to);
    }
    this.edges();
  }

  /** Puts the scroll at `to`, as the board's is once the person comes back to it. */
  back(to: number): void {
    this.at = to;
    this.edges();
  }

  /** Takes the scroll as the box's new size left it, and then goes to the end the box follows, as at rest. */
  resized(): void {
    this.placed = this.at;
    this.showed = this.shows;
    this.rested();
    this.edges();
  }

  /** Takes the room away and goes to the end the box follows, once the person neither points into the box nor has the keyboard in it. */
  rested(): void {
    // The room on the side the scroll is counted from is what its going takes off the scroll.
    const room = Number.parseFloat((this.along ? this.content.style.paddingRight : this.content.style.paddingTop) || "0");
    if (this.box.matches(":hover") || this.box.contains(document.activeElement)) return;
    const at = this.at;
    this.room(0, 0);
    this.at = this.follows ? this.ends[1] : this.along ? Math.min(0, at + room) : Math.max(0, at - room);
    this.edges();
  }
}
