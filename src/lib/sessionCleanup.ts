import { supabase } from "@/integrations/supabase/client";

/**
 * All localStorage / sessionStorage keys that may contain user-specific data.
 * Kept in one place so every logout path removes exactly the same set of keys.
 */
const USER_STORAGE_KEYS = [
  // Mock client session
  "sb-mock-session",
  // Mock table data (client-side only, no real Supabase)
  "sb-mock-table-perfiles",
  "sb-mock-table-problemas",
  "sb-mock-table-builders",
  "sb-mock-table-solicitudes",
  // User identity helpers
  "hi_coworker_local_user_id",
  "hi_coworker_registered_email",
  "hi_coworker_user_email",
  "registered_user_email",
  // Diagnostic / onboarding drafts
  "hi_coworker_last_diagnostic_input",
  "hi_coworker_last_business_name",
  "hi_coworker_diagnostico_draft_v1",
  // Builder onboarding draft
  "hicoworker_builder_draft_v1",
] as const;

/**
 * Performs a complete, safe logout:
 *  1. Signs out from Supabase Auth (invalidates the JWT server-side).
 *  2. Removes every user-scoped key from localStorage so no data from
 *     the previous user can bleed into the next session.
 *  3. Redirects to /login.
 *
 * Use this function in ALL logout buttons / handlers across the app.
 * Never inline the logout logic — always call this instead.
 */
export async function cleanupUserSession(): Promise<void> {
  try {
    await supabase.auth.signOut();
  } catch {
    // Ignore sign-out errors — we still want to clear local state.
  }

  if (typeof window !== "undefined") {
    // Remove every user-scoped key (never setItem("none") — that leaves stale data)
    for (const key of USER_STORAGE_KEYS) {
      try {
        localStorage.removeItem(key);
      } catch {
        // ignore
      }
    }

    // Also clear sessionStorage keys used during onboarding
    const SESSION_STORAGE_KEYS = [
      "hi_coworker_last_diagnostic_input",
      "hi_coworker_last_business_name",
    ];
    for (const key of SESSION_STORAGE_KEYS) {
      try {
        sessionStorage.removeItem(key);
      } catch {
        // ignore
      }
    }

    window.location.assign("/login");
  }
}
