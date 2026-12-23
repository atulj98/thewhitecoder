export function isPublicSupabaseKey(value: string): boolean {
  if (value.startsWith("sb_publishable_") && value.length > 15) return true;
  // Older projects use a JWT-shaped public anon key. A service-role key must
  // never be embedded in the browser bundle, even if account UI is disabled.
  try {
    const payload = value.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(payload)).role === "anon";
  } catch {
    return false;
  }
}

export function isSupabaseProjectUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      !url.username &&
      !url.password &&
      !url.search &&
      !url.hash &&
      url.pathname === "/" &&
      (url.protocol === "https:" ||
        (url.protocol === "http:" &&
          ["localhost", "127.0.0.1"].includes(url.hostname)))
    );
  } catch {
    return false;
  }
}
