import { NextResponse } from "next/server";
import { processOutboxBatch } from "@/lib/payment/outbox";
import { logger } from "@/lib/utils/logger";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const processed = await processOutboxBatch(20);
    logger.info({ processed }, "Outbox batch processed");
    return NextResponse.json({ success: true, processed });
  } catch (error) {
    logger.error({ error: (error as Error).message }, "Outbox processing failed");
    return NextResponse.json({ error: "Processing failed" }, { status: 500 });
  }
}
