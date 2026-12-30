import { describe, test, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useGoogleContacts } from "../src/use-google-contacts";

const mockRequestAccessToken = vi.fn();
const mockRequestCode = vi.fn();
const mockGapiRequest = vi.fn();

function setupGoogleMocks() {
  const tokenClient = {
    callback: null as ((resp: unknown) => void) | null,
    error_callback: null as ((err: unknown) => void) | null,
    requestAccessToken: mockRequestAccessToken.mockImplementation(() => {
      tokenClient.callback?.({
        access_token: "mock_token",
        token_type: "Bearer",
        expires_in: 3600,
        scope: "https://www.googleapis.com/auth/contacts.readonly",
      });
    }),
  };

  const codeClient = {
    callback: null as ((resp: unknown) => void) | null,
    error_callback: null as ((err: unknown) => void) | null,
    requestCode: mockRequestCode.mockImplementation(() => {
      codeClient.callback?.({
        code: "mock_auth_code",
        scope: "https://www.googleapis.com/auth/contacts.readonly",
      });
    }),
  };

  window.gapi = {
    load: (_api: string, cb: () => void) => cb(),
    client: {
      init: vi.fn(),
      getToken: () => null,
      request: mockGapiRequest,
    },
  };

  window.google = {
    accounts: {
      oauth2: {
        initTokenClient: vi.fn(() => tokenClient),
        initCodeClient: vi.fn(() => codeClient),
      },
    },
  };

  // Make script elements auto-fire onload so loadScript resolves
  const nativeCreate = Document.prototype.createElement;
  vi.spyOn(document, "createElement").mockImplementation(function (this: Document, tag: string, options?: ElementCreationOptions) {
    const el = nativeCreate.call(this, tag, options);
    if (tag === "script") {
      setTimeout(() => {
        (el as HTMLScriptElement).onload?.(new Event("load"));
      }, 0);
    }
    return el;
  });

  return { tokenClient, codeClient };
}

function mockPeopleApiResponse(contacts: Array<{ name?: string; email: string }>, nextPageToken?: string) {
  return {
    body: JSON.stringify({
      connections: contacts.map((c) => ({
        names: c.name ? [{ displayName: c.name }] : undefined,
        emailAddresses: [{ value: c.email }],
      })),
      ...(nextPageToken && { nextPageToken }),
    }),
  };
}

const defaultOptions = {
  clientId: "test-client-id",
  apiKey: "test-api-key",
  onSuccess: vi.fn(),
  onFailure: vi.fn(),
};

describe("useGoogleContacts", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    document.head.innerHTML = "";
  });

  test("initializes Google scripts and clients on mount", async () => {
    setupGoogleMocks();
    renderHook(() => useGoogleContacts(defaultOptions));

    await vi.waitFor(() => {
      expect(window.google.accounts.oauth2.initTokenClient).toHaveBeenCalledWith(
        expect.objectContaining({
          client_id: "test-client-id",
          scope: "https://www.googleapis.com/auth/contacts.readonly",
        }),
      );
    });
  });

  test("fetches contacts on signIn (online mode)", async () => {
    setupGoogleMocks();
    const onSuccess = vi.fn();
    mockGapiRequest.mockResolvedValueOnce(
      mockPeopleApiResponse([
        { name: "Alice", email: "alice@example.com" },
        { name: "Bob", email: "bob@example.com" },
      ]),
    );

    const { result } = renderHook(() =>
      useGoogleContacts({ ...defaultOptions, onSuccess }),
    );

    await vi.waitFor(() => {
      expect(window.google.accounts.oauth2.initTokenClient).toHaveBeenCalled();
    });

    await act(async () => {
      result.current.signIn();
    });

    await vi.waitFor(() => {
      expect(onSuccess).toHaveBeenCalledWith([
        { email: "alice@example.com", title: "Alice" },
        { email: "bob@example.com", title: "Bob" },
      ]);
    });
  });

  test("handles contacts without names", async () => {
    setupGoogleMocks();
    const onSuccess = vi.fn();
    mockGapiRequest.mockResolvedValueOnce(
      mockPeopleApiResponse([{ email: "noname@example.com" }]),
    );

    const { result } = renderHook(() =>
      useGoogleContacts({ ...defaultOptions, onSuccess }),
    );

    await vi.waitFor(() => {
      expect(window.google.accounts.oauth2.initTokenClient).toHaveBeenCalled();
    });

    await act(async () => {
      result.current.signIn();
    });

    await vi.waitFor(() => {
      expect(onSuccess).toHaveBeenCalledWith([
        { email: "noname@example.com", title: "noname@example.com" },
      ]);
    });
  });

  test("handles empty contacts list (issue #7)", async () => {
    setupGoogleMocks();
    const onSuccess = vi.fn();
    mockGapiRequest.mockResolvedValueOnce({
      body: JSON.stringify({}),
    });

    const { result } = renderHook(() =>
      useGoogleContacts({ ...defaultOptions, onSuccess }),
    );

    await vi.waitFor(() => {
      expect(window.google.accounts.oauth2.initTokenClient).toHaveBeenCalled();
    });

    await act(async () => {
      result.current.signIn();
    });

    await vi.waitFor(() => {
      expect(onSuccess).toHaveBeenCalledWith([]);
    });
  });

  test("paginates through multiple pages", async () => {
    setupGoogleMocks();
    const onSuccess = vi.fn();
    mockGapiRequest
      .mockResolvedValueOnce(
        mockPeopleApiResponse([{ name: "Page1", email: "p1@example.com" }], "token2"),
      )
      .mockResolvedValueOnce(
        mockPeopleApiResponse([{ name: "Page2", email: "p2@example.com" }]),
      );

    const { result } = renderHook(() =>
      useGoogleContacts({ ...defaultOptions, onSuccess, maxResults: 999 }),
    );

    await vi.waitFor(() => {
      expect(window.google.accounts.oauth2.initTokenClient).toHaveBeenCalled();
    });

    await act(async () => {
      result.current.signIn();
    });

    await vi.waitFor(() => {
      expect(onSuccess).toHaveBeenCalledWith([
        { email: "p1@example.com", title: "Page1" },
        { email: "p2@example.com", title: "Page2" },
      ]);
    });
    expect(mockGapiRequest).toHaveBeenCalledTimes(2);
  });

  test("calls onFailure on token error", async () => {
    setupGoogleMocks();
    const onFailure = vi.fn();

    mockRequestAccessToken.mockImplementationOnce(function (this: { callback: ((r: unknown) => void) | null }) {
      this.callback?.({
        error: "access_denied",
        error_description: "User denied",
      });
    });

    const { result } = renderHook(() =>
      useGoogleContacts({ ...defaultOptions, onFailure }),
    );

    await vi.waitFor(() => {
      expect(window.google.accounts.oauth2.initTokenClient).toHaveBeenCalled();
    });

    await act(async () => {
      result.current.signIn();
    });

    await vi.waitFor(() => {
      expect(onFailure).toHaveBeenCalledWith(
        expect.objectContaining({ error: "access_denied" }),
      );
    });
  });

  test("calls onFailure on API request error", async () => {
    setupGoogleMocks();
    const onFailure = vi.fn();
    mockGapiRequest.mockRejectedValueOnce(new Error("API error"));

    const { result } = renderHook(() =>
      useGoogleContacts({ ...defaultOptions, onFailure }),
    );

    await vi.waitFor(() => {
      expect(window.google.accounts.oauth2.initTokenClient).toHaveBeenCalled();
    });

    await act(async () => {
      result.current.signIn();
    });

    await vi.waitFor(() => {
      expect(onFailure).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  test("offline mode returns code response", async () => {
    setupGoogleMocks();
    const onSuccess = vi.fn();

    const { result } = renderHook(() =>
      useGoogleContacts({ ...defaultOptions, onSuccess, accessType: "offline" }),
    );

    await vi.waitFor(() => {
      expect(window.google.accounts.oauth2.initCodeClient).toHaveBeenCalled();
    });

    await act(async () => {
      result.current.signIn();
    });

    await vi.waitFor(() => {
      expect(onSuccess).toHaveBeenCalledWith(
        expect.objectContaining({ code: "mock_auth_code" }),
      );
    });
  });

  test("calls onRequest when signIn starts", async () => {
    setupGoogleMocks();
    const onRequest = vi.fn();
    mockGapiRequest.mockResolvedValueOnce(mockPeopleApiResponse([]));

    const { result } = renderHook(() =>
      useGoogleContacts({ ...defaultOptions, onRequest }),
    );

    await vi.waitFor(() => {
      expect(window.google.accounts.oauth2.initTokenClient).toHaveBeenCalled();
    });

    await act(async () => {
      result.current.signIn();
    });

    expect(onRequest).toHaveBeenCalledOnce();
  });
});
