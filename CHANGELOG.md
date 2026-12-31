## 3.0.0

- Full TypeScript rewrite
- Functional components with React hooks
- New `useGoogleContacts` hook for headless usage
- React 18 & 19 peer dependency
- ESM + CJS dual exports via tsup
- Replaced Webpack with tsup
- Replaced ESLint with oxlint
- Replaced Jest/Enzyme with Vitest + React Testing Library
- Dropped `prop-types` runtime dependency (zero dependencies)
- Fixed crash when user has no contacts (#7)
- Fixed deprecated `gapi.auth2` initialization error (#14)
- Separated UI from logic for custom button use cases

## [3.1.1](https://github.com/kwent/react-google-contacts/compare/react-google-contacts-v3.1.0...react-google-contacts-v3.1.1) (2026-12-31)


### Bug Fixes

* move npm publish into release-please workflow ([cdd1472](https://github.com/kwent/react-google-contacts/commit/cdd1472efdfe175f9cebbf0cb564e85fb949a07f))
* remove NPM_TOKEN from publish, use OIDC only (trusted publisher now validated) ([64ac846](https://github.com/kwent/react-google-contacts/commit/64ac846d6ff775c1b675161df0676835b4060a3b))

## [3.1.0](https://github.com/kwent/react-google-contacts/compare/react-google-contacts-v3.0.0...react-google-contacts-v3.1.0) (2026-12-30)


### Features

* CI matrix Node 24/26 only, engines &gt;=24 ([5afb7a2](https://github.com/kwent/react-google-contacts/commit/5afb7a28ba0e6186545af97a78a1ecad86a291dd))
* split publish workflow to trigger on GitHub release ([9834ba8](https://github.com/kwent/react-google-contacts/commit/9834ba848765fcac7b5340a7287a9aa97cdc50fd))
* update CI matrix to Node 20/22/24, drop EOL Node 18 ([b5e0459](https://github.com/kwent/react-google-contacts/commit/b5e0459257814fd5b2379ab88beb086c45e93030))


### Bug Fixes

* add NPM_TOKEN to publish workflow for initial OIDC validation ([b0051c5](https://github.com/kwent/react-google-contacts/commit/b0051c5d93715d2d5f0e2b4fd3e472a341d2a63c))
* remove NPM_TOKEN, use pure OIDC for npm auth ([8fbd1b7](https://github.com/kwent/react-google-contacts/commit/8fbd1b7a34fbf0d6265e605a9a8d02754751d72c))

## 2.0.0

- Contact API deprecation solved and People API implementation added

## 1.0.1

- Fix extractGivenNameFromEntry & extractFamilyNameFromEntry is not defined

## 1.0.0

- Update webpack 5.
- Add more field return (https://github.com/kwent/react-google-contacts/pull/2). Thanks @nicks78.
- maxResults props added (https://github.com/kwent/react-google-contacts/pull/8). Thanks @moshfiqrony.

## 0.0.1

- First alpha release.
