import { Injectable, inject, signal } from '@angular/core';
import { Route, Router, Routes } from '@angular/router';
import { loadRemoteModule } from '@angular-architects/native-federation';

export interface MenuItem {
  label: string;
  link: string;
  icon?: string;
}

export interface MenuGroup {
  /** Nama federation (key di manifest). */
  remote: string;
  /** Prefix URL milik remote, mis. 'report' -> /report/summary. */
  prefix: string;
  /** Teks di navbar. */
  title: string;
  available: boolean;
  items: MenuItem[];
}

/** Kontrak yang harus di-export remote lewat './Routes'. */
interface RemoteRoutesModule {
  REMOTE_ROUTES: Routes;
  REMOTE_META?: { prefix: string; title: string };
}

@Injectable({ providedIn: 'root' })
export class RemoteRegistryService {
  private readonly router = inject(Router);
  readonly menu = signal<MenuGroup[]>([]);

  async init(): Promise<void> {
    // Manifest dibaca lewat fetch (relatif terhadap <base href>) untuk mendapat daftar nama remote.
    const manifest = await this.readManifest();
    const names = Object.keys(manifest);

    // allSettled: remote yang down tidak boleh menjatuhkan shell.
    const results = await Promise.allSettled(
      names.map((name) =>
        loadRemoteModule<RemoteRoutesModule>({ remoteName: name, exposedModule: './Routes' }),
      ),
    );

    const remoteRoutes: Route[] = [];
    const groups: MenuGroup[] = [];

    results.forEach((res, i) => {
      const name = names[i];
      if (res.status === 'fulfilled') {
        // Prefix ditentukan oleh remote sendiri (fallback: nama federation).
        const prefix = res.value.REMOTE_META?.prefix ?? name;
        const title = res.value.REMOTE_META?.title ?? name;
        remoteRoutes.push({ path: prefix, children: res.value.REMOTE_ROUTES });
        groups.push({
          remote: name,
          prefix,
          title,
          available: true,
          items: res.value.REMOTE_ROUTES.flatMap((r) => {
            const label = r.data?.['label'];
            if (typeof label !== 'string') return [];
            const icon = r.data?.['icon'];
            return [
              {
                label,
                icon: typeof icon === 'string' ? icon : undefined,
                link: `/${prefix}/${r.path ?? ''}`,
              },
            ];
          }),
        });
      } else {
        console.warn(`Remote "${name}" tidak tersedia`, res.reason);
        groups.push({ remote: name, prefix: name, title: name, available: false, items: [] });
      }
    });

    this.menu.set(groups);

    // Sisipkan route remote ke dalam layout, di depan wildcard '**'.
    const config = this.router.config.map((r) =>
      r.path === '' && r.children ? { ...r, children: [...remoteRoutes, ...r.children] } : r,
    );
    this.router.resetConfig(config);
  }

  private async readManifest(): Promise<Record<string, string>> {
    try {
      const res = await fetch('federation.manifest.json');
      return res.ok ? ((await res.json()) as Record<string, string>) : {};
    } catch {
      return {};
    }
  }
}
