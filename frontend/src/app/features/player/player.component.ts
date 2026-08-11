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
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ApiService } from '../../core/api.service';
import { Player } from '../../shared/models';

@Component({
  selector: 'app-player',
  imports: [DatePipe, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `@if (player(); as athlete) {
      <section class="player-hero">
        <span class="shirt shirt--large">{{ athlete.jerseyNumber }}</span>
        <div>
          <a class="breadcrumb" [routerLink]="['/teams', athlete.teamId]"
            >{{ athlete.teamName }} / Squad</a
          ><span class="eyebrow">{{ athlete.position }}</span>
          <h1>{{ athlete.firstName }} {{ athlete.lastName }}</h1>
          <p>
            Born {{ athlete.dateOfBirth | date: 'longDate' }}
            @if (athlete.retired) {
              · Retired
            }
          </p>
        </div>
      </section>
      <section class="stat-grid">
        <article>
          <strong>{{ athlete.matches }}</strong
          ><span>Matches with events</span>
        </article>
        <article>
          <strong>{{ athlete.goals }}</strong
          ><span>Goals</span>
        </article>
        <article>
          <strong>{{ athlete.yellowCards }}</strong
          ><span>Yellow cards</span>
        </article>
        <article>
          <strong>{{ athlete.redCards }}</strong
          ><span>Red cards</span>
        </article>
      </section>
    } @else {
      <div class="loading-panel">
        <span class="spinner"></span> Loading player…
      </div>
    }`,
})
export class PlayerComponent implements OnInit {
  readonly player = signal<Player | null>(null);
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.api
      .player(Number(this.route.snapshot.paramMap.get('playerId')))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((player) => this.player.set(player));
  }
}
