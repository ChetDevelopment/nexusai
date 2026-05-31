"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Package,
  DollarSign,
  Gift,
  CreditCard,
  ArrowRight,
  TrendingUp,
  Users,
} from "lucide-react";
import type { DashboardStats } from "@/types/business";
import { formatCurrency } from "@/lib/utils/format";
import { formatRelativeTime } from "@/lib/utils/dates";
import { daysRemaining } from "@/lib/utils/dates";
import type { SubscriptionWithProduct } from "@/types/business";
import { useSubscription } from "@/hooks/useSubscription";

export default function DashboardPage() {
  const { user } = useAuth();
  const { subscriptions, loading } = useSubscription();
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      if (!user) return;
      const supabase = createClient();

      const { data: orders } = await supabase
        .from("orders")
        .select("total")
        .eq("user_id", user.id)
        .eq("status", "paid");

      const totalSpent = orders?.reduce((sum, o) => sum + Number(o.total), 0) || 0;

      const { data: referrals } = await supabase
        .from("referrals")
        .select("commission_earned, commission_paid")
        .eq("referrer_id", user.id);

      const totalEarned = referrals?.reduce((sum, r) => sum + Number(r.commission_earned), 0) || 0;
      const totalPaid = referrals?.reduce((sum, r) => sum + Number(r.commission_paid), 0) || 0;

      setStats({
        active_subscriptions: subscriptions.filter((s) => s.status === "active").length,
        total_spent: totalSpent,
        referral_earnings: totalPaid,
        pending_earnings: totalEarned - totalPaid,
      });
    };

    fetchStats();
  }, [user, subscriptions]);

  const activeSubscriptions = subscriptions.filter((s) => s.status === "active");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold">
          Welcome, {user?.user_metadata?.name || user?.email?.split("@")[0] || "there"}
        </h1>
        <p className="text-muted-foreground mt-1">
          Here's an overview of your account
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <div className="text-2xl font-bold">
                {stats?.active_subscriptions || 0}
              </div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats ? formatCurrency(stats.total_spent) : "$0.00"}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Referral Earnings</CardTitle>
            <Gift className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats ? formatCurrency(stats.referral_earnings) : "$0.00"}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pending Earnings</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats ? formatCurrency(stats.pending_earnings) : "$0.00"}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Active Subscriptions</CardTitle>
            <CardDescription>Your currently active plans</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : activeSubscriptions.length === 0 ? (
              <div className="text-center py-8">
                <Package className="mx-auto h-8 w-8 text-muted-foreground mb-3" />
                <p className="text-sm text-muted-foreground mb-4">No active subscriptions yet</p>
                <Button asChild size="sm">
                  <Link href="/shop">
                    Browse Plans
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {activeSubscriptions.slice(0, 5).map((sub) => (
                  <Link
                    key={sub.id}
                    href={`/dashboard/subscriptions`}
                    className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
                        <Package className="h-5 w-5 text-accent" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{sub.product?.name || "Unknown Product"}</p>
                        <p className="text-xs text-muted-foreground">
                          {daysRemaining(sub.current_period_end)} days remaining
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant={
                        sub.status === "active"
                          ? "default"
                          : sub.status === "past_due"
                          ? "destructive"
                          : "secondary"
                      }
                    >
                      {sub.status}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks and shortcuts</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href="/shop">
                <CreditCard className="mr-2 h-4 w-4" />
                Browse New Plans
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href="/dashboard/referrals">
                <Gift className="mr-2 h-4 w-4" />
                Get Referral Link
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href="/dashboard/support">
                <Users className="mr-2 h-4 w-4" />
                Contact Support
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
