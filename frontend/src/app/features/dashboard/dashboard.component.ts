import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin, of, switchMap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ApiService } from '../../core/api.service';
import {
  Championship,
  FootballMatch,
  Player,
  Season,
  Standing,
} from '../../shared/models';
import { topScorers } from '../../shared/football.utils';

@Component({
  selector: 'app-dashboard',
  imports: [DatePipe, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (loading()) {
      <div class="loading-panel">
        <span class="spinner"></span> Loading championship…
      </div>
    } @else if (!championship() || !season()) {
      <section class="empty-state">
        <span class="eyebrow">No active season</span>
        <h1>The pitch is waiting.</h1>
        <p>Activate a championship and season in the administration console.</p>
        <a class="button button--primary" routerLink="/admin"
          >Open admin console</a
        >
      </section>
    } @else {
      <section class="hero">
        <div>
          <span class="eyebrow"
            >{{ championship()!.country }} · {{ season()!.name }}</span
          >
          <h1>{{ championship()!.name }}</h1>
          <p>{{ championship()!.description }}</p>
          <a
            class="button button--light"
            [routerLink]="['/seasons', season()!.id]"
            >Explore the season</a
          >
        </div>
        <div class="hero__stat">
          <strong>{{ standings().length }}</strong>
          <span>clubs competing</span>
          <small>{{ completedCount() }} matches completed</small>
        </div>
      </section>

      <section class="dashboard-grid">
        <article class="panel panel--standings">
          <div class="panel__header">
            <div>
              <span class="eyebrow">Live ranking</span>
              <h2>Table</h2>
            </div>
            <a [routerLink]="['/seasons', season()!.id]">Full season →</a>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Club</th>
                  <th>P</th>
                  <th>GD</th>
                  <th>Pts</th>
                </tr>
              </thead>
              <tbody>
                @for (row of standings(); track row.team.id) {
                  <tr>
                    <td>
                      <span class="rank">{{ row.position }}</span>
                    </td>
                    <td>
                      <a
                        class="team-cell"
                        [routerLink]="['/teams', row.team.id]"
                      >
                        <span class="crest crest--small">{{
                          row.team.shortName.slice(0, 1)
                        }}</span>
                        <span
                          ><strong>{{ row.team.name }}</strong
                          ><small
                            >{{ row.wins }}W · {{ row.draws }}D ·
                            {{ row.losses }}L</small
                          ></span
                        >
                      </a>
                    </td>
                    <td>{{ row.played }}</td>
                    <td>{{ signed(row.goalDifference) }}</td>
                    <td>
                      <strong>{{ row.points }}</strong>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </article>

        <article class="panel">
          <div class="panel__header">
            <div>
              <span class="eyebrow">On the calendar</span>
              <h2>Next fixtures</h2>
            </div>
          </div>
          <div class="fixture-list">
            @for (match of upcoming(); track match.id) {
              <a class="fixture" [routerLink]="['/matches', match.id]">
                <time>{{
                  match.scheduledAt | date: 'EEE, d MMM · HH:mm'
                }}</time>
                <div>
                  <span>{{ match.homeTeamName }}</span
                  ><strong>vs</strong><span>{{ match.awayTeamName }}</span>
                </div>
                <small>{{ match.stadium }}</small>
              </a>
            } @empty {
              <p class="muted">No upcoming fixtures.</p>
            }
          </div>
        </article>

        <article class="panel">
          <div class="panel__header">
            <div>
              <span class="eyebrow">Final whistle</span>
              <h2>Latest results</h2>
            </div>
          </div>
          <div class="result-list">
            @for (match of recent(); track match.id) {
              <a class="result" [routerLink]="['/matches', match.id]">
                <span>{{ match.homeTeamName }}</span>
                <strong>{{ match.homeScore }} — {{ match.awayScore }}</strong>
                <span>{{ match.awayTeamName }}</span>
              </a>
            } @empty {
              <p class="muted">No completed matches.</p>
            }
          </div>
        </article>

        <article class="panel">
          <div class="panel__header">
            <div>
              <span class="eyebrow">Golden boot</span>
              <h2>Top scorers</h2>
            </div>
          </div>
          <ol class="scorer-list">
            @for (player of scorers(); track player.id; let index = $index) {
              <li>
                <span>{{ index + 1 }}</span
                ><a [routerLink]="['/players', player.id]"
                  >{{ player.firstName }} {{ player.lastName
                  }}<small>{{ player.teamName }}</small></a
                ><strong>{{ player.goals }}</strong>
              </li>
            } @empty {
              <p class="muted">No goals yet.</p>
            }
          </ol>
        </article>
      </section>
    }
  `,
})
export class DashboardComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly destroyRef = inject(DestroyRef);

  readonly loading = signal(true);
  readonly championship = signal<Championship | null>(null);
  readonly season = signal<Season | null>(null);
  readonly standings = signal<Standing[]>([]);
  readonly matches = signal<FootballMatch[]>([]);
  readonly players = signal<Player[]>([]);

  ngOnInit(): void {
    this.api
      .championships({ active: true })
      .pipe(
        switchMap((championships) => {
          const championship = championships.at(0) ?? null;
          this.championship.set(championship);
          if (!championship) return of({ seasons: [] as Season[] });
          return forkJoin({
            seasons: this.api.seasons({
              championshipId: championship.id,
              status: 'ACTIVE',
            }),
          });
        }),
        switchMap(({ seasons }) => {
          const season = seasons.at(0) ?? null;
          this.season.set(season);
          if (!season) {
            return of({
              matches: [] as FootballMatch[],
              standings: [] as Standing[],
              players: [] as Player[],
            });
          }
          return forkJoin({
            matches: this.api.matches({ seasonId: season.id }),
            standings: this.api.standings(season.id),
            players: this.api.players({ retired: false }),
          });
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: ({ matches = [], standings = [], players = [] }) => {
          this.matches.set(matches);
          this.standings.set(standings);
          this.players.set(players);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }

  upcoming(): FootballMatch[] {
    return this.matches()
      .filter(
        (match) => match.status === 'SCHEDULED' || match.status === 'LIVE',
      )
      .slice(0, 3);
  }

  recent(): FootballMatch[] {
    return this.matches()
      .filter((match) => match.status === 'FINISHED')
      .toReversed()
      .slice(0, 3);
  }

  scorers(): Player[] {
    return topScorers(this.players());
  }

  completedCount(): number {
    return this.matches().filter((match) => match.status === 'FINISHED').length;
  }

  signed(value: number): string {
    return value > 0 ? `+${value}` : String(value);
  }
}
