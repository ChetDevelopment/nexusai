"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Search,
  Users,
  Star,
  ArrowRight,
  ChevronRight,
  Package,
} from "lucide-react";
import type { ProductWithVariants } from "@/types/business";
import { formatCurrency, formatCompactNumber } from "@/lib/utils/format";
import { PRODUCT_CATEGORY_LABELS } from "@/lib/utils/constants";

const categories = ["all", "productivity", "creative", "research", "code", "video", "audio"];

interface ShopClientProps {
  products: ProductWithVariants[] | null;
}

export function ShopClient({ products }: ShopClientProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  const filtered = (products || []).filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === "all" || p.category === category;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-bold">AI Tools Marketplace</h1>
        <p className="text-muted-foreground mt-2">
          Browse our curated selection of premium AI tools
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search AI tools..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <Tabs value={category} onValueChange={setCategory} className="mb-8">
        <TabsList className="w-full flex-wrap h-auto">
          {categories.map((cat) => (
            <TabsTrigger key={cat} value={cat} className="capitalize">
              {PRODUCT_CATEGORY_LABELS[cat] || cat}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <Package className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="font-heading text-lg font-semibold mb-2">No tools found</h3>
          <p className="text-muted-foreground">
            Try adjusting your search or filter criteria
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((product) => {
            const monthlyPrice = product.variants?.[0]?.price_monthly;

            return (
              <Link key={product.id} href={`/shop/${product.slug}`}>
                <Card className="group h-full hover:shadow-lg transition-all">
                  <CardContent className="p-6 flex flex-col h-full">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10">
                          <span className="font-heading text-lg font-bold text-accent">
                            {product.name.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <h3 className="font-heading font-semibold">{product.name}</h3>
                          <Badge variant="secondary" className="mt-1 text-xs">
                            {PRODUCT_CATEGORY_LABELS[product.category] || product.category}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">
                      {product.description}
                    </p>

                    <div className="flex items-center justify-between mt-auto pt-4 border-t">
                      <div className="space-y-1">
                        {monthlyPrice ? (
                          <div className="text-lg font-bold">
                            {formatCurrency(monthlyPrice)}
                            <span className="text-sm font-normal text-muted-foreground">/mo</span>
                          </div>
                        ) : (
                          <div className="text-sm text-muted-foreground">Contact for pricing</div>
                        )}
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            {formatCompactNumber(product.subscriber_count)}
                          </span>
                          {product.average_rating > 0 && (
                            <span className="flex items-center gap-1">
                              <Star className="h-3 w-3 fill-gold text-gold" />
                              {product.average_rating.toFixed(1)}
                            </span>
                          )}
                        </div>
                      </div>
                      <Button variant="ghost" size="sm" className="group-hover:translate-x-0.5 transition-transform">
                        View Plans
                        <ChevronRight className="ml-1 h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
