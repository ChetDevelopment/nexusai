import { logger } from "./logger";

type CircuitState = "CLOSED" | "OPEN" | "HALF_OPEN";

interface CircuitBreakerOptions {
  failureThreshold: number;
  resetTimeoutMs: number;
  name: string;
}

interface CircuitStats {
  state: CircuitState;
  failures: number;
  lastFailureTime: number | null;
  openedAt: number | null;
}

export class CircuitBreaker {
  private state: CircuitState = "CLOSED";
  private failures = 0;
  private lastFailureTime: number | null = null;
  private openedAt: number | null = null;
  private readonly name: string;
  private readonly failureThreshold: number;
  private readonly resetTimeoutMs: number;

  constructor(opts: CircuitBreakerOptions) {
    this.name = opts.name;
    this.failureThreshold = opts.failureThreshold;
    this.resetTimeoutMs = opts.resetTimeoutMs;
  }

  getStatus(): CircuitStats {
    return {
      state: this.state,
      failures: this.failures,
      lastFailureTime: this.lastFailureTime,
      openedAt: this.openedAt,
    };
  }

  async call<T>(fn: () => Promise<T>, context?: Record<string, unknown>): Promise<T> {
    if (this.state === "OPEN") {
      const elapsed = Date.now() - (this.openedAt || 0);
      if (elapsed >= this.resetTimeoutMs) {
        this.state = "HALF_OPEN";
        logger.info({ circuit: this.name, state: "HALF_OPEN", ...context }, "Circuit half-open, allowing test request");
      } else {
        throw new Error(`Circuit breaker OPEN for ${this.name}. Retry in ${this.resetTimeoutMs - elapsed}ms`);
      }
    }

    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (err) {
      this.onFailure(err as Error, context);
      throw err;
    }
  }

  private onSuccess(): void {
    if (this.state === "HALF_OPEN") {
      logger.info({ circuit: this.name, state: "CLOSED" }, "Circuit breaker recovered");
    }
    this.state = "CLOSED";
    this.failures = 0;
    this.lastFailureTime = null;
    this.openedAt = null;
  }

  private onFailure(err: Error, context?: Record<string, unknown>): void {
    this.failures++;
    this.lastFailureTime = Date.now();

    logger.error(
      { circuit: this.name, failures: this.failures, threshold: this.failureThreshold, error: err.message, ...context },
      "Circuit breaker failure"
    );

    if (this.failures >= this.failureThreshold) {
      this.state = "OPEN";
      this.openedAt = Date.now();
      logger.error(
        { circuit: this.name, state: "OPEN", resetMs: this.resetTimeoutMs },
        `Circuit breaker OPEN — ${this.name} considered unavailable`
      );
    }
  }
}
