import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    env: {
      // Tests must never inherit a developer's live Supabase project settings.
      VITE_ACCOUNT_PROVIDER: "api",
      VITE_SUPABASE_URL: "",
      VITE_SUPABASE_PUBLISHABLE_KEY: "",
      VITE_SUPABASE_ANON_KEY: "",
      VITE_GOOGLE_CLIENT_ID: "workspace-test-client",
      VITE_API_BASE_URL: "",
      VITE_STATIC_SITE: "0",
    },
  },
});
