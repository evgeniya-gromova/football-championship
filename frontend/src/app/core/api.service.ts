import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  ApiEntity,
  Championship,
  FootballMatch,
  MatchEvent,
  Player,
  Season,
  Standing,
  Team,
} from '../shared/models';

type QueryValue = string | number | boolean | null | undefined;

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly base = '/api';

  championships(
    query: Record<string, QueryValue> = {},
  ): Observable<Championship[]> {
    return this.http.get<Championship[]>(`${this.base}/championships`, {
      params: this.params(query),
    });
  }

  championship(id: number): Observable<Championship> {
    return this.http.get<Championship>(`${this.base}/championships/${id}`);
  }

  seasons(query: Record<string, QueryValue> = {}): Observable<Season[]> {
    return this.http.get<Season[]>(`${this.base}/seasons`, {
      params: this.params(query),
    });
  }

  season(id: number): Observable<Season> {
    return this.http.get<Season>(`${this.base}/seasons/${id}`);
  }

  seasonTeams(id: number): Observable<Team[]> {
    return this.http.get<Team[]>(`${this.base}/seasons/${id}/teams`);
  }

  addSeasonTeam(seasonId: number, teamId: number): Observable<Team> {
    return this.http.post<Team>(`${this.base}/seasons/${seasonId}/teams`, {
      teamId,
    });
  }

  removeSeasonTeam(seasonId: number, teamId: number): Observable<void> {
    return this.http.delete<void>(
      `${this.base}/seasons/${seasonId}/teams/${teamId}`,
    );
  }

  teams(query: Record<string, QueryValue> = {}): Observable<Team[]> {
    return this.http.get<Team[]>(`${this.base}/teams`, {
      params: this.params(query),
    });
  }

  team(id: number): Observable<Team> {
    return this.http.get<Team>(`${this.base}/teams/${id}`);
  }

  teamPlayers(id: number): Observable<Player[]> {
    return this.http.get<Player[]>(`${this.base}/teams/${id}/players`);
  }

  players(query: Record<string, QueryValue> = {}): Observable<Player[]> {
    return this.http.get<Player[]>(`${this.base}/players`, {
      params: this.params(query),
    });
  }

  player(id: number): Observable<Player> {
    return this.http.get<Player>(`${this.base}/players/${id}`);
  }

  matches(query: Record<string, QueryValue> = {}): Observable<FootballMatch[]> {
    return this.http.get<FootballMatch[]>(`${this.base}/matches`, {
      params: this.params(query),
    });
  }

  match(id: number): Observable<FootballMatch> {
    return this.http.get<FootballMatch>(`${this.base}/matches/${id}`);
  }

  events(matchId: number): Observable<MatchEvent[]> {
    return this.http.get<MatchEvent[]>(
      `${this.base}/matches/${matchId}/events`,
    );
  }

  standings(seasonId: number): Observable<Standing[]> {
    return this.http.get<Standing[]>(
      `${this.base}/seasons/${seasonId}/standings`,
    );
  }

  listResource(resource: string, matchId?: number): Observable<ApiEntity[]> {
    if (resource === 'match-events') {
      return matchId
        ? this.events(matchId)
        : new Observable<ApiEntity[]>((subscriber) => {
            subscriber.next([]);
            subscriber.complete();
          });
    }
    return this.http.get<ApiEntity[]>(`${this.base}/${resource}`);
  }

  createResource(
    resource: string,
    payload: Record<string, unknown>,
  ): Observable<ApiEntity> {
    if (resource === 'match-events') {
      const matchId = Number(payload['matchId']);
      const { matchId: ignored, ...body } = payload;
      void ignored;
      return this.http.post<MatchEvent>(
        `${this.base}/matches/${matchId}/events`,
        body,
      );
    }
    return this.http.post<ApiEntity>(`${this.base}/${resource}`, payload);
  }

  updateResource(
    resource: string,
    id: number,
    payload: Record<string, unknown>,
  ): Observable<ApiEntity> {
    if (resource === 'match-events') {
      const { matchId: ignored, ...body } = payload;
      void ignored;
      return this.http.put<MatchEvent>(`${this.base}/match-events/${id}`, body);
    }
    return this.http.put<ApiEntity>(`${this.base}/${resource}/${id}`, payload);
  }

  deleteResource(resource: string, id: number): Observable<void> {
    const path = resource === 'match-events' ? 'match-events' : resource;
    return this.http.delete<void>(`${this.base}/${path}/${id}`);
  }

  private params(query: Record<string, QueryValue>): HttpParams {
    return Object.entries(query).reduce((params, [key, value]) => {
      return value === null || value === undefined || value === ''
        ? params
        : params.set(key, String(value));
    }, new HttpParams());
  }
}
