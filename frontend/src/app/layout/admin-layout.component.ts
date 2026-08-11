import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-admin-layout',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="admin-shell">
      <aside class="admin-sidebar">
        <a class="brand brand--admin" routerLink="/">
          <span class="brand__mark">P</span>
          <span><strong>Pitchboard</strong><small>Admin console</small></span>
        </a>
        <nav>
          <a routerLink="championships" routerLinkActive="active"
            >Championships</a
          >
          <a routerLink="seasons" routerLinkActive="active">Seasons</a>
          <a routerLink="teams" routerLinkActive="active">Teams</a>
          <a routerLink="players" routerLinkActive="active">Players</a>
          <a routerLink="matches" routerLinkActive="active">Matches</a>
          <a routerLink="match-events" routerLinkActive="active"
            >Match events</a
          >
        </nav>
        <a class="back-link" routerLink="/">← Public site</a>
      </aside>
      <section class="admin-content">
        <header class="admin-topbar">
          <span>Open administration</span>
          <span class="status-dot">API connected</span>
        </header>
        <main><router-outlet /></main>
      </section>
    </div>
  `,
})
export class AdminLayoutComponent {}
