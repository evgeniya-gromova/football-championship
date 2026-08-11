import { describe, expect, it } from 'vitest';
import { FootballMatch, Player } from './models';
import {
  filterMatches,
  normalizeMatchFilter,
  topScorers,
} from './football.utils';

const player = (id: number, lastName: string, goals: number): Player => ({
  id,
  firstName: 'Test',
  lastName,
  dateOfBirth: '2000-01-01',
  position: 'FORWARD',
  jerseyNumber: id,
  teamId: 1,
  teamName: 'Test FC',
  retired: false,
  matches: 1,
  goals,
  yellowCards: 0,
  redCards: 0,
});

const match = (id: number, status: FootballMatch['status']): FootballMatch => ({
  id,
  seasonId: 1,
  seasonName: '2026/27',
  homeTeamId: 1,
  homeTeamName: 'Home FC',
  awayTeamId: 2,
  awayTeamName: 'Away FC',
  scheduledAt: '2026-08-10T18:00:00Z',
  status,
  homeScore: 0,
  awayScore: 0,
  stadium: null,
});

describe('football view helpers', () => {
  it('orders scorers by goals and uses the last name as a stable tie-breaker', () => {
    const result = topScorers(
      [
        player(1, 'Zulu', 0),
        player(2, 'Bauer', 4),
        player(3, 'Adler', 4),
        player(4, 'Costa', 2),
      ],
      2,
    );

    expect(result.map(({ id }) => id)).toEqual([3, 2]);
  });

  it('keeps only playable future statuses in the upcoming match view', () => {
    const matches = [
      match(1, 'SCHEDULED'),
      match(2, 'LIVE'),
      match(3, 'POSTPONED'),
      match(4, 'FINISHED'),
      match(5, 'CANCELLED'),
    ];

    expect(filterMatches(matches, 'upcoming').map(({ id }) => id)).toEqual([
      1, 2, 3,
    ]);
    expect(filterMatches(matches, 'finished').map(({ id }) => id)).toEqual([4]);
  });

  it('falls back to the complete match list for an unknown URL filter', () => {
    expect(normalizeMatchFilter('unexpected')).toBe('all');
    expect(normalizeMatchFilter(null)).toBe('all');
  });
});
