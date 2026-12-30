import { useCallback, useEffect, useRef } from "react";
import type {
  CodeResponse,
  GoogleContact,
  TokenResponse,
  UseGoogleContactsOptions,
} from "./types";

const SCOPE = "https://www.googleapis.com/auth/contacts.readonly";
const PEOPLE_API_URL =
  "https://people.googleapis.com/v1/people/me/connections";
const GAPI_SCRIPT_ID = "google-contacts-api";
const GSI_SCRIPT_ID = "google-contacts-gsi";
const MAX_PAGE_SIZE = 1000;

function parseContacts(
  connections: Array<Record<string, unknown>>,
): GoogleContact[] {
  const results: GoogleContact[] = [];
  for (const entry of connections) {
    const emails = entry.emailAddresses as
      | Array<{ value: string }>
      | undefined;
    if (emails && emails.length > 0) {
      const names = entry.names as
        | Array<{ displayName: string }>
        | undefined;
      results.push({
        email: emails[0].value,
        title: names?.[0]?.displayName ?? emails[0].value,
      });
    }
  }
  return results;
}

function loadScript(id: string, src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.getElementById(id) as HTMLScriptElement | null;
    if (existing) {
      if (existing.dataset.loaded === "true") {
        resolve();
      } else {
        existing.addEventListener("load", () => resolve(), { once: true });
        existing.addEventListener("error", () => reject(new Error(`Failed to load script: ${src}`)), { once: true });
      }
      return;
    }
    const script = document.createElement("script");
    script.id = id;
    script.src = src;
    script.async = true;
    script.onload = () => {
      script.dataset.loaded = "true";
      resolve();
    };
    script.onerror = () => reject(new Error(`Failed to load script: ${src}`));
    document.head.appendChild(script);
  });
}

export function useGoogleContacts({
  clientId,
  apiKey,
  onSuccess,
  onFailure,
  onRequest,
  accessType = "online",
  hostedDomain,
  loginHint,
  maxResults = 999,
  prompt = "consent",
  redirectUri,
  uxMode = "popup",
}: UseGoogleContactsOptions) {
  const clientRef = useRef<TokenClient | CodeClient | null>(null);
  const allDataRef = useRef<GoogleContact[]>([]);

  const fetchContacts = useCallback(
    async (tokenResponse: TokenResponse, pageToken?: string) => {
      try {
        const params: Record<string, unknown> = {
          personFields: "names,emailAddresses",
          pageSize: Math.min(maxResults, MAX_PAGE_SIZE),
        };
        if (pageToken) params.pageToken = pageToken;

        const response = await window.gapi.client.request({
          path: PEOPLE_API_URL,
          params,
        });

        const parsed = JSON.parse(response.body) as {
          connections?: Array<Record<string, unknown>>;
          nextPageToken?: string;
        };
        allDataRef.current.push(...parseContacts(parsed.connections ?? []));

        if (parsed.nextPageToken && maxResults > allDataRef.current.length) {
          await fetchContacts(tokenResponse, parsed.nextPageToken);
        } else {
          onSuccess(allDataRef.current);
        }
      } catch (error) {
        onFailure(error);
      }
    },
    [maxResults, onSuccess, onFailure],
  );

  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        await Promise.all([
          loadScript(GAPI_SCRIPT_ID, "https://apis.google.com/js/api.js"),
          loadScript(
            GSI_SCRIPT_ID,
            "https://accounts.google.com/gsi/client",
          ),
        ]);

        if (cancelled) return;

        await new Promise<void>((resolve) => {
          window.gapi.load("client", () => {
            window.gapi.client.init({ apiKey });
            resolve();
          });
        });

        if (cancelled) return;

        if (accessType === "online") {
          clientRef.current = window.google.accounts.oauth2.initTokenClient({
            client_id: clientId,
            scope: SCOPE,
            hd: hostedDomain,
            login_hint: loginHint,
          });
        } else {
          clientRef.current = window.google.accounts.oauth2.initCodeClient({
            client_id: clientId,
            scope: SCOPE,
            hd: hostedDomain,
            login_hint: loginHint,
            redirect_uri: redirectUri,
            ux_mode: uxMode,
          });
        }

        clientRef.current.error_callback = onFailure;
      } catch (error) {
        if (!cancelled) onFailure(error);
      }
    }

    init();
    return () => {
      cancelled = true;
    };
  }, [
    apiKey,
    clientId,
    accessType,
    hostedDomain,
    loginHint,
    redirectUri,
    uxMode,
    onFailure,
  ]);

  const signIn = useCallback(
    (e?: React.MouseEvent) => {
      if (e) e.preventDefault();

      allDataRef.current = [];
      onRequest?.();

      const client = clientRef.current;
      if (!client) return;

      if (accessType === "online") {
        const tokenClient = client as TokenClient;
        tokenClient.callback = (resp: TokenResponse) => {
          if (resp.error) {
            onFailure(resp);
            return;
          }
          fetchContacts(resp);
        };
        const hasToken = window.gapi.client.getToken() !== null;
        tokenClient.requestAccessToken({ prompt: hasToken ? "" : prompt });
      } else {
        const codeClient = client as CodeClient;
        codeClient.callback = (resp: CodeResponse) => {
          if (resp.error) {
            onFailure(resp);
            return;
          }
          onSuccess(resp);
        };
        codeClient.requestCode();
      }
    },
    [accessType, fetchContacts, onRequest, onSuccess, prompt],
  );

  return { signIn };
}
