export type SeasonStatus = 'PLANNED' | 'ACTIVE' | 'FINISHED';
export type PlayerPosition =
  'GOALKEEPER' | 'DEFENDER' | 'MIDFIELDER' | 'FORWARD';
export type MatchStatus =
  'SCHEDULED' | 'LIVE' | 'FINISHED' | 'POSTPONED' | 'CANCELLED';
export type MatchEventType = 'GOAL' | 'YELLOW_CARD' | 'RED_CARD';

export interface Championship {
  id: number;
  name: string;
  country: string;
  description: string | null;
  active: boolean;
}

export interface Season {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  status: SeasonStatus;
  championshipId: number;
  championshipName: string;
}

export interface Team {
  id: number;
  name: string;
  shortName: string;
  city: string;
  country: string;
  foundedYear: number;
  logoUrl: string | null;
}

export interface Player {
  id: number;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  position: PlayerPosition;
  jerseyNumber: number;
  teamId: number;
  teamName: string;
  retired: boolean;
  matches: number;
  goals: number;
  yellowCards: number;
  redCards: number;
}

export interface FootballMatch {
  id: number;
  seasonId: number;
  seasonName: string;
  homeTeamId: number;
  homeTeamName: string;
  awayTeamId: number;
  awayTeamName: string;
  scheduledAt: string;
  status: MatchStatus;
  homeScore: number;
  awayScore: number;
  stadium: string | null;
}

export interface MatchEvent {
  id: number;
  matchId: number;
  playerId: number;
  playerName: string;
  teamId: number;
  teamName: string;
  minute: number;
  type: MatchEventType;
  description: string | null;
}

export interface Standing {
  position: number;
  team: Team;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
}

export interface ApiError {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  fieldErrors?: Record<string, string>;
}

export type ApiEntity =
  Championship | Season | Team | Player | FootballMatch | MatchEvent;
