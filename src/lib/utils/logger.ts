import pino from "pino";

const isProduction = process.env.NODE_ENV === "production";

export const logger = pino({
  level: process.env.LOG_LEVEL || (isProduction ? "info" : "debug"),
  transport: isProduction
    ? undefined
    : {
        target: "pino/file",
        options: { destination: 1 },
      },
  redact: {
    paths: [
      "BAKONG_TOKEN",
      "req.headers.authorization",
      "req.headers.cookie",
      "BAKONG_API_KEY",
      "SUPABASE_SERVICE_ROLE_KEY",
      "CREDENTIAL_ENCRYPTION_KEY",
    ],
    censor: "[REDACTED]",
  },
  serializers: {
    req: (req) => ({
      method: req.method,
      url: req.url,
      traceId: req.traceId,
      ip: req.ip,
    }),
    err: pino.stdSerializers.err,
    error: pino.stdSerializers.err,
  },
});

export function createPaymentLogger(traceId: string, paymentRef: string) {
  return logger.child({ traceId, paymentRef });
}
