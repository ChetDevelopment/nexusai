import { createServiceRoleClient } from "@/lib/supabase/server";

type AuditAction =
  | "user.login"
  | "user.login.failed"
  | "user.logout"
  | "user.register"
  | "user.password_reset"
  | "user.profile_update"
  | "subscription.created"
  | "subscription.cancelled"
  | "subscription.renewed"
  | "subscription.expired"
  | "order.created"
  | "order.paid"
  | "order.refunded"
  | "credentials.viewed"
  | "credentials.updated"
  | "account.assigned"
  | "account.flagged"
  | "admin.login"
  | "admin.action"
  | "admin.user_impersonated"
  | "admin.user_suspended"
  | "admin.bulk_export"
  | "support.ticket_created"
  | "support.ticket_updated";

type AuditSeverity = "info" | "warning" | "critical";

interface AuditLogEntry {
  action: AuditAction;
  severity: AuditSeverity;
  actor_id: string | null;
  target_id?: string;
  metadata?: Record<string, unknown>;
  ip_address?: string;
  user_agent?: string;
}

export async function logAuditEvent(entry: AuditLogEntry) {
  try {
    const supabase = createServiceRoleClient();

    const { error } = await supabase.from("admin_activity_logs").insert({
      action: entry.action,
      severity: entry.severity,
      actor_id: entry.actor_id,
      target_id: entry.target_id || null,
      metadata: entry.metadata || {},
      ip_address: entry.ip_address || null,
      user_agent: entry.user_agent || null,
    });

    if (error) {
      console.error("Failed to log audit event:", error);
    }

    if (entry.severity === "critical") {
      await notifyAdminOfCriticalEvent(entry);
    }
  } catch (err) {
    console.error("Audit logging failed:", err);
  }
}

async function notifyAdminOfCriticalEvent(entry: AuditLogEntry) {
  if (!process.env.ADMIN_EMAIL) return;

  try {
    const { Resend } = await import("resend");
    const resend = new Resend(process.env.RESEND_API_KEY);

    await resend.emails.send({
      from: "NexusAI Security <security@nexusai.app>",
      to: process.env.ADMIN_EMAIL,
      subject: `[CRITICAL] Security Alert: ${entry.action}`,
      html: `
        <h2>Critical Security Event</h2>
        <p><strong>Action:</strong> ${entry.action}</p>
        <p><strong>Actor:</strong> ${entry.actor_id || "Anonymous"}</p>
        <p><strong>Target:</strong> ${entry.target_id || "N/A"}</p>
        <p><strong>Metadata:</strong> ${JSON.stringify(entry.metadata)}</p>
        <p><strong>IP:</strong> ${entry.ip_address || "Unknown"}</p>
        <p><strong>Time:</strong> ${new Date().toISOString()}</p>
      `,
    });
  } catch (err) {
    console.error("Failed to send admin alert:", err);
  }
}

export function createAuditContext(request?: Request) {
  return {
    ip_address: request?.headers.get("x-forwarded-for") || request?.headers.get("x-real-ip") || undefined,
    user_agent: request?.headers.get("user-agent") || undefined,
  };
}
