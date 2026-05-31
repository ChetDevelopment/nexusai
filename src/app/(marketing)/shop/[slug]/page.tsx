import { notFound } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { ProductDetailClient } from "@/components/shop/product-detail-client";
import type { ProductWithVariants } from "@/types/business";

interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { slug } = await params;
  const supabase = await createServerSupabaseClient();

  const { data: product } = await supabase
    .from("products")
    .select(`
      *,
      variants:product_variants(*)
    `)
    .eq("slug", slug)
    .eq("status", "active")
    .single();

  if (!product) {
    notFound();
  }

  return <ProductDetailClient product={product as unknown as ProductWithVariants} />;
}
