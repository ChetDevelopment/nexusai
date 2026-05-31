let resendInstance: unknown = null;

async function getResend() {
  if (!resendInstance) {
    const { Resend } = await import("resend");
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      throw new Error("RESEND_API_KEY environment variable is not set");
    }
    resendInstance = new Resend(apiKey);
  }
  return resendInstance as {
    emails: {
      send: (opts: {
        from: string;
        to: string[];
        subject: string;
        html: string;
        text: string;
        reply_to?: string;
      }) => Promise<{ data: unknown; error: unknown }>;
    };
  };
}

interface SendEmailParams {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  from?: string;
  replyTo?: string;
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}

export async function sendEmail({
  to,
  subject,
  html,
  text,
  from = "NexusAI <hello@nexusai.app>",
  replyTo,
}: SendEmailParams) {
  try {
    const resend = await getResend();
    const { data, error } = await resend.emails.send({
      from,
      to: Array.isArray(to) ? to : [to],
      subject,
      html,
      text: text || stripHtml(html),
      reply_to: replyTo,
    });

    if (error) {
      console.error("Failed to send email:", error);
      return { success: false, error };
    }

    return { success: true, data };
  } catch (err) {
    console.error("Email send error:", err);
    return { success: false, error: err };
  }
}

export async function sendWelcomeEmail(email: string, name: string) {
  return sendEmail({
    to: email,
    subject: "Welcome to NexusAI – Your AI Journey Starts Here",
    html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body style="font-family:Inter,system-ui,sans-serif;background:#f8fafc;padding:40px 20px;">
        <div style="max-width:480px;margin:0 auto;background:#fff;border-radius:12px;padding:40px;box-shadow:0 1px 3px rgba(0,0,0,0.1);">
          <div style="text-align:center;margin-bottom:32px;">
            <h1 style="font-size:24px;font-weight:700;color:#0F172A;margin:0;">NexusAI</h1>
          </div>
          <h2 style="font-size:20px;color:#0F172A;margin:0 0 8px;">Welcome, ${name}!</h2>
          <p style="color:#64748b;line-height:1.6;margin:0 0 24px;">
            You're now part of the NexusAI community. Browse our marketplace to find the perfect AI tools for your workflow — at prices that make sense.
          </p>
          <div style="text-align:center;margin:32px 0;">
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/shop" 
               style="display:inline-block;background:#3B82F6;color:#fff;padding:12px 32px;border-radius:8px;text-decoration:none;font-weight:600;font-size:15px;">
              Browse AI Plans
            </a>
          </div>
          <p style="color:#64748b;font-size:14px;line-height:1.6;margin:0;">
            Need help getting started? Check out our <a href="${process.env.NEXT_PUBLIC_APP_URL}/support" style="color:#3B82F6;">support center</a> or reply to this email.
          </p>
          <hr style="border:none;border-top:1px solid #e2e8f0;margin:24px 0;" />
          <p style="color:#94a3b8;font-size:12px;text-align:center;margin:0;">
            NexusAI Marketplace &mdash; Premium AI Tool Subscriptions
          </p>
        </div>
      </body>
      </html>
    `,
  });
}

export async function sendAccountReadyEmail(
  email: string,
  productName: string,
  dashboardUrl: string
) {
  return sendEmail({
    to: email,
    subject: `Your ${productName} account is ready!`,
    html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body style="font-family:Inter,system-ui,sans-serif;background:#f8fafc;padding:40px 20px;">
        <div style="max-width:480px;margin:0 auto;background:#fff;border-radius:12px;padding:40px;box-shadow:0 1px 3px rgba(0,0,0,0.1);">
          <h2 style="font-size:20px;color:#0F172A;margin:0 0 8px;">Your access is ready! 🎉</h2>
          <p style="color:#64748b;line-height:1.6;margin:0 0 16px;">
            Great news! Your <strong>${productName}</strong> subscription has been activated and your account credentials are ready.
          </p>
          <div style="background:#f1f5f9;border-radius:8px;padding:16px;margin:16px 0;">
            <p style="color:#64748b;font-size:14px;margin:0;">
              ⚠️ For security, view your credentials in your dashboard. Never share them with anyone.
            </p>
          </div>
          <div style="text-align:center;margin:24px 0;">
            <a href="${dashboardUrl}" 
               style="display:inline-block;background:#3B82F6;color:#fff;padding:12px 32px;border-radius:8px;text-decoration:none;font-weight:600;font-size:15px;">
              View My Credentials
            </a>
          </div>
        </div>
      </body>
      </html>
    `,
  });
}

export async function sendPaymentFailedEmail(email: string, productName: string) {
  return sendEmail({
    to: email,
    subject: `Action needed: ${productName} payment failed`,
    html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body style="font-family:Inter,system-ui,sans-serif;background:#f8fafc;padding:40px 20px;">
        <div style="max-width:480px;margin:0 auto;background:#fff;border-radius:12px;padding:40px;box-shadow:0 1px 3px rgba(0,0,0,0.1);">
          <h2 style="font-size:20px;color:#0F172A;margin:0 0 8px;">Payment failed</h2>
          <p style="color:#64748b;line-height:1.6;margin:0 0 16px;">
            We couldn't process your payment for <strong>${productName}</strong>. Your subscription will remain active for now, but please update your payment method to avoid interruption.
          </p>
          <div style="text-align:center;margin:24px 0;">
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/settings" 
               style="display:inline-block;background:#3B82F6;color:#fff;padding:12px 32px;border-radius:8px;text-decoration:none;font-weight:600;font-size:15px;">
              Update Payment Method
            </a>
          </div>
          <p style="color:#94a3b8;font-size:13px;margin:0;">
            Need help? Reply to this email or contact support@nexusai.app
          </p>
        </div>
      </body>
      </html>
    `,
  });
}
