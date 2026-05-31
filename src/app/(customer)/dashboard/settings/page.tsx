"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertCircle, Loader2, CheckCircle2, ExternalLink } from "lucide-react";
import { updateProfileSchema, updatePasswordSchema } from "@/lib/security/validation";

interface NotificationPrefs {
  email_subscription_confirmations: boolean;
  email_renewal_reminders: boolean;
  email_payment_failures: boolean;
  email_promotions: boolean;
  email_security_alerts: boolean;
  email_support_updates: boolean;
}

export default function SettingsPage() {
  const { user } = useAuth();
  const supabase = createClient();

  const [name, setName] = useState(user?.user_metadata?.name || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [notifPrefs, setNotifPrefs] = useState<NotificationPrefs>({
    email_subscription_confirmations: true,
    email_renewal_reminders: true,
    email_payment_failures: true,
    email_promotions: false,
    email_security_alerts: true,
    email_support_updates: true,
  });

  useEffect(() => {
    const fetchNotifPrefs = async () => {
      if (!user) return;
      const { data } = await supabase
        .from("notification_preferences")
        .select("*")
        .eq("user_id", user.id)
        .single();
      if (data) {
        setNotifPrefs({
          email_subscription_confirmations: data.email_subscription_confirmations,
          email_renewal_reminders: data.email_renewal_reminders,
          email_payment_failures: data.email_payment_failures,
          email_promotions: data.email_promotions,
          email_security_alerts: data.email_security_alerts,
          email_support_updates: data.email_support_updates,
        });
      }
    };
    fetchNotifPrefs();
  }, [user, supabase]);

  const updateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const result = updateProfileSchema.safeParse({ name });
    if (!result.success) {
      setError(result.error.errors[0].message);
      return;
    }

    setSaving(true);
    const { error: updateError } = await supabase
      .from("users")
      .update({ name: result.data.name })
      .eq("id", user?.id);

    if (updateError) {
      setError(updateError.message);
    } else {
      setSuccess("Profile updated successfully");
    }
    setSaving(false);
  };

  const updatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const result = updatePasswordSchema.safeParse({
      currentPassword,
      newPassword,
      confirmNewPassword,
    });
    if (!result.success) {
      setError(result.error.errors[0].message);
      return;
    }

    setSaving(true);
    const { error: updateError } = await supabase.auth.updateUser({
      password: result.data.newPassword,
    });

    if (updateError) {
      setError(updateError.message);
    } else {
      setSuccess("Password updated successfully");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    }
    setSaving(false);
  };

  const updateNotificationPrefs = async (key: keyof NotificationPrefs, value: boolean) => {
    if (!user) return;
    setNotifPrefs((prev) => ({ ...prev, [key]: value }));

    const { error: updateError } = await supabase
      .from("notification_preferences")
      .upsert({
        user_id: user.id,
        [key]: value,
      })
      .eq("user_id", user.id);

    if (updateError) {
      setError("Failed to update notification preferences");
      setNotifPrefs((prev) => ({ ...prev, [key]: !value }));
    }
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="font-heading text-2xl font-bold">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your account settings and preferences</p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {success && (
        <Alert className="bg-green-500/10 text-green-600 border-green-500/20">
          <CheckCircle2 className="h-4 w-4" />
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="profile">
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Profile</CardTitle>
              <CardDescription>Update your personal information</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={updateProfile} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input value={user?.email || ""} disabled />
                  <p className="text-xs text-muted-foreground">Email cannot be changed</p>
                </div>
                <Button type="submit" disabled={saving}>
                  {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Save Changes
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Change Password</CardTitle>
              <CardDescription>Update your account password</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={updatePassword} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Current Password</Label>
                  <Input id="currentPassword" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newPassword">New Password</Label>
                  <Input id="newPassword" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmNewPassword">Confirm New Password</Label>
                  <Input id="confirmNewPassword" type="password" value={confirmNewPassword} onChange={(e) => setConfirmNewPassword(e.target.value)} />
                </div>
                <Button type="submit" disabled={saving}>
                  {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Update Password
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Two-Factor Authentication</CardTitle>
              <CardDescription>Add an extra layer of security to your account</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Two-factor authentication is not yet enabled. When enabled, you'll need a code from your authenticator app in addition to your password.
              </p>
              <Button variant="outline" disabled>Enable 2FA (Coming Soon)</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Email Notifications</CardTitle>
              <CardDescription>Choose which emails you receive from us</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { key: "email_subscription_confirmations" as const, label: "Subscription Confirmations", desc: "When you subscribe or purchase a new plan" },
                { key: "email_renewal_reminders" as const, label: "Renewal Reminders", desc: "7 days and 1 day before your subscription renews" },
                { key: "email_payment_failures" as const, label: "Payment Failures", desc: "When a payment method fails" },
                { key: "email_security_alerts" as const, label: "Security Alerts", desc: "New login from unknown device or location" },
                { key: "email_support_updates" as const, label: "Support Updates", desc: "Updates on your support tickets" },
                { key: "email_promotions" as const, label: "Promotions & Offers", desc: "Special deals, new products, and promotions" },
              ].map((notif) => (
                <div key={notif.key} className="flex items-center justify-between rounded-lg border p-4">
                  <div>
                    <p className="text-sm font-medium">{notif.label}</p>
                    <p className="text-xs text-muted-foreground">{notif.desc}</p>
                  </div>
                  <Switch
                    checked={notifPrefs[notif.key]}
                    onCheckedChange={(checked) => updateNotificationPrefs(notif.key, checked)}
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="billing" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Billing Information</CardTitle>
              <CardDescription>Manage your payment methods and billing details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Your billing is managed through Lemon Squeezy, our secure payment processor.
              </p>
              <Button variant="outline" asChild>
                <a
                  href="#"
                  className="inline-flex items-center gap-2"
                  onClick={(e) => {
                    e.preventDefault();
                  }}
                >
                  <ExternalLink className="h-4 w-4" />
                  Manage Billing (Lemon Squeezy)
                </a>
              </Button>
              <Separator />
              <div>
                <h3 className="text-sm font-medium mb-2">Billing History</h3>
                <p className="text-xs text-muted-foreground">View your past invoices and receipts in the Order History section.</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-destructive">Danger Zone</CardTitle>
              <CardDescription>Irreversible account actions</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full justify-start" asChild>
                <a href="/dashboard/settings/export">Export My Data (GDPR)</a>
              </Button>
              <Button variant="destructive" className="w-full justify-start">
                Deactivate Account
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
