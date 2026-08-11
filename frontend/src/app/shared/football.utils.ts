import { FootballMatch, Player } from './models';

export type MatchFilter = 'all' | 'upcoming' | 'finished';

export function normalizeMatchFilter(value: string | null): MatchFilter {
  return value === 'upcoming' || value === 'finished' ? value : 'all';
}

export function filterMatches(
  matches: readonly FootballMatch[],
  filter: MatchFilter,
): FootballMatch[] {
  if (filter === 'finished') {
    return matches.filter((match) => match.status === 'FINISHED');
  }
  if (filter === 'upcoming') {
    return matches.filter((match) =>
      ['SCHEDULED', 'LIVE', 'POSTPONED'].includes(match.status),
    );
  }
  return [...matches];
}

export function topScorers(players: readonly Player[], limit = 5): Player[] {
  return players
    .filter((player) => player.goals > 0)
    .toSorted(
      (left, right) =>
        right.goals - left.goals || left.lastName.localeCompare(right.lastName),
    )
    .slice(0, limit);
}
