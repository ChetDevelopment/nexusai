"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface AdminState {
  isAdmin: boolean;
  loading: boolean;
  mfaRequired: boolean;
  mfaVerified: boolean;
}

export function useAdmin() {
  const [state, setState] = useState<AdminState>({
    isAdmin: false,
    loading: true,
    mfaRequired: false,
    mfaVerified: false,
  });
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const checkAdmin = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }

      const { data: profile } = await supabase
        .from("users")
        .select("role")
        .eq("id", user.id)
        .single();

      if (!profile || profile.role !== "admin") {
        router.push("/dashboard");
        return;
      }

      const { data: mfaData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      const mfaVerified = mfaData?.currentLevel === "aal2";

      setState({
        isAdmin: true,
        loading: false,
        mfaRequired: true,
        mfaVerified,
      });
    };

    checkAdmin();
  }, [supabase, router]);

  return state;
}
