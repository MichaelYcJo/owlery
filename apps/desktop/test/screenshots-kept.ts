// How a view of the screenshot run brings an answer the daemon keeps for a
// time to the front, whichever appearance asked for it before: it asks once,
// and asks again only where the answer was a new one. Two requests one after
// the other do not give a kept answer each time. The first may be answered
// from an answer kept almost a minute, which is let go before the second, so
// the second is then a new one (issue #1209). The module starts no app, so
// the cases of ./screenshot-command.test.ts hold it, over the daemon's own
// keeper of answers. The views that take it stand in
// ./screenshots-adoptions.ts.

/** What the window says once a request has its answer: the sentence of the answer or of its refusal, whether it was refused, and whether it is an answer the daemon kept. */
export interface Said {
  says: string;
  refused: boolean;
  kept: boolean;
}

/**
 * Asks until the window shows an answer the daemon kept: once where the first
 * answer is a kept one, and once more where it is a new one, since the time an
 * answer is kept then runs from it. `ask` makes the request and gives what the
 * window says once it is answered. A refusal, and a second answer that is no
 * kept one either, fail with `what` the view asked for and what the window
 * said.
 */
export async function askedUntilKept(what: string, ask: () => Promise<Said>): Promise<void> {
  const answered = async (): Promise<Said> => {
    const said = await ask();
    if (said.refused) throw new Error(`${what} was refused: ${said.says}`);
    return said;
  };
  if ((await answered()).kept) return;
  const second = await answered();
  if (!second.kept) throw new Error(`${what} was asked again right after a new answer, and the answer was no kept one: ${second.says}`);
}
