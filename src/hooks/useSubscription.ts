"use client";

import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";
import type { SubscriptionWithProduct } from "@/types/business";

export function useSubscription() {
  const [subscriptions, setSubscriptions] = useState<SubscriptionWithProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    const fetchSubscriptions = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setSubscriptions([]);
          setLoading(false);
          return;
        }

        const { data, error: fetchError } = await supabase
          .from("subscriptions")
          .select(`
            *,
            product:products(name, slug, logo_url, category),
            variant:product_variants(name, price_monthly, price_annual)
          `)
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        if (fetchError) throw fetchError;
        setSubscriptions(data as unknown as SubscriptionWithProduct[]);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch subscriptions");
      } finally {
        setLoading(false);
      }
    };

    fetchSubscriptions();

    const channel = supabase
      .channel("subscriptions_changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "subscriptions" },
        fetchSubscriptions
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  return { subscriptions, loading, error };
}
