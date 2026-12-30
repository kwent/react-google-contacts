# react-google-contacts

[![npm version](https://img.shields.io/npm/v/react-google-contacts.svg)](https://www.npmjs.com/package/react-google-contacts)
[![CI](https://github.com/kwent/react-google-contacts/actions/workflows/ci.yml/badge.svg)](https://github.com/kwent/react-google-contacts/actions/workflows/ci.yml)
[![npm bundle size](https://img.shields.io/bundlephobia/minzip/react-google-contacts)](https://bundlephobia.com/package/react-google-contacts)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> A React component and hook to import user's Google contacts via the People API.

<img src="https://github.com/kwent/react-google-contacts/raw/master/doc/screenshot.png?raw=true" alt="React Google Contacts" height="200px">

## Features

- Google Identity Services (GIS) — no deprecated libraries
- Google People API for fetching contacts
- TypeScript with full type exports
- `useGoogleContacts` hook for headless usage
- `<GoogleContacts />` component with built-in Google-styled button
- ESM and CJS dual exports
- React 18 & 19 support

## Install

```bash
npm install react-google-contacts
```

## Prerequisites

1. Create a project in [Google Cloud Console](https://console.cloud.google.com/)
2. Enable the **People API**
3. Create **OAuth 2.0 Client ID** credentials (Web application)
4. Create an **API Key** and restrict it to the People API
5. Add your domain to **Authorized JavaScript origins**

## Usage

### Component

```tsx
import { GoogleContacts } from "react-google-contacts";

function App() {
  return (
    <GoogleContacts
      clientId="YOUR_CLIENT_ID"
      apiKey="YOUR_API_KEY"
      onSuccess={(contacts) => console.log(contacts)}
      onFailure={(error) => console.error(error)}
    />
  );
}
```

### Hook (headless)

```tsx
import { useGoogleContacts } from "react-google-contacts";

function App() {
  const { signIn } = useGoogleContacts({
    clientId: "YOUR_CLIENT_ID",
    apiKey: "YOUR_API_KEY",
    onSuccess: (contacts) => console.log(contacts),
    onFailure: (error) => console.error(error),
  });

  return <button onClick={signIn}>Import Contacts</button>;
}
```

### Custom button via render prop

```tsx
<GoogleContacts
  clientId="YOUR_CLIENT_ID"
  apiKey="YOUR_API_KEY"
  onSuccess={(contacts) => console.log(contacts)}
  onFailure={(error) => console.error(error)}
  render={({ onClick }) => (
    <button onClick={onClick}>My Custom Button</button>
  )}
/>
```

## `onSuccess` callback

Returns an array of contacts:

```ts
interface GoogleContact {
  email: string;
  title: string; // display name or email as fallback
}
```

## Props

### `<GoogleContacts />` component

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `clientId` | `string` | **required** | Google OAuth 2.0 Client ID |
| `apiKey` | `string` | **required** | Google API Key |
| `onSuccess` | `(contacts: GoogleContact[]) => void` | **required** | Called with fetched contacts |
| `onFailure` | `(error: unknown) => void` | **required** | Called on error |
| `onRequest` | `() => void` | - | Called when sign-in starts |
| `accessType` | `"online" \| "offline"` | `"online"` | OAuth access type |
| `buttonText` | `ReactNode` | `"Import from Gmail"` | Button label |
| `children` | `ReactNode` | - | Overrides `buttonText` |
| `className` | `string` | - | CSS class |
| `disabled` | `boolean` | `false` | Disable the button |
| `disabledStyle` | `CSSProperties` | `{ opacity: 0.6 }` | Styles when disabled |
| `hostedDomain` | `string` | - | G Suite hosted domain |
| `icon` | `boolean` | `true` | Show Google icon |
| `loginHint` | `string` | - | Pre-fill email |
| `maxResults` | `number` | `999` | Max contacts to fetch |
| `prompt` | `string` | `"consent"` | OAuth prompt type |
| `redirectUri` | `string` | - | For offline access type |
| `render` | `(props) => ReactElement` | - | Custom render function |
| `style` | `CSSProperties` | - | Custom inline styles |
| `tag` | `string` | `"button"` | HTML element tag |
| `theme` | `"light" \| "dark"` | `"light"` | Button theme |
| `type` | `string` | `"button"` | Button type attribute |
| `uxMode` | `"popup" \| "redirect"` | `"popup"` | OAuth UX mode |

### `useGoogleContacts` hook

Accepts the same options as the component (minus UI props). Returns `{ signIn }`.

## Migration from v2

### Breaking changes

- **React 18+** required — v2 supported React 16+
- **No more `prop-types`** — use TypeScript for type safety instead

### Import changes

```tsx
// v2 (still works)
import GoogleContacts from "react-google-contacts";

// v3 (preferred — enables tree-shaking)
import { GoogleContacts } from "react-google-contacts";

// v3 (new — headless hook)
import { useGoogleContacts } from "react-google-contacts";
```

### What's new

- **`useGoogleContacts` hook** — build your own UI, get the same OAuth + People API logic
- **Full TypeScript** — types are auto-generated from source, no separate `index.d.ts`
- **ESM + CJS** — dual format exports, works with all bundlers
- **Zero runtime dependencies** — just React as a peer dep

### Bug fixes

- Empty contacts no longer crash with "Cannot convert undefined or null to object" ([#7](https://github.com/kwent/react-google-contacts/issues/7))
- Uses Google Identity Services (GIS) exclusively — no more deprecated `gapi.auth2` initialization errors ([#14](https://github.com/kwent/react-google-contacts/issues/14))

## License

MIT
