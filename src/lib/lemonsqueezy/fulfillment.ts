import { createServiceRoleClient } from "@/lib/supabase/server";
import { decrypt, encrypt } from "@/lib/security/encryption";
import type { AccountCredentials } from "@/types/api";

export async function assignAccount(
  subscriptionId: string,
  productId: string
): Promise<{ success: boolean; message: string }> {
  const supabase = createServiceRoleClient();

  const { data: account, error: accountError } = await supabase
    .from("accounts")
    .select("*")
    .eq("product_id", productId)
    .eq("status", "available")
    .order("last_verified_at", { ascending: true, nullsFirst: true })
    .limit(1)
    .single();

  if (accountError || !account) {
    await supabase
      .from("subscriptions")
      .update({ status: "pending" })
      .eq("id", subscriptionId);

    return {
      success: false,
      message: "No accounts available. Subscription is in pending state.",
    };
  }

  const { error: assignError } = await supabase
    .from("account_assignments")
    .insert({
      account_id: account.id,
      subscription_id: subscriptionId,
      assigned_by: "system",
    });

  if (assignError) {
    return { success: false, message: "Failed to assign account" };
  }

  await supabase
    .from("accounts")
    .update({ status: "assigned" })
    .eq("id", account.id);

  await supabase
    .from("subscriptions")
    .update({ status: "active" })
    .eq("id", subscriptionId);

  return { success: true, message: "Account assigned successfully" };
}

export async function revokeAccount(subscriptionId: string): Promise<void> {
  const supabase = createServiceRoleClient();

  const { data: assignment } = await supabase
    .from("account_assignments")
    .select("account_id")
    .eq("subscription_id", subscriptionId)
    .is("revoked_at", null)
    .single();

  if (!assignment) return;

  await supabase
    .from("account_assignments")
    .update({ revoked_at: new Date().toISOString() })
    .eq("subscription_id", subscriptionId)
    .is("revoked_at", null);

  await supabase
    .from("accounts")
    .update({ status: "available" })
    .eq("id", assignment.account_id);
}

export async function getCredentialsForSubscription(
  subscriptionId: string,
  userId: string
): Promise<AccountCredentials | null> {
  const supabase = createServiceRoleClient();

  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("user_id, product_id")
    .eq("id", subscriptionId)
    .single();

  if (!subscription || subscription.user_id !== userId) {
    return null;
  }

  const { data: assignment } = await supabase
    .from("account_assignments")
    .select("account_id")
    .eq("subscription_id", subscriptionId)
    .is("revoked_at", null)
    .single();

  if (!assignment) return null;

  const { data: account } = await supabase
    .from("accounts")
    .select("credential_data")
    .eq("id", assignment.account_id)
    .single();

  if (!account) return null;

  try {
    return JSON.parse(decrypt(account.credential_data)) as AccountCredentials;
  } catch {
    return null;
  }
}

export async function addAccount(
  productId: string,
  credentials: AccountCredentials,
  type: "email_password" | "api_key" | "oauth_token" | "session_cookie" = "email_password"
): Promise<{ success: boolean; id?: string }> {
  const supabase = createServiceRoleClient();

  const encrypted = encrypt(JSON.stringify(credentials));

  const { data, error } = await supabase
    .from("accounts")
    .insert({
      product_id: productId,
      credential_type: type,
      credential_data: encrypted,
      status: "available",
    })
    .select("id")
    .single();

  if (error) return { success: false };
  return { success: true, id: data.id };
}
