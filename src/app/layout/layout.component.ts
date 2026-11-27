import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { AuthService } from '../auth.service';
import { RemoteRegistryService } from '../remote-registry.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="d-flex flex-column vh-100 bg-body text-body" [attr.data-bs-theme]="theme()">
      <!-- Navbar: navigasi antar sub project -->
      <nav class="navbar navbar-expand bg-dark px-3" data-bs-theme="dark">
        <a class="navbar-brand" routerLink="/home">POC MFE</a>
        <ul class="navbar-nav me-auto">
          <li class="nav-item">
            <a class="nav-link" routerLink="/home" routerLinkActive="active">Home</a>
          </li>
          @for (g of registry.menu(); track g.remote) {
            <li class="nav-item">
              @if (g.available) {
                <a class="nav-link" [routerLink]="'/' + g.prefix" routerLinkActive="active">
                  {{ g.title }}
                </a>
              } @else {
                <span class="nav-link disabled">
                  {{ g.title }} <span class="badge text-bg-warning">unavailable</span>
                </span>
              }
            </li>
          }
        </ul>
        <span class="navbar-text me-3">Hi, {{ auth.user()?.name ?? 'guest' }}</span>
        <button class="btn btn-sm btn-outline-light" (click)="toggleTheme()">
          Theme: {{ theme() }}
        </button>
      </nav>

      <div class="d-flex flex-grow-1 overflow-hidden">
        <!-- Sidebar: hanya sub menu dari sub project yang sedang aktif -->
        @if (activeGroup(); as g) {
          <aside class="border-end bg-body-tertiary p-3" style="width: 240px">
            <div class="text-uppercase small text-secondary mb-2">{{ g.title }}</div>
            @for (item of g.items; track item.link) {
              <a class="nav-link px-0" [routerLink]="item.link" routerLinkActive="fw-bold">
                {{ item.label }}
              </a>
            }
          </aside>
        }
        <main class="flex-grow-1 p-3 overflow-auto"><router-outlet /></main>
      </div>
    </div>
  `,
})
export class LayoutComponent {
  protected readonly auth = inject(AuthService);
  protected readonly registry = inject(RemoteRegistryService);
  private readonly router = inject(Router);

  protected readonly theme = signal<'light' | 'dark'>('light');

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  /** Group remote yang prefix-nya sama dengan segmen pertama URL (null di Home / 404). */
  protected readonly activeGroup = computed(() => {
    const first = this.url().split(/[?#]/)[0].split('/').filter(Boolean)[0];
    return this.registry.menu().find((g) => g.available && g.prefix === first) ?? null;
  });

  protected toggleTheme(): void {
    this.theme.update((t) => (t === 'light' ? 'dark' : 'light'));
  }
}
