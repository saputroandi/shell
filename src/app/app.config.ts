import { ApplicationConfig, inject, provideAppInitializer } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { RemoteRegistryService } from './remote-registry.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    // Remote dimuat SEBELUM navigasi awal, supaya deep link seperti /orders/list langsung ter-resolve.
    provideAppInitializer(() => inject(RemoteRegistryService).init()),
  ],
};
