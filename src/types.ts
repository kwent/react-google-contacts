export interface GoogleContact {
  email: string;
  title: string;
}

export interface GoogleContactsProps {
  clientId: string;
  apiKey: string;
  /** Called with fetched contacts (online mode) or authorization code response (offline mode). */
  onSuccess: (response: GoogleContact[] | CodeResponse) => void;
  onFailure: (error: unknown) => void;
  onRequest?: () => void;
  accessType?: "online" | "offline";
  buttonText?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  disabled?: boolean;
  disabledStyle?: React.CSSProperties;
  hostedDomain?: string;
  icon?: boolean;
  loginHint?: string;
  maxResults?: number;
  prompt?: string;
  redirectUri?: string;
  render?: (props: { onClick: () => void }) => React.ReactElement;
  style?: React.CSSProperties;
  tag?: keyof React.JSX.IntrinsicElements;
  theme?: "light" | "dark";
  type?: "button" | "submit" | "reset";
  uxMode?: "popup" | "redirect";
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  scope: string;
  error?: string;
}

export interface CodeResponse {
  code: string;
  scope: string;
  error?: string;
}

export interface UseGoogleContactsOptions {
  clientId: string;
  apiKey: string;
  /** Called with fetched contacts (online mode) or authorization code response (offline mode). */
  onSuccess: (response: GoogleContact[] | CodeResponse) => void;
  onFailure: (error: unknown) => void;
  onRequest?: () => void;
  accessType?: "online" | "offline";
  hostedDomain?: string;
  loginHint?: string;
  maxResults?: number;
  prompt?: string;
  redirectUri?: string;
  uxMode?: "popup" | "redirect";
}

declare global {
  interface Window {
    gapi: {
      load: (api: string, callback: () => void) => void;
      client: {
        init: (config: { apiKey: string }) => void;
        getToken: () => { access_token: string } | null;
        request: (config: {
          path: string;
          params: Record<string, unknown>;
        }) => Promise<{ body: string }>;
      };
    };
    google: {
      accounts: {
        oauth2: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            hosted_domain?: string;
            hint?: string;
            callback?: (response: TokenResponse) => void;
            error_callback?: (error: unknown) => void;
          }) => TokenClient;
          initCodeClient: (config: {
            client_id: string;
            scope: string;
            hosted_domain?: string;
            hint?: string;
            redirect_uri?: string;
            ux_mode?: string;
            callback?: (response: CodeResponse) => void;
            error_callback?: (error: unknown) => void;
          }) => CodeClient;
        };
      };
    };
  }

  interface TokenClient {
    callback: ((response: TokenResponse) => void) | null;
    error_callback: ((error: unknown) => void) | null;
    requestAccessToken: (config?: { prompt?: string }) => void;
  }

  interface CodeClient {
    callback: ((response: CodeResponse) => void) | null;
    error_callback: ((error: unknown) => void) | null;
    requestCode: (config?: { prompt?: string }) => void;
  }
}
