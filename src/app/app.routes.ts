import { Routes } from '@angular/router';
import { LayoutComponent } from './layout/layout.component';
import { HomeComponent } from './home/home.component';
import { authGuard } from './auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      // Route remote disisipkan saat runtime oleh RemoteRegistryService (di depan wildcard).
      { path: 'home', component: HomeComponent },
      {
        path: '**',
        loadComponent: () => import('./not-found.component').then((m) => m.NotFoundComponent),
      },
    ],
  },
];
