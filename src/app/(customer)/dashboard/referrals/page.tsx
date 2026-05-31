"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Gift, Copy, CheckCircle2, Share2, Users, DollarSign } from "lucide-react";
import { formatCurrency } from "@/lib/utils/format";

interface ReferralStats {
  total_referred: number;
  pending_commission: number;
  approved_commission: number;
  paid_out: number;
  referral_link: string;
}

export default function ReferralsPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<ReferralStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    const fetchReferralData = async () => {
      if (!user) return;

      const { data: profile } = await supabase
        .from("users")
        .select("referral_code")
        .eq("id", user.id)
        .single();

      const referralCode = profile?.referral_code;
      const referralLink = referralCode
        ? `${window.location.origin}/register?ref=${referralCode}`
        : "";

      const { data: referrals } = await supabase
        .from("referrals")
        .select("commission_earned, commission_paid, status")
        .eq("referrer_id", user.id);

      const totalReferred = referrals?.length || 0;
      const pendingCommission =
        referrals
          ?.filter((r) => r.status === "pending" || r.status === "converted")
          .reduce((s, r) => s + Number(r.commission_earned), 0) || 0;
      const approvedCommission =
        referrals
          ?.filter((r) => r.status === "paid")
          .reduce((s, r) => s + Number(r.commission_earned), 0) || 0;
      const paidOut =
        referrals?.reduce((s, r) => s + Number(r.commission_paid), 0) || 0;

      setStats({
        total_referred: totalReferred,
        pending_commission: pendingCommission,
        approved_commission: approvedCommission,
        paid_out: paidOut,
        referral_link: referralLink,
      });
      setLoading(false);
    };

    fetchReferralData();
  }, [user, supabase]);

  const copyLink = async () => {
    if (!stats?.referral_link) return;
    await navigator.clipboard.writeText(stats.referral_link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Referral Program</h1>
        <p className="text-muted-foreground mt-1">
          Earn 15% recurring commission for 12 months on every referral
        </p>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">People Referred</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.total_referred || 0}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Pending Commission</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatCurrency(stats?.pending_commission || 0)}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Paid Out</CardTitle>
                <Gift className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatCurrency(stats?.paid_out || 0)}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Your Referral Link</CardTitle>
              <CardDescription>Share this link with friends and earn 15% recurring</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Input value={stats?.referral_link || ""} readOnly className="font-mono text-sm" />
                <Button onClick={copyLink} variant="secondary">
                  {copied ? (
                    <CheckCircle2 className="mr-1 h-4 w-4 text-green-500" />
                  ) : (
                    <Copy className="mr-1 h-4 w-4" />
                  )}
                  {copied ? "Copied!" : "Copy"}
                </Button>
                <Button variant="outline">
                  <Share2 className="mr-1 h-4 w-4" />
                  Share
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
