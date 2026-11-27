import { initFederation } from '@angular-architects/native-federation';

// Manifest dibaca saat runtime -> URL remote bisa diganti tanpa rebuild shell.
initFederation('federation.manifest.json')
  .catch((err) => console.error(err))
  .then(() => import('./bootstrap'))
  .catch((err) => console.error(err));
