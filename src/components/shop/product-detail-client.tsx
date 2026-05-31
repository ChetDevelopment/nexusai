"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  CheckCircle2,
  Star,
  Users,
  ArrowLeft,
  Shield,
  Zap,
  HeadphonesIcon,
} from "lucide-react";
import type { ProductWithVariants } from "@/types/business";
import { formatCurrency, calculateAnnualSavings } from "@/lib/utils/format";
import { PRODUCT_CATEGORY_LABELS } from "@/lib/utils/constants";

interface ProductDetailClientProps {
  product: ProductWithVariants;
}

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  const [annual, setAnnual] = useState(false);

  const sortedVariants = [...(product.variants || [])].sort(
    (a, b) => (a.price_monthly || 0) - (b.price_monthly || 0)
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <Link
        href="/shop"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Shop
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-accent/10">
                <span className="font-heading text-2xl font-bold text-accent">
                  {product.name.charAt(0)}
                </span>
              </div>
              <div>
                <h1 className="font-heading text-3xl font-bold">{product.name}</h1>
                <Badge variant="secondary">
                  {PRODUCT_CATEGORY_LABELS[product.category] || product.category}
                </Badge>
              </div>
            </div>
          </div>

          <p className="text-muted-foreground leading-relaxed">{product.description}</p>

          {product.features.length > 0 && (
            <div>
              <h2 className="font-heading text-lg font-semibold mb-3">What's Included</h2>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {product.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex items-center gap-6 text-sm">
            <div className="flex items-center gap-1.5">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span>{product.subscriber_count.toLocaleString()} subscribers</span>
            </div>
            {product.average_rating > 0 && (
              <div className="flex items-center gap-1.5">
                <Star className="h-4 w-4 fill-gold text-gold" />
                <span>{product.average_rating.toFixed(1)} rating</span>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-24 space-y-4">
            <div className="flex items-center justify-between mb-4">
              <Label htmlFor="billing-toggle">Annual billing</Label>
              <div className="flex items-center gap-2">
                <Switch
                  id="billing-toggle"
                  checked={annual}
                  onCheckedChange={setAnnual}
                />
                <Badge variant="secondary" className="bg-green-500/10 text-green-600">
                  Save 17%
                </Badge>
              </div>
            </div>

            {sortedVariants.map((variant) => {
              const price = annual ? variant.price_annual : variant.price_monthly;
              const savings = variant.price_monthly && variant.price_annual
                ? calculateAnnualSavings(variant.price_monthly, variant.price_annual)
                : null;

              return (
                <Card
                  key={variant.id}
                  className={`relative ${variant.is_most_popular ? "border-accent ring-1 ring-accent" : ""}`}
                >
                  {variant.is_most_popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <Badge className="bg-accent text-accent-foreground">Most Popular</Badge>
                    </div>
                  )}
                  <CardContent className="p-6">
                    <h3 className="font-heading font-semibold mb-2">{variant.name}</h3>
                    {variant.description && (
                      <p className="text-sm text-muted-foreground mb-4">{variant.description}</p>
                    )}

                    <div className="mb-4">
                      {price ? (
                        <div>
                          <span className="text-3xl font-bold">{formatCurrency(price)}</span>
                          <span className="text-muted-foreground">
                            {annual ? "/yr" : "/mo"}
                          </span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">Contact for pricing</span>
                      )}
                      {savings && savings > 0 && (
                        <p className="text-sm text-green-600 mt-1">
                          Save {formatCurrency(savings)}/yr with annual
                        </p>
                      )}
                    </div>

                    {variant.features.length > 0 && (
                      <ul className="space-y-2 mb-6">
                        {variant.features.map((f) => (
                          <li key={f} className="flex items-center gap-2 text-sm">
                            <CheckCircle2 className="h-4 w-4 text-accent shrink-0" />
                            {f}
                          </li>
                        ))}
                      </ul>
                    )}

                    <Button className="w-full" asChild>
                      <Link href={`/checkout?variant_id=${variant.id}`}>
                        Subscribe Now — {formatCurrency(price || 0)}
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              );
            })}

            <div className="space-y-3 pt-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Shield className="h-4 w-4" />
                SSL Secured Checkout
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Zap className="h-4 w-4" />
                Instant Account Delivery
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <HeadphonesIcon className="h-4 w-4" />
                24/7 Customer Support
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
