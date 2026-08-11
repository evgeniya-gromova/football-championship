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
import { FootballMatch, Player, Team } from '../../shared/models';

@Component({
  selector: 'app-team',
  imports: [DatePipe, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (team(); as club) {
      <section class="team-hero">
        <span class="crest crest--large">{{ club.shortName.slice(0, 1) }}</span>
        <div>
          <a class="breadcrumb" routerLink="/">Championship / Clubs</a>
          <h1>{{ club.name }}</h1>
          <p>
            {{ club.city }}, {{ club.country }} · Founded {{ club.foundedYear }}
          </p>
        </div>
      </section>
      <div class="detail-grid">
        <article class="panel panel--wide">
          <div class="panel__header">
            <div>
              <span class="eyebrow">First team</span>
              <h2>Current squad</h2>
            </div>
            <span>{{ players().length }} players</span>
          </div>
          <div class="squad-grid">
            @for (player of players(); track player.id) {
              <a class="player-card" [routerLink]="['/players', player.id]"
                ><span class="shirt">{{ player.jerseyNumber }}</span>
                <div>
                  <strong>{{ player.firstName }} {{ player.lastName }}</strong
                  ><small>{{ player.position }}</small>
                </div></a
              >
            }
          </div>
        </article>
        <aside class="panel">
          <span class="eyebrow">Form guide</span>
          <h2>Fixtures</h2>
          <div class="compact-matches">
            @for (match of matches().slice(0, 6); track match.id) {
              <a [routerLink]="['/matches', match.id]"
                ><time>{{ match.scheduledAt | date: 'd MMM' }}</time
                ><span>{{ opponent(match, club.id) }}</span
                ><strong>
                  @if (match.status === 'FINISHED') {
                    {{ match.homeScore }}:{{ match.awayScore }}
                  } @else {
                    —
                  }
                </strong></a
              >
            }
          </div>
        </aside>
      </div>
    } @else {
      <div class="loading-panel">
        <span class="spinner"></span> Loading club…
      </div>
    }
  `,
})
export class TeamComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  readonly team = signal<Team | null>(null);
  readonly players = signal<Player[]>([]);
  readonly matches = signal<FootballMatch[]>([]);
  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('teamId'));
    forkJoin({
      team: this.api.team(id),
      players: this.api.teamPlayers(id),
      matches: this.api.matches({ teamId: id }),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ team, players, matches }) => {
        this.team.set(team);
        this.players.set(players);
        this.matches.set(
          matches.toSorted((a, b) =>
            b.scheduledAt.localeCompare(a.scheduledAt),
          ),
        );
      });
  }
  opponent(match: FootballMatch, teamId: number): string {
    return match.homeTeamId === teamId
      ? match.awayTeamName
      : match.homeTeamName;
  }
}
