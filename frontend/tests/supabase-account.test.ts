import { webcrypto } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  isPublicSupabaseKey,
  isSupabaseProjectUrl,
} from "../src/api/account-config";

const mocks = vi.hoisted(() => ({
  createClient: vi.fn(),
  getSession: vi.fn(),
  getUser: vi.fn(),
  signInWithIdToken: vi.fn(),
  signOut: vi.fn(),
  rpc: vi.fn(),
  onAuthStateChange: vi.fn(),
  unsubscribe: vi.fn(),
}));
vi.mock("@supabase/supabase-js", () => ({ createClient: mocks.createClient }));
const user = {
  id: "alice",
  email: "alice@example.test",
  user_metadata: { full_name: "Alice" },
};
let headers: [string, string][];
let controller: AbortController;
let listener: (event: string, session: unknown) => void;
beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  vi.stubEnv("VITE_ACCOUNT_PROVIDER", "supabase");
  vi.stubEnv("VITE_SUPABASE_URL", "https://example.supabase.co");
  vi.stubEnv(
    "VITE_SUPABASE_PUBLISHABLE_KEY",
    "sb_publishable_example_public_key",
  );
  vi.stubEnv("VITE_GOOGLE_CLIENT_ID", "test-client");
  vi.stubGlobal("crypto", webcrypto);
  vi.stubGlobal(
    "fetch",
    vi.fn(() => {
      throw new Error("Unexpected legacy API request");
    }),
  );
  mocks.getSession.mockResolvedValue({
    data: { session: { user, access_token: "alice-session" } },
    error: null,
  });
  mocks.getUser.mockResolvedValue({ data: { user }, error: null });
  mocks.signInWithIdToken.mockResolvedValue({ data: { user }, error: null });
  mocks.signOut.mockResolvedValue({ error: null });
  mocks.onAuthStateChange.mockImplementation((callback) => {
    listener = callback;
    return { data: { subscription: { unsubscribe: mocks.unsubscribe } } };
  });
  mocks.createClient.mockReturnValue({ auth: mocks, rpc: mocks.rpc });
  headers = [];
  controller = new AbortController();
  mocks.rpc.mockImplementation(() => {
    const query = {
      setHeader: vi.fn((key, value) => {
        headers.push([key, value]);
        return query;
      }),
      abortSignal: vi.fn(() => query),
      then: Promise.resolve({
        data: { total: 241, completed: 0, entries: [], question_keys: [] },
        error: null,
        status: 200,
      }).then.bind(
        Promise.resolve({
          data: { total: 241, completed: 0, entries: [], question_keys: [] },
          error: null,
          status: 200,
        }),
      ),
    };
    return query;
  });
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("Free Google account adapter", () => {
  it("generates a fresh hashed Google nonce and sends the matching raw nonce to Supabase", async () => {
    const api = await import("../src/api/account");
    const a = await api.prepareGoogleSignIn();
    const b = await api.prepareGoogleSignIn();
    expect(a.proof).not.toBe(b.proof);
    const hash = await webcrypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(a.proof),
    );
    expect(a.nonce).toBe(Buffer.from(hash).toString("hex"));
    expect((await api.signInWithGoogle("google-id-token", a)).user.id).toBe(
      "alice",
    );
    expect(mocks.signInWithIdToken).toHaveBeenCalledWith({
      provider: "google",
      token: "google-id-token",
      nonce: a.proof,
    });
    expect(fetch).not.toHaveBeenCalled();
  });
  it("does not treat a stored user profile as proof of an authenticated account", async () => {
    const api = await import("../src/api/supabase-account");
    expect((await api.getCurrentAccount())?.user.name).toBe("Alice");
    expect(mocks.getUser).toHaveBeenCalledWith("alice-session");
    mocks.getUser.mockResolvedValueOnce({
      data: { user: null },
      error: { status: 401 },
    });
    expect(await api.getCurrentAccount()).toBeNull();
  });
  it("handles guests without contacting the retired backend", async () => {
    mocks.getSession.mockResolvedValue({
      data: { session: null },
      error: null,
    });
    const api = await import("../src/api/supabase-account");
    expect(await api.getCurrentAccount()).toBeNull();
    expect(mocks.getUser).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  });
  it("pins RPC authorization to the captured owner and sends no caller-controlled user ID", async () => {
    const api = await import("../src/api/supabase-account");
    await api.updateProgress(
      "dsa",
      { step: "arrays", topic: "traversal", item: "first", completed: true },
      "alice",
    );
    expect(headers).toEqual([["Authorization", "Bearer alice-session"]]);
    expect(mocks.rpc).toHaveBeenCalledWith("twc_save_question", {
      p_sheet_slug: "dsa",
      p_step_key: "arrays",
      p_topic_key: "traversal",
      p_item_key: "first",
      p_completed: true,
      p_notes: null,
    });
  });
  it("rejects an operation when another account has replaced its captured owner", async () => {
    mocks.getSession.mockResolvedValue({
      data: {
        session: { user: { ...user, id: "bob" }, access_token: "bob-session" },
      },
      error: null,
    });
    const api = await import("../src/api/supabase-account");
    await expect(
      api.updateProgress(
        "dsa",
        { step: "arrays", topic: "traversal", completed: true },
        "alice",
      ),
    ).rejects.toMatchObject({ status: 401 });
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it("routes topic completion and note reads to their typed database functions", async () => {
    const api = await import("../src/api/supabase-account");
    await api.updateProgress(
      "dsa",
      { step: "arrays", topic: "traversal", completed: false },
      "alice",
    );
    expect(mocks.rpc).toHaveBeenLastCalledWith("twc_complete_topic", {
      p_sheet_slug: "dsa",
      p_step_key: "arrays",
      p_topic_key: "traversal",
      p_completed: false,
    });
    await api.getQuestionNotes("dsa", "arrays", "traversal", "first", "alice");
    expect(mocks.rpc).toHaveBeenLastCalledWith("twc_question_notes", {
      p_sheet_slug: "dsa",
      p_step_key: "arrays",
      p_topic_key: "traversal",
      p_item_key: "first",
    });
  });
  it("honors cancellation and reports a temporary account service failure", async () => {
    const api = await import("../src/api/supabase-account");
    controller.abort();
    await expect(
      api.getProgress("dsa", "alice", controller.signal),
    ).rejects.toMatchObject({ name: "AbortError" });
    expect(mocks.rpc).not.toHaveBeenCalled();
    mocks.getUser.mockResolvedValueOnce({
      data: { user: null },
      error: { status: 503 },
    });
    await expect(api.getCurrentAccount()).rejects.toMatchObject({
      status: 503,
    });
  });
  it("signs out the current device through Supabase", async () => {
    const api = await import("../src/api/account");
    await api.signOutAccount();
    expect(mocks.signOut).toHaveBeenCalledWith({ scope: "local" });
    expect(fetch).not.toHaveBeenCalled();
  });
  it("notifies outside the auth callback and cancels queued notifications on cleanup", async () => {
    vi.useFakeTimers();
    try {
      const api = await import("../src/api/supabase-account");
      const receive = vi.fn();
      const cleanup = api.watchAccountChanges(receive);
      listener("INITIAL_SESSION", { user });
      listener("SIGNED_IN", { user });
      expect(receive).not.toHaveBeenCalled();
      await vi.runAllTimersAsync();
      expect(receive).toHaveBeenCalledWith(
        expect.objectContaining({
          user: expect.objectContaining({ id: "alice" }),
        }),
      );
      listener("SIGNED_OUT", null);
      cleanup();
      await vi.runAllTimersAsync();
      expect(receive).toHaveBeenCalledTimes(1);
      expect(mocks.unsubscribe).toHaveBeenCalledOnce();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("Browser-safe configuration", () => {
  const legacy = (role: string) =>
    "header." + btoa(JSON.stringify({ role })) + ".signature";
  it("accepts publishable and legacy anon keys while rejecting privileged keys", () => {
    expect(isPublicSupabaseKey("sb_publishable_example")).toBe(true);
    expect(isPublicSupabaseKey(legacy("anon"))).toBe(true);
    expect(isPublicSupabaseKey("sb_secret_example")).toBe(false);
    expect(isPublicSupabaseKey(legacy("service_role"))).toBe(false);
  });
  it("allows HTTPS projects and local development endpoints", () => {
    expect(isSupabaseProjectUrl("https://project.supabase.co")).toBe(true);
    expect(isSupabaseProjectUrl("http://127.0.0.1:54321")).toBe(true);
    expect(isSupabaseProjectUrl("http://public.example")).toBe(false);
    expect(
      isSupabaseProjectUrl("https://name:password@project.supabase.co"),
    ).toBe(false);
  });
});
