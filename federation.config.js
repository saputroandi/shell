const { withNativeFederation, shareAll } = require('@angular-architects/native-federation/config');

module.exports = withNativeFederation({
  name: 'shell',

  // Shell tidak meng-expose apa pun; hanya menjadi host.
  // singleton + strictVersion: Angular harus 1 instance di seluruh MFE.
  shared: {
    ...shareAll({ singleton: true, strictVersion: true, requiredVersion: 'auto' }),
  },

  skip: ['rxjs/ajax', 'rxjs/fetch', 'rxjs/testing', 'rxjs/webSocket'],

  features: { ignoreUnusedDeps: true },
});
