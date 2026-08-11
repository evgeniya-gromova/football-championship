import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ApiService } from '../../core/api.service';
import { FootballMatch, Season, Standing, Team } from '../../shared/models';
import {
  filterMatches,
  MatchFilter,
  normalizeMatchFilter,
} from '../../shared/football.utils';

@Component({
  selector: 'app-season',
  imports: [DatePipe, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (season(); as current) {
      <section class="page-heading">
        <div>
          <a class="breadcrumb" routerLink="/">Championship /</a
          ><span class="eyebrow">{{ current.championshipName }}</span>
          <h1>Season {{ current.name }}</h1>
        </div>
        <span
          class="status-badge status-badge--{{ current.status.toLowerCase() }}"
          >{{ current.status }}</span
        >
      </section>
      <div class="detail-grid">
        <article class="panel panel--wide">
          <div class="panel__header"><h2>Standings</h2></div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Club</th>
                  <th>P</th>
                  <th>W</th>
                  <th>D</th>
                  <th>L</th>
                  <th>GF</th>
                  <th>GA</th>
                  <th>GD</th>
                  <th>Pts</th>
                </tr>
              </thead>
              <tbody>
                @for (row of standings(); track row.team.id) {
                  <tr>
                    <td>{{ row.position }}</td>
                    <td>
                      <a [routerLink]="['/teams', row.team.id]">{{
                        row.team.name
                      }}</a>
                    </td>
                    <td>{{ row.played }}</td>
                    <td>{{ row.wins }}</td>
                    <td>{{ row.draws }}</td>
                    <td>{{ row.losses }}</td>
                    <td>{{ row.goalsFor }}</td>
                    <td>{{ row.goalsAgainst }}</td>
                    <td>{{ row.goalDifference }}</td>
                    <td>
                      <strong>{{ row.points }}</strong>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </article>
        <aside class="panel">
          <span class="eyebrow">Competing clubs</span>
          <h2>{{ teams().length }} teams</h2>
          <div class="club-list">
            @for (team of teams(); track team.id) {
              <a [routerLink]="['/teams', team.id]"
                ><span class="crest crest--small">{{
                  team.shortName.slice(0, 1)
                }}</span
                >{{ team.name }}</a
              >
            }
          </div>
        </aside>
      </div>
      <article class="panel section-gap">
        <div class="panel__header">
          <h2>Matches</h2>
          <nav class="filter-links">
            <a [routerLink]="[]" [queryParams]="{}" queryParamsHandling=""
              >All</a
            >
            <a [routerLink]="[]" [queryParams]="{ filter: 'upcoming' }"
              >Upcoming</a
            >
            <a [routerLink]="[]" [queryParams]="{ filter: 'finished' }"
              >Finished</a
            >
          </nav>
        </div>
        <div class="match-grid">
          @for (match of visibleMatches(); track match.id) {
            <a class="match-card" [routerLink]="['/matches', match.id]">
              <time>{{ match.scheduledAt | date: 'd MMM, HH:mm' }}</time>
              <div>
                <span>{{ match.homeTeamName }}</span
                ><strong>
                  @if (match.status === 'FINISHED') {
                    {{ match.homeScore }} : {{ match.awayScore }}
                  } @else {
                    vs
                  }</strong
                ><span>{{ match.awayTeamName }}</span>
              </div>
              <small>{{ match.status }} · {{ match.stadium }}</small>
            </a>
          } @empty {
            <p class="muted">No matches in this view.</p>
          }
        </div>
      </article>
    } @else {
      <div class="loading-panel">
        <span class="spinner"></span> Loading season…
      </div>
    }
  `,
})
export class SeasonComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  readonly season = signal<Season | null>(null);
  readonly standings = signal<Standing[]>([]);
  readonly teams = signal<Team[]>([]);
  readonly matches = signal<FootballMatch[]>([]);
  readonly filter = signal<MatchFilter>('all');

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('seasonId'));
    this.route.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        this.filter.set(normalizeMatchFilter(params.get('filter')));
      });
    forkJoin({
      season: this.api.season(id),
      standings: this.api.standings(id),
      teams: this.api.seasonTeams(id),
      matches: this.api.matches({ seasonId: id }),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ season, standings, teams, matches }) => {
        this.season.set(season);
        this.standings.set(standings);
        this.teams.set(teams);
        this.matches.set(matches);
      });
  }

  visibleMatches(): FootballMatch[] {
    return filterMatches(this.matches(), this.filter());
  }
}
