import crypto from "node:crypto";

export function generateTraceId(): string {
  return crypto.randomUUID();
}

export function getTraceId(request?: Request): string {
  if (request) {
    const header = request.headers.get("x-trace-id");
    if (header) return header;
  }
  return generateTraceId();
}
