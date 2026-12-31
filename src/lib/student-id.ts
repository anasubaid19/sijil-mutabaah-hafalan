import crypto from "node:crypto";

const ID_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const ID_LENGTH = 6;

export function generateStudentId(): string {
	return Array.from(
		crypto.randomBytes(ID_LENGTH),
		(byte) => ID_CHARS[byte % ID_CHARS.length],
	).join("");
}
