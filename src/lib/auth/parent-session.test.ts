import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { signParentSession, verifyParentSession } from "./parent-session";

const ORIGINAL = process.env.BETTER_AUTH_SECRET;

describe("parent session signing", () => {
	beforeEach(() => {
		process.env.BETTER_AUTH_SECRET = "test-secret-value";
	});
	afterEach(() => {
		process.env.BETTER_AUTH_SECRET = ORIGINAL;
	});

	test("round-trips a signed payload", () => {
		const token = signParentSession('{"siswaId":"abc"}');
		expect(verifyParentSession(token)).toBe('{"siswaId":"abc"}');
	});

	test("rejects a payload whose data was swapped", () => {
		const token = signParentSession('{"siswaId":"abc"}');
		const sig = token.split(".")[1];
		const forged = `${Buffer.from('{"siswaId":"other"}').toString("base64")}.${sig}`;
		expect(verifyParentSession(forged)).toBeNull();
	});

	test("rejects malformed tokens", () => {
		expect(verifyParentSession("")).toBeNull();
		expect(verifyParentSession("onlyonepart")).toBeNull();
		expect(verifyParentSession("abc.short")).toBeNull();
	});

	test("rejects a token signed with a different secret", () => {
		const token = signParentSession("payload");
		process.env.BETTER_AUTH_SECRET = "another-secret";
		expect(verifyParentSession(token)).toBeNull();
	});

	test("refuses to sign when the secret is missing", () => {
		delete process.env.BETTER_AUTH_SECRET;
		expect(() => signParentSession("payload")).toThrow(
			"BETTER_AUTH_SECRET is not set",
		);
	});
});
