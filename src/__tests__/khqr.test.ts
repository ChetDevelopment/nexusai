import { describe, it, expect } from "vitest";
import { generateKHQR, generatePaymentRef, md5Hex } from "@/lib/bakong/khqr";

describe("KHQR Generation", () => {
  it("generates a unique payment reference", () => {
    const ref1 = generatePaymentRef();
    const ref2 = generatePaymentRef();
    expect(ref1).not.toBe(ref2);
    expect(ref1).toMatch(/^NX[A-Z0-9]+$/);
  });

  it("generates a QR code and MD5 hash", async () => {
    const result = await generateKHQR({
      amount: 19.99,
      currency: "USD",
      merchantAccount: "merchant@bkrt",
      merchantName: "NexusAI",
      merchantCity: "Phnom Penh",
      paymentRef: "NXTEST001",
    });

    expect(result.qrDataUrl).toBeTruthy();
    expect(result.qrDataUrl).toMatch(/^data:image\/png;base64,/);
    expect(result.khqrString).toBeTruthy();
    expect(result.md5Hash).toMatch(/^[a-f0-9]{32}$/);
  });

  it("generates consistent MD5 for same input", async () => {
    const params = {
      amount: 10,
      currency: "USD" as const,
      merchantAccount: "test@bkrt",
      merchantName: "Test",
      merchantCity: "PP",
      paymentRef: "NXCONSISTENT",
    };

    const r1 = await generateKHQR(params);
    const r2 = await generateKHQR(params);
    expect(r1.md5Hash).toBe(r2.md5Hash);
    expect(r1.khqrString).toBe(r2.khqrString);
  });

  it("produces different QR for different amounts", async () => {
    const base = {
      currency: "USD" as const,
      merchantAccount: "test@bkrt",
      merchantName: "Test",
      merchantCity: "PP",
      paymentRef: "NXAMOUNT",
    };

    const r1 = await generateKHQR({ ...base, amount: 10 });
    const r2 = await generateKHQR({ ...base, amount: 20 });
    expect(r1.khqrString).not.toBe(r2.khqrString);
  });

  it("validates MD5 hex output", () => {
    const hash = md5Hex("test data");
    expect(hash).toHaveLength(32);
    expect(hash).toBe(md5Hex("test data"));
    expect(hash).not.toBe(md5Hex("test data "));
  });
});
