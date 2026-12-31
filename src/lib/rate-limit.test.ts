import { expect, test } from "bun:test";
import { createFailureLimiter } from "./rate-limit";

const MINUTE = 60_000;

test("blocks a key after the allowed number of failures", () => {
	const limiter = createFailureLimiter({ maxFailures: 2, windowMs: 15 * MINUTE });
	limiter.recordFailure("ip", 0);
	expect(limiter.retryAfterMs("ip", 0)).toBe(0);
	limiter.recordFailure("ip", 5 * MINUTE);
	expect(limiter.retryAfterMs("ip", 5 * MINUTE)).toBe(10 * MINUTE);
	expect(limiter.retryAfterMs("other", 5 * MINUTE)).toBe(0);
});

test("allows the key again once the window has passed", () => {
	const limiter = createFailureLimiter({ maxFailures: 1, windowMs: MINUTE });
	limiter.recordFailure("ip", 0);
	expect(limiter.retryAfterMs("ip", MINUTE)).toBe(0);
	limiter.recordFailure("ip", MINUTE);
	expect(limiter.retryAfterMs("ip", MINUTE)).toBe(MINUTE);
});

test("forgets expired keys so memory does not grow without end", () => {
	const limiter = createFailureLimiter({ maxFailures: 1, windowMs: MINUTE });
	for (let i = 0; i < 50; i++) limiter.recordFailure(`ip-${i}`, 0);
	limiter.recordFailure("late", 2 * MINUTE);
	expect(limiter.size()).toBe(1);
});
