import { describe, it, expect, vi } from "vitest";
import { CircuitBreaker } from "@/lib/utils/circuit-breaker";

describe("CircuitBreaker", () => {
  it("starts in CLOSED state", () => {
    const cb = new CircuitBreaker({
      name: "test",
      failureThreshold: 3,
      resetTimeoutMs: 1000,
    });
    expect(cb.getStatus().state).toBe("CLOSED");
  });

  it("calls the function successfully", async () => {
    const cb = new CircuitBreaker({
      name: "test",
      failureThreshold: 3,
      resetTimeoutMs: 1000,
    });

    const result = await cb.call(async () => "ok");
    expect(result).toBe("ok");
    expect(cb.getStatus().state).toBe("CLOSED");
  });

  it("opens after reaching failure threshold", async () => {
    const cb = new CircuitBreaker({
      name: "test",
      failureThreshold: 2,
      resetTimeoutMs: 5000,
    });

    const failingFn = async () => { throw new Error("fail"); };

    await expect(cb.call(failingFn)).rejects.toThrow("fail");
    expect(cb.getStatus().state).toBe("CLOSED"); // only 1 failure
    expect(cb.getStatus().failures).toBe(1);

    await expect(cb.call(failingFn)).rejects.toThrow("fail");
    expect(cb.getStatus().state).toBe("OPEN");
    expect(cb.getStatus().failures).toBe(2);
  });

  it("rejects calls when OPEN", async () => {
    const cb = new CircuitBreaker({
      name: "test",
      failureThreshold: 1,
      resetTimeoutMs: 50000,
    });

    await expect(cb.call(async () => { throw new Error("fail"); })).rejects.toThrow("fail");
    expect(cb.getStatus().state).toBe("OPEN");

    await expect(cb.call(async () => "ok")).rejects.toThrow("Circuit breaker OPEN");
  });

  it("recovers to HALF_OPEN after reset timeout", async () => {
    const cb = new CircuitBreaker({
      name: "test",
      failureThreshold: 1,
      resetTimeoutMs: 100,
    });

    await expect(cb.call(async () => { throw new Error("fail"); })).rejects.toThrow("fail");
    expect(cb.getStatus().state).toBe("OPEN");

    await new Promise((r) => setTimeout(r, 150));

    // Should attempt and succeed (transition to CLOSED)
    const result = await cb.call(async () => "recovered");
    expect(result).toBe("recovered");
    expect(cb.getStatus().state).toBe("CLOSED");
    expect(cb.getStatus().failures).toBe(0);
  });

  it("tracks failure count correctly", () => {
    const cb = new CircuitBreaker({
      name: "test",
      failureThreshold: 5,
      resetTimeoutMs: 1000,
    });

    expect(cb.getStatus().failures).toBe(0);
    expect(cb.getStatus().state).toBe("CLOSED");
  });
});
