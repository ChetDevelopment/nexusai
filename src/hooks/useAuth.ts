"use client";

import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface AuthState {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    loading: true,
    isAdmin: false,
  });
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from("users")
          .select("role")
          .eq("id", user.id)
          .single();

        setState({
          user,
          loading: false,
          isAdmin: profile?.role === "admin",
        });
      } else {
        setState({ user: null, loading: false, isAdmin: false });
      }
    };

    getUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session?.user) {
          const { data: profile } = await supabase
            .from("users")
            .select("role")
            .eq("id", session.user.id)
            .single();

          setState({
            user: session.user,
            loading: false,
            isAdmin: profile?.role === "admin",
          });
        } else {
          setState({ user: null, loading: false, isAdmin: false });
        }
      }
    );

    return () => subscription.unsubscribe();
  }, [supabase]);

  const signOut = async () => {
    await supabase.auth.signOut();
    setState({ user: null, loading: false, isAdmin: false });
    router.push("/");
  };

  return {
    user: state.user,
    loading: state.loading,
    isAdmin: state.isAdmin,
    signOut,
  };
}
