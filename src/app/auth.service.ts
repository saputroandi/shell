import { Injectable, signal } from '@angular/core';

export interface AppUser {
  id: string;
  name: string;
}

const STORAGE_KEY = 'poc-mfe-user';

/** Fake login milik shell: user disimpan di localStorage. */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _user = signal<AppUser | null>(null);
  readonly user = this._user.asReadonly();

  ensureLoggedIn(): void {
    if (this._user()) return;
    const user = this.read() ?? { id: '1', name: 'Demo User' };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } catch {
      /* storage tidak tersedia -> abaikan */
    }
    this._user.set(user);
  }

  private read(): AppUser | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as AppUser) : null;
    } catch {
      return null;
    }
  }
}
