interface FailureLimiterOptions {
	maxFailures: number;
	windowMs: number;
}

export interface FailureLimiter {
	/** Milliseconds until the key may try again; 0 when it may try now. */
	retryAfterMs: (key: string, now?: number) => number;
	recordFailure: (key: string, now?: number) => void;
	size: () => number;
}

/**
 * Counts failed attempts per key inside a fixed window.
 * Kept in memory: counts reset on restart and are not shared between servers.
 */
export function createFailureLimiter({
	maxFailures,
	windowMs,
}: FailureLimiterOptions): FailureLimiter {
	const attempts = new Map<string, { failures: number; startedAt: number }>();
	const isExpired = (startedAt: number, now: number) =>
		now - startedAt >= windowMs;

	return {
		retryAfterMs(key, now = Date.now()) {
			const entry = attempts.get(key);
			if (!entry || isExpired(entry.startedAt, now)) return 0;
			if (entry.failures < maxFailures) return 0;
			return entry.startedAt + windowMs - now;
		},
		recordFailure(key, now = Date.now()) {
			for (const [known, { startedAt }] of attempts) {
				if (isExpired(startedAt, now)) attempts.delete(known);
			}
			const entry = attempts.get(key);
			attempts.set(key, {
				failures: (entry?.failures ?? 0) + 1,
				startedAt: entry?.startedAt ?? now,
			});
		},
		size: () => attempts.size,
	};
}
