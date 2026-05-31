"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Key,
  Eye,
  EyeOff,
  Copy,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import { useSubscription } from "@/hooks/useSubscription";
import type { AccountCredentials } from "@/types/api";

interface CredentialDisplay {
  subscriptionId: string;
  productName: string;
  credentials: Record<string, string> | null;
  revealed: boolean;
}

export default function AccountsPage() {
  const { user } = useAuth();
  const { subscriptions, loading } = useSubscription();
  const [credentialDisplays, setCredentialDisplays] = useState<CredentialDisplay[]>([]);
  const [loadingCreds, setLoadingCreds] = useState<Set<string>>(new Set());
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeSubs = subscriptions.filter(
    (s) => s.status === "active" || s.status === "past_due"
  );

  const revealCredentials = async (subId: string) => {
    if (!user) return;
    setLoadingCreds((prev) => new Set(prev).add(subId));

    try {
      const response = await fetch("/api/accounts/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscriptionId: subId }),
      });
      const data = await response.json();

      setCredentialDisplays((prev) =>
        prev.map((d) =>
          d.subscriptionId === subId
            ? { ...d, revealed: !d.revealed, credentials: data.credentials || null }
            : d
        )
      );
    } catch {
      setCredentialDisplays((prev) =>
        prev.map((d) =>
          d.subscriptionId === subId
            ? { ...d, revealed: false, credentials: null }
            : d
        )
      );
    }

    setLoadingCreds((prev) => {
      const next = new Set(prev);
      next.delete(subId);
      return next;
    });
  };

  useEffect(() => {
    if (activeSubs.length > 0) {
      setCredentialDisplays(
        activeSubs.map((sub) => ({
          subscriptionId: sub.id,
          productName: sub.product?.name || "Unknown",
          credentials: null,
          revealed: false,
        }))
      );
    }
  }, [subscriptions]);

  const copyToClipboard = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">My Accounts</h1>
        <p className="text-muted-foreground mt-1">View credentials for your active subscriptions</p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-40 w-full" />
          ))}
        </div>
      ) : activeSubs.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-12">
            <Key className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="font-heading text-lg font-semibold mb-2">No active subscriptions</h3>
            <p className="text-muted-foreground">Subscribe to a plan to access your credentials</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {credentialDisplays.map((display) => (
            <Card key={display.subscriptionId}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>{display.productName}</CardTitle>
                    <CardDescription>Account Credentials</CardDescription>
                  </div>
                  <Button
                    variant={display.revealed ? "outline" : "default"}
                    size="sm"
                    onClick={() => revealCredentials(display.subscriptionId)}
                    disabled={loadingCreds.has(display.subscriptionId)}
                  >
                    {display.revealed ? (
                      <>
                        <EyeOff className="mr-1 h-4 w-4" />
                        Hide
                      </>
                    ) : (
                      <>
                        <Eye className="mr-1 h-4 w-4" />
                        Reveal
                      </>
                    )}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {display.revealed && display.credentials ? (
                  <div className="space-y-3">
                    {Object.entries(display.credentials).map(([key, value]) => (
                      <div
                        key={key}
                        className="flex items-center justify-between rounded-lg border p-3"
                      >
                        <div>
                          <p className="text-xs text-muted-foreground capitalize">
                            {key.replace(/_/g, " ")}
                          </p>
                          <p className="font-mono text-sm">{value}</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyToClipboard(value, `${display.subscriptionId}-${key}`)}
                        >
                          {copiedId === `${display.subscriptionId}-${key}` ? (
                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    ))}
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        Never share your credentials. We'll never ask for your password.
                      </AlertDescription>
                    </Alert>
                  </div>
                ) : display.revealed && !display.credentials ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>Credentials not available yet. Contact support if this persists.</p>
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Key className="mx-auto h-8 w-8 mb-3" />
                    <p>Click "Reveal" to view your credentials</p>
                    <p className="text-xs mt-1">You may be prompted to re-authenticate</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
