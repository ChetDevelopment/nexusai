import { NextResponse } from "next/server";
import { processPendingPayments, expireStalePayments } from "@/lib/payment/worker";
import { logger } from "@/lib/utils/logger";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const paymentResult = await processPendingPayments();
    const expiredCount = await expireStalePayments();

    logger.info(
      { processed: paymentResult.processed, fulfilled: paymentResult.fulfilled, expired: expiredCount },
      "Payment worker completed"
    );

    return NextResponse.json({
      success: true,
      ...paymentResult,
      expired: expiredCount,
    });
  } catch (error) {
    logger.error({ error: (error as Error).message }, "Payment worker failed");
    return NextResponse.json({ error: "Worker failed" }, { status: 500 });
  }
}
