import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import {
  isPublicSupabaseKey,
  isSupabaseProjectUrl,
} from "./src/api/account-config.ts";

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const provider =
    env.VITE_ACCOUNT_PROVIDER || (env.VITE_SUPABASE_URL ? "supabase" : "api");
  const keys = [
    env.VITE_SUPABASE_PUBLISHABLE_KEY,
    env.VITE_SUPABASE_ANON_KEY,
  ].filter(Boolean);
  if (keys.some((key) => !isPublicSupabaseKey(key.trim())))
    throw new Error(
      "Use only a Supabase publishable or public anon key. Secret/service-role keys must never enter the frontend.",
    );
  if (!["api", "supabase", "disabled"].includes(provider))
    throw new Error(
      "VITE_ACCOUNT_PROVIDER must be api, supabase, or disabled.",
    );
  if (
    command === "build" &&
    provider === "supabase" &&
    (!isSupabaseProjectUrl(env.VITE_SUPABASE_URL || "") ||
      !keys.length ||
      !env.VITE_GOOGLE_CLIENT_ID?.trim())
  )
    throw new Error(
      "Supabase account builds require VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, and VITE_GOOGLE_CLIENT_ID.",
    );
  return {
    // Relative assets work at both /thewhitecoder/ and the custom domain root.
    base: env.VITE_STATIC_SITE === "1" ? "./" : "/",
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      headers: { "Referrer-Policy": "no-referrer-when-downgrade" },
      proxy: { "/api": "http://127.0.0.1:8000" },
    },
  };
});
