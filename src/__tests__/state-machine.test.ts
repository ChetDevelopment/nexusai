import { describe, it, expect } from "vitest";
import { isValidTransition, getAllowedTransitions, getEventForTransition } from "@/lib/payment/state-machine";

describe("Payment State Machine", () => {
  describe("valid transitions", () => {
    const validCases = [
      ["pending", "paid"],
      ["pending", "expired"],
      ["pending", "cancelled"],
      ["paid", "processing"],
      ["processing", "delivered"],
      ["processing", "failed"],
      ["processing", "manual_review"],
      ["paid", "refunding"],
      ["refunding", "refunded"],
      ["paid", "failed"],
      ["manual_review", "paid"],
      ["manual_review", "cancelled"],
    ];

    for (const [from, to] of validCases) {
      it(`allows ${from} → ${to}`, () => {
        expect(isValidTransition(from as never, to as never)).toBe(true);
      });
    }
  });

  describe("invalid transitions", () => {
    const invalidCases = [
      ["pending", "delivered"],   // skip processing
      ["paid", "expired"],         // already paid
      ["expired", "paid"],         // terminal
      ["delivered", "processing"], // can't go back
      ["cancelled", "paid"],
      ["refunded", "processing"],
      ["failed", "paid"],
    ];

    for (const [from, to] of invalidCases) {
      it(`rejects ${from} → ${to}`, () => {
        expect(isValidTransition(from as never, to as never)).toBe(false);
      });
    }
  });

  describe("getAllowedTransitions", () => {
    it("returns valid targets for pending", () => {
      const targets = getAllowedTransitions("pending");
      expect(targets).toContain("paid");
      expect(targets).toContain("expired");
      expect(targets).toContain("cancelled");
      expect(targets).not.toContain("delivered");
    });

    it("returns valid targets for paid", () => {
      const targets = getAllowedTransitions("paid");
      expect(targets).toContain("processing");
      expect(targets).toContain("failed");
      expect(targets).toContain("refunding");
    });
  });

  describe("getEventForTransition", () => {
    it("returns correct event for pending→paid", () => {
      expect(getEventForTransition("pending", "paid")).toBe("paid");
    });

    it("returns null for invalid transition", () => {
      expect(getEventForTransition("pending", "delivered")).toBeNull();
    });
  });
});
