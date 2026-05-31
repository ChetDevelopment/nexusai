"use client";

import Link from "next/link";
import { useSubscription } from "@/hooks/useSubscription";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Package, AlertCircle, ExternalLink } from "lucide-react";
import { formatCurrency } from "@/lib/utils/format";
import { formatDate, formatRelativeTime, daysRemaining } from "@/lib/utils/dates";

const statusColorMap: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  active: "default",
  pending: "secondary",
  cancelled: "outline",
  expired: "destructive",
  past_due: "destructive",
  paused: "secondary",
};

export default function SubscriptionsPage() {
  const { subscriptions, loading } = useSubscription();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold">My Subscriptions</h1>
          <p className="text-muted-foreground mt-1">Manage your active and past subscriptions</p>
        </div>
        <Button asChild>
          <Link href="/shop">Browse Plans</Link>
        </Button>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      ) : subscriptions.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-12">
            <Package className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="font-heading text-lg font-semibold mb-2">No subscriptions yet</h3>
            <p className="text-muted-foreground mb-6">Choose from our AI tools to get started</p>
            <Button asChild>
              <Link href="/shop">Browse AI Plans</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {subscriptions.map((sub) => (
            <Card key={sub.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10">
                      <Package className="h-6 w-6 text-accent" />
                    </div>
                    <div>
                      <h3 className="font-heading font-semibold">
                        {sub.product?.name || "Unknown Product"}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {sub.variant?.name || "Standard"} — {sub.billing_interval}
                      </p>
                    </div>
                  </div>
                  <Badge variant={statusColorMap[sub.status] || "secondary"}>
                    {sub.status}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 text-sm">
                  <div>
                    <p className="text-muted-foreground">Started</p>
                    <p className="font-medium">{formatDate(sub.current_period_start)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Renewal</p>
                    <p className="font-medium">{formatDate(sub.current_period_end)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Days Remaining</p>
                    <p className="font-medium">{daysRemaining(sub.current_period_end)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Amount</p>
                    <p className="font-medium">
                      {sub.variant?.price_monthly
                        ? formatCurrency(sub.variant.price_monthly) + "/mo"
                        : "—"}
                    </p>
                  </div>
                </div>

                {sub.status === "past_due" && (
                  <div className="mt-4 flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                    <AlertCircle className="h-4 w-4" />
                    Payment failed. Please update your payment method.
                  </div>
                )}

                <div className="flex items-center gap-3 mt-4 pt-4 border-t">
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/dashboard/accounts`}>
                      <ExternalLink className="mr-1 h-3 w-3" />
                      View Credentials
                    </Link>
                  </Button>
                  {sub.status === "active" && (
                    <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                      Cancel
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
