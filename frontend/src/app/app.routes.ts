import { Routes } from '@angular/router';
import { PublicLayoutComponent } from './layout/public-layout.component';
import { AdminLayoutComponent } from './layout/admin-layout.component';

export const routes: Routes = [
  {
    path: '',
    component: PublicLayoutComponent,
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then(
            (module) => module.DashboardComponent,
          ),
      },
      {
        path: 'seasons/:seasonId',
        loadComponent: () =>
          import('./features/season/season.component').then(
            (module) => module.SeasonComponent,
          ),
      },
      {
        path: 'teams/:teamId',
        loadComponent: () =>
          import('./features/team/team.component').then(
            (module) => module.TeamComponent,
          ),
      },
      {
        path: 'players/:playerId',
        loadComponent: () =>
          import('./features/player/player.component').then(
            (module) => module.PlayerComponent,
          ),
      },
      {
        path: 'matches/:matchId',
        loadComponent: () =>
          import('./features/match/match.component').then(
            (module) => module.MatchComponent,
          ),
      },
    ],
  },
  {
    path: 'admin',
    component: AdminLayoutComponent,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'championships' },
      {
        path: ':resource',
        loadComponent: () =>
          import('./features/admin/admin-resource.component').then(
            (module) => module.AdminResourceComponent,
          ),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
