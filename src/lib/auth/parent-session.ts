import crypto from "node:crypto";

function secret(): string {
	const value = process.env.BETTER_AUTH_SECRET;
	// No fallback: a guessable default would let anyone forge a parent session cookie.
	if (!value) throw new Error("BETTER_AUTH_SECRET is not set");
	return value;
}

function hmac(data: string): string {
	return crypto.createHmac("sha256", secret()).update(data).digest("hex");
}

export function signParentSession(data: string): string {
	return `${Buffer.from(data).toString("base64")}.${hmac(data)}`;
}

/** Returns the signed payload, or null when the signature does not match. */
export function verifyParentSession(signed: string): string | null {
	const [dataB64, sig] = signed.split(".");
	if (!dataB64 || !sig) return null;
	const data = Buffer.from(dataB64, "base64").toString();
	const expected = Buffer.from(hmac(data));
	const actual = Buffer.from(sig);
	if (actual.length !== expected.length) return null;
	return crypto.timingSafeEqual(actual, expected) ? data : null;
}
