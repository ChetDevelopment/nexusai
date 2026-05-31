import { NextResponse } from "next/server";
import { createServerSupabaseClient, getCurrentUser } from "@/lib/supabase/server";
import { decrypt } from "@/lib/security/encryption";
import { logAuditEvent } from "@/lib/security/audit";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { subscriptionId } = await request.json();
  if (!subscriptionId) {
    return NextResponse.json({ error: "subscriptionId is required" }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();

  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("user_id, product_id")
    .eq("id", subscriptionId)
    .single();

  if (!subscription || subscription.user_id !== user.id) {
    return NextResponse.json({ error: "Subscription not found" }, { status: 404 });
  }

  const { data: assignment } = await supabase
    .from("account_assignments")
    .select("account_id")
    .eq("subscription_id", subscriptionId)
    .is("revoked_at", null)
    .single();

  if (!assignment) {
    return NextResponse.json({ credentials: null });
  }

  const { data: account } = await supabase
    .from("accounts")
    .select("credential_data")
    .eq("id", assignment.account_id)
    .single();

  if (!account) {
    return NextResponse.json({ credentials: null });
  }

  try {
    const decrypted = decrypt(account.credential_data);
    const credentials = JSON.parse(decrypted);

    await logAuditEvent({
      action: "credentials.viewed",
      severity: "info",
      actor_id: user.id,
      target_id: subscriptionId,
      metadata: { product_id: subscription.product_id },
      ip_address: request.headers.get("x-forwarded-for") || undefined,
      user_agent: request.headers.get("user-agent") || undefined,
    });

    return NextResponse.json({ credentials });
  } catch {
    return NextResponse.json({ error: "Failed to decrypt credentials" }, { status: 500 });
  }
}
