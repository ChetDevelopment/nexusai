import { createServerSupabaseClient } from "@/lib/supabase/server";
import { ShopClient } from "@/components/shop/shop-client";
import type { ProductWithVariants } from "@/types/business";
import type { Database } from "@/types/database";

export default async function ShopPage() {
  const supabase = await createServerSupabaseClient();

  const { data: products } = await supabase
    .from("products")
    .select(`
      *,
      variants:product_variants(*)
    `)
    .eq("status", "active")
    .order("sort_order", { ascending: true });

  return <ShopClient products={products as unknown as ProductWithVariants[] | null} />;
}
