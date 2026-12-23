import { useQuery } from "@tanstack/react-query";
import { isPublicSupabaseKey, isSupabaseProjectUrl } from "./account-config";

export interface Account {
  user: { id: string; name: string; email: string };
  csrf_token: string;
}
export interface QuestionEntry {
  step_key: string;
  topic_key: string;
  item_key: string;
  completed: boolean;
  has_notes: boolean;
}
export interface Progress {
  sheet_slug: string;
  total: number;
  completed: number;
  question_keys: [string, string, string][];
  entries: QuestionEntry[];
}

export const googleClientId = (
  import.meta.env.VITE_GOOGLE_CLIENT_ID ?? ""
).trim();
export const accountProvider =
  import.meta.env.VITE_ACCOUNT_PROVIDER?.trim() ||
  (import.meta.env.VITE_SUPABASE_URL?.trim() ? "supabase" : "api");
export const accountsEnabled = Boolean(
  googleClientId &&
  (accountProvider === "api" ||
    (accountProvider === "supabase" &&
      isSupabaseProjectUrl(import.meta.env.VITE_SUPABASE_URL?.trim() ?? "") &&
      isPublicSupabaseKey(
        import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
          import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ||
          "",
      ))),
);
const base = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");
const supabaseAccounts = () => import("./supabase-account");

export interface SignInChallenge {
  nonce: string;
  proof: string;
}

export interface ProgressUpdate {
  step: string;
  topic: string;
  item?: string;
  completed?: boolean;
  notes?: string;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function accountRequest<T>(
  path: string,
  options: RequestInit = {},
  csrf?: string,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(base + "/api/v1" + path, {
      ...options,
      signal: options.signal
        ? AbortSignal.any([options.signal, AbortSignal.timeout(15000)])
        : AbortSignal.timeout(15000),
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(csrf ? { "X-CSRF-Token": csrf } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError("Unable to connect to your account. Please retry.", 0);
  }
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new ApiError(
      typeof body?.detail === "string"
        ? body.detail
        : "Unable to save. Please retry.",
      response.status,
    );
  }
  return response.status === 204 ? (undefined as T) : response.json();
}

export function useAccount() {
  return useQuery({
    queryKey: ["account"],
    enabled: accountsEnabled,
    queryFn: async ({ signal }) => {
      try {
        return accountProvider === "supabase"
          ? await (await supabaseAccounts()).getCurrentAccount(signal)
          : await accountRequest<Account>("/auth/me", { signal });
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) return null;
        throw error;
      }
    },
    retry: false,
    staleTime: 0,
  });
}

export async function prepareGoogleSignIn(): Promise<SignInChallenge> {
  if (accountProvider === "supabase") {
    const bytes = crypto.getRandomValues(new Uint8Array(32));
    const proof = btoa(String.fromCharCode(...bytes));
    const digest = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(proof),
    );
    const nonce = Array.from(new Uint8Array(digest), (byte) =>
      byte.toString(16).padStart(2, "0"),
    ).join("");
    return { nonce, proof };
  }
  const challenge = await accountRequest<{ csrf_token: string }>("/auth/csrf", {
    method: "POST",
  });
  return { nonce: challenge.csrf_token, proof: challenge.csrf_token };
}

export async function signInWithGoogle(
  credential: string,
  challenge: SignInChallenge,
): Promise<Account> {
  if (accountProvider === "supabase")
    return (await supabaseAccounts()).signInWithGoogle(
      credential,
      challenge.proof,
    );
  return accountRequest<Account>(
    "/auth/google",
    { method: "POST", body: JSON.stringify({ credential }) },
    challenge.proof,
  );
}

export async function signOutAccount(csrf?: string): Promise<void> {
  if (accountProvider === "supabase")
    return (await supabaseAccounts()).signOutAccount();
  await accountRequest("/auth/logout", { method: "POST" }, csrf);
}

export async function getProgress(
  slug: string,
  owner: string,
  signal?: AbortSignal,
): Promise<Progress> {
  if (accountProvider === "supabase")
    return (await supabaseAccounts()).getProgress(slug, owner, signal);
  return accountRequest<Progress>(progressPath(slug), { signal });
}

export async function updateProgress(
  slug: string,
  update: ProgressUpdate,
  owner: string,
  csrf?: string,
): Promise<Progress> {
  if (accountProvider === "supabase")
    return (await supabaseAccounts()).updateProgress(slug, update, owner);
  return accountRequest<Progress>(
    update.item
      ? progressPath(slug, "questions", update.step, update.topic, update.item)
      : progressPath(slug, "topics", update.step, update.topic),
    {
      method: update.item ? "PATCH" : "PUT",
      body: JSON.stringify(
        update.item
          ? { completed: update.completed, notes: update.notes }
          : { completed: update.completed },
      ),
    },
    csrf,
  );
}

export async function getQuestionNotes(
  slug: string,
  step: string,
  topic: string,
  item: string,
  owner: string,
  signal?: AbortSignal,
): Promise<{ notes: string }> {
  if (accountProvider === "supabase")
    return (await supabaseAccounts()).getQuestionNotes(
      slug,
      step,
      topic,
      item,
      owner,
      signal,
    );
  return accountRequest<{ notes: string }>(
    progressPath(slug, "questions", step, topic, item, "notes"),
    { signal },
  );
}

export async function watchAccountChanges(
  listener: (account: Account | null) => void,
): Promise<() => void> {
  if (!accountsEnabled || accountProvider !== "supabase") return () => {};
  return (await supabaseAccounts()).watchAccountChanges(listener);
}

export function questionKey(step: string, topic: string, item: string) {
  return JSON.stringify([step, topic, item]);
}

export function progressPath(slug: string, ...parts: string[]) {
  return "/me/progress/" + [slug, ...parts].map(encodeURIComponent).join("/");
}
