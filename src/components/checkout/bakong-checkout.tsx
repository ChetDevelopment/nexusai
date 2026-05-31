"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  Smartphone,
  Shield,
  XCircle,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils/format";

interface CheckoutData {
  paymentRef: string;
  qrDataUrl: string;
  md5Hash: string;
  amount: number;
  currency: string;
  expiresAt: string;
  variant: {
    name: string;
    productName: string;
  };
}

export function BakongCheckout() {
  const router = useRouter();
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [checkout, setCheckout] = useState<CheckoutData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<"pending" | "paid" | "expired" | "failed">("pending");
  const [timeLeft, setTimeLeft] = useState(1800);
  const [copied, setCopied] = useState(false);

  const params = typeof window !== "undefined"
    ? new URLSearchParams(window.location.search)
    : null;
  const variantId = params?.get("variant_id");

  const createCheckout = useCallback(async () => {
    if (!variantId) {
      setError("No product selected");
      setLoading(false);
      return;
    }
    try {
      const res = await fetch("/api/bakong/create-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ variantId }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Checkout failed"); setLoading(false); return; }
      setCheckout(data);
      setTimeLeft(Math.max(0, Math.floor((new Date(data.expiresAt).getTime() - Date.now()) / 1000)));
      setLoading(false);
    } catch {
      setError("Network error");
      setLoading(false);
    }
  }, [variantId]);

  useEffect(() => { createCheckout(); }, [createCheckout]);

  // Countdown
  useEffect(() => {
    if (!checkout || paymentStatus !== "pending") return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) { clearInterval(timer); setPaymentStatus("expired"); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [checkout, paymentStatus]);

  // Poll verification via MD5
  useEffect(() => {
    if (!checkout || paymentStatus !== "pending") return;

    pollingRef.current = setInterval(async () => {
      try {
        const res = await fetch("/api/bakong/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ paymentRef: checkout.paymentRef }),
        });
        const data = await res.json();

        if (data.status === "PAID") {
          setPaymentStatus("paid");
          if (pollingRef.current) clearInterval(pollingRef.current);
          setTimeout(() => { router.push("/dashboard/accounts"); router.refresh(); }, 2500);
        }
      } catch { /* retry */ }
    }, 3000); // poll every 3s

    return () => { if (pollingRef.current) clearInterval(pollingRef.current); };
  }, [checkout, paymentStatus, router]);

  const formatTime = (s: number) =>
    `${Math.floor(s / 60).toString().padStart(2, "0")}:${(s % 60).toString().padStart(2, "0")}`;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-accent mb-4" />
          <p className="text-muted-foreground">Preparing KHQR payment...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <XCircle className="mx-auto h-12 w-12 text-destructive mb-4" />
            <h2 className="font-heading text-xl font-semibold mb-2">Error</h2>
            <p className="text-muted-foreground mb-6">{error}</p>
            <Button onClick={() => router.push("/shop")}>Back to Shop</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (paymentStatus === "paid") {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10 mb-6">
              <CheckCircle2 className="h-8 w-8 text-green-600" />
            </div>
            <h2 className="font-heading text-2xl font-bold mb-2">Payment Successful!</h2>
            <p className="text-muted-foreground mb-6">Redirecting to your dashboard...</p>
            <Progress value={100} className="mb-4" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (paymentStatus === "expired") {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <Clock className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h2 className="font-heading text-xl font-semibold mb-2">Payment Expired</h2>
            <p className="text-muted-foreground mb-6">The payment window has closed.</p>
            <Button onClick={() => router.push("/shop")}>Back to Shop</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12 bg-muted/30">
      <div className="w-full max-w-lg space-y-6">
        <div className="text-center">
          <h1 className="font-heading text-2xl font-bold mb-2">Scan to Pay</h1>
          <p className="text-muted-foreground">
            Open your Bakong or banking app and scan the QR code
          </p>
        </div>

        <Card>
          <CardContent className="p-6 text-center">
            <div className="flex items-center justify-center gap-2 mb-3">
              <Badge variant="secondary" className="bg-accent/10 text-accent">
                <Smartphone className="mr-1 h-3 w-3" />
                KHQR
              </Badge>
              <Badge variant="outline">{checkout?.currency}</Badge>
            </div>

            <div className="mx-auto w-64 h-64 bg-white rounded-xl p-4 mb-4 flex items-center justify-center shadow-sm border">
              {checkout?.qrDataUrl ? (
                <img src={checkout.qrDataUrl} alt="KHQR" className="w-full h-full object-contain" />
              ) : (
                <Loader2 className="h-8 w-8 animate-spin" />
              )}
            </div>

            <div className="space-y-1">
              <div className="text-2xl font-bold">{formatCurrency(checkout?.amount || 0)}</div>
              <p className="text-sm text-muted-foreground">
                {checkout?.variant.productName} — {checkout?.variant.name}
              </p>
            </div>

            <Separator className="my-4" />

            <div className="flex items-center justify-center gap-2 text-sm">
              <Clock className={`h-4 w-4 ${timeLeft < 300 ? "text-destructive" : "text-muted-foreground"}`} />
              <span className={timeLeft < 300 ? "text-destructive font-medium" : "text-muted-foreground"}>
                {formatTime(timeLeft)}
              </span>
            </div>
            <Progress
              value={(timeLeft / 1800) * 100}
              className={`mt-2 ${timeLeft < 300 ? "bg-destructive/20" : ""}`}
            />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Reference</span>
              <button onClick={async () => {
                if (!checkout) return;
                await navigator.clipboard.writeText(checkout.paymentRef);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }} className="flex items-center gap-1 font-mono text-xs text-accent hover:underline">
                {checkout?.paymentRef.slice(0, 16)}...
                {copied ? <CheckCircle2 className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3" />}
              </button>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Status</span>
              <span className="flex items-center gap-1 text-amber-600 font-medium">
                <Clock className="h-3 w-3" />
                Awaiting Payment
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Auto-confirm</span>
              <span className="text-green-600 text-xs">Active (3s polling)</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 space-y-2">
            <h3 className="text-sm font-medium">How to pay:</h3>
            <ol className="text-sm text-muted-foreground space-y-1.5 list-decimal list-inside">
              <li>Open your banking app (Bakong, ACLEDA, Wing, etc.)</li>
              <li>Select {"\"Scan QR\""} or {"\"KHQR Payment\""}</li>
              <li>Scan the QR code above</li>
              <li>Confirm and complete payment</li>
              <li>Your subscription activates automatically</li>
            </ol>
            <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2">
              <Shield className="h-3 w-3" />
              Secured by Bakong KHQR · Auto-detected via MD5
            </div>
          </CardContent>
        </Card>

        <div className="text-center">
          <Button variant="ghost" onClick={() => router.push("/shop")}>Cancel</Button>
        </div>
      </div>
    </div>
  );
}
