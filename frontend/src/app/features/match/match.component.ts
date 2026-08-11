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
import { FootballMatch, MatchEvent } from '../../shared/models';

@Component({
  selector: 'app-match',
  imports: [DatePipe, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `@if (match(); as game) {
      <a class="breadcrumb" [routerLink]="['/seasons', game.seasonId]"
        >{{ game.seasonName }} / Matches</a
      >
      <section class="scoreboard">
        <span
          class="status-badge status-badge--{{ game.status.toLowerCase() }}"
          >{{ game.status }}</span
        >
        <time>{{ game.scheduledAt | date: 'EEEE, d MMMM y · HH:mm' }}</time>
        <div class="scoreboard__teams">
          <a [routerLink]="['/teams', game.homeTeamId]">{{
            game.homeTeamName
          }}</a
          ><strong>
            @if (game.status === 'SCHEDULED') {
              vs
            } @else {
              {{ game.homeScore }}<span>:</span>{{ game.awayScore }}
            }</strong
          ><a [routerLink]="['/teams', game.awayTeamId]">{{
            game.awayTeamName
          }}</a>
        </div>
        <small>{{ game.stadium || 'Stadium TBA' }}</small>
      </section>
      <article class="panel event-panel">
        <div class="panel__header">
          <div>
            <span class="eyebrow">Match centre</span>
            <h2>Timeline</h2>
          </div>
        </div>
        <div class="timeline">
          @for (event of events(); track event.id) {
            <div class="timeline__event">
              <strong>{{ event.minute }}′</strong
              ><span
                class="event-icon event-icon--{{ event.type.toLowerCase() }}"
                >{{ event.type === 'GOAL' ? '⚽' : '●' }}</span
              >
              <div>
                <a [routerLink]="['/players', event.playerId]">{{
                  event.playerName
                }}</a
                ><small
                  >{{ event.teamName }} · {{ label(event.type) }}
                  @if (event.description) {
                    — {{ event.description }}
                  }
                </small>
              </div>
            </div>
          } @empty {
            <p class="muted">No match events recorded.</p>
          }
        </div>
      </article>
    } @else {
      <div class="loading-panel">
        <span class="spinner"></span> Loading match…
      </div>
    }`,
})
export class MatchComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  readonly match = signal<FootballMatch | null>(null);
  readonly events = signal<MatchEvent[]>([]);
  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('matchId'));
    forkJoin({ match: this.api.match(id), events: this.api.events(id) })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ match, events }) => {
        this.match.set(match);
        this.events.set(events);
      });
  }
  label(type: MatchEvent['type']): string {
    return type.replaceAll('_', ' ').toLowerCase();
  }
}
