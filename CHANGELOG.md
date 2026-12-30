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
