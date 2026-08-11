import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-public-layout',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="site-header">
      <a class="brand" routerLink="/">
        <span class="brand__mark">P</span>
        <span
          ><strong>Pitchboard</strong><small>Championship control</small></span
        >
      </a>
      <nav>
        <a
          routerLink="/"
          routerLinkActive="active"
          [routerLinkActiveOptions]="{ exact: true }"
          >Overview</a
        >
        <a routerLink="/admin">Admin console</a>
      </nav>
    </header>
    <main class="page-shell"><router-outlet /></main>
    <footer>Pitchboard · Spring Boot + Angular</footer>
  `,
})
export class PublicLayoutComponent {}
