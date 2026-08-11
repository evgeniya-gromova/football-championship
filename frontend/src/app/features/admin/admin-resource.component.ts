import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import {
  FormControl,
  FormRecord,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { forkJoin } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ApiService } from '../../core/api.service';
import { ToastService } from '../../core/toast.service';
import {
  ApiError,
  FootballMatch,
  Player,
  Season,
  Team,
} from '../../shared/models';

type ResourceKey =
  | 'championships'
  | 'seasons'
  | 'teams'
  | 'players'
  | 'matches'
  | 'match-events';
type FieldType =
  | 'text'
  | 'textarea'
  | 'date'
  | 'datetime-local'
  | 'number'
  | 'checkbox'
  | 'select';
type OptionSource =
  | 'championships'
  | 'seasons'
  | 'teams'
  | 'seasonTeams'
  | 'players'
  | 'matchPlayers'
  | 'matches';

interface FieldSpec {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  min?: number;
  max?: number;
  options?: OptionSource;
  values?: string[];
  default?: unknown;
}

interface ResourceSpec {
  title: string;
  singular: string;
  columns: { key: string; label: string }[];
  fields: FieldSpec[];
}

const CONFIG: Record<ResourceKey, ResourceSpec> = {
  championships: {
    title: 'Championships',
    singular: 'championship',
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'country', label: 'Country' },
      { key: 'active', label: 'Active' },
    ],
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'country', label: 'Country', type: 'text', required: true },
      { key: 'description', label: 'Description', type: 'textarea' },
      {
        key: 'active',
        label: 'Active championship',
        type: 'checkbox',
        default: false,
      },
    ],
  },
  seasons: {
    title: 'Seasons',
    singular: 'season',
    columns: [
      { key: 'name', label: 'Season' },
      { key: 'championshipName', label: 'Championship' },
      { key: 'status', label: 'Status' },
      { key: 'startDate', label: 'Starts' },
    ],
    fields: [
      {
        key: 'championshipId',
        label: 'Championship',
        type: 'select',
        options: 'championships',
        required: true,
      },
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'startDate', label: 'Start date', type: 'date', required: true },
      { key: 'endDate', label: 'End date', type: 'date', required: true },
      {
        key: 'status',
        label: 'Status',
        type: 'select',
        values: ['PLANNED', 'ACTIVE', 'FINISHED'],
        required: true,
        default: 'PLANNED',
      },
    ],
  },
  teams: {
    title: 'Teams',
    singular: 'team',
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'shortName', label: 'Code' },
      { key: 'city', label: 'City' },
      { key: 'foundedYear', label: 'Founded' },
    ],
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'shortName', label: 'Short name', type: 'text', required: true },
      { key: 'city', label: 'City', type: 'text', required: true },
      { key: 'country', label: 'Country', type: 'text', required: true },
      {
        key: 'foundedYear',
        label: 'Founded year',
        type: 'number',
        required: true,
        min: 1850,
        max: 2100,
        default: 2000,
      },
      { key: 'logoUrl', label: 'Logo URL', type: 'text' },
    ],
  },
  players: {
    title: 'Players',
    singular: 'player',
    columns: [
      { key: 'lastName', label: 'Last name' },
      { key: 'firstName', label: 'First name' },
      { key: 'teamName', label: 'Team' },
      { key: 'position', label: 'Position' },
      { key: 'retired', label: 'Retired' },
    ],
    fields: [
      { key: 'firstName', label: 'First name', type: 'text', required: true },
      { key: 'lastName', label: 'Last name', type: 'text', required: true },
      {
        key: 'dateOfBirth',
        label: 'Date of birth',
        type: 'date',
        required: true,
      },
      {
        key: 'position',
        label: 'Position',
        type: 'select',
        values: ['GOALKEEPER', 'DEFENDER', 'MIDFIELDER', 'FORWARD'],
        required: true,
        default: 'MIDFIELDER',
      },
      {
        key: 'jerseyNumber',
        label: 'Jersey number',
        type: 'number',
        required: true,
        min: 1,
        max: 99,
        default: 10,
      },
      {
        key: 'teamId',
        label: 'Team',
        type: 'select',
        options: 'teams',
        required: true,
      },
      { key: 'retired', label: 'Retired', type: 'checkbox', default: false },
    ],
  },
  matches: {
    title: 'Matches',
    singular: 'match',
    columns: [
      { key: 'scheduledAt', label: 'Kick-off' },
      { key: 'homeTeamName', label: 'Home' },
      { key: 'score', label: 'Score' },
      { key: 'awayTeamName', label: 'Away' },
      { key: 'status', label: 'Status' },
    ],
    fields: [
      {
        key: 'seasonId',
        label: 'Season',
        type: 'select',
        options: 'seasons',
        required: true,
      },
      {
        key: 'homeTeamId',
        label: 'Home team',
        type: 'select',
        options: 'seasonTeams',
        required: true,
      },
      {
        key: 'awayTeamId',
        label: 'Away team',
        type: 'select',
        options: 'seasonTeams',
        required: true,
      },
      {
        key: 'scheduledAt',
        label: 'Kick-off',
        type: 'datetime-local',
        required: true,
      },
      { key: 'stadium', label: 'Stadium', type: 'text' },
      {
        key: 'status',
        label: 'Status',
        type: 'select',
        values: ['SCHEDULED', 'LIVE', 'FINISHED', 'POSTPONED', 'CANCELLED'],
        required: true,
        default: 'SCHEDULED',
      },
    ],
  },
  'match-events': {
    title: 'Match events',
    singular: 'event',
    columns: [
      { key: 'minute', label: 'Minute' },
      { key: 'type', label: 'Type' },
      { key: 'playerName', label: 'Player' },
      { key: 'teamName', label: 'Team' },
      { key: 'description', label: 'Description' },
    ],
    fields: [
      {
        key: 'matchId',
        label: 'Match',
        type: 'select',
        options: 'matches',
        required: true,
      },
      {
        key: 'playerId',
        label: 'Player',
        type: 'select',
        options: 'matchPlayers',
        required: true,
      },
      {
        key: 'minute',
        label: 'Minute',
        type: 'number',
        required: true,
        min: 0,
        max: 130,
        default: 1,
      },
      {
        key: 'type',
        label: 'Event type',
        type: 'select',
        values: ['GOAL', 'YELLOW_CARD', 'RED_CARD'],
        required: true,
        default: 'GOAL',
      },
      { key: 'description', label: 'Description', type: 'textarea' },
    ],
  },
};

@Component({
  selector: 'app-admin-resource',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="admin-page-heading">
      <div>
        <span class="eyebrow">Data management</span>
        <h1>{{ spec().title }}</h1>
        <p>
          {{ rows().length }} records · changes are written directly to
          PostgreSQL
        </p>
      </div>
      <button
        mat-flat-button
        color="primary"
        (click)="openCreate()"
        [disabled]="resource() === 'match-events' && !eventMatchId()"
      >
        Add {{ spec().singular }}
      </button>
    </section>

    @if (resource() === 'match-events') {
      <section class="resource-filter">
        <mat-form-field appearance="outline"
          ><mat-label>Match</mat-label
          ><mat-select
            [value]="eventMatchId()"
            (selectionChange)="selectEventMatch($event.value)"
          >
            @for (match of matches(); track match.id) {
              <mat-option [value]="match.id">{{
                matchLabel(match)
              }}</mat-option>
            }
          </mat-select></mat-form-field
        >
        <small
          >Select a match to manage its timeline. Goals update the score
          automatically.</small
        >
      </section>
    }

    <article class="admin-table-card">
      <div class="table-toolbar">
        <input
          type="search"
          placeholder="Search records…"
          [value]="search()"
          (input)="setSearch($event)"
        />
        <span>Page {{ page() + 1 }} / {{ pageCount() }}</span>
      </div>
      @if (loading()) {
        <div class="loading-panel">
          <span class="spinner"></span> Loading records…
        </div>
      } @else {
        <div class="table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                @for (column of spec().columns; track column.key) {
                  <th>{{ column.label }}</th>
                }
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (row of pagedRows(); track row['id']) {
                <tr>
                  @for (column of spec().columns; track column.key) {
                    <td>{{ display(row, column.key) }}</td>
                  }
                  <td class="row-actions">
                    @if (publicLink(row); as link) {
                      <a [routerLink]="link">View</a>
                    }
                    <button type="button" (click)="openEdit(row)">Edit</button>
                    <button
                      class="danger-link"
                      type="button"
                      (click)="remove(row)"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td
                    [attr.colspan]="spec().columns.length + 1"
                    class="empty-cell"
                  >
                    No records found.
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <div class="pagination">
          <button (click)="previousPage()" [disabled]="page() === 0">
            ← Previous</button
          ><button (click)="nextPage()" [disabled]="page() + 1 >= pageCount()">
            Next →
          </button>
        </div>
      }
    </article>

    @if (editorOpen()) {
      <div class="modal-backdrop" (click)="closeEditor()">
        <section class="editor" (click)="$event.stopPropagation()">
          <header>
            <div>
              <span class="eyebrow">{{
                editingId() ? 'Edit record' : 'New record'
              }}</span>
              <h2>{{ spec().singular }}</h2>
            </div>
            <button type="button" class="close-button" (click)="closeEditor()">
              ×
            </button>
          </header>
          <form [formGroup]="form" (ngSubmit)="save()">
            <div class="form-grid">
              @for (field of spec().fields; track field.key) {
                @if (field.type === 'checkbox') {
                  <mat-checkbox [formControlName]="field.key">{{
                    field.label
                  }}</mat-checkbox>
                } @else {
                  <mat-form-field
                    appearance="outline"
                    [class.full-width]="field.type === 'textarea'"
                  >
                    <mat-label>{{ field.label }}</mat-label>
                    @if (field.type === 'select') {
                      <mat-select
                        [formControlName]="field.key"
                        (selectionChange)="relationChanged(field.key)"
                      >
                        @for (value of field.values ?? []; track value) {
                          <mat-option [value]="value">{{
                            humanize(value)
                          }}</mat-option>
                        }
                        @for (option of options(field); track option.id) {
                          <mat-option [value]="option.id">{{
                            option.label
                          }}</mat-option>
                        }
                      </mat-select>
                    } @else if (field.type === 'textarea') {
                      <textarea
                        matInput
                        rows="3"
                        [formControlName]="field.key"
                      ></textarea>
                    } @else {
                      <input
                        matInput
                        [type]="field.type"
                        [min]="field.min ?? null"
                        [max]="field.max ?? null"
                        [formControlName]="field.key"
                      />
                    }
                    @if (fieldError(field.key)) {
                      <mat-error>{{ fieldError(field.key) }}</mat-error>
                    }
                  </mat-form-field>
                }
              }
            </div>
            @if (editorError()) {
              <p class="form-error">{{ editorError() }}</p>
            }

            @if (resource() === 'seasons' && editingId()) {
              <div class="season-teams-editor">
                <h3>Season teams</h3>
                <div class="chip-list">
                  @for (team of selectedSeasonTeams(); track team.id) {
                    <span
                      >{{ team.name }}
                      <button
                        type="button"
                        (click)="removeTeamFromSeason(team.id)"
                      >
                        ×
                      </button></span
                    >
                  }
                </div>
                <div class="inline-add">
                  <mat-form-field appearance="outline"
                    ><mat-label>Add team</mat-label
                    ><mat-select
                      [value]="seasonTeamChoice()"
                      (selectionChange)="seasonTeamChoice.set($event.value)"
                    >
                      @for (team of availableSeasonTeams(); track team.id) {
                        <mat-option [value]="team.id">{{
                          team.name
                        }}</mat-option>
                      }
                    </mat-select></mat-form-field
                  ><button
                    mat-stroked-button
                    type="button"
                    (click)="addTeamToSeason()"
                    [disabled]="!seasonTeamChoice()"
                  >
                    Add
                  </button>
                </div>
              </div>
            }

            <footer>
              <button mat-button type="button" (click)="closeEditor()">
                Cancel</button
              ><button
                mat-flat-button
                color="primary"
                type="submit"
                [disabled]="form.invalid || saving()"
              >
                {{ saving() ? 'Saving…' : 'Save' }}
              </button>
            </footer>
          </form>
        </section>
      </div>
    }
  `,
})
export class AdminResourceComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  readonly resource = signal<ResourceKey>('championships');
  readonly spec = signal<ResourceSpec>(CONFIG.championships);
  readonly rows = signal<Record<string, unknown>[]>([]);
  readonly loading = signal(true);
  readonly search = signal('');
  readonly page = signal(0);
  readonly pageSize = 8;
  readonly editorOpen = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly saving = signal(false);
  readonly editorError = signal('');
  readonly backendFieldErrors = signal<Record<string, string>>({});
  readonly championships = signal<{ id: number; name: string }[]>([]);
  readonly seasons = signal<Season[]>([]);
  readonly teams = signal<Team[]>([]);
  readonly seasonTeams = signal<Team[]>([]);
  readonly players = signal<Player[]>([]);
  readonly matchPlayers = signal<Player[]>([]);
  readonly matches = signal<FootballMatch[]>([]);
  readonly eventMatchId = signal<number | null>(null);
  readonly selectedSeasonTeams = signal<Team[]>([]);
  readonly seasonTeamChoice = signal<number | null>(null);
  form = new FormRecord<FormControl<unknown>>({});

  ngOnInit(): void {
    this.route.paramMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        const candidate = params.get('resource') as ResourceKey;
        const resource = Object.hasOwn(CONFIG, candidate)
          ? candidate
          : 'championships';
        this.resource.set(resource);
        this.spec.set(CONFIG[resource]);
        this.page.set(0);
        this.search.set('');
        this.closeEditor();
        this.loadReferencesAndRows();
      });
  }

  pagedRows(): Record<string, unknown>[] {
    const needle = this.search().trim().toLowerCase();
    const filtered = this.rows().filter(
      (row) =>
        !needle ||
        Object.values(row).some((value) =>
          String(value ?? '')
            .toLowerCase()
            .includes(needle),
        ),
    );
    return filtered.slice(
      this.page() * this.pageSize,
      (this.page() + 1) * this.pageSize,
    );
  }

  pageCount(): number {
    const needle = this.search().trim().toLowerCase();
    const count = this.rows().filter(
      (row) =>
        !needle ||
        Object.values(row).some((value) =>
          String(value ?? '')
            .toLowerCase()
            .includes(needle),
        ),
    ).length;
    return Math.max(1, Math.ceil(count / this.pageSize));
  }

  setSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
    this.page.set(0);
  }
  previousPage(): void {
    this.page.update((page) => Math.max(0, page - 1));
  }
  nextPage(): void {
    this.page.update((page) => Math.min(this.pageCount() - 1, page + 1));
  }

  openCreate(): void {
    this.editingId.set(null);
    this.form = this.buildForm();
    this.applyReferenceDefaults();
    this.backendFieldErrors.set({});
    this.editorError.set('');
    this.editorOpen.set(true);
  }

  openEdit(row: Record<string, unknown>): void {
    this.editingId.set(Number(row['id']));
    this.form = this.buildForm();
    const value = { ...row };
    if (typeof value['scheduledAt'] === 'string')
      value['scheduledAt'] = value['scheduledAt'].slice(0, 16);
    this.form.patchValue(value);
    this.backendFieldErrors.set({});
    this.editorError.set('');
    this.editorOpen.set(true);
    if (this.resource() === 'matches')
      this.loadSeasonTeams(Number(value['seasonId']));
    if (this.resource() === 'match-events') {
      this.eventMatchId.set(Number(value['matchId']));
      this.loadMatchPlayers(Number(value['matchId']));
    }
    if (this.resource() === 'seasons')
      this.loadSelectedSeasonTeams(Number(row['id']));
  }

  closeEditor(): void {
    this.editorOpen.set(false);
    this.editingId.set(null);
    this.editorError.set('');
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const payload = this.payload();
    const operation = this.editingId()
      ? this.api.updateResource(this.resource(), this.editingId()!, payload)
      : this.api.createResource(this.resource(), payload);
    this.saving.set(true);
    this.backendFieldErrors.set({});
    this.editorError.set('');
    operation.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.saving.set(false);
        this.closeEditor();
        this.toast.show(`${this.spec().singular} saved`);
        this.loadRows();
      },
      error: (error: HttpErrorResponse) => {
        this.saving.set(false);
        const apiError = error.error as ApiError;
        this.editorError.set(apiError?.message ?? 'Unable to save');
        this.backendFieldErrors.set(apiError?.fieldErrors ?? {});
      },
    });
  }

  remove(row: Record<string, unknown>): void {
    if (
      !window.confirm(
        `Delete this ${this.spec().singular}? This action cannot be undone.`,
      )
    )
      return;
    this.api
      .deleteResource(this.resource(), Number(row['id']))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.toast.show(`${this.spec().singular} deleted`);
          this.loadRows();
        },
      });
  }

  relationChanged(key: string): void {
    if (key === 'seasonId')
      this.loadSeasonTeams(Number(this.form.controls['seasonId']?.value));
    if (key === 'matchId') {
      const matchId = Number(this.form.controls['matchId']?.value);
      this.eventMatchId.set(matchId);
      this.loadMatchPlayers(matchId);
    }
  }

  selectEventMatch(matchId: number): void {
    this.eventMatchId.set(matchId);
    this.loadMatchPlayers(matchId);
    this.loadRows();
  }

  options(field: FieldSpec): { id: number; label: string }[] {
    switch (field.options) {
      case 'championships':
        return this.championships().map((item) => ({
          id: item.id,
          label: item.name,
        }));
      case 'seasons':
        return this.seasons().map((item) => ({
          id: item.id,
          label: `${item.championshipName} · ${item.name}`,
        }));
      case 'teams':
        return this.teams().map((item) => ({ id: item.id, label: item.name }));
      case 'seasonTeams':
        return this.seasonTeams().map((item) => ({
          id: item.id,
          label: item.name,
        }));
      case 'players':
        return this.players().map((item) => ({
          id: item.id,
          label: `${item.firstName} ${item.lastName}`,
        }));
      case 'matchPlayers':
        return this.matchPlayers().map((item) => ({
          id: item.id,
          label: `${item.firstName} ${item.lastName} · ${item.teamName}`,
        }));
      case 'matches':
        return this.matches().map((item) => ({
          id: item.id,
          label: this.matchLabel(item),
        }));
      default:
        return [];
    }
  }

  display(row: Record<string, unknown>, key: string): string {
    if (key === 'score') return `${row['homeScore']} : ${row['awayScore']}`;
    const value = row[key];
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (key === 'scheduledAt' && typeof value === 'string')
      return new Intl.DateTimeFormat('en', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(value));
    return value === null || value === undefined || value === ''
      ? '—'
      : String(value).replaceAll('_', ' ');
  }

  humanize(value: string): string {
    return value
      .replaceAll('_', ' ')
      .toLowerCase()
      .replace(/^./, (first) => first.toUpperCase());
  }
  fieldError(key: string): string {
    return this.backendFieldErrors()[key] ?? '';
  }
  matchLabel(match: FootballMatch): string {
    return `${match.homeTeamName} — ${match.awayTeamName} · ${new Date(match.scheduledAt).toLocaleDateString()}`;
  }

  publicLink(row: Record<string, unknown>): string[] | null {
    const id = String(row['id']);
    switch (this.resource()) {
      case 'seasons':
        return ['/seasons', id];
      case 'teams':
        return ['/teams', id];
      case 'players':
        return ['/players', id];
      case 'matches':
        return ['/matches', id];
      default:
        return null;
    }
  }

  availableSeasonTeams(): Team[] {
    return this.teams().filter(
      (team) =>
        !this.selectedSeasonTeams().some((selected) => selected.id === team.id),
    );
  }

  addTeamToSeason(): void {
    const seasonId = this.editingId();
    const teamId = this.seasonTeamChoice();
    if (!seasonId || !teamId) return;
    this.api
      .addSeasonTeam(seasonId, teamId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((team) => {
        this.selectedSeasonTeams.update((teams) => [...teams, team]);
        this.seasonTeamChoice.set(null);
        this.toast.show('Team added to season');
      });
  }

  removeTeamFromSeason(teamId: number): void {
    const seasonId = this.editingId();
    if (!seasonId) return;
    this.api
      .removeSeasonTeam(seasonId, teamId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.selectedSeasonTeams.update((teams) =>
          teams.filter((team) => team.id !== teamId),
        );
        this.toast.show('Team removed from season');
      });
  }

  private loadReferencesAndRows(): void {
    this.loading.set(true);
    forkJoin({
      championships: this.api.championships(),
      seasons: this.api.seasons(),
      teams: this.api.teams(),
      players: this.api.players({ retired: false }),
      matches: this.api.matches(),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ championships, seasons, teams, players, matches }) => {
          this.championships.set(championships);
          this.seasons.set(seasons);
          this.teams.set(teams);
          this.players.set(players);
          this.matches.set(matches);
          if (
            this.resource() === 'match-events' &&
            !this.eventMatchId() &&
            matches.length
          ) {
            this.eventMatchId.set(matches[0].id);
            this.loadMatchPlayers(matches[0].id);
          }
          this.loadRows();
        },
        error: () => this.loading.set(false),
      });
  }

  private loadRows(): void {
    this.loading.set(true);
    this.api
      .listResource(this.resource(), this.eventMatchId() ?? undefined)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (items) => {
          this.rows.set(
            items.map((item) => item as unknown as Record<string, unknown>),
          );
          this.loading.set(false);
          if (this.page() >= this.pageCount())
            this.page.set(this.pageCount() - 1);
        },
        error: () => this.loading.set(false),
      });
  }

  private buildForm(): FormRecord<FormControl<unknown>> {
    const form = new FormRecord<FormControl<unknown>>({});
    for (const field of this.spec().fields) {
      const validators = [];
      if (field.required) validators.push(Validators.required);
      if (field.min !== undefined) validators.push(Validators.min(field.min));
      if (field.max !== undefined) validators.push(Validators.max(field.max));
      form.addControl(
        field.key,
        new FormControl<unknown>(
          field.default ?? (field.type === 'checkbox' ? false : ''),
          { nonNullable: true, validators },
        ),
      );
    }
    return form;
  }

  private applyReferenceDefaults(): void {
    const patch: Record<string, unknown> = {};
    if (this.form.controls['championshipId'] && this.championships().length)
      patch['championshipId'] = this.championships()[0].id;
    if (this.form.controls['teamId'] && this.teams().length)
      patch['teamId'] = this.teams()[0].id;
    if (this.form.controls['seasonId'] && this.seasons().length) {
      patch['seasonId'] = this.seasons()[0].id;
      this.loadSeasonTeams(this.seasons()[0].id);
    }
    if (this.form.controls['matchId'] && this.eventMatchId()) {
      patch['matchId'] = this.eventMatchId();
      this.loadMatchPlayers(this.eventMatchId()!);
    }
    this.form.patchValue(patch);
  }

  private payload(): Record<string, unknown> {
    const result = { ...this.form.getRawValue() };
    for (const field of this.spec().fields) {
      if (field.type === 'number' || field.options)
        result[field.key] = Number(result[field.key]);
    }
    if (typeof result['scheduledAt'] === 'string')
      result['scheduledAt'] = new Date(result['scheduledAt']).toISOString();
    return result;
  }

  private loadSeasonTeams(seasonId: number): void {
    if (!seasonId) {
      this.seasonTeams.set([]);
      return;
    }
    this.api
      .seasonTeams(seasonId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((teams) => this.seasonTeams.set(teams));
  }

  private loadMatchPlayers(matchId: number): void {
    const match = this.matches().find((candidate) => candidate.id === matchId);
    if (!match) {
      this.matchPlayers.set([]);
      return;
    }
    this.matchPlayers.set(
      this.players().filter(
        (player) =>
          player.teamId === match.homeTeamId ||
          player.teamId === match.awayTeamId,
      ),
    );
  }

  private loadSelectedSeasonTeams(seasonId: number): void {
    this.api
      .seasonTeams(seasonId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((teams) => this.selectedSeasonTeams.set(teams));
  }
}
