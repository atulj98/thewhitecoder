import { createClient, type User } from "@supabase/supabase-js";
import {
  ApiError,
  type Account,
  type Progress,
  type ProgressUpdate,
} from "./account";

const projectUrl = (import.meta.env.VITE_SUPABASE_URL ?? "").trim();
const publicKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ||
  "";

// Only the public browser key belongs here. Database access is enforced by
// PostgreSQL policies and functions, using the user's signed access token.
const supabase = createClient(projectUrl, publicKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
  global: {
    fetch: (input, init) =>
      fetch(input, {
        ...init,
        credentials: "omit",
        signal: init?.signal
          ? AbortSignal.any([init.signal, AbortSignal.timeout(15000)])
          : AbortSignal.timeout(15000),
      }),
  },
});

function asAccount(user: User): Account {
  const name = user.user_metadata.full_name ?? user.user_metadata.name;
  return {
    user: {
      id: user.id,
      name:
        typeof name === "string" && name.trim()
          ? name
          : user.email?.split("@")[0] || "Learner",
      email: user.email ?? "",
    },
    csrf_token: "",
  };
}

function failure(status?: number, code?: string): ApiError {
  const actual = code?.startsWith("PT") ? Number(code.slice(2)) : status || 0;
  return new ApiError(
    actual === 401
      ? "Please sign in again to access your saved progress."
      : actual === 404
        ? "Published practice question or topic not found."
        : actual === 422
          ? "Check your update. Notes can contain up to 10,000 characters."
          : "Your account connection is temporarily unavailable. Please retry.",
    actual,
  );
}

export async function getCurrentAccount(
  signal?: AbortSignal,
): Promise<Account | null> {
  signal?.throwIfAborted();
  const { data: session, error: sessionError } =
    await supabase.auth.getSession();
  if (sessionError) throw failure(sessionError.status);
  if (!session.session) return null;
  const { data, error } = await supabase.auth.getUser(
    session.session.access_token,
  );
  signal?.throwIfAborted();
  if (error) {
    if (error.status === 401 || error.status === 403) return null;
    throw failure(error.status);
  }
  return data.user ? asAccount(data.user) : null;
}

export async function signInWithGoogle(
  credential: string,
  nonce: string,
): Promise<Account> {
  const { data, error } = await supabase.auth.signInWithIdToken({
    provider: "google",
    token: credential,
    nonce,
  });
  if (error)
    throw new ApiError(
      error.status && error.status < 500
        ? "Google sign-in could not complete. Please try again."
        : "Your account connection is temporarily unavailable. Please retry.",
      error.status || 0,
    );
  if (!data.user) throw failure(401);
  const current = await supabase.auth.getSession();
  if (current.error || current.data.session?.user.id !== data.user.id)
    throw failure(401);
  return asAccount(data.user);
}

export async function signOutAccount(): Promise<void> {
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) throw failure(error.status);
}

async function rpc<T>(
  name: string,
  parameters: Record<string, unknown>,
  owner: string,
  signal?: AbortSignal,
): Promise<T> {
  signal?.throwIfAborted();
  const { data, error } = await supabase.auth.getSession();
  if (error) throw failure(error.status);
  if (!data.session || data.session.user.id !== owner) throw failure(401);
  // Bind this request to the captured owner even if a different account signs
  // in while it is in flight. The database derives ownership from this token.
  const request = supabase
    .rpc(name, parameters)
    .setHeader("Authorization", `Bearer ${data.session.access_token}`);
  const result = await (signal ? request.abortSignal(signal) : request);
  signal?.throwIfAborted();
  if (result.error) throw failure(result.status, result.error.code);
  return result.data as T;
}

export function getProgress(slug: string, owner: string, signal?: AbortSignal) {
  return rpc<Progress>(
    "twc_progress_snapshot",
    { p_sheet_slug: slug },
    owner,
    signal,
  );
}

export function updateProgress(
  slug: string,
  update: ProgressUpdate,
  owner: string,
) {
  return rpc<Progress>(
    update.item ? "twc_save_question" : "twc_complete_topic",
    {
      p_sheet_slug: slug,
      p_step_key: update.step,
      p_topic_key: update.topic,
      ...(update.item
        ? {
            p_item_key: update.item,
            p_completed: update.completed ?? null,
            p_notes: update.notes ?? null,
          }
        : { p_completed: update.completed }),
    },
    owner,
  );
}

export function getQuestionNotes(
  slug: string,
  step: string,
  topic: string,
  item: string,
  owner: string,
  signal?: AbortSignal,
) {
  return rpc<{ notes: string }>(
    "twc_question_notes",
    {
      p_sheet_slug: slug,
      p_step_key: step,
      p_topic_key: topic,
      p_item_key: item,
    },
    owner,
    signal,
  );
}

export function watchAccountChanges(
  listener: (account: Account | null) => void,
) {
  const timers = new Set<number>();
  const { data } = supabase.auth.onAuthStateChange((event, session) => {
    // The initial query validates the persisted session with getUser(). Run
    // subsequent notifications outside the SDK's auth lock.
    if (event === "INITIAL_SESSION") return;
    const timer = window.setTimeout(() => {
      timers.delete(timer);
      listener(session?.user ? asAccount(session.user) : null);
    }, 0);
    timers.add(timer);
  });
  return () => {
    data.subscription.unsubscribe();
    timers.forEach(window.clearTimeout);
  };
}
