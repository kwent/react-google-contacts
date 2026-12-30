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

function loadScript(id: string, src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.getElementById(id)) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.id = id;
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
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

  const parseContacts = useCallback(
    (connections: Array<Record<string, unknown>>) => {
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
    },
    [],
  );

  const fetchContacts = useCallback(
    async (tokenResponse: TokenResponse, pageToken?: string) => {
      try {
        const pageSize =
          maxResults > MAX_PAGE_SIZE ? MAX_PAGE_SIZE : maxResults;
        const params: Record<string, unknown> = {
          personFields: "names,emailAddresses",
          pageSize,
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
        const connections = parsed.connections ?? [];
        allDataRef.current = [
          ...allDataRef.current,
          ...parseContacts(connections),
        ];

        if (parsed.nextPageToken && maxResults > allDataRef.current.length) {
          await fetchContacts(tokenResponse, parsed.nextPageToken);
        } else {
          onSuccess(allDataRef.current);
        }
      } catch (error) {
        onFailure(error);
      }
    },
    [maxResults, onSuccess, onFailure, parseContacts],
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
            hosted_domain: hostedDomain,
            hint: loginHint,
          });
        } else {
          clientRef.current = window.google.accounts.oauth2.initCodeClient({
            client_id: clientId,
            scope: SCOPE,
            hosted_domain: hostedDomain,
            hint: loginHint,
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
          fetchContacts(resp);
        };

        const hasToken = window.gapi.client.getToken() !== null;
        tokenClient.requestAccessToken({ prompt: hasToken ? "" : prompt });
      } else {
        const codeClient = client as CodeClient;
        codeClient.callback = (resp: CodeResponse) => {
          onSuccess(resp);
        };

        const hasToken = window.gapi.client.getToken() !== null;
        codeClient.requestCode({ prompt: hasToken ? "" : prompt });
      }
    },
    [accessType, fetchContacts, onRequest, onSuccess, prompt],
  );

  return { signIn };
}
