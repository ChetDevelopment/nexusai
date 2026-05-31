import { NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { logger } from "@/lib/utils/logger";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const supabase = createServiceRoleClient();
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

    const { data, error } = await supabase
      .from("payment_sessions")
      .delete()
      .lt("expires_at", sevenDaysAgo)
      .select("id");

    if (error) throw error;

    logger.info({ deleted: data?.length || 0 }, "Session cleanup completed");
    return NextResponse.json({ success: true, deleted: data?.length || 0 });
  } catch (error) {
    logger.error({ error: (error as Error).message }, "Session cleanup failed");
    return NextResponse.json({ error: "Cleanup failed" }, { status: 500 });
  }
}
