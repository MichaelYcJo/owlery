// The units a fix pass's open findings recur in: for each open finding of
// the round a fix pass answers whose `recurs:` line names an earlier finding
// of the work item, the unit's earlier findings, read by following each
// finding's own `recurs:` line back through the earlier records. Whether two
// findings stand in one function or method is the proofer's judgment, which
// it writes as that line (`role-bundle/skills/code-review/SKILL.md` *Earlier
// rounds*), so this reading takes the line exactly and guesses nothing from
// a `location:`. It reads the records the standing holds and no file, and
// keeps nothing: each fix pass reads it again from the committed records.
import type { RoundStanding } from "./step";

/**
 * One open finding whose unit recurs: its number, the unit's earlier
 * findings the records hold as `round-<N>#<n>`, oldest first, and the
 * reference its chain stopped at, `unread`, where a `recurs:` line on it
 * names a round not earlier than the line's own, a round no record holds, or
 * a finding that record does not hold, and null where the chain ends at a
 * finding with no `recurs:` line.
 */
export interface Recurrence {
  finding: number;
  earlier: string[];
  unread: string | null;
}

/**
 * The open findings of round `round`'s record, of those `open` names, that
 * carry a `recurs:` line, in the order of their numbers, each with its
 * unit's earlier findings. A finding the settlement closed is not open, so it
 * is named nowhere, while an earlier finding on a chain counts whatever its
 * close. A record committed outside the daemon's writer, whose `recurs:` line
 * names nothing the earlier records hold, stops its chain there and the
 * finding is still given. Each step of a chain goes to an earlier round, so
 * no chain loops. `rounds` are the work item's records, the lowest round first.
 */
export function recurrencesOf(rounds: readonly RoundStanding[], round: number, open: readonly number[]): Recurrence[] {
  const findings = rounds.find((each) => each.round === round)?.findings ?? [];
  const recurring = findings.filter((finding) => finding.recurs !== null && open.includes(finding.number)).sort((a, b) => a.number - b.number);
  return recurring.map((finding) => {
    const earlier: string[] = [];
    let from = round;
    let next = finding.recurs;
    while (next !== null) {
      const { round: at, finding: number } = next;
      const name = `round-${String(at)}#${String(number)}`;
      const named = at < from ? rounds.find((each) => each.round === at)?.findings.find((each) => each.number === number) : undefined;
      if (named === undefined) return { finding: finding.number, earlier, unread: name };
      earlier.unshift(name);
      from = at;
      next = named.recurs;
    }
    return { finding: finding.number, earlier, unread: null };
  });
}
