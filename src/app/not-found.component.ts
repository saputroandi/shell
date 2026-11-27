import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <h4>404 - Halaman tidak ditemukan</h4>
    <a routerLink="/home">Kembali ke Home</a>
  `,
})
export class NotFoundComponent {}
