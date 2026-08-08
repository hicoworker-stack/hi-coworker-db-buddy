import { supabase } from "@/integrations/supabase/client";

/**
 * Retrieves the registered user's email address from Supabase Session,
 * local user profiles, diagnostic inputs, or drafts.
 */
export async function getRegisteredUserEmail(problemId?: string): Promise<string | null> {
  // 1. Check active Supabase session
  try {
    const { data: sd } = await supabase.auth.getSession();
    if (sd?.session?.user?.email && sd.session.user.email.includes("@")) {
      return sd.session.user.email.trim();
    }

    // Check perfiles table if session user ID exists
    const userId = sd?.session?.user?.id;
    if (userId) {
      const { data: prof } = await supabase
        .from("perfiles")
        .select("email")
        .eq("id", userId)
        .maybeSingle();

      if (prof?.email && prof.email.includes("@")) {
        return prof.email.trim();
      }
    }
  } catch {
    // ignore
  }

  // 2. Check problem owner if problemId is provided
  if (problemId) {
    try {
      const { data: prob } = await supabase
        .from("problemas")
        .select("empresa_id")
        .eq("id", problemId)
        .maybeSingle();

      if (prob?.empresa_id) {
        const { data: prof } = await supabase
          .from("perfiles")
          .select("email")
          .eq("id", prob.empresa_id)
          .maybeSingle();

        if (prof?.email && prof.email.includes("@")) {
          return prof.email.trim();
        }
      }
    } catch {
      // ignore
    }
  }

  if (typeof window !== "undefined") {
    // 3. Direct keys in localStorage or sessionStorage
    try {
      const directKeys = [
        "hi_coworker_registered_email",
        "hi_coworker_user_email",
        "registered_user_email",
      ];
      for (const key of directKeys) {
        const val = localStorage.getItem(key) || sessionStorage.getItem(key);
        if (val && val.includes("@")) {
          return val.trim();
        }
      }
    } catch {
      // ignore
    }

    // 4. Last diagnostic input
    try {
      const lastInputRaw =
        sessionStorage.getItem("hi_coworker_last_diagnostic_input") ||
        localStorage.getItem("hi_coworker_last_diagnostic_input");
      if (lastInputRaw) {
        const parsed = JSON.parse(lastInputRaw);
        if (parsed?.email && String(parsed.email).includes("@")) {
          return String(parsed.email).trim();
        }
      }
    } catch {
      // ignore
    }

    // 5. Draft input
    try {
      const draftRaw = localStorage.getItem("hi_coworker_diagnostico_draft_v1");
      if (draftRaw) {
        const parsed = JSON.parse(draftRaw);
        if (parsed?.data?.email && String(parsed.data.email).includes("@")) {
          return String(parsed.data.email).trim();
        }
      }
    } catch {
      // ignore
    }

    // 6. Mock session
    try {
      const mockSessionRaw = localStorage.getItem("sb-mock-session");
      if (mockSessionRaw) {
        const parsed = JSON.parse(mockSessionRaw);
        if (parsed?.user?.email && String(parsed.user.email).includes("@")) {
          return String(parsed.user.email).trim();
        }
      }
    } catch {
      // ignore
    }
  }

  return null;
}
